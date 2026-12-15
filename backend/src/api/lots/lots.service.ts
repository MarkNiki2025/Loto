import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  apiError,
  ErrorCode,
  type ErrorDetail,
} from '../../common/constants/error-codes.js';
import { LotStatus, type Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { decodeCursor, encodeCursor } from '../../utils/cursor.js';
import { CATALOG_SORT_FIELDS, CATALOG_STATUS_FILTERS } from './constants/catalog.constants.js';
import { LOT_MAX_DURATION_MS, LOT_MIN_DURATION_MS } from './constants/lot-limits.js';
import { canTransition, LotActor, PUBLIC_LOT_STATUSES } from './constants/lot-transitions.js';
import { LotEventType } from '../../common/constants/lot-events.js';
import { RealtimeService } from '../realtime/realtime.service.js';
import type { CatalogQueryDto } from './dto/catalog-query.dto.js';
import type { CatalogPageDto, LotCardDto } from './dto/catalog-response.dto.js';
import type { CreateLotDto } from './dto/create-lot.dto.js';
import type { LotResponseDto } from './dto/lot-response.dto.js';
import type { UpdateLotDto } from './dto/update-lot.dto.js';
import type { LotImageResponseDto } from '../uploads/dto/lot-image-response.dto.js';
import type {
  CatalogCursor,
  CatalogSortField,
  CatalogSortType,
  DbClient,
  TransitionOptions,
} from './types/type.js';

export const LOT_SELECT = {
  id: true,
  title: true,
  description: true,
  status: true,
  startPrice: true,
  minStep: true,
  currentPrice: true,
  bidCount: true,
  startsAt: true,
  endsAt: true,
  extensionCount: true,
  rejectReason: true,
  createdAt: true,
  updatedAt: true,
  seller: { select: { id: true, username: true } },
  category: { select: { id: true, slug: true, nameUk: true, nameEn: true } },
  images: {
    orderBy: { position: 'asc' },
    select: { id: true, position: true },
  },
} satisfies Prisma.LotSelect;

const LOT_CARD_SELECT = {
  id: true,
  title: true,
  status: true,
  startPrice: true,
  currentPrice: true,
  bidCount: true,
  startsAt: true,
  endsAt: true,
  category: { select: { id: true, slug: true, nameUk: true, nameEn: true } },
  images: {
    orderBy: { position: 'asc' },
    take: 1,
    select: { id: true, position: true },
  },
} satisfies Prisma.LotSelect;

const NULLABLE_SORT_FIELDS: readonly CatalogSortField[] = ['currentPrice', 'endsAt'];
const DATE_SORT_FIELDS: readonly CatalogSortField[] = ['endsAt', 'createdAt'];

const withImageIds = <
  T extends { images: Array<{ id: string; position: number }> },
>(
  lot: T,
): Omit<T, 'images'> & { images: LotImageResponseDto[] } =>
  Object.assign({}, lot, {
    images: lot.images.map((image) => ({
      id: image.id,
      position: image.position,
    })),
  });

@Injectable()
export class LotsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
  ) {}

  async create(sellerId: string, dto: CreateLotDto): Promise<LotResponseDto> {
    await this.assertCategoryExists(dto.categoryId);

    const lot = await this.prisma.lot.create({
      data: { ...dto, sellerId, status: LotStatus.DRAFT },
      select: LOT_SELECT,
    });
    return withImageIds(lot);
  }

  async update(
    sellerId: string,
    lotId: number,
    dto: UpdateLotDto,
  ): Promise<LotResponseDto> {
    await this.assertCategoryExists(dto.categoryId);

    const { count } = await this.prisma.lot.updateMany({
      where: { id: lotId, sellerId, status: LotStatus.DRAFT },
      data: dto,
    });

    if (count === 0) {
      const lot = await this.findOwnedLot(sellerId, lotId);
      throw new ConflictException(
        apiError(
          ErrorCode.LOT_NOT_EDITABLE,
          `Lot in status ${lot.status} cannot be edited`,
        ),
      );
    }

    return this.getLot(lotId);
  }

  async findOnePublic(lotId: number): Promise<LotResponseDto> {
    const lot = await this.prisma.lot.findFirst({
      where: { id: lotId, status: { in: [...PUBLIC_LOT_STATUSES] } },
      select: LOT_SELECT,
    });

    if (!lot) {
      throw this.lotNotFound();
    }

    return withImageIds(lot);
  }

  async findCatalog(query: CatalogQueryDto): Promise<CatalogPageDto> {
    if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
      throw new BadRequestException(
        apiError(ErrorCode.LOT_INVALID_PRICE_RANGE, 'minPrice must not be greater than maxPrice'),
      );
    }

    const { field, direction } = CATALOG_SORT_FIELDS[query.sort];
    const cursor = query.cursor ? this.parseCatalogCursor(query.cursor, query.sort) : undefined;

    const filters: Prisma.LotWhereInput[] = [{ status: { in: [...CATALOG_STATUS_FILTERS[query.status]] } }];

    if (NULLABLE_SORT_FIELDS.includes(field)) {
      filters.push({ [field]: { not: null } } as Prisma.LotWhereInput);
    }

    if (query.category) {
      filters.push({ category: { slug: query.category } });
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filters.push({ currentPrice: { gte: query.minPrice, lte: query.maxPrice } });
    }

    if (query.q) {
      filters.push({
        OR: [
          { title: { contains: query.q, mode: 'insensitive' } },
          { description: { contains: query.q, mode: 'insensitive' } },
        ],
      });
    }

    if (cursor) {
      filters.push(this.buildCursorFilter(field, direction, cursor));
    }

    const orderBy = [{ [field]: direction }, { id: direction }] as Prisma.LotOrderByWithRelationInput[];

    const rows = await this.prisma.lot.findMany({
      where: { AND: filters },
      orderBy,
      take: query.limit + 1,
      select: { ...LOT_CARD_SELECT, createdAt: true },
    });

    const page = rows.slice(0, query.limit);
    const last = page.at(-1);
    const hasMore = rows.length > query.limit;

    const nextCursor =
      hasMore && last
        ? encodeCursor({ sort: query.sort, value: this.toCursorValue(last[field]), id: last.id })
        : null;

    const items: LotCardDto[] = page.map(({ createdAt: _createdAt, ...card }) => withImageIds(card));

    return { items, nextCursor };
  }

  async findMine(sellerId: string): Promise<LotResponseDto[]> {
    const lots = await this.prisma.lot.findMany({
      where: { sellerId },
      orderBy: { updatedAt: 'desc' },
      select: LOT_SELECT,
    });
    return lots.map(withImageIds);
  }

  async findOwnedLot(sellerId: string, lotId: number): Promise<LotResponseDto> {
    const lot = await this.getLot(lotId);

    if (lot.seller.id !== sellerId) {
      throw new ForbiddenException(
        apiError(ErrorCode.LOT_NOT_OWNER, 'Lot belongs to another seller'),
      );
    }

    return lot;
  }

  async findByStatus(status: LotStatus): Promise<LotResponseDto[]> {
    const lots = await this.prisma.lot.findMany({
      where: { status },
      orderBy: { updatedAt: 'asc' },
      select: LOT_SELECT,
    });
    return lots.map(withImageIds);
  }

  async submit(sellerId: string, lotId: number): Promise<LotResponseDto> {
    const lot = await this.findOwnedLot(sellerId, lotId);
    const problems = this.findSubmitProblems(lot);

    if (problems.length > 0) {
      throw new BadRequestException(
        apiError(
          ErrorCode.LOT_INCOMPLETE,
          'Lot is not ready for moderation',
          problems,
        ),
      );
    }

    return this.transition(lotId, lot.status, LotStatus.MODERATION, {
      actor: LotActor.SELLER,
      data: { rejectReason: null },
    });
  }

  async cancelBySeller(
    sellerId: string,
    lotId: number,
  ): Promise<LotResponseDto> {
    const lot = await this.findOwnedLot(sellerId, lotId);

    const { updated, event } = await this.prisma.$transaction(async (tx) => {
      const updated = await this.transition(
        lotId,
        lot.status,
        LotStatus.CANCELLED,
        { actor: LotActor.SELLER, tx },
      );

      const event = await tx.lotEvent.create({
        data: {
          lotId,
          type: LotEventType.LOT_CANCELLED,
          payload: {
            status: LotStatus.CANCELLED,
            cancelledBy: LotActor.SELLER,
          },
        },
      });

      return { updated, event };
    });

    this.realtime.publishLotEvents([event]);
    return updated;
  }

  async getLot(
    lotId: number,
    db: DbClient = this.prisma,
  ): Promise<LotResponseDto> {
    const lot = await db.lot.findUnique({
      where: { id: lotId },
      select: LOT_SELECT,
    });

    if (!lot) {
      throw this.lotNotFound();
    }

    return withImageIds(lot);
  }

  async transition(
    lotId: number,
    from: LotStatus,
    to: LotStatus,
    { actor, data = {}, tx }: TransitionOptions,
  ): Promise<LotResponseDto> {
    if (!canTransition(from, to, actor)) {
      throw new ConflictException(
        apiError(
          ErrorCode.LOT_INVALID_TRANSITION,
          `Transition ${from} -> ${to} is not allowed for ${actor}`,
          [{ field: 'status', rule: 'transition', params: { from, to } }],
        ),
      );
    }

    const db = tx ?? this.prisma;

    const { count } = await db.lot.updateMany({
      where: { id: lotId, status: from },
      data: { ...data, status: to },
    });

    if (count === 0) {
      throw new ConflictException(
        apiError(
          ErrorCode.LOT_STATUS_CONFLICT,
          'Lot status was changed by another request',
        ),
      );
    }

    return this.getLot(lotId, db);
  }

  private findSubmitProblems(lot: LotResponseDto): ErrorDetail[] {
    const problems: ErrorDetail[] = [];
    const required = ['startPrice', 'minStep', 'startsAt', 'endsAt'] as const;

    if (!lot.category) {
      problems.push({ field: 'categoryId', rule: 'required' });
    }

    for (const field of required) {
      if (lot[field] === null) {
        problems.push({ field, rule: 'required' });
      }
    }

    if (lot.startsAt && lot.endsAt) {
      const duration = lot.endsAt.getTime() - lot.startsAt.getTime();

      if (duration < LOT_MIN_DURATION_MS) {
        problems.push({
          field: 'endsAt',
          rule: 'minDuration',
          params: { minMs: LOT_MIN_DURATION_MS },
        });
      }

      if (duration > LOT_MAX_DURATION_MS) {
        problems.push({
          field: 'endsAt',
          rule: 'maxDuration',
          params: { maxMs: LOT_MAX_DURATION_MS },
        });
      }
    }

    if (lot.endsAt && lot.endsAt.getTime() < Date.now() + LOT_MIN_DURATION_MS) {
      problems.push({
        field: 'endsAt',
        rule: 'tooSoon',
        params: { minMs: LOT_MIN_DURATION_MS },
      });
    }

    return problems;
  }

  private parseCatalogCursor(raw: string, sort: CatalogSortType): CatalogCursor {
    const data = decodeCursor(raw);

    if (this.isCatalogCursor(data) && data.sort === sort) {
      const { field } = CATALOG_SORT_FIELDS[sort];
      const isValidDate = !DATE_SORT_FIELDS.includes(field) || !Number.isNaN(new Date(data.value).getTime());

      if (isValidDate) {
        return data;
      }
    }

    throw new BadRequestException(apiError(ErrorCode.LOT_INVALID_CURSOR, 'Invalid pagination cursor'));
  }

  private isCatalogCursor(value: unknown): value is CatalogCursor {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;

    return (
      typeof candidate.sort === 'string' &&
      (typeof candidate.value === 'string' || typeof candidate.value === 'number') &&
      Number.isInteger(candidate.id)
    );
  }

  private buildCursorFilter(
    field: CatalogSortField,
    direction: 'asc' | 'desc',
    cursor: CatalogCursor,
  ): Prisma.LotWhereInput {
    const operator = direction === 'asc' ? 'gt' : 'lt';
    const value = DATE_SORT_FIELDS.includes(field) ? new Date(cursor.value) : cursor.value;

    return {
      OR: [{ [field]: { [operator]: value } }, { [field]: value, id: { [operator]: cursor.id } }],
    } as Prisma.LotWhereInput;
  }

  private toCursorValue(value: Date | number | null): string | number {
    if (value instanceof Date) {
      return value.toISOString();
    }

    return value ?? 0;
  }

  private async assertCategoryExists(categoryId: number | undefined): Promise<void> {
    if (categoryId === undefined) {
      return;
    }

    const exists = await this.prisma.category.count({
      where: { id: categoryId },
    });

    if (!exists) {
      throw new BadRequestException(
        apiError(ErrorCode.CATEGORY_NOT_FOUND, 'Category not found'),
      );
    }
  }

  private lotNotFound(): NotFoundException {
    return new NotFoundException(
      apiError(ErrorCode.LOT_NOT_FOUND, 'Lot not found'),
    );
  }
}

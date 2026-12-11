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
import {
  LOT_MAX_DURATION_MS,
  LOT_MIN_DURATION_MS,
} from './constants/lot-limits.js';
import {
  canTransition,
  LotActor,
  PUBLIC_LOT_STATUSES,
} from './constants/lot-transitions.js';
import type { CreateLotDto } from './dto/create-lot.dto.js';
import type { LotResponseDto } from './dto/lot-response.dto.js';
import type { UpdateLotDto } from './dto/update-lot.dto.js';
import type { DbClient, TransitionOptions } from './types/type.js';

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
} satisfies Prisma.LotSelect;

@Injectable()
export class LotsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(sellerId: string, dto: CreateLotDto): Promise<LotResponseDto> {
    await this.assertCategoryExists(dto.categoryId);

    return this.prisma.lot.create({
      data: { ...dto, sellerId, status: LotStatus.DRAFT },
      select: LOT_SELECT,
    });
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

    return lot;
  }

  findMine(sellerId: string): Promise<LotResponseDto[]> {
    return this.prisma.lot.findMany({
      where: { sellerId },
      orderBy: { updatedAt: 'desc' },
      select: LOT_SELECT,
    });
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

  findByStatus(status: LotStatus): Promise<LotResponseDto[]> {
    return this.prisma.lot.findMany({
      where: { status },
      orderBy: { updatedAt: 'asc' },
      select: LOT_SELECT,
    });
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
    return this.transition(lotId, lot.status, LotStatus.CANCELLED, {
      actor: LotActor.SELLER,
    });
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

    return lot;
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

  private async assertCategoryExists(
    categoryId: number | undefined,
  ): Promise<void> {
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

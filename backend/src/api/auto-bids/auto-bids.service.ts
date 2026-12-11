import { Injectable, NotFoundException } from '@nestjs/common';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { BidsService } from '../bids/bids.service.js';
import type { LockedLot } from '../bids/types/type.js';
import type {
  AutoBidDto,
  SetAutoBidResponseDto,
} from './dto/auto-bid-response.dto.js';
import type { AutoBidOwner } from './types/type.js';

const AUTO_BID_SELECT = {
  lotId: true,
  maxAmount: true,
  isActive: true,
  updatedAt: true,
} satisfies Prisma.AutoBidSelect;

@Injectable()
export class AutoBidsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bidsService: BidsService,
  ) {}

  async setAutoBid(
    owner: AutoBidOwner,
    maxAmount: number,
  ): Promise<SetAutoBidResponseDto> {
    const lot = await this.bidsService.runAutoBids(owner.lotId, (tx, locked) =>
      this.saveAutoBid(tx, locked, owner, maxAmount),
    );

    return { autoBid: await this.getAutoBid(owner), lot };
  }

  async getAutoBid({ userId, lotId }: AutoBidOwner): Promise<AutoBidDto> {
    const autoBid = await this.prisma.autoBid.findUnique({
      where: { lotId_userId: { lotId, userId } },
      select: AUTO_BID_SELECT,
    });

    if (!autoBid) {
      throw this.notFound();
    }

    return autoBid;
  }

  async cancelAutoBid({ userId, lotId }: AutoBidOwner): Promise<void> {
    const { count } = await this.prisma.autoBid.updateMany({
      where: { lotId, userId, isActive: true },
      data: { isActive: false },
    });

    if (count === 0) {
      throw this.notFound();
    }
  }

  private async saveAutoBid(
    tx: Prisma.TransactionClient,
    lot: LockedLot,
    { userId, lotId }: AutoBidOwner,
    maxAmount: number,
  ): Promise<void> {
    this.bidsService.assertBiddable(lot, userId, maxAmount);

    const existing = await tx.autoBid.findUnique({
      where: { lotId_userId: { lotId, userId } },
      select: { isActive: true },
    });

    await tx.autoBid.upsert({
      where: { lotId_userId: { lotId, userId } },
      create: { lotId, userId, maxAmount },
      update: {
        maxAmount,
        isActive: true,
        ...(existing && !existing.isActive ? { createdAt: new Date() } : {}),
      },
    });
  }

  private notFound(): NotFoundException {
    return new NotFoundException(
      apiError(ErrorCode.AUTO_BID_NOT_FOUND, 'Auto-bid not found'),
    );
  }
}

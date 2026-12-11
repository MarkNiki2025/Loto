import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, NotFoundException, type OnModuleInit } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { LotEventType } from '../../common/constants/lot-events.js';
import { LotStatus, type Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { LotActor } from '../lots/constants/lot-transitions.js';
import { LotsService } from '../lots/lots.service.js';
import { WalletService } from '../wallet/wallet.service.js';
import {
  AUCTION_QUEUE,
  AuctionJob,
  AuctionJobOutcome,
  RECOVERY_BATCH_SIZE,
  RECOVERY_INTERVAL_MS,
  SETTLEMENT_TRANSACTION_TIMEOUT_MS,
} from './constants/auction-queue.constants.js';
import type {
  AuctionJobData,
  AuctionJobName,
  AuctionJobOutcomeType,
  RecoveryResult,
  SchedulableLot,
} from './types/types.js';

@Injectable()
export class AuctionSchedulerService implements OnModuleInit {
  private readonly logger = new Logger(AuctionSchedulerService.name);

  constructor(
    @InjectQueue(AUCTION_QUEUE) private readonly queue: Queue<AuctionJobData, void, AuctionJobName>,
    private readonly prisma: PrismaService,
    private readonly lotsService: LotsService,
    private readonly walletService: WalletService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.queue.upsertJobScheduler(
      AuctionJob.RECOVER_LOTS,
      { every: RECOVERY_INTERVAL_MS },
      { name: AuctionJob.RECOVER_LOTS, data: {} },
    );
  }

  scheduleStart(lotId: number, startsAt: Date): Promise<void> {
    return this.schedule(AuctionJob.START_LOT, lotId, startsAt);
  }

  scheduleClose(lotId: number, endsAt: Date): Promise<void> {
    return this.schedule(AuctionJob.CLOSE_LOT, lotId, endsAt);
  }

  startLot(lotId: number): Promise<AuctionJobOutcomeType> {
    return this.prisma.$transaction(async (tx) => {
      const lot = await this.lockLot(tx, lotId);

      if (!lot || lot.status !== LotStatus.SCHEDULED) {
        return AuctionJobOutcome.SKIPPED;
      }

      if (lot.startsAt && lot.startsAt.getTime() > Date.now()) {
        return AuctionJobOutcome.SKIPPED;
      }

      await this.lotsService.transition(lotId, LotStatus.SCHEDULED, LotStatus.LIVE, {
        actor: LotActor.SYSTEM,
        data: { currentPrice: lot.currentPrice ?? lot.startPrice },
        tx,
      });

      await tx.lotEvent.create({
        data: {
          lotId,
          type: LotEventType.LOT_STARTED,
          payload: { status: LotStatus.LIVE, endsAt: lot.endsAt?.toISOString() ?? null },
        },
      });

      return AuctionJobOutcome.STARTED;
    });
  }

  closeLot(lotId: number): Promise<AuctionJobOutcomeType> {
    return this.prisma.$transaction(
      async (tx) => {
        const lot = await this.lockLot(tx, lotId);

        if (!lot || lot.status !== LotStatus.LIVE) {
          return AuctionJobOutcome.SKIPPED;
        }

        if (!lot.endsAt || lot.endsAt.getTime() > Date.now()) {
          return AuctionJobOutcome.SKIPPED;
        }

        const winningBid = await tx.bid.findFirst({
          where: { lotId },
          orderBy: { amount: 'desc' },
          select: { id: true, bidderId: true, amount: true },
        });

        if (!winningBid) {
          await this.lotsService.transition(lotId, LotStatus.LIVE, LotStatus.UNSOLD, {
            actor: LotActor.SYSTEM,
            tx,
          });
          await this.recordClosed(tx, lotId, { status: LotStatus.UNSOLD });
          return AuctionJobOutcome.UNSOLD;
        }

        const wallets = await this.walletService.lockWallets(tx, [winningBid.bidderId, lot.sellerId]);
        const winnerWallet = wallets.get(winningBid.bidderId);
        const sellerWallet = wallets.get(lot.sellerId);

        if (!winnerWallet || !sellerWallet) {
          throw new NotFoundException(apiError(ErrorCode.WALLET_NOT_FOUND, 'Wallet not found for settlement'));
        }

        await this.walletService.charge(tx, winnerWallet, winningBid.amount, lotId);
        await this.walletService.payout(tx, sellerWallet, winningBid.amount, lotId);

        await this.lotsService.transition(lotId, LotStatus.LIVE, LotStatus.SOLD, {
          actor: LotActor.SYSTEM,
          tx,
        });
        await tx.lot.update({ where: { id: lotId }, data: { winnerId: winningBid.bidderId } });

        await this.recordClosed(tx, lotId, {
          status: LotStatus.SOLD,
          winnerId: winningBid.bidderId,
          winningBidId: winningBid.id,
          finalPrice: winningBid.amount,
        });

        return AuctionJobOutcome.SOLD;
      },
      { timeout: SETTLEMENT_TRANSACTION_TIMEOUT_MS },
    );
  }

  async recoverOverdueLots(): Promise<RecoveryResult> {
    const now = new Date();

    const [dueToStart, dueToClose] = await Promise.all([
      this.prisma.lot.findMany({
        where: { status: LotStatus.SCHEDULED, startsAt: { lte: now } },
        orderBy: { startsAt: 'asc' },
        take: RECOVERY_BATCH_SIZE,
        select: { id: true },
      }),
      this.prisma.lot.findMany({
        where: { status: LotStatus.LIVE, endsAt: { lte: now } },
        orderBy: { endsAt: 'asc' },
        take: RECOVERY_BATCH_SIZE,
        select: { id: true },
      }),
    ]);

    const result: RecoveryResult = { started: 0, closed: 0, failed: 0 };

    for (const { id } of dueToStart) {
      const outcome = await this.safely(id, () => this.startLot(id));
      if (outcome === AuctionJobOutcome.STARTED) {
        result.started += 1;
      } else if (outcome === undefined) {
        result.failed += 1;
      }
    }

    for (const { id } of dueToClose) {
      const outcome = await this.safely(id, () => this.closeLot(id));
      if (outcome === AuctionJobOutcome.SOLD || outcome === AuctionJobOutcome.UNSOLD) {
        result.closed += 1;
      } else if (outcome === undefined) {
        result.failed += 1;
      }
    }

    return result;
  }

  private async safely(
    lotId: number,
    action: () => Promise<AuctionJobOutcomeType>,
  ): Promise<AuctionJobOutcomeType | undefined> {
    try {
      return await action();
    } catch (error) {
      this.logger.error(`Recovery failed for lot=${lotId}`, error instanceof Error ? error.stack : String(error));
      return undefined;
    }
  }

  private async schedule(name: AuctionJobName, lotId: number, runAt: Date): Promise<void> {
    await this.queue.add(
      name,
      { lotId },
      {
        jobId: `${name}-${lotId}-${runAt.getTime()}`,
        delay: Math.max(0, runAt.getTime() - Date.now()),
      },
    );
  }

  private async lockLot(tx: Prisma.TransactionClient, lotId: number): Promise<SchedulableLot | undefined> {
    const [lot] = await tx.$queryRaw<SchedulableLot[]>`
      SELECT "id", "sellerId", "status", "startPrice", "currentPrice", "startsAt", "endsAt"
      FROM "Lot"
      WHERE "id" = ${lotId}
      FOR UPDATE
    `;

    return lot;
  }

  private async recordClosed(
    tx: Prisma.TransactionClient,
    lotId: number,
    payload: Prisma.InputJsonObject,
  ): Promise<void> {
    await tx.lotEvent.create({
      data: { lotId, type: LotEventType.LOT_CLOSED, payload },
    });
  }
}

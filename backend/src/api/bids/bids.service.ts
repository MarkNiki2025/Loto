import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { LotEventType } from '../../common/constants/lot-events.js';
import {
  type LotEvent,
  LotStatus,
  NotificationType,
  Prisma,
} from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { AuctionSchedulerService } from '../auction-scheduler/auction-scheduler.service.js';
import { PUBLIC_LOT_STATUSES } from '../lots/constants/lot-transitions.js';
import type { DbClient } from '../lots/types/type.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import type { CreateNotificationInput } from '../notifications/types/type.js';
import { RealtimeService } from '../realtime/realtime.service.js';
import { WalletService } from '../wallet/wallet.service.js';
import {
  ANTI_SNIPING_EXTENSION_MS,
  ANTI_SNIPING_MAX_EXTENSIONS,
  ANTI_SNIPING_WINDOW_MS,
  AUTO_BID_KEY_PREFIX,
  AUTO_BID_MAX_ROUNDS,
  AutoBidStopReason,
  BID_TRANSACTION_MAX_WAIT_MS,
  BID_TRANSACTION_TIMEOUT_MS,
  IDEMPOTENCY_KEY_MAX_LENGTH,
  IDEMPOTENCY_KEY_MIN_LENGTH,
} from './constants/bid.constants.js';
import type {
  BidLotStateDto,
  BidsPageDto,
  MyBidsPageDto,
} from './dto/bid-response.dto.js';
import type { BidsQueryDto } from './dto/bids-query.dto.js';
import type { MyBidsQueryDto } from './dto/my-bids-query.dto.js';
import type {
  ActiveAutoBid,
  AutoBidChallenger,
  BiddingContext,
  BiddingOutcome,
  LockedLot,
  LotExtension,
  LotLockedHook,
  PlaceBidResult,
  PlacedBid,
} from './types/type.js';

const BID_SELECT = {
  id: true,
  amount: true,
  isAuto: true,
  createdAt: true,
  bidder: { select: { id: true, username: true } },
} satisfies Prisma.BidSelect;

const LOT_STATE_SELECT = {
  id: true,
  currentPrice: true,
  bidCount: true,
  endsAt: true,
  extensionCount: true,
} satisfies Prisma.LotSelect;

const TRANSACTION_OPTIONS = {
  maxWait: BID_TRANSACTION_MAX_WAIT_MS,
  timeout: BID_TRANSACTION_TIMEOUT_MS,
};

@Injectable()
export class BidsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
    private readonly auctionScheduler: AuctionSchedulerService,
    private readonly realtime: RealtimeService,
    private readonly notifications: NotificationsService,
  ) {}

  async placeBid(
    userId: string,
    lotId: number,
    amount: number,
    idempotencyKey: string | undefined,
  ): Promise<PlaceBidResult> {
    const key = this.validateIdempotencyKey(idempotencyKey);

    const replay = await this.findReplay(this.prisma, userId, lotId, key);
    if (replay) {
      return replay;
    }

    let result: PlaceBidResult;

    try {
      result = await this.prisma.$transaction(
        (tx) => this.placeBidInTransaction(tx, userId, lotId, amount, key),
        TRANSACTION_OPTIONS,
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const duplicate = await this.findReplay(
          this.prisma,
          userId,
          lotId,
          key,
        );
        if (duplicate) {
          return duplicate;
        }
      }
      throw error;
    }

    await this.afterCommit(lotId, result);
    return result;
  }

  async runAutoBids(
    lotId: number,
    prepare: LotLockedHook,
  ): Promise<BidLotStateDto> {
    const outcome = await this.prisma.$transaction(async (tx) => {
      const lot = await this.lockLot(tx, lotId);
      await prepare(tx, lot);

      const context = await this.openContext(tx, lot, []);
      const extension = this.getExtension(lot);
      await this.resolveAutoBids(context);

      return this.finish(context, extension);
    }, TRANSACTION_OPTIONS);

    await this.afterCommit(lotId, outcome);
    return outcome.lot;
  }

  async getBids(lotId: number, query: BidsQueryDto): Promise<BidsPageDto> {
    const isVisible = await this.prisma.lot.count({
      where: { id: lotId, status: { in: [...PUBLIC_LOT_STATUSES] } },
    });

    if (!isVisible) {
      throw new NotFoundException(
        apiError(ErrorCode.LOT_NOT_FOUND, 'Lot not found'),
      );
    }

    const rows = await this.prisma.bid.findMany({
      where: {
        lotId,
        ...(query.cursor ? { amount: { lt: query.cursor } } : {}),
      },
      orderBy: { amount: 'desc' },
      take: query.limit + 1,
      select: BID_SELECT,
    });

    const items = rows.slice(0, query.limit);
    const hasMore = rows.length > query.limit;

    return {
      items,
      nextCursor: hasMore ? (items.at(-1)?.amount ?? null) : null,
    };
  }

  async getMyBids(
    userId: string,
    query: MyBidsQueryDto,
  ): Promise<MyBidsPageDto> {
    const statuses =
      query.status === 'active'
        ? [LotStatus.LIVE]
        : [LotStatus.SOLD, LotStatus.UNSOLD, LotStatus.CANCELLED];
    const rows = await this.prisma.lot.findMany({
      where: {
        status: { in: statuses },
        bids: { some: { bidderId: userId } },
        ...(query.cursor ? { id: { lt: query.cursor } } : {}),
      },
      orderBy: { id: 'desc' },
      take: query.limit + 1,
      select: {
        id: true,
        title: true,
        status: true,
        startPrice: true,
        currentPrice: true,
        bidCount: true,
        endsAt: true,
        winnerId: true,
        bids: {
          where: { bidderId: userId },
          orderBy: [{ amount: 'desc' }, { createdAt: 'desc' }],
          take: 1,
          select: { amount: true, createdAt: true, isAuto: true },
        },
      },
    });

    const items = rows.slice(0, query.limit).map((lot) => {
      const myBid = lot.bids[0];

      return {
        lotId: lot.id,
        title: lot.title,
        status: lot.status,
        startPrice: lot.startPrice,
        currentPrice: lot.currentPrice,
        bidCount: lot.bidCount,
        endsAt: lot.endsAt,
        myBidAmount: myBid.amount,
        myBidAt: myBid.createdAt,
        isAutoBid: myBid.isAuto,
        isLeading: lot.status === LotStatus.LIVE && lot.currentPrice === myBid.amount,
        isWinner: lot.winnerId === userId,
      };
    });
    const hasMore = rows.length > query.limit;

    return {
      items,
      nextCursor: hasMore ? (items.at(-1)?.lotId ?? null) : null,
    };
  }

  assertBiddable(lot: LockedLot, userId: string, amount: number): void {
    if (lot.status !== LotStatus.LIVE) {
      throw new ConflictException(
        apiError(ErrorCode.BID_LOT_NOT_LIVE, 'Lot is not accepting bids'),
      );
    }

    if (!lot.endsAt || lot.endsAt.getTime() <= Date.now()) {
      throw new ConflictException(
        apiError(ErrorCode.BID_LOT_ENDED, 'Auction has already ended'),
      );
    }

    if (lot.sellerId === userId) {
      throw new ForbiddenException(
        apiError(ErrorCode.BID_OWN_LOT, 'Seller cannot bid on own lot'),
      );
    }

    const minAmount = this.getMinAmount(lot);

    if (amount < minAmount) {
      throw new ConflictException(
        apiError(ErrorCode.BID_TOO_LOW, `Bid must be at least ${minAmount}`, [
          { field: 'amount', rule: 'bidTooLow', params: { minAmount } },
        ]),
      );
    }
  }

  private async placeBidInTransaction(
    tx: Prisma.TransactionClient,
    userId: string,
    lotId: number,
    amount: number,
    idempotencyKey: string,
  ): Promise<PlaceBidResult> {
    const lot = await this.lockLot(tx, lotId);

    const replay = await this.findReplay(tx, userId, lotId, idempotencyKey);
    if (replay) {
      return replay;
    }

    this.assertBiddable(lot, userId, amount);

    const context = await this.openContext(tx, lot, [userId]);
    const extension = this.getExtension(lot);

    const manual = await this.applyBid(
      context,
      userId,
      amount,
      idempotencyKey,
      false,
    );
    await this.resolveAutoBids(context);

    const outcome = await this.finish(context, extension);

    return {
      ...outcome,
      bid: manual.bid,
      outbidUserId: manual.previousLeaderId,
    };
  }

  private async openContext(
    tx: Prisma.TransactionClient,
    lot: LockedLot,
    userIds: string[],
  ): Promise<BiddingContext> {
    const leader = await tx.bid.findFirst({
      where: { lotId: lot.id },
      orderBy: { amount: 'desc' },
      select: { bidderId: true, amount: true },
    });

    const autoBids = await tx.autoBid.findMany({
      where: { lotId: lot.id, isActive: true, userId: { not: lot.sellerId } },
      orderBy: { createdAt: 'asc' },
      select: { userId: true, maxAmount: true, createdAt: true },
    });

    const wallets = await this.walletService.lockWallets(tx, [
      ...userIds,
      ...(leader ? [leader.bidderId] : []),
      ...autoBids.map(({ userId }) => userId),
    ]);

    return {
      tx,
      lot,
      leader,
      wallets,
      autoBids,
      placed: [],
      displaced: new Set(),
      stopped: new Map(),
    };
  }

  private async applyBid(
    context: BiddingContext,
    userId: string,
    amount: number,
    idempotencyKey: string,
    isAuto: boolean,
  ): Promise<PlacedBid> {
    const { tx, lot, leader, wallets } = context;

    const wallet = wallets.get(userId);
    if (!wallet) {
      throw new NotFoundException(
        apiError(ErrorCode.WALLET_NOT_FOUND, 'Wallet not found'),
      );
    }

    const ownFrozen = leader?.bidderId === userId ? leader.amount : 0;
    wallets.set(
      userId,
      await this.walletService.freeze(tx, wallet, amount - ownFrozen, lot.id),
    );

    const previousLeaderId =
      leader && leader.bidderId !== userId ? leader.bidderId : null;

    if (leader && previousLeaderId) {
      const previousWallet = wallets.get(previousLeaderId);
      if (previousWallet) {
        wallets.set(
          previousLeaderId,
          await this.walletService.unfreeze(
            tx,
            previousWallet,
            leader.amount,
            lot.id,
          ),
        );
      }
      context.displaced.add(previousLeaderId);
    }

    const bid = await tx.bid.create({
      data: { lotId: lot.id, bidderId: userId, amount, isAuto, idempotencyKey },
      select: BID_SELECT,
    });

    context.leader = { bidderId: userId, amount };
    const placed = { bid, previousLeaderId };
    context.placed.push(placed);

    return placed;
  }

  private async resolveAutoBids(context: BiddingContext): Promise<void> {
    for (let round = 0; round < AUTO_BID_MAX_ROUNDS; round += 1) {
      const minAmount = this.getNextAmount(context);
      const leaderId = context.leader?.bidderId ?? null;
      const active = context.autoBids.filter(
        ({ userId }) => !context.stopped.has(userId),
      );

      const challengers: AutoBidChallenger[] = [];

      for (const autoBid of active) {
        if (autoBid.userId === leaderId) {
          continue;
        }

        const limit = this.getAutoBidLimit(context, autoBid);

        if (limit >= minAmount) {
          challengers.push({ autoBid, limit });
        } else {
          context.stopped.set(
            autoBid.userId,
            autoBid.maxAmount >= minAmount
              ? AutoBidStopReason.INSUFFICIENT_FUNDS
              : AutoBidStopReason.OUTBID,
          );
        }
      }

      if (challengers.length === 0) {
        return;
      }

      challengers.sort(
        (a, b) =>
          b.limit - a.limit ||
          a.autoBid.createdAt.getTime() - b.autoBid.createdAt.getTime(),
      );
      const [best, runnerUp] = challengers;

      const leaderAutoBid = active.find(({ userId }) => userId === leaderId);
      const leaderLimit = leaderAutoBid
        ? this.getAutoBidLimit(context, leaderAutoBid)
        : (context.leader?.amount ?? 0);
      const step = context.lot.minStep ?? 1;

      const leaderHolds =
        leaderId !== null &&
        leaderAutoBid !== undefined &&
        (leaderLimit > best.limit ||
          (leaderLimit === best.limit &&
            leaderAutoBid.createdAt <= best.autoBid.createdAt));

      if (leaderHolds) {
        await this.applyBid(
          context,
          leaderId,
          Math.min(leaderLimit, best.limit + step),
          this.autoBidKey(),
          true,
        );
        continue;
      }

      const rivalLimit = Math.max(leaderLimit, runnerUp?.limit ?? 0);

      await this.applyBid(
        context,
        best.autoBid.userId,
        Math.max(minAmount, Math.min(best.limit, rivalLimit + step)),
        this.autoBidKey(),
        true,
      );
    }
  }

  private async finish(
    context: BiddingContext,
    extension: LotExtension | null,
  ): Promise<BiddingOutcome> {
    const { tx, lot, placed } = context;
    const appliedExtension = placed.length > 0 ? extension : null;

    const lotState =
      placed.length > 0
        ? await tx.lot.update({
            where: { id: lot.id },
            data: {
              currentPrice: context.leader?.amount ?? lot.currentPrice,
              bidCount: { increment: placed.length },
              ...(appliedExtension
                ? {
                    endsAt: appliedExtension.endsAt,
                    extensionCount: appliedExtension.extensionCount,
                  }
                : {}),
            },
            select: LOT_STATE_SELECT,
          })
        : await tx.lot.findUniqueOrThrow({
            where: { id: lot.id },
            select: LOT_STATE_SELECT,
          });

    if (context.stopped.size > 0) {
      await tx.autoBid.updateMany({
        where: { lotId: lot.id, userId: { in: [...context.stopped.keys()] } },
        data: { isActive: false },
      });
    }

    const events = await this.recordEvents(context, appliedExtension);
    const notifications = await this.notifications.createMany(
      tx,
      await this.buildOutbidNotifications(context),
    );

    return {
      lot: lotState,
      extendedEndsAt: appliedExtension?.endsAt ?? null,
      events,
      notifications,
    };
  }

  private async recordEvents(
    context: BiddingContext,
    extension: LotExtension | null,
  ): Promise<LotEvent[]> {
    const { tx, lot, placed } = context;
    const events: LotEvent[] = [];

    for (const [index, { bid, previousLeaderId }] of placed.entries()) {
      events.push(
        await tx.lotEvent.create({
          data: {
            lotId: lot.id,
            type: LotEventType.BID_PLACED,
            payload: {
              bidId: bid.id,
              bidderId: bid.bidder.id,
              bidderUsername: bid.bidder.username,
              amount: bid.amount,
              isAuto: bid.isAuto,
              outbidUserId: previousLeaderId,
              currentPrice: bid.amount,
              bidCount: lot.bidCount + index + 1,
            },
          },
        }),
      );
    }

    if (extension) {
      events.push(
        await tx.lotEvent.create({
          data: {
            lotId: lot.id,
            type: LotEventType.LOT_EXTENDED,
            payload: {
              endsAt: extension.endsAt.toISOString(),
              extensionCount: extension.extensionCount,
              maxExtensions: ANTI_SNIPING_MAX_EXTENSIONS,
              extendedByMs: ANTI_SNIPING_EXTENSION_MS,
            },
          },
        }),
      );
    }

    return events;
  }

  private async buildOutbidNotifications(
    context: BiddingContext,
  ): Promise<CreateNotificationInput[]> {
    const { tx, lot, leader, placed, displaced, stopped } = context;
    const leaderId = leader?.bidderId ?? null;

    const recipients = [...new Set([...displaced, ...stopped.keys()])].filter(
      (userId) => userId !== leaderId,
    );

    if (recipients.length === 0) {
      return [];
    }

    const lastBid = placed.at(-1)?.bid;
    const byUsername =
      lastBid?.bidder.username ??
      (leaderId
        ? ((
            await tx.user.findUnique({
              where: { id: leaderId },
              select: { username: true },
            })
          )?.username ?? null)
        : null);

    return recipients.map((userId) => {
      const reason = stopped.get(userId);
      return {
        userId,
        type: NotificationType.OUTBID,
        lotId: lot.id,
        payload: {
          lotId: lot.id,
          lotTitle: lot.title,
          amount: leader?.amount ?? null,
          byUsername,
          ...(reason ? { autoBidExhausted: true, reason } : {}),
        },
      };
    });
  }

  private async afterCommit(
    lotId: number,
    outcome: BiddingOutcome,
  ): Promise<void> {
    this.realtime.publishLotEvents(outcome.events);
    await this.notifications.deliver(outcome.notifications);

    if (outcome.extendedEndsAt) {
      await this.auctionScheduler.scheduleClose(lotId, outcome.extendedEndsAt);
    }
  }

  private getAutoBidLimit(
    context: BiddingContext,
    autoBid: ActiveAutoBid,
  ): number {
    const wallet = context.wallets.get(autoBid.userId);
    if (!wallet) {
      return 0;
    }

    const ownFrozen =
      context.leader?.bidderId === autoBid.userId ? context.leader.amount : 0;

    return Math.min(
      autoBid.maxAmount,
      wallet.balance - wallet.frozen + ownFrozen,
    );
  }

  private getNextAmount(context: BiddingContext): number {
    const { lot, leader } = context;
    return leader ? leader.amount + (lot.minStep ?? 1) : (lot.startPrice ?? 1);
  }

  private getMinAmount(lot: LockedLot): number {
    const startPrice = lot.startPrice ?? 1;

    if (lot.bidCount === 0 || lot.currentPrice === null) {
      return startPrice;
    }

    return lot.currentPrice + (lot.minStep ?? 1);
  }

  private autoBidKey(): string {
    return `${AUTO_BID_KEY_PREFIX}${randomUUID()}`;
  }

  private async lockLot(
    tx: Prisma.TransactionClient,
    lotId: number,
  ): Promise<LockedLot> {
    const [lot] = await tx.$queryRaw<LockedLot[]>`
      SELECT "id", "sellerId", "title", "status", "startPrice", "minStep", "currentPrice", "bidCount", "endsAt", "extensionCount"
      FROM "Lot"
      WHERE "id" = ${lotId}
      FOR UPDATE
    `;

    if (!lot) {
      throw new NotFoundException(
        apiError(ErrorCode.LOT_NOT_FOUND, 'Lot not found'),
      );
    }

    return lot;
  }

  private validateIdempotencyKey(key: string | undefined): string {
    const trimmed = key?.trim();

    if (
      !trimmed ||
      trimmed.length < IDEMPOTENCY_KEY_MIN_LENGTH ||
      trimmed.length > IDEMPOTENCY_KEY_MAX_LENGTH
    ) {
      throw new BadRequestException(
        apiError(
          ErrorCode.BID_IDEMPOTENCY_KEY_REQUIRED,
          'Idempotency-Key header is required',
          [
            {
              field: 'Idempotency-Key',
              rule: 'length',
              params: {
                min: IDEMPOTENCY_KEY_MIN_LENGTH,
                max: IDEMPOTENCY_KEY_MAX_LENGTH,
              },
            },
          ],
        ),
      );
    }

    return trimmed;
  }

  private getExtension(lot: LockedLot): LotExtension | null {
    if (!lot.endsAt) {
      return null;
    }

    const timeLeftMs = lot.endsAt.getTime() - Date.now();

    if (
      timeLeftMs >= ANTI_SNIPING_WINDOW_MS ||
      lot.extensionCount >= ANTI_SNIPING_MAX_EXTENSIONS
    ) {
      return null;
    }

    return {
      endsAt: new Date(lot.endsAt.getTime() + ANTI_SNIPING_EXTENSION_MS),
      extensionCount: lot.extensionCount + 1,
    };
  }

  private async findReplay(
    db: DbClient,
    userId: string,
    lotId: number,
    idempotencyKey: string,
  ): Promise<PlaceBidResult | null> {
    const existing = await db.bid.findUnique({
      where: { bidderId_idempotencyKey: { bidderId: userId, idempotencyKey } },
      select: { ...BID_SELECT, lotId: true },
    });

    if (!existing) {
      return null;
    }

    if (existing.lotId !== lotId) {
      throw new ConflictException(
        apiError(
          ErrorCode.BID_IDEMPOTENCY_KEY_REUSED,
          'Idempotency-Key was already used for another lot',
        ),
      );
    }

    const { lotId: _lotId, ...bid } = existing;
    const lot = await db.lot.findUniqueOrThrow({
      where: { id: lotId },
      select: LOT_STATE_SELECT,
    });

    return {
      bid,
      lot,
      outbidUserId: null,
      extendedEndsAt: null,
      events: [],
      notifications: [],
    };
  }
}

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { LotEventType } from '../../common/constants/lot-events.js';
import { type LotEvent, LotStatus, NotificationType, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { AuctionSchedulerService } from '../auction-scheduler/auction-scheduler.service.js';
import { PUBLIC_LOT_STATUSES } from '../lots/constants/lot-transitions.js';
import type { DbClient } from '../lots/types/type.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { RealtimeService } from '../realtime/realtime.service.js';
import { WalletService } from '../wallet/wallet.service.js';
import {
  ANTI_SNIPING_EXTENSION_MS,
  ANTI_SNIPING_MAX_EXTENSIONS,
  ANTI_SNIPING_WINDOW_MS,
  BID_TRANSACTION_MAX_WAIT_MS,
  BID_TRANSACTION_TIMEOUT_MS,
  IDEMPOTENCY_KEY_MAX_LENGTH,
  IDEMPOTENCY_KEY_MIN_LENGTH,
} from './constants/bid.constants.js';
import type { BidsPageDto } from './dto/bid-response.dto.js';
import type { BidsQueryDto } from './dto/bids-query.dto.js';
import type { BidLeader, LockedLot, LotExtension, PlaceBidResult } from './types/type.js';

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
        {
          maxWait: BID_TRANSACTION_MAX_WAIT_MS,
          timeout: BID_TRANSACTION_TIMEOUT_MS,
        },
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

    this.realtime.publishLotEvents(result.events);
    await this.notifications.deliver(result.notifications);

    if (result.extendedEndsAt) {
      await this.auctionScheduler.scheduleClose(lotId, result.extendedEndsAt);
    }

    return result;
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
    const extension = this.getExtension(lot);

    const leader = await tx.bid.findFirst({
      where: { lotId },
      orderBy: { amount: 'desc' },
      select: { bidderId: true, amount: true },
    });

    const outbidUserId =
      leader && leader.bidderId !== userId ? leader.bidderId : null;
    const wallets = await this.walletService.lockWallets(
      tx,
      outbidUserId ? [userId, outbidUserId] : [userId],
    );

    const bidderWallet = wallets.get(userId);
    if (!bidderWallet) {
      throw new NotFoundException(
        apiError(ErrorCode.WALLET_NOT_FOUND, 'Wallet not found'),
      );
    }

    const alreadyFrozen = this.getOwnFrozenAmount(leader, userId);
    await this.walletService.freeze(
      tx,
      bidderWallet,
      amount - alreadyFrozen,
      lotId,
    );

    if (leader && outbidUserId) {
      const outbidWallet = wallets.get(outbidUserId);
      if (outbidWallet) {
        await this.walletService.unfreeze(
          tx,
          outbidWallet,
          leader.amount,
          lotId,
        );
      }
    }

    const bid = await tx.bid.create({
      data: { lotId, bidderId: userId, amount, idempotencyKey },
      select: BID_SELECT,
    });

    const updatedLot = await tx.lot.update({
      where: { id: lotId },
      data: {
        currentPrice: amount,
        bidCount: { increment: 1 },
        ...(extension ? { endsAt: extension.endsAt, extensionCount: extension.extensionCount } : {}),
      },
      select: LOT_STATE_SELECT,
    });

    const events: LotEvent[] = [];

    const bidEvent = await tx.lotEvent.create({
      data: {
        lotId,
        type: LotEventType.BID_PLACED,
        payload: {
          bidId: bid.id,
          bidderId: userId,
          bidderUsername: bid.bidder.username,
          amount,
          outbidUserId,
          currentPrice: amount,
          bidCount: updatedLot.bidCount,
        },
      },
    });
    events.push(bidEvent);

    if (extension) {
      const extendedEvent = await tx.lotEvent.create({
        data: {
          lotId,
          type: LotEventType.LOT_EXTENDED,
          payload: {
            endsAt: extension.endsAt.toISOString(),
            extensionCount: extension.extensionCount,
            maxExtensions: ANTI_SNIPING_MAX_EXTENSIONS,
            extendedByMs: ANTI_SNIPING_EXTENSION_MS,
          },
        },
      });
      events.push(extendedEvent);
    }

    const notifications = await this.notifications.createMany(
      tx,
      outbidUserId
        ? [
            {
              userId: outbidUserId,
              type: NotificationType.OUTBID,
              lotId,
              payload: {
                lotId,
                lotTitle: lot.title,
                amount,
                byUsername: bid.bidder.username,
              },
            },
          ]
        : [],
    );

    return {
      bid,
      lot: updatedLot,
      outbidUserId,
      extendedEndsAt: extension?.endsAt ?? null,
      events,
      notifications,
    };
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

  private assertBiddable(lot: LockedLot, userId: string, amount: number): void {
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

  private getMinAmount(lot: LockedLot): number {
    const startPrice = lot.startPrice ?? 1;

    if (lot.bidCount === 0 || lot.currentPrice === null) {
      return startPrice;
    }

    return lot.currentPrice + (lot.minStep ?? 1);
  }

  private getOwnFrozenAmount(leader: BidLeader | null, userId: string): number {
    return leader?.bidderId === userId ? leader.amount : 0;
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

    if(timeLeftMs >= ANTI_SNIPING_WINDOW_MS ||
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

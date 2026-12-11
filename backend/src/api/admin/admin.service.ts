import { ConflictException, Injectable } from '@nestjs/common';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { LotStatus, NotificationType, type Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { LotActor } from '../lots/constants/lot-transitions.js';
import type { LotResponseDto } from '../lots/dto/lot-response.dto.js';
import { LotsService } from '../lots/lots.service.js';
import { WalletService } from '../wallet/wallet.service.js';
import { AuctionSchedulerService } from '../auction-scheduler/auction-scheduler.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { RealtimeService } from '../realtime/realtime.service.js';
import { LotEventType } from '../../common/constants/lot-events.js';
import type { AuditActionType, LotChangeResult } from './types/type.js';

export const AuditAction = {
  LOT_APPROVED: 'LOT_APPROVED',
  LOT_REJECTED: 'LOT_REJECTED',
  LOT_CANCELLED: 'LOT_CANCELLED',
} as const;

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly lotsService: LotsService,
    private readonly walletService: WalletService,
    private readonly auctionScheduler: AuctionSchedulerService,
    private readonly realtime: RealtimeService,
    private readonly notifications: NotificationsService,
  ) {}

  getModerationQueue(): Promise<LotResponseDto[]> {
    return this.lotsService.findByStatus(LotStatus.MODERATION);
  }

  private scheduleLot = async (lot: LotResponseDto) => {
    if (lot.startsAt && lot.endsAt) {
      if (lot.status === LotStatus.SCHEDULED) {
        await this.auctionScheduler.scheduleStart(lot.id, lot.startsAt);
      }
      await this.auctionScheduler.scheduleClose(lot.id, lot.endsAt);
    }
  };

  async approveLot(adminId: string, lotId: number): Promise<LotResponseDto> {
    const { updated, events, notifications } = await this.prisma.$transaction(
      async (tx): Promise<LotChangeResult> => {
        const lot = await this.lotsService.getLot(lotId, tx);
        const now = Date.now();

        if (!lot.endsAt || lot.endsAt.getTime() <= now) {
          throw new ConflictException(
            apiError(
              ErrorCode.LOT_SCHEDULE_EXPIRED,
              'Lot end time has already passed',
            ),
          );
        }

        const target =
          lot.startsAt && lot.startsAt.getTime() > now
            ? LotStatus.SCHEDULED
            : LotStatus.LIVE;
        const updated = await this.lotsService.transition(
          lotId,
          lot.status,
          target,
          {
            actor: LotActor.ADMIN,
            data: { currentPrice: lot.startPrice },
            tx,
          },
        );

        await this.writeAudit(tx, adminId, AuditAction.LOT_APPROVED, lotId, {
          from: lot.status,
          to: target,
        });
        const events =
          target === LotStatus.LIVE
            ? [
                await tx.lotEvent.create({
                  data: {
                    lotId,
                    type: LotEventType.LOT_STARTED,
                    payload: {
                      status: LotStatus.LIVE,
                      endsAt: lot.endsAt.toISOString(),
                    },
                  },
                }),
              ]
            : [];

        const notifications = await this.notifications.createMany(tx, [
          {
            userId: lot.seller.id,
            type: NotificationType.LOT_APPROVED,
            lotId,
            payload: {
              lotId,
              lotTitle: lot.title,
              status: target,
              startsAt: lot.startsAt?.toISOString() ?? null,
              endsAt: lot.endsAt.toISOString(),
            },
          },
        ]);

        return { updated, events, notifications };
      },
    );
    this.realtime.publishLotEvents(events);
    await this.notifications.deliver(notifications);
    await this.scheduleLot(updated);
    return updated;
  }

  async rejectLot(
    adminId: string,
    lotId: number,
    reason: string,
  ): Promise<LotResponseDto> {
    const { updated, notifications } = await this.prisma.$transaction(async (tx): Promise<LotChangeResult> => {
      const lot = await this.lotsService.getLot(lotId, tx);

      const updated = await this.lotsService.transition(
        lotId,
        lot.status,
        LotStatus.DRAFT,
        {
          actor: LotActor.ADMIN,
          data: { rejectReason: reason },
          tx,
        },
      );

      await this.writeAudit(tx, adminId, AuditAction.LOT_REJECTED, lotId, {
        from: lot.status,
        to: LotStatus.DRAFT,
        reason,
      });

      const notifications = await this.notifications.createMany(tx, [
        {
          userId: lot.seller.id,
          type: NotificationType.LOT_REJECTED,
          lotId,
          payload: { lotId, lotTitle: lot.title, reason },
        },
      ]);

      return { updated, events: [], notifications };
    });

    await this.notifications.deliver(notifications);
    return updated;
  }

  async cancelLot(
    adminId: string,
    lotId: number,
    reason: string,
  ): Promise<LotResponseDto> {
    const { updated, events } = await this.prisma.$transaction(
      async (tx): Promise<LotChangeResult> => {
        const lot = await this.lotsService.getLot(lotId, tx);

        const updated = await this.lotsService.transition(
          lotId,
          lot.status,
          LotStatus.CANCELLED,
          {
            actor: LotActor.ADMIN,
            tx,
          },
        );

        if (lot.status === LotStatus.LIVE) {
          await this.releaseLeaderFunds(tx, lotId);
        }

        await this.writeAudit(tx, adminId, AuditAction.LOT_CANCELLED, lotId, {
          from: lot.status,
          to: LotStatus.CANCELLED,
          reason,
        });

        const event = await tx.lotEvent.create({
          data: {
            lotId,
            type: LotEventType.LOT_CANCELLED,
            payload: {
              status: LotStatus.CANCELLED,
              cancelledBy: LotActor.ADMIN,
              reason,
            },
          },
        });

        return { updated, events: [event], notifications: [] };
      },
    );

    this.realtime.publishLotEvents(events);
    return updated;
  }

  private async releaseLeaderFunds(
    tx: Prisma.TransactionClient,
    lotId: number,
  ): Promise<void> {
    const leader = await tx.bid.findFirst({
      where: { lotId },
      orderBy: { amount: 'desc' },
      select: { bidderId: true, amount: true },
    });

    if (!leader) {
      return;
    }

    const wallet = await this.walletService.lockOne(tx, leader.bidderId);
    await this.walletService.unfreeze(tx, wallet, leader.amount, lotId);
  }

  private async writeAudit(
    tx: Prisma.TransactionClient,
    actorId: string,
    action: AuditActionType,
    lotId: number,
    meta: Prisma.InputJsonObject,
  ): Promise<void> {
    await tx.auditLog.create({
      data: {
        actorId,
        action,
        targetType: 'LOT',
        targetId: String(lotId),
        meta,
      },
    });
  }
}

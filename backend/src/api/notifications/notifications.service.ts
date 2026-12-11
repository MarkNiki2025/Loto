import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import type { Notification, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { RealtimeEvent } from '../realtime/constants/realtime.constants.js';
import { UUID_PATTERN } from '../wallet/constants/wallet.constants.js';
import { RealtimeService } from '../realtime/realtime.service.js';
import type {
  NotificationDto,
  NotificationsPageDto,
  ReadAllResultDto,
  UnreadCountDto,
} from './dto/notification-response.dto.js';
import type { NotificationsQueryDto } from './dto/notifications-query.dto.js';
import type { CreateNotificationInput } from './types/type.js';

const NOTIFICATION_SELECT = {
  id: true,
  type: true,
  lotId: true,
  payload: true,
  readAt: true,
  createdAt: true,
} satisfies Prisma.NotificationSelect;

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
  ) {}

  createMany(
    tx: Prisma.TransactionClient,
    inputs: readonly CreateNotificationInput[],
  ): Promise<Notification[]> {
    if (inputs.length === 0) {
      return Promise.resolve([]);
    }

    return tx.notification.createManyAndReturn({ data: [...inputs] });
  }

  async deliver(notifications: readonly Notification[]): Promise<void> {
    if (notifications.length === 0) {
      return;
    }

    for (const notification of notifications) {
      this.realtime.emitToUser(
        notification.userId,
        RealtimeEvent.NOTIFICATION,
        this.toDto(notification),
      );
    }

    try {
      await this.logAsEmail(notifications);
    } catch (error) {
      this.logger.error(
        'Failed to log notification emails',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async list(
    userId: string,
    query: NotificationsQueryDto,
  ): Promise<NotificationsPageDto> {
    const rows = await this.prisma.notification.findMany({
      where: {
        userId,
        ...(query.unreadOnly ? { readAt: null } : {}),
        ...(query.cursor ? { id: { lt: query.cursor } } : {}),
      },
      orderBy: { id: 'desc' },
      take: query.limit + 1,
      select: NOTIFICATION_SELECT,
    });

    const items = rows.slice(0, query.limit);
    const hasMore = rows.length > query.limit;

    return {
      items,
      nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
    };
  }

  async countUnread(userId: string): Promise<UnreadCountDto> {
    const count = await this.prisma.notification.count({
      where: { userId, readAt: null },
    });
    return { count };
  }

  async markRead(userId: string, id: string): Promise<NotificationDto> {
    if (!UUID_PATTERN.test(id)) {
      throw this.notFound();
    }

    await this.prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });

    const notification = await this.prisma.notification.findFirst({
      where: { id, userId },
      select: NOTIFICATION_SELECT,
    });

    if (!notification) {
      throw this.notFound();
    }

    return notification;
  }

  async markAllRead(userId: string): Promise<ReadAllResultDto> {
    const { count } = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { updated: count };
  }

  private async logAsEmail(
    notifications: readonly Notification[],
  ): Promise<void> {
    const userIds = [...new Set(notifications.map((item) => item.userId))];
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, email: true, locale: true },
    });
    const byId = new Map(users.map((user) => [user.id, user]));

    for (const notification of notifications) {
      const user = byId.get(notification.userId);
      this.logger.log(
        `email to=${user?.email ?? notification.userId} locale=${user?.locale ?? '-'} type=${notification.type} lot=${notification.lotId ?? '-'} payload=${JSON.stringify(notification.payload)}`,
      );
    }
  }

  private notFound(): NotFoundException {
    return new NotFoundException(
      apiError(ErrorCode.NOTIFICATION_NOT_FOUND, 'Notification not found'),
    );
  }

  private toDto(notification: Notification): NotificationDto {
    return {
      id: notification.id,
      type: notification.type,
      lotId: notification.lotId,
      payload: notification.payload,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
    };
  }
}

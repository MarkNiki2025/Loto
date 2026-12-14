import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { apiError, ErrorCode } from '../../../common/constants/error-codes.js';
import { PrismaService } from '../../../infra/prisma/prisma.service.js';
import { UUID_PATTERN } from '../../wallet/constants/wallet.constants.js';
import type {
  NotificationDto,
  NotificationsPageDto,
  ReadAllResultDto,
  UnreadCountDto,
} from './dto/notification-response.dto.js';
import type { NotificationsQueryDto } from './dto/notifications-query.dto.js';

const NOTIFICATION_SELECT = {
  id: true,
  type: true,
  lotId: true,
  payload: true,
  readAt: true,
  createdAt: true,
} satisfies Prisma.NotificationSelect;

@Injectable()
export class AppNotificationsService {
  constructor(private readonly prisma: PrismaService) {}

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

  private notFound(): NotFoundException {
    return new NotFoundException(
      apiError(ErrorCode.NOTIFICATION_NOT_FOUND, 'Notification not found'),
    );
  }
}

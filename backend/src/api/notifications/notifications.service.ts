import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Notification, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { RealtimeEvent } from '../realtime/constants/realtime.constants.js';
import { RealtimeService } from '../realtime/realtime.service.js';
import {
  NOTIFICATION_EMAIL_QUEUE,
  SEND_NOTIFICATION_EMAIL_JOB,
  type NotificationEmailQueue,
} from './email/types/types.js';
import { getNotificationEmailConfig } from './email/notification-email.config.js';
import type { CreateNotificationInput } from './types/type.js';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
    @InjectQueue(NOTIFICATION_EMAIL_QUEUE)
    private readonly emailQueue: NotificationEmailQueue,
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
        {
          id: notification.id,
          type: notification.type,
          lotId: notification.lotId,
          payload: notification.payload,
          readAt: notification.readAt,
          createdAt: notification.createdAt,
        },
      );
    }

    if (!getNotificationEmailConfig().enabled) {
      return;
    }

    for (const notification of notifications) {
      try {
        await this.emailQueue.add(
          SEND_NOTIFICATION_EMAIL_JOB,
          { notificationId: notification.id },
          { jobId: `notification-email-${notification.id}` },
        );
      } catch (error) {
        this.logger.error(
          `Failed to queue notification email notification=${notification.id}`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
  }
}

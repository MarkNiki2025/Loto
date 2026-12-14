import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { RealtimeModule } from '../realtime/realtime.module.js';
import { AppNotificationsService } from './app-notifications/app-notifications.service.js';
import { NotificationsController } from './app-notifications/controllers/notifications.controller.js';
import { NOTIFICATION_EMAIL_QUEUE } from './email/types/types.js';
import { NotificationEmailProcessor } from './email/notification-email.processor.js';
import { NotificationEmailService } from './email/notification-email.service.js';
import { NotificationEmailTemplatesService } from './email/notification-email-templates.service.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [
    BullModule.registerQueue({ name: NOTIFICATION_EMAIL_QUEUE }),
    RealtimeModule,
  ],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    AppNotificationsService,
    NotificationEmailService,
    NotificationEmailTemplatesService,
    NotificationEmailProcessor,
  ],
  exports: [
    NotificationsService,
    AppNotificationsService,
    NotificationEmailTemplatesService,
  ],
})
export class NotificationsModule {}

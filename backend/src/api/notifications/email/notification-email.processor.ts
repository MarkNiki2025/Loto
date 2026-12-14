import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import {
  NOTIFICATION_EMAIL_QUEUE,
  SEND_NOTIFICATION_EMAIL_JOB,
  type NotificationEmailJobData,
} from './types/types.js';
import { NotificationEmailService } from './notification-email.service.js';

@Processor(NOTIFICATION_EMAIL_QUEUE)
export class NotificationEmailProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationEmailProcessor.name);

  constructor(private readonly email: NotificationEmailService) {
    super();
  }

  async process(job: Job<NotificationEmailJobData>): Promise<void> {
    if (job.name !== SEND_NOTIFICATION_EMAIL_JOB) {
      throw new Error(`Unsupported notification email job=${job.name}`);
    }

    try {
      await this.email.send(job.data.notificationId);
    } catch (error) {
      this.logger.error(
        `Failed notification email notification=${job.data.notificationId} attempt=${job.attemptsMade + 1}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}

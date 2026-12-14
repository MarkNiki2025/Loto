import { Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import { PrismaService } from '../../../infra/prisma/prisma.service.js';
import { getNotificationEmailConfig } from './notification-email.config.js';
import { NotificationEmailTemplatesService } from './notification-email-templates.service.js';

@Injectable()
export class NotificationEmailService implements OnModuleDestroy {
  private readonly logger = new Logger(NotificationEmailService.name);
  private readonly config = getNotificationEmailConfig();
  private readonly transporter: Transporter | null = this.config.enabled
    ? nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: this.config.gmailUser,
          pass: this.config.gmailAppPassword,
        },
      })
    : null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly templates: NotificationEmailTemplatesService,
  ) {
    if (!this.config.enabled) {
      this.logger.log('Gmail email notifications are disabled');
    }
  }

  async send(notificationId: string): Promise<void> {
    if (!this.config.enabled || !this.transporter) {
      return;
    }

    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
      include: { user: { select: { email: true, locale: true } } },
    });

    if (!notification) {
      this.logger.warn(
        `Skipping email for missing notification=${notificationId}`,
      );
      return;
    }

    const content = await this.templates.buildForNotification(
      notification,
      notification.user.locale,
      this.config.appUrl,
    );
    const result = await this.transporter.sendMail({
      from: this.config.gmailUser,
      to: notification.user.email,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });

    this.logger.log(
      `Sent notification email notification=${notificationId} messageId=${result.messageId || 'unknown'}`,
    );
  }

  onModuleDestroy(): void {
    this.transporter?.close();
  }
}

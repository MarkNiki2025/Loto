import { BadRequestException, Injectable } from '@nestjs/common';
import {
  Locale,
  NotificationType,
  type Notification,
  type Prisma,
} from '../../../generated/prisma/client.js';
import { apiError, ErrorCode } from '../../../common/constants/error-codes.js';
import { PrismaService } from '../../../infra/prisma/prisma.service.js';
import {
  DEFAULT_EMAIL_BRANDING,
  EMAIL_TEMPLATE_VARIABLES,
  getDefaultEmailTemplate,
} from './notification-email-defaults.js';
import { buildNotificationEmail } from './notification-email-content.js';
import {
  getEmailTemplateTokens,
  isSafeColor,
  parseEmailTemplateDocument,
  toPrismaJson,
} from './notification-email-template-renderer.js';
import type {
  EmailBranding,
  EmailTemplateDraft,
  EmailTemplateView,
} from './types/notification-email-template.types.js';

const EMAIL_BRANDING_ID = 'default';
const MAX_SUBJECT_LENGTH = 180;
const MAX_CTA_LABEL_LENGTH = 80;
const MAX_FOOTER_LENGTH = 300;

@Injectable()
export class NotificationEmailTemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<{
    templates: EmailTemplateView[];
    branding: EmailBranding;
  }> {
    const [savedTemplates, branding] = await Promise.all([
      this.prisma.notificationEmailTemplate.findMany(),
      this.getBranding(),
    ]);
    const savedByKey = new Map(
      savedTemplates.map((template) => [
        `${template.notificationType}:${template.locale}`,
        template,
      ]),
    );
    const templates = Object.values(NotificationType).flatMap(
      (notificationType) =>
        Object.values(Locale).map((locale) => {
          const key = `${notificationType}:${locale}`;
          const saved = savedByKey.get(key);
          const draft = saved
            ? this.readSavedTemplate(saved)
            : getDefaultEmailTemplate(notificationType, locale);

          return {
            ...draft,
            isCustomized: Boolean(saved),
            availableVariables:
              EMAIL_TEMPLATE_VARIABLES[notificationType][locale],
          };
        }),
    );

    return { templates, branding };
  }

  async saveTemplate(input: {
    notificationType: NotificationType;
    locale: Locale;
    subject: string;
    body: unknown;
    ctaLabel?: string | null;
  }): Promise<EmailTemplateDraft> {
    const draft = this.validateDraft(input);
    const saved = await this.prisma.notificationEmailTemplate.upsert({
      where: {
        notificationType_locale: {
          notificationType: draft.notificationType,
          locale: draft.locale,
        },
      },
      update: {
        subject: draft.subject,
        body: toPrismaJson(draft.body),
        ctaLabel: draft.ctaLabel,
      },
      create: {
        ...draft,
        body: toPrismaJson(draft.body),
      },
    });

    return this.readSavedTemplate(saved);
  }

  async resetTemplate(
    notificationType: NotificationType,
    locale: Locale,
  ): Promise<EmailTemplateDraft> {
    await this.prisma.notificationEmailTemplate.deleteMany({
      where: { notificationType, locale },
    });
    return getDefaultEmailTemplate(notificationType, locale);
  }

  async saveBranding(input: EmailBranding): Promise<EmailBranding> {
    const branding = this.validateBranding(input);
    const saved = await this.prisma.notificationEmailBranding.upsert({
      where: { id: EMAIL_BRANDING_ID },
      update: branding,
      create: { id: EMAIL_BRANDING_ID, ...branding },
    });
    return this.readSavedBranding(saved);
  }

  async resetBranding(): Promise<EmailBranding> {
    await this.prisma.notificationEmailBranding.deleteMany({
      where: { id: EMAIL_BRANDING_ID },
    });
    return DEFAULT_EMAIL_BRANDING;
  }

  async preview(input: {
    notificationType: NotificationType;
    locale: Locale;
    subject: string;
    body: unknown;
    ctaLabel?: string | null;
    branding?: EmailBranding;
  }) {
    const draft = this.validateDraft(input);
    const branding = input.branding
      ? this.validateBranding(input.branding)
      : await this.getBranding();

    return buildNotificationEmail(
      this.sampleNotification(draft.notificationType),
      draft.locale,
      this.getAppUrl(),
      draft,
      branding,
    );
  }

  async buildForNotification(
    notification: Pick<Notification, 'type' | 'lotId' | 'payload'>,
    locale: Locale,
    appUrl: URL,
  ) {
    const [saved, branding] = await Promise.all([
      this.prisma.notificationEmailTemplate.findUnique({
        where: {
          notificationType_locale: {
            notificationType: notification.type,
            locale,
          },
        },
      }),
      this.getBranding(),
    ]);
    const template = saved
      ? this.readSavedTemplate(saved)
      : getDefaultEmailTemplate(notification.type, locale);

    return buildNotificationEmail(
      notification,
      locale,
      appUrl,
      template,
      branding,
    );
  }

  private validateDraft(input: {
    notificationType: NotificationType;
    locale: Locale;
    subject: string;
    body: unknown;
    ctaLabel?: string | null;
  }): EmailTemplateDraft {
    try {
      const subject = input.subject.trim();
      const ctaLabel = input.ctaLabel?.trim() || null;
      if (!subject || subject.length > MAX_SUBJECT_LENGTH) {
        throw new Error(
          `Subject must contain 1-${MAX_SUBJECT_LENGTH} characters`,
        );
      }
      if (ctaLabel && ctaLabel.length > MAX_CTA_LABEL_LENGTH) {
        throw new Error(
          `Button label must be at most ${MAX_CTA_LABEL_LENGTH} characters`,
        );
      }

      const body = parseEmailTemplateDocument(input.body);
      this.validateTokens(input.notificationType, input.locale, subject, body);

      return {
        notificationType: input.notificationType,
        locale: input.locale,
        subject,
        body,
        ctaLabel,
      };
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      throw new BadRequestException(
        apiError(ErrorCode.VALIDATION_FAILED, error.message),
      );
    }
  }

  private validateTokens(
    notificationType: NotificationType,
    locale: Locale,
    subject: string,
    body: EmailTemplateDraft['body'],
  ): void {
    const allowed = new Set(
      EMAIL_TEMPLATE_VARIABLES[notificationType][locale].map(
        ({ name }) => name,
      ),
    );
    const invalid = getEmailTemplateTokens(subject, body).filter(
      (token) => !allowed.has(token),
    );
    if (invalid.length) {
      throw new Error(`Unsupported template variable: ${invalid.join(', ')}`);
    }
  }

  private validateBranding(input: EmailBranding): EmailBranding {
    if (!isSafeColor(input.primaryColor) || !isSafeColor(input.buttonColor)) {
      throw new BadRequestException(
        apiError(
          ErrorCode.VALIDATION_FAILED,
          'Brand colors must be six-digit hexadecimal colors',
        ),
      );
    }
    if (
      typeof input.footerTextUk !== 'string' ||
      typeof input.footerTextEn !== 'string' ||
      input.footerTextUk.trim().length > MAX_FOOTER_LENGTH ||
      input.footerTextEn.trim().length > MAX_FOOTER_LENGTH
    ) {
      throw new BadRequestException(
        apiError(
          ErrorCode.VALIDATION_FAILED,
          `Footer text must be at most ${MAX_FOOTER_LENGTH} characters`,
        ),
      );
    }

    return {
      primaryColor: input.primaryColor,
      buttonColor: input.buttonColor,
      footerTextUk: input.footerTextUk.trim(),
      footerTextEn: input.footerTextEn.trim(),
    };
  }

  private async getBranding(): Promise<EmailBranding> {
    const saved = await this.prisma.notificationEmailBranding.findUnique({
      where: { id: EMAIL_BRANDING_ID },
    });
    return saved ? this.readSavedBranding(saved) : DEFAULT_EMAIL_BRANDING;
  }

  private readSavedBranding(saved: EmailBranding): EmailBranding {
    return this.validateBranding(saved);
  }

  private readSavedTemplate(saved: {
    notificationType: NotificationType;
    locale: Locale;
    subject: string;
    body: Prisma.JsonValue;
    ctaLabel: string | null;
  }): EmailTemplateDraft {
    const draft = this.validateDraft({
      ...saved,
      body: saved.body,
    });
    return draft;
  }

  private sampleNotification(
    type: NotificationType,
  ): Pick<Notification, 'type' | 'lotId' | 'payload'> {
    const common = { lotTitle: 'Omega Speedmaster', amount: 45_000 };
    const payload: Prisma.JsonObject = {
      ...common,
      byUsername: 'Iryna',
      winnerUsername: 'Iryna',
      endsAt: '2026-12-14T18:30:00.000Z',
      reason:
        type === NotificationType.OUTBID
          ? 'INSUFFICIENT_FUNDS'
          : 'Потрібно додати детальний опис',
      autoBidExhausted: true,
    };
    return {
      type,
      lotId: type === NotificationType.LOT_REJECTED ? null : 42,
      payload,
    };
  }

  private getAppUrl(): URL {
    const value = process.env.APP_URL?.trim();
    if (!value) {
      throw new Error('APP_URL is required to preview email templates');
    }
    const appUrl = new URL(value);
    if (appUrl.protocol !== 'http:' && appUrl.protocol !== 'https:') {
      throw new Error('APP_URL must use HTTP or HTTPS');
    }
    return appUrl;
  }
}

import type {
  Locale,
  NotificationType,
} from '../../../../generated/prisma/client.js';

export interface EmailTemplateNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{
    type: string;
    attrs?: Record<string, unknown>;
  }>;
  content?: EmailTemplateNode[];
}

export interface EmailTemplateDocument extends EmailTemplateNode {
  type: 'doc';
  content: EmailTemplateNode[];
}

export interface EmailTemplateDraft {
  notificationType: NotificationType;
  locale: Locale;
  subject: string;
  body: EmailTemplateDocument;
  ctaLabel: string | null;
}

export interface EmailTemplateView extends EmailTemplateDraft {
  isCustomized: boolean;
  availableVariables: Array<{
    name: string;
    label: string;
    example: string;
  }>;
}

export interface EmailBranding {
  primaryColor: string;
  buttonColor: string;
  footerTextUk: string;
  footerTextEn: string;
}

export type NotificationEmailPreview = {
  subject: string;
  text: string;
  html: string;
};

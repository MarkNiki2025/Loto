import type { JSONContent } from "@tiptap/core";

export const EMAIL_NOTIFICATION_TYPES = [
  "OUTBID",
  "WON",
  "LOT_ENDING",
  "LOT_SOLD",
  "LOT_APPROVED",
  "LOT_REJECTED",
] as const;

export type EmailNotificationType = (typeof EMAIL_NOTIFICATION_TYPES)[number];
export type EmailLocale = "uk" | "en";

export type EmailTemplateDraft = {
  notificationType: EmailNotificationType;
  locale: EmailLocale;
  subject: string;
  body: JSONContent;
  ctaLabel: string | null;
};

export type EmailTemplateView = EmailTemplateDraft & {
  isCustomized: boolean;
  availableVariables: Array<{
    name: string;
    label: string;
    example: string;
  }>;
};

export type EmailBranding = {
  primaryColor: string;
  buttonColor: string;
  footerTextUk: string;
  footerTextEn: string;
};

export type EmailTemplateList = {
  templates: EmailTemplateView[];
  branding: EmailBranding;
};

export type EmailPreview = {
  subject: string;
  text: string;
  html: string;
};

export type EmailTemplatePreviewInput = EmailTemplateDraft & {
  branding: EmailBranding;
};

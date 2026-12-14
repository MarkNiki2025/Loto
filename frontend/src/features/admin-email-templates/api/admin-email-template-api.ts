import { request } from "@/shared/api";
import type {
  EmailBranding,
  EmailLocale,
  EmailNotificationType,
  EmailPreview,
  EmailTemplateDraft,
  EmailTemplateList,
  EmailTemplatePreviewInput,
} from "../types/type";

export function fetchAdminEmailTemplates(
  signal?: AbortSignal,
): Promise<EmailTemplateList> {
  return request<EmailTemplateList>("/admin/email-templates", { signal });
}

export function saveAdminEmailTemplate(
  template: EmailTemplateDraft,
): Promise<EmailTemplateDraft> {
  return request<EmailTemplateDraft>(
    `/admin/email-templates/${template.notificationType}/${template.locale}`,
    {
      method: "PUT",
      body: {
        subject: template.subject,
        body: template.body,
        ctaLabel: template.ctaLabel,
      },
    },
  );
}

export function resetAdminEmailTemplate(
  notificationType: EmailNotificationType,
  locale: EmailLocale,
): Promise<EmailTemplateDraft> {
  return request<EmailTemplateDraft>(
    `/admin/email-templates/${notificationType}/${locale}`,
    { method: "DELETE" },
  );
}

export function saveAdminEmailBranding(
  branding: EmailBranding,
): Promise<EmailBranding> {
  return request<EmailBranding>("/admin/email-templates/branding", {
    method: "PUT",
    body: branding,
  });
}

export function resetAdminEmailBranding(): Promise<EmailBranding> {
  return request<EmailBranding>("/admin/email-templates/branding", {
    method: "DELETE",
  });
}

export function previewAdminEmailTemplate(
  input: EmailTemplatePreviewInput,
  signal?: AbortSignal,
): Promise<EmailPreview> {
  return request<EmailPreview>("/admin/email-templates/preview", {
    method: "POST",
    body: input,
    signal,
  });
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import {
  useAdminEmailTemplatesQuery,
  useResetAdminEmailBrandingMutation,
  useResetAdminEmailTemplateMutation,
  useSaveAdminEmailBrandingMutation,
  useSaveAdminEmailTemplateMutation,
} from "../api/admin-email-template-queries";
import { previewAdminEmailTemplate } from "../api/admin-email-template-api";
import { EMAIL_NOTIFICATION_TYPES } from "../types/type";
import type {
  EmailBranding,
  EmailLocale,
  EmailNotificationType,
  EmailPreview,
  EmailTemplateDraft,
  EmailTemplateView,
} from "../types/type";
import { RichEmailEditor } from "./rich-email-editor";

type DrawerTab = "templates" | "branding";

function toDraft(template: EmailTemplateView): EmailTemplateDraft {
  return {
    notificationType: template.notificationType,
    locale: template.locale,
    subject: template.subject,
    body: template.body,
    ctaLabel: template.ctaLabel,
  };
}

export function EmailTemplatesDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("adminEmailTemplates");
  const [tab, setTab] = useState<DrawerTab>("templates");
  const [notificationType, setNotificationType] =
    useState<EmailNotificationType>("OUTBID");
  const [locale, setLocale] = useState<EmailLocale>("uk");
  const [templateOverride, setTemplateOverride] =
    useState<EmailTemplateDraft | null>(null);
  const [templateCustomizedOverride, setTemplateCustomizedOverride] =
    useState<boolean | null>(null);
  const [brandingOverride, setBrandingOverride] =
    useState<EmailBranding | null>(null);
  const [templateDirty, setTemplateDirty] = useState(false);
  const [brandingDirty, setBrandingDirty] = useState(false);
  const [preview, setPreview] = useState<EmailPreview | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const previewSequence = useRef(0);

  const templatesQuery = useAdminEmailTemplatesQuery(open);
  const saveTemplate = useSaveAdminEmailTemplateMutation();
  const resetTemplate = useResetAdminEmailTemplateMutation();
  const saveBranding = useSaveAdminEmailBrandingMutation();
  const resetBranding = useResetAdminEmailBrandingMutation();

  const selectedTemplate = useMemo(
    () =>
      templatesQuery.data?.templates.find(
        (template) =>
          template.notificationType === notificationType &&
          template.locale === locale,
      ),
    [templatesQuery.data, notificationType, locale],
  );
  const templateDraft = useMemo(
    () =>
      templateOverride ??
      (selectedTemplate ? toDraft(selectedTemplate) : null),
    [templateOverride, selectedTemplate],
  );
  const templateCustomized =
    templateCustomizedOverride ?? selectedTemplate?.isCustomized ?? false;
  const brandingDraft = useMemo(
    () => brandingOverride ?? templatesQuery.data?.branding ?? null,
    [brandingOverride, templatesQuery.data?.branding],
  );

  useEffect(() => {
    if (
      !open ||
      tab !== "templates" ||
      !templateDraft ||
      !brandingDraft
    ) {
      return;
    }

    const sequence = ++previewSequence.current;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setPreviewLoading(true);
      setPreviewError(false);
      void previewAdminEmailTemplate(
        { ...templateDraft, branding: brandingDraft },
        controller.signal,
      )
        .then((result) => {
          if (previewSequence.current === sequence) setPreview(result);
        })
        .catch(() => {
          if (!controller.signal.aborted && previewSequence.current === sequence) {
            setPreviewError(true);
          }
        })
        .finally(() => {
          if (previewSequence.current === sequence) setPreviewLoading(false);
        });
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, tab, templateDraft, brandingDraft]);

  const isDirty = templateDirty || brandingDirty;
  const closePanel = (nextOpen: boolean) => {
    if (!nextOpen && isDirty && !window.confirm(t("discardConfirm"))) return;
    onOpenChange(nextOpen);
  };

  const selectTemplate = (
    nextType: EmailNotificationType,
    nextLocale: EmailLocale,
  ) => {
    if (templateDirty && !window.confirm(t("discardConfirm"))) return;
    setNotificationType(nextType);
    setLocale(nextLocale);
    setTemplateOverride(null);
    setTemplateCustomizedOverride(null);
    setTemplateDirty(false);
    setPreview(null);
    setPreviewError(false);
  };

  const updateTemplate = (changes: Partial<EmailTemplateDraft>) => {
    if (!templateDraft) return;
    setTemplateOverride({ ...templateDraft, ...changes });
    setTemplateDirty(true);
  };

  const updateBranding = (changes: Partial<EmailBranding>) => {
    if (!brandingDraft) return;
    setBrandingOverride({ ...brandingDraft, ...changes });
    setBrandingDirty(true);
  };

  const handleSaveTemplate = async () => {
    if (!templateDraft) return;
    try {
      const saved = await saveTemplate.mutateAsync(templateDraft);
      setTemplateOverride(saved);
      setTemplateCustomizedOverride(true);
      setTemplateDirty(false);
      toast.success(t("saved"));
    } catch {
      toast.error(t("saveError"));
    }
  };

  const handleResetTemplate = async () => {
    if (!templateCustomized) return;
    if (!window.confirm(t("resetConfirm"))) return;
    try {
      const restored = await resetTemplate.mutateAsync({
        notificationType,
        locale,
      });
      setTemplateDirty(false);
      setTemplateOverride(restored);
      setTemplateCustomizedOverride(false);
      toast.success(t("reset"));
    } catch {
      toast.error(t("saveError"));
    }
  };

  const handleSaveBranding = async () => {
    if (!brandingDraft) return;
    try {
      const saved = await saveBranding.mutateAsync(brandingDraft);
      setBrandingOverride(saved);
      setBrandingDirty(false);
      toast.success(t("saved"));
    } catch {
      toast.error(t("saveError"));
    }
  };

  const handleResetBranding = async () => {
    if (!window.confirm(t("resetConfirm"))) return;
    try {
      const restored = await resetBranding.mutateAsync();
      setBrandingDirty(false);
      setBrandingOverride(restored);
      toast.success(t("reset"));
    } catch {
      toast.error(t("saveError"));
    }
  };

  const templateBusy = saveTemplate.isPending || resetTemplate.isPending;
  const brandingBusy = saveBranding.isPending || resetBranding.isPending;

  return (
    <Sheet
      open={open}
      onOpenChange={closePanel}
      title={t("title")}
      description={t("description")}
      closeLabel={t("close")}
    >
      <div className="flex shrink-0 gap-2 border-b px-5 pt-3 sm:px-7">
        <Button
          type="button"
          size="sm"
          variant={tab === "templates" ? "secondary" : "ghost"}
          aria-pressed={tab === "templates"}
          onClick={() => setTab("templates")}
        >
          {t("templatesTab")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={tab === "branding" ? "secondary" : "ghost"}
          aria-pressed={tab === "branding"}
          onClick={() => setTab("branding")}
        >
          {t("brandingTab")}
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
        {templatesQuery.isPending && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("loading")}
          </p>
        )}
        {templatesQuery.isError && (
          <p role="alert" className="text-sm text-destructive">
            {t("loadError")}
          </p>
        )}

        {templatesQuery.data && tab === "templates" && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
              <div className="space-y-2">
                <Label htmlFor="email-template-type">{t("typeLabel")}</Label>
                <select
                  id="email-template-type"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={notificationType}
                  onChange={(event) => {
                    const selected = EMAIL_NOTIFICATION_TYPES.find(
                      (type) => type === event.target.value,
                    );
                    if (selected) selectTemplate(selected, locale);
                  }}
                >
                  {EMAIL_NOTIFICATION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t(`types.${type}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-template-locale">
                  {t("languageLabel")}
                </Label>
                <select
                  id="email-template-locale"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={locale}
                  onChange={(event) => {
                    const selected =
                      event.target.value === "uk" || event.target.value === "en"
                        ? event.target.value
                        : null;
                    if (selected) selectTemplate(notificationType, selected);
                  }}
                >
                  <option value="uk">{t("languages.uk")}</option>
                  <option value="en">{t("languages.en")}</option>
                </select>
              </div>
            </div>

            {templateDraft && selectedTemplate && (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.9fr)]">
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold">{t("editTitle")}</h2>
                    <span className="text-xs text-muted-foreground">
                      {templateCustomized
                        ? t("customized")
                        : t("defaultTemplate")}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email-template-subject">
                      {t("subjectLabel")}
                    </Label>
                    <Input
                      id="email-template-subject"
                      maxLength={180}
                      value={templateDraft.subject}
                      onChange={(event) =>
                        updateTemplate({ subject: event.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("bodyLabel")}</Label>
                    <RichEmailEditor
                      key={`${notificationType}:${locale}`}
                      body={templateDraft.body}
                      variables={selectedTemplate.availableVariables}
                      onChange={(body) => updateTemplate({ body })}
                      labels={{
                        bold: t("format.bold"),
                        italic: t("format.italic"),
                        link: t("format.link"),
                        linkPrompt: t("format.linkPrompt"),
                        invalidLink: t("format.invalidLink"),
                        availableVariables: t("availableVariables"),
                      }}
                    />
                  </div>
                  {notificationType !== "LOT_REJECTED" && (
                    <div className="space-y-2">
                      <Label htmlFor="email-template-cta">
                        {t("ctaLabel")}
                      </Label>
                      <Input
                        id="email-template-cta"
                        maxLength={80}
                        value={templateDraft.ctaLabel ?? ""}
                        onChange={(event) =>
                          updateTemplate({
                            ctaLabel: event.target.value || null,
                          })
                        }
                        placeholder={t("ctaPlaceholder")}
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={!templateDirty || templateBusy}
                      onClick={handleSaveTemplate}
                    >
                      {saveTemplate.isPending ? t("saving") : t("save")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!templateCustomized || templateBusy}
                      onClick={handleResetTemplate}
                    >
                      {t("resetToDefault")}
                    </Button>
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold">{t("previewTitle")}</h2>
                    {previewLoading && (
                      <span role="status" className="text-xs text-muted-foreground">
                        {t("previewUpdating")}
                      </span>
                    )}
                  </div>
                  {previewError && (
                    <p role="alert" className="text-xs text-destructive">
                      {t("previewError")}
                    </p>
                  )}
                  {preview ? (
                    <div className="overflow-hidden rounded-lg border bg-white">
                      <div className="border-b px-3 py-2 text-xs text-zinc-700">
                        <strong>{t("previewSubject")}:</strong> {preview.subject}
                      </div>
                      <iframe
                        title={t("previewTitle")}
                        srcDoc={preview.html}
                        sandbox=""
                        className="h-[560px] w-full bg-white"
                      />
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                      {t("previewLoading")}
                    </p>
                  )}
                </section>
              </div>
            )}
          </div>
        )}

        {templatesQuery.data && tab === "branding" && brandingDraft && (
          <section className="max-w-2xl space-y-6">
            <div>
              <h2 className="text-base font-semibold">{t("brandingTitle")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("brandingDescription")}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email-primary-color">
                  {t("primaryColor")}
                </Label>
                <div className="flex gap-2">
                  <input
                    id="email-primary-color"
                    type="color"
                    value={
                      /^#[\da-f]{6}$/i.test(brandingDraft.primaryColor)
                        ? brandingDraft.primaryColor
                        : "#805b18"
                    }
                    onChange={(event) =>
                      updateBranding({ primaryColor: event.target.value })
                    }
                    className="h-9 w-12 cursor-pointer rounded border bg-background p-1"
                  />
                  <Input
                    aria-label={t("primaryColor")}
                    value={brandingDraft.primaryColor}
                    onChange={(event) =>
                      updateBranding({ primaryColor: event.target.value })
                    }
                    pattern="#[0-9a-fA-F]{6}"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-button-color">{t("buttonColor")}</Label>
                <div className="flex gap-2">
                  <input
                    id="email-button-color"
                    type="color"
                    value={
                      /^#[\da-f]{6}$/i.test(brandingDraft.buttonColor)
                        ? brandingDraft.buttonColor
                        : "#805b18"
                    }
                    onChange={(event) =>
                      updateBranding({ buttonColor: event.target.value })
                    }
                    className="h-9 w-12 cursor-pointer rounded border bg-background p-1"
                  />
                  <Input
                    aria-label={t("buttonColor")}
                    value={brandingDraft.buttonColor}
                    onChange={(event) =>
                      updateBranding({ buttonColor: event.target.value })
                    }
                    pattern="#[0-9a-fA-F]{6}"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-footer-uk">{t("footerUk")}</Label>
              <Input
                id="email-footer-uk"
                maxLength={300}
                value={brandingDraft.footerTextUk}
                onChange={(event) =>
                  updateBranding({ footerTextUk: event.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-footer-en">{t("footerEn")}</Label>
              <Input
                id="email-footer-en"
                maxLength={300}
                value={brandingDraft.footerTextEn}
                onChange={(event) =>
                  updateBranding({ footerTextEn: event.target.value })
                }
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={!brandingDirty || brandingBusy}
                onClick={handleSaveBranding}
              >
                {saveBranding.isPending ? t("saving") : t("save")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={brandingBusy}
                onClick={handleResetBranding}
              >
                {t("resetBranding")}
              </Button>
            </div>
          </section>
        )}
      </div>
    </Sheet>
  );
}

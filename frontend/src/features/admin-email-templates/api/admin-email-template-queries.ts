"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchAdminEmailTemplates,
  resetAdminEmailBranding,
  resetAdminEmailTemplate,
  saveAdminEmailBranding,
  saveAdminEmailTemplate,
} from "./admin-email-template-api";
import type {
  EmailBranding,
  EmailNotificationType,
  EmailLocale,
  EmailTemplateDraft,
} from "../types/type";

export const adminEmailTemplateQueryKey = ["admin-email-templates"] as const;

export function useAdminEmailTemplatesQuery(enabled: boolean) {
  return useQuery({
    queryKey: adminEmailTemplateQueryKey,
    queryFn: ({ signal }) => fetchAdminEmailTemplates(signal),
    enabled,
  });
}

function useInvalidateEmailTemplates() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: adminEmailTemplateQueryKey });
}

export function useSaveAdminEmailTemplateMutation() {
  const invalidate = useInvalidateEmailTemplates();
  return useMutation({
    mutationFn: (template: EmailTemplateDraft) =>
      saveAdminEmailTemplate(template),
    onSuccess: invalidate,
  });
}

export function useResetAdminEmailTemplateMutation() {
  const invalidate = useInvalidateEmailTemplates();
  return useMutation({
    mutationFn: (input: {
      notificationType: EmailNotificationType;
      locale: EmailLocale;
    }) => resetAdminEmailTemplate(input.notificationType, input.locale),
    onSuccess: invalidate,
  });
}

export function useSaveAdminEmailBrandingMutation() {
  const invalidate = useInvalidateEmailTemplates();
  return useMutation({
    mutationFn: (branding: EmailBranding) => saveAdminEmailBranding(branding),
    onSuccess: invalidate,
  });
}

export function useResetAdminEmailBrandingMutation() {
  const invalidate = useInvalidateEmailTemplates();
  return useMutation({
    mutationFn: resetAdminEmailBranding,
    onSuccess: invalidate,
  });
}

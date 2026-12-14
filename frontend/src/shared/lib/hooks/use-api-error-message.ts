"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { isApiError, UNKNOWN_ERROR_CODE } from "@/shared/api";

export function useApiErrorMessage() {
  const t = useTranslations("errors");

  return useCallback(
    (error: unknown) => {
      const code = isApiError(error) ? error.code : UNKNOWN_ERROR_CODE;
      return t.has(code) ? t(code) : t(UNKNOWN_ERROR_CODE);
    },
    [t],
  );
}

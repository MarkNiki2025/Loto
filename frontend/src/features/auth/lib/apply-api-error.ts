import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { isApiError, UNKNOWN_ERROR_CODE } from "@/shared/api";
import type { TranslateWithHas } from "./types";

type ApplyApiErrorOptions<T extends FieldValues> = {
  error: unknown;
  fields: readonly Path<T>[];
  setError: UseFormSetError<T>;
  tValidation: TranslateWithHas;
  tErrors: TranslateWithHas;
};

const toValues = (params?: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(params ?? {}).filter(
      (entry): entry is [string, string | number] =>
        typeof entry[1] === "string" || typeof entry[1] === "number",
    ),
  );

const translateRule = (
  t: TranslateWithHas,
  rule: string,
  params?: Record<string, unknown>,
) =>
  t.has(rule) ? t(rule, toValues(params)) : t("invalid");

const translateCode = (t: TranslateWithHas, code: string) =>
  t.has(code) ? t(code) : t(UNKNOWN_ERROR_CODE);

export function applyApiError<T extends FieldValues>({
  error,
  fields,
  setError,
  tValidation,
  tErrors,
}: ApplyApiErrorOptions<T>) {
  if (!isApiError(error)) {
    setError("root.server", { message: tErrors(UNKNOWN_ERROR_CODE) });
    return;
  }

  const knownFields: readonly string[] = fields;
  const fieldDetails = error.details.filter((detail) =>
    knownFields.includes(detail.field),
  );

  for (const detail of fieldDetails) {
    setError(detail.field as Path<T>, {
      type: detail.rule,
      message: translateRule(tValidation, detail.rule, detail.params),
    });
  }

  if (fieldDetails.length === 0 || fieldDetails.length < error.details.length) {
    setError("root.server", { message: translateCode(tErrors, error.code) });
  }
}

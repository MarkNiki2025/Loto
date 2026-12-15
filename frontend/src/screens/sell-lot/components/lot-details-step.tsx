"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, fieldErrorId } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { categoriesQueryOptions } from "@/entities/category";
import { createLot, updateLot } from "@/entities/lot/api/lot-api";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";

const createDetailsSchema = (t: (key: string, values?: Record<string, number>) => string) => {
  const title = z
    .string()
    .trim()
    .min(3, t("titleMin", { min: 3 }))
    .max(120, t("titleMax", { max: 120 }));
  const description = z.string().max(5000, t("descriptionMax", { max: 5000 }));

  return {
    draft: z.object({ title, description }),
    form: z.object({
      title,
      description,
      categoryId: z.string().min(1, t("categoryRequired")),
    }),
  };
};

type DetailsValues = {
  title: string;
  description: string;
  categoryId: string;
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

type LotDetailsStepProps = {
  hidden: boolean;
  onValidityChange: (valid: boolean) => void;
  onDraftCreated: (lotId: number) => void;
  onSavedChange: (saved: boolean) => void;
};

const AUTOSAVE_DELAY_MS = 700;

export function LotDetailsStep({
  hidden,
  onValidityChange,
  onDraftCreated,
  onSavedChange,
}: LotDetailsStepProps) {
  const t = useTranslations("sellWizard.details");
  const locale = useLocale();
  const errorMessage = useApiErrorMessage();
  const schemas = useMemo(() => createDetailsSchema(t), [t]);
  const categories = useQuery(categoriesQueryOptions());
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const lotIdRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSavingRef = useRef(false);
  const saveAgainRef = useRef(false);

  const {
    register,
    control,
    getValues,
    formState: { errors, isValid },
  } = useForm<DetailsValues>({
    resolver: zodResolver(schemas.form),
    mode: "onChange",
    defaultValues: { title: "", description: "", categoryId: "" },
  });
  const values = useWatch({ control });
  const currentValues = useMemo<DetailsValues>(
    () => ({
      title: values.title ?? "",
      description: values.description ?? "",
      categoryId: values.categoryId ?? "",
    }),
    [values.categoryId, values.description, values.title],
  );
  const hasDraftValues = schemas.draft.safeParse(currentValues).success;
  const markUnsaved = useCallback(() => {
    setSaveStatus("saving");
    setSaveError(null);
    onSavedChange(false);
  }, [onSavedChange]);

  useEffect(() => {
    onValidityChange(isValid);
  }, [isValid, onValidityChange]);

  const persistLatest = useCallback(async () => {
    if (isSavingRef.current) {
      saveAgainRef.current = true;
      return;
    }

    isSavingRef.current = true;
    setSaveStatus("saving");
    setSaveError(null);
    onSavedChange(false);
    let savedValues: DetailsValues | null = null;

    try {
      do {
        saveAgainRef.current = false;
        const valuesToSave = getValues();
        const parsed = schemas.draft.safeParse(valuesToSave);
        if (!parsed.success) break;

        const categoryId = Number(valuesToSave.categoryId);
        const payload = {
          ...parsed.data,
          ...(Number.isInteger(categoryId) && categoryId > 0 ? { categoryId } : {}),
        };
        const lotId = lotIdRef.current;

        if (lotId === null) {
          const createdLot = await createLot({ ...payload, title: parsed.data.title });
          lotIdRef.current = createdLot.id;
          onDraftCreated(createdLot.id);
        } else {
          await updateLot(lotId, payload);
        }

        savedValues = valuesToSave;
        if (
          valuesToSave.title !== getValues().title ||
          valuesToSave.description !== getValues().description ||
          valuesToSave.categoryId !== getValues().categoryId
        ) {
          saveAgainRef.current = true;
        }
      } while (saveAgainRef.current);

      if (
        savedValues &&
        savedValues.title === getValues().title &&
        savedValues.description === getValues().description &&
        savedValues.categoryId === getValues().categoryId
      ) {
        setSaveStatus("saved");
        onSavedChange(true);
      } else {
        setSaveStatus("idle");
      }
    } catch (error) {
      setSaveError(errorMessage(error));
      setSaveStatus("error");
    } finally {
      isSavingRef.current = false;
    }
  }, [errorMessage, getValues, onDraftCreated, onSavedChange, schemas.draft]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (!hasDraftValues) return;

    timerRef.current = setTimeout(() => {
      void persistLatest();
    }, AUTOSAVE_DELAY_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [
    currentValues,
    hasDraftValues,
    persistLatest,
    schemas.draft,
  ]);

  const retrySave = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    void persistLatest();
  };

  const visibleStatus = hasDraftValues ? saveStatus : "idle";
  const saveStatusText = {
    idle: t("notSaved"),
    saving: t("saving"),
    saved: t("saved"),
    error: t("saveFailed"),
  }[visibleStatus];
  const showSaveError = hasDraftValues && saveStatus === "error";

  return (
    <div hidden={hidden} className="grid gap-5">
      <Field id="lot-title" label={t("title")} error={errors.title?.message}>
        <Input
          id="lot-title"
          maxLength={120}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? fieldErrorId("lot-title") : undefined}
          {...register("title", { onChange: markUnsaved })}
        />
      </Field>

      <Field
        id="lot-description"
        label={t("description")}
        hint={t("descriptionHint")}
        error={errors.description?.message}
      >
        <textarea
          id="lot-description"
          rows={5}
          maxLength={5000}
          aria-invalid={!!errors.description}
          aria-describedby={
            errors.description
              ? fieldErrorId("lot-description")
              : "lot-description-hint"
          }
          className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          {...register("description", { onChange: markUnsaved })}
        />
      </Field>

      <Field
        id="lot-category"
        label={t("category")}
        error={errors.categoryId?.message}
      >
        <select
          id="lot-category"
          aria-invalid={!!errors.categoryId}
          aria-describedby={
            errors.categoryId ? fieldErrorId("lot-category") : undefined
          }
          disabled={categories.isPending || categories.isError}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          {...register("categoryId", { onChange: markUnsaved })}
        >
          <option value="">{t("chooseCategory")}</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {locale === "uk" ? category.nameUk : category.nameEn}
            </option>
          ))}
        </select>
      </Field>

      {categories.isError ? (
        <div role="alert" className="flex items-center justify-between gap-3 text-sm text-destructive">
          <span>{t("categoriesFailed")}</span>
          <Button type="button" variant="outline" onClick={() => void categories.refetch()}>
            {t("retry")}
          </Button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <p className="text-sm text-muted-foreground">{saveStatusText}</p>
        {showSaveError ? (
          <>
            <span role="alert" className="text-sm text-destructive">
              {saveError}
            </span>
            <Button type="button" variant="outline" onClick={retrySave}>
              {t("retry")}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

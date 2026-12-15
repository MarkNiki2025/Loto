"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, fieldErrorId } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { updateLot } from "@/entities/lot/api/lot-api";
import type { LotDraftInput } from "@/entities/lot/types/type";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";

const MAX_PRICE = 100_000_000;
const MAX_DURATION_HOURS = 336;
const HOUR_MS = 60 * 60 * 1000;
const AUTOSAVE_DELAY_MS = 700;

type StartMode = "now" | "scheduled";
type Values = {
  startPrice: string;
  minStep: string;
  startMode: StartMode;
  startsAt: string;
  durationHours: string;
};
type Props = {
  hidden: boolean;
  lotId: number;
  onReadyChange: (ready: boolean) => void;
};

const validAmount = (value: string) =>
  /^[1-9]\d*$/.test(value) && Number(value) <= MAX_PRICE;

function createPayload(values: Values): LotDraftInput | null {
  const now = Date.now();
  const startPrice = Number(values.startPrice);
  const minStep = Number(values.minStep);
  const durationHours = Number(values.durationHours);
  const startsAt =
    values.startMode === "now" ? now : new Date(values.startsAt).getTime();

  if (
    !validAmount(values.startPrice) ||
    !validAmount(values.minStep) ||
    !Number.isInteger(durationHours) ||
    durationHours < 1 ||
    durationHours > MAX_DURATION_HOURS ||
    !Number.isFinite(startsAt) ||
    startsAt < now
  ) {
    return null;
  }

  const endsAt = startsAt + durationHours * HOUR_MS;
  if (endsAt < now + HOUR_MS) return null;
  return {
    startPrice,
    minStep,
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(endsAt).toISOString(),
  };
}

export function LotPriceTimeStep({ hidden, lotId, onReadyChange }: Props) {
  const t = useTranslations("sellWizard.schedule");
  const errorMessage = useApiErrorMessage();
  const [values, setValues] = useState<Values>({
    startPrice: "",
    minStep: "1",
    startMode: "now",
    startsAt: "",
    durationHours: "24",
  });
  const [startTimeError, setStartTimeError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isValid =
    validAmount(values.startPrice) &&
    validAmount(values.minStep) &&
    /^\d+$/.test(values.durationHours) &&
    Number(values.durationHours) >= 1 &&
    Number(values.durationHours) <= MAX_DURATION_HOURS &&
    (values.startMode === "now" || (!!values.startsAt && !startTimeError));

  const markChanged = () => {
    setSaveStatus("saving");
    setSaveError(null);
    onReadyChange(false);
  };
  const setField = (field: keyof Values, value: string) => {
    markChanged();
    setValues((current) => ({ ...current, [field]: value }));
  };

  const persist = useCallback(async () => {
    if (busyRef.current) return;
    const payload = createPayload(values);
    if (!payload) {
      if (values.startMode === "scheduled") {
        setStartTimeError(
          !values.startsAt
            ? t("startRequired")
            : new Date(values.startsAt).getTime() < Date.now()
              ? t("startInPast")
              : null,
        );
      }
      setSaveStatus("idle");
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setSaveError(null);
    onReadyChange(false);
    try {
      await updateLot(lotId, payload);
      setSaveStatus("saved");
      onReadyChange(true);
    } catch (error) {
      setSaveError(errorMessage(error));
      setSaveStatus("error");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [errorMessage, lotId, onReadyChange, t, values]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!isValid) return;
    timerRef.current = setTimeout(() => void persist(), AUTOSAVE_DELAY_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isValid, persist]);

  const startPriceError = !values.startPrice
    ? t("required")
    : validAmount(values.startPrice)
      ? undefined
      : t("priceRange", { max: MAX_PRICE });
  const minStepError = !values.minStep
    ? t("required")
    : validAmount(values.minStep)
      ? undefined
      : t("priceRange", { max: MAX_PRICE });
  const durationError =
    /^\d+$/.test(values.durationHours) &&
    Number(values.durationHours) >= 1 &&
    Number(values.durationHours) <= MAX_DURATION_HOURS
      ? undefined
      : t("durationRange", { max: MAX_DURATION_HOURS });
  const statusText = {
    idle: t("notSaved"),
    saving: t("saving"),
    saved: t("saved"),
    error: t("saveFailed"),
  }[isValid ? saveStatus : "idle"];

  return (
    <div hidden={hidden} className="grid gap-5">
      <Field id="lot-start-price" label={t("startPrice")} error={startPriceError}>
        <Input id="lot-start-price" type="number" min={1} max={MAX_PRICE} step={1}
          aria-invalid={!!startPriceError}
          aria-describedby={startPriceError ? fieldErrorId("lot-start-price") : undefined}
          disabled={busy} value={values.startPrice}
          onChange={(event) => setField("startPrice", event.target.value)} />
      </Field>
      <Field id="lot-min-step" label={t("minStep")} hint={t("minStepHint")} error={minStepError}>
        <Input id="lot-min-step" type="number" min={1} max={MAX_PRICE} step={1}
          aria-invalid={!!minStepError}
          aria-describedby={minStepError ? fieldErrorId("lot-min-step") : undefined}
          disabled={busy} value={values.minStep}
          onChange={(event) => setField("minStep", event.target.value)} />
      </Field>
      <Field id="lot-start-mode" label={t("startMode")}>
        <select id="lot-start-mode" disabled={busy} value={values.startMode}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          onChange={(event) => {
            const startMode: StartMode =
              event.target.value === "scheduled" ? "scheduled" : "now";
            setField("startMode", startMode);
            setStartTimeError(
              startMode === "scheduled"
                ? !values.startsAt
                  ? t("startRequired")
                  : new Date(values.startsAt).getTime() < Date.now()
                    ? t("startInPast")
                    : null
                : null,
            );
          }}
        >
          <option value="now">{t("startNow")}</option>
          <option value="scheduled">{t("scheduleStart")}</option>
        </select>
      </Field>
      {values.startMode === "scheduled" ? (
        <Field id="lot-starts-at" label={t("startsAt")} hint={t("localTime")}
          error={startTimeError ?? undefined}>
          <Input id="lot-starts-at" type="datetime-local" disabled={busy}
            aria-invalid={!!startTimeError}
            aria-describedby={startTimeError ? fieldErrorId("lot-starts-at") : undefined}
            value={values.startsAt}
            onChange={(event) => {
              const startsAt = event.target.value;
              setField("startsAt", startsAt);
              setStartTimeError(
                !startsAt
                  ? t("startRequired")
                  : new Date(startsAt).getTime() < Date.now()
                    ? t("startInPast")
                    : null,
              );
            }}
          />
        </Field>
      ) : null}
      <Field id="lot-duration" label={t("duration")}
        hint={t("durationHint", { defaultHours: 24, max: MAX_DURATION_HOURS })}
        error={durationError}>
        <Input id="lot-duration" type="number" min={1} max={MAX_DURATION_HOURS}
          step={1} aria-invalid={!!durationError}
          aria-describedby={durationError ? fieldErrorId("lot-duration") : undefined}
          disabled={busy} value={values.durationHours}
          onChange={(event) => setField("durationHours", event.target.value)} />
      </Field>
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <p className="text-sm text-muted-foreground">{statusText}</p>
        {isValid && saveStatus === "error" ? (
          <>
            <span role="alert" className="text-sm text-destructive">{saveError}</span>
            <Button type="button" variant="outline" disabled={busy} onClick={() => void persist()}>
              {t("retry")}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

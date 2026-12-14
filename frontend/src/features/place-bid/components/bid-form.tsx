"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormAlert } from "@/components/form-alert";
import { Button } from "@/components/ui/button";
import { Field, fieldErrorId } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getBidStep, getMinBid } from "@/entities/lot";
import { isApiError } from "@/shared/api";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { usePlaceBid } from "../api/use-place-bid";
import { QUICK_STEP_MULTIPLIERS } from "../constants/place-bid.constants";
import type { BidFormProps } from "../types/type";

export function BidForm({ lot, available }: BidFormProps) {
  const t = useTranslations("lot.bid");
  const formatMoney = useFormatMoney();
  const errorMessage = useApiErrorMessage();
  const placeBid = usePlaceBid(lot.id);

  const minBid = getMinBid(lot);
  const step = getBidStep(lot);

  const schema = useMemo(
    () =>
      z.object({
        amount: z
          .number({ error: t("integer") })
          .int(t("integer"))
          .min(minBid, t("min", { amount: formatMoney(minBid) }))
          .refine((value) => available === null || value <= available, {
            error: t("insufficient", { amount: formatMoney(available ?? 0) }),
          }),
      }),
    [minBid, available, t, formatMoney],
  );

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    setError,
    control,
    formState: { errors, dirtyFields },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: { amount: minBid },
  });

  useEffect(() => {
    const current = getValues("amount");
    if (!dirtyFields.amount || !Number.isFinite(current) || current < minBid) {
      setValue("amount", minBid, { shouldValidate: false });
    }
  }, [minBid, dirtyFields.amount, getValues, setValue]);

  const amount = useWatch({ control, name: "amount" });

  const addStep = (multiplier: number) => {
    const base = Number.isFinite(amount) && amount >= minBid ? amount : minBid - step;
    setValue("amount", base + step * multiplier, { shouldDirty: true, shouldValidate: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      await placeBid.submit(values.amount);
      toast.success(t("placed", { amount: formatMoney(values.amount) }));
      setValue("amount", values.amount + step, { shouldDirty: false });
    } catch (error) {
      const detail = isApiError(error) ? error.details.find((item) => item.field === "amount") : undefined;
      const minAmount = detail?.params?.minAmount;

      if (typeof minAmount === "number") {
        setValue("amount", minAmount, { shouldDirty: true });
        setError("amount", { message: t("min", { amount: formatMoney(minAmount) }) });
      } else {
        setError("root.server", { message: errorMessage(error) });
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3">
      <FormAlert message={errors.root?.server?.message} />

      <Field id="bid-amount" label={t("yourBid")} error={errors.amount?.message}>
        <Input
          id="bid-amount"
          type="number"
          inputMode="numeric"
          min={minBid}
          step={step}
          className="h-11 text-lg font-semibold tabular-nums"
          aria-invalid={!!errors.amount}
          aria-describedby={errors.amount ? fieldErrorId("bid-amount") : undefined}
          {...register("amount", { valueAsNumber: true })}
        />
      </Field>

      <div className="grid grid-cols-3 gap-2" role="group" aria-label={t("quickSteps")}>
        {QUICK_STEP_MULTIPLIERS.map((multiplier) => (
          <Button
            key={multiplier}
            type="button"
            variant="outline"
            onClick={() => addStep(multiplier)}
          >
            + {formatMoney(step * multiplier)}
          </Button>
        ))}
      </div>

      <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={placeBid.isPending}>
        {t("submit", { amount: formatMoney(Number.isFinite(amount) ? amount : minBid) })}
      </Button>
    </form>
  );
}

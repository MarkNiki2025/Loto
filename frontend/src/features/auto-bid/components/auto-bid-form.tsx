"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bot } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { fieldErrorId } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getMinBid } from "@/entities/lot";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { useAutoBid } from "../api/use-auto-bid";
import type { AutoBidFormProps } from "../types/type";

export function AutoBidForm({ lot }: AutoBidFormProps) {
  const t = useTranslations("lot.autoBid");
  const formatMoney = useFormatMoney();
  const errorMessage = useApiErrorMessage();
  const { query, save, cancel } = useAutoBid(lot.id);

  const minBid = getMinBid(lot);
  const active = query.data?.isActive ? query.data : null;

  const schema = useMemo(
    () =>
      z.object({
        maxAmount: z
          .number({ error: t("integer") })
          .int(t("integer"))
          .min(minBid, t("min", { amount: formatMoney(minBid) })),
      }),
    [minBid, t, formatMoney],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    values: active ? { maxAmount: active.maxAmount } : undefined,
  });

  const onSubmit = handleSubmit(async ({ maxAmount }) => {
    try {
      await save.mutateAsync(maxAmount);
      toast.success(t("saved", { amount: formatMoney(maxAmount) }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  const onCancel = async () => {
    try {
      await cancel.mutateAsync();
      reset();
      toast(t("cancelled"));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-2 rounded-xl border border-dashed p-3">
      <Label htmlFor="auto-bid-max" className="text-muted-foreground">
        <Bot className="size-4 text-gold" aria-hidden />
        {t("label")}
      </Label>
      <div className="flex gap-2">
        <Input
          id="auto-bid-max"
          type="number"
          inputMode="numeric"
          min={minBid}
          placeholder={formatMoney(minBid * 2)}
          className="tabular-nums"
          aria-invalid={!!errors.maxAmount}
          aria-describedby={errors.maxAmount ? fieldErrorId("auto-bid-max") : undefined}
          {...register("maxAmount", { valueAsNumber: true })}
        />
        <Button type="submit" variant="secondary" disabled={save.isPending}>
          {active ? t("update") : t("submit")}
        </Button>
      </div>
      {errors.maxAmount ? (
        <p id={fieldErrorId("auto-bid-max")} className="text-sm text-destructive">
          {errors.maxAmount.message}
        </p>
      ) : null}
      {active ? (
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="text-gold">{t("active", { amount: formatMoney(active.maxAmount) })}</span>
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={cancel.isPending}>
            {t("cancel")}
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">{t("hint")}</p>
      )}
    </form>
  );
}

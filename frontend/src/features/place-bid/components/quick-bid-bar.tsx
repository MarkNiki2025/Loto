"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getBidStep, getMinBid } from "@/entities/lot";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { usePlaceBid } from "../api/use-place-bid";
import type { QuickBidBarProps } from "../types/type";

export function QuickBidBar({ lot }: QuickBidBarProps) {
  const t = useTranslations("lot.bid");
  const formatMoney = useFormatMoney();
  const errorMessage = useApiErrorMessage();
  const placeBid = usePlaceBid(lot.id);

  const minBid = getMinBid(lot);
  const step = getBidStep(lot);
  const [extraSteps, setExtraSteps] = useState(0);
  const amount = minBid + extraSteps * step;

  const handleSubmit = async () => {
    try {
      await placeBid.submit(amount);
      setExtraSteps(0);
      toast.success(t("placed", { amount: formatMoney(amount) }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-11"
        onClick={() => setExtraSteps((value) => value + 1)}
      >
        + {formatMoney(step)}
      </Button>
      <Button
        type="button"
        size="lg"
        className="h-11 flex-1 text-base"
        disabled={placeBid.isPending}
        onClick={handleSubmit}
      >
        {t("submit", { amount: formatMoney(amount) })}
      </Button>
    </div>
  );
}

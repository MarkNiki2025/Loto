"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { bidsQueryOptions, getLeadingBid } from "@/entities/lot";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import type { LotSectionProps } from "../types/type";

export function LotEndedBanner({ lot }: LotSectionProps) {
  const t = useTranslations("lot.ended");
  const formatMoney = useFormatMoney();
  const { data } = useInfiniteQuery(bidsQueryOptions(lot.id));
  const winningBid = getLeadingBid(data);

  const title =
    lot.status === "SOLD" ? t("sold") : lot.status === "CANCELLED" ? t("cancelled") : t("unsold");

  return (
    <div role="status" className="grid gap-1 rounded-2xl border border-gold/40 bg-gold/10 p-5 text-center">
      <Trophy className="mx-auto size-6 text-gold" aria-hidden />
      <p className="font-display text-xl font-semibold">{title}</p>
      {lot.status === "SOLD" && winningBid ? (
        <p className="text-sm text-muted-foreground">
          {t("winner", { username: winningBid.bidder.username, amount: formatMoney(winningBid.amount) })}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { useWalletQuery } from "@/entities/wallet";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";

export function WalletLine() {
  const t = useTranslations("lot");
  const formatMoney = useFormatMoney();
  const { data } = useWalletQuery();

  if (!data) return null;

  return (
    <p className="text-center text-xs text-muted-foreground tabular-nums">
      {t("wallet", { available: formatMoney(data.available), frozen: formatMoney(data.frozen) })}
    </p>
  );
}

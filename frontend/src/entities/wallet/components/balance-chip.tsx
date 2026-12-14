"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Skeleton } from "@/shared/components/skeleton";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { useWalletQuery } from "../api/wallet-queries";

export function BalanceChip() {
  const t = useTranslations("header");
  const formatMoney = useFormatMoney();
  const { data, isPending, hasWallet } = useWalletQuery();

  if (!hasWallet) return null;
  if (isPending) return <Skeleton className="h-8 w-24 rounded-full" />;
  if (!data) return null;

  return (
    <Link
      href="/wallet"
      aria-label={t("available", { amount: formatMoney(data.available) })}
      className="inline-flex h-8 items-center rounded-full border border-gold/50 px-3 text-sm font-medium text-gold tabular-nums transition-colors hover:bg-gold/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {formatMoney(data.available)}
    </Link>
  );
}

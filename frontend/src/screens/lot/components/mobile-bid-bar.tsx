"use client";

import { useTranslations } from "next-intl";
import { LotTimer } from "@/components";
import { buttonVariants } from "@/components/ui/button";
import { QuickBidBar, useBidAccess } from "@/features/place-bid";
import { Link } from "@/i18n/navigation";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import type { LotSectionProps } from "../types/type";

export function MobileBidBar({ lot }: LotSectionProps) {
  const t = useTranslations("lot");
  const formatMoney = useFormatMoney();
  const access = useBidAccess(lot);
  const price = lot.currentPrice ?? lot.startPrice;

  if (lot.status !== "LIVE" || access === "loading" || access === "admin" || access === "owner") {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid gap-2 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
      <div className="flex items-center justify-between text-sm">
        <span>
          <span className="text-muted-foreground">{t("currentBid")} </span>
          <span className="font-semibold text-gold tabular-nums">{price === null ? "—" : formatMoney(price)}</span>
        </span>
        {lot.endsAt ? <LotTimer target={lot.endsAt} className="font-semibold" /> : null}
      </div>
      {access === "guest" ? (
        <Link
          href={{ pathname: "/login", query: { next: `/lots/${lot.id}` } }}
          className={buttonVariants({ size: "lg", className: "h-11 w-full" })}
        >
          {t("access.login")}
        </Link>
      ) : (
        <QuickBidBar lot={lot} />
      )}
    </div>
  );
}

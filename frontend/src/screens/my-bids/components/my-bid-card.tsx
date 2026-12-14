"use client";

import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LotStatusBadge, LotTimer } from "@/components";
import { getLotGradient } from "@/entities/lot";
import type { MyBidItem } from "@/features/my-bids";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { cn } from "@/shared/lib/utils";

type MyBidCardProps = {
  item: MyBidItem;
};

function getOutcome(item: MyBidItem) {
  if (item.status === "LIVE") return item.isLeading ? "leading" : "outbid";
  if (item.status === "SOLD") return item.isWinner ? "won" : "lost";
  if (item.status === "CANCELLED") return "cancelled";
  return "ended";
}

export function MyBidCard({ item }: MyBidCardProps) {
  const t = useTranslations("myBids");
  const formatMoney = useFormatMoney();
  const outcome = getOutcome(item);
  const currentPrice = item.currentPrice ?? item.startPrice;

  return (
    <Link
      href={`/lots/${item.lotId}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-colors outline-none hover:border-gold/40 focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      <div
        className={cn(
          "relative aspect-16/7 bg-linear-to-br",
          getLotGradient(item.lotId),
        )}
      >
        <div className="absolute top-3 left-3">
          <LotStatusBadge status={item.status} />
        </div>
        {item.status === "LIVE" && item.endsAt ? (
          <div className="absolute right-3 bottom-3 rounded-md bg-black/60 px-2 py-1 text-sm font-semibold text-white">
            <LotTimer target={item.endsAt} />
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-2 min-h-12 font-semibold">{item.title}</h2>
          <span
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium",
              outcome === "leading" || outcome === "won"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : outcome === "outbid" || outcome === "lost"
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : "border-border bg-muted text-muted-foreground",
            )}
          >
            {t(`outcome.${outcome}`)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t pt-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{t("myHighestBid")}</p>
            <p className="truncate font-semibold tabular-nums">
              {formatMoney(item.myBidAmount)}
            </p>
          </div>
          <div className="min-w-0 text-right">
            <p className="text-xs text-muted-foreground">{t("currentPrice")}</p>
            <p className="truncate font-semibold text-gold tabular-nums">
              {currentPrice === null ? "—" : formatMoney(currentPrice)}
            </p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between border-t pt-3 text-sm">
          <span className="text-muted-foreground">{t("bidCount", { count: item.bidCount })}</span>
          <span className="inline-flex items-center gap-1 font-medium text-gold">
            {t("openLot")}
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { cn } from "@/shared/lib/utils";
import { getLotGradient } from "../lib/lot-gradient";
import type { LotCard as LotCardData } from "../model/types";
import { LotStatusBadge } from "./lot-status-badge";
import { LotTimer } from "./lot-timer";

type LotCardProps = {
  lot: LotCardData;
  onIntent?: (id: number) => void;
};

const timerTarget = (lot: LotCardData) => {
  if (lot.status === "LIVE") return lot.endsAt;
  if (lot.status === "SCHEDULED") return lot.startsAt;
  return null;
};

export function LotCard({ lot, onIntent }: LotCardProps) {
  const t = useTranslations("lot");
  const formatMoney = useFormatMoney();
  const price = lot.currentPrice ?? lot.startPrice;
  const target = timerTarget(lot);
  const handleIntent = () => onIntent?.(lot.id);

  return (
    <Link
      href={`/lots/${lot.id}`}
      onPointerEnter={handleIntent}
      onFocus={handleIntent}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-colors outline-none hover:border-gold/40 focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      <div
        className={cn(
          "relative aspect-[16/7] bg-linear-to-br transition-transform duration-500 motion-safe:group-hover:scale-[1.02]",
          getLotGradient(lot.id),
        )}
      >
        <div className="absolute top-3 left-3">
          <LotStatusBadge status={lot.status} />
        </div>
        {target ? (
          <div className="absolute right-3 bottom-3 rounded-md bg-black/60 px-2 py-1 text-sm font-semibold text-white">
            {lot.status === "SCHEDULED" ? (
              <span className="sr-only">{t("startsIn")}</span>
            ) : null}
            <LotTimer target={target} />
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-1 font-semibold">{lot.title}</h3>
        <p className="text-sm text-muted-foreground">{t("bids", { count: lot.bidCount })}</p>
        <p className="mt-auto pt-1 font-display text-2xl font-bold text-gold tabular-nums">
          {price === null ? "—" : formatMoney(price)}
        </p>
      </div>
    </Link>
  );
}

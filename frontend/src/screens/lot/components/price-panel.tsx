"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { LotTimer } from "@/components";
import { useServerNow } from "@/shared/lib/server-clock";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { cn } from "@/shared/lib/utils";
import { ANTI_SNIPING_WINDOW_MS, MAX_EXTENSIONS } from "../constants/lot-screen.constants";
import type { LotSectionProps, PriceDelta } from "../types/type";
import { LeaderStatus } from "./leader-status";

export function PricePanel({ lot }: LotSectionProps) {
  const t = useTranslations("lot");
  const formatMoney = useFormatMoney();
  const reduceMotion = useReducedMotion();
  const now = useServerNow();

  const price = lot.currentPrice ?? lot.startPrice;
  const [prevPrice, setPrevPrice] = useState(price);
  const [delta, setDelta] = useState<PriceDelta | null>(null);

  if (price !== prevPrice) {
    setPrevPrice(price);
    if (price !== null && prevPrice !== null && price > prevPrice) {
      setDelta({ amount: price - prevPrice, key: price });
    }
  }

  const isLive = lot.status === "LIVE";
  const timerTarget = isLive ? lot.endsAt : lot.status === "SCHEDULED" ? lot.startsAt : null;
  const remaining = timerTarget && now !== null ? new Date(timerTarget).getTime() - now : null;
  const isFinalMinutes = isLive && remaining !== null && remaining > 0 && remaining <= ANTI_SNIPING_WINDOW_MS;

  return (
    <section aria-labelledby="price-title" className="grid gap-4 rounded-2xl border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="grid gap-1">
          <h2 id="price-title" className="text-sm text-muted-foreground">
            {lot.bidCount > 0 ? t("currentBid") : t("startPrice")}
          </h2>
          <div className="flex items-baseline gap-2" aria-live="polite">
            <motion.span
              key={price ?? "none"}
              initial={reduceMotion ? false : { scale: 1.12, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="origin-left font-display text-4xl font-bold text-gold tabular-nums"
            >
              {price === null ? "—" : formatMoney(price)}
            </motion.span>
          </div>
          <div className="h-5 overflow-hidden">
            <AnimatePresence>
              {delta ? (
                <motion.span
                  key={delta.key}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="block truncate text-xs font-medium text-emerald-500 sm:text-sm"
                >
                  ▲ +{formatMoney(delta.amount)} {t("justNow")}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {timerTarget ? (
          <div
            className={cn(
              "grid min-w-28 place-items-center rounded-full border-2 px-4 py-3 text-center transition-colors",
              isFinalMinutes ? "border-live text-live motion-safe:animate-pulse" : "border-border",
            )}
          >
            <span className="text-[0.7rem] text-muted-foreground">
              {isLive ? t("endsIn") : t("startsIn")}
            </span>
            <LotTimer target={timerTarget} className="text-xl font-semibold" />
          </div>
        ) : null}
      </div>

      {isLive ? (
        <div className="min-h-[4.5rem] lg:min-h-0">
          <LeaderStatus lotId={lot.id} />
        </div>
      ) : null}

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-muted-foreground">{t("bidsLabel")}</dt>
          <dd className="font-medium tabular-nums">{t("bids", { count: lot.bidCount })}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("minStep")}</dt>
          <dd className="font-medium tabular-nums">{formatMoney(lot.minStep ?? 1)}</dd>
        </div>
      </dl>

      {lot.extensionCount > 0 ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-gold" aria-hidden />
          {t("extensions", { count: lot.extensionCount, max: MAX_EXTENSIONS })}
        </p>
      ) : isLive ? (
        <div className="h-4 lg:hidden" aria-hidden />
      ) : null}
    </section>
  );
}

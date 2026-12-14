"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Crown } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { bidsQueryOptions, flattenBids } from "@/entities/lot";
import { useCurrentUser } from "@/entities/user";
import { useServerNow } from "@/shared/lib/server-clock";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { cn } from "@/shared/lib/utils";
import type { BidHistoryProps } from "../types/type";

export function BidHistory({ lotId, status: lotStatus }: BidHistoryProps) {
  const t = useTranslations("lot.history");
  const format = useFormatter();
  const formatMoney = useFormatMoney();
  const reduceMotion = useReducedMotion();
  const now = useServerNow();
  const userId = useCurrentUser()?.id;
  const { data, status, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery(
    bidsQueryOptions(lotId),
  );
  const bids = flattenBids(data);
  const showLeader = lotStatus === "LIVE" || lotStatus === "SOLD";

  return (
    <section aria-labelledby="history-title" className="grid gap-3 rounded-2xl border bg-card p-5">
      <h2 id="history-title" className="font-semibold">
        {t("title")}
      </h2>

      <div className="h-40 overflow-y-auto overscroll-contain lg:h-auto lg:overflow-visible">
        {status === "pending" ? (
          <div className="grid gap-2" aria-hidden>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : bids.length === 0 ? (
          <p className="flex h-full items-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <ol className="grid gap-1">
            <AnimatePresence initial={false}>
              {bids.map((bid, index) => (
                <motion.li
                  key={bid.id}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg px-2 py-2",
                    bid.bidder.id === userId && "bg-gold/10",
                    showLeader && index === 0 && "ring-1 ring-gold/40",
                    bid.isOptimistic && "opacity-60",
                  )}
                >
                  <div className="grid">
                    <span className="text-sm font-medium">
                      {bid.bidder.id === userId ? t("you") : bid.bidder.username}
                      {bid.isAuto ? (
                        <span className="ml-1.5 rounded bg-muted px-1 py-0.5 text-[0.65rem] uppercase text-muted-foreground">
                          {t("auto")}
                        </span>
                      ) : null}
                    </span>
                    <time dateTime={bid.createdAt} className="text-xs text-muted-foreground">
                      {now === null ? "" : format.relativeTime(new Date(bid.createdAt), now)}
                    </time>
                  </div>
                  <div className="grid justify-items-end">
                    <span className="font-semibold text-gold tabular-nums">{formatMoney(bid.amount)}</span>
                    {showLeader && index === 0 ? (
                      <span className="flex items-center gap-1 text-[0.7rem] font-medium text-gold">
                        <Crown className="size-3" aria-hidden />
                        {lotStatus === "SOLD" ? t("winner") : t("leader")}
                      </span>
                    ) : null}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        )}
      </div>

      {hasNextPage ? (
        <Button variant="ghost" onClick={() => void fetchNextPage()} disabled={isFetchingNextPage}>
          {t("loadMore")}
        </Button>
      ) : null}
    </section>
  );
}

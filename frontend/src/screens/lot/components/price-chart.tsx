"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { bidsQueryOptions, flattenBids } from "@/entities/lot";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { CHART_HEIGHT, MIN_CHART_POINTS } from "../constants/lot-screen.constants";
import type { ChartPoint, LotIdProps } from "../types/type";

export function PriceChart({ lotId }: LotIdProps) {
  const t = useTranslations("lot.chart");
  const format = useFormatter();
  const formatMoney = useFormatMoney();
  const { data, status } = useInfiniteQuery(bidsQueryOptions(lotId));

  const points = useMemo<ChartPoint[]>(
    () =>
      flattenBids(data)
        .filter((bid) => !bid.isOptimistic)
        .map((bid) => ({ time: new Date(bid.createdAt).getTime(), amount: bid.amount }))
        .sort((a, b) => a.time - b.time),
    [data],
  );

  const formatTime = (value: number) =>
    format.dateTime(new Date(value), { hour: "2-digit", minute: "2-digit" });

  return (
    <section aria-labelledby="chart-title" className="grid gap-3 rounded-2xl border bg-card p-5">
      <h2 id="chart-title" className="font-semibold">
        {t("title")}
      </h2>
      {status === "pending" ? (
        <Skeleton className="w-full" style={{ height: CHART_HEIGHT }} />
      ) : points.length < MIN_CHART_POINTS ? (
        <p className="grid place-items-center text-sm text-muted-foreground" style={{ height: CHART_HEIGHT }}>
          {t("empty")}
        </p>
      ) : (
        <div role="img" aria-label={t("aria", { count: points.length })} style={{ height: CHART_HEIGHT }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
              <defs>
                <linearGradient id="price-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={formatTime}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                dataKey="amount"
                domain={["dataMin", "auto"]}
                tickFormatter={formatMoney}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={88}
              />
              <Tooltip
                labelFormatter={(value) => formatTime(Number(value))}
                formatter={(value) => [formatMoney(Number(value)), t("price")]}
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--popover-foreground)",
                }}
              />
              <Area
                type="stepAfter"
                dataKey="amount"
                stroke="var(--gold)"
                strokeWidth={2}
                fill="url(#price-fill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

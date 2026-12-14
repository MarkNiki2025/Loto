"use client";

import { useTranslations } from "next-intl";
import { useServerNow } from "@/shared/lib/server-clock";
import { cn } from "@/shared/lib/utils";
import { pad, splitDuration } from "../lib/split-duration";

const URGENT_MS = 5 * 60 * 1000;

type LotTimerProps = {
  target: string;
  className?: string;
};

export function LotTimer({ target, className }: LotTimerProps) {
  const t = useTranslations("lot.timer");
  const now = useServerNow();

  if (now === null) {
    return <span className={cn("font-mono tabular-nums", className)}>--:--:--</span>;
  }

  const { days, hours, minutes, seconds, totalMs } = splitDuration(
    new Date(target).getTime() - now,
  );

  const label =
    totalMs === 0
      ? t("ended")
      : days > 0
        ? hours > 0
          ? t("daysHours", { days, hours: pad(hours) })
          : t("days", { days })
        : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  return (
    <time
      dateTime={target}
      className={cn(
        "font-mono tabular-nums",
        totalMs > 0 && totalMs < URGENT_MS && "text-live",
        className,
      )}
    >
      {label}
    </time>
  );
}

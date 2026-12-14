"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";
import { useConnectionStatus } from "@/shared/lib/socket";

export function ConnectionBadge() {
  const t = useTranslations("lot.connection");
  const status = useConnectionStatus();
  const isLive = status === "connected";
  const isProblem = status === "reconnecting" || status === "offline";

  if (isLive) return null;

  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        isLive && "border-emerald-500/30 text-emerald-500",
        isProblem && "border-live/40 bg-live/10 text-live",
        !isLive && !isProblem && "text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "size-2 rounded-full",
          isLive ? "bg-emerald-500" : isProblem ? "bg-live motion-safe:animate-pulse" : "bg-muted-foreground",
        )}
        aria-hidden
      />
      {t(status)}
    </span>
  );
}

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";
import type { LotStatusBadgeProps } from "../types/type";

export function LotStatusBadge({ status }: LotStatusBadgeProps) {
  const t = useTranslations("lot.status");
  const isLive = status === "LIVE";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-sm",
        isLive ? "bg-black/45 text-white" : "bg-black/55 text-white/85",
      )}
    >
      {isLive ? (
        <span className="size-2 rounded-full bg-live motion-safe:animate-pulse" aria-hidden />
      ) : null}
      {t(status)}
    </span>
  );
}

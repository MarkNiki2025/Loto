import { ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { getLotGradient } from "@/entities/lot";
import { cn } from "@/shared/lib/utils";
import type { LotSectionProps } from "../types/type";

export function LotCover({ lot }: LotSectionProps) {
  const t = useTranslations("lot");

  return (
    <div
      className={cn(
        "relative flex aspect-video items-end overflow-hidden rounded-2xl bg-linear-to-br p-4",
        getLotGradient(lot.id),
      )}
    >
      <span className="inline-flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-1 text-xs text-white/85">
        <ImageIcon className="size-3.5" aria-hidden />
        {t("coverPlaceholder")}
      </span>
    </div>
  );
}

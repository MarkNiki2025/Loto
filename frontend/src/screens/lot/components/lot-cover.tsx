import { ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { getLotGradient } from "@/entities/lot";
import { cn } from "@/shared/lib/utils";
import { LotPhoto } from "@/components/lot/lot-photo";
import type { LotSectionProps } from "../types/type";

export function LotCover({ lot }: LotSectionProps) {
  const t = useTranslations("lot");
  const [cover, ...additionalImages] = lot.images;

  return (
    <div className="grid gap-3">
      <div
        className={cn(
          "relative flex aspect-video items-end overflow-hidden rounded-2xl bg-linear-to-br p-4",
          getLotGradient(lot.id),
        )}
      >
        {cover ? (
          <LotPhoto imageId={cover.id} alt={lot.title} className="object-cover" />
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-1 text-xs text-white/85">
            <ImageIcon className="size-3.5" aria-hidden />
            {t("coverPlaceholder")}
          </span>
        )}
      </div>
      {additionalImages.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {additionalImages.map((image, index) => (
            <div
              key={image.id}
              className="relative aspect-video overflow-hidden rounded-xl bg-muted"
            >
              <LotPhoto
                imageId={image.id}
                alt={`${lot.title} — ${index + 2}`}
                className="object-cover"
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

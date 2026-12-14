"use client";

import { useLocale, useTranslations } from "next-intl";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import type { LotSectionProps } from "../types/type";

export function LotDescription({ lot }: LotSectionProps) {
  const t = useTranslations("lot");
  const locale = useLocale();
  const formatMoney = useFormatMoney();
  const category = lot.category ? (locale === "uk" ? lot.category.nameUk : lot.category.nameEn) : null;

  return (
    <section aria-labelledby="description-title" className="grid gap-4 rounded-2xl border bg-card p-5">
      <h2 id="description-title" className="font-semibold">
        {t("description")}
      </h2>
      <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{lot.description}</p>
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">{t("seller")}</dt>
          <dd className="font-medium">{lot.seller.username}</dd>
        </div>
        {category ? (
          <div>
            <dt className="text-muted-foreground">{t("category")}</dt>
            <dd className="font-medium">{category}</dd>
          </div>
        ) : null}
        {lot.startPrice !== null ? (
          <div>
            <dt className="text-muted-foreground">{t("startPrice")}</dt>
            <dd className="font-medium tabular-nums">{formatMoney(lot.startPrice)}</dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}

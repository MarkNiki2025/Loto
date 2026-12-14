"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { categoriesQueryOptions, type Category } from "@/entities/category";
import { Skeleton } from "@/shared/components/skeleton";
import { cn } from "@/shared/lib/utils";

type CategoryTabsProps = {
  value?: string;
  onChange: (slug: string | undefined) => void;
};

const chipClass = (active: boolean) =>
  cn(
    "h-9 shrink-0 rounded-lg border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    active
      ? "border-gold/70 bg-gold/10 text-gold"
      : "border-border bg-card text-foreground hover:bg-muted",
  );

export function CategoryTabs({ value, onChange }: CategoryTabsProps) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const { data: categories, isPending } = useQuery(categoriesQueryOptions());

  const nameOf = (category: Category) =>
    locale === "uk" ? category.nameUk : category.nameEn;

  return (
    <div
      role="group"
      aria-label={t("categories")}
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
    >
      <button
        type="button"
        aria-pressed={!value}
        className={chipClass(!value)}
        onClick={() => onChange(undefined)}
      >
        {t("allCategories")}
      </button>
      {isPending
        ? Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-24 shrink-0" />
          ))
        : categories?.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={value === category.slug}
              className={chipClass(value === category.slug)}
              onClick={() => onChange(category.slug)}
            >
              {nameOf(category)}
            </button>
          ))}
    </div>
  );
}

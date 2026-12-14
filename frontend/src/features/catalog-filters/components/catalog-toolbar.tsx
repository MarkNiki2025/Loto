"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { CATALOG_SORTS, CATALOG_STATUSES } from "@/entities/lot";
import { useCatalogParams } from "../lib/use-catalog-params";
import type { CatalogToolbarProps } from "../types/type";
import { CategoryTabs } from "./category-tabs";
import { PriceFilter } from "./price-filter";
import { SearchInput } from "./search-input";
import { SelectFilter } from "./select-filter";

export function CatalogToolbar({ filters }: CatalogToolbarProps) {
  const t = useTranslations("catalog");
  const { setFilters } = useCatalogParams();

  const handleSearch = useCallback((q: string | undefined) => setFilters({ q }), [setFilters]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {t(`titles.${filters.sort}`)}
        </h1>
        <CategoryTabs
          value={filters.category}
          onChange={(category) => setFilters({ category })}
        />
      </div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={filters.q} onChange={handleSearch} />
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:pb-0">
          <PriceFilter
            minPrice={filters.minPrice}
            maxPrice={filters.maxPrice}
            onChange={setFilters}
          />
          <SelectFilter
            label={t("status.label")}
            value={filters.status}
            options={CATALOG_STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))}
            onChange={(status) => setFilters({ status })}
          />
          <SelectFilter
            label={t("sort.label")}
            value={filters.sort}
            options={CATALOG_SORTS.map((value) => ({ value, label: t(`sort.${value}`) }))}
            onChange={(sort) => setFilters({ sort })}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { z } from "zod";
import {
  CATALOG_SORTS,
  CATALOG_STATUSES,
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_STATUS,
  type CatalogFilters,
} from "@/entities/lot";
import {
  CATALOG_MAX_PRICE,
  CATALOG_PARAM_KEYS,
  CatalogToolbar,
} from "@/features/catalog-filters";
import { CatalogFeed } from "@/widgets/catalog-feed";

const priceSchema = z.coerce
  .number()
  .int()
  .min(0)
  .max(CATALOG_MAX_PRICE)
  .optional()
  .catch(undefined);

const catalogParamsSchema = z.object({
  q: z.string().trim().min(1).max(100).optional().catch(undefined),
  category: z.string().regex(/^[a-z0-9-]+$/).optional().catch(undefined),
  status: z.enum(CATALOG_STATUSES).catch(DEFAULT_CATALOG_STATUS),
  sort: z.enum(CATALOG_SORTS).catch(DEFAULT_CATALOG_SORT),
  minPrice: priceSchema,
  maxPrice: priceSchema,
});

export function CatalogView() {
  const searchParams = useSearchParams();

  const filters = useMemo<CatalogFilters>(() => {
    const raw = Object.fromEntries(
      CATALOG_PARAM_KEYS.map((key) => [key, searchParams.get(key) || undefined]),
    );
    return catalogParamsSchema.parse(raw);
  }, [searchParams]);

  return (
    <>
      <CatalogToolbar filters={filters} />
      <CatalogFeed filters={filters} />
    </>
  );
}

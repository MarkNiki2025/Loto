"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useTransition } from "react";
import { z } from "zod";
import {
  CATALOG_SORTS,
  CATALOG_STATUSES,
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_STATUS,
  type CatalogFilters,
} from "@/entities/lot";
import { usePathname, useRouter } from "@/i18n/navigation";

const MAX_PRICE = 100_000_000;

const priceSchema = z.coerce.number().int().min(0).max(MAX_PRICE).optional().catch(undefined);

const catalogParamsSchema = z.object({
  q: z.string().trim().min(1).max(100).optional().catch(undefined),
  category: z.string().regex(/^[a-z0-9-]+$/).optional().catch(undefined),
  status: z.enum(CATALOG_STATUSES).catch(DEFAULT_CATALOG_STATUS),
  sort: z.enum(CATALOG_SORTS).catch(DEFAULT_CATALOG_SORT),
  minPrice: priceSchema,
  maxPrice: priceSchema,
});

const DEFAULTS: Partial<Record<keyof CatalogFilters, string>> = {
  status: DEFAULT_CATALOG_STATUS,
  sort: DEFAULT_CATALOG_SORT,
};

const PARAM_KEYS = ["q", "category", "status", "sort", "minPrice", "maxPrice"] as const;

export type CatalogFiltersPatch = {
  [K in keyof CatalogFilters]?: CatalogFilters[K] | undefined;
};

export function useCatalogParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const filters = useMemo<CatalogFilters>(() => {
    const raw = Object.fromEntries(
      PARAM_KEYS.map((key) => [key, searchParams.get(key) || undefined]),
    );
    return catalogParamsSchema.parse(raw);
  }, [searchParams]);

  const setFilters = useCallback(
    (patch: CatalogFiltersPatch) => {
      const next = new URLSearchParams(searchParams);

      for (const [key, value] of Object.entries(patch)) {
        const text = value === undefined ? "" : String(value);
        if (!text || DEFAULTS[key as keyof CatalogFilters] === text) {
          next.delete(key);
        } else {
          next.set(key, text);
        }
      }

      const query = next.toString();
      startTransition(() => {
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  const resetFilters = useCallback(() => {
    startTransition(() => router.replace(pathname, { scroll: false }));
  }, [pathname, router]);

  const hasActiveFilters = PARAM_KEYS.some((key) => searchParams.has(key));

  return { filters, setFilters, resetFilters, hasActiveFilters, isPending };
}

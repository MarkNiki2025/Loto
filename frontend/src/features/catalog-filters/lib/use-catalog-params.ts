"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import {
  DEFAULT_CATALOG_SORT,
  DEFAULT_CATALOG_STATUS,
  type CatalogFilters,
} from "@/entities/lot";
import { usePathname, useRouter } from "@/i18n/navigation";
import { CATALOG_PARAM_KEYS } from "../constants/catalog-filters.constants";
import type { CatalogFiltersPatch } from "../types/type";

const DEFAULTS: Partial<Record<keyof CatalogFilters, string>> = {
  status: DEFAULT_CATALOG_STATUS,
  sort: DEFAULT_CATALOG_SORT,
};

export function useCatalogParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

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

  const hasActiveFilters = CATALOG_PARAM_KEYS.some((key) => searchParams.has(key));

  return { setFilters, resetFilters, hasActiveFilters, isPending };
}

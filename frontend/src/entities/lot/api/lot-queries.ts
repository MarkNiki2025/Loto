import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { CatalogFilters } from "../model/types";
import { fetchCatalog, fetchLot } from "./lot-api";

export const lotKeys = {
  all: ["lots"] as const,
  catalog: (filters: CatalogFilters) => [...lotKeys.all, "catalog", filters] as const,
  detail: (id: number) => [...lotKeys.all, "detail", id] as const,
};

export const catalogQueryOptions = (filters: CatalogFilters) =>
  infiniteQueryOptions({
    queryKey: lotKeys.catalog(filters),
    queryFn: ({ pageParam, signal }) => fetchCatalog(filters, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 15_000,
  });

export const lotQueryOptions = (id: number) =>
  queryOptions({
    queryKey: lotKeys.detail(id),
    queryFn: ({ signal }) => fetchLot(id, signal),
    staleTime: 30_000,
  });

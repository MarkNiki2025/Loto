import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { CatalogFilters } from "../types/type";
import { fetchAutoBid, fetchBids, fetchCatalog, fetchLot } from "./lot-api";

export const lotKeys = {
  all: ["lots"] as const,
  catalog: (filters: CatalogFilters) => [...lotKeys.all, "catalog", filters] as const,
  detail: (id: number) => [...lotKeys.all, "detail", id] as const,
  bids: (id: number) => [...lotKeys.all, "bids", id] as const,
  autoBid: (id: number, userId: string) => [...lotKeys.all, "auto-bid", id, userId] as const,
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

export const bidsQueryOptions = (lotId: number) =>
  infiniteQueryOptions({
    queryKey: lotKeys.bids(lotId),
    queryFn: ({ pageParam, signal }) => fetchBids(lotId, pageParam, signal),
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 30_000,
  });

export const autoBidQueryOptions = (lotId: number, userId: string) =>
  queryOptions({
    queryKey: lotKeys.autoBid(lotId, userId),
    queryFn: ({ signal }) => fetchAutoBid(lotId, signal),
    staleTime: 30_000,
  });

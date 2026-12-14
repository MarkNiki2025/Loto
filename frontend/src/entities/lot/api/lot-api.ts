import { request } from "@/shared/api";
import type { CatalogFilters, CatalogPage, LotDetails } from "../model/types";

export const CATALOG_PAGE_SIZE = 24;

export function fetchCatalog(
  filters: CatalogFilters,
  cursor: string | null,
  signal?: AbortSignal,
): Promise<CatalogPage> {
  const params = new URLSearchParams({
    status: filters.status,
    sort: filters.sort,
    limit: String(CATALOG_PAGE_SIZE),
  });

  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (cursor) params.set("cursor", cursor);

  return request<CatalogPage>(`/lots?${params}`, { auth: false, signal });
}

export function fetchLot(id: number, signal?: AbortSignal): Promise<LotDetails> {
  return request<LotDetails>(`/lots/${id}`, { auth: false, signal });
}

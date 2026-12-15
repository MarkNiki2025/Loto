import { isApiError, request, requestBlob } from "@/shared/api";
import {
  AUTO_BID_NOT_FOUND_CODE,
  BIDS_PAGE_SIZE,
  IDEMPOTENCY_KEY_HEADER,
} from "../constants/lot.constants";
import type {
  AutoBid,
  BidsPage,
  CatalogFilters,
  CatalogPage,
  CreateLotInput,
  LotDetails,
  LotDraftInput,
  PlaceBidInput,
  PlaceBidResponse,
  SetAutoBidInput,
  SetAutoBidResponse,
} from "../types/type";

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

export function fetchOwnedLot(id: number, signal?: AbortSignal): Promise<LotDetails> {
  return request<LotDetails>(`/lots/my/${id}`, { signal });
}

export function fetchPrivateLotImage(
  imageId: string,
  type: "thumbnail" | "original",
  signal?: AbortSignal,
): Promise<Blob> {
  return requestBlob("/uploads/private-image", {
    method: "POST",
    body: { id: imageId, type },
    signal,
  });
}

export function fetchPublicLotImage(
  imageId: string,
  type: "thumbnail" | "original",
  signal?: AbortSignal,
): Promise<Blob> {
  return requestBlob("/uploads/public-image", {
    method: "POST",
    body: { id: imageId, type },
    auth: false,
    signal,
  });
}

export function createLot(input: CreateLotInput): Promise<Pick<LotDetails, "id">> {
  return request<Pick<LotDetails, "id">>("/lots", {
    method: "POST",
    body: input,
  });
}

export function submitLot(lotId: number): Promise<LotDetails> {
  return request<LotDetails>(`/lots/${lotId}/submit`, { method: "POST" });
}

export function fetchModerationQueue(): Promise<LotDetails[]> {
  return request<LotDetails[]>("/admin/lots/moderation");
}

export function approveLot(lotId: number): Promise<LotDetails> {
  return request<LotDetails>(`/admin/lots/${lotId}/approve`, { method: "POST" });
}

export function rejectLot(lotId: number, reason: string): Promise<LotDetails> {
  return request<LotDetails>(`/admin/lots/${lotId}/reject`, {
    method: "POST",
    body: { reason },
  });
}

export function updateLot(
  lotId: number,
  input: LotDraftInput,
): Promise<Pick<LotDetails, "id">> {
  return request<Pick<LotDetails, "id">>(`/lots/${lotId}`, {
    method: "PATCH",
    body: input,
  });
}

export type LotImageUploadResponse = { images: Array<{ id: string }> };

export function uploadLotImages(lotId: number, files: File[]): Promise<LotImageUploadResponse> {
  const body = new FormData();
  files.forEach((file) => body.append("files", file));
  return request<LotImageUploadResponse>(`/lots/${lotId}/images`, { method: "POST", body });
}

export function reorderLotImages(lotId: number, imageIds: string[]): Promise<{ images: Array<{ id: string; position: number }> }> {
  return request(`/lots/${lotId}/images/order`, {
    method: "PATCH",
    body: { imageIds },
  });
}

export function deleteLotImage(lotId: number, imageId: string): Promise<{ id: string }> {
  return request(`/lots/${lotId}/images/${imageId}`, { method: "DELETE" });
}

export function fetchBids(
  lotId: number,
  cursor: number | null,
  signal?: AbortSignal,
): Promise<BidsPage> {
  const params = new URLSearchParams({ limit: String(BIDS_PAGE_SIZE) });
  if (cursor !== null) params.set("cursor", String(cursor));

  return request<BidsPage>(`/lots/${lotId}/bids?${params}`, { auth: false, signal });
}

export function placeBid({ lotId, amount, idempotencyKey }: PlaceBidInput): Promise<PlaceBidResponse> {
  return request<PlaceBidResponse>(`/lots/${lotId}/bids`, {
    method: "POST",
    body: { amount },
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
  });
}

export async function fetchAutoBid(lotId: number, signal?: AbortSignal): Promise<AutoBid | null> {
  try {
    return await request<AutoBid>(`/lots/${lotId}/auto-bid`, { signal });
  } catch (error) {
    if (isApiError(error) && error.code === AUTO_BID_NOT_FOUND_CODE) return null;
    throw error;
  }
}

export function setAutoBid({ lotId, maxAmount }: SetAutoBidInput): Promise<SetAutoBidResponse> {
  return request<SetAutoBidResponse>(`/lots/${lotId}/auto-bid`, {
    method: "PUT",
    body: { maxAmount },
  });
}

export function cancelAutoBid(lotId: number): Promise<void> {
  return request<void>(`/lots/${lotId}/auto-bid`, { method: "DELETE" });
}

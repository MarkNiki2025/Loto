import { request } from "@/shared/api";
import type { MyBidsFilter, MyBidsPage } from "../types/type";

export const MY_BIDS_PAGE_SIZE = 12;

export function fetchMyBids(
  status: MyBidsFilter,
  cursor: number | null,
  signal?: AbortSignal,
): Promise<MyBidsPage> {
  const params = new URLSearchParams({
    status,
    limit: String(MY_BIDS_PAGE_SIZE),
  });
  if (cursor !== null) params.set("cursor", String(cursor));

  return request<MyBidsPage>(`/bids/mine?${params}`, { signal });
}

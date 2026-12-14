import { infiniteQueryOptions } from "@tanstack/react-query";
import type { MyBidsFilter } from "../types/type";
import { fetchMyBids } from "./my-bids-api";

export const myBidsQueryOptions = (status: MyBidsFilter) =>
  infiniteQueryOptions({
    queryKey: ["my-bids", status] as const,
    queryFn: ({ pageParam, signal }) => fetchMyBids(status, pageParam, signal),
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 15_000,
  });

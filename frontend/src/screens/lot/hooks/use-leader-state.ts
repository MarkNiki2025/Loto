"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { bidsQueryOptions, flattenBids, getLeadingBid } from "@/entities/lot";
import { useCurrentUser } from "@/entities/user";
import type { LeaderState } from "../types/type";

export function useLeaderState(lotId: number): LeaderState {
  const userId = useCurrentUser()?.id;
  const { data } = useInfiniteQuery(bidsQueryOptions(lotId));
  const leader = getLeadingBid(data);

  if (!leader) return { kind: "none" };

  if (userId && leader.bidder.id === userId) {
    return { kind: "you", pending: Boolean(leader.isOptimistic) };
  }

  const hasOwnBid =
    userId !== undefined &&
    flattenBids(data).some((bid) => bid.bidder.id === userId && !bid.isOptimistic);

  return hasOwnBid
    ? { kind: "outbid", leader: leader.bidder }
    : { kind: "other", leader: leader.bidder };
}

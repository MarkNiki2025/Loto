"use client";

import { useCurrentUser, useSessionStatus } from "@/entities/user";
import type { LotDetails } from "@/entities/lot";
import type { BidAccess } from "../types/type";

export function useBidAccess(lot: Pick<LotDetails, "seller">): BidAccess {
  const status = useSessionStatus();
  const user = useCurrentUser();

  if (status === "idle" || status === "loading") return "loading";
  if (!user) return "guest";
  if (user.role === "ADMIN") return "admin";
  if (user.id === lot.seller.id) return "owner";
  return "allowed";
}

"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/entities/user";
import { request } from "@/shared/api";
import type { Wallet } from "../model/types";

export const walletKeys = {
  all: ["wallet"] as const,
  detail: (userId: string) => [...walletKeys.all, userId] as const,
};

export const walletQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: walletKeys.detail(userId),
    queryFn: ({ signal }) => request<Wallet>("/wallet", { signal }),
    staleTime: 15_000,
  });

export function useWalletQuery() {
  const user = useCurrentUser();
  const hasWallet = !!user && user.role !== "ADMIN";

  const query = useQuery({
    ...walletQueryOptions(user?.id ?? ""),
    enabled: hasWallet,
  });

  return { ...query, hasWallet };
}

"use client";

import {
  infiniteQueryOptions,
  queryOptions,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCurrentUser } from "@/entities/user";
import { request } from "@/shared/api";
import type {
  Wallet,
  WalletTransactionsPage,
} from "../types/type";

const TRANSACTIONS_PAGE_SIZE = 20;

export const walletKeys = {
  all: ["wallet"] as const,
  detail: (userId: string) => [...walletKeys.all, userId] as const,
  transactions: (userId: string) =>
    [...walletKeys.all, userId, "transactions"] as const,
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

export const walletTransactionsQueryOptions = (userId: string) =>
  infiniteQueryOptions({
    queryKey: walletKeys.transactions(userId),
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        limit: String(TRANSACTIONS_PAGE_SIZE),
      });
      if (pageParam) params.set("cursor", pageParam);
      return request<WalletTransactionsPage>(
        `/wallet/transactions?${params.toString()}`,
        { signal },
      );
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 15_000,
  });

export function useWalletTransactionsQuery() {
  const user = useCurrentUser();
  const hasWallet = !!user && user.role !== "ADMIN";
  const query = useInfiniteQuery({
    ...walletTransactionsQueryOptions(user?.id ?? ""),
    enabled: hasWallet,
  });

  return { ...query, hasWallet };
}

export function useWalletDeposit() {
  const queryClient = useQueryClient();
  const user = useCurrentUser();

  return useMutation({
    mutationFn: (amount: number) =>
      request<Wallet>("/wallet/deposit", {
        method: "POST",
        body: { amount },
      }),
    onSuccess: async () => {
      if (!user) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: walletKeys.detail(user.id) }),
        queryClient.invalidateQueries({
          queryKey: walletKeys.transactions(user.id),
        }),
      ]);
    },
  });
}

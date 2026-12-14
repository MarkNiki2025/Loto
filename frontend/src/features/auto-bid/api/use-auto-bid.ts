"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  autoBidQueryOptions,
  cancelAutoBid,
  lotKeys,
  mergeLotState,
  setAutoBid,
  type AutoBid,
  type LotDetails,
} from "@/entities/lot";
import { useCurrentUser } from "@/entities/user";
import { walletKeys } from "@/entities/wallet";

export function useAutoBid(lotId: number) {
  const queryClient = useQueryClient();
  const user = useCurrentUser();
  const userId = user?.id ?? "";
  const key = lotKeys.autoBid(lotId, userId);

  const query = useQuery({
    ...autoBidQueryOptions(lotId, userId),
    enabled: !!user && user.role !== "ADMIN",
  });

  const refreshRelated = () => {
    void queryClient.invalidateQueries({ queryKey: lotKeys.bids(lotId) });
    void queryClient.invalidateQueries({ queryKey: walletKeys.all });
  };

  const save = useMutation({
    mutationFn: (maxAmount: number) => setAutoBid({ lotId, maxAmount }),
    onSuccess: (response) => {
      queryClient.setQueryData<AutoBid | null>(key, response.autoBid);
      queryClient.setQueryData<LotDetails>(lotKeys.detail(lotId), (lot) => mergeLotState(lot, response.lot));
      refreshRelated();
    },
  });

  const cancel = useMutation({
    mutationFn: () => cancelAutoBid(lotId),
    onSuccess: () => {
      queryClient.setQueryData<AutoBid | null>(key, (current) =>
        current ? { ...current, isActive: false } : current,
      );
      refreshRelated();
    },
  });

  return { query, save, cancel };
}

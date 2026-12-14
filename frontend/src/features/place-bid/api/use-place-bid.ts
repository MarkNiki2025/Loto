"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import {
  lotKeys,
  mergeLotState,
  placeBid,
  prependBid,
  type BidsData,
  type LotDetails,
} from "@/entities/lot";
import { useCurrentUser } from "@/entities/user";
import { walletKeys } from "@/entities/wallet";
import { isApiError } from "@/shared/api";
import { OPTIMISTIC_BID_PREFIX } from "../constants/place-bid.constants";
import type { PendingBidKey, PlaceBidContext, PlaceBidVariables } from "../types/type";

export function usePlaceBid(lotId: number) {
  const queryClient = useQueryClient();
  const user = useCurrentUser();
  const pendingKey = useRef<PendingBidKey | null>(null);

  const mutation = useMutation({
    mutationFn: ({ amount, idempotencyKey }: PlaceBidVariables) =>
      placeBid({ lotId, amount, idempotencyKey }),

    onMutate: async ({ amount, idempotencyKey }): Promise<PlaceBidContext> => {
      await queryClient.cancelQueries({ queryKey: lotKeys.detail(lotId) });
      await queryClient.cancelQueries({ queryKey: lotKeys.bids(lotId) });

      const previousLot = queryClient.getQueryData<LotDetails>(lotKeys.detail(lotId));
      const previousBids = queryClient.getQueryData<BidsData>(lotKeys.bids(lotId));

      queryClient.setQueryData<LotDetails>(lotKeys.detail(lotId), (lot) =>
        lot && { ...lot, currentPrice: amount, bidCount: lot.bidCount + 1 },
      );

      if (user) {
        queryClient.setQueryData<BidsData>(lotKeys.bids(lotId), (data) =>
          prependBid(data, {
            id: `${OPTIMISTIC_BID_PREFIX}${idempotencyKey}`,
            amount,
            isAuto: false,
            createdAt: new Date().toISOString(),
            bidder: { id: user.id, username: user.username },
            isOptimistic: true,
          }),
        );
      }

      return { previousLot, previousBids };
    },

    onError: (_error, _variables, context) => {
      if (!context) return;
      queryClient.setQueryData(lotKeys.detail(lotId), context.previousLot);
      queryClient.setQueryData(lotKeys.bids(lotId), context.previousBids);
    },

    onSuccess: (response, { idempotencyKey }) => {
      queryClient.setQueryData<LotDetails>(lotKeys.detail(lotId), (lot) => mergeLotState(lot, response.lot));
      queryClient.setQueryData<BidsData>(lotKeys.bids(lotId), (data) =>
        prependBid(data, response.bid, `${OPTIMISTIC_BID_PREFIX}${idempotencyKey}`),
      );
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: walletKeys.all });
    },
  });

  const submit = useCallback(
    (amount: number) => {
      const reuse = pendingKey.current?.amount === amount;
      const key = reuse && pendingKey.current ? pendingKey.current.key : crypto.randomUUID();
      pendingKey.current = { amount, key };

      return mutation.mutateAsync({ amount, idempotencyKey: key }).then(
        (result) => {
          pendingKey.current = null;
          return result;
        },
        (error: unknown) => {
          if (isApiError(error) && error.status > 0) pendingKey.current = null;
          throw error;
        },
      );
    },
    [mutation],
  );

  return { ...mutation, submit };
}

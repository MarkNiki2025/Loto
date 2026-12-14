import {
  dropOptimisticBids,
  lotKeys,
  prependBid,
  type BidsData,
  type LotDetails,
} from "@/entities/lot";
import { walletKeys } from "@/entities/wallet";
import type { ApplyLotEventOptions, LiveLotNotice } from "../types/type";

const MINUTE_MS = 60_000;

export function applyLotEvent({ queryClient, event, userId }: ApplyLotEventOptions): LiveLotNotice | null {
  const detailKey = lotKeys.detail(event.lotId);
  const bidsKey = lotKeys.bids(event.lotId);

  switch (event.type) {
    case "BID_PLACED": {
      const { payload } = event;

      queryClient.setQueryData<LotDetails>(detailKey, (lot) =>
        lot && { ...lot, currentPrice: payload.currentPrice, bidCount: payload.bidCount },
      );
      queryClient.setQueryData<BidsData>(bidsKey, (data) =>
        prependBid(dropOptimisticBids(data, payload.bidderId, payload.amount), {
          id: payload.bidId,
          amount: payload.amount,
          isAuto: payload.isAuto,
          createdAt: event.createdAt,
          bidder: { id: payload.bidderId, username: payload.bidderUsername },
        }),
      );

      if (userId && payload.outbidUserId === userId) {
        void queryClient.invalidateQueries({ queryKey: walletKeys.all });
        return { kind: "outbid", username: payload.bidderUsername, amount: payload.amount };
      }
      return null;
    }

    case "LOT_EXTENDED": {
      const { payload } = event;

      queryClient.setQueryData<LotDetails>(detailKey, (lot) =>
        lot && { ...lot, endsAt: payload.endsAt, extensionCount: payload.extensionCount },
      );

      return {
        kind: "extended",
        minutes: Math.round(payload.extendedByMs / MINUTE_MS),
        count: payload.extensionCount,
        max: payload.maxExtensions,
      };
    }

    case "LOT_STARTED": {
      const { payload } = event;
      queryClient.setQueryData<LotDetails>(detailKey, (lot) =>
        lot && { ...lot, status: payload.status, endsAt: payload.endsAt },
      );
      return null;
    }

    case "LOT_CLOSED": {
      const { payload } = event;
      queryClient.setQueryData<LotDetails>(detailKey, (lot) => lot && { ...lot, status: payload.status });
      void queryClient.invalidateQueries({ queryKey: detailKey });
      void queryClient.invalidateQueries({ queryKey: walletKeys.all });
      return userId && payload.winnerId === userId ? { kind: "won" } : { kind: "closed" };
    }

    case "LOT_CANCELLED": {
      queryClient.setQueryData<LotDetails>(detailKey, (lot) => lot && { ...lot, status: "CANCELLED" });
      void queryClient.invalidateQueries({ queryKey: walletKeys.all });
      return { kind: "closed" };
    }
  }
}

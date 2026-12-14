import type { MinBidSource } from "../types/type";

export const getBidStep = (lot: Pick<MinBidSource, "minStep">) => lot.minStep ?? 1;

export function getMinBid(lot: MinBidSource): number {
  const startPrice = lot.startPrice ?? 1;
  if (lot.bidCount === 0 || lot.currentPrice === null) return startPrice;
  return lot.currentPrice + getBidStep(lot);
}

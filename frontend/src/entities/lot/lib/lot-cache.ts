import type { Bid, BidLotState, BidsData, BidsPages, LotDetails } from "../types/type";

export function mergeLotState(lot: LotDetails | undefined, state: BidLotState) {
  if (!lot) return lot;

  return {
    ...lot,
    currentPrice: state.currentPrice,
    bidCount: state.bidCount,
    endsAt: state.endsAt,
    extensionCount: state.extensionCount,
  };
}

export function prependBid(data: BidsData | undefined, bid: Bid, replaceId?: string) {
  if (!data || data.pages.length === 0) return data;

  const pages = data.pages.map((page) => ({
    ...page,
    items: page.items.filter((item) => item.id !== bid.id && item.id !== replaceId),
  }));
  const [first, ...rest] = pages;

  return { ...data, pages: [{ ...first, items: [bid, ...first.items] }, ...rest] };
}

export function dropOptimisticBids(data: BidsData | undefined, bidderId: string, upTo: number) {
  if (!data) return data;

  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.filter(
        (item) => !(item.isOptimistic && item.bidder.id === bidderId && item.amount <= upTo),
      ),
    })),
  };
}

export const flattenBids = (data: BidsPages | undefined) =>
  data?.pages.flatMap((page) => page.items) ?? [];

export const getLeadingBid = (data: BidsPages | undefined): Bid | null =>
  data?.pages[0]?.items[0] ?? null;

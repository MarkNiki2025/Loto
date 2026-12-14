import type { Bid, BidLotState, BidsData, BidsPages, LotDetails } from "../types/type";

export function mergeLotState(lot: LotDetails | undefined, state: BidLotState) {
  if (!lot || lot.bidCount > state.bidCount) return lot;

  return {
    ...lot,
    currentPrice: state.currentPrice,
    bidCount: state.bidCount,
    endsAt: state.endsAt,
    extensionCount: state.extensionCount,
  };
}

export function upsertBid(data: BidsData | undefined, bid: Bid, replaceId?: string) {
  if (!data || data.pages.length === 0) return data;

  const pages = data.pages.map((page) => ({
    ...page,
    items: page.items.filter((item) => item.id !== replaceId),
  }));

  if (pages.some((page) => page.items.some((item) => item.id === bid.id))) {
    return { ...data, pages };
  }

  const [first, ...rest] = pages;
  const index = first.items.findIndex((item) => item.amount < bid.amount);
  const items =
    index === -1
      ? [...first.items, bid]
      : [...first.items.slice(0, index), bid, ...first.items.slice(index)];

  return { ...data, pages: [{ ...first, items }, ...rest] };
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
  flattenBids(data).reduce<Bid | null>(
    (leader, bid) => (leader === null || bid.amount > leader.amount ? bid : leader),
    null,
  );

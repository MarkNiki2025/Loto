import type { InfiniteData } from "@tanstack/react-query";
import type {
  CATALOG_SORTS,
  CATALOG_STATUSES,
  LOT_STATUSES,
} from "../constants/lot.constants";

export type LotStatus = (typeof LOT_STATUSES)[number];

export type CatalogSort = (typeof CATALOG_SORTS)[number];

export type CatalogStatus = (typeof CATALOG_STATUSES)[number];

export type LotCategory = {
  id: number;
  slug: string;
  nameUk: string;
  nameEn: string;
};

export type LotCard = {
  id: number;
  title: string;
  status: LotStatus;
  startPrice: number | null;
  currentPrice: number | null;
  bidCount: number;
  startsAt: string | null;
  endsAt: string | null;
  category: LotCategory | null;
  images: LotImage[];
};

export type LotSeller = {
  id: string;
  username: string;
};

export type LotImage = {
  id: string;
  position: number;
};

export type LotDetails = LotCard & {
  description: string;
  minStep: number | null;
  extensionCount: number;
  rejectReason: string | null;
  createdAt: string;
  updatedAt: string;
  seller: LotSeller;
};

export type LotDraftInput = {
  title?: string;
  description?: string;
  categoryId?: number;
  startPrice?: number;
  minStep?: number;
  startsAt?: string;
  endsAt?: string;
};

export type CreateLotInput = LotDraftInput & {
  title: string;
};

export type CatalogPage = {
  items: LotCard[];
  nextCursor: string | null;
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  status: CatalogStatus;
  sort: CatalogSort;
  minPrice?: number;
  maxPrice?: number;
};

export type DurationParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
};

export type Bidder = {
  id: string;
  username: string;
};

export type Bid = {
  id: string;
  amount: number;
  isAuto: boolean;
  createdAt: string;
  bidder: Bidder;
  isOptimistic?: boolean;
};

export type BidsPage = {
  items: Bid[];
  nextCursor: number | null;
};

export type BidsData = InfiniteData<BidsPage, number | null>;

export type BidsPages = Pick<InfiniteData<BidsPage>, "pages">;

export type BidLotState = {
  id: number;
  currentPrice: number | null;
  bidCount: number;
  endsAt: string | null;
  extensionCount: number;
};

export type PlaceBidInput = {
  lotId: number;
  amount: number;
  idempotencyKey: string;
};

export type PlaceBidResponse = {
  bid: Bid;
  lot: BidLotState;
};

export type AutoBid = {
  lotId: number;
  maxAmount: number;
  isActive: boolean;
  updatedAt: string;
};

export type SetAutoBidInput = {
  lotId: number;
  maxAmount: number;
};

export type SetAutoBidResponse = {
  autoBid: AutoBid;
  lot: BidLotState;
};

export type MinBidSource = Pick<LotDetails, "startPrice" | "currentPrice" | "bidCount" | "minStep">;

export type BidPlacedPayload = {
  bidId: string;
  bidderId: string;
  bidderUsername: string;
  amount: number;
  isAuto: boolean;
  outbidUserId: string | null;
  currentPrice: number;
  bidCount: number;
};

export type LotExtendedPayload = {
  endsAt: string;
  extensionCount: number;
  maxExtensions: number;
  extendedByMs: number;
};

export type LotStartedPayload = {
  status: LotStatus;
  endsAt: string | null;
};

export type LotClosedPayload = {
  status: LotStatus;
  winnerId?: string;
  winningBidId?: string;
  finalPrice?: number;
};

type LotEventBase = {
  eventId: number;
  lotId: number;
  createdAt: string;
  serverTime: string;
};

export type LotEventMessage = LotEventBase &
  (
    | { type: "BID_PLACED"; payload: BidPlacedPayload }
    | { type: "LOT_EXTENDED"; payload: LotExtendedPayload }
    | { type: "LOT_STARTED"; payload: LotStartedPayload }
    | { type: "LOT_CLOSED"; payload: LotClosedPayload }
    | { type: "LOT_CANCELLED"; payload: Record<string, unknown> }
  );

export type JoinLotAck =
  | {
      ok: true;
      serverTime: string;
      events: LotEventMessage[];
      latestEventId: number | null;
      resync: boolean;
    }
  | { ok: false; code: string };

import type { BidsData, LotDetails } from "@/entities/lot";

export type BidAccess = "loading" | "guest" | "admin" | "owner" | "allowed";

export type PlaceBidContext = {
  previousLot: LotDetails | undefined;
  previousBids: BidsData | undefined;
};

export type PendingBidKey = {
  amount: number;
  key: string;
};

export type BidFormProps = {
  lot: LotDetails;
  available: number | null;
};

export type QuickBidBarProps = {
  lot: LotDetails;
};

export type PlaceBidVariables = {
  amount: number;
  idempotencyKey: string;
};

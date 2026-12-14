import type { Bidder, LotDetails, LotStatus } from "@/entities/lot";

export type LotSectionProps = {
  lot: LotDetails;
};

export type LotIdProps = {
  lotId: number;
};

export type BidHistoryProps = LotIdProps & {
  status: LotStatus;
};

export type LeaderState =
  | { kind: "none" }
  | { kind: "you"; pending: boolean }
  | { kind: "outbid"; leader: Bidder }
  | { kind: "other"; leader: Bidder };

export type PriceDelta = {
  amount: number;
  key: number;
};

export type ChartPoint = {
  time: number;
  amount: number;
};

export type LotRouteParams = {
  id: string;
};

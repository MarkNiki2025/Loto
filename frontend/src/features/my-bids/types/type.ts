import type { LotStatus } from "@/entities/lot";

export type MyBidsFilter = "active" | "ended";

export type MyBidItem = {
  lotId: number;
  title: string;
  status: LotStatus;
  startPrice: number | null;
  currentPrice: number | null;
  bidCount: number;
  endsAt: string | null;
  myBidAmount: number;
  myBidAt: string;
  isAutoBid: boolean;
  isLeading: boolean;
  isWinner: boolean;
};

export type MyBidsPage = {
  items: MyBidItem[];
  nextCursor: number | null;
};

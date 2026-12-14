import type { LotStatus } from '../../../generated/prisma/client.js';

export class BidderDto {
  id: string;
  username: string;
}

export class BidDto {
  id: string;
  amount: number;
  isAuto: boolean;
  createdAt: Date;
  bidder: BidderDto;
}

export class BidLotStateDto {
  id: number;
  currentPrice: number | null;
  bidCount: number;
  endsAt: Date | null;
  extensionCount: number;
}

export class PlaceBidResponseDto {
  bid: BidDto;
  lot: BidLotStateDto;
}

export class BidsPageDto {
  items: BidDto[];
  nextCursor: number | null;
}

export class MyBidDto {
  lotId: number;
  title: string;
  status: LotStatus;
  startPrice: number | null;
  currentPrice: number | null;
  bidCount: number;
  endsAt: Date | null;
  myBidAmount: number;
  myBidAt: Date;
  isAutoBid: boolean;
  isLeading: boolean;
  isWinner: boolean;
}

export class MyBidsPageDto {
  items: MyBidDto[];
  nextCursor: number | null;
}

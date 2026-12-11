import type { LotStatus } from '../../../generated/prisma/client.js';
import type { BidDto, BidLotStateDto } from '../dto/bid-response.dto.js';
import type { LotEventType } from '../../../common/constants/lot-events.js';

export interface LockedLot {
  id: number;
  sellerId: string;
  status: LotStatus;
  startPrice: number | null;
  minStep: number | null;
  currentPrice: number | null;
  bidCount: number;
  endsAt: Date | null;
}

export interface BidLeader {
  bidderId: string;
  amount: number;
}

export interface PlaceBidResult {
  bid: BidDto;
  lot: BidLotStateDto;
  outbidUserId: string | null;
}

export type LotEventTypeValue =
  (typeof LotEventType)[keyof typeof LotEventType];

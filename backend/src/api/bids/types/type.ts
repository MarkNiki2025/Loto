import type { LotEvent, LotStatus, Notification } from '../../../generated/prisma/client.js';
import type { BidDto, BidLotStateDto } from '../dto/bid-response.dto.js';
import type { LotEventType } from '../../../common/constants/lot-events.js';

export interface LockedLot {
  id: number;
  sellerId: string;
  title: string;
  status: LotStatus;
  startPrice: number | null;
  minStep: number | null;
  currentPrice: number | null;
  bidCount: number;
  endsAt: Date | null;
  extensionCount: number;
}

export interface BidLeader {
  bidderId: string;
  amount: number;
}

export interface PlaceBidResult {
  bid: BidDto;
  lot: BidLotStateDto;
  outbidUserId: string | null;
  extendedEndsAt: Date | null;
  events: LotEvent[];
  notifications: Notification[];
}

export type LotEventTypeValue =
  (typeof LotEventType)[keyof typeof LotEventType];

export interface LotExtension {
  endsAt: Date;
  extensionCount: number;
}

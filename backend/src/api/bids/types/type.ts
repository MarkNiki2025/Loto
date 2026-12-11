import type { LotEvent, LotStatus, Notification, Prisma } from '../../../generated/prisma/client.js';
import type { LotEventType } from '../../../common/constants/lot-events.js';
import type { LockedWallet } from '../../wallet/types/type.js';
import type { AutoBidStopReason } from '../constants/bid.constants.js';
import type { BidDto, BidLotStateDto } from '../dto/bid-response.dto.js';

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

export type BiddingOutcome = Omit<PlaceBidResult, 'bid' | 'outbidUserId'>;

export type LotEventTypeValue =
  (typeof LotEventType)[keyof typeof LotEventType];

export interface LotExtension {
  endsAt: Date;
  extensionCount: number;
}

export type AutoBidStopReasonType =
  (typeof AutoBidStopReason)[keyof typeof AutoBidStopReason];

export interface ActiveAutoBid {
  userId: string;
  maxAmount: number;
  createdAt: Date;
}

export interface AutoBidChallenger {
  autoBid: ActiveAutoBid;
  limit: number;
}

export interface PlacedBid {
  bid: BidDto;
  previousLeaderId: string | null;
}

export interface BiddingContext {
  tx: Prisma.TransactionClient;
  lot: LockedLot;
  leader: BidLeader | null;
  wallets: Map<string, LockedWallet>;
  autoBids: ActiveAutoBid[];
  placed: PlacedBid[];
  displaced: Set<string>;
  stopped: Map<string, AutoBidStopReasonType>;
}

export type LotLockedHook = (
  tx: Prisma.TransactionClient,
  lot: LockedLot,
) => Promise<void>;

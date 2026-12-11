import type { LotEvent, LotStatus, Notification } from '../../../generated/prisma/client.js';
import type { AuctionJob, AuctionJobOutcome } from '../constants/auction-queue.constants.js';

export type AuctionJobName = (typeof AuctionJob)[keyof typeof AuctionJob];

export type AuctionJobOutcomeType = (typeof AuctionJobOutcome)[keyof typeof AuctionJobOutcome];

export interface LotJobData {
  lotId: number;
}

export type AuctionJobData = LotJobData | Record<string, never>;

export interface RecoveryResult {
  started: number;
  closed: number;
  failed: number;
}

export interface SchedulableLot {
  id: number;
  sellerId: string;
  title: string;
  status: LotStatus;
  startPrice: number | null;
  currentPrice: number | null;
  startsAt: Date | null;
  endsAt: Date | null;
}

export interface LotTransitionResult {
  outcome: AuctionJobOutcomeType;
  events: LotEvent[];
  notifications: Notification[];
}

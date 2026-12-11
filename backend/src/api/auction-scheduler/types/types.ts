import type { AuctionJob } from '../constants/auction-queue.constants.js';

export type AuctionJobName = (typeof AuctionJob)[keyof typeof AuctionJob];

export interface LotJobData {
  lotId: number;
}

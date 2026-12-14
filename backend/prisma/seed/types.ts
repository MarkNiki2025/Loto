import type { LotStatus, UserRole } from '../../src/generated/prisma/client.js';

export interface DemoUser {
  email: string;
  username: string;
  role: UserRole;
  balance: number;
}

export interface DemoBid {
  bidder: string;
  amount: number;
  minutesAgo: number;
}

export interface DemoLot {
  title: string;
  description: string;
  category: string;
  seller: string;
  status: LotStatus;
  startPrice: number;
  minStep: number;
  startsInMinutes: number | null;
  endsInMinutes: number | null;
  bids: DemoBid[];
}

export interface WalletChange {
  balance: number;
  frozen: number;
}

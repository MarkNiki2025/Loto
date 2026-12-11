import type { WalletTransactionType } from '../../../generated/prisma/client.js';

export class WalletTransactionLotDto {
  id: number;
  title: string;
}

export class WalletTransactionDto {
  id: string;
  type: WalletTransactionType;
  amount: number;
  balanceAfter: number;
  frozenAfter: number;
  createdAt: Date;
  lot: WalletTransactionLotDto | null;
}

export class WalletTransactionsPageDto {
  items: WalletTransactionDto[];
  nextCursor: string | null;
}

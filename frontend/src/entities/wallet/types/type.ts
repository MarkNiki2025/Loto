export type Wallet = {
  balance: number;
  frozen: number;
  available: number;
};

export type WalletTransactionType =
  | "DEPOSIT"
  | "FREEZE"
  | "UNFREEZE"
  | "CHARGE"
  | "PAYOUT";

export type WalletTransaction = {
  id: string;
  type: WalletTransactionType;
  amount: number;
  balanceAfter: number;
  frozenAfter: number;
  createdAt: string;
  lot: { id: number; title: string } | null;
};

export type WalletTransactionsPage = {
  items: WalletTransaction[];
  nextCursor: string | null;
};

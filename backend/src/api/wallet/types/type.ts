export interface LockedWallet {
  id: string;
  userId: string;
  balance: number;
  frozen: number;
}

export interface WalletAmounts {
  balance: number;
  frozen: number;
}

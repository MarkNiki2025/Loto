ALTER TABLE "Wallet"
  ADD CONSTRAINT "wallet_amounts_valid"
  CHECK ("balance" >= 0 AND "frozen" >= 0 AND "frozen" <= "balance");

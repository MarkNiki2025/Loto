export const AUCTION_QUEUE = 'auction';

export const AuctionJob = {
  START_LOT: 'start-lot',
  CLOSE_LOT: 'close-lot',
  RECOVER_LOTS: 'recover-lots',
  NOTIFY_ENDING: 'notify-ending',
} as const;

export const AuctionJobOutcome = {
  STARTED: 'STARTED',
  SOLD: 'SOLD',
  UNSOLD: 'UNSOLD',
  SKIPPED: 'SKIPPED',
} as const;

export const SETTLEMENT_TRANSACTION_TIMEOUT_MS = 15_000;
export const RECOVERY_INTERVAL_MS = 60_000;
export const RECOVERY_BATCH_SIZE = 100;

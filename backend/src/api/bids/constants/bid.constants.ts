export const IDEMPOTENCY_KEY_HEADER = 'idempotency-key';
export const IDEMPOTENCY_KEY_MIN_LENGTH = 8;
export const IDEMPOTENCY_KEY_MAX_LENGTH = 128;
export const BIDS_DEFAULT_LIMIT = 20;
export const BIDS_MAX_LIMIT = 100;
export const BID_TRANSACTION_TIMEOUT_MS = 10_000;
export const BID_TRANSACTION_MAX_WAIT_MS = 5_000;

export const LotEventType = {
  BID_PLACED: 'BID_PLACED',
} as const;

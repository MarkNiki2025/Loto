export const IDEMPOTENCY_KEY_HEADER = 'idempotency-key';
export const IDEMPOTENCY_KEY_MIN_LENGTH = 8;
export const IDEMPOTENCY_KEY_MAX_LENGTH = 128;
export const BIDS_DEFAULT_LIMIT = 20;
export const BIDS_MAX_LIMIT = 100;
export const BID_TRANSACTION_TIMEOUT_MS = 10_000;
export const BID_TRANSACTION_MAX_WAIT_MS = 5_000;

const MINUTE_MS = 60_000;
export const ANTI_SNIPING_WINDOW_MS = 2 * MINUTE_MS;
export const ANTI_SNIPING_EXTENSION_MS = 2 * MINUTE_MS;
export const ANTI_SNIPING_MAX_EXTENSIONS = 5;

export const AUTO_BID_KEY_PREFIX = 'auto-';
export const AUTO_BID_MAX_ROUNDS = 50;

export const AutoBidStopReason = {
  OUTBID: 'OUTBID',
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
} as const;

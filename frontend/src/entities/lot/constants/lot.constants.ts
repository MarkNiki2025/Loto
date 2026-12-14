export const LOT_STATUSES = [
  "DRAFT",
  "MODERATION",
  "SCHEDULED",
  "LIVE",
  "SOLD",
  "UNSOLD",
  "CANCELLED",
] as const;

export const CATALOG_SORTS = [
  "ending",
  "newest",
  "price_asc",
  "price_desc",
  "popular",
] as const;

export const CATALOG_STATUSES = ["active", "live", "scheduled", "ended"] as const;

export const DEFAULT_CATALOG_SORT = "ending" satisfies (typeof CATALOG_SORTS)[number];
export const DEFAULT_CATALOG_STATUS = "active" satisfies (typeof CATALOG_STATUSES)[number];

export const FINISHED_LOT_STATUSES = ["SOLD", "UNSOLD", "CANCELLED"] as const;

export const BIDS_PAGE_SIZE = 20;

export const AUTO_BID_NOT_FOUND_CODE = "AUTO_BID_NOT_FOUND";

export const IDEMPOTENCY_KEY_HEADER = "idempotency-key";

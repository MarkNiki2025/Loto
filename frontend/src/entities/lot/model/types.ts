export const LOT_STATUSES = [
  "DRAFT",
  "MODERATION",
  "SCHEDULED",
  "LIVE",
  "SOLD",
  "UNSOLD",
  "CANCELLED",
] as const;

export type LotStatus = (typeof LOT_STATUSES)[number];

export const CATALOG_SORTS = [
  "ending",
  "newest",
  "price_asc",
  "price_desc",
  "popular",
] as const;

export type CatalogSort = (typeof CATALOG_SORTS)[number];

export const CATALOG_STATUSES = ["active", "live", "scheduled", "ended"] as const;

export type CatalogStatus = (typeof CATALOG_STATUSES)[number];

export const DEFAULT_CATALOG_SORT: CatalogSort = "ending";
export const DEFAULT_CATALOG_STATUS: CatalogStatus = "active";

export type LotCategory = {
  id: number;
  slug: string;
  nameUk: string;
  nameEn: string;
};

export type LotCard = {
  id: number;
  title: string;
  status: LotStatus;
  startPrice: number | null;
  currentPrice: number | null;
  bidCount: number;
  startsAt: string | null;
  endsAt: string | null;
  category: LotCategory | null;
};

export type LotDetails = LotCard & {
  description: string;
  minStep: number | null;
  extensionCount: number;
  rejectReason: string | null;
  createdAt: string;
  updatedAt: string;
  seller: { id: string; username: string };
};

export type CatalogPage = {
  items: LotCard[];
  nextCursor: string | null;
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  status: CatalogStatus;
  sort: CatalogSort;
  minPrice?: number;
  maxPrice?: number;
};

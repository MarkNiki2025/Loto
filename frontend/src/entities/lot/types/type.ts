import type {
  CATALOG_SORTS,
  CATALOG_STATUSES,
  LOT_STATUSES,
} from "../constants/lot.constants";

export type LotStatus = (typeof LOT_STATUSES)[number];

export type CatalogSort = (typeof CATALOG_SORTS)[number];

export type CatalogStatus = (typeof CATALOG_STATUSES)[number];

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

export type LotSeller = {
  id: string;
  username: string;
};

export type LotDetails = LotCard & {
  description: string;
  minStep: number | null;
  extensionCount: number;
  rejectReason: string | null;
  createdAt: string;
  updatedAt: string;
  seller: LotSeller;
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

export type DurationParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
};

import { LotStatus } from '../../../generated/prisma/enums.js';

export const CatalogSort = {
  ENDING: 'ending',
  NEWEST: 'newest',
  PRICE_ASC: 'price_asc',
  PRICE_DESC: 'price_desc',
  POPULAR: 'popular',
} as const;

export const CatalogStatus = {
  ACTIVE: 'active',
  LIVE: 'live',
  SCHEDULED: 'scheduled',
  ENDED: 'ended',
} as const;

export const CATALOG_STATUS_FILTERS = {
  [CatalogStatus.ACTIVE]: [LotStatus.LIVE, LotStatus.SCHEDULED],
  [CatalogStatus.LIVE]: [LotStatus.LIVE],
  [CatalogStatus.SCHEDULED]: [LotStatus.SCHEDULED],
  [CatalogStatus.ENDED]: [LotStatus.SOLD, LotStatus.UNSOLD],
} as const;

export const CATALOG_SORT_FIELDS = {
  [CatalogSort.ENDING]: { field: 'endsAt', direction: 'asc' },
  [CatalogSort.NEWEST]: { field: 'createdAt', direction: 'desc' },
  [CatalogSort.PRICE_ASC]: { field: 'currentPrice', direction: 'asc' },
  [CatalogSort.PRICE_DESC]: { field: 'currentPrice', direction: 'desc' },
  [CatalogSort.POPULAR]: { field: 'bidCount', direction: 'desc' },
} as const;

export const CATALOG_DEFAULT_LIMIT = 20;
export const CATALOG_MAX_LIMIT = 50;
export const CATALOG_SEARCH_MAX_LENGTH = 100;

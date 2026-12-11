import type { LotStatus, Prisma } from '../../../generated/prisma/client.js';
import type { PrismaService } from '../../../infra/prisma/prisma.service.js';
import type { CatalogSort, CatalogStatus, CATALOG_SORT_FIELDS } from '../constants/catalog.constants.js';
import type { LotActor } from '../constants/lot-transitions.js';

export type LotActorType = (typeof LotActor)[keyof typeof LotActor];

export interface TransitionRule {
  to: LotStatus;
  actors: readonly LotActorType[];
}

export interface TransitionOptions {
  actor: LotActorType;
  data?: Prisma.LotUpdateManyMutationInput;
  tx?: Prisma.TransactionClient;
}

export type DbClient = PrismaService | Prisma.TransactionClient;

export type CatalogSortType = (typeof CatalogSort)[keyof typeof CatalogSort];

export type CatalogStatusType = (typeof CatalogStatus)[keyof typeof CatalogStatus];

export type CatalogSortField = (typeof CATALOG_SORT_FIELDS)[CatalogSortType]['field'];

export interface CatalogCursor {
  sort: CatalogSortType;
  value: string | number;
  id: number;
}

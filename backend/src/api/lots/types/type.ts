import type { LotStatus, Prisma } from '../../../generated/prisma/client.js';
import type { PrismaService } from '../../../infra/prisma/prisma.service.js';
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

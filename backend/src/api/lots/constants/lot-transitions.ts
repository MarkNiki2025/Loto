import { LotStatus } from '../../../generated/prisma/enums.js';
import type { LotActorType, TransitionRule } from '../types/type.js';

export const LotActor = {
  SELLER: 'SELLER',
  ADMIN: 'ADMIN',
  SYSTEM: 'SYSTEM',
} as const;

export const LOT_TRANSITIONS: Record<LotStatus, readonly TransitionRule[]> = {
  [LotStatus.DRAFT]: [
    { to: LotStatus.MODERATION, actors: [LotActor.SELLER] },
    { to: LotStatus.CANCELLED, actors: [LotActor.SELLER, LotActor.ADMIN] },
  ],
  [LotStatus.MODERATION]: [
    { to: LotStatus.SCHEDULED, actors: [LotActor.ADMIN] },
    { to: LotStatus.LIVE, actors: [LotActor.ADMIN] },
    { to: LotStatus.DRAFT, actors: [LotActor.ADMIN] },
    { to: LotStatus.CANCELLED, actors: [LotActor.SELLER, LotActor.ADMIN] },
  ],
  [LotStatus.SCHEDULED]: [
    { to: LotStatus.LIVE, actors: [LotActor.SYSTEM] },
    { to: LotStatus.CANCELLED, actors: [LotActor.SELLER, LotActor.ADMIN] },
  ],
  [LotStatus.LIVE]: [
    { to: LotStatus.SOLD, actors: [LotActor.SYSTEM] },
    { to: LotStatus.UNSOLD, actors: [LotActor.SYSTEM] },
    { to: LotStatus.CANCELLED, actors: [LotActor.ADMIN] },
  ],
  [LotStatus.SOLD]: [],
  [LotStatus.UNSOLD]: [],
  [LotStatus.CANCELLED]: [],
};

export const PUBLIC_LOT_STATUSES: readonly LotStatus[] = [
  LotStatus.SCHEDULED,
  LotStatus.LIVE,
  LotStatus.SOLD,
  LotStatus.UNSOLD,
];

export const canTransition = (
  from: LotStatus,
  to: LotStatus,
  actor: LotActorType,
): boolean =>
  LOT_TRANSITIONS[from].some(
    (rule) => rule.to === to && rule.actors.includes(actor),
  );

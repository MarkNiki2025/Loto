import { describe, expect, it } from 'vitest';
import { LotStatus } from '../../../generated/prisma/enums.js';
import type { LotActorType } from '../types/type.js';
import { canTransition, LOT_TRANSITIONS, LotActor } from './lot-transitions.js';

const ALL_STATUSES = Object.values(LotStatus);
const ALL_ACTORS = Object.values(LotActor);

type TransitionCase = [LotStatus, LotStatus, LotActorType];

const ALLOWED: TransitionCase[] = [
  [LotStatus.DRAFT, LotStatus.MODERATION, LotActor.SELLER],
  [LotStatus.MODERATION, LotStatus.SCHEDULED, LotActor.ADMIN],
  [LotStatus.MODERATION, LotStatus.LIVE, LotActor.ADMIN],
  [LotStatus.MODERATION, LotStatus.DRAFT, LotActor.ADMIN],
  [LotStatus.SCHEDULED, LotStatus.LIVE, LotActor.SYSTEM],
  [LotStatus.LIVE, LotStatus.SOLD, LotActor.SYSTEM],
  [LotStatus.LIVE, LotStatus.UNSOLD, LotActor.SYSTEM],
  [LotStatus.SCHEDULED, LotStatus.CANCELLED, LotActor.SELLER],
  [LotStatus.LIVE, LotStatus.CANCELLED, LotActor.ADMIN],
];

const FORBIDDEN: TransitionCase[] = [
  [LotStatus.DRAFT, LotStatus.LIVE, LotActor.SELLER],
  [LotStatus.DRAFT, LotStatus.SCHEDULED, LotActor.ADMIN],
  [LotStatus.MODERATION, LotStatus.SCHEDULED, LotActor.SELLER],
  [LotStatus.SCHEDULED, LotStatus.LIVE, LotActor.ADMIN],
  [LotStatus.LIVE, LotStatus.SOLD, LotActor.ADMIN],
  [LotStatus.LIVE, LotStatus.CANCELLED, LotActor.SELLER],
  [LotStatus.SOLD, LotStatus.LIVE, LotActor.SYSTEM],
];

describe('lot transitions', () => {
  it.each(ALLOWED)('allows %s -> %s for %s', (from, to, actor) => {
    expect(canTransition(from, to, actor)).toBe(true);
  });

  it.each(FORBIDDEN)('rejects %s -> %s for %s', (from, to, actor) => {
    expect(canTransition(from, to, actor)).toBe(false);
  });

  it.each([LotStatus.SOLD, LotStatus.UNSOLD, LotStatus.CANCELLED])(
    '%s is terminal',
    (from) => {
      for (const to of ALL_STATUSES) {
        for (const actor of ALL_ACTORS) {
          expect(canTransition(from, to, actor)).toBe(false);
        }
      }
    },
  );

  it('never allows a transition to the same status', () => {
    for (const status of ALL_STATUSES) {
      expect(LOT_TRANSITIONS[status].some((rule) => rule.to === status)).toBe(
        false,
      );
    }
  });
});

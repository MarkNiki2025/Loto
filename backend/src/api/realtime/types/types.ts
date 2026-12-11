import type { Prisma } from '../../../generated/prisma/client.js';

export interface LotEventMessage {
  eventId: number;
  lotId: number;
  type: string;
  payload: Prisma.JsonValue;
  createdAt: string;
  serverTime: string;
}

export interface CatchUp {
  events: LotEventMessage[];
  latestEventId: number | null;
  resync: boolean;
}

export interface JoinLotPayload {
  lotId?: unknown;
  lastEventId?: unknown;
}

export interface LeaveLotPayload {
  lotId?: unknown;
}

export interface RealtimeError {
  ok: false;
  code: string;
}

export interface JoinLotSuccess extends CatchUp {
  ok: true;
  serverTime: string;
}

export type JoinLotAck = JoinLotSuccess | RealtimeError;

export type LeaveLotAck = { ok: true } | RealtimeError;

export interface TimeSyncAck {
  serverTime: string;
}

export interface SocketData {
  userId: string | null;
}

export const RealtimeEvent = {
  LOT_EVENT: 'lot:event',
  LOT_JOIN: 'lot:join',
  LOT_LEAVE: 'lot:leave',
  TIME_SYNC: 'time:sync',
  AUTH_ERROR: 'auth:error',
  NOTIFICATION: 'notification',
} as const;

export const CATCH_UP_LIMIT = 200;

export const lotRoom = (lotId: number): string => `lot:${lotId}`;

export const userRoom = (userId: string): string => `user:${userId}`;

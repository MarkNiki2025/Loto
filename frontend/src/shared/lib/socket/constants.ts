export const SOCKET_ACK_TIMEOUT_MS = 5000;

export const SocketEvent = {
  LOT_EVENT: "lot:event",
  LOT_JOIN: "lot:join",
  LOT_LEAVE: "lot:leave",
  TIME_SYNC: "time:sync",
  AUTH_ERROR: "auth:error",
  NOTIFICATION: "notification",
} as const;

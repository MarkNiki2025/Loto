"use client";

import { io, type Socket } from "socket.io-client";
import { WS_URL } from "@/shared/config/env";
import { useServerClock } from "../server-clock";
import { useConnectionStore } from "./connection-store";
import { SOCKET_ACK_TIMEOUT_MS, SocketEvent } from "./constants";
import type { SocketAuthHandlers, TimeSyncAck } from "./types/type";

let socket: Socket | null = null;
let authHandlers: SocketAuthHandlers | null = null;

export function configureSocketAuth(handlers: SocketAuthHandlers) {
  authHandlers = handlers;
}

export function getSocket(): Socket {
  socket ??= createSocket();
  return socket;
}

export function reconnectSocket() {
  const instance = getSocket();
  instance.disconnect();
  useConnectionStore.getState().setStatus("connecting");
  instance.connect();
}

export function syncServerTime(instance: Socket = getSocket()) {
  const sentAt = Date.now();

  instance
    .timeout(SOCKET_ACK_TIMEOUT_MS)
    .emit(SocketEvent.TIME_SYNC, (error: Error | null, ack: TimeSyncAck) => {
      if (error) return;
      const receivedAt = Date.now();
      const serverNow = new Date(ack.serverTime).getTime() + (receivedAt - sentAt) / 2;
      useServerClock.getState().setOffset(serverNow - receivedAt);
    });
}

function createSocket(): Socket {
  const instance = io(WS_URL, {
    autoConnect: false,
    transports: ["websocket"],
    withCredentials: true,
    auth: (callback) => callback({ token: authHandlers?.getAccessToken() ?? undefined }),
  });

  const { setStatus } = useConnectionStore.getState();

  instance.on("connect", () => {
    setStatus("connected");
    syncServerTime(instance);
  });

  instance.on("disconnect", (reason) => {
    setStatus(reason === "io client disconnect" ? "idle" : "reconnecting");
  });

  instance.on("connect_error", () => {
    setStatus(instance.active ? "reconnecting" : "offline");
  });

  instance.io.on("reconnect_attempt", () => setStatus("reconnecting"));
  instance.io.on("reconnect_failed", () => setStatus("offline"));

  instance.on(SocketEvent.AUTH_ERROR, () => {
    void (authHandlers?.refreshAccessToken() ?? Promise.resolve(null)).finally(() => {
      setStatus("connecting");
      instance.connect();
    });
  });

  return instance;
}

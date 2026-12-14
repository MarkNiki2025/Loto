"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  refreshSession,
  useCurrentUser,
  useSessionStatus,
  useSessionStore,
} from "@/entities/user";
import { notificationKeys } from "@/entities/notification";
import {
  configureSocketAuth,
  getSocket,
  reconnectSocket,
  SocketEvent,
} from "@/shared/lib/socket";

export function useRealtimeConnection() {
  const queryClient = useQueryClient();
  const status = useSessionStatus();
  const userId = useCurrentUser()?.id ?? null;

  useEffect(() => {
    configureSocketAuth({
      getAccessToken: () => useSessionStore.getState().accessToken,
      refreshAccessToken: refreshSession,
    });
  }, []);

  useEffect(() => {
    const socket = getSocket();
    const handleNotification = () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    };

    socket.on(SocketEvent.NOTIFICATION, handleNotification);
    return () => {
      socket.off(SocketEvent.NOTIFICATION, handleNotification);
    };
  }, [queryClient]);

  useEffect(() => {
    if (status === "idle" || status === "loading") return;
    reconnectSocket();
  }, [status, userId]);
}

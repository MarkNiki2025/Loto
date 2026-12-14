"use client";

import { useEffect } from "react";
import {
  refreshSession,
  useCurrentUser,
  useSessionStatus,
  useSessionStore,
} from "@/entities/user";
import { configureSocketAuth, reconnectSocket } from "@/shared/lib/socket";

export function useRealtimeConnection() {
  const status = useSessionStatus();
  const userId = useCurrentUser()?.id ?? null;

  useEffect(() => {
    configureSocketAuth({
      getAccessToken: () => useSessionStore.getState().accessToken,
      refreshAccessToken: refreshSession,
    });
  }, []);

  useEffect(() => {
    if (status === "idle" || status === "loading") return;
    reconnectSocket();
  }, [status, userId]);
}

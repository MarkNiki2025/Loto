"use client";

import { useEffect } from "react";
import { connectSessionToApi, refreshSession } from "../api/session-api";
import { useSessionStore } from "./session-store";

export function useSessionBootstrap() {
  useEffect(() => {
    connectSessionToApi();

    const { status, setStatus } = useSessionStore.getState();
    if (status !== "idle") return;

    setStatus("loading");
    void refreshSession();
  }, []);
}

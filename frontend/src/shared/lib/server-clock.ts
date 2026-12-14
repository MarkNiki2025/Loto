"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";

type ServerClockState = {
  offsetMs: number;
  setOffset: (offsetMs: number) => void;
};

export const useServerClock = create<ServerClockState>()((set) => ({
  offsetMs: 0,
  setOffset: (offsetMs) => set({ offsetMs }),
}));

const TICK_MS = 1000;
const listeners = new Set<() => void>();
let snapshot = 0;
let timer: ReturnType<typeof setInterval> | null = null;

function tick() {
  snapshot = Date.now();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    snapshot = Date.now();
    timer = setInterval(tick, TICK_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => 0;

export function useServerNow(): number | null {
  const local = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const offsetMs = useServerClock((state) => state.offsetMs);
  return local === 0 ? null : local + offsetMs;
}

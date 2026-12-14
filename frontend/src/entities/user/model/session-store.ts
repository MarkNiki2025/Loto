"use client";

import { create } from "zustand";
import type { SessionState } from "../types/type";

export const useSessionStore = create<SessionState>()((set) => ({
  status: "idle",
  accessToken: null,
  user: null,
  setSession: ({ accessToken, user }) =>
    set({ accessToken, user, status: "authenticated" }),
  setUser: (user) => set({ user }),
  setStatus: (status) => set({ status }),
  clear: () => set({ accessToken: null, user: null, status: "guest" }),
}));

export const useSessionStatus = () => useSessionStore((state) => state.status);

export const useCurrentUser = () => useSessionStore((state) => state.user);

"use client";

import { create } from "zustand";
import type { AuthResponse, SessionStatus, User } from "./types";

type SessionState = {
  status: SessionStatus;
  accessToken: string | null;
  user: User | null;
  setSession: (response: AuthResponse) => void;
  setUser: (user: User) => void;
  setStatus: (status: SessionStatus) => void;
  clear: () => void;
};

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

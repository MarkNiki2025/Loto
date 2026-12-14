"use client";

import { create } from "zustand";
import type { ConnectionState } from "./types/type";

export const useConnectionStore = create<ConnectionState>()((set) => ({
  status: "idle",
  setStatus: (status) => set({ status }),
}));

export const useConnectionStatus = () => useConnectionStore((state) => state.status);

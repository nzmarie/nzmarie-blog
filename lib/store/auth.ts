"use client";

import { create } from "zustand";
import type { SessionUser } from "../auth/session";

interface AuthStore {
  user: SessionUser | null;
  ready: boolean;
  setUser: (user: SessionUser | null) => void;
  setReady: (ready: boolean) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()((set) => ({
  user: null,
  ready: false,
  setUser: (user) => set({ user }),
  setReady: (ready) => set({ ready }),
  logout: async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      set({ user: null, ready: true });
    }
  },
}));

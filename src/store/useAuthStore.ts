import { create } from "zustand";
import { db } from "../lib/db";
import type { WeekoUser } from "../types";

interface AuthState {
  user: WeekoUser | null;
  ready: boolean;
  init: () => void;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  resetPassword: (email: string, newPassword: string) => Promise<void>;
  updateProfile: (patch: { name?: string; email?: string }) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  ready: false,

  init: () => {
    set({ user: db.getCurrentUser(), ready: true });
  },

  signUp: async (name, email, password) => {
    const user = await db.signUp(name, email, password);
    set({ user });
  },

  signIn: async (email, password) => {
    const user = await db.signIn(email, password);
    set({ user });
  },

  signOut: () => {
    db.signOut();
    set({ user: null });
  },

  resetPassword: async (email, newPassword) => {
    await db.resetPassword(email, newPassword);
  },

  updateProfile: async (patch) => {
    const current = get().user;
    if (!current) return;
    const updated = await db.updateProfile(current.id, patch);
    set({ user: updated });
  },

  changePassword: async (newPassword) => {
    const current = get().user;
    if (!current) return;
    await db.changePassword(current.id, newPassword);
  },
}));

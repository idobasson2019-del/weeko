import { create } from "zustand";
import type { ThemeMode, ViewMode } from "../types";

interface UIState {
  view: ViewMode;
  selectedDate: Date;
  sidebarOpen: boolean;
  theme: ThemeMode;
  online: boolean;
  setView: (v: ViewMode) => void;
  setSelectedDate: (d: Date) => void;
  goToday: () => void;
  toggleSidebar: () => void;
  setTheme: (t: ThemeMode) => void;
  setOnline: (v: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  view: "week",
  selectedDate: new Date(),
  sidebarOpen: true,
  theme: "system",
  online: typeof navigator !== "undefined" ? navigator.onLine : true,

  setView: (v) => set({ view: v }),
  setSelectedDate: (d) => set({ selectedDate: d }),
  goToday: () => set({ selectedDate: new Date() }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setTheme: (t) => set({ theme: t }),
  setOnline: (v) => set({ online: v }),
}));

export function applyThemeClass(theme: ThemeMode) {
  const root = document.documentElement;
  const resolved =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  root.classList.toggle("dark", resolved === "dark");
}

import { create } from "zustand";
import { db } from "../lib/db";
import type { NewEventInput, WeekoEvent } from "../types";

interface EventsState {
  events: WeekoEvent[];
  load: (userId: string) => void;
  add: (userId: string, input: NewEventInput) => WeekoEvent;
  update: (eventId: string, patch: Partial<NewEventInput>) => void;
  remove: (eventId: string) => void;
  duplicate: (eventId: string, overrides?: Partial<NewEventInput>) => void;
  clear: () => void;
}

export const useEventsStore = create<EventsState>((set, get) => ({
  events: [],

  load: (userId) => {
    set({ events: db.listEvents(userId) });
  },

  add: (userId, input) => {
    const event = db.createEvent(userId, input);
    set({ events: [...get().events, event] });
    return event;
  },

  update: (eventId, patch) => {
    const updated = db.updateEvent(eventId, patch);
    if (!updated) return;
    set({
      events: get().events.map((e) => (e.id === eventId ? updated : e)),
    });
  },

  remove: (eventId) => {
    db.deleteEvent(eventId);
    set({ events: get().events.filter((e) => e.id !== eventId) });
  },

  duplicate: (eventId, overrides) => {
    const copy = db.duplicateEvent(eventId, overrides);
    if (!copy) return;
    set({ events: [...get().events, copy] });
  },

  clear: () => set({ events: [] }),
}));

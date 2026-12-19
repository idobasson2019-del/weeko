import type { NewEventInput, Settings, WeekoEvent, WeekoUser } from "../types";
import { generateId } from "./id";

const DB_KEY = "weeko_db_v1";

interface DB {
  users: WeekoUser[];
  events: WeekoEvent[];
  currentUserId: string | null;
  settingsByUser: Record<string, Settings>;
}

const defaultSettings: Settings = { theme: "system", defaultView: "week" };

function emptyDB(): DB {
  return { users: [], events: [], currentUserId: null, settingsByUser: {} };
}

function load(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return emptyDB();
    const parsed = JSON.parse(raw);
    return { ...emptyDB(), ...parsed };
  } catch {
    return emptyDB();
  }
}

function save(db: DB) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const db = {
  getCurrentUser(): WeekoUser | null {
    const data = load();
    return data.users.find((u) => u.id === data.currentUserId) ?? null;
  },

  async signUp(name: string, email: string, password: string): Promise<WeekoUser> {
    const data = load();
    const normalizedEmail = email.trim().toLowerCase();
    if (data.users.some((u) => u.email === normalizedEmail)) {
      throw new Error("כתובת האימייל הזו כבר רשומה במערכת");
    }
    const user: WeekoUser = {
      id: generateId(),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    data.users.push(user);
    data.currentUserId = user.id;
    data.settingsByUser[user.id] = { ...defaultSettings };
    save(data);
    return user;
  },

  async signIn(email: string, password: string): Promise<WeekoUser> {
    const data = load();
    const normalizedEmail = email.trim().toLowerCase();
    const user = data.users.find((u) => u.email === normalizedEmail);
    if (!user) throw new Error("לא נמצא חשבון עם כתובת אימייל זו");
    const hash = await hashPassword(password);
    if (hash !== user.passwordHash) throw new Error("סיסמה שגויה");
    data.currentUserId = user.id;
    save(data);
    return user;
  },

  signOut() {
    const data = load();
    data.currentUserId = null;
    save(data);
  },

  async resetPassword(email: string, newPassword: string): Promise<void> {
    const data = load();
    const normalizedEmail = email.trim().toLowerCase();
    const user = data.users.find((u) => u.email === normalizedEmail);
    if (!user) throw new Error("לא נמצא חשבון עם כתובת אימייל זו");
    user.passwordHash = await hashPassword(newPassword);
    save(data);
  },

  async updateProfile(
    userId: string,
    patch: Partial<Pick<WeekoUser, "name" | "email">>,
  ): Promise<WeekoUser> {
    const data = load();
    const user = data.users.find((u) => u.id === userId);
    if (!user) throw new Error("משתמש לא נמצא");
    if (patch.email) {
      const normalizedEmail = patch.email.trim().toLowerCase();
      if (data.users.some((u) => u.email === normalizedEmail && u.id !== userId)) {
        throw new Error("כתובת האימייל הזו כבר בשימוש");
      }
      user.email = normalizedEmail;
    }
    if (patch.name) user.name = patch.name.trim();
    save(data);
    return user;
  },

  async changePassword(userId: string, newPassword: string): Promise<void> {
    const data = load();
    const user = data.users.find((u) => u.id === userId);
    if (!user) throw new Error("משתמש לא נמצא");
    user.passwordHash = await hashPassword(newPassword);
    save(data);
  },

  getSettings(userId: string): Settings {
    const data = load();
    return data.settingsByUser[userId] ?? { ...defaultSettings };
  },

  saveSettings(userId: string, settings: Settings) {
    const data = load();
    data.settingsByUser[userId] = settings;
    save(data);
  },

  listEvents(userId: string): WeekoEvent[] {
    const data = load();
    return data.events.filter((e) => e.userId === userId);
  },

  createEvent(userId: string, input: NewEventInput): WeekoEvent {
    const data = load();
    const now = new Date().toISOString();
    const event: WeekoEvent = {
      ...input,
      id: generateId(),
      userId,
      createdAt: now,
      updatedAt: now,
    };
    data.events.push(event);
    save(data);
    return event;
  },

  updateEvent(eventId: string, patch: Partial<NewEventInput>): WeekoEvent | null {
    const data = load();
    const event = data.events.find((e) => e.id === eventId);
    if (!event) return null;
    Object.assign(event, patch, { updatedAt: new Date().toISOString() });
    save(data);
    return event;
  },

  deleteEvent(eventId: string) {
    const data = load();
    data.events = data.events.filter((e) => e.id !== eventId);
    save(data);
  },

  duplicateEvent(eventId: string, overrides: Partial<NewEventInput> = {}): WeekoEvent | null {
    const data = load();
    const original = data.events.find((e) => e.id === eventId);
    if (!original) return null;
    const now = new Date().toISOString();
    const copy: WeekoEvent = {
      ...original,
      ...overrides,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    data.events.push(copy);
    save(data);
    return copy;
  },
};

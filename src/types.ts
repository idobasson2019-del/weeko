export type ViewMode = "day" | "week" | "month" | "year";
export type ThemeMode = "light" | "dark" | "system";

export interface WeekoEvent {
  id: string;
  userId: string;
  title: string;
  /** start date, format YYYY-MM-DD */
  date: string;
  /** start time, format HH:mm (24h) */
  startTime: string;
  /** end date, format YYYY-MM-DD (can differ from date when crossing midnight) */
  endDate: string;
  /** end time, format HH:mm (24h) */
  endTime: string;
  color: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type NewEventInput = Omit<
  WeekoEvent,
  "id" | "userId" | "createdAt" | "updatedAt"
>;

export interface WeekoUser {
  id: string;
  name: string;
  email: string;
  /** NOT a real security measure — local demo auth only. See README. */
  passwordHash: string;
  createdAt: string;
}

export interface Settings {
  theme: ThemeMode;
  defaultView: ViewMode;
}

import Logo from "./Logo";
import MiniMonth from "./MiniMonth";
import type { ViewMode, WeekoEvent, WeekoUser } from "../types";

interface Props {
  open: boolean;
  view: ViewMode;
  selectedDate: Date;
  events: WeekoEvent[];
  user: WeekoUser;
  page: "calendar" | "settings";
  onChangeView: (v: ViewMode) => void;
  onSelectDay: (d: Date) => void;
  onToday: () => void;
  onNewEvent: () => void;
  onOpenSettings: () => void;
  onOpenCalendar: () => void;
}

const VIEWS: { key: ViewMode; label: string; icon: string }[] = [
  { key: "day", label: "תצוגה יומית", icon: "📅" },
  { key: "week", label: "תצוגה שבועית", icon: "🗓️" },
  { key: "month", label: "תצוגה חודשית", icon: "📆" },
  { key: "year", label: "תצוגה שנתית", icon: "🗂️" },
];

export default function Sidebar({
  open,
  view,
  selectedDate,
  events,
  user,
  page,
  onChangeView,
  onSelectDay,
  onToday,
  onNewEvent,
  onOpenSettings,
  onOpenCalendar,
}: Props) {
  if (!open) return null;

  return (
    <aside
      className="flex h-full w-64 shrink-0 flex-col border-e p-4"
      style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
    >
      <Logo />

      <button
        onClick={onNewEvent}
        className="mt-5 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
        style={{ background: "var(--color-primary)" }}
      >
        <span className="text-lg leading-none">+</span> פעילות חדשה
      </button>

      <button
        onClick={onToday}
        className="mt-2 rounded-xl border py-2 text-sm font-medium hover:bg-black/[0.02] dark:hover:bg-white/5"
        style={{ borderColor: "var(--color-border)" }}
      >
        היום
      </button>

      <nav className="mt-5 flex flex-col gap-1">
        {VIEWS.map((v) => (
          <button
            key={v.key}
            onClick={() => {
              onChangeView(v.key);
              onOpenCalendar();
            }}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              page === "calendar" && view === v.key ? "text-white" : "hover:bg-black/[0.03] dark:hover:bg-white/5"
            }`}
            style={page === "calendar" && view === v.key ? { background: "var(--color-primary)" } : undefined}
          >
            <span>{v.icon}</span>
            {v.label}
          </button>
        ))}
      </nav>

      <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
        <MiniMonth
          year={selectedDate.getFullYear()}
          month={selectedDate.getMonth()}
          events={events}
          selectedDate={selectedDate}
          onSelectDay={(d) => {
            onSelectDay(d);
            onOpenCalendar();
          }}
          compact
        />
      </div>

      <div className="mt-auto flex flex-col gap-1 border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
        <button
          onClick={onOpenSettings}
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            page === "settings" ? "text-white" : "hover:bg-black/[0.03] dark:hover:bg-white/5"
          }`}
          style={page === "settings" ? { background: "var(--color-primary)" } : undefined}
        >
          ⚙️ הגדרות
        </button>
        <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ background: "var(--color-primary)" }}
          >
            {user.name.trim()[0]?.toUpperCase() ?? "?"}
          </div>
          <span className="truncate font-medium">{user.name}</span>
        </div>
      </div>
    </aside>
  );
}

import type { ViewMode } from "../types";

interface Props {
  view: ViewMode;
  page: "calendar" | "settings";
  onChangeView: (v: ViewMode) => void;
  onToday: () => void;
  onOpenSettings: () => void;
  onOpenCalendar: () => void;
  onNewEvent: () => void;
}

const ITEMS: { key: ViewMode; label: string; icon: string }[] = [
  { key: "day", label: "יום", icon: "📅" },
  { key: "week", label: "שבוע", icon: "🗓️" },
  { key: "month", label: "חודש", icon: "📆" },
  { key: "year", label: "שנה", icon: "🗂️" },
];

export default function MobileNav({ view, page, onChangeView, onToday, onOpenSettings, onOpenCalendar, onNewEvent }: Props) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5"
      style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
    >
      {ITEMS.map((item) => (
        <button
          key={item.key}
          onClick={() => {
            onChangeView(item.key);
            onOpenCalendar();
            if (item.key === "day") onToday();
          }}
          className="flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium"
          style={{ color: page === "calendar" && view === item.key ? "var(--color-primary)" : "var(--color-text-secondary)" }}
        >
          <span className="text-lg leading-none">{item.icon}</span>
          {item.label}
        </button>
      ))}

      <button
        onClick={onNewEvent}
        className="mx-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white shadow-md"
        style={{ background: "var(--color-primary)" }}
        aria-label="פעילות חדשה"
      >
        +
      </button>

      <button
        onClick={onOpenSettings}
        className="flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium"
        style={{ color: page === "settings" ? "var(--color-primary)" : "var(--color-text-secondary)" }}
      >
        <span className="text-lg leading-none">⚙️</span>
        הגדרות
      </button>
    </div>
  );
}

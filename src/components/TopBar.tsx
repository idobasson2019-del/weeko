import { HEBREW_MONTHS, addDays, addMonths, addYears, getWeekRangeLabel, startOfWeek } from "../lib/date";
import type { ViewMode } from "../types";

interface Props {
  view: ViewMode;
  selectedDate: Date;
  online: boolean;
  onChangeDate: (d: Date) => void;
  onToday: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  isMobile: boolean;
}

function rangeLabel(view: ViewMode, d: Date): string {
  switch (view) {
    case "day":
      return `${d.getDate()} ב${HEBREW_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    case "week":
      return getWeekRangeLabel(startOfWeek(d));
    case "month":
      return `${HEBREW_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    case "year":
      return `${d.getFullYear()}`;
  }
}

export default function TopBar({
  view,
  selectedDate,
  online,
  onChangeDate,
  onToday,
  onToggleSidebar,
  sidebarOpen,
  isMobile,
}: Props) {
  function step(dir: 1 | -1) {
    if (view === "day") onChangeDate(addDays(selectedDate, dir));
    else if (view === "week") onChangeDate(addDays(selectedDate, dir * 7));
    else if (view === "month") onChangeDate(addMonths(selectedDate, dir));
    else onChangeDate(addYears(selectedDate, dir));
  }

  return (
    <header
      className="flex items-center justify-between gap-3 border-b px-4 py-3"
      style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
    >
      <div className="flex items-center gap-2">
        {!isMobile && (
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-lg hover:bg-black/[0.03] dark:hover:bg-white/5"
            title={sidebarOpen ? "הסתרת סרגל צד" : "פתיחת סרגל צד"}
          >
            ☰
          </button>
        )}
        <button
          onClick={() => step(-1)}
          className="rounded-lg p-2 hover:bg-black/[0.03] dark:hover:bg-white/5"
          aria-label="קודם"
        >
          ‹
        </button>
        <button
          onClick={() => step(1)}
          className="rounded-lg p-2 hover:bg-black/[0.03] dark:hover:bg-white/5"
          aria-label="הבא"
        >
          ›
        </button>
        <h1 className="mr-1 text-base font-bold sm:text-lg">{rangeLabel(view, selectedDate)}</h1>
      </div>

      <div className="flex items-center gap-3">
        <span
          className="hidden items-center gap-1.5 text-xs font-medium sm:flex"
          style={{ color: online ? "#16A34A" : "#F59E0B" }}
          title={online ? "מסונכרן" : "לא מקוון — נשמר מקומית"}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: online ? "#16A34A" : "#F59E0B" }} />
          {online ? "מסונכרן" : "לא מקוון"}
        </span>
        <button
          onClick={onToday}
          className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-black/[0.02] dark:hover:bg-white/5"
          style={{ borderColor: "var(--color-border)" }}
        >
          היום
        </button>
      </div>
    </header>
  );
}

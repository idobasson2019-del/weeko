import { HEBREW_DAYS_SHORT, HEBREW_MONTHS, isSameDay, monthMatrix, toKey } from "../lib/date";
import { eventsOnDay } from "../lib/layout";
import type { WeekoEvent } from "../types";

interface Props {
  year: number;
  month: number; // 0-11
  events: WeekoEvent[];
  selectedDate?: Date;
  onSelectDay: (date: Date) => void;
  onHeaderClick?: () => void;
  compact?: boolean;
}

export default function MiniMonth({ year, month, events, selectedDate, onSelectDay, onHeaderClick, compact }: Props) {
  const weeks = monthMatrix(year, month);

  return (
    <div>
      <button
        onClick={onHeaderClick}
        disabled={!onHeaderClick}
        className={`mb-1.5 w-full text-center font-semibold ${compact ? "text-xs" : "text-sm"} ${
          onHeaderClick ? "cursor-pointer hover:text-[var(--color-primary)]" : ""
        }`}
      >
        {HEBREW_MONTHS[month]} {compact ? "" : year}
      </button>
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {HEBREW_DAYS_SHORT.map((d) => (
          <div key={d} className="text-[9px]" style={{ color: "var(--color-text-secondary)" }}>
            {d[0]}
          </div>
        ))}
        {weeks.flatMap((week, wi) =>
          week.map((d, di) => {
            if (!d) return <div key={`${wi}-${di}`} />;
            const hasEvents = eventsOnDay(events, toKey(d)).length > 0;
            const isToday = isSameDay(d, new Date());
            const isSelected = selectedDate && isSameDay(d, selectedDate);
            return (
              <button
                key={`${wi}-${di}`}
                onClick={() => onSelectDay(d)}
                className="relative mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[11px] hover:bg-black/5 dark:hover:bg-white/10"
                style={{
                  background: isSelected ? "var(--color-primary)" : isToday ? "var(--color-border)" : undefined,
                  color: isSelected ? "#fff" : undefined,
                  fontWeight: isToday || isSelected ? 700 : 400,
                }}
              >
                {d.getDate()}
                {hasEvents && (
                  <span
                    className="absolute bottom-0.5 h-1 w-1 rounded-full"
                    style={{ background: isSelected ? "#fff" : "var(--color-primary)" }}
                  />
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}

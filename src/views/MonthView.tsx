import { useMemo } from "react";
import { HEBREW_DAYS_SHORT, isSameDay, monthMatrix, toKey } from "../lib/date";
import { eventsOnDay } from "../lib/layout";
import { readableTextColor } from "../lib/colors";
import type { WeekoEvent } from "../types";

interface Props {
  selectedDate: Date;
  events: WeekoEvent[];
  onSelectDay: (date: Date) => void;
  onAddOnDay: (date: Date) => void;
  onOpenEdit: (event: WeekoEvent) => void;
}

const MAX_VISIBLE = 3;

export default function MonthView({ selectedDate, events, onSelectDay, onAddOnDay, onOpenEdit }: Props) {
  const weeks = useMemo(
    () => monthMatrix(selectedDate.getFullYear(), selectedDate.getMonth()),
    [selectedDate],
  );

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-7 border-b" style={{ borderColor: "var(--color-border)" }}>
        {HEBREW_DAYS_SHORT.map((d) => (
          <div key={d} className="py-2 text-center text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>
            {d}
          </div>
        ))}
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid flex-1 grid-cols-7">
            {week.map((d, di) => {
              if (!d) {
                return <div key={di} className="border-b border-s" style={{ borderColor: "var(--color-border)" }} />;
              }
              const dayEvents = eventsOnDay(events, toKey(d)).sort((a, b) =>
                a.startTime.localeCompare(b.startTime),
              );
              const isToday = isSameDay(d, new Date());
              return (
                <div
                  key={di}
                  className="group relative flex min-h-[90px] cursor-pointer flex-col border-b border-s p-1 transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                  style={{ borderColor: "var(--color-border)" }}
                  onClick={() => onSelectDay(d)}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isToday ? "text-white" : ""
                      }`}
                      style={isToday ? { background: "var(--color-primary)" } : undefined}
                    >
                      {d.getDate()}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddOnDay(d);
                      }}
                      className="hidden h-5 w-5 items-center justify-center rounded-full text-xs opacity-60 hover:opacity-100 group-hover:flex"
                      style={{ background: "var(--color-border)" }}
                      title="הוספת פעילות"
                    >
                      +
                    </button>
                  </div>
                  <div className="mt-1 flex flex-1 flex-col gap-0.5 overflow-hidden">
                    {dayEvents.slice(0, MAX_VISIBLE).map((ev) => (
                      <div
                        key={ev.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenEdit(ev);
                        }}
                        className="truncate rounded px-1 text-[10px] font-medium leading-4"
                        style={{ background: ev.color, color: readableTextColor(ev.color) }}
                      >
                        <span dir="ltr">{ev.startTime}</span> {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > MAX_VISIBLE && (
                      <div className="px-1 text-[10px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                        +{dayEvents.length - MAX_VISIBLE} נוספות
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

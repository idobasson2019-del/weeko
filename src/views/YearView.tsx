import MiniMonth from "../components/MiniMonth";
import type { WeekoEvent } from "../types";

interface Props {
  year: number;
  events: WeekoEvent[];
  onSelectMonth: (month: number) => void;
  onSelectDay: (date: Date) => void;
}

export default function YearView({ year, events, onSelectMonth, onSelectDay }: Props) {
  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 12 }, (_, month) => (
          <div
            key={month}
            className="rounded-xl border p-3 shadow-sm"
            style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
          >
            <MiniMonth
              year={year}
              month={month}
              events={events}
              onSelectDay={onSelectDay}
              onHeaderClick={() => onSelectMonth(month)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

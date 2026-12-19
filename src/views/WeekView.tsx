import { useMemo } from "react";
import TimeGrid from "../components/TimeGrid";
import { addDays, startOfWeek } from "../lib/date";
import type { WeekoEvent } from "../types";

interface Props {
  selectedDate: Date;
  events: WeekoEvent[];
  onOpenNew: (date: Date, startMin: number) => void;
  onOpenEdit: (event: WeekoEvent) => void;
}

export default function WeekView({ selectedDate, events, onOpenNew, onOpenEdit }: Props) {
  const days = useMemo(() => {
    const start = startOfWeek(selectedDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [selectedDate]);

  return <TimeGrid days={days} events={events} onOpenNew={onOpenNew} onOpenEdit={onOpenEdit} />;
}

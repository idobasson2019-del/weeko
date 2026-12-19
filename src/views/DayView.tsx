import { useMemo } from "react";
import TimeGrid from "../components/TimeGrid";
import type { WeekoEvent } from "../types";

interface Props {
  selectedDate: Date;
  events: WeekoEvent[];
  onOpenNew: (date: Date, startMin: number) => void;
  onOpenEdit: (event: WeekoEvent) => void;
}

export default function DayView({ selectedDate, events, onOpenNew, onOpenEdit }: Props) {
  const days = useMemo(() => [selectedDate], [selectedDate]);
  return <TimeGrid days={days} events={events} onOpenNew={onOpenNew} onOpenEdit={onOpenEdit} />;
}

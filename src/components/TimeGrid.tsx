import { useEffect, useMemo, useRef, useState } from "react";
import type { WeekoEvent } from "../types";
import { HEBREW_DAYS_SHORT, isSameDay, nowInIsrael, toKey, fromKey } from "../lib/date";
import { computeDayLayout, type DaySegment } from "../lib/layout";
import EventBlock from "./EventBlock";
import { useEventsStore } from "../store/useEventsStore";

const HOUR_HEIGHT = 60;
const TOTAL_HEIGHT = HOUR_HEIGHT * 24;
const SNAP_MIN = 15;
const LONG_PRESS_MS = 180;
const MOVE_THRESHOLD = 6;

interface Props {
  days: Date[];
  events: WeekoEvent[];
  onOpenNew: (date: Date, startMin: number) => void;
  onOpenEdit: (event: WeekoEvent) => void;
}

type DragState =
  | {
      mode: "move";
      event: WeekoEvent;
      startClientX: number;
      startClientY: number;
      origDayIndex: number;
      origStartMin: number;
      origEndMin: number;
      deltaMin: number;
      deltaDay: number;
      moved: boolean;
    }
  | {
      mode: "resize";
      event: WeekoEvent;
      startClientY: number;
      origStartMin: number;
      origEndMin: number;
      deltaMin: number;
    }
  | null;

function snap(min: number): number {
  return Math.round(min / SNAP_MIN) * SNAP_MIN;
}

function minutesToHM(min: number) {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export default function TimeGrid({ days, events, onOpenNew, onOpenEdit }: Props) {
  const { update } = useEventsStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState>(null);
  const suppressClickRef = useRef(false);
  const touchTimerRef = useRef<number | null>(null);
  const pendingRef = useRef<{ event: WeekoEvent; dayIndex: number; startMin: number; endMin: number; x: number; y: number } | null>(null);

  const dayKeys = useMemo(() => days.map(toKey), [days]);
  const todayKey = toKey(new Date());

  const layoutsByDay = useMemo(
    () => dayKeys.map((key) => computeDayLayout(events, key)),
    [events, dayKeys],
  );

  useEffect(() => {
    if (scrollRef.current) {
      const now = nowInIsrael();
      const min = now.getHours() * 60 + now.getMinutes();
      scrollRef.current.scrollTop = Math.max(0, (min - 120) * (HOUR_HEIGHT / 60));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clientYToMinutes(clientY: number): number {
    const rect = columnsRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const y = clientY - rect.top;
    return Math.max(0, Math.min(1439, (y / HOUR_HEIGHT) * 60));
  }

  function clientXToDayIndex(clientX: number): number {
    const rect = columnsRef.current?.getBoundingClientRect();
    if (!rect || days.length === 1) return 0;
    const colWidth = rect.width / days.length;
    const idx = Math.floor((clientX - rect.left) / colWidth);
    return Math.max(0, Math.min(days.length - 1, idx));
  }

  function beginMoveDrag(event: WeekoEvent, dayIndex: number, startMin: number, endMin: number, clientX: number, clientY: number) {
    setDrag({
      mode: "move",
      event,
      startClientX: clientX,
      startClientY: clientY,
      origDayIndex: dayIndex,
      origStartMin: startMin,
      origEndMin: endMin,
      deltaMin: 0,
      deltaDay: 0,
      moved: false,
    });
  }

  function handlePointerDownMove(e: React.PointerEvent, event: WeekoEvent, seg: DaySegment, dayIndex: number) {
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (e.pointerType === "touch") {
      pendingRef.current = { event, dayIndex, startMin: seg.startMin, endMin: seg.endMin, x: clientX, y: clientY };
      touchTimerRef.current = window.setTimeout(() => {
        if (pendingRef.current) {
          beginMoveDrag(event, dayIndex, seg.startMin, seg.endMin, clientX, clientY);
        }
      }, LONG_PRESS_MS);
    } else {
      beginMoveDrag(event, dayIndex, seg.startMin, seg.endMin, clientX, clientY);
    }
  }

  function handlePointerDownResize(e: React.PointerEvent, event: WeekoEvent, seg: DaySegment) {
    setDrag({
      mode: "resize",
      event,
      startClientY: e.clientY,
      origStartMin: seg.startMin,
      origEndMin: seg.endMin,
      deltaMin: 0,
    });
  }

  useEffect(() => {
    function onMove(e: PointerEvent) {
      if (pendingRef.current && !drag) {
        const dx = Math.abs(e.clientX - pendingRef.current.x);
        const dy = Math.abs(e.clientY - pendingRef.current.y);
        if (dx > MOVE_THRESHOLD || dy > MOVE_THRESHOLD) {
          if (touchTimerRef.current) window.clearTimeout(touchTimerRef.current);
          pendingRef.current = null;
        }
        return;
      }
      if (!drag) return;
      e.preventDefault();
      if (drag.mode === "move") {
        const rawDeltaMin = clientYToMinutes(e.clientY) - clientYToMinutes(drag.startClientY);
        const deltaMin = snap(rawDeltaMin);
        const newDayIndex = clientXToDayIndex(e.clientX);
        const deltaDay = newDayIndex - drag.origDayIndex;
        const moved =
          drag.moved || Math.abs(e.clientX - drag.startClientX) > MOVE_THRESHOLD || Math.abs(e.clientY - drag.startClientY) > MOVE_THRESHOLD;
        setDrag({ ...drag, deltaMin, deltaDay, moved });
      } else if (drag.mode === "resize") {
        const rawDeltaMin = clientYToMinutes(e.clientY) - clientYToMinutes(drag.startClientY);
        const deltaMin = snap(rawDeltaMin);
        setDrag({ ...drag, deltaMin });
      }
    }

    function onUp() {
      if (touchTimerRef.current) {
        window.clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
      pendingRef.current = null;

      if (drag?.mode === "move" && drag.moved) {
        suppressClickRef.current = true;
        const newStart = Math.max(0, drag.origStartMin + drag.deltaMin);
        const duration = drag.origEndMin - drag.origStartMin;
        const newDayIndex = Math.max(0, Math.min(days.length - 1, drag.origDayIndex + drag.deltaDay));
        const newDayKey = dayKeys[newDayIndex];
        const dayOffsetFromOriginal = Math.round(
          (fromKey(newDayKey).getTime() - fromKey(toKey(days[drag.origDayIndex])).getTime()) / 86400000,
        );
        const origEventStartDay = fromKey(drag.event.date);
        const newStartDate = new Date(origEventStartDay);
        newStartDate.setDate(newStartDate.getDate() + dayOffsetFromOriginal);
        const origEventEndDay = fromKey(drag.event.endDate);
        const newEndDate = new Date(origEventEndDay);
        newEndDate.setDate(newEndDate.getDate() + dayOffsetFromOriginal);

        update(drag.event.id, {
          date: toKey(newStartDate),
          endDate: toKey(newEndDate),
          startTime: minutesToHM(newStart),
          endTime: minutesToHM(newStart + duration),
        });
      } else if (drag?.mode === "resize" && drag.deltaMin !== 0) {
        suppressClickRef.current = true;
        const newEnd = Math.max(drag.origStartMin + SNAP_MIN, drag.origEndMin + drag.deltaMin);
        update(drag.event.id, { endTime: minutesToHM(newEnd) });
      }
      setDrag(null);
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [drag, dayKeys, days, update]);

  function handleColumnClick(e: React.MouseEvent, dayIndex: number) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const min = snap(clientYToMinutes(e.clientY));
    onOpenNew(days[dayIndex], min);
  }

  const now = nowInIsrael();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex border-b" style={{ borderColor: "var(--color-border)" }}>
        <div className="w-14 shrink-0" />
        {days.map((d, i) => (
          <div key={i} className="flex-1 border-s px-1 py-2 text-center" style={{ borderColor: "var(--color-border)" }}>
            <div className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
              {HEBREW_DAYS_SHORT[d.getDay()]}
            </div>
            <div
              className={`mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
                isSameDay(d, new Date()) ? "text-white" : ""
              }`}
              style={isSameDay(d, new Date()) ? { background: "var(--color-primary)" } : undefined}
            >
              {d.getDate()}
            </div>
          </div>
        ))}
      </div>

      <div ref={scrollRef} className="relative flex-1 overflow-y-auto">
        <div className="flex" style={{ height: TOTAL_HEIGHT }}>
          <div className="w-14 shrink-0">
            {Array.from({ length: 24 }, (_, h) => (
              <div key={h} style={{ height: HOUR_HEIGHT }} className="relative">
                <span
                  className="absolute -top-2 right-1 text-[10px]"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {h === 0 ? "" : `${String(h).padStart(2, "0")}:00`}
                </span>
              </div>
            ))}
          </div>

          <div ref={columnsRef} className="relative flex flex-1">
            {days.map((_d, dayIndex) => {
              const key = dayKeys[dayIndex];
              const segments = layoutsByDay[dayIndex];
              return (
                <div
                  key={key}
                  className="relative flex-1 border-s"
                  style={{ borderColor: "var(--color-border)" }}
                  onClick={(e) => handleColumnClick(e, dayIndex)}
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <div
                      key={h}
                      className="border-t"
                      style={{ height: HOUR_HEIGHT, borderColor: "var(--color-border)" }}
                    />
                  ))}

                  {key === todayKey && (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                      style={{ top: (nowMin / 60) * HOUR_HEIGHT }}
                    >
                      <div className="h-2 w-2 rounded-full" style={{ background: "#EF4444" }} />
                      <div className="h-px flex-1" style={{ background: "#EF4444" }} />
                    </div>
                  )}

                  {segments.map((seg) => {
                    const isDraggingThis = drag?.mode === "move" && drag.event.id === seg.event.id;
                    const isResizingThis = drag?.mode === "resize" && drag.event.id === seg.event.id;
                    let top = (seg.startMin / 60) * HOUR_HEIGHT;
                    let height = Math.max(((seg.endMin - seg.startMin) / 60) * HOUR_HEIGHT - 2, 16);
                    let widthPct = 100 / seg.colCount;
                    let leftPct = seg.col * widthPct;

                    if (isDraggingThis && drag.mode === "move") {
                      const shownInThisColumn = dayIndex === Math.max(0, Math.min(days.length - 1, drag.origDayIndex + drag.deltaDay));
                      if (!shownInThisColumn) return null;
                      top = ((seg.startMin + drag.deltaMin) / 60) * HOUR_HEIGHT;
                      widthPct = 100;
                      leftPct = 0;
                    }
                    if (isResizingThis && drag.mode === "resize") {
                      height = Math.max((((seg.endMin + drag.deltaMin) - seg.startMin) / 60) * HOUR_HEIGHT - 2, 16);
                    }

                    return (
                      <EventBlock
                        key={seg.event.id}
                        event={seg.event}
                        isStart={seg.isStart}
                        isEnd={seg.isEnd}
                        style={{
                          top,
                          height,
                          insetInlineStart: `calc(${leftPct}% + 2px)`,
                          width: `calc(${widthPct}% - 4px)`,
                        }}
                        ghost={isDraggingThis || isResizingThis}
                        onPointerDownMove={(e) => handlePointerDownMove(e, seg.event, seg, dayIndex)}
                        onPointerDownResize={(e) => handlePointerDownResize(e, seg.event, seg)}
                        onClick={(ev) => {
                          if (suppressClickRef.current) {
                            suppressClickRef.current = false;
                            return;
                          }
                          onOpenEdit(ev);
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

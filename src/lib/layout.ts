import { fromKey, timeToMinutes, toKey } from "./date";
import type { WeekoEvent } from "../types";

export function eventStartDateTime(e: WeekoEvent): Date {
  const d = fromKey(e.date);
  const mins = timeToMinutes(e.startTime);
  d.setHours(0, mins, 0, 0);
  return d;
}

export function eventEndDateTime(e: WeekoEvent): Date {
  const d = fromKey(e.endDate);
  const mins = timeToMinutes(e.endTime);
  d.setHours(0, mins, 0, 0);
  return d;
}

export function eventDurationMinutes(e: WeekoEvent): number {
  const ms = eventEndDateTime(e).getTime() - eventStartDateTime(e).getTime();
  return Math.max(0, Math.round(ms / 60000));
}

export interface DaySegment {
  event: WeekoEvent;
  startMin: number; // minutes from midnight, clipped to [0, 1440]
  endMin: number;
  isStart: boolean; // true if this segment contains the real start
  isEnd: boolean; // true if this segment contains the real end
  col: number;
  colCount: number;
}

/** Returns the portion of `event` that falls within the given day, or null if none. */
function segmentForDay(event: WeekoEvent, dayKey: string): DaySegment | null {
  const dayStart = fromKey(dayKey);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const evStart = eventStartDateTime(event);
  const evEnd = eventEndDateTime(event);
  if (evEnd <= dayStart || evStart >= dayEnd) return null;

  const clippedStart = evStart < dayStart ? dayStart : evStart;
  const clippedEnd = evEnd > dayEnd ? dayEnd : evEnd;

  const startMin = Math.round((clippedStart.getTime() - dayStart.getTime()) / 60000);
  const endMin = Math.round((clippedEnd.getTime() - dayStart.getTime()) / 60000);

  return {
    event,
    startMin,
    endMin: Math.max(endMin, startMin + 15),
    isStart: evStart.getTime() === clippedStart.getTime(),
    isEnd: evEnd.getTime() === clippedEnd.getTime(),
    col: 0,
    colCount: 1,
  };
}

/** Computes side-by-side column layout for overlapping events on a single day. */
export function computeDayLayout(events: WeekoEvent[], dayKey: string): DaySegment[] {
  const segments = events
    .map((e) => segmentForDay(e, dayKey))
    .filter((s): s is DaySegment => s !== null)
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);

  const clusters: DaySegment[][] = [];
  let current: DaySegment[] = [];
  let clusterEnd = -1;

  for (const seg of segments) {
    if (current.length === 0 || seg.startMin < clusterEnd) {
      current.push(seg);
      clusterEnd = Math.max(clusterEnd, seg.endMin);
    } else {
      clusters.push(current);
      current = [seg];
      clusterEnd = seg.endMin;
    }
  }
  if (current.length > 0) clusters.push(current);

  for (const cluster of clusters) {
    const columns: number[] = []; // tracks endMin of last event in each column
    for (const seg of cluster) {
      let placed = false;
      for (let c = 0; c < columns.length; c++) {
        if (seg.startMin >= columns[c]) {
          seg.col = c;
          columns[c] = seg.endMin;
          placed = true;
          break;
        }
      }
      if (!placed) {
        seg.col = columns.length;
        columns.push(seg.endMin);
      }
    }
    for (const seg of cluster) seg.colCount = columns.length;
  }

  return segments;
}

export function eventsOnDay(events: WeekoEvent[], dayKey: string): WeekoEvent[] {
  const dayStart = fromKey(dayKey);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);
  return events.filter((e) => {
    const s = eventStartDateTime(e);
    const en = eventEndDateTime(e);
    return en > dayStart && s < dayEnd;
  });
}

export function keysBetween(startKey: string, endKey: string): string[] {
  const keys: string[] = [];
  let cur = fromKey(startKey);
  const end = fromKey(endKey);
  while (cur <= end) {
    keys.push(toKey(cur));
    cur = new Date(cur);
    cur.setDate(cur.getDate() + 1);
  }
  return keys;
}

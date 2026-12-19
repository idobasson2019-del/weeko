import { useMemo, useState } from "react";
import type { WeekoEvent } from "../types";
import { useEventsStore } from "../store/useEventsStore";
import ColorPicker from "./ColorPicker";
import TimeField from "./TimeField";
import { toKey } from "../lib/date";
import { eventDurationMinutes } from "../lib/layout";

interface Props {
  userId: string;
  event?: WeekoEvent;
  initialDate?: Date;
  initialStartTime?: string;
  onClose: () => void;
}

function addHour(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const nh = (h + 1) % 24;
  return `${String(nh).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatDuration(mins: number): string {
  if (mins <= 0) return "0 דקות";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h} ${h === 1 ? "שעה" : "שעות"}`);
  if (m > 0) parts.push(`${m} דקות`);
  return parts.join(" ו-");
}

export default function EventModal({ userId, event, initialDate, initialStartTime, onClose }: Props) {
  const { add, update, remove, duplicate } = useEventsStore();
  const isEditing = Boolean(event);

  const defaultDateKey = initialDate ? toKey(initialDate) : toKey(new Date());
  const [title, setTitle] = useState(event?.title ?? "");
  const [date, setDate] = useState(event?.date ?? defaultDateKey);
  const [startTime, setStartTime] = useState(event?.startTime ?? initialStartTime ?? "09:00");
  const [endDate, setEndDate] = useState(event?.endDate ?? defaultDateKey);
  const [endTime, setEndTime] = useState(
    event?.endTime ?? (initialStartTime ? addHour(initialStartTime) : "10:00"),
  );
  const [crossesMidnight, setCrossesMidnight] = useState(event ? event.date !== event.endDate : false);
  const [color, setColor] = useState(event?.color ?? "#2563EB");
  const [notes, setNotes] = useState(event?.notes ?? "");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const effectiveEndDate = crossesMidnight ? endDate : date;

  const duration = useMemo(() => {
    try {
      return eventDurationMinutes({
        date,
        startTime,
        endDate: effectiveEndDate,
        endTime,
      } as WeekoEvent);
    } catch {
      return 0;
    }
  }, [date, startTime, effectiveEndDate, endTime]);

  function validate(): string | null {
    if (!title.trim()) return "יש להזין שם פעילות";
    if (!date) return "יש להזין תאריך";
    if (!startTime || !endTime) return "יש להזין שעת התחלה ושעת סיום";
    if (duration <= 0) return "שעת הסיום חייבת להיות מאוחרת משעת ההתחלה";
    return null;
  }

  function handleSave() {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    const payload = {
      title: title.trim(),
      date,
      startTime,
      endDate: effectiveEndDate,
      endTime,
      color,
      notes: notes.trim(),
    };
    if (isEditing && event) {
      update(event.id, payload);
    } else {
      add(userId, payload);
    }
    onClose();
  }

  function handleDelete() {
    if (!event) return;
    remove(event.id);
    onClose();
  }

  function handleDuplicate() {
    if (!event) return;
    duplicate(event.id);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md animate-pop-in overflow-hidden rounded-2xl shadow-2xl"
        style={{ background: "var(--color-card)" }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--color-border)" }}>
          <h2 className="text-lg font-bold">{isEditing ? "עריכת פעילות" : "פעילות חדשה"}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-xl leading-none opacity-60 hover:opacity-100">
            ×
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
              שם הפעילות *
            </label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="לדוגמה: עבודה"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2"
              style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
              תאריך *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (!crossesMidnight) setEndDate(e.target.value);
              }}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <TimeField label="שעת התחלה *" value={startTime} onChange={setStartTime} />
            <TimeField label="שעת סיום *" value={endTime} onChange={setEndTime} />
          </div>

          <label className="flex items-center gap-2 text-sm" style={{ color: "var(--color-text-secondary)" }}>
            <input
              type="checkbox"
              checked={crossesMidnight}
              onChange={(e) => {
                setCrossesMidnight(e.target.checked);
                if (!e.target.checked) setEndDate(date);
              }}
            />
            הפעילות נמשכת מעבר לחצות (מסתיימת ביום אחר)
          </label>

          {crossesMidnight && (
            <div className="animate-fade-in">
              <label className="mb-1 block text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
                תאריך סיום
              </label>
              <input
                type="date"
                value={endDate}
                min={date}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
              />
            </div>
          )}

          <div className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
            משך הפעילות: <span className="font-semibold" style={{ color: "var(--color-text)" }}>{formatDuration(duration)}</span>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
              צבע
            </label>
            <ColorPicker value={color} onChange={setColor} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
              הערות אישיות
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none"
              style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
            />
          </div>

          {error && <div className="text-sm font-medium text-red-500">{error}</div>}
        </div>

        <div className="flex items-center justify-between gap-2 border-t px-5 py-4" style={{ borderColor: "var(--color-border)" }}>
          <div className="flex gap-2">
            {isEditing && !confirmDelete && (
              <button
                onClick={() => setConfirmDelete(true)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10"
              >
                מחיקה
              </button>
            )}
            {isEditing && confirmDelete && (
              <div className="flex items-center gap-2 text-sm">
                <span>למחוק לצמיתות?</span>
                <button onClick={handleDelete} className="rounded-lg bg-red-500 px-2.5 py-1.5 font-medium text-white">
                  כן, מחק
                </button>
                <button onClick={() => setConfirmDelete(false)} className="rounded-lg px-2.5 py-1.5 font-medium opacity-70">
                  ביטול
                </button>
              </div>
            )}
            {isEditing && !confirmDelete && (
              <button onClick={handleDuplicate} className="rounded-lg px-3 py-2 text-sm font-medium opacity-80 hover:opacity-100">
                שכפול
              </button>
            )}
          </div>
          {!confirmDelete && (
            <div className="flex gap-2">
              <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-medium opacity-70 hover:opacity-100">
                ביטול
              </button>
              <button
                onClick={handleSave}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm"
                style={{ background: "var(--color-primary)" }}
              >
                שמירה
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

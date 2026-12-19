import { useState } from "react";
import { EVENT_COLORS, isValidHex, readableTextColor } from "../lib/colors";

interface Props {
  value: string;
  onChange: (hex: string) => void;
}

export default function ColorPicker({ value, onChange }: Props) {
  const [customOpen, setCustomOpen] = useState(false);
  const [customInput, setCustomInput] = useState(value);
  const isKnown = EVENT_COLORS.some((c) => c.hex.toLowerCase() === value.toLowerCase());

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {EVENT_COLORS.map((c) => (
          <button
            key={c.hex}
            type="button"
            title={c.name}
            onClick={() => {
              onChange(c.hex);
              setCustomOpen(false);
            }}
            className="h-8 w-8 rounded-full border-2 transition-transform hover:scale-110"
            style={{
              backgroundColor: c.hex,
              borderColor: value.toLowerCase() === c.hex.toLowerCase() ? "var(--color-text)" : "transparent",
            }}
            aria-label={c.name}
          />
        ))}
        <button
          type="button"
          onClick={() => setCustomOpen((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold"
          style={{
            background: !isKnown ? value : "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)",
            borderColor: customOpen || !isKnown ? "var(--color-text)" : "transparent",
            color: !isKnown ? readableTextColor(value) : "#fff",
          }}
          title="צבע מותאם אישית"
        >
          {!isKnown ? "✓" : "+"}
        </button>
      </div>

      {customOpen && (
        <div className="mt-3 flex items-center gap-2 animate-fade-in">
          <input
            type="color"
            value={isValidHex(customInput) ? customInput : "#2563EB"}
            onChange={(e) => {
              setCustomInput(e.target.value);
              onChange(e.target.value);
            }}
            className="h-9 w-9 cursor-pointer rounded border"
            style={{ borderColor: "var(--color-border)" }}
          />
          <input
            type="text"
            value={customInput}
            onChange={(e) => {
              const v = e.target.value;
              setCustomInput(v);
              if (isValidHex(v)) {
                onChange(v.startsWith("#") ? v : `#${v}`);
              }
            }}
            placeholder="#RRGGBB"
            dir="ltr"
            className="w-28 rounded-lg border px-2 py-1.5 text-sm"
            style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
          />
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 text-sm" style={{ color: "var(--color-text-secondary)" }}>
        <span>תצוגה מקדימה:</span>
        <span
          className="rounded-lg px-3 py-1 text-xs font-medium"
          style={{ backgroundColor: value, color: readableTextColor(value) }}
        >
          פעילות לדוגמה
        </span>
      </div>
    </div>
  );
}

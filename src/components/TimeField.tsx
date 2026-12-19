interface Props {
  value: string; // HH:mm
  onChange: (v: string) => void;
  label?: string;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

export default function TimeField({ value, onChange, label }: Props) {
  const [h, m] = value.split(":");

  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
          {label}
        </label>
      )}
      <div
        className="flex items-center gap-1 rounded-lg border px-2 py-1.5"
        style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
        dir="ltr"
      >
        <select
          value={h}
          onChange={(e) => onChange(`${e.target.value}:${m}`)}
          className="bg-transparent text-sm outline-none"
          aria-label="שעה"
        >
          {HOURS.map((hh) => (
            <option key={hh} value={hh}>
              {hh}
            </option>
          ))}
        </select>
        <span>:</span>
        <select
          value={m}
          onChange={(e) => onChange(`${h}:${e.target.value}`)}
          className="bg-transparent text-sm outline-none"
          aria-label="דקות"
        >
          {MINUTES.map((mm) => (
            <option key={mm} value={mm}>
              {mm}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

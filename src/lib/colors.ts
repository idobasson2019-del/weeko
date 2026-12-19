export const EVENT_COLORS: { name: string; hex: string }[] = [
  { name: "כחול", hex: "#2563EB" },
  { name: "תכלת", hex: "#0EA5E9" },
  { name: "טורקיז", hex: "#06B6D4" },
  { name: "ירוק", hex: "#16A34A" },
  { name: "ירוק בהיר", hex: "#84CC16" },
  { name: "צהוב", hex: "#EAB308" },
  { name: "כתום", hex: "#F97316" },
  { name: "אדום", hex: "#EF4444" },
  { name: "ורוד", hex: "#EC4899" },
  { name: "סגול", hex: "#8B5CF6" },
  { name: "חום", hex: "#92400E" },
  { name: "אפור", hex: "#6B7280" },
  { name: "שחור", hex: "#1F2937" },
];

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!m) return null;
  return {
    r: parseInt(m[1], 16),
    g: parseInt(m[2], 16),
    b: parseInt(m[3], 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function isValidHex(hex: string): boolean {
  return /^#?[a-f\d]{6}$/i.test(hex.trim());
}

/** returns '#000000' or '#FFFFFF' for best readable contrast on given bg color */
export function readableTextColor(bgHex: string): string {
  const rgb = hexToRgb(bgHex);
  if (!rgb) return "#000000";
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.6 ? "#111827" : "#FFFFFF";
}

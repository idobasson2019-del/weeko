export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <rect x="4" y="8" width="40" height="36" rx="10" fill="#2563EB" />
        <rect x="4" y="8" width="40" height="11" rx="10" fill="#1D4ED8" />
        <rect x="13" y="3" width="4" height="10" rx="2" fill="#1D4ED8" />
        <rect x="31" y="3" width="4" height="10" rx="2" fill="#1D4ED8" />
        <circle cx="16" cy="29" r="2.6" fill="white" />
        <circle cx="24" cy="29" r="2.6" fill="white" fillOpacity="0.85" />
        <circle cx="32" cy="29" r="2.6" fill="white" fillOpacity="0.6" />
        <circle cx="16" cy="37" r="2.6" fill="white" fillOpacity="0.6" />
        <circle cx="24" cy="37" r="2.6" fill="white" fillOpacity="0.85" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight">Weeko</span>
    </div>
  );
}

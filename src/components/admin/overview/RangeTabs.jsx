const RANGES = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

export function RangeTabs({ days, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1">
      {RANGES.map((range) => (
        <button
          key={range.days}
          type="button"
          onClick={() => onChange(range.days)}
          className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
            days === range.days ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
import { useState } from "react";
import { Minus, Plus } from "lucide-react";

export const PRICE_RANGES = [
  { id: "u15", label: "Under $15", min: 0, max: 15 },
  { id: "15-20", label: "$15 - $20", min: 15, max: 20 },
  { id: "20-35", label: "$20 - $35", min: 20, max: 35 },
  { id: "35+", label: "Over $35", min: 35, max: null },
];

const SWATCHES = {
  multi: "conic-gradient(#ef4444, #f59e0b, #22c55e, #3b82f6, #a855f7, #ef4444)",
  black: "#111111",
  white: "#ffffff",
  grey: "#9ca3af",
  gray: "#9ca3af",
  silver: "#c9cdd2",
  blue: "#2563eb",
  navy: "#1e3a8a",
  pink: "#f472b6",
  "rose red": "#e11d48",
  green: "#15803d",
  yellow: "#facc15",
  red: "#dc2626",
  brown: "#8b5e34",
  purple: "#a855f7",
  khaki: "#c8a165",
  orange: "#fb7c3c",
  beige: "#e8dcc8",
  cream: "#f5f0e1",
  gold: "#d4af37",
};

const GROUPS = [
  { key: "category", label: "Category", variant: "circle", open: true },
  { key: "size", label: "Size", open: true },
  { key: "color", label: "Color", variant: "swatch", open: true },
  { key: "material", label: "Material", open: true },
  { key: "details", label: "Details" },
  { key: "style", label: "Style" },
  { key: "type", label: "Type" },
  { key: "length", label: "Length" },
  { key: "sleeveLength", label: "Sleeve Length" },
  { key: "features", label: "Features" },
  { key: "strapType", label: "Strap Type" },
  { key: "neckline", label: "Neckline" },
  { key: "sleeveType", label: "Sleeve Type" },
];

function Mark({ active, variant, value }) {
  if (variant === "swatch") {
    return (
      <span
        className="h-4 w-4 shrink-0 rounded-full border border-border"
        style={{ background: SWATCHES[String(value).toLowerCase()] || "#e5e7eb" }}
      />
    );
  }
  if (variant === "circle") {
    return (
      <span
        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
          active ? "border-foreground" : "border-input"
        }`}
      >
        {active ? <span className="h-2 w-2 rounded-full bg-foreground" /> : null}
      </span>
    );
  }
  return (
    <span
      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center border ${
        active ? "border-foreground bg-foreground text-background" : "border-input"
      }`}
    >
      {active ? (
        <svg viewBox="0 0 10 10" className="h-2 w-2" aria-hidden>
          <path d="M1 5.2 3.6 8 9 1.8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      ) : null}
    </span>
  );
}

function FacetGroup({ label, items, active, onToggle, variant, open: initialOpen = false }) {
  const [open, setOpen] = useState(initialOpen);
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, 6);

  return (
    <div className="border-b border-border py-3">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between text-[13px] font-bold"
      >
        {label}
        {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      </button>

      {open ? (
        <ul className="mt-2 space-y-1">
          {shown.map((item) => {
            const isActive = active.includes(item.value);
            return (
              <li key={item.value}>
                <button
                  type="button"
                  onClick={() => onToggle(item.value)}
                  className="flex w-full items-center gap-2 py-0.5 text-left"
                >
                  <Mark active={isActive} variant={variant} value={item.value} />
                  <span className={`truncate ${isActive ? "font-semibold" : ""}`}>{item.value}</span>
                  <span className="ml-auto text-[10px] text-muted-foreground">{item.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {open && items.length > 6 ? (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="mt-1.5 text-[11px] font-bold hover:underline"
        >
          {expanded ? "- View Less" : "+ View More"}
        </button>
      ) : null}
    </div>
  );
}

function PriceGroup({ filters, onPrice, onRange }) {
  const [open, setOpen] = useState(true);
  const [min, setMin] = useState(filters.min || "");
  const [max, setMax] = useState(filters.max || "");

  const apply = () => {
    const nextMin = min === "" ? "" : String(Math.max(0, Number(min) || 0));
    const nextMax = max === "" ? "" : String(Math.max(0, Number(max) || 0));
    onRange(nextMin, nextMax);
  };

  return (
    <div className="border-b border-border py-3">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between text-[13px] font-bold"
      >
        Price Range (USD)
        {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      </button>

      {open ? (
        <div className="mt-2 space-y-1.5">
          {PRICE_RANGES.map((band) => {
            const active = filters.price === band.id;
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => onPrice(active ? null : band.id)}
                className={`flex w-full items-center gap-2 text-left ${active ? "font-semibold" : ""}`}
              >
                <Mark active={active} variant="circle" value={band.id} />
                {band.label}
              </button>
            );
          })}

          <div className="flex items-center gap-1 pt-1">
            <input
              value={min}
              onChange={(event) => setMin(event.target.value.replace(/[^\d.]/g, ""))}
              placeholder="Min"
              aria-label="Minimum price"
              className="h-8 w-full min-w-0 border border-input px-2 text-[11px] outline-none"
            />
            <span className="text-muted-foreground">-</span>
            <input
              value={max}
              onChange={(event) => setMax(event.target.value.replace(/[^\d.]/g, ""))}
              placeholder="Max"
              aria-label="Maximum price"
              className="h-8 w-full min-w-0 border border-input px-2 text-[11px] outline-none"
            />
            <button
              type="button"
              onClick={apply}
              className="h-8 shrink-0 bg-foreground px-3 text-[11px] font-bold text-background"
            >
              Ok
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function CollectionFilters({ facets, filters, onToggle, onPrice, onRange, onReset, activeCount = 0 }) {
  return (
    <div className="text-[12px]">
      <div className="flex items-baseline justify-between border-b border-border pb-2">
        <p className="text-[14px] font-bold">Filter</p>
        {activeCount > 0 ? (
          <button type="button" onClick={onReset} className="text-[11px] underline underline-offset-2">
            Clear ({activeCount})
          </button>
        ) : null}
      </div>

      {GROUPS.map((group) => {
        const items = facets[group.key] || [];
        if (!items.length) return null;
        return (
          <FacetGroup
            key={group.key}
            label={group.label}
            items={items}
            active={filters[group.key] || []}
            variant={group.variant}
            open={group.open}
            onToggle={(value) => onToggle(group.key, value)}
          />
        );
      })}

      <PriceGroup
        key={`${filters.price || ""}-${filters.min}-${filters.max}`}
        filters={filters}
        onPrice={onPrice}
        onRange={onRange}
      />
    </div>
  );
}
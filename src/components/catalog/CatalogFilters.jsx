import { cn } from "@/lib/utils";

function OptionRow({ label, count, active, onToggle }) {
  return (
    <li>
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-2 py-0.5 text-left">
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
        <span className={`truncate ${active ? "font-semibold" : ""}`}>{label}</span>
        <span className="ml-auto text-[10px] text-muted-foreground">{count}</span>
      </button>
    </li>
  );
}

function Group({ label, children, defaultOpen = false }) {
  return (
    <details open={defaultOpen} className="group border-b border-border py-2.5">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
        {label}
        <span className="text-[14px] font-normal text-muted-foreground group-open:hidden">+</span>
        <span className="hidden text-[14px] font-normal text-muted-foreground group-open:block">−</span>
      </summary>
      <div className="pt-2">{children}</div>
    </details>
  );
}

export function CatalogFilters({ facets, filters, onToggle, onPrice, onReset, search, onSearch }) {
  const hasFilters =
    filters.types.length + filters.sizes.length + filters.colors.length + filters.tags.length > 0 || filters.price;

  return (
    <div className="text-[12px]">
      <div className="flex items-baseline justify-between">
        <p className="text-[13px] font-bold">Refine by</p>
        {hasFilters ? (
          <button type="button" onClick={onReset} className="text-[10px] underline underline-offset-2">
            Clear
          </button>
        ) : null}
      </div>

      <div className="mt-2 flex items-center gap-1.5 border border-border px-2">
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-muted-foreground" aria-hidden>
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search within results"
          aria-label="Search within results"
          className="h-8 w-full bg-transparent outline-none"
        />
      </div>

      {facets.types.length ? (
        <Group label="Category" defaultOpen>
          <ul className="space-y-1.5">
            {facets.types.map((item) => (
              <OptionRow
                key={item.value}
                label={item.value}
                count={item.count}
                active={filters.types.includes(item.value)}
                onToggle={() => onToggle("types", item.value)}
              />
            ))}
          </ul>
        </Group>
      ) : null}

      {facets.sizes.length ? (
        <Group label="Size" defaultOpen>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((item) => {
              const active = filters.sizes.includes(item.value);
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onToggle("sizes", item.value)}
                  className={`min-w-[38px] border px-2 py-1 text-[11px] ${
                    active ? "border-foreground bg-foreground text-background" : "border-border"
                  }`}
                >
                  {item.value}
                </button>
              );
            })}
          </div>
        </Group>
      ) : null}

      {facets.colors.length ? (
        <Group label="Colors">
          <ul className="space-y-1.5">
            {facets.colors.map((item) => (
              <OptionRow
                key={item.value}
                label={item.value}
                count={item.count}
                active={filters.colors.includes(item.value)}
                onToggle={() => onToggle("colors", item.value)}
              />
            ))}
          </ul>
        </Group>
      ) : null}

      {facets.tags.length ? (
        <Group label="Tags">
          <ul className="space-y-1.5">
            {facets.tags.map((item) => (
              <OptionRow
                key={item.value}
                label={item.value}
                count={item.count}
                active={filters.tags.includes(item.value)}
                onToggle={() => onToggle("tags", item.value)}
              />
            ))}
          </ul>
        </Group>
      ) : null}

      <Group label="Price">
        <ul className="space-y-1.5">
          {facets.price.map((band) => (
            <li key={band.id}>
              <button
                type="button"
                onClick={() => onPrice(filters.price === band.id ? null : band.id)}
                className={`flex w-full items-center gap-2 text-left ${
                  filters.price === band.id ? "font-semibold" : ""
                }`}
              >
                <span
                  className={`flex h-3 w-3 items-center justify-center rounded-full border ${
                    filters.price === band.id ? "border-foreground bg-foreground" : "border-input"
                  }`}
                />
                {band.label}
              </button>
            </li>
          ))}
        </ul>
      </Group>
    </div>
  );
}
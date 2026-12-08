import { money } from "@/lib/format";

function Tile({ label, value, hint, tone = "default" }) {
  const toneClass =
    tone === "warn" ? "text-amber-500" : tone === "bad" ? "text-price" : tone === "good" ? "text-emerald-500" : "text-foreground";
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className={`mt-2 font-mono text-[20px] font-bold tracking-tight ${toneClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-[10px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function StatsGrid({ stats, shop }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Tile
        label="Sales in range"
        value={shop.revenue ? money(shop.revenue, shop.currency) : "—"}
        hint={shop.revenueOrders ? `From the latest ${shop.revenueOrders} orders` : "No orders in this range"}
      />
      <Tile label="Orders" value={shop.orders ?? "—"} hint={shop.customers != null ? `${shop.customers} customers` : undefined} />
      <Tile label="Shopify products" value={shop.products ?? "—"} hint="Published to the storefront" />
      <Tile
        label="Awaiting review"
        value={stats.awaitingReview}
        hint={`${stats.pending} queued for scraping`}
        tone={stats.awaitingReview ? "warn" : "default"}
      />
      <Tile label="Imported" value={stats.imported} hint={`${stats.successRate}% of scraped products`} tone="good" />
      <Tile label="Failed" value={stats.failed} hint="Retry from the job row" tone={stats.failed ? "bad" : "default"} />
      <Tile
        label="Import jobs"
        value={stats.jobsRunning + stats.jobsPaused + stats.jobsCompleted}
        hint={`${stats.jobsRunning} running · ${stats.jobsPaused} paused`}
      />
      <Tile label="Scraped products" value={stats.total} hint="All import records" />
    </div>
  );
}
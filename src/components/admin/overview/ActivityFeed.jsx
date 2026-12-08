import { Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Clock, Package, ShieldAlert, Truck } from "lucide-react";

const ICONS = {
  imported: CheckCircle2,
  failed: AlertTriangle,
  discovered: Package,
  ready: Clock,
  queued: Clock,
  job: Truck,
  security: ShieldAlert,
  skipped: Clock,
};

const TONE = {
  success: "text-emerald-500",
  error: "text-price",
  info: "text-sky-400",
  muted: "text-muted-foreground",
};

function when(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
}

export function ActivityFeed({ items }) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center text-[11px] text-muted-foreground">
        Activity appears here as imports run.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {items.map((item) => {
        const Icon = ICONS[item.kind] || Clock;
        const content = (
          <div className="flex items-start gap-3 px-4 py-2.5">
            <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${TONE[item.status] || TONE.muted}`} strokeWidth={2} />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold">{item.title}</p>
              <p className="truncate text-[11px] text-muted-foreground">{item.subject || item.detail}</p>
            </div>
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground">{when(item.at)}</span>
          </div>
        );
        return (
          <li key={item.id}>
            {item.productId ? (
              <Link
                to="/admin/import/product/$productId"
                params={{ productId: item.productId }}
                className="block transition-colors hover:bg-muted/40"
              >
                {content}
              </Link>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ul>
  );
}
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ShoppingBag, TrendingUp, Truck } from "lucide-react";
import { adminOverviewFn } from "@/lib/server-fns";
import { money } from "@/lib/format";

export const Route = createFileRoute("/_site/_authed/admin/")({
  loader: () => adminOverviewFn(),
  component: AdminOverview,
});

function Kpi({ label, value, Icon }) {
  return (
    <div className="border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        {Icon ? <Icon className="h-3.5 w-3.5 text-muted-foreground" /> : null}
      </div>
      <p className="mt-2 font-mono text-[22px] font-bold tracking-tight">{value}</p>
    </div>
  );
}

function AdminOverview() {
  const data = Route.useLoaderData();

  return (
    <div>
      <h1 className="text-[20px] font-black tracking-[-0.02em]">Overview</h1>
      <p className="text-[11px] text-muted-foreground">Live data from your Shopify store.</p>

      {data.error ? (
        <div className="mt-4 flex items-start gap-2 border border-border bg-card p-3 text-[11px] text-muted-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-price" />
          <p>{data.error}</p>
        </div>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Recent order value" value={money(data.revenue ?? 0, data.currency)} Icon={TrendingUp} />
        <Kpi label="Orders shown" value={data.orderCount} Icon={ShoppingBag} />
        <Kpi label="Awaiting fulfilment" value={data.pending} Icon={Truck} />
        <Kpi label="Storefront" value={data.configured ? "Live" : "Set up"} Icon={ShoppingBag} />
      </div>

      <section className="mt-5 border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.14em]">Latest orders</h2>
        </div>
        {data.orders.length === 0 ? (
          <p className="px-4 py-8 text-center text-[12px] text-muted-foreground">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {data.orders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold">{order.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{order.items || "—"}</p>
                </div>
                <span className="border border-border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                  {order.payment || "—"}
                </span>
                <span className="w-24 text-right font-mono text-[12px] font-semibold">{money(order.amount ?? 0, order.currency)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
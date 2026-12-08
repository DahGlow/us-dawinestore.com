import { createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { getShopInfoFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/_authed/account/orders")({
  loader: () => getShopInfoFn(),
  head: () => ({ meta: [{ title: "My orders — DawineStore" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const shop = Route.useLoaderData();
  const ordersUrl = shop?.domain ? `${shop.domain}/account` : null;

  return (
    <AccountShell title="My Orders">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <p className="text-[12px] font-semibold">Purchased in</p>
        <select aria-label="Order period" className="h-9 border border-input bg-card px-2 text-[12px] outline-none">
          <option>All Orders</option>
          <option>Last 30 days</option>
          <option>Last 6 months</option>
        </select>
      </div>

      <div className="mt-3 rounded-2xl border border-border bg-card px-4 py-8 text-center">
        <Package className="mx-auto h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
        <p className="mt-2 text-[13px] font-semibold">No orders to show here</p>
        <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted-foreground">
          Orders placed at checkout are confirmed, paid and tracked by Shopify. Open your Shopify customer account to see
          every order, its delivery status and tracking.
        </p>
        {ordersUrl ? (
          <a
            href={ordersUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex h-10 items-center border border-foreground px-5 text-[10px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background"
          >
            View Order
          </a>
        ) : null}
      </div>
    </AccountShell>
  );
}
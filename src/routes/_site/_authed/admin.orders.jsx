import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { adminOverviewFn } from "@/lib/server-fns";
import { money } from "@/lib/format";

export const Route = createFileRoute("/_site/_authed/admin/orders")({
  loader: () => adminOverviewFn(),
  component: AdminOrders,
});

function AdminOrders() {
  const data = Route.useLoaderData();

  return (
    <div>
      <h1 className="text-[20px] font-black tracking-[-0.02em]">Orders</h1>
      <p className="text-[11px] text-muted-foreground">Payments, fulfilment and refunds are handled in Shopify.</p>

      {data.error ? (
        <div className="mt-4 flex items-start gap-2 border border-border bg-card p-3 text-[11px] text-muted-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-price" />
          <p>{data.error}</p>
        </div>
      ) : null}

      <div className="mt-4 overflow-x-auto border border-border bg-card">
        <table className="w-full min-w-[620px] text-left">
          <thead>
            <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-4 py-2.5 font-bold">Order</th>
              <th className="px-4 py-2.5 font-bold">Items</th>
              <th className="px-4 py-2.5 font-bold">Payment</th>
              <th className="px-4 py-2.5 font-bold">Fulfilment</th>
              <th className="px-4 py-2.5 text-right font-bold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[12px] text-muted-foreground">
                  No orders yet.
                </td>
              </tr>
            ) : (
              data.orders.map((order) => (
                <tr key={order.id} className="text-[12px]">
                  <td className="px-4 py-3 font-semibold">{order.name}</td>
                  <td className="max-w-[280px] truncate px-4 py-3 text-muted-foreground">{order.items || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="border border-border px-1.5 py-0.5 text-[10px] font-bold uppercase">{order.payment || "—"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="border border-border px-1.5 py-0.5 text-[10px] font-bold uppercase">{order.fulfillment || "—"}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold">{money(order.amount ?? 0, order.currency)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
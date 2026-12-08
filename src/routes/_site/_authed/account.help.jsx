import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, MessageCircle, Package, RefreshCcw, Ruler, Truck } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { getShopInfoFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/_authed/account/help")({
  loader: () => getShopInfoFn(),
  head: () => ({ meta: [{ title: "Get help — DawineStore" }] }),
  component: HelpPage,
});

function HelpPage() {
  const shop = Route.useLoaderData();
  const supportUrl = shop?.domain ? `${shop.domain}/account` : null;

  const topics = [
    {
      Icon: Package,
      title: "Track my order",
      body: "Every order placed at checkout is confirmed by Shopify, which also handles tracking.",
      to: "/account/orders",
      label: "My orders",
    },
    {
      Icon: Truck,
      title: "Shipping",
      body: "US orders ship free over $75. Delivery windows are shown at checkout before you pay.",
      to: "/shop",
      label: "Keep shopping",
    },
    {
      Icon: RefreshCcw,
      title: "Returns & exchanges",
      body: "Returns are accepted within 30 days of delivery on unworn items with tags attached.",
      to: "/account/orders",
      label: "Find my order",
    },
    {
      Icon: Ruler,
      title: "Sizing",
      body: "Each product page lists the measurements for its available sizes so you can pick the right fit.",
      to: "/shop",
      label: "Browse products",
    },
  ];

  return (
    <AccountShell title="Get Help">
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {topics.map(({ Icon, title, body, to, label }) => (
          <li key={title} className="flex items-start gap-3 px-4 py-4">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.7} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">{title}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{body}</p>
              <Link to={to} className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold underline underline-offset-2">
                {label}
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-4 rounded-2xl border border-border bg-card p-4">
        <div className="flex items-start gap-3">
          <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.7} />
          <div>
            <p className="text-[13px] font-semibold">Still need a hand?</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Order questions — payments, delivery and returns — are handled in your Shopify customer account, where your
              order history lives.
            </p>
            {supportUrl ? (
              <a
                href={supportUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex h-10 items-center border border-foreground px-5 text-[10px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background"
              >
                Open my account
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </AccountShell>
  );
}
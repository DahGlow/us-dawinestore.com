import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft, Gift, ClipboardList, Tag, Volume2, Trash2 } from "lucide-react";

const TABS = [
  { id: "order", label: "Order", Icon: ClipboardList, dot: true },
  { id: "benefit", label: "Benefit", Icon: Gift, dot: true },
  { id: "promo", label: "Promo", Icon: Tag, dot: true },
  { id: "notice", label: "Notice", Icon: Volume2, dot: true },
];

const MESSAGES = [
  {
    id: "club",
    title: "DawineStore CLUB",
    body: "Join the club for extra member pricing and early access to new drops.",
    cta: "Join Now",
    to: "/account/gift-cards",
    tint: "bg-[#fdf0e6]",
  },
  {
    id: "saver",
    title: "DawineStore SAVER",
    body: "Free returns on every order and members-only coupon drops.",
    cta: "Join Now",
    to: "/shop",
    search: { sale: "1" },
    tint: "bg-[#f6e9fb]",
  },
];

export const Route = createFileRoute("/_site/messages")({
  head: () => ({ meta: [{ title: "Messages — DawineStore" }] }),
  component: MessagesPage,
});

function MessagesPage() {
  const router = useRouter();
  const [cleared, setCleared] = useState(false);
  const [active, setActive] = useState("order");

  return (
    <div className="min-h-screen bg-background pb-24 md:hidden">
      <div className="flex h-12 items-center justify-between px-3">
        <button type="button" onClick={() => router.history.back()} aria-label="Back">
          <ChevronLeft className="h-6 w-6" strokeWidth={1.8} />
        </button>
        <p className="text-[15px] font-bold">Message ({cleared ? 0 : 4})</p>
        <button type="button" onClick={() => setCleared(true)} aria-label="Clear messages">
          <Trash2 className="h-5 w-5" strokeWidth={1.8} />
        </button>
      </div>

      <div className="grid grid-cols-4 px-3 pb-3">
        {TABS.map(({ id, label, Icon, dot }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActive(id)}
            className="relative flex flex-col items-center gap-1.5 py-1"
          >
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-muted">
              <Icon className="h-5 w-5" strokeWidth={1.7} />
              {dot && !cleared ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-price" /> : null}
            </span>
            <span className={`text-[11px] ${active === id ? "font-bold" : "text-foreground/70"}`}>{label}</span>
          </button>
        ))}
      </div>

      <div className="border-t border-border">
        {active === "order" ? (
          <Link to="/account/orders" className="flex items-center gap-3 px-4 py-4">
            <span className="h-12 w-12 rounded-lg bg-muted" />
            <span className="flex-1">
              <span className="block text-[13px] font-bold">Order updates</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">
                Track shipping and delivery for your orders.
              </span>
            </span>
          </Link>
        ) : null}

        {active === "notice" ? (
          <Link to="/account/help" className="flex items-center gap-3 px-4 py-4">
            <span className="h-12 w-12 rounded-lg bg-muted" />
            <span className="flex-1">
              <span className="block text-[13px] font-bold">Store notices</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">
                Shipping and returns updates from DawineStore.
              </span>
            </span>
          </Link>
        ) : null}

        {active === "promo" ? (
          <Link to="/shop" search={{ sale: "1" }} className="flex items-center gap-3 px-4 py-4">
            <span className="h-12 w-12 rounded-lg bg-muted" />
            <span className="flex-1">
              <span className="block text-[13px] font-bold">Holiday sale is live</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">Up to 60% off selected styles.</span>
            </span>
          </Link>
        ) : null}

        {active === "benefit" ? (
          <div>
            {MESSAGES.map((message) => (
              <div key={message.id} className="flex items-start gap-3 border-b border-border px-4 py-3">
                <span className={`h-14 w-20 shrink-0 rounded-md ${message.tint}`} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[12px] font-bold">
                    <span className="h-1.5 w-1.5 rounded-full bg-price" />
                    {message.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{message.body}</p>
                </div>
                <Link
                  to={message.to}
                  search={message.search}
                  className="shrink-0 rounded-full bg-price px-3 py-1 text-[11px] font-bold text-white"
                >
                  {message.cta}
                </Link>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AccountShell } from "@/components/account/AccountShell";
import { Image } from "@/components/ui/image";
import { money } from "@/lib/format";

export const Route = createFileRoute("/_site/_authed/account/notify")({
  head: () => ({ meta: [{ title: "Notify me list — DawineStore" }] }),
  component: NotifyPage,
});

function NotifyPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const page = await base44.entities.NotifyRequest.filter({}, { sort: "-created_date", limit: 50 });
    setItems(page?.items ?? page ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (item) => {
    try {
      await base44.entities.NotifyRequest.delete(item.id);
      setItems((current) => current.filter((row) => row.id !== item.id));
      toast.success("Removed from your notify list.");
    } catch (err) {
      toast.error(err?.message || "Could not remove that item.");
    }
  };

  return (
    <AccountShell title="Notify Me List" subtitle="We'll email you when your items are back in stock!">
      {loading ? (
        <p className="text-[12px] text-muted-foreground">Loading your list…</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-4 py-8 text-center">
          <BellRing className="mx-auto h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
          <p className="mt-2 text-[12px] font-medium">Your notify list is empty</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Sold-out pieces you ask us to watch appear here.
          </p>
          <Link
            to="/shop"
            className="mt-4 inline-flex h-10 items-center border border-foreground px-5 text-[10px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background"
          >
            Shop new in
          </Link>
        </div>
      ) : (
        <>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em]">You're on the list</p>
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="rounded-2xl border border-border bg-card p-3">
                <div className="flex gap-3">
                  <span className="h-[86px] w-[68px] shrink-0 overflow-hidden bg-muted">
                    {item.product_image ? (
                      <Image
                        src={item.product_image}
                        alt={item.product_title}
                        fittingType="fill"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{item.product_title}</p>
                    {item.price ? (
                      <p className="price-tag mt-0.5 text-[12px] font-bold">{money(item.price, item.currency)}</p>
                    ) : null}
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Requested{" "}
                      {new Date(item.requested_at || item.created_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    {item.size || item.color ? (
                      <p className="text-[11px] text-muted-foreground">
                        {[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                  </div>
                  <span className="h-fit bg-muted px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-foreground/70">
                    {item.status === "notified" ? "Notified" : "Pending"}
                  </span>
                </div>
                <div className="mt-2 text-right">
                  <button type="button" onClick={() => remove(item)} className="text-[11px] underline underline-offset-2">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </AccountShell>
  );
}
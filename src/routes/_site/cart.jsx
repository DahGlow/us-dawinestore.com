import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCart } from "@/lib/cart-store";
import { money } from "@/lib/format";
import { MobileCartPage } from "@/components/cart/MobileCartPage";
import { listProductsFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/cart")({
  loader: () => listProductsFn({ data: { first: 6 } }),
  head: () => ({ meta: [{ title: "My bag — DawineStore" }] }),
  component: CartPage,
});

function CartPage() {
  const { products } = Route.useLoaderData();
  const { lines, count, subtotal, busy, updateQuantity, remove, checkout, loading } = useCart();

  const handleCheckout = () => {
    try {
      checkout();
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <>
      <MobileCartPage products={products} />
      <div className="mx-auto hidden max-w-[1200px] px-4 py-6 md:block">
      <h1 className="text-[22px] font-black tracking-[-0.02em]">My bag ({count})</h1>
      <p className="mt-1 text-[11px] text-muted-foreground">
        {subtotal && Number(subtotal.amount) >= 75
          ? "You earned free standard shipping."
          : "Free standard shipping on US orders over $75."}
      </p>

      {loading ? (
        <div className="flex h-60 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : lines.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <p className="text-[13px] text-muted-foreground">Your bag is empty.</p>
          <Link to="/shop" className="border border-foreground px-7 py-3 text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <ul className="divide-y divide-border border-t border-border">
            {lines.map((line) => (
              <li key={line.id} className="flex gap-4 py-4">
                <Link
                  to={line.handle ? "/product/$handle" : "/shop"}
                  params={line.handle ? { handle: line.handle } : undefined}
                  className="h-32 w-24 shrink-0 overflow-hidden bg-muted"
                >
                  {line.image ? <Image src={line.image} alt={line.title} fittingType="fill" className="h-full w-full object-cover" /> : null}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link to={line.handle ? "/product/$handle" : "/shop"} params={line.handle ? { handle: line.handle } : undefined}>
                    <p className="line-clamp-2 text-[13px] font-medium leading-snug">{line.title}</p>
                  </Link>
                  {line.options ? <p className="mt-1 text-[11px] text-muted-foreground">{line.options}</p> : null}
                  <p className="price-tag mt-1.5 text-[14px] font-bold">{money(line.price?.amount ?? 0, line.price?.currencyCode)}</p>

                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex h-8 items-center border border-border">
                      <button type="button" aria-label="Decrease quantity" disabled={busy} onClick={() => updateQuantity(line.id, line.quantity - 1)} className="px-2 disabled:opacity-40">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-7 text-center text-[12px] font-semibold">{line.quantity}</span>
                      <button type="button" aria-label="Increase quantity" disabled={busy} onClick={() => updateQuantity(line.id, line.quantity + 1)} className="px-2 disabled:opacity-40">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button type="button" onClick={() => remove(line.id)} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>

                <p className="price-tag shrink-0 text-[13px] font-bold">
                  {money(line.lineTotal?.amount ?? 0, line.lineTotal?.currencyCode)}
                </p>
              </li>
            ))}
          </ul>

          <aside className="lg:sticky lg:top-[150px] lg:self-start">
            <div className="border border-border p-4">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold uppercase tracking-[0.1em]">Subtotal</span>
                <span className="price-tag text-[16px] font-bold">{money(subtotal?.amount ?? 0, subtotal?.currencyCode)}</span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">Shipping and taxes are calculated at Shopify checkout.</p>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={busy || lines.length === 0}
                className="mt-4 flex h-12 w-full items-center justify-center bg-foreground text-[12px] font-bold uppercase tracking-[0.16em] text-background disabled:opacity-40"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Proceed to checkout"}
              </button>
              <Link to="/shop" className="mt-2 flex h-10 w-full items-center justify-center border border-border text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-muted">
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
      </div>
    </>
  );
}
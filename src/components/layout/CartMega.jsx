import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCart } from "@/lib/cart-store";
import { useStoreUi } from "@/lib/store-ui";
import { money } from "@/lib/format";
import { CartIcon } from "./icons";

// Desktop cart dropdown that opens on hover over the header bag icon.
export function CartMega() {
  const { lines, count, subtotal, loading, busy, checkout } = useCart();
  const { setCartOpen } = useStoreUi();

  const handleCheckout = () => {
    try {
      checkout();
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <div className="border border-border bg-card shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em]">My bag ({count})</span>
        <CartIcon className="h-4 w-4" strokeWidth={1.8} />
      </div>

      {loading ? (
        <div className="flex h-24 items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : lines.length === 0 ? (
        <div className="px-3 py-6 text-center">
          <p className="text-[12px] text-muted-foreground">Your bag is empty.</p>
          <Link
            to="/shop"
            onClick={() => setCartOpen(false)}
            className="mt-3 inline-flex border border-foreground px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] hover:bg-foreground hover:text-background"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          <ul className="max-h-[264px] divide-y divide-border overflow-y-auto px-3">
            {lines.slice(0, 3).map((line) => (
              <li key={line.id} className="flex gap-2.5 py-2.5">
                <span className="h-16 w-14 shrink-0 overflow-hidden border border-border bg-muted">
                  {line.image ? (
                    <Image
                      src={line.image}
                      alt={line.title}
                      fittingType="fill"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[11px] font-medium leading-snug">
                    {line.title}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-muted-foreground">
                    Qty {line.quantity}
                  </span>
                  <span className="price-tag mt-0.5 block text-[11px] font-bold">
                    {money(line.price?.amount ?? 0, line.price?.currencyCode)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {lines.length > 3 ? (
            <p className="px-3 pb-2 text-[10px] text-muted-foreground">
              +{lines.length - 3} more item{lines.length - 3 === 1 ? "" : "s"}
            </p>
          ) : null}

          <div className="border-t border-border px-3 py-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold uppercase tracking-[0.1em]">Subtotal</span>
              <span className="price-tag text-[13px] font-bold">
                {money(subtotal?.amount ?? 0, subtotal?.currencyCode)}
              </span>
            </div>
            <div className="mt-2 grid gap-1.5">
              <button
                type="button"
                onClick={handleCheckout}
                disabled={busy}
                className="flex h-9 items-center justify-center bg-foreground text-[10px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-40"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Checkout"}
              </button>
              <Link
                to="/cart"
                onClick={() => setCartOpen(false)}
                className="flex h-8 items-center justify-center border border-border text-[10px] font-bold uppercase tracking-[0.14em] hover:bg-muted"
              >
                View bag
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
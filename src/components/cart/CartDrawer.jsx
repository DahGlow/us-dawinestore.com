import { Link } from "@tanstack/react-router";
import { Loader2, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useStoreUi } from "@/lib/store-ui";
import { useCart } from "@/lib/cart-store";
import { money } from "@/lib/format";
import { Image } from "@/components/ui/image";

export function CartDrawer() {
  const { cartOpen, setCartOpen } = useStoreUi();
  const { lines, count, subtotal, busy, updateQuantity, remove, checkout, loading } = useCart();

  const handleCheckout = () => {
    try {
      checkout();
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[420px]">
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle className="text-left text-[13px] font-bold uppercase tracking-[0.14em]">
            My bag ({count})
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : lines.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag className="h-8 w-8 text-muted-foreground" strokeWidth={1.4} />
              <p className="text-[13px] text-muted-foreground">Your bag is empty.</p>
              <Link
                to="/shop"
                onClick={() => setCartOpen(false)}
                className="border border-foreground px-5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background"
              >
                Start shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {lines.map((line) => (
                <li key={line.id} className="flex gap-3 py-4">
                  <Link
                    to={line.handle ? "/product/$handle" : "/shop"}
                    params={line.handle ? { handle: line.handle } : undefined}
                    onClick={() => setCartOpen(false)}
                    className="h-24 w-20 shrink-0 overflow-hidden bg-muted"
                  >
                    {line.image ? (
                      <Image src={line.image} alt={line.title} fittingType="fill" className="h-full w-full object-cover" />
                    ) : null}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[12px] font-medium leading-snug">{line.title}</p>
                    {line.options ? <p className="mt-0.5 text-[11px] text-muted-foreground">{line.options}</p> : null}
                    <p className="price-tag mt-1 text-[12px] font-bold">
                      {money(line.price?.amount ?? 0, line.price?.currencyCode)}
                    </p>

                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex h-7 items-center border border-border">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={busy}
                          onClick={() => updateQuantity(line.id, line.quantity - 1)}
                          className="px-1.5 disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center text-[12px] font-semibold">{line.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={busy}
                          onClick={() => updateQuantity(line.id, line.quantity + 1)}
                          className="px-1.5 disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.id)}
                        className="text-[11px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <button type="button" onClick={() => remove(line.id)} aria-label="Remove item" className="self-start text-muted-foreground">
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-border px-4 py-4">
          <div className="mb-1 flex items-center justify-between text-[13px]">
            <span className="font-semibold uppercase tracking-[0.1em]">Subtotal</span>
            <span className="price-tag text-[15px] font-bold">
              {money(subtotal?.amount ?? 0, subtotal?.currencyCode)}
            </span>
          </div>
          <p className="mb-3 text-[11px] text-muted-foreground">Shipping and taxes calculated at Shopify checkout.</p>
          <button
            type="button"
            onClick={handleCheckout}
            disabled={lines.length === 0 || busy}
            className="flex h-11 w-full items-center justify-center bg-foreground text-[12px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Checkout"}
          </button>
          <Link
            to="/cart"
            onClick={() => setCartOpen(false)}
            className="mt-2 flex h-10 w-full items-center justify-center border border-border text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-muted"
          >
            View bag
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
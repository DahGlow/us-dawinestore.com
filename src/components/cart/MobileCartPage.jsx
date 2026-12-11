import { Link } from "@tanstack/react-router";
import { Loader2, MapPin, Minus, MoreHorizontal, Plus, Trash2, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCart } from "@/lib/cart-store";
import { money } from "@/lib/format";

// Full-page mobile bag (photos 6 and 7).
export function MobileCartPage({ products = [] }) {
  const { lines, count, subtotal, busy, updateQuantity, remove, checkout, loading } = useCart();

  const handleCheckout = () => {
    try {
      checkout();
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-40 md:hidden">
      <div className="sticky top-0 z-20 bg-background">
        <div className="flex h-11 items-center justify-between px-3">
          <Link to="/" aria-label="Close cart">
            <X className="h-5 w-5" strokeWidth={1.8} />
          </Link>
          <p className="text-[15px] font-bold">
            Cart <span className="font-normal text-muted-foreground">({count})</span>
          </p>
          <Link to="/shop" aria-label="Continue shopping">
            <MoreHorizontal className="h-5 w-5" strokeWidth={1.8} />
          </Link>
        </div>
        <div className="flex items-center justify-center gap-1 pb-2 text-[10px] text-muted-foreground">
          <MapPin className="h-3 w-3" />
          Free returns · Free shipping over $75
        </div>
      </div>

      {loading ? (
        <div className="flex h-52 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : lines.length === 0 ? (
        <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
          <p className="text-[13px] text-muted-foreground">Your bag is empty.</p>
          <Link to="/shop" className="bg-foreground px-7 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-background">
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          <p className="px-3 py-2 text-[12px] font-semibold">Free Shipping from this seller</p>
          <ul className="divide-y divide-border border-t border-border">
            {lines.map((line) => (
              <li key={line.id} className="flex gap-2.5 px-3 py-3">
                <Link
                  to={line.handle ? "/product/$handle" : "/shop"}
                  params={line.handle ? { handle: line.handle } : undefined}
                  className="h-[104px] w-[78px] shrink-0 overflow-hidden rounded-md bg-muted"
                >
                  {line.image ? (
                    <Image src={line.image} alt={line.title} fittingType="fill" className="h-full w-full object-cover" />
                  ) : null}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link to={line.handle ? "/product/$handle" : "/shop"} params={line.handle ? { handle: line.handle } : undefined}>
                    <p className="line-clamp-2 text-[12px] leading-snug">{line.title}</p>
                  </Link>
                  {line.options ? <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{line.options}</p> : null}
                  <p className="mt-1 inline-block bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                    QuickShip · 3-5 business days
                  </p>
                  <p className="mt-1.5 text-[14px] font-bold text-price">
                    {money(line.price?.amount ?? 0, line.price?.currencyCode)}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <button type="button" onClick={() => remove(line.id)} aria-label="Remove item">
                      <Trash2 className="h-4 w-4 text-muted-foreground" strokeWidth={1.7} />
                    </button>
                    <div className="flex h-7 items-center rounded border border-border">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={busy}
                        onClick={() => updateQuantity(line.id, line.quantity - 1)}
                        className="px-2 disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-6 text-center text-[11px] font-semibold">{line.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={busy}
                        onClick={() => updateQuantity(line.id, line.quantity + 1)}
                        className="px-2 disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <section className="mt-6">
            <p className="flex items-center justify-center gap-1.5 text-[12px] font-bold">
              <span className="text-muted-foreground">◆</span> You May Also Like <span className="text-muted-foreground">◆</span>
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 px-3">
              {products.slice(0, 4).map((product) => (
                <Link key={product.id} to="/product/$handle" params={{ handle: product.handle }} className="block min-w-0">
                  <span className="block overflow-hidden rounded-md bg-muted">
                    <Image
                      src={product.image}
                      alt={product.title}
                      fittingType="fill"
                      className="aspect-[3/4] w-full object-cover"
                    />
                  </span>
                  <span className="mt-1 block truncate text-[11px] font-bold text-price">
                    {money(product.price, product.currency)}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <div className="fixed inset-x-0 bottom-14 z-20 flex items-center justify-between gap-3 border-t border-border bg-background px-3 py-2">
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground">Subtotal</p>
              <p className="truncate text-[16px] font-bold">
                {money(subtotal?.amount ?? 0, subtotal?.currencyCode)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={busy}
              className="flex h-10 min-w-[150px] items-center justify-center bg-foreground text-[13px] font-bold text-background disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Checkout"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
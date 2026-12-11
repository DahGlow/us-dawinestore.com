import { Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft, Heart, ShoppingBag } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";
import { money } from "@/lib/format";

// Mobile wishlist: a two-up card grid with a one-tap move to bag.
export function MobileWishlist() {
  const { items, toggle } = useWishlist();
  const { add } = useCart();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background pb-24 md:hidden">
      <div className="sticky top-0 z-20 flex h-11 items-center gap-2 bg-background px-3">
        <button type="button" onClick={() => router.history.back()} aria-label="Back">
          <ChevronLeft className="h-6 w-6" strokeWidth={1.8} />
        </button>
        <p className="text-[15px] font-bold">
          Wishlist <span className="font-normal text-muted-foreground">({items.length})</span>
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
          <Heart className="h-8 w-8 text-muted-foreground" strokeWidth={1.4} />
          <p className="text-[13px] text-muted-foreground">Nothing saved yet. Tap the heart on any product.</p>
          <Link to="/shop" className="bg-foreground px-7 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-background">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-2 gap-y-4 px-2 pt-2">
          {items.map((product) => (
            <div key={product.handle} className="min-w-0">
              <div className="relative overflow-hidden rounded-md bg-muted">
                <Link to="/product/$handle" params={{ handle: product.handle }} className="block">
                  <Image
                    src={product.image}
                    alt={product.title}
                    fittingType="fill"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => toggle(product)}
                  aria-label="Remove from wishlist"
                  className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/85"
                >
                  <Heart className="h-4 w-4 fill-price text-price" />
                </button>
              </div>
              <Link to="/product/$handle" params={{ handle: product.handle }}>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug">{product.title}</p>
              </Link>
              <p className="mt-0.5 text-[12px] font-bold text-price">{money(product.price, product.currency)}</p>
              <button
                type="button"
                onClick={() => add(product.variantId)}
                className="mt-1.5 flex h-8 w-full items-center justify-center gap-1.5 border border-foreground text-[11px] font-bold"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Move to bag
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
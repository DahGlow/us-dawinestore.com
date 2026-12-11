import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";
import { MobileWishlist } from "@/components/wishlist/MobileWishlist";

export const Route = createFileRoute("/_site/wishlist")({
  head: () => ({ meta: [{ title: "My wishlist — DawineStore" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const { items, toggle, has } = useWishlist();
  const { add } = useCart();

  return (
    <>
      <MobileWishlist />
      <div className="mx-auto hidden max-w-[1440px] px-4 py-6 md:block">
      <h1 className="text-[22px] font-black tracking-[-0.02em]">My wishlist</h1>
      <p className="mt-1 text-[11px] text-muted-foreground">{items.length} saved {items.length === 1 ? "item" : "items"}</p>

      {items.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <Heart className="h-8 w-8 text-muted-foreground" strokeWidth={1.4} />
          <p className="text-[13px] text-muted-foreground">Nothing saved yet. Tap the heart on any product.</p>
          <Link to="/shop" className="border border-foreground px-7 py-3 text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-2.5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((product) => (
            <ProductCard
              key={product.handle}
              product={product}
              wishlisted={has(product.handle)}
              onWishlist={toggle}
              onAdd={(item) => add(item.variantId)}
            />
          ))}
        </div>
      )}
      </div>
    </>
  );
}
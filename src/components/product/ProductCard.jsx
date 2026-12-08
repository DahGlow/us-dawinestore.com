import { Link } from "@tanstack/react-router";
import { Heart, Plus } from "lucide-react";
import { Image } from "@/components/ui/image";
import { money, discountPercent } from "@/lib/format";

export function ProductCard({ product, onAdd, onWishlist, wishlisted = false }) {
  const off = discountPercent(product.price, product.compareAt);

  return (
    <article className="group relative">
      <Link to="/product/$handle" params={{ handle: product.handle }} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.title}
              fittingType="fill"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[11px] uppercase tracking-widest text-muted-foreground">
              No image
            </div>
          )}
          {off ? (
            <span className="absolute left-0 top-0 bg-price px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
              {off}% off
            </span>
          ) : null}
          {!product.available ? (
            <span className="absolute inset-x-0 bottom-0 bg-foreground/85 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-background">
              Sold out
            </span>
          ) : null}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => onWishlist?.(product)}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-card/90 shadow-sm transition-colors hover:bg-card"
      >
        <Heart className={`h-4 w-4 ${wishlisted ? "fill-price text-price" : "text-foreground"}`} strokeWidth={1.8} />
      </button>

      <div className="pt-2">
        <Link to="/product/$handle" params={{ handle: product.handle }}>
          <h3 className="line-clamp-2 text-[12px] font-medium leading-snug text-foreground/90">{product.title}</h3>
        </Link>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="price-tag text-[13px] font-bold">{money(product.price, product.currency)}</span>
          {off ? (
            <span className="text-[11px] text-muted-foreground line-through">{money(product.compareAt, product.currency)}</span>
          ) : null}
        </div>
      </div>

      {onAdd ? (
        <button
          type="button"
          onClick={() => onAdd(product)}
          aria-label={`Add ${product.title} to bag`}
          className="absolute bottom-[52px] right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-background transition-transform hover:scale-105"
        >
          <Plus className="h-4 w-4" strokeWidth={2.4} />
        </button>
      ) : null}
    </article>
  );
}
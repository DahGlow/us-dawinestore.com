import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";

export function ChatProductCard({ product }) {
  const price = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: product.currency || "USD",
  }).format(Number(product.price || 0));

  return (
    <Link
      to="/product/$handle"
      params={{ handle: product.handle }}
      className="group w-[108px] shrink-0 overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-[0_8px_24px_-16px_rgba(0,0,0,0.45)]"
    >
      <span className="block aspect-[3/4] overflow-hidden bg-muted">
        <Image
          src={product.image}
          alt={product.title}
          fittingType="fill"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="block px-2 pb-2 pt-1.5">
        <span className="line-clamp-2 block text-[11px] leading-snug text-foreground/80">{product.title}</span>
        <span className="price-tag mt-1 block text-[12px] font-bold">{price}</span>
      </span>
    </Link>
  );
}
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { DEAL_TITLES } from "@/lib/nav-config";
import { money, discountPercent } from "@/lib/format";

// Mobile deals card: four products across, price plus its promo label.
export function SuperDeals({ products = [] }) {
  const items = products.slice(0, 4);
  if (!items.length) return null;

  return (
    <section className="px-3 pt-3 md:hidden" aria-label="Super deals">
      <div className="rounded-xl border border-border bg-card p-2.5">
        <div className="flex items-center justify-between">
          <img src={DEAL_TITLES.deals} alt="Super Deals" className="h-5 w-auto object-contain" />
          <Link to="/super-deals" aria-label="All super deals" className="flex items-center text-muted-foreground">
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {items.map((product) => {
            const off = discountPercent(product.price, product.compareAt);
            return (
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
                <span className="block truncate text-[9px] text-muted-foreground">
                  {off ? `${off}% OFF` : "Flash Sale"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
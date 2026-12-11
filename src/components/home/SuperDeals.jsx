import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { DEAL_TITLES } from "@/lib/nav-config";
import { money } from "@/lib/format";

// Mobile-only deal row: the artwork title plus four products.
export function SuperDeals({ products = [] }) {
  const items = products.slice(0, 4);
  if (!items.length) return null;

  return (
    <section className="px-3 pt-5 md:hidden" aria-label="Super deals">
      <div className="flex items-center justify-between">
        <img src={DEAL_TITLES.deals} alt="Super Deals" className="h-6 w-auto object-contain" />
        <Link to="/super-deals" className="flex items-center text-[11px] text-muted-foreground">
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {items.map((product) => (
          <Link key={product.id} to="/product/$handle" params={{ handle: product.handle }} className="block">
            <span className="block overflow-hidden rounded-lg bg-muted">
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
  );
}
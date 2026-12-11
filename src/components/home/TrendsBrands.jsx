import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { money, discountPercent } from "@/lib/format";
import { DEAL_TITLES } from "@/lib/nav-config";

function MiniProduct({ product }) {
  const off = discountPercent(product.price, product.compareAt);
  return (
    <Link to="/product/$handle" params={{ handle: product.handle }} className="block min-w-0">
      <span className="block overflow-hidden rounded-md bg-muted">
        <Image src={product.image} alt={product.title} fittingType="fill" className="aspect-[3/4] w-full object-cover" />
      </span>
      <span className="mt-1 block truncate text-[11px] font-bold text-price">
        {money(product.price, product.currency)}
      </span>
      <span className="block truncate text-[9px] text-muted-foreground">
        {off ? `${off}% OFF` : product.type || "DawineStore"}
      </span>
    </Link>
  );
}

function Column({ title, to, search, products, badge }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-2">
      <Link to={to} search={search} className="flex items-center justify-between px-0.5">
        <img src={title} alt="" className="h-4 w-auto object-contain" />
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
      </Link>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        {products.slice(0, 2).map((product, index) => (
          <div key={product.id} className="relative min-w-0">
            {badge && index === 0 ? (
              <span className="absolute left-0 top-0 z-10 bg-black px-1 py-0.5 text-[8px] font-bold uppercase text-white">
                {badge}
              </span>
            ) : null}
            <MiniProduct product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Mobile trends + brand zone cards, two products each.
export function TrendsBrands({ products = [] }) {
  if (products.length < 12) return null;

  return (
    <section className="grid grid-cols-2 gap-2.5 px-3 pt-3 md:hidden" aria-label="Trends and brands">
      <Column
        title={DEAL_TITLES.trends}
        to="/shop"
        search={{ sort: "new" }}
        products={products.slice(8, 10)}
      />
      <Column title={DEAL_TITLES.brands} to="/brands" products={products.slice(10, 12)} badge="Brand" />
    </section>
  );
}
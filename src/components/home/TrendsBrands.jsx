import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { money, discountPercent } from "@/lib/format";
import { DEAL_TITLES } from "@/lib/nav-config";

function MiniProduct({ product }) {
  const off = discountPercent(product.price, product.compareAt);
  return (
    <Link to="/product/$handle" params={{ handle: product.handle }} className="block">
      <span className="block overflow-hidden rounded-md bg-muted">
        <Image src={product.image} alt={product.title} fittingType="fill" className="aspect-[3/4] w-full object-cover" />
      </span>
      <span className="mt-1 block truncate text-[12px] font-bold text-price">
        {money(product.price, product.currency)}
      </span>
      <span className="block truncate text-[10px] text-muted-foreground">
        {off ? `${off}% OFF` : product.type || "DawineStore"}
      </span>
    </Link>
  );
}

function Column({ title, to, search, products, badge }) {
  return (
    <div className="min-w-0">
      <Link to={to} search={search} className="flex items-center justify-between">
        <img src={title} alt="" className="h-5 w-auto object-contain" />
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
      </Link>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {products.map((product, index) => (
          <div key={product.id} className="relative">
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

// Mobile trends + brand zone pair under the deals row (photo 2).
export function TrendsBrands({ products = [] }) {
  const trends = products.slice(8, 10);
  const brands = products.slice(10, 12);
  const banners = products.slice(12, 14);

  if (products.length < 12) return null;

  return (
    <section className="px-3 pt-4 md:hidden" aria-label="Trends and brands">
      <div className="grid grid-cols-2 gap-3">
        <Column title={DEAL_TITLES.trends} to="/shop" search={{ sort: "new" }} products={trends} />
        <Column title={DEAL_TITLES.brands} to="/brands" products={brands} badge="Brand" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {banners.map((product) => (
          <Link key={product.id} to="/product/$handle" params={{ handle: product.handle }} className="block">
            <span className="block overflow-hidden rounded-md bg-muted">
              <Image
                src={product.image}
                alt={product.title}
                fittingType="fill"
                className="aspect-[3/4] w-full object-cover"
              />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
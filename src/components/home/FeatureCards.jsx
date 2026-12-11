import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { money, discountPercent } from "@/lib/format";
import { SUPER_DEALS_SEARCH } from "@/lib/catalog-config";
import { DEAL_TITLES } from "@/lib/nav-config";

const CARDS = [
  { key: "deals", title: "Super Deals", to: "/super-deals", search: SUPER_DEALS_SEARCH },
  { key: "trends", title: "Trends", to: "/shop", search: { sort: "new" } },
  { key: "brands", title: "Brand Zone", to: "/brands" },
];

function MiniCard({ product, dealLink }) {
  if (!product) return <span className="block aspect-[3/4] border border-border bg-muted" />;
  const off = discountPercent(product.price, product.compareAt);

  const body = (
    <>
      <span className="block aspect-[3/4] overflow-hidden rounded-xl border border-border bg-muted">
        <Image
          src={product.image}
          alt={product.title}
          fittingType="fill"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </span>
      <span className="price-tag mt-1.5 block text-[13px] font-bold">{money(product.price, product.currency)}</span>
      <span className="block truncate text-[11px] text-muted-foreground">
        {off ? `${off}% OFF` : product.type || "DawineStore"}
      </span>
    </>
  );

  if (dealLink) {
    return (
      <Link to="/super-deals" search={SUPER_DEALS_SEARCH} className="group block">
        {body}
      </Link>
    );
  }

  return (
    <Link to="/product/$handle" params={{ handle: product.handle }} className="group block">
      {body}
    </Link>
  );
}

export function FeatureCards({ products = [] }) {
  const slices = [products.slice(0, 2), products.slice(2, 4), products.slice(4, 6)];

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-4" aria-label="Featured collections">
      <div className="grid gap-3 md:grid-cols-3">
        {CARDS.map((card, index) => (
          <div key={card.key} className="overflow-hidden rounded-2xl border border-border bg-card p-3 transition-shadow duration-300 hover:shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)]">
            <Link to={card.to} search={card.search} className="group flex items-center justify-between">
              <img src={DEAL_TITLES[card.key]} alt={card.title} className="h-6 w-auto object-contain" />
              <ChevronRight className="h-4 w-4 text-foreground/70 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {slices[index].map((product) => (
                <MiniCard key={product.id} product={product} dealLink={card.key === "deals"} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
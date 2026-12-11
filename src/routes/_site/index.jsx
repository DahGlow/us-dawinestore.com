import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, Loader2 } from "lucide-react";
import { HeroBanner } from "@/components/home/HeroBanner";
import { MobileHeroBanner } from "@/components/home/MobileHeroBanner";
import { TrendsBrands } from "@/components/home/TrendsBrands";
import { CategoryStrip } from "@/components/home/CategoryStrip";
import { FeatureCards } from "@/components/home/FeatureCards";
import { ServiceBar } from "@/components/home/ServiceBar";
import { SuperDeals } from "@/components/home/SuperDeals";
import { ProductCard } from "@/components/product/ProductCard";
import { listProductsFn } from "@/lib/server-fns";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";

export const Route = createFileRoute("/_site/")({
  loader: () => listProductsFn({ data: { first: 40 } }),
  head: () => ({
    meta: [
      { title: "DawineStore — Graphic tees, hoodies & outerwear" },
      {
        name: "description",
        content:
          "Shop DawineStore streetwear: everyday-comfort graphic tees, rhinestone hoodies, varsity jackets and kids sets. Fast US shipping and easy returns.",
      },
    ],
  }),
  component: HomePage,
});

function SectionTitle({ children }) {
  return (
    <div className="flex items-center gap-4 py-6">
      <span className="h-px flex-1 bg-border" />
      <h2 className="text-[13px] font-bold uppercase tracking-[0.22em]">{children}</h2>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function HomePage() {
  const initial = Route.useLoaderData();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const loadProducts = useServerFn(listProductsFn);
  const [extra, setExtra] = useState([]);
  const [cursor, setCursor] = useState(initial.endCursor ?? null);
  const [hasNext, setHasNext] = useState(Boolean(initial.hasNext));
  const [loadingMore, setLoadingMore] = useState(false);
  const products = [...initial.products, ...extra];

  const onViewMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await loadProducts({ data: { first: 24, after: cursor } });
      setExtra((current) => [...current, ...page.products]);
      setCursor(page.endCursor ?? null);
      setHasNext(Boolean(page.hasNext));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div>
      <MobileHeroBanner />
      <div className="hidden md:block">
        <HeroBanner products={products} />
      </div>
      <ServiceBar />
      <CategoryStrip products={products} />
      <SuperDeals products={products} />
      <TrendsBrands products={products} />
      <div className="hidden md:block">
        <FeatureCards products={products} />
      </div>

      <section className="mx-auto max-w-[1440px] px-4 pt-3 md:pt-0">
        <div className="hidden md:block">
          <SectionTitle>For You</SectionTitle>
        </div>

        {products.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[13px] font-medium">Your storefront is ready for its first products.</p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Publish products in Shopify and they appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                wishlisted={has(product.handle)}
                onWishlist={toggle}
                onAdd={(item) => add(item.variantId)}
              />
            ))}
          </div>
        )}

        {hasNext ? (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onViewMore}
              disabled={loadingMore}
              className="flex items-center gap-2 rounded-xl border border-foreground px-8 py-3 text-[12px] font-bold uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background disabled:opacity-60"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading
                </>
              ) : (
                <>
                  View more <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
import { createFileRoute, Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { ProductCard } from "@/components/product/ProductCard";
import { BRAND_ZONES } from "@/lib/catalog-config";
import { listProductsFn } from "@/lib/server-fns";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";

const ALL_BRANDS_ART =
  "https://img.ltwebstatic.com/v4/p/ccc/2026/05/08/fe/1778241419b6c3169e72755bb335abcd3a1f2fb303.webp";

export const Route = createFileRoute("/_site/brands")({
  loader: () => listProductsFn({ data: { first: 40, sortKey: "BEST_SELLING", reverse: false } }),
  head: () => ({
    meta: [
      { title: "Brand Zone — DawineStore" },
      { name: "description", content: "Shop every DawineStore brand: Romwe, Emery Rose, Motf and more." },
    ],
  }),
  component: BrandsPage,
});

function BrandsPage() {
  const { products } = Route.useLoaderData();
  const { has, toggle } = useWishlist();
  const { add } = useCart();

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-5">
      <div className="flex flex-wrap items-center gap-3 border-b border-border pb-3">
        <Image src={ALL_BRANDS_ART} alt="All Brands" fittingType="fit" className="h-8 w-auto object-contain" />
        <h1 className="text-[18px] font-black tracking-[-0.02em]">All Brands</h1>
        <span className="border border-foreground px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]">
          Good Choice
        </span>
        <span className="border border-border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
          Featured Brand
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {BRAND_ZONES.map((brand) => (
          <Link
            key={brand.slug}
            to="/collections/$handle"
            params={{ handle: brand.slug }}
            className="group relative block h-[130px] overflow-hidden border border-border bg-muted"
          >
            <Image
              src={brand.image}
              alt={brand.name}
              fittingType="fill"
              className="h-full w-full object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-black/35" />
            <img
              src={brand.logo}
              alt={brand.name}
              className="absolute left-1/2 top-1/2 w-[52%] -translate-x-1/2 -translate-y-1/2 object-contain"
            />
            <span className="absolute bottom-2 left-2 bg-foreground px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-background">
              {brand.badge}
            </span>
          </Link>
        ))}
      </div>

      <h2 className="mt-6 text-[15px] font-bold">All products</h2>
      <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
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
    </div>
  );
}
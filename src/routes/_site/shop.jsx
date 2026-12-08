import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, SlidersHorizontal } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { ProductCard } from "@/components/product/ProductCard";
import { listProductsFn } from "@/lib/server-fns";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";
import { CATEGORY_STRIP } from "@/lib/nav-config";

const SORTS = [
  { id: "new", label: "Newest" },
  { id: "best", label: "Best sellers" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

function sortParams(sort) {
  if (sort === "new") return { sortKey: "CREATED_AT", reverse: true };
  if (sort === "best") return { sortKey: "BEST_SELLING", reverse: false };
  if (sort === "price-asc") return { sortKey: "PRICE", reverse: false };
  if (sort === "price-desc") return { sortKey: "PRICE", reverse: true };
  return { sortKey: null, reverse: false };
}

function buildQuery({ q, type }) {
  const parts = [];
  if (type) parts.push(`product_type:'${type}'`);
  if (q) parts.push(q);
  return parts.length ? parts.join(" ") : null;
}

export const Route = createFileRoute("/_site/shop")({
  validateSearch: (search) => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    type: typeof search.type === "string" && search.type ? search.type : undefined,
    sort: typeof search.sort === "string" && search.sort ? search.sort : undefined,
    sale: search.sale === "1" || search.sale === 1 ? "1" : undefined,
  }),
  loaderDeps: ({ search }) => ({ ...search }),
  loader: ({ deps }) =>
    listProductsFn({
      data: { first: 40, query: buildQuery(deps), ...sortParams(deps.sort) },
    }),
  head: () => ({
    meta: [
      { title: "Shop all — DawineStore" },
      { name: "description", content: "Browse every DawineStore style: graphic tees, hoodies, varsity jackets, kids sets and more." },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const initial = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const load = useServerFn(listProductsFn);
  const { has, toggle } = useWishlist();
  const { add } = useCart();

  const [extra, setExtra] = useState([]);
  const [cursor, setCursor] = useState(initial.endCursor);
  const [hasNext, setHasNext] = useState(initial.hasNext);
  const [loading, setLoading] = useState(false);

  const base = [...initial.products, ...extra];
  const products = search.sale === "1" ? base.filter((product) => product.compareAt) : base;

  const setFilter = (next) => {
    setExtra([]);
    navigate({ search: { ...search, ...next } });
  };

  const loadMore = async () => {
    setLoading(true);
    try {
      const page = await load({
        data: { first: 40, after: cursor, query: buildQuery(search), ...sortParams(search.sort) },
      });
      setExtra((current) => [...current, ...page.products]);
      setCursor(page.endCursor);
      setHasNext(page.hasNext);
    } finally {
      setLoading(false);
    }
  };

  const heading = search.sale === "1" ? "Sale" : search.type || (search.q ? `“${search.q}”` : "All products");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5">
      <nav className="mb-2 text-[11px] text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="px-1.5">/</span>
        <span className="text-foreground">{heading}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
        <h1 className="text-[22px] font-black tracking-[-0.02em]">{heading}</h1>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-muted-foreground">{products.length} items</span>
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={search.sort ?? ""}
              onChange={(event) => setFilter({ sort: event.target.value || undefined })}
              aria-label="Sort products"
              className="h-8 border border-border bg-card px-2 text-[11px] outline-none"
            >
              <option value="">Recommended</option>
              {SORTS.map((sort) => (
                <option key={sort.id} value={sort.id}>
                  {sort.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORY_STRIP.map((category) => {
          const active =
            (category.search.type && category.search.type === search.type) ||
            (category.search.sale && search.sale === "1") ||
            (!category.search.type && !category.search.sale && !search.type && search.sale !== "1" && category.label === "All");
          return (
            <button
              key={category.label}
              type="button"
              onClick={() => {
                setExtra([]);
                navigate({ search: category.search });
              }}
              className={`whitespace-nowrap border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                active ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {products.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-[13px] text-muted-foreground">No products match this filter yet.</p>
          <button type="button" onClick={() => navigate({ search: {} })} className="mt-3 border border-foreground px-5 py-2 text-[11px] font-bold uppercase tracking-[0.12em]">
            Show everything
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-x-2.5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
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

      {hasNext && search.sale !== "1" ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="flex items-center gap-2 border border-foreground px-8 py-3 text-[12px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Load more
          </button>
        </div>
      ) : null}
    </div>
  );
}
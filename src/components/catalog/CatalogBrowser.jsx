import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { CATALOG_SORTS, PRICE_BANDS, sortParams } from "@/lib/catalog-config";
import { listProductsFn } from "@/lib/server-fns";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";

const EMPTY_FILTERS = { types: [], sizes: [], colors: [], tags: [], price: null };

function toList(map) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).map(([value, count]) => ({ value, count }));
}

function collect(products) {
  const types = new Map();
  const sizes = new Map();
  const colors = new Map();
  const tags = new Map();
  const bump = (map, key) => {
    if (key) map.set(key, (map.get(key) || 0) + 1);
  };

  products.forEach((product) => {
    bump(types, product.type);
    (product.tags || []).slice(0, 5).forEach((tag) => bump(tags, tag));
    (product.options || []).forEach((option) => {
      const name = (option.name || "").toLowerCase();
      if (!name.includes("size") && !name.includes("colo")) return;
      const bucket = name.includes("size") ? sizes : colors;
      (option.values || []).forEach((value) => bump(bucket, value));
    });
  });

  return { types: toList(types), sizes: toList(sizes), colors: toList(colors), tags: toList(tags), price: PRICE_BANDS };
}

function matches(product, filters, search) {
  if (search && !product.title.toLowerCase().includes(search.toLowerCase())) return false;
  if (filters.types.length && !filters.types.includes(product.type)) return false;
  if (filters.tags.length && !filters.tags.some((tag) => (product.tags || []).includes(tag))) return false;
  if (filters.sizes.length) {
    const sizes = (product.options || [])
      .filter((option) => /size/i.test(option.name || ""))
      .flatMap((option) => option.values || []);
    if (!filters.sizes.some((size) => sizes.includes(size))) return false;
  }
  if (filters.colors.length) {
    const colors = (product.options || [])
      .filter((option) => /colo/i.test(option.name || ""))
      .flatMap((option) => option.values || []);
    if (!filters.colors.some((color) => colors.includes(color))) return false;
  }
  if (filters.price) {
    const band = PRICE_BANDS.find((item) => item.id === filters.price);
    const price = Number(product.price);
    if (band && (price < band.min || price >= band.max)) return false;
  }
  return true;
}

export function CatalogBrowser({ initial, query, sort, onSort }) {
  const [extra, setExtra] = useState([]);
  const [cursor, setCursor] = useState(initial.endCursor);
  const [hasNext, setHasNext] = useState(initial.hasNext);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState("");

  const load = useServerFn(listProductsFn);
  const { has, toggle } = useWishlist();
  const { add } = useCart();

  const loaded = useMemo(() => [...initial.products, ...extra], [initial.products, extra]);
  const facets = useMemo(() => collect(loaded), [loaded]);
  const visible = useMemo(
    () => loaded.filter((product) => matches(product, filters, search)),
    [loaded, filters, search],
  );

  const toggleFacet = (key, value) =>
    setFilters((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
    }));

  const loadMore = async () => {
    setLoading(true);
    try {
      const page = await load({ data: { first: 60, after: cursor, query, ...sortParams(sort) } });
      setExtra((current) => [...current, ...page.products]);
      setCursor(page.endCursor);
      setHasNext(page.hasNext);
    } finally {
      setLoading(false);
    }
  };

  const filterProps = {
    facets,
    filters,
    search,
    onSearch: setSearch,
    onPrice: (value) => setFilters((prev) => ({ ...prev, price: value })),
    onReset: () => {
      setFilters(EMPTY_FILTERS);
      setSearch("");
    },
    onToggle: (group, value) =>
      setFilters((prev) => ({
        ...prev,
        [group]: prev[group].includes(value)
          ? prev[group].filter((item) => item !== value)
          : [...prev[group], value],
      })),
  };

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
      <aside className="hidden w-[212px] shrink-0 lg:block">
        <p className="mb-1 text-[11px] text-muted-foreground">{loaded.length} products</p>
        <CatalogFilters {...filterProps} />
      </aside>

      <div className="min-w-0 flex-1">
        <details className="border border-border lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-[12px] font-semibold">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </summary>
          <div className="border-t border-border p-3">
            <CatalogFilters {...filterProps} />
          </div>
        </details>

        <div className="mt-3 flex items-center justify-between border-b border-border pb-2 lg:mt-0">
          <p className="text-[11px] text-muted-foreground">{visible.length} products</p>
          <select
            value={sort}
            onChange={(event) => onSort(event.target.value)}
            aria-label="Sort products"
            className="h-8 border border-border bg-card px-2 text-[11px] outline-none"
          >
            {CATALOG_SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {visible.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-[13px] text-muted-foreground">No products match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setFilters(EMPTY_FILTERS);
                setSearch("");
              }}
              className="mt-3 border border-foreground px-5 py-2 text-[11px] font-bold uppercase tracking-[0.12em]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-7 sm:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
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
    </div>
  );
}
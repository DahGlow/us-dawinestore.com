import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Loader2, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { CollectionFilters, PRICE_RANGES } from "@/components/catalog/CollectionFilters";
import { CATALOG_SORTS, sortParams } from "@/lib/catalog-config";
import { listProductsFn } from "@/lib/server-fns";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";

const PAGE_SIZE = 24;

const EMPTY_FILTERS = {
  category: [],
  size: [],
  color: [],
  material: [],
  details: [],
  style: [],
  type: [],
  length: [],
  sleeveLength: [],
  features: [],
  strapType: [],
  neckline: [],
  sleeveType: [],
  price: null,
  min: "",
  max: "",
};

// Tag keywords that become facet groups, matching the SHEIN filter rail.
const TAG_GROUPS = {
  material: ["fabric", "cotton", "polyester", "wool", "denim", "knit", "mesh", "leather", "satin", "linen", "wood", "abs", "mdf", "metal", "hair", "velvet", "silk", "acrylic"],
  details: ["button", "zipper", "zip", "pocket", "lace", "sequin", "ruffle", "split", "tie", "drawstring", "embroider", "crystal", "print"],
  style: ["casual", "vintage", "street", "sporty", "elegant", "boho", "y2k", "preppy", "oversized", "graphic", "varsity", "rhinestone"],
  type: ["t-shirt", "tee", "hoodie", "jacket", "dress", "skirt", "pants", "trousers", "shorts", "romper", "set", "top", "sweater", "coat", "boots", "sneakers", "bag", "watch", "necklace", "ring", "bracelet"],
  length: ["mini", "midi", "maxi", "cropped", "long", "short"],
  sleeveLength: ["sleeveless", "short sleeve", "long sleeve", "half sleeve", "puff"],
  features: ["stretch", "quick dry", "breathable", "thermal", "waterproof", "reversible"],
  strapType: ["spaghetti", "halter", "strapless", "wide strap", "adjustable"],
  neckline: ["hooded", "collar", "v neck", "scoop neck", "crew neck", "square neck", "off shoulder"],
  sleeveType: ["regular sleeve", "drop shoulder", "flare sleeve", "raglan sleeve", "bishop sleeve", "none"],
};

function titleCase(value) {
  return String(value).replace(/\b\w/g, (character) => character.toUpperCase());
}

function countInto(map, value) {
  if (!value) return;
  map.set(value, (map.get(value) || 0) + 1);
}

function toList(map) {
  return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([value, count]) => ({ value, count }));
}

function buildFacets(products) {
  const category = new Map();
  const size = new Map();
  const color = new Map();
  const tags = Object.fromEntries(Object.keys(TAG_GROUPS).map((key) => [key, new Map()]));

  products.forEach((product) => {
    countInto(category, product.type);
    (product.options || []).forEach((option) => {
      const name = String(option.name || "").toLowerCase();
      if (!/size/.test(name) && !/colo/.test(name)) return;
      const bucket = /size/.test(name) ? size : color;
      (option.values || []).forEach((value) => countInto(bucket, value));
    });
    const lowerTags = (product.tags || []).map((tag) => String(tag).toLowerCase());
    Object.entries(TAG_GROUPS).forEach(([key, keywords]) => {
      keywords.forEach((keyword) => {
        if (lowerTags.some((tag) => tag.includes(keyword))) countInto(tags[key], titleCase(keyword));
      });
    });
  });

  return {
    category: toList(category),
    size: toList(size),
    color: toList(color),
    material: toList(tags.material),
    details: toList(tags.details),
    style: toList(tags.style),
    type: toList(tags.type),
    length: toList(tags.length),
    sleeveLength: toList(tags.sleeveLength),
    features: toList(tags.features),
    strapType: toList(tags.strapType),
    neckline: toList(tags.neckline),
    sleeveType: toList(tags.sleeveType),
  };
}

function optionValues(product, matcher) {
  return (product.options || [])
    .filter((option) => matcher.test(String(option.name || "")))
    .flatMap((option) => option.values || []);
}

function matches(product, filters) {
  if (filters.category.length && !filters.category.includes(product.type)) return false;
  if (filters.size.length && !filters.size.some((size) => optionValues(product, /size/i).includes(size))) return false;
  if (filters.color.length && !filters.color.some((color) => optionValues(product, /colo/i).includes(color))) return false;

  const lowerTags = (product.tags || []).map((tag) => String(tag).toLowerCase());
  const tagGroups = Object.keys(TAG_GROUPS);
  for (const key of tagGroups) {
    const selected = filters[key] || [];
    if (!selected.length) continue;
    const hit = selected.some((value) => lowerTags.some((tag) => tag.includes(value.toLowerCase())));
    if (!hit) return false;
  }

  const price = Number(product.price);
  if (filters.price) {
    const band = PRICE_RANGES.find((item) => item.id === filters.price);
    if (band && (price < band.min || (band.max !== null && price >= band.max))) return false;
  }
  if (filters.min !== "" && price < Number(filters.min)) return false;
  if (filters.max !== "" && price > Number(filters.max)) return false;

  return true;
}

function activeCount(filters) {
  return Object.keys(EMPTY_FILTERS).reduce((total, key) => {
    const value = filters[key];
    if (Array.isArray(value)) return total + value.length;
    if (key === "price") return total + (value ? 1 : 0);
    return total;
  }, 0);
}

export function CollectionView({ title, query, initial, sort, onSort }) {
  const [data, setData] = useState(initial);
  const [extra, setExtra] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const load = useServerFn(listProductsFn);
  const { has, toggle } = useWishlist();
  const { add } = useCart();

  const loaded = useMemo(() => [...data.products, ...extra], [data.products, extra]);
  const facets = useMemo(() => buildFacets(loaded), [loaded]);
  const visible = useMemo(() => loaded.filter((product) => matches(product, filters)), [loaded, filters]);
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const onToggle = (group, value) => {
    setPage(1);
    setFilters((previous) => {
      const values = previous[group] || [];
      return {
        ...previous,
        [group]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value],
      };
    });
  };

  const loadMore = async () => {
    setLoading(true);
    try {
      const next = await load({
        data: { first: 60, after: data.endCursor, query: query || null, ...sortParams(sort) },
      });
      setExtra((previous) => [...previous, ...next.products]);
      setData((previous) => ({ ...previous, endCursor: next.endCursor, hasNext: next.hasNext }));
    } finally {
      setLoading(false);
    }
  };

  const changeSort = (value) => {
    setPage(1);
    onSort(value);
  };

  const filterProps = {
    facets,
    filters,
    activeCount: activeCount(filters),
    onToggle,
    onPrice: (value) => {
      setPage(1);
      setFilters((previous) => ({ ...previous, price: value }));
    },
    onRange: (min, max) => {
      setPage(1);
      setFilters((previous) => ({ ...previous, price: null, min, max }));
    },
    onReset: () => {
      setPage(1);
      setFilters(EMPTY_FILTERS);
    },
  };

  return (
    <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:gap-7">
      <aside className="hidden w-[232px] shrink-0 lg:block">
        <div className="border border-border px-3 py-2 text-center">
          <p className="text-[13px] font-bold">{title}</p>
        </div>
        <div className="mt-3">
          <CollectionFilters {...filterProps} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <details className="border border-border lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-[12px] font-semibold">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter &amp; Sort
          </summary>
          <div className="border-t border-border p-3">
            <CollectionFilters {...filterProps} />
          </div>
        </details>

        <div className="flex items-center justify-between border-b border-border pb-2 lg:mt-0">
          <p className="text-[11px] text-muted-foreground">{visible.length} products</p>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground">Sort by</span>
            <select
              value={sort}
              onChange={(event) => changeSort(event.target.value)}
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
        </div>

        {visible.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-[13px] text-muted-foreground">No products match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setFilters(EMPTY_FILTERS);
                setPage(1);
              }}
              className="mt-3 border border-foreground px-5 py-2 text-[11px] font-bold uppercase tracking-[0.12em]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
            {pageItems.map((product) => (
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

        {totalPages > 1 ? (
          <div className="mt-8 flex items-center justify-center gap-1">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, current - 1))}
              disabled={current === 1}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center border border-border disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: Math.min(totalPages, 10) }, (_, index) => index + 1).map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                className={`h-8 min-w-8 border px-2 text-[12px] ${
                  number === current ? "border-foreground bg-foreground text-background" : "border-border"
                }`}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, current + 1))}
              disabled={current === totalPages}
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center border border-border disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {data.hasNext ? (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loading}
              className="flex items-center gap-2 border border-foreground px-8 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Load more products
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
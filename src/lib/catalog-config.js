import { BANNER_IMAGES, BRAND_LOGOS } from "@/lib/nav-config";

// Sort options for catalog pages (Shopify ProductSortKeys).
export const CATALOG_SORTS = [
  { id: "", label: "Recommend" },
  { id: "new", label: "New in" },
  { id: "best", label: "Best selling" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "discount", label: "Biggest discount" },
];

export function sortParams(sort) {
  if (sort === "new") return { sortKey: "CREATED_AT", reverse: true };
  if (sort === "best") return { sortKey: "BEST_SELLING", reverse: false };
  if (sort === "price-asc") return { sortKey: "PRICE", reverse: false };
  if (sort === "price-desc") return { sortKey: "PRICE", reverse: true };
  return { sortKey: null, reverse: false };
}

export const PRICE_BANDS = [
  { id: "u15", label: "Under $15", min: 0, max: 15 },
  { id: "15-25", label: "$15 – $25", min: 15, max: 25 },
  { id: "25-50", label: "$25 – $50", min: 25, max: 50 },
  { id: "50+", label: "$50 and above", min: 50, max: null },
];

// The Super Deals tilelang the Home tiles deep-link with.
export const SUPER_DEALS_SEARCH = {
  pagefrom: "page_home",
  fromPageType: "home",
  src_module: "all",
  src_identifier: "on=FLEXIBLE_LAYOUT_COMPONENT`cn=superdeals`hz=refresh_0`jc=thriftyFind_`ps=3_1_2",
  src_tab_page_id: "page_home1796718426816",
  ici: "CCCSN=all_ON=FLEXIBLE_LAYOUT_COMPONENT_OI=0_CN=FLEXIBLE_LAYOUT_FOR_SALEZONE_TI=50000_aod=0_PS=3-1_2_ABT=0",
  adp: "51911239",
  eventTimestamp: "1796718434447",
};

export const SUPER_DEALS_TITLE_IMG =
  "https://img.ltwebstatic.com/images3_ccc/2024/03/12/fe/1710250176f28e6b586ff8197c08b08177ce0ee9c1.avif";

export const ALL_BRANDS_IMG = "https://img.ltwebstatic.com/v4/p/ccc/2026/05/08/fe/1778241419b6c3169e72755bb335abcd3a1f2fb303.webp";

// Brand banners → their collection page.
export const BRAND_ZONES = [
  { slug: "romwe", name: "Romwe", image: BANNER_IMAGES.romwe, logo: BRAND_LOGOS.romwe, query: "graphic", badge: "Good Choice" },
  { slug: "emery-rose", name: "Emery Rose", image: BANNER_IMAGES.emeryRose, logo: BRAND_LOGOS.emery, query: "rhinestone", badge: "Featured Brand" },
  { slug: "motf", name: "Motf", image: BANNER_IMAGES.romweBottom, logo: BRAND_LOGOS.motf, query: "jacket", badge: "Featured Brand" },
];

export function findBrand(slug) {
  return BRAND_ZONES.find((brand) => brand.slug === slug) || null;
}
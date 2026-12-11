// Long-form collection URLs: SHEIN-style ".html" paths carrying the full
// tracking block so every collection link opens its own filtered catalog page.

const TRACKER_SEED =
  "CCCSN%3Dall_ON%3DCATEGORY_RECOMMEND_COMPONENT_OI%3D129753705_CN%3DCATEGORY_RECOMMEND_PLACEHOLDER_TI%3D50000_aod%3D0_PS%3D2-1_1_ABT%3D0";

// Built once at module scope and deterministic, so server and client render the same href.
let tracker = "";
while (tracker.length < 8200) tracker += `${TRACKER_SEED}_`;
export const LONG_TRACKING = tracker.slice(0, 8200);

export const COLLECTIONS = [
  { id: 2030, title: "Women Clothing", query: "women", aliases: ["women", "women clothing"] },
  { id: 2031, title: "Men Clothing", query: "men", aliases: ["men", "men clothing"] },
  { id: 2032, title: "Curve", query: "curve" },
  { id: 2033, title: "Kids", query: "kids" },
  { id: 2034, title: "Shoes", query: "shoes" },
  { id: 2035, title: "Home & Living", query: "home" },
  { id: 2036, title: "Beauty & Health", query: "beauty" },
  { id: 2037, title: "Underwear & Sleepwear", query: "sleepwear" },
  { id: 2038, title: "Sports & Outdoor", query: "sports" },
  { id: 2039, title: "New In", query: "", sort: "new", aliases: ["new in", "new arrivals"] },
  { id: 2040, title: "Sale", query: "", sort: "discount" },
  { id: 2041, title: "T-Shirts", query: "t-shirt", aliases: ["t-shirts", "tees", "graphic tees"] },
  { id: 2042, title: "Hoodies", query: "hoodie", aliases: ["hoodies", "hoodie", "zip up"] },
  { id: 2043, title: "Jackets", query: "jacket", aliases: ["jackets", "outerwear"] },
  { id: 2044, title: "Shorts", query: "shorts" },
  { id: 2045, title: "Trousers", query: "trousers", aliases: ["trousers", "pants"] },
  { id: 2046, title: "Fall & Winter", query: "winter", aliases: ["fall & winter", "winter"] },
  { id: 2047, title: "Jewelry & Accessories", query: "jewelry", aliases: ["jewelry & accessories", "jewelry", "accessories"] },
  { id: 2048, title: "Baby & Maternity", query: "baby", aliases: ["baby & maternity", "baby"] },
  { id: 2049, title: "Bags & Luggage", query: "bag", aliases: ["bags & luggage", "bags"] },
  { id: 2050, title: "Electronics", query: "electronics" },
  { id: 2051, title: "Home Textile", query: "textile" },
  { id: 2052, title: "Tools & Home Improvement", query: "tools" },
  { id: 2053, title: "Top Brands", query: "brand", aliases: ["top brands"] },
  { id: 2054, title: "Hotsellers", query: "", sort: "best", aliases: ["hotsellers", "hot sellers", "best sellers"] },
  { id: 2055, title: "Explore More", query: "", aliases: ["explore more", "all"] },
  { id: 2056, title: "Clothing & Accs", query: "clothing" },
  { id: 2057, title: "Under $50", query: "", aliases: ["under $50"] },
  { id: 2058, title: "Graphic", query: "graphic" },
  { id: 2059, title: "Varsity", query: "varsity" },
  { id: 2060, title: "Oversized", query: "oversized" },
  { id: 2061, title: "Rhinestone", query: "rhinestone" },
];

function hashId(value) {
  let hash = 2030;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 90000;
  }
  return 2000 + hash;
}

export function collectionFor(label) {
  const key = String(label || "").trim().toLowerCase();
  const found = COLLECTIONS.find(
    (item) => item.title.toLowerCase() === key || (item.aliases || []).includes(key),
  );
  if (found) return found;
  return { id: hashId(key || "shop"), title: String(label || "Shop"), query: key };
}

export function collectionPath(collection) {
  const slug =
    String(collection.title)
      .replace(/&/g, "and")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "Shop";
  return `${slug}-c-${collection.id}.html`;
}

export function collectionSearch(extra = {}) {
  return {
    entranceType: "sbc",
    fromPageType: "home",
    src_module: "all",
    src_identifier:
      "on%3DCATEGORY_RECOMMEND_COMPONENT%60cn%3DCATEGORY_RECOMMEND_COMPONENT_1%60hz%3D-%60jc%3Dreal_2030%60ps%3D2_1_1",
    src_tab_page_id: "page_home1796995233926",
    adp: "545777736,152576669",
    hrefTarget: "15155",
    ...extra,
    ici: LONG_TRACKING,
  };
}

// Ready-to-spread <Link> props for a collection page.
export function collectionLink(collection, extra = {}) {
  const target = typeof collection === "string" ? collectionFor(collection) : collection;
  return {
    to: "/$",
    params: { _splat: collectionPath(target) },
    search: collectionSearch({ ...(target.sort ? { sort: target.sort } : {}), ...extra }),
  };
}

// Turns "/Women-Clothing-c-2030.html" back into a collection definition.
export function resolveCollectionPath(splat) {
  const clean = String(splat || "")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");
  if (!/\.html$/i.test(clean)) return null;
  const base = clean.replace(/\.html$/i, "");
  const match = base.match(/^(.*)-c-(\d+)$/i);
  const id = match ? Number(match[2]) : null;
  const known = id ? COLLECTIONS.find((item) => item.id === id) : null;
  if (known) return known;
  const words = (match ? match[1] : base).replace(/-+/g, " ").trim();
  if (!words) return null;
  return {
    id: id || hashId(words),
    title: words.replace(/\b\w/g, (character) => character.toUpperCase()),
    query: words.toLowerCase(),
  };
}
// Header navigation. Every link resolves to a real storefront filter.
export const BRAND_LOGOS = {
  motf: "https://img.ltwebstatic.com/v4/p/ccc/2025/07/30/f4/17538461073df49447f43989d6bfe1f4dda641ded5_thumbnail_336x.avif",
  romwe: "https://img.ltwebstatic.com/v4/p/ccc/2025/07/30/69/17538460927bdc3db881f6d94ddcfcce8f35d838bc_thumbnail_336x.avif",
  emery: "https://img.ltwebstatic.com/v4/p/ccc/2025/07/30/d0/1753846101c543b87df9a012b32df491f2d4210373_thumbnail_336x.avif",
};

export const BANNER_IMAGES = {
  hotSellers: "https://img.ltwebstatic.com/v4/j/ccc/2026/10/14/87/1791947315d0e1906c3aae11ea45a04b114b465f6b_thumbnail_624x.avif",
  newArrivals: "https://img.ltwebstatic.com/v4/j/ccc/2026/10/14/72/1791947310c29487055c139373b3304b8a20f88047_thumbnail_624x.avif",
  holiday: "https://img.ltwebstatic.com/v4/j/ccc/2026/10/26/ee/17930084551ab51a8e9b93235970819b3cf88f250c_thumbnail_624x.avif",
  romwe: "https://img.ltwebstatic.com/v4/j/ccc/2026/10/14/7f/179194733830369d347b6a645e74ad826375e331fc_thumbnail_624x.avif",
  romweBottom: "https://img.ltwebstatic.com/v4/j/ccc/2026/10/14/90/1791947361f1f80e96acc9a1b9b21d5c2d7cb63a07_thumbnail_624x.avif",
  emeryRose: "https://img.ltwebstatic.com/v4/j/ccc/2026/10/14/80/1791947367b2f1267b08a24b13f45e577a1af8fb3a_thumbnail_624x.avif",
  customerCare:
    "https://img.ltwebstatic.com/v4/p/ccc/2026/04/09/e9/177572189240047aa7d471e6bbe88f9bfcfd251fea_thumbnail_144x.avif",
};

// Center hero carousel: each slide is a full banner plus the two product cards
// that float on its right edge. Card art is bottom-anchored because the top of
// these images is empty.
const HERO_A =
  "https://img.ltwebstatic.com/v4/j/ccc/2026/12/07/b9/179662890887518a999aa4ce25a90475b92cf3d12e_thumbnail_1479x.avif";
const HERO_B =
  "https://img.ltwebstatic.com/v4/j/ccc/2026/12/07/5f/17966277205ece71b76674ecc281ffb8f80564d7ff_thumbnail_1479x.avif";
const HERO_C =
  "https://img.ltwebstatic.com/v4/j/ccc/2026/11/23/c6/179540503115086db9cb3226be53e9c585a3545bfc_thumbnail_1479x.avif";

export const HERO_SLIDES = [
  { banner: HERO_A, cards: [HERO_A, HERO_B] },
  { banner: HERO_B, cards: [HERO_B, HERO_C] },
  { banner: HERO_C, cards: [HERO_C, HERO_A] },
  { banner: HERO_A, cards: [HERO_B, HERO_C] },
];

// Section headers that ship as artwork instead of live text.
export const DEAL_TITLES = {
  deals:
    "https://img.ltwebstatic.com/v4/p/ccc/2026/03/09/23/1773047383f0f700fd5359994ee5b757e648beadd8_thumbnail_240x.avif",
  trends:
    "https://img.ltwebstatic.com/v4/p/ccc/2026/03/09/69/1773046319ce7456bd44ad5837cb586d1022c6323c_thumbnail_144x.avif",
  brands:
    "https://img.ltwebstatic.com/v4/p/ccc/2026/08/24/83/17875542345ec8ddbb14dec8e07bc0d9f1a1b83671_thumbnail_240x.avif",
};

// Two rows of eight circular shortcuts shown above the deal cards.
export const CATEGORY_ROWS = [
  [
    { label: "New In", search: { sort: "new" } },
    { label: "Sale", search: { sale: "1" } },
    { label: "Men", search: { q: "men" } },
    { label: "Women", search: { q: "women" } },
    { label: "T-Shirts", search: { type: "T-Shirts" } },
    { label: "Hoodies", search: { type: "Hoodies" } },
    { label: "Jackets", search: { type: "Jackets" } },
    { label: "Kids", search: { q: "kids" } },
  ],
  [
    { label: "Shorts", search: { type: "Shorts" } },
    { label: "Trousers", search: { type: "Trousers" } },
    { label: "Curve", search: { q: "curve" } },
    { label: "Graphic", search: { q: "graphic" } },
    { label: "Varsity", search: { q: "varsity" } },
    { label: "Best Sellers", search: { sort: "best" } },
    { label: "Under $50", search: { max: "50" } },
    { label: "All", search: {} },
  ],
];

const link = (label, search) => ({ label, search });

// type filters match Shopify product types; q filters run a storefront text search.
export const NAV = [
  {
    label: "New In",
    search: { sort: "new" },
    columns: [
      { title: "Just Landed", links: [link("All New In", { sort: "new" }), link("Graphic Tees", { type: "T-Shirts" }), link("Hoodies", { type: "Hoodies" })] },
      { title: "By Category", links: [link("Jackets", { type: "Jackets" }), link("Shorts", { type: "Shorts" }), link("Trousers", { type: "Trousers" })] },
    ],
  },
  {
    label: "Sale",
    search: { sale: "1" },
    columns: [
      { title: "Deals", links: [link("All Sale", { sale: "1" }), link("Under $50", { max: "50" }), link("Under $100", { max: "100" })] },
      { title: "Shop Fast", links: [link("Best Sellers", { sort: "best" }), link("Price: Low to High", { sort: "price-asc" })] },
    ],
  },
  {
    label: "Men",
    search: { q: "men" },
    columns: [
      { title: "Clothing", links: [link("All Men", { q: "men" }), link("T-Shirts", { type: "T-Shirts" }), link("Hoodies", { type: "Hoodies" })] },
      { title: "Outerwear", links: [link("Jackets", { type: "Jackets" }), link("Varsity", { q: "varsity" }), link("Zip Hoodies", { q: "zip" })] },
    ],
  },
  {
    label: "Women",
    search: { q: "women" },
    columns: [
      { title: "Clothing", links: [link("All Women", { q: "women" }), link("Tees", { type: "T-Shirts" }), link("Hoodies", { type: "Hoodies" })] },
      { title: "Shop By Look", links: [link("Oversized", { q: "oversized" }), link("Graphic", { q: "graphic" }), link("Rhinestone", { q: "rhinestone" })] },
    ],
  },
  {
    label: "Kids",
    search: { q: "kids" },
    columns: [
      { title: "Kids", links: [link("All Kids", { q: "kids" }), link("Girls", { q: "girls" }), link("Boys", { q: "boys" })] },
      { title: "Sets", links: [link("Trousers", { type: "Trousers" }), link("Tees", { type: "T-Shirts" })] },
    ],
  },
  {
    label: "T-Shirts",
    search: { type: "T-Shirts" },
    columns: [
      { title: "Tees", links: [link("All T-Shirts", { type: "T-Shirts" }), link("Graphic", { q: "graphic" }), link("Heavyweight", { q: "heavyweight" })] },
      { title: "More", links: [link("Shorts", { type: "Shorts" }), link("Hoodies", { type: "Hoodies" })] },
    ],
  },
  {
    label: "Hoodies",
    search: { type: "Hoodies" },
    columns: [
      { title: "Hoodies", links: [link("All Hoodies", { type: "Hoodies" }), link("Zip Up", { q: "zip" }), link("Rhinestone", { q: "rhinestone" })] },
      { title: "Jackets", links: [link("All Jackets", { type: "Jackets" }), link("Varsity", { q: "varsity" })] },
    ],
  },
  {
    label: "Jackets",
    search: { type: "Jackets" },
    columns: [
      { title: "Outerwear", links: [link("All Jackets", { type: "Jackets" }), link("Studded", { q: "studded" }), link("Varsity", { q: "varsity" })] },
      { title: "Layer", links: [link("Hoodies", { type: "Hoodies" }), link("Tees", { type: "T-Shirts" })] },
    ],
  },
  {
    label: "Home & Living",
    search: { q: "" },
    columns: [
      { title: "Coming Soon", links: [link("Shop Everything", {})] },
    ],
  },
  {
    label: "Beauty & Health",
    search: { q: "" },
    columns: [
      { title: "Coming Soon", links: [link("Shop Everything", {})] },
    ],
  },
];

export const CATEGORY_STRIP = [
  { label: "All", search: {} },
  { label: "New In", search: { sort: "new" } },
  { label: "T-Shirts", search: { type: "T-Shirts" } },
  { label: "Hoodies", search: { type: "Hoodies" } },
  { label: "Jackets", search: { type: "Jackets" } },
  { label: "Shorts", search: { type: "Shorts" } },
  { label: "Trousers", search: { type: "Trousers" } },
  { label: "Kids", search: { q: "kids" } },
  { label: "Graphic", search: { q: "graphic" } },
  { label: "Varsity", search: { q: "varsity" } },
  { label: "Sale", search: { sale: "1" } },
];
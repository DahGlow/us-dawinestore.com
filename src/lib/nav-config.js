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

// Mobile hero: full-bleed campaign artwork that the header and tab row sit on.
export const MOBILE_HERO_SLIDES = [
  "https://img.ltwebstatic.com/v4/j/ccc/2026/12/07/42/1796627383851b493f8b7296405651022e69d990aa_thumbnail_1575x.avif",
  HERO_C,
  HERO_B,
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

// Mobile home: two rows of five circular shortcuts.
export const MOBILE_CATEGORY_ROWS = [
  [
    { label: "Women", search: { q: "women" } },
    { label: "Curve", search: { q: "curve" } },
    { label: "Kids", search: { q: "kids" } },
    { label: "Men", search: { q: "men" } },
    { label: "Fall & Winter", search: { q: "winter" } },
  ],
  [
    { label: "Shoes", search: { type: "Shoes" } },
    { label: "Home & Living", search: { q: "home" } },
    { label: "Beauty & Health", search: { q: "beauty" } },
    { label: "Underwear & Sleepwear", search: { q: "sleepwear" } },
    { label: "Sports & Outdoor", search: { q: "sports" } },
  ],
];

// Mobile home: the tab row that sits on top of the banner (photo 1).
export const MOBILE_NAV_TABS = [
  { label: "All", search: {} },
  { label: "Women", search: { q: "women" } },
  { label: "Curve", search: { q: "curve" } },
  { label: "Kids", search: { q: "kids" } },
  { label: "Men", search: { q: "men" } },
  { label: "Home & Living", search: { q: "home" } },
  { label: "Beauty & Health", search: { q: "beauty" } },
];

// Mobile hamburger menu rows (photo 4).
export const MOBILE_MENU = [
  "New In",
  "Sale",
  "Women",
  "Kids",
  "Curve",
  "Men",
  "Shoes",
  "Underwear & Sleepwear",
  "Home & Living",
  "Jewelry & Accessories",
];

const help = (label) => ({ label, to: "/account/help" });
const shop = (label, search) => ({ label, to: "/shop", search });

export const FOOTER_COLUMNS = [
  {
    title: "Company Info",
    links: [
      shop("About DawineStore", {}),
      help("Sustainability"),
      shop("Fashion Blogger", { sort: "new" }),
      help("Supply Chain"),
      help("Careers"),
      shop("Student Discount", { max: "50" }),
      help("DawineStore 101"),
      shop("Fashion Blog", { sort: "best" }),
    ],
  },
  {
    title: "Help & Support",
    links: [
      help("Shipping Info"),
      help("Returns"),
      help("Refunds"),
      help("How to Order"),
      help("How to Track"),
      help("Size Guide"),
      shop("DawineStore VIP", { sort: "best" }),
      shop("Sell on DawineStore", {}),
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "Contact Us", to: "/support" },
      help("Payment & Tax"),
      shop("Bonus Point", { sale: "1" }),
      help("Product Recalls"),
      shop("Coupon", { sale: "1" }),
      { label: "DawineStore Gift Card", to: "/account/gift-cards" },
      { label: "FAQ", to: "/support/faq" },
    ],
  },
];

export const FOOTER_SOCIALS = [
  { label: "Facebook", href: "https://facebook.com", src: "https://img.ltwebstatic.com/images3_pi/2019/10/16/157121065670822a0559edc9a20136a111a4718145.avif" },
  { label: "Instagram", href: "https://instagram.com", src: "https://img.ltwebstatic.com/images3_pi/2019/10/16/15712106679a688cf6cea076cff889b0a6b7889997.avif" },
  { label: "TikTok", href: "https://tiktok.com", src: "https://img.ltwebstatic.com/images3_acp/2020/05/04/1588585759e6889d28cb297b9061e8fb45ff68f7bc.avif" },
  { label: "YouTube", href: "https://youtube.com", src: "https://img.ltwebstatic.com/images3_pi/2019/10/16/15712107177cd4e76a51fca4069c47f29cdbed4392.avif" },
  { label: "Pinterest", href: "https://pinterest.com", src: "https://img.ltwebstatic.com/images3_pi/2019/10/16/15712107291aea047ed98d7d3629a1f66f7ab177fd.avif" },
];

export const PAYMENT_METHODS = [
  { label: "Visa", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/27/15/17642329914c4e2c0eb371adb45fec92af6441ad4f.avif" },
  { label: "Mastercard", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/27/af/1764232973ab8613e8b5510477f3366c87fb946408.avif" },
  { label: "JCB", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/27/b8/176423295559068eef4c82020caae7f95716de1b2b.avif" },
  { label: "American Express", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/27/a9/17642328523d60e89a459c8da1a41ff4ba354c369c.avif" },
  { label: "PayPal", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/11/03/17628501677360e37c413301fd4ce0f8ccffa390fe.avif" },
  { label: "Afterpay", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/14/3f/1763102319e71d2861787bbeeed3b27e0996f8d81f.avif" },
  { label: "Apple Pay", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/13/71/1763042204ab3ff278b8cadc2df1accd0d1d8d0cf2.avif" },
  { label: "Google Pay", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/14/80/17630991206e3e17a45dcc1abe8997ddc292a67a71.avif" },
  { label: "Venmo", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/13/8b/1763042528876d68f10d486ee563e00e1774498661.avif" },
  { label: "Cash App", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/18/fd/17634731028b4f97ba9450b63a2e418fd5308301e8.avif" },
  { label: "Affirm", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/13/a9/1763042125a7c9cf5aa6218b735e51d309265bf4f4.avif" },
  { label: "Zip", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/13/5f/1763042560af7b77f923c7f991d6cce98df8213579.avif" },
  { label: "Discover", src: "https://img.ltwebstatic.com/v4/p/pfms/2025/11/27/be/17642329026cbfc83ff515cc191eeeea26be4f41b6.avif" },
];
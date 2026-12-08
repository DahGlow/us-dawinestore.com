// Pure URL helpers shared by the scraper (server) and the admin UI.
const TRACKING_PARAMS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid",
  "src_identifier", "src_module", "src_tab_page_id", "detailBusinessFrom", "mallCode", "imgRatio",
  "ici", "adp", "flash_adp", "eventTimestamp", "pagefrom", "fromPageType",
];

export function normalizeUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw.replace(/^\/+/, "")}`;
}

// Accepts .html product pages, /products/ paths, id based paths and SHEIN -p-123456.html.
export function isProductUrl(value) {
  const url = normalizeUrl(value);
  if (!url) return false;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  const path = parsed.pathname.toLowerCase();
  if (/\.(html?|php)$/.test(path)) return true;
  if (/\/(products?|item|dp|p)\//.test(path)) return true;
  if (/\/\d{5,}([/.]|$)/.test(path)) return true;
  if (/-(p|dp)-\d+(\.html)?$/.test(path)) return true;
  return false;
}

// Duplicate detection ignores tracking parameters; the stored URL stays intact.
export function dedupeKey(value) {
  try {
    const url = new URL(normalizeUrl(value));
    url.hash = "";
    TRACKING_PARAMS.forEach((param) => url.searchParams.delete(param));
    return `${url.hostname}${url.pathname.replace(/\/+$/, "").toLowerCase()}${url.search}`;
  } catch {
    return String(value || "").trim().toLowerCase();
  }
}

export function hostOf(value) {
  try {
    return new URL(normalizeUrl(value)).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 70)
    .replace(/^-|-$/g, "");
}
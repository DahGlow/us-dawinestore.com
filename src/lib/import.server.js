import { secrets } from "base44:runtime";
import { adminGraphql } from "@/lib/shopify.server";

const FIRECRAWL_BASE = "https://api.firecrawl.dev/v2";
export const PUBLICATION_ID = "gid://shopify/Publication/239384297724";
const MAX_IMAGES = 12;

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

// .html product pages, /products/ paths, id based paths, SHEIN style -p-123456.html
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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withRetry(task, attempts = 3) {
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await task(attempt);
    } catch (error) {
      lastError = error;
      if (error?.retryable === false || attempt === attempts - 1) break;
      await sleep(700 * 2 ** attempt);
    }
  }
  throw lastError || new Error("Request failed");
}

async function firecrawlFetch(token, path, body) {
  const response = await fetch(`${FIRECRAWL_BASE}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.success === false) {
    const error = new Error(payload?.error || `Firecrawl returned HTTP ${response.status}`);
    error.retryable = response.status === 429 || response.status >= 500;
    throw error;
  }
  return payload;
}

export async function firecrawlMap(token, url, limit = 120) {
  const payload = await withRetry(() =>
    firecrawlFetch(token, "/map", { url: normalizeUrl(url), limit, includeSubdomains: false }),
  );
  return payload?.links ?? payload?.data?.links ?? [];
}

const PRODUCT_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    short_description: { type: "string" },
    price: { type: "number" },
    compare_at: { type: "number" },
    currency: { type: "string" },
    vendor: { type: "string" },
    product_type: { type: "string" },
    category: { type: "string" },
    tags: { type: "array", items: { type: "string" } },
    sizes: { type: "array", items: { type: "string" } },
    colors: { type: "array", items: { type: "string" } },
    sku: { type: "string" },
    images: { type: "array", items: { type: "string" } },
    seo_title: { type: "string" },
    seo_description: { type: "string" },
  },
};

const EXTRACT_PROMPT =
  "Extract this product page as JSON. Use only information visible on the page. Return the product title, the full description, a one or two sentence short description, the current selling price and the original compare-at price as plain numbers, the currency code, the brand or vendor, the product type and category, product tags, every available size and colour option, the SKU, and every product image URL at the highest resolution the page provides, preferring full size gallery URLs over thumbnails. Never invent values: leave a field out when the page does not show it.";

function firstMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1];
  }
  return "";
}

function numberFrom(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const match = String(value ?? "").replace(/,/g, "").match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function absoluteImages(list, baseUrl) {
  const seen = new Set();
  const images = [];
  for (const raw of list || []) {
    if (!raw || typeof raw !== "string") continue;
    let url = raw.trim();
    if (url.startsWith("//")) url = `https:${url}`;
    if (url.startsWith("/")) {
      try {
        url = new URL(url, baseUrl).toString();
      } catch {
        continue;
      }
    }
    if (!/^https?:\/\//i.test(url)) continue;
    if (/\.(svg|gif)$/i.test(url)) continue;
    if (seen.has(url)) continue;
    seen.add(url);
    images.push(url);
  }
  return images.slice(0, MAX_IMAGES);
}

export function buildProductRecord(url, data) {
  const json = data?.json || {};
  const markdown = String(data?.markdown || "");
  const meta = data?.metadata || {};
  const title = String(json.title || meta.title || firstMatch(markdown, [/^#\s+(.+)$/m]) || "").trim();
  const price = numberFrom(json.price) ?? numberFrom(firstMatch(markdown, [/(?:US)?\$\s?([\d,]+\.\d{2})/]));
  const compareAt = numberFrom(json.compare_at);
  const images = absoluteImages([...(json.images || []), meta.ogImage, meta["og:image"]], url);

  return {
    source_url: url,
    source_store: hostOf(url),
    title,
    description: String(json.description || markdown).slice(0, 8000),
    short_description: String(json.short_description || "").slice(0, 500),
    images,
    price: price ?? 0,
    compare_at: compareAt && compareAt > (price ?? 0) ? compareAt : null,
    currency: String(json.currency || "USD").toUpperCase().slice(0, 3),
    vendor: String(json.vendor || hostOf(url)),
    product_type: String(json.product_type || "").slice(0, 120),
    category: String(json.category || "").slice(0, 160),
    tags: (json.tags || []).map((tag) => String(tag).slice(0, 60)).slice(0, 25),
    sizes: (json.sizes || []).map((size) => String(size).slice(0, 30)).slice(0, 30),
    colors: (json.colors || []).map((color) => String(color).slice(0, 40)).slice(0, 20),
    sku: String(json.sku || "").slice(0, 80),
    seo_title: String(json.seo_title || title).slice(0, 70),
    seo_description: String(json.seo_description || json.short_description || "").slice(0, 320),
  };
}

export async function scrapeProduct(token, url) {
  const payload = await withRetry(() =>
    firecrawlFetch(token, "/scrape", {
      url: normalizeUrl(url),
      onlyMainContent: true,
      formats: ["markdown", { type: "json", schema: PRODUCT_SCHEMA, prompt: EXTRACT_PROMPT }],
    }),
  );
  const data = payload?.data ?? payload;
  if (!data || (!data.json && !data.markdown)) {
    const error = new Error("The page returned no product content.");
    error.retryable = false;
    throw error;
  }
  const record = buildProductRecord(normalizeUrl(url), data);
  if (!record.title) {
    const error = new Error("No product title was found on that page.");
    error.retryable = false;
    throw error;
  }
  return record;
}

export async function discoverProductUrls(token, storeUrl, limit) {
  const links = await firecrawlMap(token, storeUrl, Math.min(500, Math.max(limit * 3, 60)));
  const seen = new Set();
  const urls = [];
  for (const link of links) {
    const candidate = typeof link === "string" ? link : link?.url;
    if (!candidate || !isProductUrl(candidate)) continue;
    const key = dedupeKey(candidate);
    if (seen.has(key)) continue;
    seen.add(key);
    urls.push(normalizeUrl(candidate));
    if (urls.length >= limit) break;
  }
  return urls;
}

// ---- Shopify destination ----

export async function createShopifyProduct(product) {
  const title = String(product.title || "Imported product").slice(0, 255);
  const handle = String(product.handle || `dawinestore-${slugify(title)}`).slice(0, 255);
  const price = Number(product.price || 0).toFixed(2);
  const compareAt =
    product.compare_at && Number(product.compare_at) > Number(product.price)
      ? Number(product.compare_at).toFixed(2)
      : null;

  const descriptionHtml = `<p>${String(product.description || "")
    .replace(/\n{2,}/g, "</p><p>")
    .replace(/\n/g, "<br/>")}</p>`;

  const variantRows = (Array.isArray(product.variants) ? product.variants : []).filter(
    (variant) => variant && (variant.size || variant.color),
  );
  const sizes = [...new Set(variantRows.map((variant) => variant.size).filter(Boolean))];
  const colors = [...new Set(variantRows.map((variant) => variant.color).filter(Boolean))];

  const optionList = [];
  if (sizes.length) optionList.push({ name: "Size", values: sizes.map((name) => ({ name })) });
  if (colors.length) optionList.push({ name: "Color", values: colors.map((name) => ({ name })) });

  const seenCombos = new Set();
  const variantInputs = variantRows.length
    ? variantRows
        .filter((variant) => {
          const key = `${variant.size || ""}|${variant.color || ""}`;
          if (seenCombos.has(key)) return false;
          seenCombos.add(key);
          return true;
        })
        .map((variant) => {
          const optionValues = [];
          if (sizes.length) optionValues.push({ optionName: "Size", name: variant.size || sizes[0] });
          if (colors.length) optionValues.push({ optionName: "Color", name: variant.color || colors[0] });
          const variantPrice = Number(variant.price ?? product.price ?? 0).toFixed(2);
          const variantCompare =
            variant.compare_at && Number(variant.compare_at) > Number(variantPrice)
              ? Number(variant.compare_at).toFixed(2)
              : null;
          return {
            optionValues,
            price: variantPrice,
            ...(variantCompare ? { compareAtPrice: variantCompare } : {}),
            ...(variant.sku ? { sku: String(variant.sku).slice(0, 60) } : {}),
            ...(variant.barcode ? { barcode: String(variant.barcode).slice(0, 60) } : {}),
          };
        })
    : [
        {
          optionValues: [{ optionName: "Title", name: "Default Title" }],
          price,
          ...(compareAt ? { compareAtPrice: compareAt } : {}),
          ...(product.sku ? { sku: String(product.sku).slice(0, 60) } : {}),
        },
      ];

  const input = {
    title,
    handle,
    descriptionHtml,
    vendor: product.vendor || "DawineStore",
    productType: product.product_type || "",
    tags: (product.tags || []).slice(0, 40),
    status: "ACTIVE",
    seo: { title: product.seo_title || title, description: product.seo_description || "" },
    productOptions: optionList.length ? optionList : [{ name: "Title", values: [{ name: "Default Title" }] }],
    variants: variantInputs,
  };

  const created = await adminGraphql(
    `mutation ProductSet($input: ProductSetInput!) {
      productSet(input: $input, synchronous: true) {
        product { id handle title }
        userErrors { field message }
      }
    }`,
    { input },
  );

  const errors = created.productSet?.userErrors ?? [];
  if (errors.length) throw new Error(errors.map((error) => error.message).join("; "));
  const shopifyProduct = created.productSet?.product;
  if (!shopifyProduct?.id) throw new Error("Shopify did not return the created product.");

  const images = (product.images || []).slice(0, 10);
  if (images.length) {
    try {
      await adminGraphql(
        `mutation AddMedia($productId: ID!, $media: [CreateMediaInput!]!) {
          productCreateMedia(productId: $productId, media: $media) {
            media { id }
            mediaUserErrors { message }
          }
        }`,
        { productId: shopifyProduct.id, media: images.map((url) => ({ originalSource: url, mediaContentType: "IMAGE" })) },
      );
    } catch {
      // Images are best effort; the product itself is already created.
    }
  }

  try {
    await adminGraphql(
      `mutation Publish($id: ID!, $input: [PublicationInput!]!) {
        publishablePublish(id: $id, input: $input) { userErrors { message } }
      }`,
      { id: shopifyProduct.id, input: [{ publicationId: PUBLICATION_ID }] },
    );
  } catch {
    // Publishing issues surface as an unpublished product in Shopify admin.
  }

  const warnings = await writeMetafields(shopifyProduct.id, product.metafields);
  const domain = secrets.get("SHOPIFY_SHOP_DOMAIN");

  return {
    id: shopifyProduct.id,
    handle: shopifyProduct.handle,
    title: shopifyProduct.title,
    url: domain ? `https://${domain}/products/${shopifyProduct.handle}` : "",
    warnings,
  };
}

async function writeMetafields(ownerId, metafields) {
  const list = (Array.isArray(metafields) ? metafields : []).filter(
    (field) => field?.namespace && field?.key && field?.type,
  );
  if (!list.length) return [];

  try {
    const result = await adminGraphql(
      `mutation MetafieldsSet($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields { id key namespace }
          userErrors { field message }
        }
      }`,
      {
        metafields: list.slice(0, 25).map((field) => ({
          ownerId,
          namespace: String(field.namespace).slice(0, 60),
          key: String(field.key).slice(0, 60),
          type: String(field.type).slice(0, 60),
          value: String(field.value ?? ""),
        })),
      },
    );
    const errors = result.metafieldsSet?.userErrors ?? [];
    return errors.map((error) => error.message);
  } catch (error) {
    return [String(error?.message || "Metafields could not be saved.")];
  }
}

export async function updateShopifyProduct(product) {
  const id = product.shopify_id;
  if (!id) throw new Error("This product has no Shopify ID yet.");

  const title = String(product.title || "Imported product").slice(0, 255);
  const descriptionHtml = `<p>${String(product.description || "")
    .replace(/\n{2,}/g, "</p><p>")
    .replace(/\n/g, "<br/>")}</p>`;

  const updated = await adminGraphql(
    `mutation ProductUpdate($product: ProductUpdateInput!) {
      productUpdate(product: $product) {
        product { id handle title }
        userErrors { field message }
      }
    }`,
    {
      product: {
        id,
        title,
        descriptionHtml,
        vendor: product.vendor || "DawineStore",
        productType: product.product_type || "",
        tags: (product.tags || []).slice(0, 40),
        seo: { title: product.seo_title || title, description: product.seo_description || "" },
      },
    },
  );

  const errors = updated.productUpdate?.userErrors ?? [];
  if (errors.length) throw new Error(errors.map((error) => error.message).join("; "));
  const saved = updated.productUpdate?.product;
  if (!saved?.id) throw new Error("Shopify did not confirm the update.");

  const warnings = await writeMetafields(saved.id, product.metafields);
  const domain = secrets.get("SHOPIFY_SHOP_DOMAIN");

  return {
    id: saved.id,
    handle: saved.handle,
    title: saved.title,
    url: domain ? `https://${domain}/products/${saved.handle}` : "",
    warnings,
  };
}
import { adminGraphql, getProductsByHandles, getShopInfo, listCollections, listProducts } from "@/lib/shopify.server";

const STOP = new Set(
  "a an and any are available can could cost do does find for from get have hello hey hi how i in is it like look looking me much my of on or please price see show some tell than thank thanks the there this to want was what when where which who why will with would you your about help need my store shipping ship order orders product products item items delivery delivered return refund size sizes".split(
    " ",
  ),
);

const REPLY_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "The answer to the shopper, plain text, at most 80 words." },
    product_handles: {
      type: "array",
      items: { type: "string" },
      description: "Up to 3 product handles from the catalog list worth showing.",
    },
    collection_handles: {
      type: "array",
      items: { type: "string" },
      description: "Up to 2 collection handles from the collection list worth linking.",
    },
  },
  required: ["reply", "product_handles", "collection_handles"],
};

export function extractUrl(text) {
  const match = String(text || "").match(/https?:\/\/[^\s<>"')]+/i);
  return match ? match[0] : null;
}

async function readLink(url) {
  try {
    const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; DawineStoreSupport/1.0)" } });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") || "";
    if (!type.includes("text/html") && !type.includes("text/plain")) return null;
    const body = (await response.text()).slice(0, 160000);
    const text = body
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text ? text.slice(0, 2500) : null;
  } catch {
    return null;
  }
}

function keywords(message) {
  const words = String(message || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
  return [...new Set(words)].slice(0, 4);
}

async function searchCatalog(words) {
  if (!words.length) return [];
  const attempts = [words.join(" "), ...[...words].sort((a, b) => b.length - a.length)];
  const seen = new Set();
  for (const attempt of attempts) {
    if (!attempt || seen.has(attempt)) continue;
    seen.add(attempt);
    const found = await listProducts({ first: 6, query: attempt }).catch(() => ({ products: [] }));
    if (found.products?.length) return found.products;
  }
  return [];
}

async function recentOrders(email) {
  if (!email) return [];
  try {
    const data = await adminGraphql(
      `query($q: String!) {
        orders(first: 3, query: $q, sortKey: CREATED_AT, reverse: true) {
          nodes {
            name
            createdAt
            displayFinancialStatus
            displayFulfillmentStatus
            totalPriceSet { shopMoney { amount currencyCode } }
            lineItems(first: 3) { nodes { title quantity } }
          }
        }
      }`,
      { q: `email:${email}` },
    );
    return (data.orders?.nodes ?? []).map((order) => ({
      name: order.name,
      placed: String(order.createdAt || "").slice(0, 10),
      payment: order.displayFinancialStatus,
      fulfillment: order.displayFulfillmentStatus,
      total: `${order.totalPriceSet?.shopMoney?.amount ?? ""} ${order.totalPriceSet?.shopMoney?.currencyCode ?? ""}`.trim(),
      items: (order.lineItems?.nodes ?? []).map((item) => `${item.quantity}x ${item.title}`).join(", "),
    }));
  } catch {
    return [];
  }
}

function priceLabel(product) {
  return `${Number(product.price || 0).toFixed(2)} ${product.currency || "USD"}`;
}

export async function answerSupportQuestion({ message, history = [], user, wishlist = [], base44 }) {
  const [shop, collections] = await Promise.all([
    getShopInfo().catch(() => ({ name: "DawineStore", domain: null })),
    listCollections({ first: 12 }).catch(() => []),
  ]);

  const words = keywords(message);
  let catalog = await searchCatalog(words);
  const searchMatched = catalog.length > 0;
  if (!searchMatched) {
    const fallback = await listProducts({ first: 8, sortKey: "BEST_SELLING" }).catch(() => ({ products: [] }));
    catalog = fallback.products ?? [];
  }

  const link = extractUrl(message);
  const [linkContent, orders] = await Promise.all([
    link ? readLink(link) : Promise.resolve(null),
    recentOrders(user?.email),
  ]);

  const catalogLines = catalog
    .map((product) => `- ${product.handle} | ${product.title} | ${priceLabel(product)} | ${product.type || "apparel"}`)
    .join("\n");

  const collectionLines = collections.map((collection) => `- ${collection.handle} | ${collection.title}`).join("\n");

  const orderLines = orders.length
    ? orders
        .map((order) => `- ${order.name} placed ${order.placed} | payment ${order.payment} | ${order.fulfillment} | ${order.total} | ${order.items}`)
        .join("\n")
    : "none found for this account";

  const conversation = history
    .slice(-8)
    .map((entry) => `${entry.role === "user" ? "Shopper" : "Assistant"}: ${String(entry.content || "").slice(0, 300)}`)
    .join("\n");

  const prompt = `You are the DawineStore customer service assistant. Answer in the shopper's language. Keep it warm, factual and under 80 words. Plain text only, no markdown.

STORE
name: ${shop.name}
site: ${shop.domain || "DawineStore"}
shipping: free standard shipping on US orders over $75, flat rate below; orders ship within 1-2 business days.
returns: 30 days from delivery on unworn items with tags.
checkout: secure Shopify checkout; every order is confirmed and tracked in the shopper's Shopify account.

SHOPPER
name: ${user?.full_name || user?.email || "guest"}
email: ${user?.email || "unknown"}
wishlist: ${wishlist.length ? wishlist.slice(0, 10).join(", ") : "empty"}
recent orders:
${orderLines}

CATALOG (only these handles may be recommended)
${catalogLines || "- none"}

COLLECTIONS
${collectionLines || "- none"}

LINK CONTENT (sent by the shopper)
${linkContent || "none"}

CONVERSATION SO FAR
${conversation || "none"}

SHOPPER MESSAGE
${message}

RULES
- Answer the question first, then optionally recommend up to 3 catalog products (exact handles) and up to 2 collections (exact handles).
- Never invent products, prices, tracking numbers, order statuses or delivery dates.
- Never say the store does not carry a category. If the catalog list is not an exact match, offer the closest items and suggest searching the site.
- If the issue needs a person, tell them to tap "Leave A Message" and an agent replies within 24 hours.
Return JSON with reply, product_handles and collection_handles.`;

  const raw = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: REPLY_SCHEMA });
  let parsed = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { reply: raw };
    }
  }

  const reply = String(parsed?.reply || "").trim().slice(0, 900) || "I'm sorry, I could not answer that. Please leave a message and an agent will reply within 24 hours.";

  const allowedHandles = new Set(catalog.map((product) => product.handle));
  let handles = (Array.isArray(parsed?.product_handles) ? parsed.product_handles : []).filter((handle) => allowedHandles.has(handle));
  handles = [...new Set(handles)].slice(0, 3);
  if (!handles.length && searchMatched) handles = catalog.slice(0, 2).map((product) => product.handle);

  const allowedCollections = new Map(collections.map((collection) => [collection.handle, collection]));
  const pickedCollections = (Array.isArray(parsed?.collection_handles) ? parsed.collection_handles : [])
    .filter((handle) => allowedCollections.has(handle))
    .slice(0, 2)
    .map((handle) => allowedCollections.get(handle));

  const products = handles.length ? await getProductsByHandles(handles).catch(() => []) : [];

  return { reply, products, collections: pickedCollections };
}
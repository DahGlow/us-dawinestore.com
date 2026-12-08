import { secrets } from "base44:runtime";
import { getRequest } from "@tanstack/react-start/server";
import { env } from "cloudflare:workers";

const API_VERSION = "2026-07";

function shopDomain() {
  return env.SHOPIFY_SHOP_DOMAIN || secrets.get("SHOPIFY_SHOP_DOMAIN");
}

export function shopifyConfigured() {
  return Boolean(shopDomain() && secrets.get("SHOPIFY_STOREFRONT_TOKEN"));
}

export async function storefront(query, variables = {}) {
  const domain = shopDomain();
  const token = secrets.get("SHOPIFY_STOREFRONT_TOKEN");
  if (!domain || !token) throw new Error("Shopify storefront is not configured yet.");

  const response = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const body = await response.json().catch(() => ({}));
  if (body.errors?.length) throw new Error(body.errors[0].message);
  if (!response.ok) throw new Error("Shopify request failed");
  return body.data ?? {};
}

const PRODUCT_CARD = `
  id
  title
  handle
  productType
  vendor
  tags
  options { name values }
  featuredImage { url altText }
  priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
  compareAtPriceRange { minVariantPrice { amount currencyCode } }
  variants(first: 20) { nodes { id availableForSale } }
`;

function mapProduct(node) {
  const min = node.priceRange?.minVariantPrice;
  const compare = node.compareAtPriceRange?.minVariantPrice;
  const compareAmount = compare && Number(compare.amount) > Number(min?.amount) ? compare.amount : null;
  const variants = node.variants?.nodes ?? [];

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    type: node.productType || "",
    vendor: node.vendor || "",
    tags: node.tags ?? [],
    options: (node.options ?? []).map((option) => ({ name: option.name, values: option.values ?? [] })),
    image: node.featuredImage?.url || null,
    tags: node.tags ?? [],
    options: (node.options ?? []).map((option) => ({ name: option.name, values: option.values ?? [] })),
    price: min?.amount || "0",
    compareAt: compareAmount,
    currency: min?.currencyCode || "USD",
    available: variants.some((variant) => variant.availableForSale),
    variantId: (variants.find((variant) => variant.availableForSale) || variants[0])?.id || null,
  };
}

export async function listProducts({ first = 24, after = null, query = null, sortKey = null, reverse = false } = {}) {
  const data = await storefront(
    `query Products($first: Int!, $after: String, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
      products(first: $first, after: $after, query: $query, sortKey: $sortKey, reverse: $reverse) {
        pageInfo { hasNextPage endCursor }
        nodes { ${PRODUCT_CARD} }
      }
    }`,
    { first, after, query, sortKey, reverse },
  );

  return {
    products: (data.products?.nodes ?? []).map(mapProduct),
    hasNext: Boolean(data.products?.pageInfo?.hasNextPage),
    endCursor: data.products?.pageInfo?.endCursor ?? null,
  };
}

export async function getProduct(handle) {
  const data = await storefront(
    `query Product($handle: String!) {
      product(handle: $handle) {
        id
        title
        handle
        productType
        vendor
        description
        descriptionHtml
        featuredImage { url altText }
        images(first: 8) { nodes { url altText } }
        options { name values }
        priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
        compareAtPriceRange { minVariantPrice { amount currencyCode } }
        variants(first: 100) {
          nodes {
            id
            title
            availableForSale
            price { amount currencyCode }
            compareAtPrice { amount currencyCode }
            selectedOptions { name value }
          }
        }
      }
    }`,
    { handle },
  );

  const product = data.product;
  if (!product) return null;

  const min = product.priceRange?.minVariantPrice;
  const compare = product.compareAtPriceRange?.minVariantPrice;
  const variants = (product.variants?.nodes ?? []).map((variant) => ({
    id: variant.id,
    title: variant.title,
    available: variant.availableForSale,
    price: variant.price?.amount || min?.amount || "0",
    compareAt: variant.compareAtPrice?.amount || null,
    options: variant.selectedOptions ?? [],
  }));

  return {
    id: product.id,
    handle: product.handle,
    title: product.title,
    type: product.productType || "",
    vendor: product.vendor || "",
    description: product.description || "",
    descriptionHtml: product.descriptionHtml || "",
    images: (product.images?.nodes ?? []).map((image) => ({ url: image.url, alt: image.altText || product.title })),
    image: product.featuredImage?.url || null,
    options: (product.options ?? []).filter((option) => option.values?.length),
    variants,
    price: min?.amount || "0",
    compareAt: compare && Number(compare.amount) > Number(min?.amount) ? compare.amount : null,
    currency: min?.currencyCode || "USD",
    available: variants.some((variant) => variant.available),
  };
}

export async function getProductsByHandles(handles = []) {
  const list = (Array.isArray(handles) ? handles : []).filter(Boolean).slice(0, 6);
  if (!list.length) return [];

  const variables = {};
  const fields = list.map((handle, index) => {
    variables[`h${index}`] = handle;
    return `p${index}: product(handle: $h${index}) { ${PRODUCT_CARD} }`;
  });
  const params = list.map((_, index) => `$h${index}: String!`).join(", ");
  const data = await storefront(`query Products(${params}) { ${fields.join("\n")} }`, variables);
  return list.map((_, index) => data[`p${index}`]).filter(Boolean).map(mapProduct);
}

export async function listCollections({ first = 12 } = {}) {
  const data = await storefront(
    `query Collections($first: Int!) { collections(first: $first) { nodes { handle title } } }`,
    { first },
  );
  return (data.collections?.nodes ?? []).map((node) => ({ handle: node.handle, title: node.title }));
}

export async function getShopInfo() {
  const data = await storefront(`query { shop { name primaryDomain { url } } }`);
  return {
    name: data.shop?.name || "DawineStore",
    domain: data.shop?.primaryDomain?.url || null,
    storefrontConfigured: Boolean(secrets.get("SHOPIFY_STOREFRONT_TOKEN")),
    domainConfigured: Boolean(shopDomain()),
    adminConfigured: adminConfigured(),
  };
}

const CART_FRAGMENT = `
  id
  checkoutUrl
  totalQuantity
  cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
  lines(first: 100) {
    nodes {
      id
      quantity
      cost { totalAmount { amount currencyCode } }
      merchandise {
        ... on ProductVariant {
          id
          title
          price { amount currencyCode }
          image { url altText }
          selectedOptions { name value }
          product { title handle featuredImage { url altText } }
        }
      }
    }
  }
`;

function mapCart(cart) {
  if (!cart) return null;
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    subtotal: cart.cost?.subtotalAmount ?? null,
    total: cart.cost?.totalAmount ?? null,
    lines: (cart.lines?.nodes ?? []).map((line) => ({
      id: line.id,
      quantity: line.quantity,
      variantId: line.merchandise?.id,
      title: line.merchandise?.product?.title || "Item",
      handle: line.merchandise?.product?.handle || null,
      image: line.merchandise?.image?.url || line.merchandise?.product?.featuredImage?.url || null,
      options: (line.merchandise?.selectedOptions ?? []).map((option) => option.value).join(" · "),
      price: line.merchandise?.price ?? null,
      lineTotal: line.cost?.totalAmount ?? null,
    })),
  };
}

export async function getCart(cartId) {
  if (!cartId) return null;
  const data = await storefront(
    `query Cart($id: ID!) { cart(id: $id) { ${CART_FRAGMENT} } }`,
    { id: cartId },
  );
  return mapCart(data.cart);
}

export async function createCart(lines) {
  const data = await storefront(
    `mutation CartCreate($lines: [CartLineInput!]!) {
      cartCreate(input: { lines: $lines }) {
        cart { ${CART_FRAGMENT} }
        userErrors { field message }
      }
    }`,
    { lines },
  );
  if (data.cartCreate?.userErrors?.length) throw new Error(data.cartCreate.userErrors[0].message);
  return mapCart(data.cartCreate?.cart);
}

export async function addCartLines(cartId, lines) {
  const data = await storefront(
    `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { ${CART_FRAGMENT} }
        userErrors { field message }
      }
    }`,
    { cartId, lines },
  );
  if (data.cartLinesAdd?.userErrors?.length) throw new Error(data.cartLinesAdd.userErrors[0].message);
  return mapCart(data.cartLinesAdd?.cart);
}

export async function updateCartLines(cartId, lines) {
  const data = await storefront(
    `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart { ${CART_FRAGMENT} }
        userErrors { field message }
      }
    }`,
    { cartId, lines },
  );
  if (data.cartLinesUpdate?.userErrors?.length) throw new Error(data.cartLinesUpdate.userErrors[0].message);
  return mapCart(data.cartLinesUpdate?.cart);
}

export async function removeCartLines(cartId, lineIds) {
  const data = await storefront(
    `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { ${CART_FRAGMENT} }
        userErrors { field message }
      }
    }`,
    { cartId, lineIds },
  );
  if (data.cartLinesRemove?.userErrors?.length) throw new Error(data.cartLinesRemove.userErrors[0].message);
  return mapCart(data.cartLinesRemove?.cart);
}

export function adminConfigured() {
  return Boolean(secrets.get("SHOPIFY_STOREFRONT_TOKEN") && process.env.BASE44_APP_ID);
}

async function hmacHex(secret, message) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(mac)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Admin API work goes through Base44's signed gateway, never straight to Shopify,
// so the store's admin key never leaves the server.
export async function adminGraphql(query, variables = {}) {
  const secret = secrets.get("SHOPIFY_STOREFRONT_TOKEN");
  const appId = process.env.BASE44_APP_ID;
  if (!secret || !appId) throw new Error("Shopify admin access is not connected yet.");

  const request = getRequest();
  const apiUrl = request?.headers?.get("base44-api-url") || "https://base44.app";
  const state = request?.headers?.get("base44-state");

  const payload = JSON.stringify({ query, variables });
  const timestamp = String(Date.now());
  const headers = {
    "Content-Type": "application/json",
    "x-dawine-timestamp": timestamp,
    "x-dawine-signature": await hmacHex(secret, `${timestamp}.${payload}`),
  };
  if (state) headers["base44-state"] = state;

  const response = await fetch(`${apiUrl}/api/apps/${process.env.BASE44_APP_ID}/functions/shopifyAdmin`, {
    method: "POST",
    headers,
    body: payload,
  });

  const result = await response.json().catch(() => ({}));
  if (result?.error) throw new Error(result.error);
  if (result?.errors?.length) throw new Error(result.errors[0].message);
  if (!response.ok) throw new Error("Shopify admin request failed");
  return result.data ?? {};
}
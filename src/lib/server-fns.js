import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import {
  addCartLines,
  adminGraphql,
  createCart,
  getCart,
  getProduct,
  getShopInfo,
  listProducts,
  removeCartLines,
  shopifyConfigured,
  updateCartLines,
} from "@/lib/shopify.server";

const productFilters = z.object({
  first: z.number().min(1).max(60).optional(),
  after: z.string().nullish(),
  query: z.string().max(120).nullish(),
  sortKey: z.string().max(30).nullish(),
  reverse: z.boolean().optional(),
});

export const listProductsFn = createServerFn({ method: "GET" })
  .validator(productFilters)
  .handler(async ({ data, context }) => {
    try {
      const { guardCatalogRequest } = await import("@/lib/bot-guard.server");
      const guard = await guardCatalogRequest(context.getBase44().asServiceRole, "/catalog/products");
      if (!guard.allowed) {
        throw Object.assign(new Error("Too many requests. Please slow down and try again."), { status: 429 });
      }
    } catch (error) {
      if (error?.status === 429) throw error;
    }
    return listProducts(data);
  });

// Visual search: read the uploaded photo with the vision model, then match the
// catalog on the keywords it returns.
export const visualSearchFn = createServerFn({ method: "POST" })
  .validator(z.object({ fileUrl: z.string().url().max(2000) }))
  .handler(async ({ data, context }) => {
    if (!/^https:\/\/(media\.base44\.com|static\.wixstatic\.com)\//.test(data.fileUrl)) {
      throw Object.assign(new Error("Upload the photo again."), { status: 400 });
    }

    let vision = null;
    try {
      vision = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
        prompt:
          "You are a fashion catalogue matching engine. Look at the photo and describe the garment so a shop search can find similar items. Return a short search phrase of 2 to 5 words using the product type, fabric and style (for example 'rhinestone graphic hoodie' or 'brown satin midi dress'). Do not include colors that are not clearly visible. Also return the broad category and the dominant colors.",
        file_urls: [data.fileUrl],
        response_json_schema: {
          type: "object",
          properties: {
            keywords: { type: "string" },
            category: { type: "string" },
            colors: { type: "array", items: { type: "string" } },
          },
          required: ["keywords"],
        },
      });
    } catch {
      vision = null;
    }

    const keywords = String(vision?.keywords || "").trim().slice(0, 80);
    const page = await listProducts({ first: 24, query: keywords || null });

    return {
      keywords: keywords || "similar styles",
      category: vision?.category || "",
      products: page.products,
    };
  });

export const getProductFn = createServerFn({ method: "GET" })
  .validator(z.object({ handle: z.string().min(1).max(200) }))
  .handler(({ data }) => getProduct(data.handle));

export const getShopInfoFn = createServerFn({ method: "GET" }).handler(() => getShopInfo());

export const getCartFn = createServerFn({ method: "GET" })
  .validator(z.object({ cartId: z.string().min(1).max(200) }))
  .handler(({ data }) => getCart(data.cartId));

const lineInput = z.object({ merchandiseId: z.string().min(1), quantity: z.number().min(1).max(20) });

export const createCartFn = createServerFn({ method: "POST" })
  .validator(z.object({ lines: z.array(lineInput).min(1).max(50) }))
  .handler(({ data }) => createCart(data.lines));

export const addCartLinesFn = createServerFn({ method: "POST" })
  .validator(z.object({ cartId: z.string().min(1), lines: z.array(lineInput).min(1).max(50) }))
  .handler(({ data }) => addCartLines(data.cartId, data.lines));

export const updateCartLineFn = createServerFn({ method: "POST" })
  .validator(z.object({ cartId: z.string().min(1), lineId: z.string().min(1), quantity: z.number().min(0).max(20) }))
  .handler(({ data }) => updateCartLines(data.cartId, [{ id: data.lineId, quantity: data.quantity }]));

export const removeCartLineFn = createServerFn({ method: "POST" })
  .validator(z.object({ cartId: z.string().min(1), lineId: z.string().min(1) }))
  .handler(({ data }) => removeCartLines(data.cartId, [data.lineId]));

export const projectServerFilesFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
    const { serverSourceFiles } = await import("@/lib/project-files.server");
    return serverSourceFiles();
  });

export const pushProjectToGithubFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
    const { pushProjectToGithub } = await import("@/lib/github-push.server");
    return pushProjectToGithub(context.getBase44().asServiceRole);
  });

export const subscribeFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email().max(160).optional(),
      phone: z.string().min(4).max(24).optional(),
      country_code: z.string().max(8).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;

    if (data.email) {
      const email = data.email.toLowerCase();
      const existing = await base44.entities.Subscriber.filter({ email }, { limit: 1 });
      const records = existing?.items ?? existing ?? [];
      if (records.length === 0) await base44.entities.Subscriber.create({ email, source: "footer" });
      return { ok: true };
    }

    if (data.phone) {
      const phone = data.phone.replace(/\D/g, "");
      if (phone.length < 6) throw Object.assign(new Error("Enter a valid phone number."), { status: 400 });
      const existing = await base44.entities.Subscriber.filter({ phone }, { limit: 1 });
      const records = existing?.items ?? existing ?? [];
      if (records.length === 0) {
        await base44.entities.Subscriber.create({
          phone,
          country_code: data.country_code || "",
          source: "footer_whatsapp",
        });
      }
      return { ok: true };
    }

    throw Object.assign(new Error("An email address or phone number is required."), { status: 400 });
  });

// ---- Admin dashboard (store owner only) ----

export const adminOverviewFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });

    const result = {
      configured: shopifyConfigured(),
      orders: [],
      orderCount: 0,
      revenue: null,
      currency: "USD",
      pending: 0,
      error: null,
    };

    try {
      const data = await adminGraphql(
        `query Orders {
          orders(first: 12, sortKey: CREATED_AT, reverse: true) {
            nodes {
              id
              name
              createdAt
              displayFinancialStatus
              displayFulfillmentStatus
              totalPriceSet { shopMoney { amount currencyCode } }
              lineItems(first: 4) { nodes { title quantity } }
            }
          }
          ordersCount: orders(first: 1) { nodes { id } }
        }`,
      );
      const nodes = data.orders?.nodes ?? [];
      result.orders = nodes.map((order) => ({
        id: order.id,
        name: order.name,
        createdAt: order.createdAt,
        payment: order.displayFinancialStatus,
        fulfillment: order.displayFulfillmentStatus,
        amount: order.totalPriceSet?.shopMoney?.amount ?? null,
        currency: order.totalPriceSet?.shopMoney?.currencyCode ?? "USD",
        items: (order.lineItems?.nodes ?? []).map((item) => `${item.quantity}× ${item.title}`).join(", "),
      }));
      result.orderCount = nodes.length;
      result.pending = nodes.filter((order) => order.fulfillment === "UNFULFILLED").length;
      const total = nodes.reduce((sum, order) => sum + Number(order.totalPriceSet?.shopMoney?.amount ?? 0), 0);
      result.revenue = total.toFixed(2);
      result.currency = nodes[0]?.totalPriceSet?.shopMoney?.currencyCode ?? "USD";
    } catch (error) {
      result.error = error?.message || "Shopify admin data is unavailable right now.";
    }

    return result;
  });

// ---- Shopify admin access token (store owner only) ----

function normalizeShopDomain(value) {
  const host = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  if (!host) throw Object.assign(new Error("Enter your shop's myshopify.com domain."), { status: 400 });
  if (!host.endsWith(".myshopify.com")) {
    throw Object.assign(
      new Error("Shopify only issues client-credential tokens on the myshopify.com domain, e.g. your-store.myshopify.com."),
      { status: 400 },
    );
  }
  return host;
}

async function requestAdminToken({ shopDomain, clientId, clientSecret }) {
  const response = await fetch(`https://${shopDomain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload?.access_token) {
    const reason = payload?.error_description || payload?.error || `Shopify returned HTTP ${response.status}.`;
    throw Object.assign(new Error(reason), { status: 400 });
  }
  return payload;
}

async function loadCredentialRecord(base44) {
  const page = await base44.entities.ShopifyCredential.list({ sort: "-created_date", limit: 1 });
  const records = page?.items ?? page ?? [];
  return records[0] ?? null;
}

function describeCredential(record) {
  if (!record) return null;
  return {
    shopDomain: record.shop_domain,
    clientId: record.client_id,
    hasSecret: Boolean(record.client_secret),
    status: record.status || "idle",
    scope: record.scope || "",
    expiresAt: record.expires_at || null,
    lastError: record.last_error || "",
    lastRunAt: record.last_run_at || null,
    tokenHint: record.access_token ? `••••${String(record.access_token).slice(-6)}` : "",
  };
}

export const getShopifyCredentialFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });

    let defaultDomain = "";
    try {
      const shop = await getShopInfo();
      defaultDomain = shop?.domain || "";
    } catch {
      defaultDomain = "";
    }

    const record = await loadCredentialRecord(context.getBase44().asServiceRole);

    let platformAdmin = false;
    let platformError = "";
    try {
      await adminGraphql(`query { shop { name currencyCode } }`);
      platformAdmin = true;
    } catch (error) {
      platformError = error?.message || "Shopify admin API is unavailable.";
    }

    return {
      defaultDomain,
      credential: describeCredential(record),
      platformAdmin,
      platformError,
    };
  });

export const runShopifyTokenFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      shopDomain: z.string().max(200).optional(),
      clientId: z.string().max(200).optional(),
      clientSecret: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
    const base44 = context.getBase44().asServiceRole;

    const existing = await loadCredentialRecord(base44);
    const shopDomain = normalizeShopDomain(data.shopDomain || existing?.shop_domain);
    const clientId = String(data.clientId || existing?.client_id || "").trim();
    const clientSecret = String(data.clientSecret || existing?.client_secret || "").trim();

    if (!clientId || !clientSecret) {
      throw Object.assign(new Error("Client ID and client secret are required."), { status: 400 });
    }

    const runAt = new Date().toISOString();
    let payload;
    try {
      payload = await requestAdminToken({ shopDomain, clientId, clientSecret });
    } catch (error) {
      const failed = {
        shop_domain: shopDomain,
        client_id: clientId,
        status: "failed",
        last_error: error.message,
        last_run_at: runAt,
      };
      if (existing) await base44.entities.ShopifyCredential.update(existing.id, failed);
      else await base44.entities.ShopifyCredential.create({ ...failed, client_secret: clientSecret });
      throw error;
    }

    const expiresAt = payload.expires_in
      ? new Date(Date.now() + Number(payload.expires_in) * 1000).toISOString()
      : null;

    const saved = {
      shop_domain: shopDomain,
      client_id: clientId,
      client_secret: clientSecret,
      access_token: payload.access_token,
      scope: payload.scope || "",
      expires_at: expiresAt,
      status: "connected",
      last_error: "",
      last_run_at: runAt,
    };

    const record = existing
      ? await base44.entities.ShopifyCredential.update(existing.id, saved)
      : await base44.entities.ShopifyCredential.create(saved);

    return describeCredential(record);
  });

export const clearShopifyCredentialFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
    const base44 = context.getBase44().asServiceRole;
    const existing = await loadCredentialRecord(base44);
    if (existing) await base44.entities.ShopifyCredential.delete(existing.id);
    return { ok: true };
  });
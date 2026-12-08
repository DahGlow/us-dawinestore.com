import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { requireAdmin } from "@/lib/import-jobs";
import { buildHandle } from "@/lib/import-jobs";

const variantSchema = z.object({
  size: z.string().max(60).optional(),
  color: z.string().max(60).optional(),
  price: z.number().min(0).max(1000000).optional(),
  compare_at: z.number().min(0).max(1000000).nullable().optional(),
  sku: z.string().max(80).optional(),
  barcode: z.string().max(80).optional(),
  image: z.string().max(1000).optional(),
});

const metafieldSchema = z.object({
  namespace: z.string().min(1).max(60),
  key: z.string().min(1).max(60),
  type: z.string().min(1).max(60),
  value: z.string().max(5000),
  description: z.string().max(300).optional(),
});

const patchSchema = z.object({
  title: z.string().max(300).optional(),
  description: z.string().max(20000).optional(),
  handle: z.string().max(200).optional(),
  vendor: z.string().max(120).optional(),
  product_type: z.string().max(120).optional(),
  category: z.string().max(160).optional(),
  price: z.number().min(0).max(1000000).optional(),
  compare_at: z.number().min(0).max(1000000).nullable().optional(),
  sku: z.string().max(80).optional(),
  seo_title: z.string().max(70).optional(),
  seo_description: z.string().max(320).optional(),
  tags: z.array(z.string().max(60)).max(200).optional(),
  collections: z.array(z.string().max(120)).max(50).optional(),
  images: z.array(z.string().max(1000)).max(20).optional(),
  variants: z.array(variantSchema).max(300).optional(),
  metafields: z.array(metafieldSchema).max(60).optional(),
  status: z.enum(["pending", "fetched", "failed", "ready", "imported", "skipped"]).optional(),
});

export const getImportProductFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const product = await base44.entities.ImportProduct.get(data.id);
    let job = null;
    if (product?.job_id) {
      job = await base44.entities.ImportJob.get(product.job_id).catch(() => null);
    }
    return { product, job: job ? { id: job.id, name: job.name, method: job.method } : null };
  });

export const saveImportProductFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), patch: patchSchema }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const patch = { ...data.patch };

    if (patch.title && !patch.handle) patch.handle = buildHandle(patch.title, "");
    if (patch.compare_at === null) delete patch.compare_at;

    const product = await base44.entities.ImportProduct.update(data.id, patch);
    return { product };
  });

export const validateImportProductFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const product = await base44.entities.ImportProduct.get(data.id);
    const errors = [];
    const warnings = [];

    if (!product.title || product.title.trim().length < 3) errors.push("Add a product title of at least 3 characters.");
    if (!(Number(product.price) > 0)) errors.push("Set a price greater than 0.");
    if (!product.handle || !product.handle.startsWith("dawinestore-")) {
      errors.push("The handle must start with dawinestore-.");
    }
    const images = (product.images || []).filter(Boolean);
    if (images.length === 0) warnings.push("No images yet — Shopify will publish the product without media.");

    const seen = new Set();
    (product.variants || []).forEach((variant, index) => {
      const key = `${variant.size || ""}|${variant.color || ""}`;
      if (seen.has(key)) errors.push(`Variant ${index + 1} repeats the combination ${key.replace("|", " / ")}.`);
      seen.add(key);
      if (variant.compare_at && Number(variant.compare_at) <= Number(variant.price ?? product.price ?? 0)) {
        warnings.push(`Variant ${index + 1} compare-at price is not higher than its price.`);
      }
    });

    (product.metafields || []).forEach((field) => {
      if (!field.namespace || !field.key || !field.type) errors.push("Every metafield needs a namespace, key and type.");
    });

    if (product.status === "imported") warnings.push("This product is already in Shopify — saving again updates the Shopify product.");

    return { errors, warnings, valid: errors.length === 0 };
  });

export const importProductToShopifyFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const product = await base44.entities.ImportProduct.get(data.id);
    if (!product.title || !(Number(product.price) > 0)) {
      throw Object.assign(new Error("Add a title and a price before importing."), { status: 400 });
    }

    const { createShopifyProduct, updateShopifyProduct } = await import("@/lib/import.server");

    try {
      const result = product.shopify_id
        ? await updateShopifyProduct(product)
        : await createShopifyProduct(product);

      const updated = await base44.entities.ImportProduct.update(data.id, {
        status: "imported",
        shopify_id: result.id,
        shopify_url: result.url || product.shopify_url || "",
        handle: result.handle || product.handle,
        error: result.warnings?.length ? result.warnings.join("; ").slice(0, 500) : "",
      });

      if (product.job_id) {
        const imported = await base44.entities.ImportProduct.count({ job_id: product.job_id, status: "imported" });
        await base44.entities.ImportJob.update(product.job_id, { imported: Number(imported) || 0 }).catch(() => {});
      }

      return { product: updated, result };
    } catch (error) {
      const message = String(error?.message || "Shopify import failed").slice(0, 500);
      await base44.entities.ImportProduct.update(data.id, { error: message });
      throw Object.assign(new Error(message), { status: 400 });
    }
  });

export const bulkUpdateImportProductsFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      ids: z.array(z.string()).min(1).max(200),
      patch: patchSchema.omit({ variants: true, metafields: true, images: true }),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    if (Object.keys(data.patch).length === 0) {
      throw Object.assign(new Error("Choose at least one field to change."), { status: 400 });
    }
    await base44.entities.ImportProduct.updateMany({ id: { $in: data.ids } }, { $set: data.patch });
    return { updated: data.ids.length };
  });
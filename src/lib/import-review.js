import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { requireAdmin, jobSummary } from "@/lib/import-jobs";

const patchSchema = z.object({
  title: z.string().max(300).optional(),
  description: z.string().max(20000).optional(),
  price: z.number().min(0).max(1000000).optional(),
  compare_at: z.string().max(40).nullable().optional(),
  vendor: z.string().max(120).optional(),
  product_type: z.string().max(120).optional(),
  category: z.string().max(160).optional(),
  handle: z.string().max(200).optional(),
  sku: z.string().max(80).optional(),
  seo_title: z.string().max(70).optional(),
  seo_description: z.string().max(320).optional(),
  tags: z.array(z.string().max(60)).max(200).optional(),
  sizes: z.array(z.string().max(30)).max(60).optional(),
  colors: z.array(z.string().max(40)).max(40).optional(),
  images: z.array(z.string().max(1000)).max(20).optional(),
});

export const updateImportProductFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), patch: patchSchema }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const patch = { ...data.patch };
    if (patch.price !== undefined) patch.price = Number(patch.price) || 0;
    const product = await base44.entities.ImportProduct.update(data.id, patch);
    return { product };
  });

export const discardImportProductFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    await base44.entities.ImportProduct.update(data.id, { status: "skipped" });
    return { ok: true };
  });

export const exportToShopifyFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ productIds: z.array(z.string()).min(1).max(50) }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const { createShopifyProduct } = await import("@/lib/import.server");
    const results = [];
    const touchedJobs = new Set();

    for (const id of data.productIds) {
      const product = await base44.entities.ImportProduct.get(id);
      if (!product || product.status === "imported") {
        results.push({ id, ok: false, message: "Already imported." });
        continue;
      }
      try {
        const created = await createShopifyProduct(product);
        await base44.entities.ImportProduct.update(id, {
          status: "imported",
          shopify_id: created.id,
          handle: created.handle,
          error: "",
        });
        if (product.job_id) touchedJobs.add(product.job_id);
        results.push({ id, ok: true, shopifyId: created.id, handle: created.handle });
      } catch (error) {
        const message = String(error?.message || "Shopify import failed").slice(0, 500);
        await base44.entities.ImportProduct.update(id, { error: message });
        if (product.job_id) touchedJobs.add(product.job_id);
        results.push({ id, ok: false, message });
      }
    }

    for (const jobId of touchedJobs) {
      const imported = await base44.entities.ImportProduct.count({ job_id: jobId, status: "imported" });
      await base44.entities.ImportJob.update(jobId, { imported: Number(imported) || 0 }).catch(() => {});
    }

    return { results };
  });

export const importCenterOverviewFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = await requireAdmin(context);
    const jobsPage = await base44.entities.ImportJob.list({ sort: "-created_date", limit: 20 });
    const [scraped, imported, failed, waiting] = await Promise.all([
      base44.entities.ImportProduct.count({}),
      base44.entities.ImportProduct.count({ status: "imported" }),
      base44.entities.ImportProduct.count({ status: "failed" }),
      base44.entities.ImportProduct.count({ status: "fetched" }),
    ]);
    const jobs = (jobsPage?.items ?? jobsPage ?? []).map(jobSummary);
    const scrapedCount = Number(scraped) || 0;
    const importedCount = Number(imported) || 0;
    return {
      jobs,
      stats: {
        scraped: scrapedCount,
        imported: importedCount,
        failed: Number(failed) || 0,
        waiting: Number(waiting) || 0,
        jobs: jobs.length,
        successRate: scrapedCount ? Math.round((importedCount / scrapedCount) * 100) : 0,
      },
    };
  });
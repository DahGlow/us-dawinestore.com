import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { dedupeKey, hostOf, isProductUrl, normalizeUrl, slugify } from "@/lib/product-urls";

export async function requireAdmin(context) {
  if (context.user?.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
  return context.getBase44().asServiceRole;
}

async function firecrawlToken(context) {
  const connection = await context.getBase44().asServiceRole.connectors.getConnection("firecrawl");
  if (!connection?.accessToken) throw new Error("Firecrawl is not connected to this app yet.");
  return connection.accessToken;
}

export function keepUnique(list) {
  const seen = new Set();
  return list.filter((item) => {
    const key = dedupeKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function jobSummary(job) {
  return {
    id: job.id,
    name: job.name,
    method: job.method,
    source_url: job.source_url,
    status: job.status,
    discovered: job.discovered || 0,
    fetched: job.fetched || 0,
    failed: job.failed || 0,
    imported: job.imported || 0,
    cursor: job.cursor || 0,
    total: (job.queue || []).length,
    error: job.error || "",
    started_at: job.started_at || job.created_date,
    finished_at: job.finished_at || null,
  };
}

export function buildHandle(title, sourceUrl) {
  return `dawinestore-${slugify(title) || slugify(sourceUrl) || "product"}`.slice(0, 200);
}

export const createImportJobFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      method: z.enum(["store", "collection", "product", "bulk"]),
      sourceUrl: z.string().min(4).max(2000),
      urls: z.array(z.string().min(4).max(2000)).max(500).optional(),
      collections: z.array(z.string().max(2000)).max(20).optional(),
      count: z.number().min(10).max(500).default(25),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
    const base44 = context.getBase44().asServiceRole;
    const sourceUrl = normalizeUrl(data.sourceUrl);
    let queue = [];

    if (data.method === "product" || data.method === "bulk") {
      const raw = data.method === "bulk" ? data.urls || [] : [data.sourceUrl];
      queue = keepUnique(raw.map(normalizeUrl).filter(isProductUrl));
      if (data.method === "bulk" && queue.length < 5) {
        throw Object.assign(new Error("Add at least 5 valid product URLs, one per line."), { status: 400 });
      }
      if (queue.length === 0) {
        throw Object.assign(new Error("That does not look like a product page URL."), { status: 400 });
      }
    } else {
      const token = await firecrawlToken(context);
      const { discoverProductUrls } = await import("@/lib/import.server");
      const targets =
        data.method === "collection" && data.collections?.length ? data.collections : [sourceUrl];
      const collected = [];
      for (const target of targets) {
        const found = await discoverProductUrls(token, target, data.count);
        collected.push(...found);
        if (collected.length >= data.count) break;
      }
      queue = keepUnique(collected).slice(0, data.count);
      if (queue.length === 0) {
        throw Object.assign(new Error("No product pages were found at that address."), { status: 400 });
      }
    }

    const job = await base44.entities.ImportJob.create({
      name: `${data.method} import · ${hostOf(sourceUrl) || "source"}`,
      method: data.method,
      source_url: sourceUrl,
      collections: data.collections || [],
      requested_count: data.count,
      status: "running",
      discovered: queue.length,
      queue,
      cursor: 0,
      started_at: new Date().toISOString(),
    });

    return { job: jobSummary(job) };
  });

export const runImportJobFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ jobId: z.string(), batch: z.number().min(1).max(5).default(3) }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const job = await base44.entities.ImportJob.get(data.jobId);
    if (job.status !== "running") return { job: jobSummary(job) };

    const queue = job.queue || [];
    const cursor = job.cursor || 0;
    const batch = queue.slice(cursor, cursor + data.batch);

    if (batch.length === 0) {
      const done = await base44.entities.ImportJob.update(job.id, {
        status: "completed",
        finished_at: new Date().toISOString(),
      });
      return { job: jobSummary(done) };
    }

    const token = await firecrawlToken(context);
    const { scrapeProduct } = await import("@/lib/import.server");
    let fetched = job.fetched || 0;
    let failed = job.failed || 0;

    for (const url of batch) {
      const existing = await base44.entities.ImportProduct.filter(
        { job_id: job.id, source_url: url },
        { limit: 1 },
      );
      const found = existing?.items ?? existing ?? [];
      const row =
        found[0] ||
        (await base44.entities.ImportProduct.create({
          job_id: job.id,
          source_url: url,
          source_store: hostOf(url),
          status: "pending",
          currency: "USD",
        }));

      try {
        const record = await scrapeProduct(token, url);
        await base44.entities.ImportProduct.update(row.id, {
          ...record,
          handle: buildHandle(record.title, url),
          status: "fetched",
          error: "",
        });
        fetched += 1;
      } catch (error) {
        await base44.entities.ImportProduct.update(row.id, {
          status: "failed",
          error: String(error?.message || "Scrape failed").slice(0, 500),
          retry_count: (row.retry_count || 0) + 1,
        });
        failed += 1;
      }
    }

    const nextCursor = cursor + batch.length;
    const finished = nextCursor >= queue.length;
    const updated = await base44.entities.ImportJob.update(job.id, {
      cursor: nextCursor,
      fetched,
      failed,
      ...(finished ? { status: "completed", finished_at: new Date().toISOString() } : {}),
    });

    return { job: jobSummary(updated) };
  });

export const setJobStatusFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ jobId: z.string(), status: z.enum(["running", "paused", "stopped"]) }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const job = await base44.entities.ImportJob.update(data.jobId, { status: data.status });
    return { job: jobSummary(job) };
  });

export const getImportJobFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ jobId: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const job = await base44.entities.ImportJob.get(data.jobId);
    const products = await base44.entities.ImportProduct.filter(
      { job_id: data.jobId },
      { sort: "created_date", limit: 500 },
    );
    return { job: jobSummary(job), products: products?.items ?? products ?? [] };
  });

export const retryFailedFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ jobId: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const job = await base44.entities.ImportJob.get(data.jobId);
    const failedRows = await base44.entities.ImportProduct.filter(
      { job_id: data.jobId, status: "failed" },
      { limit: 200 },
    );
    const rows = failedRows?.items ?? failedRows ?? [];
    if (rows.length === 0) return { requeued: 0 };

    await base44.entities.ImportProduct.updateMany(
      { job_id: data.jobId, status: "failed" },
      { $set: { status: "pending" } },
    );

    const kept = (job.queue || []).slice(0, job.cursor || 0);
    await base44.entities.ImportJob.update(data.jobId, {
      queue: keepUnique([...kept, ...rows.map((row) => row.source_url)]),
      failed: Math.max(0, (job.failed || 0) - rows.length),
      status: "running",
      finished_at: null,
    });

    return { requeued: rows.length };
  });
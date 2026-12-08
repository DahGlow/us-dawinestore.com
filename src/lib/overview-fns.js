import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { requireAdmin, jobSummary } from "@/lib/import-jobs";
import { adminGraphql } from "@/lib/shopify.server";

function rows(page) {
  return page?.items ?? page ?? [];
}

async function safeCount(base44, query) {
  try {
    return Number(await base44.entities.ImportProduct.count(query)) || 0;
  } catch {
    return 0;
  }
}

async function safeAggregate(entity, options) {
  try {
    const result = await entity.aggregate(options);
    return result?.rows ?? [];
  } catch {
    return [];
  }
}

async function shopifyStats(since) {
  const stats = {
    products: null,
    orders: null,
    customers: null,
    revenue: null,
    revenueOrders: 0,
    currency: "USD",
    recentOrders: [],
    error: null,
  };

  try {
    const query = since ? `created_at:>='${since}'` : null;
    const data = await adminGraphql(
      `query Overview($q: String) {
        productsCount { count }
        customersCount { count }
        ordersCount(query: $q) { count }
        orders(first: 50, sortKey: CREATED_AT, reverse: true, query: $q) {
          nodes {
            id
            name
            createdAt
            displayFulfillmentStatus
            displayFinancialStatus
            totalPriceSet { shopMoney { amount currencyCode } }
          }
        }
      }`,
      { q: query },
    );

    const nodes = data.orders?.nodes ?? [];
    const total = nodes.reduce((sum, order) => sum + Number(order.totalPriceSet?.shopMoney?.amount ?? 0), 0);

    stats.products = Number(data.productsCount?.count ?? 0);
    stats.customers = Number(data.customersCount?.count ?? 0);
    stats.orders = Number(data.ordersCount?.count ?? 0);
    stats.revenue = total.toFixed(2);
    stats.revenueOrders = nodes.length;
    stats.currency = nodes[0]?.totalPriceSet?.shopMoney?.currencyCode ?? "USD";
    stats.recentOrders = nodes.slice(0, 6).map((order) => ({
      id: order.id,
      name: order.name,
      createdAt: order.createdAt,
      fulfillment: order.displayFulfillmentStatus,
      payment: order.displayFinancialStatus,
      amount: order.totalPriceSet?.shopMoney?.amount ?? null,
      currency: order.totalPriceSet?.shopMoney?.currencyCode ?? "USD",
    }));
  } catch (error) {
    stats.error = error?.message || "Shopify data is unavailable right now.";
  }

  return stats;
}

export const overviewDashboardFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ days: z.number().min(1).max(365).default(30) }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const sinceDate = new Date(Date.now() - data.days * 86400000);
    const since = sinceDate.toISOString();

    const [
      jobsPage,
      recentProducts,
      recentJobs,
      securityPage,
      total,
      imported,
      failed,
      awaitingReview,
      pending,
    ] = await Promise.all([
      base44.entities.ImportJob.list({ sort: "-created_date", limit: 25 }),
      base44.entities.ImportProduct.list({ sort: "-updated_date", limit: 15 }),
      base44.entities.ImportJob.list({ sort: "-created_date", limit: 8 }),
      base44.entities.SecurityEvent.list({ sort: "-created_date", limit: 8 }).catch(() => ({ items: [] })),
      safeCount(base44, {}),
      safeCount(base44, { status: "imported" }),
      safeCount(base44, { status: "failed" }),
      safeCount(base44, { status: { $in: ["fetched", "ready"] } }),
      safeCount(base44, { status: "pending" }),
    ]);

    const jobs = rows(jobsPage).map(jobSummary);

    const [byStore, byMethod, byStatus, daily] = await Promise.all([
      safeAggregate(base44.entities.ImportProduct, { groupBy: "source_store" }),
      safeAggregate(base44.entities.ImportJob, { groupBy: "method" }),
      safeAggregate(base44.entities.ImportProduct, { groupBy: "status" }),
      safeAggregate(base44.entities.ImportProduct, {
        query: { created_date: { $gte: since } },
        dateBucket: { field: "created_date", unit: "day" },
      }),
    ]);

    const activity = [];
    rows(recentProducts).forEach((product) => {
      const at = product.updated_date || product.created_date;
      const map = {
        imported: { type: "imported", title: "Imported to Shopify", status: "success" },
        failed: { type: "failed", title: "Import failed", status: "error" },
        fetched: { type: "discovered", title: "Product scraped", status: "info" },
        ready: { type: "ready", title: "Ready for review", status: "info" },
        skipped: { type: "skipped", title: "Discarded", status: "muted" },
        pending: { type: "queued", title: "Queued for scraping", status: "muted" },
      };
      const meta = map[product.status] || map.pending;
      activity.push({
        id: `product-${product.id}`,
        at,
        kind: meta.type,
        status: meta.status,
        title: meta.title,
        subject: product.title || product.source_url,
        detail: product.error || product.source_store || "",
        productId: product.id,
      });
    });
    rows(recentJobs).forEach((job) => {
      activity.push({
        id: `job-${job.id}`,
        at: job.finished_at || job.started_at || job.created_date,
        kind: "job",
        status: job.status === "failed" ? "error" : job.status === "running" ? "info" : "muted",
        title: `Import job ${job.status}`,
        subject: job.name || job.source_url,
        detail: `${job.imported || 0} imported · ${job.failed || 0} failed`,
        jobId: job.id,
      });
    });
    rows(securityPage).forEach((event) => {
      activity.push({
        id: `security-${event.id}`,
        at: event.occurred_at || event.created_date,
        kind: "security",
        status: event.type === "blocked" || event.type === "bot_detected" ? "error" : "info",
        title: `Security · ${String(event.type || "").replace(/_/g, " ")}`,
        subject: event.ip || "",
        detail: event.path || event.detail || "",
      });
    });

    activity.sort((a, b) => new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime());

    const shop = await shopifyStats(since.slice(0, 10));

    return {
      range: { days: data.days, since },
      jobs,
      stats: {
        total,
        imported,
        failed,
        awaitingReview,
        pending,
        successRate: total ? Math.round((imported / total) * 100) : 0,
        jobsRunning: jobs.filter((job) => job.status === "running").length,
        jobsPaused: jobs.filter((job) => job.status === "paused").length,
        jobsCompleted: jobs.filter((job) => job.status === "completed").length,
      },
      charts: {
        daily: daily
          .map((row) => ({ date: row.created_date || row.date, count: Number(row.count) || 0 }))
          .sort((a, b) => String(a.date).localeCompare(String(b.date))),
        byStore: byStore
          .map((row) => ({ name: row.source_store || "Unknown source", count: Number(row.count) || 0 }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6),
        byMethod: byMethod.map((row) => ({ name: row.method || "unknown", count: Number(row.count) || 0 })),
        byStatus: byStatus.map((row) => ({ name: row.status || "pending", count: Number(row.count) || 0 })),
      },
      activity: activity.slice(0, 30),
      shop,
    };
  });

export const overviewJobDetailFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ jobId: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const [job, failedProducts] = await Promise.all([
      base44.entities.ImportJob.get(data.jobId),
      base44.entities.ImportProduct.filter({ job_id: data.jobId, status: "failed" }, { limit: 20 }),
    ]);
    return {
      job: jobSummary(job),
      failures: rows(failedProducts).map((product) => ({
        id: product.id,
        title: product.title || product.source_url,
        error: product.error || "Unknown error",
        retry_count: product.retry_count || 0,
      })),
    };
  });
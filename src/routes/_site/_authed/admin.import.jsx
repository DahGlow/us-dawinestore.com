import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ImportForm } from "@/components/admin/ImportForm";
import { ImportResults } from "@/components/admin/ImportResults";
import {
  createImportJobFn,
  getImportJobFn,
  retryFailedFn,
  runImportJobFn,
  setJobStatusFn,
} from "@/lib/import-jobs";
import { importCenterOverviewFn } from "@/lib/import-review";

export const Route = createFileRoute("/_site/_authed/admin/import")({
  head: () => ({ meta: [{ title: "Product import — DawineStore admin" }] }),
  component: ImportCenter,
});

function ImportCenter() {
  const [job, setJob] = useState(null);
  const [products, setProducts] = useState([]);
  const [overview, setOverview] = useState(null);
  const [starting, setStarting] = useState(false);

  const createJob = useServerFn(createImportJobFn);
  const runJob = useServerFn(runImportJobFn);
  const getJob = useServerFn(getImportJobFn);
  const setStatus = useServerFn(setJobStatusFn);
  const retry = useServerFn(retryFailedFn);
  const loadOverview = useServerFn(importCenterOverviewFn);

  const refreshOverview = useCallback(async () => {
    try {
      setOverview(await loadOverview());
    } catch {
      setOverview(null);
    }
  }, [loadOverview]);

  useEffect(() => {
    refreshOverview();
  }, [refreshOverview]);

  const openJob = useCallback(
    async (jobId) => {
      const result = await getJob({ data: { jobId } });
      setJob(result.job);
      setProducts(result.products);
      return result.job;
    },
    [getJob],
  );

  const jobId = job?.id;
  const jobStatus = job?.status;
  const jobCursor = job?.cursor;

  // Each tick scrapes one small batch, so a pause, a refresh or a closed tab
  // never loses work: the queue and cursor live on the job record.
  useEffect(() => {
    if (!jobId || jobStatus !== "running") return undefined;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        await runJob({ data: { jobId, batch: 3 } });
        if (cancelled) return;
        await openJob(jobId);
        await refreshOverview();
      } catch (error) {
        if (!cancelled) toast.error(error?.message || "Scraping stopped unexpectedly.");
      }
    }, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [jobId, jobStatus, jobCursor, runJob, openJob, refreshOverview]);

  const start = async (payload) => {
    setStarting(true);
    try {
      const result = await createJob({ data: payload });
      setProducts([]);
      setJob(result.job);
      await refreshOverview();
      toast.success(`${result.job.discovered} product URL${result.job.discovered === 1 ? "" : "s"} queued.`);
    } catch (error) {
      toast.error(error?.message || "Could not start that import.");
    } finally {
      setStarting(false);
    }
  };

  const changeStatus = async (status) => {
    try {
      const result = await setStatus({ data: { jobId: job.id, status } });
      setJob(result.job);
      await refreshOverview();
    } catch (error) {
      toast.error(error?.message || "Could not update the job.");
    }
  };

  const retryFailures = async () => {
    try {
      const result = await retry({ data: { jobId: job.id } });
      toast.success(result.requeued ? `${result.requeued} products re-queued.` : "No failed products to retry.");
      await openJob(job.id);
    } catch (error) {
      toast.error(error?.message || "Could not retry those products.");
    }
  };

  const progress = job?.total ? Math.min(100, Math.round((job.cursor / job.total) * 100)) : 0;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[19px] font-black tracking-[-0.01em]">Product Scraper &amp; Import Center</h1>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Scrape any store with Firecrawl, review every field, then create the products in Shopify.
        </p>
      </div>

      {overview ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Scraped", value: overview.stats.scraped },
            { label: "Imported", value: overview.stats.imported },
            { label: "Waiting", value: overview.stats.waiting },
            { label: "Failed", value: overview.stats.failed },
            { label: "Jobs", value: overview.stats.jobs },
            { label: "Success", value: `${overview.stats.successRate}%` },
          ].map((card) => (
            <div key={card.label} className="border border-border bg-card px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{card.label}</p>
              <p className="text-[16px] font-black">{card.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      <ImportForm onSubmit={start} busy={starting} />

      {job ? (
        <section className="border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[13px] font-bold">{job.name}</p>
              <p className="text-[11px] text-muted-foreground">
                {job.status} · {job.cursor}/{job.total} processed · {job.fetched} fetched · {job.failed} failed ·{" "}
                {job.imported} imported
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {job.status === "running" ? (
                <button
                  type="button"
                  onClick={() => changeStatus("paused")}
                  className="border border-border px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  Pause
                </button>
              ) : null}
              {job.status === "paused" ? (
                <button
                  type="button"
                  onClick={() => changeStatus("running")}
                  className="border border-border px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  Resume
                </button>
              ) : null}
              {job.status === "running" || job.status === "paused" ? (
                <button
                  type="button"
                  onClick={() => changeStatus("stopped")}
                  className="border border-border px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  Stop
                </button>
              ) : null}
              <button
                type="button"
                onClick={retryFailures}
                className="inline-flex items-center gap-1 border border-border px-2.5 py-1.5 text-[11px] font-semibold"
              >
                <RotateCcw className="h-3 w-3" /> Retry failed
              </button>
              <button
                type="button"
                onClick={() => openJob(job.id)}
                className="inline-flex items-center gap-1 border border-border px-2.5 py-1.5 text-[11px] font-semibold"
              >
                <RefreshCw className="h-3 w-3" /> Refresh
              </button>
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full bg-muted">
            <div className="h-full bg-foreground transition-all" style={{ width: `${progress}%` }} />
          </div>

          <div className="mt-4">
            <ImportResults products={products} onChanged={() => openJob(job.id)} />
          </div>
        </section>
      ) : null}

      {overview?.jobs?.length ? (
        <section className="border border-border bg-card">
          <h2 className="border-b border-border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em]">
            Import history
          </h2>
          <ul className="divide-y divide-border">
            {overview.jobs.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => openJob(item.id)}
                  className="min-w-0 flex-1 truncate text-left font-semibold"
                >
                  {item.name}
                </button>
                <span className="text-muted-foreground">{item.status}</span>
                <span className="text-muted-foreground">
                  {item.fetched}/{item.discovered} fetched
                </span>
                <span className="text-muted-foreground">{item.imported} imported</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
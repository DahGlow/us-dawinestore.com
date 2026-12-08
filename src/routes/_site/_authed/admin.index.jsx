import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AlertTriangle, Radio } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { overviewDashboardFn, overviewJobDetailFn } from "@/lib/overview-fns";
import { retryFailedFn, setJobStatusFn } from "@/lib/import-jobs";
import { RangeTabs } from "@/components/admin/overview/RangeTabs";
import { StatsGrid } from "@/components/admin/overview/StatsGrid";
import { ImportCharts } from "@/components/admin/overview/ImportCharts";
import { JobsTable } from "@/components/admin/overview/JobsTable";
import { ActivityFeed } from "@/components/admin/overview/ActivityFeed";

export const Route = createFileRoute("/_site/_authed/admin/")({
  validateSearch: (search) => ({ days: search.days ? Number(search.days) : undefined }),
  loaderDeps: ({ search }) => ({ days: search.days ?? 30 }),
  loader: ({ deps }) => overviewDashboardFn({ data: { days: deps.days } }),
  component: AdminOverview,
});

function AdminOverview() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const days = search.days ?? 30;
  const navigate = useNavigate();
  const router = useRouter();
  const setStatus = useServerFn(setJobStatusFn);
  const retry = useServerFn(retryFailedFn);
  const jobDetail = useServerFn(overviewJobDetailFn);
  const [busyId, setBusyId] = useState("");
  const [failures, setFailures] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    const schedule = () => {
      if (timer.current) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        router.invalidate();
      }, 1500);
    };
    const unsubscribeJobs = base44.entities.ImportJob.subscribe(schedule);
    const unsubProducts = base44.entities.ImportProduct.subscribe(schedule);
    return () => {
      [unsubscribeJobs, unsubProducts].forEach((unsubscribe) => {
        if (typeof unsubscribe === "function") unsubscribe();
      });
      if (timer.current) clearTimeout(timer.current);
    };
  }, [router]);

  const changeStatus = useCallback(
    async (jobId, status) => {
      setBusyId(jobId);
      try {
        await setStatus({ data: { jobId, status } });
        toast.success(`Job ${status}.`);
        await router.invalidate();
      } catch (error) {
        toast.error(error?.message || "Could not update the job.");
      } finally {
        setBusyId("");
      }
    },
    [router, setStatus],
  );

  const retryJob = useCallback(
    async (jobId) => {
      setBusyId(jobId);
      try {
        const result = await retry({ data: { jobId } });
        toast.success(result.requeued ? `${result.requeued} products re-queued.` : "Nothing to retry.");
        await router.invalidate();
      } catch (error) {
        toast.error(error?.message || "Could not retry the failed products.");
      } finally {
        setBusyId("");
      }
    },
    [retry, router],
  );

  const showDetails = useCallback(
    async (jobId) => {
      try {
        setFailures(await jobDetail({ data: { jobId } }));
      } catch (error) {
        toast.error(error?.message || "Could not load the job errors.");
      }
    },
    [jobDetail],
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-black tracking-[-0.02em]">Overview</h1>
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Radio className="h-3 w-3 text-emerald-500" /> Live import jobs, store activity and Shopify figures.
          </p>
        </div>
        <RangeTabs days={days} onChange={(next) => navigate({ search: { days: next } })} />
      </div>

      {data.shop.error ? (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-border bg-card p-3 text-[11px] text-muted-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-price" />
          <p>{data.shop.error}</p>
        </div>
      ) : null}

      <div className="mt-4">
        <StatsGrid stats={data.stats} shop={data.shop} />
      </div>

      <div className="mt-4">
        <ImportCharts charts={data.charts} />
      </div>

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Import jobs</h2>
          <span className="text-[10px] text-muted-foreground">{data.jobs.length} shown</span>
        </div>
        <JobsTable
          jobs={data.jobs}
          busyId={busyId}
          onStatus={changeStatus}
          onRetry={retryJob}
          onDetails={showDetails}
        />
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 text-[12px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Live activity</h2>
          <ActivityFeed items={data.activity} />
        </section>

        <section>
          <h2 className="mb-2 text-[12px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Recent orders</h2>
          {data.shop.recentOrders.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-center text-[11px] text-muted-foreground">
              No orders in this range yet.
            </div>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {data.shop.recentOrders.map((order) => (
                <li key={order.id} className="flex items-center gap-3 px-4 py-2.5 text-[11px]">
                  <span className="font-semibold">{order.name}</span>
                  <span className="text-muted-foreground">{order.fulfillment || "—"}</span>
                  <span className="ml-auto font-mono font-semibold">
                    {order.amount} {order.currency}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {failures ? (
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Failed products · {failures.job.name}
                </p>
                <button
                  type="button"
                  onClick={() => setFailures(null)}
                  className="text-[10px] font-semibold text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>
              {failures.failures.length === 0 ? (
                <p className="mt-2 text-[11px] text-muted-foreground">No failed products on this job.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {failures.failures.map((row) => (
                    <li key={row.id} className="text-[11px]">
                      <p className="truncate font-semibold">{row.title}</p>
                      <p className="text-price">{row.error}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
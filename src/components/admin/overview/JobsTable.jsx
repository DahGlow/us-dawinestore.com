import { Link } from "@tanstack/react-router";
import { AlertTriangle, ExternalLink, Loader2, Pause, Play, RefreshCw, Square, Trash2 } from "lucide-react";

const STATUS_TONE = {
  running: "bg-emerald-500/15 text-emerald-500",
  paused: "bg-amber-500/15 text-amber-500",
  stopped: "bg-muted text-muted-foreground",
  completed: "bg-sky-500/15 text-sky-400",
  failed: "bg-price/15 text-price",
};

const ACTION =
  "inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors hover:border-foreground/40 disabled:opacity-40";

function Progress({ job }) {
  const total = job.discovered || job.total || 0;
  const done = (job.fetched || 0) + (job.failed || 0);
  const percent = total ? Math.min(100, Math.round((done / total) * 100)) : 0;
  return (
    <div className="min-w-[110px]">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-foreground transition-all" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1 text-[10px] text-muted-foreground">
        {done}/{total || "?"} · {percent}%
      </p>
    </div>
  );
}

export function JobsTable({ jobs, busyId, onStatus, onRetry, onDetails }) {
  if (!jobs.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-[12px] text-muted-foreground">
        No import jobs yet. Start one from Import bulk products, Import by store or Import by collection.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[860px] text-left">
        <thead>
          <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <th className="px-4 py-2.5 font-bold">Job</th>
            <th className="px-3 py-2.5 font-bold">Method</th>
            <th className="px-3 py-2.5 font-bold">Progress</th>
            <th className="px-3 py-2.5 font-bold">Imported</th>
            <th className="px-3 py-2.5 font-bold">Failed</th>
            <th className="px-3 py-2.5 font-bold">Status</th>
            <th className="px-3 py-2.5 text-right font-bold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {jobs.map((job) => {
            const busy = busyId === job.id;
            return (
              <tr key={job.id} className="align-top text-[12px]">
                <td className="max-w-[240px] px-4 py-3">
                  <p className="truncate font-semibold">{job.name || "Import job"}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{job.source_url}</p>
                </td>
                <td className="px-3 py-3 capitalize text-muted-foreground">{job.method}</td>
                <td className="px-3 py-3">
                  <Progress job={job} />
                </td>
                <td className="px-3 py-3 font-mono">{job.imported || 0}</td>
                <td className={`px-3 py-3 font-mono ${job.failed ? "text-price" : ""}`}>{job.failed || 0}</td>
                <td className="px-3 py-3">
                  <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${STATUS_TONE[job.status] || STATUS_TONE.stopped}`}>
                    {job.status}
                  </span>
                  {job.error ? (
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-price">
                      <AlertTriangle className="h-3 w-3" /> {job.error.slice(0, 60)}
                    </p>
                  ) : null}
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap items-center justify-end gap-1">
                    {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" /> : null}
                    {job.status === "running" ? (
                      <button type="button" disabled={busy} onClick={() => onStatus(job.id, "paused")} className={ACTION}>
                        <Pause className="h-3 w-3" /> Pause
                      </button>
                    ) : null}
                    {job.status === "paused" || job.status === "stopped" ? (
                      <button type="button" disabled={busy} onClick={() => onStatus(job.id, "running")} className={ACTION}>
                        <Play className="h-3 w-3" /> Resume
                      </button>
                    ) : null}
                    {job.status === "running" || job.status === "paused" ? (
                      <button type="button" disabled={busy} onClick={() => onStatus(job.id, "stopped")} className={ACTION}>
                        <Square className="h-3 w-3" /> Stop
                      </button>
                    ) : null}
                    {job.failed > 0 ? (
                      <button type="button" disabled={busy} onClick={() => onRetry(job.id)} className={ACTION}>
                        <RefreshCw className="h-3 w-3" /> Retry
                      </button>
                    ) : null}
                    <button type="button" onClick={() => onDetails(job.id)} className={ACTION}>
                      Errors
                    </button>
                    <Link to="/admin/import" className={ACTION}>
                      <ExternalLink className="h-3 w-3" /> Open
                    </Link>
                    {job.status === "completed" || job.status === "stopped" ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[10px] text-muted-foreground">
                        <Trash2 className="h-3 w-3" /> Archived
                      </span>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
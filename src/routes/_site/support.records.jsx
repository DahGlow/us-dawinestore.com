import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronRight, Headset, MessageSquare, Shirt } from "lucide-react";
import { SupportShell } from "@/components/support/SupportShell";
import { listSupportThreadsFn } from "@/lib/support-fns";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_site/support/records")({
  ssr: false,
  head: () => ({ meta: [{ title: "Service Records — DawineStore" }] }),
  component: RecordsPage,
});

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function RecordsPage() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const list = useServerFn(listSupportThreadsFn);
  const [threads, setThreads] = useState(null);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      setThreads([]);
      return;
    }
    let active = true;
    list()
      .then((rows) => {
        if (active) setThreads(rows);
      })
      .catch(() => {
        if (active) setThreads([]);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, isLoadingAuth, list]);

  return (
    <SupportShell active="/support/records">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h1 className="text-[15px] font-bold">Service Records</h1>
          <div className="mt-2 rounded-xl bg-secondary px-3.5 py-2.5">
            <ul className="list-disc space-y-1 pl-4 text-[11.5px] leading-relaxed text-muted-foreground">
              <li>Support viewing for Q&amp;A record up to six months.</li>
              <li>Only the account that opened a conversation can read its full details.</li>
            </ul>
          </div>
        </div>

        {isLoadingAuth || threads === null ? (
          <div className="space-y-2 px-5 py-6">
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-14 animate-pulse rounded-xl bg-secondary" />
            ))}
          </div>
        ) : threads.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-border">
              <Shirt className="h-9 w-9 text-muted-foreground/50" strokeWidth={1.2} />
            </div>
            <p className="mx-auto mt-4 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
              {isAuthenticated
                ? "There is no customer service record in the past 6 months, you can contact Customer Service if you require assistance."
                : "Sign in to see your customer service records from the past 6 months."}
            </p>
            {isAuthenticated ? (
              <Link
                to="/support"
                className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl bg-foreground px-5 text-[11px] font-bold uppercase tracking-[0.12em] text-background"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Start a conversation
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => navigateToLogin()}
                className="mt-5 inline-flex h-10 items-center rounded-xl bg-foreground px-5 text-[11px] font-bold uppercase tracking-[0.12em] text-background"
              >
                Sign in
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {threads.map((thread) => (
              <li key={thread.id}>
                <Link
                  to="/support"
                  search={{ thread: thread.id }}
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-secondary/60"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <Headset className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold">{thread.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{thread.preview || "Conversation opened"}</p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-[10.5px] text-muted-foreground">{formatDate(thread.updated_date)}</p>
                    <p className="text-[10.5px] text-muted-foreground">{thread.message_count} messages</p>
                  </div>
                  {thread.agent_requested ? (
                    <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em]">
                      Agent
                    </span>
                  ) : null}
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SupportShell>
  );
}
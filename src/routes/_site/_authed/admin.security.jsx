import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteIpRuleFn,
  saveIpRuleFn,
  saveSecuritySettingsFn,
  securityOverviewFn,
  toggleIpRuleFn,
} from "@/lib/security-fns";

export const Route = createFileRoute("/_site/_authed/admin/security")({
  head: () => ({ meta: [{ title: "Security — DawineStore admin" }] }),
  component: SecurityPage,
});

function SecurityPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ip, setIp] = useState("");
  const [rateLimit, setRateLimit] = useState(200);

  const load = useServerFn(securityOverviewFn);
  const saveRule = useServerFn(saveIpRuleFn);
  const toggleRule = useServerFn(toggleIpRuleFn);
  const removeRule = useServerFn(deleteIpRuleFn);
  const saveSettings = useServerFn(saveSecuritySettingsFn);

  const refresh = useCallback(async () => {
    try {
      const result = await load();
      setData(result);
      setRateLimit(result.settings.rate_limit);
    } catch (error) {
      toast.error(error?.message || "Could not load security data.");
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addRule = async (action) => {
    if (!ip.trim()) {
      toast.error("Enter an IP address first.");
      return;
    }
    try {
      await saveRule({ data: { ip: ip.trim(), action, reason: action === "block" ? "Manual block" : "Trusted" } });
      setIp("");
      await refresh();
      toast.success(action === "block" ? "IP blocked." : "IP allowlisted.");
    } catch (error) {
      toast.error(error?.message || "Could not save that rule.");
    }
  };

  const changeSettings = async (patch) => {
    try {
      await saveSettings({
        data: {
          rate_limit: data.settings.rate_limit,
          block_enabled: data.settings.block_enabled,
          challenge_enabled: data.settings.challenge_enabled,
          trusted_crawlers: data.settings.trusted_crawlers,
          ...patch,
        },
      });
      await refresh();
      toast.success("Protection settings saved.");
    } catch (error) {
      toast.error(error?.message || "Could not save settings.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-20 text-[12px] text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading security status…
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[19px] font-black tracking-[-0.01em]">Security &amp; Bot Protection</h1>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Catalog endpoints are rate limited per IP, automated clients are refused, and every action is logged here.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Detected", value: stats.total || 0 },
          { label: "Today", value: stats.today || 0 },
          { label: "Blocked", value: stats.blocked || 0 },
          { label: "Rate limited", value: stats.limited || 0 },
          { label: "Suspicious IPs", value: stats.suspiciousIps || 0 },
        ].map((card) => (
          <div key={card.label} className="border border-border bg-card px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{card.label}</p>
            <p className="text-[16px] font-black">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="border border-border bg-card p-4">
        <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
          <ShieldCheck className="h-3.5 w-3.5" /> Protection settings
        </h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">Requests per IP / minute</span>
            <input
              type="number"
              min={20}
              max={1000}
              value={rateLimit}
              onChange={(event) => setRateLimit(Number(event.target.value) || 200)}
              className="mt-1 h-9 w-28 border border-input px-2 text-[12px] outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => changeSettings({ rate_limit: rateLimit })}
            className="bg-foreground px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-background"
          >
            Save limit
          </button>
          <button
            type="button"
            onClick={() => changeSettings({ block_enabled: !data.settings.block_enabled })}
            className="border border-border px-3 py-2 text-[11px]"
          >
            Automation blocking: {data.settings.block_enabled ? "on" : "off"}
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Verified Google and Bing crawlers and allowlisted IPs are never limited. Customers browsing normally stay
          under the limit.
        </p>
      </section>

      <section className="border border-border bg-card p-4">
        <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
          <ShieldAlert className="h-3.5 w-3.5" /> IP rules
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={ip}
            onChange={(event) => setIp(event.target.value)}
            placeholder="203.0.113.24"
            className="h-9 w-52 border border-input px-2 text-[12px] outline-none"
          />
          <button
            type="button"
            onClick={() => addRule("block")}
            className="bg-foreground px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-background"
          >
            Block IP
          </button>
          <button type="button" onClick={() => addRule("allow")} className="border border-border px-3 py-2 text-[11px]">
            Allowlist IP
          </button>
        </div>

        <ul className="mt-3 divide-y divide-border">
          {data.rules.length === 0 ? (
            <li className="py-2 text-[11px] text-muted-foreground">No IP rules yet.</li>
          ) : (
            data.rules.map((rule) => (
              <li key={rule.id} className="flex flex-wrap items-center gap-2 py-2 text-[11px]">
                <span className="font-mono font-semibold">{rule.ip}</span>
                <span className={rule.action === "block" ? "text-price" : "text-emerald-700"}>{rule.action}</span>
                <span className="text-muted-foreground">{rule.active === false ? "inactive" : "active"}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleRule({ data: { id: rule.id, active: rule.active === false } });
                    refresh();
                  }}
                  className="underline underline-offset-2"
                >
                  {rule.active === false ? "Enable" : "Disable"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await removeRule({ data: { id: rule.id } });
                    refresh();
                  }}
                  aria-label="Delete rule"
                  className="ml-auto text-muted-foreground hover:text-price"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="border border-border bg-card">
        <h2 className="border-b border-border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em]">
          Recent security events
        </h2>
        {data.events.length === 0 ? (
          <p className="px-4 py-6 text-[11px] text-muted-foreground">Nothing detected yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {data.events.map((event) => (
              <li key={event.id} className="px-4 py-2.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold uppercase tracking-[0.08em]">{event.type}</span>
                  <span className="font-mono text-muted-foreground">{event.ip}</span>
                  <span className="text-muted-foreground">{event.path}</span>
                  <span className="ml-auto text-muted-foreground">
                    {new Date(event.occurred_at || event.created_date).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="mt-0.5 text-muted-foreground">
                  {event.action}
                  {event.detail ? ` — ${event.detail}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
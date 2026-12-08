import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { requireAdmin } from "@/lib/import-jobs";

async function bumpGuard() {
  const { resetGuardCache } = await import("@/lib/bot-guard.server");
  resetGuardCache();
}

function topEntries(map, limit = 6) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([value, count]) => ({ value, count }));
}

export const securityOverviewFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = await requireAdmin(context);
    const [eventPage, rulePage, settingPage] = await Promise.all([
      base44.entities.SecurityEvent.list({ sort: "-occurred_at", limit: 200 }),
      base44.entities.IpRule.list({ sort: "-created_date", limit: 100 }),
      base44.entities.SecuritySetting.list({ sort: "-created_date", limit: 1 }),
    ]);

    const events = eventPage?.items ?? eventPage ?? [];
    const rules = rulePage?.items ?? rulePage ?? [];
    const settings = (settingPage?.items ?? settingPage ?? [])[0] || null;
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);

    const ipCounts = new Map();
    const pathCounts = new Map();
    events.forEach((event) => {
      if (event.ip) ipCounts.set(event.ip, (ipCounts.get(event.ip) || 0) + 1);
      if (event.path) pathCounts.set(event.path, (pathCounts.get(event.path) || 0) + 1);
    });

    return {
      settings: {
        id: settings?.id || null,
        rate_limit: settings?.rate_limit || 200,
        block_enabled: settings?.block_enabled !== false,
        challenge_enabled: settings?.challenge_enabled !== false,
        trusted_crawlers: settings?.trusted_crawlers || [],
      },
      rules,
      events: events.slice(0, 40),
      stats: {
        total: events.length,
        today: events.filter((event) => new Date(event.occurred_at || event.created_date) >= dayStart).length,
        blocked: events.filter((event) => event.type === "blocked").length,
        limited: events.filter((event) => event.type === "rate_limited").length,
        suspiciousIps: ipCounts.size,
      },
      topIps: topEntries(ipCounts),
      topPaths: topEntries(pathCounts),
    };
  });

export const saveSecuritySettingsFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      rate_limit: z.number().min(20).max(2000),
      block_enabled: z.boolean(),
      challenge_enabled: z.boolean(),
      trusted_crawlers: z.array(z.string().max(80)).max(6).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const page = await base44.entities.SecuritySetting.list({ sort: "-created_date", limit: 1 });
    const existing = (page?.items ?? page ?? [])[0];
    const payload = {
      rate_limit: data.rate_limit,
      block_enabled: data.block_enabled,
      challenge_enabled: data.challenge_enabled,
      trusted_crawlers: data.trusted_crawlers || [],
      updated_note: `Updated ${new Date().toISOString()}`,
    };
    const saved = existing
      ? await base44.entities.SecuritySetting.update(existing.id, payload)
      : await base44.entities.SecuritySetting.create(payload);
    await bumpGuard();
    return { settings: saved };
  });

export const saveIpRuleFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      ip: z.string().min(3).max(64),
      action: z.enum(["block", "allow"]),
      reason: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const existing = await base44.entities.IpRule.filter({ ip: data.ip.trim() }, { limit: 1 });
    const found = (existing?.items ?? existing ?? [])[0];
    const payload = {
      ip: data.ip.trim(),
      action: data.action,
      reason: data.reason || "",
      active: true,
    };
    const rule = found
      ? await base44.entities.IpRule.update(found.id, payload)
      : await base44.entities.IpRule.create(payload);
    await bumpGuard();
    return { rule };
  });

export const toggleIpRuleFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), active: z.boolean() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    const rule = await base44.entities.IpRule.update(data.id, { active: data.active });
    await bumpGuard();
    return { rule };
  });

export const deleteIpRuleFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base44 = await requireAdmin(context);
    await base44.entities.IpRule.delete(data.id);
    await bumpGuard();
    return { ok: true };
  });
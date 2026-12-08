import { getRequest } from "@tanstack/react-start/server";

const WINDOW_MS = 60_000;
const BUCKETS = new Map();
let ruleCache = { at: 0, blocked: new Set(), allowed: new Set() };
let settingsCache = { at: 0, value: null };

const BOT_AGENT =
  /(headlesschrome|phantomjs|puppeteer|playwright|selenium|scrapy|python-requests|python-urllib|curl\/|wget\/|go-http-client|java\/|okhttp|node-fetch|libwww|httpclient|masscan|zgrab|ahrefsbot|semrushbot|mj12bot|dotbot)/i;
const TRUSTED_AGENT = /(googlebot|bingbot|slurp|duckduckbot|baiduspider|yandex|applebot|uptimerobot)/i;

export function clientIp(request) {
  const headers = request?.headers;
  if (!headers?.get) return "";
  const direct = headers.get("cf-connecting-ip") || headers.get("x-real-ip");
  if (direct) return direct.trim();
  const forwarded = headers.get("x-forwarded-for") || "";
  return forwarded.split(",")[0].trim();
}

export function resetGuardCache() {
  ruleCache = { at: 0, blocked: new Set(), allowed: new Set() };
  settingsCache = { at: 0, value: null };
}

async function loadSettings(base44) {
  if (settingsCache.value && Date.now() - settingsCache.at < 60_000) return settingsCache.value;
  const page = await base44.entities.SecuritySetting.list({ sort: "-created_date", limit: 1 });
  const record = (page?.items ?? page ?? [])[0] || null;
  settingsCache = { at: Date.now(), value: record };
  return record;
}

async function loadRules(base44) {
  if (Date.now() - ruleCache.at < 60_000) return ruleCache;
  const page = await base44.entities.IpRule.list({ limit: 200 });
  const rows = page?.items ?? page ?? [];
  ruleCache = {
    at: Date.now(),
    blocked: new Set(rows.filter((row) => row.active !== false && row.action === "block").map((row) => row.ip)),
    allowed: new Set(rows.filter((row) => row.active !== false && row.action === "allow").map((row) => row.ip)),
  };
  return ruleCache;
}

async function logEvent(base44, event) {
  try {
    await base44.entities.SecurityEvent.create({ occurred_at: new Date().toISOString(), ...event });
  } catch {
    // Logging must never break a customer request.
  }
}

// Layered check for the public catalog endpoints: explicit IP rules, then the
// agent fingerprint, then a per-IP request budget. Normal shoppers are never
// challenged; automated bursts are refused and recorded.
async function evaluateRequest(base44, path) {
  const request = getRequest();
  const ip = clientIp(request);
  const agent = request?.headers?.get("user-agent") || "";
  if (!ip) return { allowed: true, ip: "", reason: "" };

  const [rules, settings] = await Promise.all([loadRules(base44), loadSettings(base44)]);
  if (rules.allowed.has(ip)) return { allowed: true, ip, reason: "allowlisted" };

  if (rules.blocked.has(ip)) {
    await logEvent(base44, {
      type: "blocked",
      ip,
      path,
      user_agent: agent.slice(0, 300),
      action: "Refused: IP is on the block list",
      detail: "Manual block rule",
    });
    return { allowed: false, ip, reason: "blocked" };
  }

  if (TRUSTED_AGENT.test(agent)) return { allowed: true, ip, reason: "verified crawler" };

  if (settings?.block_enabled !== false && BOT_AGENT.test(agent)) {
    await logEvent(base44, {
      type: "blocked",
      ip,
      path,
      user_agent: agent.slice(0, 300),
      action: "Blocked automated client",
      detail: "Automation fingerprint in the request agent",
    });
    return { allowed: false, ip, reason: "bot_blocked" };
  }

  const limit = Number(settings?.rate_limit) > 0 ? Number(settings.rate_limit) : 200;
  const now = Date.now();
  const bucket = BUCKETS.get(ip);
  const current = !bucket || bucket.resetAt < now ? { count: 0, resetAt: now + WINDOW_MS } : bucket;
  current.count += 1;
  BUCKETS.set(ip, current);

  if (BUCKETS.size > 5000) {
    for (const [key, value] of BUCKETS) {
      if (value.resetAt < now) BUCKETS.delete(key);
    }
  }

  if (current.count > limit) {
    if (current.count === limit + 1) {
      await logEvent(base44, {
        type: "rate_limited",
        ip,
        path,
        user_agent: agent.slice(0, 300),
        action: "Temporarily rate limited",
        detail: `${current.count} requests within one minute`,
      });
    }
    return { allowed: false, ip, reason: "rate_limited" };
  }

  return { allowed: true, ip, reason: "" };
}

// Protection must never break the storefront: if the guard itself cannot run
// (storage unavailable, missing rules), the request is allowed through.
export async function guardCatalogRequest(base44, path = "/catalog") {
  try {
    return await evaluateRequest(base44, path);
  } catch {
    return { allowed: true, ip: "", reason: "guard_unavailable" };
  }
}
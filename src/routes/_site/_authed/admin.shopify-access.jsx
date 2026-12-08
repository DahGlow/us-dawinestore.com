import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Check, KeyRound, Loader2, Play, Trash2, X } from "lucide-react";
import { clearShopifyCredentialFn, getShopifyCredentialFn, runShopifyTokenFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/_authed/admin/shopify-access")({
  head: () => ({ meta: [{ title: "Admin API access — DawineStore" }] }),
  loader: () => getShopifyCredentialFn(),
  component: ShopifyAccessPage,
});

function formatWhen(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
}

const inputClass =
  "h-10 w-full border border-input bg-card px-3 text-[13px] outline-none focus:border-foreground";

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function ShopifyAccessPage() {
  const { defaultDomain, credential } = Route.useLoaderData();
  const router = useRouter();
  const runToken = useServerFn(runShopifyTokenFn);
  const clearToken = useServerFn(clearShopifyCredentialFn);

  const [shopDomain, setShopDomain] = useState(credential?.shopDomain || defaultDomain || "");
  const [clientId, setClientId] = useState(credential?.clientId || "");
  const [clientSecret, setClientSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(credential);

  const connected = result?.status === "connected";

  async function handleRun(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const saved = await runToken({ data: { shopDomain, clientId, clientSecret } });
      setResult(saved);
      setClientSecret("");
      toast.success("Admin access token created.");
      router.invalidate();
    } catch (err) {
      const message = err?.message || "Shopify rejected the request.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function handleClear() {
    setBusy(true);
    setError("");
    try {
      await clearToken();
      setResult(null);
      setClientSecret("");
      toast.success("Saved credentials removed.");
      router.invalidate();
    } catch (err) {
      toast.error(err?.message || "Could not remove the credentials.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-[20px] font-black tracking-[-0.02em]">Admin API access</h1>
      <p className="text-[11px] text-muted-foreground">
        Generate a Shopify admin access token from your app's client ID and secret.
      </p>

      <section className="mt-4 border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" strokeWidth={1.8} />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em]">Token status</p>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
              connected ? "bg-emerald-500/15 text-emerald-700" : "bg-price/10 text-price"
            }`}
          >
            {connected ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" strokeWidth={3} />}
            {result?.status || "not connected"}
          </span>
        </div>

        <dl className="grid gap-x-6 gap-y-3 px-4 py-3 text-[12px] sm:grid-cols-2">
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Shop</dt>
            <dd className="mt-0.5 font-medium">{result?.shopDomain || defaultDomain || "—"}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Token</dt>
            <dd className="mt-0.5 font-mono">{result?.tokenHint || "—"}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Expires</dt>
            <dd className="mt-0.5 font-medium">{formatWhen(result?.expiresAt)}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Last run</dt>
            <dd className="mt-0.5 font-medium">{formatWhen(result?.lastRunAt)}</dd>
          </div>
          {result?.scope ? (
            <div className="sm:col-span-2">
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Scopes</dt>
              <dd className="mt-0.5 break-words font-mono text-[11px] text-muted-foreground">{result.scope}</dd>
            </div>
          ) : null}
        </dl>

        {error || result?.lastError ? (
          <p className="border-t border-border bg-price/5 px-4 py-3 text-[11px] leading-relaxed text-price">
            {error || result.lastError}
          </p>
        ) : null}
      </section>

      <form onSubmit={handleRun} className="mt-4 border border-border bg-card p-4">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.14em]">Credentials</h2>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Paste the client ID and client secret from your Shopify app, then press Run. The secret is stored on the server
          for administrators only and is never sent back to the browser.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Shop domain" hint="Your store's myshopify.com domain.">
              <input
                value={shopDomain}
                onChange={(event) => setShopDomain(event.target.value)}
                placeholder="your-store.myshopify.com"
                className={inputClass}
                autoComplete="off"
                spellCheck={false}
              />
            </Field>
          </div>

          <Field label="Client ID">
            <input
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              placeholder="a1b2c3d4e5f6…"
              className={inputClass}
              autoComplete="off"
              spellCheck={false}
            />
          </Field>

          <Field
            label="Client secret"
            hint={result?.hasSecret ? "A secret is already saved — leave blank to reuse it." : undefined}
          >
            <input
              value={clientSecret}
              onChange={(event) => setClientSecret(event.target.value)}
              type="password"
              placeholder={result?.hasSecret ? "••••••••••••" : "shpss_…"}
              className={inputClass}
              autoComplete="new-password"
            />
          </Field>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 bg-foreground px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run
          </button>

          {result ? (
            <button
              type="button"
              onClick={handleClear}
              disabled={busy}
              className="inline-flex h-10 items-center gap-2 border border-border px-4 text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-muted disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
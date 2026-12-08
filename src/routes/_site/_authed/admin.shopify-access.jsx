import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Check, KeyRound, Loader2, Trash2, X } from "lucide-react";
import { clearShopifyCredentialFn, getShopifyCredentialFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/_authed/admin/shopify-access")({
  head: () => ({ meta: [{ title: "Admin API access — DawineStore" }] }),
  loader: () => getShopifyCredentialFn(),
  component: ShopifyAccessPage,
});

function Row({ label, value }) {
  return (
    <div>
      <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words text-[12px] font-medium">{value || "—"}</dd>
    </div>
  );
}

function ShopifyAccessPage() {
  const { defaultDomain, credential, platformAdmin, platformError } = Route.useLoaderData();
  const router = useRouter();
  const clearToken = useServerFn(clearShopifyCredentialFn);
  const [busy, setBusy] = useState(false);

  async function handleClear() {
    setBusy(true);
    try {
      await clearToken();
      toast.success("Saved store app credentials removed.");
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "Could not remove the credentials.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-[20px] font-black tracking-[-0.02em]">Admin API access</h1>
      <p className="text-[11px] text-muted-foreground">
        Orders, product imports and support replies read your store through Base44's Shopify admin connection.
      </p>

      <section className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" strokeWidth={1.8} />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em]">Connection status</p>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
              platformAdmin ? "bg-emerald-500/15 text-emerald-500" : "bg-price/10 text-price"
            }`}
          >
            {platformAdmin ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" strokeWidth={3} />}
            {platformAdmin ? "connected" : "unavailable"}
          </span>
        </div>

        <dl className="grid gap-x-6 gap-y-3 px-4 py-3 sm:grid-cols-2">
          <Row label="Store" value={defaultDomain} />
          <Row label="Access route" value="Base44 Shopify admin gateway" />
        </dl>

        {platformAdmin ? (
          <p className="border-t border-border px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
            Verified live against your store just now. The admin key stays on the server and never reaches a browser, so
            there is nothing to paste here.
          </p>
        ) : (
          <p className="border-t border-border bg-price/5 px-4 py-3 text-[11px] leading-relaxed text-price">
            {platformError || "The store's admin connection is not responding. Reconnect the store from the banner above the preview."}
          </p>
        )}
      </section>

      {credential ? (
        <section className="mt-4 rounded-2xl border border-border bg-card p-4">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.14em]">Saved store app credentials</h2>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Optional. Admin access above does not depend on these. Shop: {credential.shopDomain || "—"}
            {credential.clientId ? ` · Client ID ${credential.clientId}` : ""}
          </p>
          <button
            type="button"
            onClick={handleClear}
            disabled={busy}
            className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-4 text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-muted disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            Remove
          </button>
        </section>
      ) : null}
    </div>
  );
}
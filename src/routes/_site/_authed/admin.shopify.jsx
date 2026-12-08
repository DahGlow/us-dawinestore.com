import { createFileRoute } from "@tanstack/react-router";
import { Check, ExternalLink, X } from "lucide-react";
import { getShopInfoFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/_authed/admin/shopify")({
  loader: () => getShopInfoFn(),
  component: ShopifySettings,
});

function Status({ label, ok, detail }) {
  return (
    <div className="flex items-start gap-3 border-b border-border px-4 py-3 last:border-0">
      <span className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full ${ok ? "bg-emerald-500/15 text-emerald-600" : "bg-price/10 text-price"}`}>
        {ok ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" strokeWidth={3} />}
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold">{label}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

function ShopifySettings() {
  const shop = Route.useLoaderData();
  const adminUrl = shop.domain ? `${shop.domain}/admin` : null;

  return (
    <div>
      <h1 className="text-[20px] font-black tracking-[-0.02em]">Shopify</h1>
      <p className="text-[11px] text-muted-foreground">Your store connection, checkout and catalog source.</p>

      <section className="mt-4 border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Connected store</p>
            <p className="text-[14px] font-bold">{shop.name}</p>
            {shop.domain ? <p className="text-[11px] text-muted-foreground">{shop.domain}</p> : null}
          </div>
          {adminUrl ? (
            <a
              href={adminUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 border border-foreground px-4 text-[10px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background"
            >
              Open Shopify admin <ExternalLink className="h-3 w-3" />
            </a>
          ) : null}
        </div>

        <Status
          label="Store domain"
          ok={shop.domainConfigured}
          detail="The shop this storefront sells from. Stored as an encrypted app secret, never in the page."
        />
        <Status
          label="Storefront access token"
          ok={shop.storefrontConfigured}
          detail="Public catalog token used to read products, cart and checkout for shoppers."
        />
        <Status
          label="Admin API access"
          ok={shop.adminConfigured}
          detail="Used by this dashboard for orders. Requests go through Base44, so the key never reaches the browser."
        />
      </section>

      <section className="mt-4 border border-border bg-card p-4">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.14em]">Credentials</h2>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Client ID, client secret and API tokens are held as app secrets — encrypted, never rendered in the page and never
          shipped to a shopper's browser. Replace or rotate them from Secrets in your Base44 workspace; this page reflects
          the change immediately. Checkout, payments and refunds always run on Shopify's own checkout.
        </p>
      </section>
    </div>
  );
}
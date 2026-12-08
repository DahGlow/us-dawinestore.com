import { ExternalLink } from "lucide-react";

export function ShopifyTab({ product, draft }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Sync status</p>
        <p className="mt-1 text-[12px] font-semibold capitalize">{product.status}</p>
        <dl className="mt-3 space-y-2 text-[11px]">
          <div>
            <dt className="text-muted-foreground">Shopify product ID</dt>
            <dd className="break-all font-mono">{product.shopify_id || "Not imported yet"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Handle</dt>
            <dd className="break-all font-mono">{draft.handle || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Storefront URL</dt>
            <dd>
              {product.shopify_url ? (
                <a
                  href={product.shopify_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 break-all text-sky-400 hover:underline"
                >
                  {product.shopify_url} <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                "Created after the first import"
              )}
            </dd>
          </div>
        </dl>
        {product.error ? <p className="mt-3 rounded-lg bg-price/10 px-2 py-1.5 text-[11px] text-price">{product.error}</p> : null}
      </div>

      <div className="rounded-2xl border border-border p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">SEO</p>
        <div className="mt-2 space-y-3">
          <p className="text-[10px] text-muted-foreground">
            SEO fields are edited in the Product details tab and saved with the product.
          </p>
          <div className="rounded-lg border border-border p-2">
            <p className="truncate text-[12px] font-semibold text-sky-400">{draft.seo_title || draft.title || "Product title"}</p>
            <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
              {draft.seo_description || "Add a meta description in Product details."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
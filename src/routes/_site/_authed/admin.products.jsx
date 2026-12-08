import { createFileRoute } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { listProductsFn } from "@/lib/server-fns";
import { money } from "@/lib/format";

export const Route = createFileRoute("/_site/_authed/admin/products")({
  loader: () => listProductsFn({ data: { first: 60 } }),
  component: AdminProducts,
});

function AdminProducts() {
  const { products } = Route.useLoaderData();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-[20px] font-black tracking-[-0.02em]">Products</h1>
          <p className="text-[11px] text-muted-foreground">{products.length} products published to your storefront.</p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <div key={product.id} className="flex gap-3 border border-border bg-card p-2.5">
            <div className="h-20 w-16 shrink-0 overflow-hidden bg-muted">
              {product.image ? <Image src={product.image} alt={product.title} fittingType="fill" className="h-full w-full object-cover" /> : null}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-[12px] font-medium leading-snug">{product.title}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{product.type || "—"}</p>
              <p className="price-tag mt-1 text-[12px] font-bold">{money(product.price, product.currency)}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[11px] text-muted-foreground">
        Product details, images and pricing are edited in your Shopify admin — this list always mirrors the live catalog.
      </p>
    </div>
  );
}
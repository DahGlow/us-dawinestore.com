import { createFileRoute } from "@tanstack/react-router";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { listProductsFn } from "@/lib/server-fns";
import { findBrand, sortParams } from "@/lib/catalog-config";

const str = (value) => (typeof value === "string" && value ? value : undefined);

function titleFor(handle) {
  const brand = findBrand(handle);
  if (brand) return brand.name;
  return String(handle || "")
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const Route = createFileRoute("/_site/collections/$handle")({
  validateSearch: (search) => ({ sort: str(search.sort) }),
  loaderDeps: ({ search }) => ({ sort: search.sort }),
  loader: ({ params, deps }) => {
    const brand = findBrand(params.handle);
    return listProductsFn({
      data: { first: 60, query: brand ? brand.query : null, ...sortParams(deps.sort) },
    });
  },
  head: ({ params }) => ({ meta: [{ title: `${titleFor(params.handle)} — DawineStore` }] }),
  component: CollectionPage,
});

function CollectionPage() {
  const { handle } = Route.useParams();
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const sort = search.sort || "";

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-4">
      <div className="border-b border-border pb-3">
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Collections</p>
        <h1 className="text-[17px] font-black uppercase tracking-[-0.01em]">{titleFor(handle)}</h1>
      </div>

      <div className="mt-4">
        <CatalogBrowser
          key={sort}
          initial={data}
          query={findBrand(handle)?.query ?? null}
          sort={sort}
          onSort={(value) => navigate({ search: (prev) => ({ ...prev, sort: value || undefined }) })}
        />
      </div>
    </div>
  );
}
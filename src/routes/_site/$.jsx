import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { CollectionView } from "@/components/catalog/CollectionView";
import { listProductsFn } from "@/lib/server-fns";
import { sortParams } from "@/lib/catalog-config";
import { resolveCollectionPath } from "@/lib/collection-urls";

const str = (value) => (typeof value === "string" && value ? value : undefined);

// Every long-form ".html" collection URL lands here, e.g.
// /Women-Clothing-c-2030.html?entranceType=sbc&ici=…
export const Route = createFileRoute("/_site/$")({
  validateSearch: (search) => ({ sort: str(search.sort) }),
  loaderDeps: ({ search }) => ({ sort: search.sort }),
  loader: async ({ params, deps }) => {
    const collection = resolveCollectionPath(params._splat);
    if (!collection) return { missing: true };
    const page = await listProductsFn({
      data: { first: 60, query: collection.query || null, ...sortParams(deps.sort) },
    });
    return { missing: false, collection, page };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.missing ? "Page not found — DawineStore" : `${loaderData.collection.title} — DawineStore`,
      },
    ],
  }),
  component: LongCollectionPage,
});

function LongCollectionPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  if (data.missing) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-24 text-center">
        <p className="text-[15px] font-bold">This page could not be found.</p>
        <Link to="/" className="mt-3 inline-block text-[12px] underline underline-offset-4">
          Back to the store
        </Link>
      </div>
    );
  }

  const { collection, page } = data;
  const sort = search.sort || "";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{collection.title}</span>
      </nav>

      <h1 className="mt-2 text-[18px] font-black uppercase tracking-[-0.01em]">{collection.title}</h1>

      <CollectionView
        key={`${collection.id}-${sort}`}
        title={collection.title}
        query={collection.query}
        initial={page}
        sort={sort}
        onSort={(value) => navigate({ search: (previous) => ({ ...previous, sort: value || undefined }) })}
      />
    </div>
  );
}
import { createFileRoute } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { FlashSaleStrip } from "@/components/catalog/FlashSaleStrip";
import { listProductsFn } from "@/lib/server-fns";
import { sortParams } from "@/lib/catalog-config";

const SUPER_DEALS_BANNER =
  "https://img.ltwebstatic.com/images3_ccc/2024/03/12/fe/1710250176f28e6b586ff8197c08b08177ce0ee9c1.avif";

const str = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/_site/super-deals")({
  validateSearch: (search) => ({
    sort: str(search.sort),
    pagefrom: str(search.pagefrom),
    fromPageType: str(search.fromPageType),
    src_module: str(search.src_module),
    src_identifier: str(search.src_identifier),
    src_tab_page_id: str(search.src_tab_page_id),
    ici: str(search.ici),
    adp: str(search.adp),
    flash_adp: str(search.flash_adp),
    eventTimestamp: str(search.eventTimestamp),
  }),
  loaderDeps: ({ search }) => ({ sort: search.sort }),
  loader: ({ deps }) => listProductsFn({ data: { first: 60, ...sortParams(deps.sort) } }),
  head: () => ({
    meta: [
      { title: "Super Deals — DawineStore" },
      { name: "description", content: "Flash deals and limited-time markdowns across DawineStore." },
    ],
  }),
  component: SuperDealsPage,
});

function SuperDealsPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const sort = search.sort || "";

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-4">
      <div className="relative flex h-[78px] items-center justify-center overflow-hidden bg-gradient-to-r from-[#ff8080] to-[#ff4d4d] sm:h-[92px]">
        <Image
          src={SUPER_DEALS_BANNER}
          alt="Super Deals"
          fittingType="fit"
          className="h-[46px] w-auto object-contain sm:h-[56px]"
        />
      </div>

      <div className="mt-3">
        <FlashSaleStrip products={data.products} />
      </div>

      <div className="mt-5">
        <CatalogBrowser
          key={sort}
          initial={data}
          query={null}
          sort={sort}
          onSort={(value) => navigate({ search: (prev) => ({ ...prev, sort: value || undefined }) })}
        />
      </div>

    </div>
  );
}
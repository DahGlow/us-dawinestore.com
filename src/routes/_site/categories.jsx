import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ChevronRight, LayoutGrid } from "lucide-react";
import { Image } from "@/components/ui/image";
import { listProductsFn } from "@/lib/server-fns";
import { MOBILE_MENU } from "@/lib/nav-config";

const SUB_CATEGORIES = [
  "View All",
  "Tops",
  "T-shirts",
  "Blouses",
  "Dresses",
  "Knitwear",
  "Sweaters",
  "Bottoms",
  "Pants",
  "Outerwear",
  "Winter Coats",
  "Denim",
  "Co-ords",
];

export const Route = createFileRoute("/_site/categories")({
  loader: () => listProductsFn({ data: { first: 24 } }),
  head: () => ({ meta: [{ title: "Categories — DawineStore" }] }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { products } = Route.useLoaderData();
  const router = useRouter();
  const [active, setActive] = useState("New In");

  return (
    <div className="min-h-screen bg-background pb-24 md:hidden">
      <div className="sticky top-0 z-20 flex h-11 items-center gap-3 bg-background px-3">
        <button type="button" onClick={() => router.history.back()} aria-label="Back">
          <ChevronRight className="h-5 w-5 rotate-180" strokeWidth={1.8} />
        </button>
        <p className="text-[15px] font-bold">Category</p>
      </div>

      <div className="flex">
        <aside className="w-[104px] shrink-0 bg-muted">
          {MOBILE_MENU.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => setActive(label)}
              className={`relative block w-full px-3 py-3 text-left text-[12px] leading-tight ${
                active === label ? "bg-background font-bold" : "text-foreground/70"
              }`}
            >
              {active === label ? <span className="absolute inset-y-2 left-0 w-[3px] bg-foreground" /> : null}
              {label}
            </button>
          ))}
        </aside>

        <div className="min-w-0 flex-1 px-3 py-3">
          <Link to="/shop" search={{ sort: "new" }} className="flex items-center justify-between">
            <p className="text-[13px] font-bold">New in {active}</p>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>

          <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-4">
            {SUB_CATEGORIES.map((label, index) => (
              <Link
                key={label}
                to="/shop"
                search={label === "View All" ? { sort: "new" } : { q: label }}
                className="flex flex-col items-center gap-1.5"
              >
                <span className="flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full bg-muted">
                  {label === "View All" ? (
                    <LayoutGrid className="h-6 w-6 text-foreground/70" strokeWidth={1.6} />
                  ) : (
                    <Image
                      src={products[index % (products.length || 1)]?.image}
                      alt={label}
                      fittingType="fill"
                      className="h-full w-full object-cover"
                    />
                  )}
                </span>
                <span className="text-center text-[11px] leading-tight">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
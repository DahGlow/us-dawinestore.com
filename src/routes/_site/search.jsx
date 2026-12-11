import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Camera, ChevronLeft, Search } from "lucide-react";
import { Image } from "@/components/ui/image";
import { listProductsFn } from "@/lib/server-fns";
import { money } from "@/lib/format";

const DISCOVERY = [
  "holiday sale",
  "women hoodies",
  "hoodies women",
  "mens sweat shorts",
  "men's shorts",
  "women's hoodie",
  "gym shorts for men",
  "5\" shorts men",
  "squishy",
];

export const Route = createFileRoute("/_site/search")({
  validateSearch: (search) => ({ q: typeof search.q === "string" && search.q ? search.q : undefined }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) => listProductsFn({ data: { first: 30, query: deps.q || null } }),
  head: () => ({ meta: [{ title: "Search — DawineStore" }] }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { products } = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const [term, setTerm] = useState(q || "");

  const submit = (value) => {
    navigate({ to: "/search", search: value ? { q: value } : {} });
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:hidden">
      <div className="sticky top-0 z-20 flex items-center gap-2 bg-background px-3 py-2">
        <button type="button" onClick={() => router.history.back()} aria-label="Back">
          <ChevronLeft className="h-6 w-6" strokeWidth={1.8} />
        </button>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit(term.trim());
          }}
          className="flex h-9 flex-1 items-center gap-2 rounded-full border border-foreground px-3"
        >
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
          <Link to="/visual-search" aria-label="Visual search">
            <Camera className="h-4 w-4" strokeWidth={1.8} />
          </Link>
          <button type="submit" aria-label="Search" className="-mr-1 flex h-7 w-9 items-center justify-center rounded-full bg-foreground">
            <Search className="h-4 w-4 text-background" strokeWidth={2} />
          </button>
        </form>
      </div>

      {q ? (
        <div className="px-3 pt-3">
          <p className="text-[12px] text-muted-foreground">{products.length} results for “{q}”</p>
        </div>
      ) : (
        <section className="px-3 pt-3">
          <p className="text-[14px] font-bold">Search Discovery</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DISCOVERY.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setTerm(item);
                  submit(item);
                }}
                className="rounded-md bg-muted px-3 py-1.5 text-[12px]"
              >
                {item}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="px-3 pt-5">
        <p className="flex items-center gap-1 text-[14px] font-bold">
          {q ? "Results" : "DawineStore Hot List"}
        </p>
        {products.length === 0 ? (
          <p className="py-16 text-center text-[13px] text-muted-foreground">Nothing matched that search yet.</p>
        ) : (
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {products.map((product, index) => (
              <Link key={product.id} to="/product/$handle" params={{ handle: product.handle }} className="block min-w-0">
                <span className="relative block overflow-hidden rounded-md bg-muted">
                  <Image
                    src={product.image}
                    alt={product.title}
                    fittingType="fill"
                    className="aspect-[3/4] w-full object-cover"
                  />
                  {!q ? (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#f6e3b0] px-2 py-0.5 text-[9px] font-bold text-[#6b4d00]">
                      TOP {index + 1}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block truncate text-[11px] text-foreground/80">{product.title}</span>
                <span className="block text-[11px] font-bold text-price">
                  {money(product.price, product.currency)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
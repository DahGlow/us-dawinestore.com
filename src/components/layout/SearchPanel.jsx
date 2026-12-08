import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { listProductsFn } from "@/lib/server-fns";
import { BANNER_IMAGES } from "@/lib/nav-config";
import { money } from "@/lib/format";

const POPULAR = ["graphic tee", "hoodie", "varsity jacket", "kids set", "rhinestone"];

// Desktop search dropdown: a campaign banner plus two live products.
export function SearchPanel({ onClose }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    listProductsFn({ data: { first: 2 } })
      .then((result) => {
        if (!cancelled) setProducts(result?.products ?? []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="absolute inset-x-0 top-full z-50 border-y border-border bg-card shadow-[0_24px_48px_-24px_rgba(0,0,0,0.3)]">
      <div className="mx-auto max-w-[1440px] px-4 py-5">
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Link
            to="/shop"
            search={{ sale: "1" }}
            onClick={onClose}
            className="group relative block h-[180px] overflow-hidden rounded-[2px] border border-border bg-muted"
          >
            <Image
              src={BANNER_IMAGES.holiday}
              alt="Holiday shop"
              fittingType="fill"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </Link>

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Trending now
            </p>
            {loading ? (
              <div className="flex h-[140px] items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {products.map((product) => (
                  <Link
                    key={product.id}
                    to="/product/$handle"
                    params={{ handle: product.handle }}
                    onClick={onClose}
                    className="group block"
                  >
                    <div className="aspect-square overflow-hidden rounded-[2px] border border-border bg-muted">
                      <Image
                        src={product.image}
                        alt={product.title}
                        fittingType="fill"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                      />
                    </div>
                    <p className="price-tag mt-1 text-[12px] font-bold">
                      {money(product.price, product.currency)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Popular
          </span>
          {POPULAR.map((item) => (
            <Link
              key={item}
              to="/shop"
              search={{ q: item }}
              onClick={onClose}
              className="rounded-full border border-border px-3 py-1 text-[11px] font-medium capitalize transition-colors hover:border-foreground"
            >
              {item}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
import { Link } from "@tanstack/react-router";
import { ChevronRight, Zap } from "lucide-react";
import { Image } from "@/components/ui/image";
import { discountPercent, money } from "@/lib/format";

// Photo 5: the flash-sale block sits left of a horizontal product strip.
export function FlashSaleStrip({ products = [] }) {
  const deals = products.filter((product) => product.compareAt).slice(0, 8);
  if (deals.length === 0) return null;

  return (
    <section className="flex overflow-hidden border border-border bg-card" aria-label="Flash sale">
      <div className="flex w-[120px] shrink-0 flex-col justify-center gap-2 bg-gradient-to-br from-amber-300 to-orange-400 px-3 py-3 sm:w-[150px]">
        <p className="text-[13px] font-black uppercase leading-tight tracking-[-0.01em] text-foreground">
          Flash
          <br />
          Sale
        </p>
        <Link
          to="/super-deals"
          className="inline-flex w-fit bg-foreground px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-background"
        >
          View more ›
        </Link>
      </div>
      <div className="flex flex-1 gap-2 overflow-x-auto p-2 no-scrollbar">
        {deals.map((product) => {
          const off = Math.round((1 - Number(product.price) / Number(product.compareAt)) * 100);
          return (
            <Link
              key={product.id}
              to="/product/$handle"
              params={{ handle: product.handle }}
              className="w-[92px] shrink-0"
            >
              <span className="relative block aspect-square overflow-hidden bg-muted">
                <Image src={product.image} alt={product.title} fittingType="fill" className="h-full w-full object-cover" />
                {off > 0 ? (
                  <span className="absolute left-0 top-0 bg-amber-400 px-1 text-[9px] font-bold text-foreground">
                    -{off}%
                  </span>
                ) : null}
              </span>
              <span className="price-tag mt-1 block text-[12px] font-bold">{money(product.price, product.currency)}</span>
              <span className="block text-[10px] text-muted-foreground line-through">
                {money(product.compareAt, product.currency)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
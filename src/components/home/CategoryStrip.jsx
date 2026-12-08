import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { CATEGORY_ROWS } from "@/lib/nav-config";

export function CategoryStrip({ products = [] }) {
  const total = products.length;

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-4" aria-label="Shop by category">
      <div className="space-y-3">
        {CATEGORY_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-8">
            {row.map((category, columnIndex) => {
              const image = total ? products[(rowIndex * 8 + columnIndex) % total]?.image : null;
              return (
                <Link
                  key={category.label}
                  to="/shop"
                  search={category.search}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span className="h-14 w-14 overflow-hidden rounded-full border border-border bg-muted transition-colors group-hover:border-foreground sm:h-16 sm:w-16">
                    {image ? (
                      <Image
                        src={image}
                        alt={category.label}
                        fittingType="fill"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </span>
                  <span className="text-center text-[11px] font-medium leading-tight text-foreground/80">
                    {category.label}
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
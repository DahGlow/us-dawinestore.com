import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { CATEGORY_ROWS, MOBILE_CATEGORY_ROWS } from "@/lib/nav-config";
import { collectionFor, collectionLink } from "@/lib/collection-urls";

function Circle({ category, image }) {
  return (
    <Link {...collectionLink(collectionFor(category.label))} className="group flex flex-col items-center gap-1.5">
      <span className="h-14 w-14 overflow-hidden rounded-full border border-border bg-muted transition-colors group-hover:border-foreground sm:h-16 sm:w-16">
        {image ? <Image src={image} alt={category.label} fittingType="fill" className="h-full w-full object-cover" /> : null}
      </span>
      <span className="text-center text-[10px] font-medium leading-tight text-foreground/80 md:text-[11px]">
        {category.label}
      </span>
    </Link>
  );
}

export function CategoryStrip({ products = [] }) {
  const total = products.length;

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-4" aria-label="Shop by category">
      {/* Mobile: two rows of five */}
      <div className="space-y-4 md:hidden">
        {MOBILE_CATEGORY_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="grid grid-cols-5 gap-x-1.5 gap-y-3">
            {row.map((category, columnIndex) => (
              <Circle
                key={category.label}
                category={category}
                image={total ? products[(rowIndex * 5 + columnIndex) % total]?.image : null}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Desktop: two rows of eight */}
      <div className="hidden space-y-3 md:block">
        {CATEGORY_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="grid grid-cols-8 gap-x-2 gap-y-3">
            {row.map((category, columnIndex) => (
              <Circle
                key={category.label}
                category={category}
                image={total ? products[(rowIndex * 8 + columnIndex) % total]?.image : null}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { ArrowRight } from "lucide-react";

export function MegaMenu({ item, featured }) {
  if (!item) return null;

  return (
    <div className="absolute inset-x-0 top-full z-50 border-b border-border bg-card shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]">
      <div className="mx-auto flex max-w-[1440px] gap-12 px-6 py-7">
        {item.columns.map((column) => (
          <div key={column.title} className="min-w-[150px]">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{column.title}</p>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to="/shop"
                    search={link.search}
                    className="text-[13px] font-medium text-foreground/80 transition-colors hover:text-price"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {featured ? (
          <Link to="/shop" search={item.search} className="ml-auto group hidden w-[240px] shrink-0 lg:block">
            <div className="aspect-[4/5] overflow-hidden rounded-[2px] bg-muted">
              <Image
                src={featured.image}
                alt={featured.title}
                fittingType="fill"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-[0.12em]">
              Shop {item.label}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
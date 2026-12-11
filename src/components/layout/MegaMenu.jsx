import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LayoutGrid } from "lucide-react";
import { Image } from "@/components/ui/image";
import { NAV } from "@/lib/nav-config";
import { collectionFor, collectionLink } from "@/lib/collection-urls";
import { listProductsFn } from "@/lib/server-fns";

function CircleTile({ label, image }) {
  return (
    <Link {...collectionLink(collectionFor(label))} className="group flex flex-col items-center gap-1.5">
      <span className="h-[72px] w-[72px] overflow-hidden rounded-full bg-muted ring-1 ring-transparent transition group-hover:ring-foreground">
        {image ? (
          <Image src={image} alt={label} fittingType="fill" className="h-full w-full object-cover" />
        ) : null}
      </span>
      <span className="max-w-[92px] text-center text-[11px] leading-tight text-foreground/85 group-hover:text-foreground">
        {label}
      </span>
    </Link>
  );
}

export function MegaMenu({ item }) {
  const [active, setActive] = useState(item?.label);
  const [images, setImages] = useState([]);
  const load = useServerFn(listProductsFn);

  useEffect(() => {
    setActive(item?.label);
  }, [item?.label]);

  useEffect(() => {
    let alive = true;
    load({ data: { first: 14 } })
      .then((page) => {
        if (alive) setImages((page.products || []).map((product) => product.image).filter(Boolean));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [load]);

  if (!item) return null;

  const current = NAV.find((entry) => entry.label === active) || item;
  const labels = [];
  current.columns.forEach((column) => {
    column.links.forEach((link) => {
      if (!labels.includes(link.label)) labels.push(link.label);
    });
  });
  const tiles = ["View All", ...labels].slice(0, 21);

  return (
    <div className="absolute inset-x-0 top-full z-50 border-b border-border bg-card shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]">
      <div className="mx-auto flex max-w-[1440px]">
        <ul className="w-[196px] shrink-0 bg-muted py-2" aria-label="Categories">
          {NAV.map((entry) => {
            const isActive = entry.label === current.label;
            return (
              <li key={entry.label}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(entry.label)}
                  onFocus={() => setActive(entry.label)}
                  className={`flex w-full items-center justify-between px-4 py-[7px] text-left text-[12px] ${
                    isActive ? "bg-border/70 font-semibold" : "hover:bg-border/40"
                  }`}
                >
                  {entry.label}
                  <span className="text-muted-foreground">›</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="min-w-0 flex-1 px-6 py-5">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-[#d35400]" strokeWidth={2} />
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#d35400]">
              Shop {current.label}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-x-3 gap-y-5">
            {tiles.map((label, index) => (
              <CircleTile key={label} label={label} image={images[index % (images.length || 1)]} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
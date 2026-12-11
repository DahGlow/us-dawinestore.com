import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronRight, Headphones, Heart, Home, User, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useStoreUi } from "@/lib/store-ui";
import { BANNER_IMAGES, MOBILE_MENU } from "@/lib/nav-config";
import { collectionFor, collectionLink } from "@/lib/collection-urls";
import { listProductsFn } from "@/lib/server-fns";

// Slide-in category drawer for mobile (photo 4).
export function MobileMenu() {
  const { menuOpen, setMenuOpen } = useStoreUi();
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const load = useServerFn(listProductsFn);

  useEffect(() => {
    if (!menuOpen || images.length) return;
    load({ data: { first: 12 } })
      .then((page) => setImages((page.products || []).map((product) => product.image).filter(Boolean)))
      .catch(() => {});
  }, [menuOpen, images.length, load]);

  const go = (event, label) => {
    event.preventDefault();
    setMenuOpen(false);
    const target = collectionLink(collectionFor(label));
    navigate({ to: target.to, params: target.params, search: target.search });
  };

  return (
    <div className={`fixed inset-0 z-50 md:hidden ${menuOpen ? "" : "pointer-events-none"}`}>
      <div
        onClick={() => setMenuOpen(false)}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`absolute inset-y-0 left-0 flex w-[86%] max-w-[340px] flex-col bg-card shadow-2xl transition-transform duration-300 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
          className="absolute -right-11 top-2 flex h-9 w-9 items-center justify-center bg-white/90 text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex-1 overflow-y-auto py-2">
          {MOBILE_MENU.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={(event) => go(event, label)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left"
            >
              <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-muted">
                {images.length ? (
                  <Image
                    src={images[index % images.length]}
                    alt={label}
                    fittingType="fill"
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </span>
              <span className="flex-1 text-[14px] font-medium">{label}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 border-t border-border py-2">
          {[
            { label: "Home", Icon: Home, to: "/" },
            { label: "Wishlist", Icon: Heart, to: "/wishlist" },
            { label: "Support", Icon: Headphones, to: "/support", img: BANNER_IMAGES.customerCare },
            { label: "Me", Icon: User, to: "/account" },
          ].map(({ label, Icon, to, img }) => (
            <Link
              key={label}
              to={to}
              onClick={() => setMenuOpen(false)}
              className="flex flex-col items-center gap-1 py-1 text-[10px] text-foreground/70"
            >
              {img ? (
                <img src={img} alt="" className="h-5 w-5 rounded-full object-cover" />
              ) : (
                <Icon className="h-5 w-5" strokeWidth={1.7} />
              )}
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Camera, Heart, Mail, Menu, Search } from "lucide-react";
import { CartIcon } from "./icons";
import { useStoreUi } from "@/lib/store-ui";
import { MOBILE_NAV_TABS } from "@/lib/nav-config";

// Mobile chrome. At the top of the home page it floats transparently over the
// banner artwork; after a scroll it becomes a white bar with the category strip.
// A deeper scroll turns the logo row into a square search bar.
export function MobileHeader({ cartCount = 0, wishlistCount = 0 }) {
  const { setMenuOpen } = useStoreUi();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [deep, setDeep] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      setDeep(window.scrollY > 170);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overlay = pathname === "/" && !scrolled;

  return (
    <header
      className={`sticky top-0 z-40 md:hidden ${
        overlay ? "bg-transparent text-white" : "bg-background text-foreground"
      }`}
    >
      <div className="flex h-12 items-center gap-2.5 px-3">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Menu" className="shrink-0">
          <Menu className="h-5 w-5" strokeWidth={1.9} />
        </button>

        <Link to="/messages" aria-label="Messages" className="relative shrink-0">
          <Mail className="h-5 w-5" strokeWidth={1.9} />
          <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-price" />
        </Link>

        {deep ? (
          <>
            <div className="flex h-8 min-w-0 flex-1 items-center gap-1 rounded-md border border-foreground/25 pl-2">
              <Link to="/visual-search" aria-label="Visual search" className="shrink-0">
                <Camera className="h-4 w-4" strokeWidth={1.9} />
              </Link>
              <Link to="/search" className="min-w-0 flex-1 truncate pr-1 text-[11px] text-muted-foreground">
                Search products
              </Link>
            </div>
            <Link
              to="/search"
              aria-label="Search"
              className="flex h-8 w-9 shrink-0 items-center justify-center rounded-md bg-foreground text-background"
            >
              <Search className="h-4 w-4" strokeWidth={2.2} />
            </Link>
          </>
        ) : (
          <>
            <Link to="/" className="mx-auto text-[17px] font-black leading-none tracking-[-0.02em]">
              DAWINE<span className={overlay ? "" : "text-price"}>STORE</span>
            </Link>
            <Link to="/search" aria-label="Search" className="shrink-0">
              <Search className="h-5 w-5" strokeWidth={1.9} />
            </Link>
          </>
        )}

        <Link to="/wishlist" aria-label="Wishlist" className="relative shrink-0">
          <Heart className="h-5 w-5" strokeWidth={1.9} />
          {wishlistCount > 0 ? (
            <span className="absolute -right-1.5 -top-1.5 h-2 w-2 rounded-full bg-price" />
          ) : null}
        </Link>

        <Link to="/cart" aria-label="Shopping bag" className="relative shrink-0">
          <CartIcon className="h-5 w-5" strokeWidth={1.9} />
          {cartCount > 0 ? (
            <span className="absolute -right-2 -top-1.5 min-w-[15px] rounded-full bg-price px-1 text-center text-[9px] font-bold leading-[15px] text-white">
              {cartCount}
            </span>
          ) : null}
        </Link>
      </div>

      <div
        className={`flex items-center gap-5 overflow-x-auto px-3 no-scrollbar transition-all ${
          scrolled ? "bg-[#fdeef0] py-2 opacity-100" : "pointer-events-none h-0 py-0 opacity-0"
        }`}
        aria-hidden={!scrolled}
      >
        {MOBILE_NAV_TABS.map((tab, index) => (
          <Link
            key={tab.label}
            to="/shop"
            search={tab.search}
            className={`whitespace-nowrap text-[12px] ${
              index === 0
                ? "border-b-2 border-foreground pb-0.5 font-bold text-foreground"
                : "font-medium text-foreground/70"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
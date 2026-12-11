import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Camera, Heart, Mail, Menu, Search } from "lucide-react";
import { CartIcon } from "./icons";
import { useStoreUi } from "@/lib/store-ui";
import { MOBILE_NAV_TABS } from "@/lib/nav-config";

// Mobile chrome: a logo row that turns into a search bar once you scroll,
// plus the category tab row that sits on the banner at the top and turns
// into a plain pink strip after it.
export function MobileHeader({ cartCount = 0, wishlistCount = 0 }) {
  const { setMenuOpen } = useStoreUi();
  const navigate = useNavigate();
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

  return (
    <header className="sticky top-0 z-40 bg-background md:hidden">
      <div className="flex h-12 items-center gap-2.5 px-3">
        {deep ? (
          <Link
            to="/search"
            className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-foreground/70 px-3"
          >
            <Search className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">Search products</span>
            <button
              type="button"
              aria-label="Visual search"
              onClick={(event) => {
                event.preventDefault();
                navigate({ to: "/visual-search" });
              }}
            >
              <Camera className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </Link>
        ) : (
          <>
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Menu">
              <Menu className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <Link to="/messages" aria-label="Messages" className="relative">
              <Mail className="h-5 w-5" strokeWidth={1.8} />
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-price" />
            </Link>
            <Link to="/" className="mx-auto text-[17px] font-black leading-none tracking-[-0.02em]">
              DAWINE<span className="text-price">STORE</span>
            </Link>
          </>
        )}

        <div className={`flex items-center gap-3 ${deep ? "" : "ml-0"}`}>
          {deep ? null : (
            <Link to="/search" aria-label="Search">
              <Search className="h-5 w-5" strokeWidth={1.8} />
            </Link>
          )}
          <Link to="/wishlist" aria-label="Wishlist" className="relative">
            <Heart className="h-5 w-5" strokeWidth={1.8} />
            {wishlistCount > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 h-2 w-2 rounded-full bg-price" />
            ) : null}
          </Link>
          <Link to="/cart" aria-label="Shopping bag" className="relative">
            <CartIcon className="h-5 w-5" strokeWidth={1.8} />
            {cartCount > 0 ? (
              <span className="absolute -right-2 -top-1.5 min-w-[15px] rounded-full bg-price px-1 text-center text-[9px] font-bold leading-[15px] text-white">
                {cartCount}
              </span>
            ) : null}
          </Link>
        </div>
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
                ? "border-b-2 border-price pb-0.5 font-bold text-foreground"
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
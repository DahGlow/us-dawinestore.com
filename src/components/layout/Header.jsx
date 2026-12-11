import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, User, Heart, Globe, Menu, X, Mail } from "lucide-react";
import { TopBanner } from "./TopBanner";
import { MegaMenu } from "./MegaMenu";
import { SearchPanel } from "./SearchPanel";
import { CartMega } from "./CartMega";
import { AccountMega } from "./AccountMega";
import { CartIcon } from "./icons";
import { NAV, BANNER_IMAGES } from "@/lib/nav-config";
import { useStoreUi } from "@/lib/store-ui";

function SearchField({ value, onChange, onSubmit, onFocus, className = "" }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      onClick={onFocus}
      className={`flex h-10 items-center gap-2 rounded-[2px] border border-input bg-card px-3 ${className}`}
    >
      <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        placeholder="Search products, brands and more"
        aria-label="Search products"
        className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
      />
    </form>
  );
}

export function Header({ wishlistCount = 0, cartCount = 0, signedIn = false }) {
  const [openMega, setOpenMega] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  const { openCart, openLogin, menuOpen, setMenuOpen, openLocale } = useStoreUi();

  const submitSearch = () => {
    setSearchOpen(false);
    navigate({ to: "/shop", search: term ? { q: term } : {} });
  };

  return (
    <header className="sticky top-0 z-40 bg-background">
      <TopBanner />

      {/* Desktop header */}
      <div className="relative hidden border-b border-border md:block" onMouseLeave={() => setSearchOpen(false)}>
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-8 px-4">
          <Link to="/" className="shrink-0 text-[26px] font-black leading-none tracking-[-0.03em]">
            DAWINE<span className="text-price">STORE</span>
          </Link>

          <div className="mx-auto w-full max-w-[560px]">
            <SearchField
              value={term}
              onChange={setTerm}
              onSubmit={submitSearch}
              onFocus={() => setSearchOpen(true)}
            />
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <div className="group relative">
              <button
                type="button"
                onClick={openLocale}
                className="flex items-center gap-1 text-[12px] font-semibold"
                aria-label="Language and currency"
              >
                <Globe className="h-[18px] w-[18px]" />
                US
              </button>
              <div className="invisible absolute right-0 top-full z-50 w-52 rounded-[2px] border border-border bg-card p-3 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Shipping to</p>
                <p className="mt-1 text-[13px] font-semibold">United States</p>
                <p className="mt-2 text-[11px] text-muted-foreground">Prices in USD · Free shipping over $75</p>
              </div>
            </div>

            <div className="group/account relative">
              {signedIn ? (
                <>
                  <Link to="/account" aria-label="Account" className="relative block">
                    <User className="h-[21px] w-[21px]" strokeWidth={1.6} />
                    <span className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </Link>
                  <div className="invisible absolute right-0 top-full z-50 w-[268px] pt-3 opacity-0 transition-opacity duration-150 group-hover/account:visible group-hover/account:opacity-100 group-focus-within/account:visible group-focus-within/account:opacity-100">
                    <AccountMega />
                  </div>
                </>
              ) : (
                <button type="button" onClick={openLogin} aria-label="Log in" className="block">
                  <User className="h-[21px] w-[21px]" strokeWidth={1.6} />
                </button>
              )}
            </div>

            <Link to="/wishlist" aria-label="Wishlist" className="relative">
              <Heart className="h-[21px] w-[21px]" strokeWidth={1.6} />
              {wishlistCount > 0 ? (
                <span className="absolute -right-2 -top-2 min-w-[16px] rounded-full bg-price px-1 text-center text-[10px] font-bold leading-4 text-white">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>

            <div className="group/cart relative">
              <button type="button" onClick={openCart} aria-label="Shopping bag" className="relative block">
                <CartIcon className="h-[21px] w-[21px]" strokeWidth={1.6} />
                {cartCount > 0 ? (
                  <span className="absolute -right-2 -top-2 min-w-[16px] rounded-full bg-price px-1 text-center text-[10px] font-bold leading-4 text-white">
                    {cartCount}
                  </span>
                ) : null}
              </button>
              <div className="invisible absolute right-0 top-full z-50 w-[340px] pt-3 opacity-0 transition-opacity duration-150 group-hover/cart:visible group-hover/cart:opacity-100">
                <CartMega />
              </div>
            </div>

            <Link to="/support" aria-label="Customer care" className="h-6 w-6 overflow-hidden rounded-[2px]">
              <img src={BANNER_IMAGES.customerCare} alt="Customer care" className="h-full w-full object-cover" />
            </Link>
          </div>
        </div>
        {searchOpen ? <SearchPanel onClose={() => setSearchOpen(false)} /> : null}
      </div>

      {/* Desktop nav + mega menu */}
      <div className="relative hidden bg-foreground text-background md:block" onMouseLeave={() => setOpenMega(null)}>
        <nav className="mx-auto flex max-w-[1440px] items-center gap-7 px-4" aria-label="Categories">
          {NAV.map((item) => (
            <Link
              key={item.label}
              to="/shop"
              search={item.search}
              onMouseEnter={() => setOpenMega(item.label)}
              onFocus={() => setOpenMega(item.label)}
              className="py-2.5 text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors hover:text-price"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {openMega ? <MegaMenu item={NAV.find((item) => item.label === openMega)} /> : null}
      </div>

      {/* Mobile header */}
      <div className="border-b border-border md:hidden">
        <div className="flex h-12 items-center gap-2.5 px-3">
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/account/notifications" aria-label="Messages" className="relative">
            <Mail className="h-5 w-5" strokeWidth={1.7} />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-price" />
          </Link>
          <Link to="/" className="mx-auto text-[17px] font-black leading-none tracking-[-0.02em]">
            DAWINE<span className="text-price">STORE</span>
          </Link>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileSearch((current) => !current)} aria-label="Search">
              <Search className="h-5 w-5" strokeWidth={1.7} />
            </button>
            <Link to="/wishlist" aria-label="Wishlist" className="relative">
              <Heart className="h-5 w-5" strokeWidth={1.7} />
              {wishlistCount > 0 ? <span className="absolute -right-1.5 -top-1.5 h-2 w-2 rounded-full bg-price" /> : null}
            </Link>
            <button type="button" onClick={openCart} aria-label="Shopping bag" className="relative">
              <CartIcon className="h-5 w-5" strokeWidth={1.7} />
              {cartCount > 0 ? (
                <span className="absolute -right-2 -top-1.5 min-w-[15px] rounded-full bg-price px-1 text-center text-[9px] font-bold leading-[15px] text-white">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
        {mobileSearch ? (
          <div className="px-3 pb-2.5">
            <SearchField value={term} onChange={setTerm} onSubmit={submitSearch} />
          </div>
        ) : null}
        <div className="flex gap-4 overflow-x-auto border-t border-border px-3 py-2 no-scrollbar">
          {NAV.slice(0, 8).map((item) => (
            <Link
              key={item.label}
              to="/shop"
              search={item.search}
              className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.06em]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
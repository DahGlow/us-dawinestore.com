import { Link, useLocation } from "@tanstack/react-router";
import { Home, LayoutGrid, Heart, ShoppingBag, User } from "lucide-react";
import { useStoreUi } from "@/lib/store-ui";

const TABS = [
  { label: "Home", to: "/", Icon: Home },
  { label: "Shop", to: "/shop", Icon: LayoutGrid },
  { label: "Wishlist", to: "/wishlist", Icon: Heart },
];

export function MobileTabBar({ cartCount = 0 }) {
  const { openCart } = useStoreUi();
  const { pathname } = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        {TABS.map(({ label, to, Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={label}
              to={to}
              className={`flex flex-col items-center gap-1 py-2 text-[10px] font-medium ${active ? "text-foreground" : "text-muted-foreground"}`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2 : 1.6} />
              {label}
            </Link>
          );
        })}
        <button type="button" onClick={openCart} className="relative flex flex-col items-center gap-1 py-2 text-[10px] font-medium text-muted-foreground">
          <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
          Bag
          {cartCount > 0 ? (
            <span className="absolute right-[22%] top-1 min-w-[15px] rounded-full bg-price px-1 text-center text-[9px] font-bold leading-[15px] text-white">
              {cartCount}
            </span>
          ) : null}
        </button>
        <Link
          to="/account"
          className={`flex flex-col items-center gap-1 py-2 text-[10px] font-medium ${
            pathname.startsWith("/account") ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          <User className="h-5 w-5" strokeWidth={pathname.startsWith("/account") ? 2 : 1.6} />
          Account
        </Link>
      </div>
    </nav>
  );
}
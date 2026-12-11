import { Link, useLocation } from "@tanstack/react-router";
import { LayoutGrid, TrendingUp, User } from "lucide-react";
import { CartIcon } from "./icons";

const TABS = [
  { label: "Shop", to: "/", kind: "shop" },
  { label: "Category", to: "/categories", Icon: LayoutGrid },
  { label: "Trends", to: "/super-deals", Icon: TrendingUp },
  { label: "Cart", to: "/cart", kind: "cart" },
  { label: "Me", to: "/account", Icon: User },
];

// Mobile bottom bar (photo 2): Shop, Category, Trends, Cart, Me.
export function MobileTabBar({ cartCount = 0 }) {
  const { pathname } = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background md:hidden">
      <div className="grid grid-cols-5">
        {TABS.map(({ label, to, Icon, kind }) => {
          const active = kind === "shop" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={label}
              to={to}
              className={`relative flex flex-col items-center gap-1 py-2 text-[10px] font-medium ${
                active ? "text-price" : "text-muted-foreground"
              }`}
            >
              {kind === "shop" ? (
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-[5px] text-[11px] font-black text-white ${
                    active ? "bg-price" : "bg-foreground/70"
                  }`}
                >
                  D
                </span>
              ) : kind === "cart" ? (
                <CartIcon className="h-5 w-5" strokeWidth={active ? 2 : 1.6} />
              ) : (
                <Icon className="h-5 w-5" strokeWidth={active ? 2 : 1.6} />
              )}
              {label}
              {kind === "cart" && cartCount > 0 ? (
                <span className="absolute right-[24%] top-1 min-w-[15px] rounded-full bg-price px-1 text-center text-[9px] font-bold leading-[15px] text-white">
                  {cartCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
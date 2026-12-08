import { Link } from "@tanstack/react-router";
import { Bell, BellRing, ChevronRight, CreditCard, Heart, HelpCircle, LogOut, MapPin, Package, User } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useStoreUi } from "@/lib/store-ui";

const LINKS = [
  { label: "My Orders", to: "/account/orders", Icon: Package },
  { label: "Wishlist", to: "/wishlist", Icon: Heart },
  { label: "My Info", to: "/account/info", Icon: User },
  { label: "Addresses", to: "/account/addresses", Icon: MapPin },
  { label: "Gift Cards", to: "/account/gift-cards", Icon: CreditCard },
  { label: "Notify Me List", to: "/account/notify", Icon: BellRing },
  { label: "Notifications", to: "/account/notifications", Icon: Bell },
  { label: "Get Help", to: "/account/help", Icon: HelpCircle },
];

// Desktop account dropdown shown when the profile icon is hovered.
export function AccountMega() {
  const { user, isAuthenticated, logout } = useAuth();
  const { setLoginOpen } = useStoreUi();

  return (
    <div className="rounded-2xl border border-border bg-card p-2.5 shadow-xl">
      <div className="px-2 pb-2">
        <p className="truncate text-[13px] font-bold">{user?.full_name || user?.email?.split("@")[0] || "Welcome"}</p>
        <p className="truncate text-[11px] text-muted-foreground">{user?.email || "Log in to track orders and save favourites"}</p>
      </div>

      <ul className="border-t border-border pt-1.5">
        {LINKS.map(({ label, to, Icon }) => (
          <li key={label}>
            <Link
              to={to}
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12px] transition-colors hover:bg-muted"
            >
              <Icon className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.7} />
              <span className="flex-1">{label}</span>
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-1.5 border-t border-border pt-2">
        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => logout()}
            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] font-semibold text-price transition-colors hover:bg-muted"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} /> Sign out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setLoginOpen(true)}
            className="h-9 w-full rounded-full bg-foreground text-[11px] font-bold uppercase tracking-[0.14em] text-background"
          >
            Log in / Sign up
          </button>
        )}
      </div>
    </div>
  );
}
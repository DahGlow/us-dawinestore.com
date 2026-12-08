import { Link, useLocation } from "@tanstack/react-router";
import {
  Bell,
  CreditCard,
  FolderTree,
  Globe,
  Layers,
  ShieldAlert,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Package,
  PackagePlus,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const ACCOUNT_GROUPS = [
  [
    { label: "My orders", to: "/account/orders", Icon: Package },
    { label: "Gift Cards", to: "/account/gift-cards", Icon: CreditCard },
  ],
  [
    { label: "Notify Me List", to: "/account/notify", Icon: Megaphone },
    { label: "Notifications", to: "/account/notifications", Icon: Bell },
  ],
  [
    { label: "My Info", to: "/account/info", Icon: User },
    { label: "Addresses", to: "/account/addresses", Icon: MapPin },
    { label: "Get Help", to: "/account/help", Icon: HelpCircle },
  ],
];

export const ACCOUNT_LINKS = ACCOUNT_GROUPS.flat();

export const ADMIN_LINKS = [
  { label: "Overview", to: "/admin", Icon: LayoutDashboard },
  { label: "Orders", to: "/admin/orders", Icon: Package },
  { label: "Products", to: "/admin/products", Icon: Store },
  { label: "Shopify", to: "/admin/shopify", Icon: ShoppingBag },
  { label: "Import bulk products", to: "/admin/import/bulk", Icon: PackagePlus },
  { label: "Import by store", to: "/admin/import/store", Icon: Globe },
  { label: "Import by collection", to: "/admin/import/collection", Icon: Layers },
  { label: "Security", to: "/admin/security", Icon: ShieldAlert },
  { label: "API access", to: "/admin/shopify-access", Icon: KeyRound },
  { label: "Project Files", to: "/admin/files", Icon: FolderTree },
];

// Desktop account navigation: plain surface, hairline groups, no cards.
export function AccountSidebar() {
  const { logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <nav className="hidden w-full shrink-0 lg:block lg:w-[206px]">
      <p className="pb-3 text-[15px] font-bold">Account</p>

      {ACCOUNT_GROUPS.map((group, groupIndex) => (
        <ul key={groupIndex} className="border-t border-border py-1.5">
          {group.map(({ label, to, Icon }) => {
            const active = pathname === to;
            return (
              <li key={label} className="relative">
                {active ? <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 bg-foreground" /> : null}
                <Link
                  to={to}
                  className={cn(
                    "flex items-center gap-2.5 py-2 pl-2.5 text-[12px] transition-colors",
                    active ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.6} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      ))}

      <div className="border-t border-border pt-1.5">
        <button
          type="button"
          onClick={() => logout()}
          className="flex w-full items-center gap-2.5 py-2 pl-2.5 text-[12px] text-muted-foreground hover:text-foreground"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.6} />
          Sign Out
        </button>
      </div>
    </nav>
  );
}
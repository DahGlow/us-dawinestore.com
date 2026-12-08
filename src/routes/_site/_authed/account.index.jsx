import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  BellRing,
  ChevronRight,
  Heart,
  CreditCard,
  HelpCircle,
  Lock,
  LogOut,
  MapPin,
  Package,
  User,
} from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { ProductCard } from "@/components/product/ProductCard";
import { Image } from "@/components/ui/image";
import { listProductsFn, getShopInfoFn } from "@/lib/server-fns";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";
import { useAuth } from "@/lib/AuthContext";
import { money } from "@/lib/format";

export const Route = createFileRoute("/_site/_authed/account/")({
  loader: async () => {
    const [catalog, shop] = await Promise.all([listProductsFn({ data: { first: 10 } }), getShopInfoFn()]);
    return { recommended: catalog.products.slice(0, 5), shop };
  },
  head: () => ({ meta: [{ title: "My account — DawineStore" }] }),
  component: AccountPage,
});

const SETTINGS = [
  { label: "My Info", to: "/account/info", Icon: User },
  { label: "Addresses", to: "/account/addresses", Icon: MapPin },
  { label: "Gift Cards", to: "/account/gift-cards", Icon: CreditCard },
  { label: "Notify Me List", to: "/account/notify", Icon: BellRing },
  { label: "Notifications", to: "/account/notifications", Icon: Bell },
  { label: "Get Help", to: "/account/help", Icon: HelpCircle },
];

function WishlistTile({ product }) {
  return (
    <Link to="/product/$handle" params={{ handle: product.handle }} className="block overflow-hidden rounded-2xl border border-border bg-card">
      <span className="block aspect-[4/5] overflow-hidden rounded-t-2xl bg-muted">
        <Image src={product.image} alt={product.title} fittingType="fill" className="h-full w-full object-cover" />
      </span>
      <div className="p-2.5">
        <p className="truncate text-[12px] font-semibold">{product.title}</p>
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <Lock className="h-2.5 w-2.5" strokeWidth={1.8} /> Shared · 1 product
        </p>
        <p className="price-tag mt-1 text-[12px] font-bold">{money(product.price, product.currency)}</p>
      </div>
    </Link>
  );
}

function AccountPage() {
  const { user } = Route.useRouteContext();
  const { recommended, shop } = Route.useLoaderData();
  const { items, has, toggle } = useWishlist();
  const { add } = useCart();
  const { logout } = useAuth();
  const ordersUrl = shop.domain ? `${shop.domain}/account` : null;

  return (
    <AccountShell
      back={false}
      title={user?.full_name || user?.email?.split("@")[0] || "My account"}
      subtitle={user?.email}
    >
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-[15px] font-bold">My Orders</h2>
          <Link
            to="/account/orders"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            View all <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-border px-4 py-4">
          <Package className="h-6 w-6 shrink-0 text-muted-foreground" strokeWidth={1.5} />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold">No orders on this device yet</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Every order you place at checkout is confirmed and tracked by Shopify.
            </p>
          </div>
          {ordersUrl ? (
            <a
              href={ordersUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center border border-foreground px-4 text-[10px] font-bold uppercase tracking-[0.14em] hover:bg-foreground hover:text-background"
            >
              Open my orders
            </a>
          ) : null}
        </div>
      </section>

      <section className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-[15px] font-bold">Wishlist</h2>
          <Link
            to="/wishlist"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            View all <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="border-t border-border px-4 py-4">
          {items.length === 0 ? (
            <div className="flex items-center gap-3">
              <Heart className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.6} />
              <p className="text-[12px] text-muted-foreground">Tap the heart on a product to save it here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {items.slice(0, 2).map((product) => (
                <WishlistTile key={product.handle} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Mobile: settings list + sign out (desktop uses the sidebar) */}
      <section className="mt-4 overflow-hidden rounded-2xl border border-border bg-card lg:hidden">
        <h2 className="px-4 py-3 text-[15px] font-bold">Settings &amp; Preferences</h2>
        <ul className="border-t border-border">
          {SETTINGS.map(({ label, to, Icon }) => (
            <li key={label} className="border-b border-border last:border-b-0">
              <Link to={to} className="flex items-center gap-3 px-4 py-3.5 text-[13px]">
                <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.7} />
                <span className="flex-1">{label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        onClick={() => logout()}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card py-3 text-[12px] font-semibold lg:hidden"
      >
        <LogOut className="h-4 w-4 text-price" strokeWidth={1.8} />
        Sign out
      </button>

      <section className="mt-6">
        <h2 className="text-[15px] font-bold">Recommended For You</h2>
        <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {recommended.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              wishlisted={has(product.handle)}
              onWishlist={toggle}
              onAdd={(item) => add(item.variantId)}
            />
          ))}
        </div>
      </section>
    </AccountShell>
  );
}
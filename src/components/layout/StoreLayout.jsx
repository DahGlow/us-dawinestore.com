import { useLocation } from "@tanstack/react-router";
import { StoreUiProvider, useStoreUi } from "@/lib/store-ui";
import { CartProvider, useCart } from "@/lib/cart-store";
import { WishlistProvider, useWishlist } from "@/lib/wishlist-store";
import { useAuth } from "@/lib/AuthContext";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { LoginModal } from "@/components/auth/LoginModal";
import { LocaleModal } from "@/components/layout/LocaleModal";
import { I18nProvider } from "@/lib/i18n";

function StoreChrome({ children }) {
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const { localeOpen, setLocaleOpen } = useStoreUi();

  // The admin is its own full-screen workspace: no storefront header or footer.
  if (pathname.startsWith("/admin")) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-foreground focus:px-3 focus:py-2 focus:text-[12px] focus:text-background"
      >
        Skip to content
      </a>
      <Header cartCount={cartCount} wishlistCount={wishlistCount} signedIn={isAuthenticated} />
      <main id="main" className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <Footer />
      <MobileTabBar cartCount={cartCount} />
      <MobileMenu />
      <CartDrawer />
      <LoginModal />
      {localeOpen ? <LocaleModal open onOpenChange={setLocaleOpen} /> : null}
    </div>
  );
}

export function StoreLayout({ children }) {
  return (
    <I18nProvider>
      <StoreUiProvider>
        <WishlistProvider>
          <CartProvider>
            <StoreChrome>{children}</StoreChrome>
          </CartProvider>
        </WishlistProvider>
      </StoreUiProvider>
    </I18nProvider>
  );
}
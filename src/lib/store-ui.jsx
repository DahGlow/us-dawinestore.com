import { createContext, useCallback, useContext, useMemo, useState } from "react";

const StoreUiContext = createContext(null);

// Small pieces of storefront UI state shared by the header, drawers and sheets.
export function StoreUiProvider({ children }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [localeOpen, setLocaleOpen] = useState(false);

  const openLogin = useCallback(() => {
    setMenuOpen(false);
    setLoginOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      loginOpen,
      setLoginOpen,
      openLogin,
      cartOpen,
      setCartOpen,
      openCart: () => setCartOpen(true),
      menuOpen,
      setMenuOpen,
      localeOpen,
      setLocaleOpen,
      openLocale: () => setLocaleOpen(true),
    }),
    [loginOpen, cartOpen, menuOpen, localeOpen, openLogin],
  );

  return <StoreUiContext.Provider value={value}>{children}</StoreUiContext.Provider>;
}

export function useStoreUi() {
  const ctx = useContext(StoreUiContext);
  if (!ctx) throw new Error("useStoreUi must be used within <StoreUiProvider>");
  return ctx;
}
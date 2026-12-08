import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const WISHLIST_KEY = "dawine_wishlist";

const WishlistContext = createContext(null);

function readStored() {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(readStored());
  }, []);

  const write = useCallback((next) => {
    setItems(next);
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  }, []);

  const toggle = useCallback(
    (product) => {
      const current = readStored();
      const exists = current.some((item) => item.handle === product.handle);
      write(exists ? current.filter((item) => item.handle !== product.handle) : [...current, product]);
    },
    [write],
  );

  const remove = useCallback((handle) => write(readStored().filter((item) => item.handle !== handle)), [write]);
  const clear = useCallback(() => write([]), [write]);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      has: (handle) => items.some((item) => item.handle === handle),
      toggle,
      remove,
      clear,
    }),
    [items, toggle, remove, clear],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within <WishlistProvider>");
  return ctx;
}
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addCartLinesFn, createCartFn, getCartFn, removeCartLineFn, updateCartLineFn } from "@/lib/server-fns";
import { useStoreUi } from "@/lib/store-ui";

const CART_KEY = "dawine_cart_id";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const { setCartOpen } = useStoreUi();

  useEffect(() => {
    const stored = window.localStorage.getItem(CART_KEY);
    if (!stored) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    getCartFn({ data: { cartId: stored } })
      .then((result) => {
        if (cancelled) return;
        if (!result) window.localStorage.removeItem(CART_KEY);
        setCart(result);
      })
      .catch(() => {
        if (!cancelled) window.localStorage.removeItem(CART_KEY);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((next) => {
    setCart(next);
    if (next?.id) window.localStorage.setItem(CART_KEY, next.id);
  }, []);

  const add = useCallback(
    async (variantId, quantity = 1) => {
      if (!variantId) return;
      setBusy(true);
      try {
        const cartId = window.localStorage.getItem(CART_KEY);
        if (!cartId) {
          const next = await createCartFn({ data: { lines: [{ merchandiseId: variantId, quantity }] } });
          persist(next);
        } else {
          const next = await addCartLinesFn({ data: { cartId, lines: [{ merchandiseId: variantId, quantity }] } });
          if (next) {
            persist(next);
          } else {
            window.localStorage.removeItem(CART_KEY);
            persist(await createCartFn({ data: { lines: [{ merchandiseId: variantId, quantity }] } }));
          }
        }
        setCartOpen(true);
      } finally {
        setBusy(false);
      }
    },
    [persist, setCartOpen],
  );

  const updateQuantity = useCallback(
    async (lineId, quantity) => {
      const cartId = window.localStorage.getItem(CART_KEY);
      if (!cartId) return;
      setBusy(true);
      try {
        if (quantity <= 0) persist(await removeCartLineFn({ data: { cartId, lineId } }));
        else persist(await updateCartLineFn({ data: { cartId, lineId, quantity } }));
      } finally {
        setBusy(false);
      }
    },
    [persist],
  );

  const remove = useCallback(
    async (lineId) => {
      const cartId = window.localStorage.getItem(CART_KEY);
      if (!cartId) return;
      setBusy(true);
      try {
        persist(await removeCartLineFn({ data: { cartId, lineId } }));
      } finally {
        setBusy(false);
      }
    },
    [persist],
  );

  const checkout = useCallback(() => {
    if (!cart?.checkoutUrl) return;
    const framed = window.self !== window.top;
    const tab = framed ? window.open("", "_blank") : null;
    if (framed && !tab) throw new Error("Allow popups to continue to checkout.");
    if (tab) tab.opener = null;
    const url = new URL(cart.checkoutUrl);
    url.searchParams.set("channel", "online_store");
    if (tab) tab.location.replace(url.href);
    else window.location.assign(url.href);
  }, [cart]);

  const value = useMemo(
    () => ({
      cart,
      lines: cart?.lines ?? [],
      count: cart?.totalQuantity ?? 0,
      subtotal: cart?.subtotal ?? null,
      loading,
      busy,
      add,
      updateQuantity,
      remove,
      checkout,
    }),
    [cart, loading, busy, add, updateQuantity, remove, checkout],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
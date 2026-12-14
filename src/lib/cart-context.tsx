"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type CartItem = { slug: string; qty: number; stock_quantity?: number };

interface CartCtx {
  items: CartItem[];
  add: (slug: string, qty?: number, stockQuantity?: number) => void;
  remove: (slug: string) => void;
  inc: (slug: string) => void;
  dec: (slug: string) => void;
  clear: () => void;
  count: number;
}

const CartContext = createContext<CartCtx>({
  items: [],
  add: () => {},
  remove: () => {},
  inc: () => {},
  dec: () => {},
  clear: () => {},
  count: 0,
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  // Must stay false through the first client render (no localStorage during
  // SSR) and flip only after mount, or a returning visitor's non-empty cart
  // causes a hydration mismatch the instant this reads real data.
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("atelier_cart");
      // Reading localStorage is only possible post-mount; there's no external
      // subscription to sync from, so this one-time load has no effect-free form.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // storage unavailable (private browsing, quota) — cart still works in-memory
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem("atelier_cart", JSON.stringify(items));
      } catch {
        // storage unavailable (private browsing, quota) — cart still works in-memory
      }
    }
  }, [items, hydrated]);

  const add = useCallback((slug: string, qty: number = 1, stockQuantity?: number) => {
    setItems(prev => {
      const maxStock = stockQuantity ?? (prev.find(x => x.slug === slug)?.stock_quantity ?? Infinity);
      const i = prev.find(x => x.slug === slug);
      if (maxStock === 0) return prev; // out of stock: block add
      if (i) {
        const newQty = Math.min(i.qty + qty, maxStock);
        return prev.map(x => x.slug === slug ? { ...x, qty: newQty, stock_quantity: maxStock } : x);
      }
      const newQty = Math.min(qty, maxStock);
      return [...prev, { slug, qty: newQty, stock_quantity: maxStock }];
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setItems(prev => prev.filter(x => x.slug !== slug));
  }, []);

  const inc = useCallback((slug: string) => {
    setItems(prev => prev.map(x => {
      if (x.slug !== slug) return x;
      const maxStock = x.stock_quantity ?? Infinity;
      return { ...x, qty: Math.min(x.qty + 1, maxStock) };
    }));
  }, []);

  const dec = useCallback((slug: string) => {
    setItems(prev => prev.map(x => x.slug === slug ? { ...x, qty: Math.max(1, x.qty - 1) } : x));
  }, []);

  const clear = useCallback(() => {
    setItems([]);
  }, []);

  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, inc, dec, clear, count }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

"use client";
import { useEffect, useState } from "react";
import type { Product } from "./products-types";
import type { CartItem } from "./cart-context";

/**
 * Fetches real product data (DB-backed, with SEED fallback server-side) for the
 * given cart items via /api/products, keyed by slug. Re-fetches only when the
 * set of slugs changes, not on every quantity change.
 */
export function useCartProducts(items: CartItem[]) {
  const slugsKey = Array.from(new Set(items.map((i) => i.slug))).sort().join(",");
  const [products, setProducts] = useState<Record<string, Product>>({});

  useEffect(() => {
    if (!slugsKey) {
      setProducts({});
      return;
    }
    let cancelled = false;
    fetch(`/api/products?slugs=${encodeURIComponent(slugsKey)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setProducts(data.products || {});
      })
      .catch(() => {
        if (!cancelled) setProducts({});
      });
    return () => {
      cancelled = true;
    };
  }, [slugsKey]);

  return products;
}

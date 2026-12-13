"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-context";

export function QuickAddButton({ slug, inStock, stockQuantity }: { slug: string; inStock: boolean; stockQuantity?: number }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const effectiveStock = stockQuantity ?? (inStock ? 999 : 0);

  function handleClick() {
    if (effectiveStock === 0) return;
    add(slug, 1, effectiveStock);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      disabled={effectiveStock === 0}
      onClick={handleClick}
      className="w-full py-2.5 px-3 rounded-lg bg-[#1a1b1f] text-white hover:bg-[#2D2D2F] font-label-md text-[11px] transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {effectiveStock === 0 ? "Out of Stock" : added ? "Added ✓" : "+ Quick Add"}
    </button>
  );
}

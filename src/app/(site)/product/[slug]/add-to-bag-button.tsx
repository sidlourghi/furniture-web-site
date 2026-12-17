"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export function AddToBagButton({ slug, stockQuantity, label, isOutOfStock }: { slug: string; stockQuantity: number; label: string; isOutOfStock: boolean }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isOutOfStock) return;
    setMessage("");
    add(slug, qty, stockQuantity);
    router.push("/cart");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 pt-2">
      <div className="flex items-center gap-3">
        <label htmlFor="qty" className="font-label-md text-[11px] uppercase tracking-[0.08em] text-on-surface font-semibold shrink-0">Quantity</label>
        <input id="qty" name="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))} className="w-16 px-3 py-2 rounded-lg border border-border/60 bg-white text-on-surface font-body-sm text-[14px] focus:outline-none focus:ring-2 focus:ring-on-surface/10" />
      </div>
      <button id="addToBagBtn" type="submit" disabled={isOutOfStock} className={`w-full py-4 px-6 rounded-xl text-white font-headline-sm text-[16px] font-semibold transition-[background-color,transform] motion-reduce:transition-none flex items-center justify-center gap-2 shadow-md ${isOutOfStock ? 'bg-neutral-400 cursor-not-allowed opacity-60' : 'bg-on-surface hover:bg-on-surface-hover active:scale-[0.99]'}`}>
        <ShoppingBag aria-hidden className="w-5 h-5" />
        <span id="addToBagLabel">{isOutOfStock ? "Out of Stock" : label}</span>
      </button>
      {message && <p id="cartStockMsg" className="text-danger text-[12px]">{message}</p>}
    </form>
  );
}

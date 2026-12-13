"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
        <label htmlFor="qty" className="font-label-md text-[11px] uppercase tracking-[0.08em] text-[#1a1b1f] font-semibold shrink-0">Quantity</label>
        <input id="qty" name="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))} className="w-16 px-3 py-2 rounded-lg border border-[#E5E5E7]/60 bg-white text-[#1a1b1f] font-body-sm text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1a1b1f]/10" />
      </div>
      <button id="addToBagBtn" type="submit" disabled={isOutOfStock} className={`w-full py-4 px-6 rounded-xl text-white font-headline-sm text-[16px] font-semibold transition-all flex items-center justify-center gap-2 shadow-md ${isOutOfStock ? 'bg-neutral-400 cursor-not-allowed opacity-60' : 'bg-[#1a1b1f] hover:bg-[#2D2D2F] active:scale-[0.99]'}`}>
        <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
        <span id="addToBagLabel">{isOutOfStock ? "Out of Stock" : label}</span>
      </button>
      {message && <p id="cartStockMsg" className="text-[#ba1a1a] text-[12px]">{message}</p>}
      <button type="button" className="w-full py-3.5 px-6 rounded-xl bg-[#F5F5F7] text-[#1a1b1f] font-body-md text-[15px] font-medium hover:bg-[#eeedf3] transition-colors flex items-center justify-center gap-2">
        <span className="font-specs-code text-[10px] uppercase tracking-widest text-[#77767b]">Pay with</span>
        <span className="font-headline-sm text-[15px] text-[#1a1b1f]">Apple Pay</span>
      </button>
    </form>
  );
}

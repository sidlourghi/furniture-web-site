"use client";
import { useCart } from "@/lib/cart-context";
import { getProductBySlug } from "@/lib/products";
import { useState, useEffect } from "react";

export default function CartClient() {
  const { items, remove, inc, dec, count, add } = useCart();
  const [products, setProducts] = useState<Record<string, any>>({});
  useEffect(() => {
    Promise.all(items.map(async (it) => {
      const p = await getProductBySlug(it.slug);
      return [it.slug, p] as const;
    })).then(results => {
      const map: Record<string, any> = {};
      results.forEach(([k, v]) => { if (v) map[k] = v; });
      setProducts(map);
    });
  }, [items]);

  const subtotal = items.reduce((s, it) => {
    const p = products[it.slug];
    return s + (p ? (p.price_base || 0) * it.qty : 0);
  }, 0);

  return (
    <main className="w-full bg-[#faf8fe] min-h-screen pt-28 pb-20">
      <section className="max-w-[1440px] mx-auto px-6 md:px-12">
        <h1 className="font-headline-lg text-[28px] md:text-[40px] font-semibold tracking-tight text-[#1a1b1f] leading-tight mb-2">Your Bag</h1>
        <p className="text-[#46464a] text-[15px] mb-10">{count === 0 ? "Your curated selection is empty." : `${count} item${count>1?"s":""}`}</p>

        {count === 0 ? (
          <div className="bg-[#F5F5F7] rounded-xl p-10 text-center border border-[#E5E5E7]/60">
            <p className="font-headline-sm text-[20px] mb-2">Nothing added yet</p>
            <p className="font-body-sm text-[13px] text-[#46464a] mb-6">Browse the catalog and add pieces to build your space.</p>
            <a href="/catalog" className="inline-block px-6 py-3 rounded-lg bg-[#1a1b1f] text-white font-label-md text-[11px] tracking-[0.04em] uppercase hover:bg-[#2D2D2F] transition-colors">Explore Catalog</a>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 flex flex-col gap-4">
              {items.map((it) => {
                const p = products[it.slug];
                if (!p) return null;
                return (
                  <article key={it.slug} className="group flex gap-4 md:gap-6 bg-[#faf8fe] rounded-xl p-4 md:p-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)] border border-[#E5E5E7]/60">
                    <a href={`/product/${p.slug}`} className="w-24 h-24 md:w-28 md:h-28 shrink-0 rounded-lg bg-[#F5F5F7] overflow-hidden flex items-center justify-center">
                      <img alt={p.name} className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-700" src={p.image} />
                    </a>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <a href={`/product/${p.slug}`}><h3 className="font-headline-sm text-[18px] text-[#1a1b1f] tracking-tight leading-snug truncate">{p.name}</h3></a>
                          <button onClick={() => remove(it.slug)} aria-label="Remove" className="text-[#77767b] hover:text-[#ba1a1a] transition-colors shrink-0"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                        </div>
                        <p className="font-specs-code text-[11px] text-[#86868B] uppercase tracking-wider">{p.ref}</p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-lg bg-[#F5F5F7] shadow-sm px-1 py-0.5">
                          <button onClick={() => dec(it.slug)} aria-label="Decrease" className="w-7 h-7 rounded flex items-center justify-center text-[#46464a] hover:text-[#1a1b1f] transition-colors"><span className="material-symbols-outlined text-[14px]">remove</span></button>
                          <span className="font-specs-code text-[13px] px-2 min-w-[24px] text-center font-semibold">{it.qty}</span>
                          <button onClick={() => { const p = products[it.slug]; const max = p?.stock_quantity ?? Infinity; if (it.qty >= max) return; inc(it.slug); }} aria-label="Increase" className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${products[it.slug] && it.qty >= (products[it.slug].stock_quantity ?? Infinity) ? 'text-[#ccc] cursor-default' : 'text-[#46464a] hover:text-[#1a1b1f]'}`}><span className="material-symbols-outlined text-[14px]">add</span></button>
                        </div>
                        <span className="font-headline-sm text-[16px] text-[#1a1b1f] font-semibold">${(p.price_base * it.qty).toLocaleString()}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <aside className="bg-[#F5F5F7] rounded-xl p-6 h-fit border border-[#E5E5E7]/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
              <h2 className="font-headline-sm text-[20px] mb-4">Summary</h2>
              <div className="flex items-center justify-between mb-2 font-body-sm text-[13px]"><span>Subtotal</span><span className="font-headline-sm text-[16px]">${subtotal.toLocaleString()}</span></div>
              <div className="flex items-center justify-between mb-4 font-body-sm text-[13px] text-[#77767b]"><span>Shipping</span><span>Calculated at checkout</span></div>
              <div className="border-t border-[#E5E5E7]/60 pt-4 flex items-center justify-between mb-6"><span className="font-headline-sm text-[18px]">Estimated Total</span><span className="font-headline-sm text-[20px] text-[#1a1b1f] font-semibold">${subtotal.toLocaleString()}</span></div>
              <a href="/checkout" className="w-full py-3.5 rounded-lg bg-[#1a1b1f] text-white font-label-md text-[11px] uppercase tracking-[0.04em] hover:bg-[#2D2D2F] transition-colors shadow-sm text-center inline-block">Proceed to Checkout</a>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

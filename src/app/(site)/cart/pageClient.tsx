"use client";
import { useCart } from "@/lib/cart-context";
import { useCartProducts } from "@/lib/use-cart-products";
import { siteConfig } from "@/lib/config";
import { ProductImage } from "@/components/product-image";
import Link from "next/link";
import { Trash2, Minus, Plus } from "lucide-react";

export default function CartClient() {
  const { items, remove, inc, dec, count } = useCart();
  const products = useCartProducts(items);

  const subtotal = items.reduce((s, it) => {
    const p = products[it.slug];
    return s + (p ? (p.price_base || 0) * it.qty : 0);
  }, 0);

  return (
    <main className="w-full bg-surface min-h-screen pt-28 pb-20">
      <section className="max-w-[1440px] mx-auto px-6 md:px-12">
        <h1 className="font-headline-lg text-[28px] md:text-[40px] font-semibold tracking-tight text-on-surface leading-tight mb-2">Your Bag</h1>
        <p className="text-on-surface-variant text-[15px] mb-10">{count === 0 ? "Your curated selection is empty." : `${count} item${count>1?"s":""}`}</p>

        {count === 0 ? (
          <div className="bg-surface-container-low rounded-xl p-10 text-center border border-border/60">
            <p className="font-headline-sm text-[20px] mb-2">Nothing added yet</p>
            <p className="font-body-sm text-[13px] text-on-surface-variant mb-6">Browse the catalog and add pieces to build your space.</p>
            <Link href="/catalog" className="inline-block px-6 py-3 rounded-lg bg-on-surface text-white font-label-md text-[11px] tracking-[0.04em] uppercase hover:bg-on-surface-hover transition-colors">Explore Catalog</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 flex flex-col gap-4">
              {items.map((it) => {
                const p = products[it.slug];
                if (!p) return null;
                return (
                  <article key={it.slug} className="group flex gap-4 md:gap-6 bg-surface rounded-xl p-4 md:p-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)] border border-border/60">
                    <Link href={`/product/${p.slug}`} className="w-24 h-24 md:w-28 md:h-28 shrink-0 rounded-lg bg-surface-container-low overflow-hidden flex items-center justify-center">
                      <ProductImage alt={p.name} className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-700" src={p.image} />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <Link href={`/product/${p.slug}`}><h3 className="font-headline-sm text-[18px] text-on-surface tracking-tight leading-snug truncate">{p.name}</h3></Link>
                          <button onClick={() => remove(it.slug)} aria-label="Remove" className="text-outline hover:text-danger transition-colors shrink-0"><Trash2 aria-hidden className="w-[18px] h-[18px]" /></button>
                        </div>
                        <p className="font-specs-code text-[11px] text-outline uppercase tracking-wider">{p.ref}</p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-lg bg-surface-container-low shadow-sm px-1 py-0.5">
                          <button onClick={() => dec(it.slug)} aria-label="Decrease" className="w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"><Minus aria-hidden className="w-[14px] h-[14px]" /></button>
                          <span className="font-specs-code text-[13px] px-2 min-w-[24px] text-center font-semibold">{it.qty}</span>
                          <button onClick={() => { const p = products[it.slug]; const max = p?.stock_quantity ?? Infinity; if (it.qty >= max) return; inc(it.slug); }} aria-label="Increase" className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${products[it.slug] && it.qty >= (products[it.slug].stock_quantity ?? Infinity) ? 'text-outline-variant cursor-default' : 'text-on-surface-variant hover:text-on-surface'}`}><Plus aria-hidden className="w-[14px] h-[14px]" /></button>
                        </div>
                        <span className="font-headline-sm text-[16px] text-on-surface font-semibold">{siteConfig.currencySymbol}{(p.price_base * it.qty).toLocaleString()}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <aside className="bg-surface-container-low rounded-xl p-6 h-fit border border-border/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
              <h2 className="font-headline-sm text-[20px] mb-4">Summary</h2>
              <div className="flex items-center justify-between mb-2 font-body-sm text-[13px]"><span>Subtotal</span><span className="font-headline-sm text-[16px]">{siteConfig.currencySymbol}{subtotal.toLocaleString()}</span></div>
              <div className="flex items-center justify-between mb-4 font-body-sm text-[13px] text-outline"><span>Shipping</span><span>Calculated at checkout</span></div>
              <div className="border-t border-border/60 pt-4 flex items-center justify-between mb-6"><span className="font-headline-sm text-[18px]">Estimated Total</span><span className="font-headline-sm text-[20px] text-on-surface font-semibold">{siteConfig.currencySymbol}{subtotal.toLocaleString()}</span></div>
              <Link href="/checkout" className="w-full py-3.5 rounded-lg bg-on-surface text-white font-label-md text-[11px] uppercase tracking-[0.04em] hover:bg-on-surface-hover transition-colors shadow-sm text-center inline-block">Proceed to Checkout</Link>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

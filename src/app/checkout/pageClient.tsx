"use client";
import { useState, useEffect } from "react";
import { useCart } from "@/lib/cart-context";
import { getProductBySlug } from "@/lib/products";
import Link from "next/link";
import { buildWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/lib/config";

export default function CheckoutPageClient() {
  const { items, clear } = useCart();
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState<string>("");
  const [orderedItems, setOrderedItems] = useState<{ slug: string; qty: number; price_base: number }[]>([]);
  const [orderedSubtotal, setOrderedSubtotal] = useState<number>(0);
  const [form, setForm] = useState({ name: "", phone: "", wilaya: "", address: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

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

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Full name is required.";
    if (!form.phone.trim()) e.phone = "Phone number is required.";
    if (!form.wilaya.trim()) e.wilaya = "Wilaya is required.";
    if (!form.address.trim()) e.address = "Delivery address is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: form.name,
          customer_phone: form.phone,
          wilaya: form.wilaya,
          delivery_address: form.address,
          notes: form.notes || null,
          items: items.map((it: any) => ({ slug: it.slug, qty: it.qty || 1, price_base: (products[it.slug]?.price_base || 0) })),
          subtotal,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrors({ submit: data.error || "Order submission failed." });
        return;
      }
      const data = await res.json();
      setOrderedItems(items.map((it: any) => ({ slug: it.slug, qty: it.qty || 1, price_base: (products[it.slug]?.price_base || 0) })));
      setOrderedSubtotal(subtotal);
      setOrderId(data.order_id || "");
      clear();
      setSubmitted(true);
    } catch (err: any) {
      setErrors({ submit: err?.message || "Network error. Please retry." });
    }
  };

  if (items.length === 0 && !submitted) {
    return (
      <main className="w-full bg-[#faf8fe] min-h-screen pt-28 pb-20">
        <section className="max-w-[1440px] mx-auto px-6 md:px-12">
          <h1 className="font-headline-lg text-[28px] md:text-[40px] font-semibold tracking-tight text-[#1a1b1f] leading-tight mb-4">Checkout</h1>
          <p className="text-[#46464a] text-[15px] mb-8">Your bag is empty.</p>
          <Link href="/cart" className="inline-block px-6 py-3 rounded-lg bg-[#1a1b1f] text-white font-label-md text-[11px] tracking-[0.04em] uppercase hover:bg-[#2D2D2F] transition-colors">Back to Bag</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="w-full bg-[#faf8fe] min-h-screen pt-28 pb-20">
      <section className="max-w-[1440px] mx-auto px-6 md:px-12">
        <h1 className="font-headline-lg text-[28px] md:text-[40px] font-semibold tracking-tight text-[#1a1b1f] leading-tight mb-2">Checkout</h1>
        <p className="text-[#46464a] text-[15px] mb-10">Complete your order and receive white-glove delivery.</p>

        {submitted ? (
          <div className="bg-[#F5F5F7] rounded-2xl p-8 md:p-12 border border-[#E5E5E7]/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)] max-w-2xl">
            <h2 className="font-headline-sm text-[24px] mb-4">Order Confirmed</h2>
            <p className="font-body-md text-[15px] text-[#46464a] mb-6">Thank you for your order, <strong className="text-[#1a1b1f]">{form.name}</strong>. A curator will confirm your delivery window within 24 hours via WhatsApp.</p>
            <div className="grid md:grid-cols-2 gap-8 mb-6">
              <div>
                <h3 className="font-label-md text-[11px] uppercase tracking-[0.06em] text-on-surface-variant mb-2">Order Summary</h3>
                <ul className="font-body-sm text-[13px] text-[#1a1b1f]">
                  {orderedItems.map((it) => (
                    <li key={it.slug} className="flex justify-between py-1 border-b border-[#E5E5E7]/40"><span>{it.slug} × {it.qty}</span><span>${(it.price_base * it.qty).toLocaleString()}</span></li>
                  ))}
                </ul>
                <div className="flex justify-between font-headline-sm text-[16px] mt-2 border-t border-[#E5E5E7]/60 pt-2"><span>Total</span><span>${orderedSubtotal.toLocaleString()}</span></div>
              </div>
              <div>
                <h3 className="font-label-md text-[11px] uppercase tracking-[0.06em] text-on-surface-variant mb-2">Customer Details</h3>
                <ul className="font-body-sm text-[13px] text-[#46464a] space-y-1">
                  <li><strong>Order ID:</strong> {orderId}</li>
                  <li><strong>Name:</strong> {form.name}</li>
                  <li><strong>Phone:</strong> {form.phone}</li>
                  <li><strong>Wilaya:</strong> {form.wilaya}</li>
                  <li><strong>Address:</strong> {form.address}</li>
                  {form.notes && <li><strong>Notes:</strong> {form.notes}</li>}
                </ul>
              </div>
            </div>
            <div className="bg-[#E3E2E7]/40 rounded-xl p-5 border border-[#E5E5E7]/60 mb-6">
              <h3 className="font-label-md text-[11px] uppercase tracking-[0.06em] text-on-surface-variant mb-1">Next Steps</h3>
              <p className="font-body-sm text-[13px] text-[#46464a]">Our white-glove team will contact you at <strong>{form.phone}</strong> to schedule delivery within 2–5 business days. No payment has been processed online.</p>
            </div>

            {/* BaridiMob Manual Payment Instructions */}
            <div id="baridimobInstructions" className="rounded-xl border border-[#E5E5E7]/80 bg-white overflow-hidden mb-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
              <div className="px-5 py-3 bg-[#F5F5F7] border-b border-[#E5E5E7]/60 flex items-center gap-2">
                <span className="font-label-md text-[11px] uppercase tracking-[0.06em] text-[#1a1b1f]">BaridiMob Payment Instructions</span>
                <span className="ml-auto px-2 py-0.5 rounded-full bg-[#FFF3CD] text-[#856404] font-specs-code text-[10px] uppercase tracking-wider">Manual · Not yet paid</span>
              </div>
              <div className="p-5 flex flex-col gap-4">
                {/* Step-by-step progress markers */}
                <ol className="flex flex-col gap-3">
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#1a1b1f] text-white flex items-center justify-center font-specs-code text-[10px] shrink-0 mt-0.5">1</span>
                    <div>
                      <p className="font-headline-sm text-[13px] text-[#1a1b1f]">Order Created</p>
                      <p className="font-body-sm text-[12px] text-[#77767b]">Your order <strong className="text-[#1a1b1f]" id="baridimobOrderId">{orderId}</strong> has been recorded in our system.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#1a1b1f] text-white flex items-center justify-center font-specs-code text-[10px] shrink-0 mt-0.5">2</span>
                    <div>
                      <p className="font-headline-sm text-[13px] text-[#1a1b1f]">Transfer Payment via BaridiMob</p>
                      <p className="font-body-sm text-[12px] text-[#46464a] mb-2">Make a CCP/BaridiMob transfer for the exact amount below. Use your Order ID as the payment reference.</p>
                      <div className="rounded-lg bg-[#F5F5F7] border border-[#E5E5E7]/60 p-3 grid grid-cols-1 gap-1.5">
                        <div className="flex justify-between items-baseline">
                          <span className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant">Recipient (Compte)</span>
                          <span className="font-specs-code text-[12px] text-[#1a1b1f] font-semibold select-all" id="baridimobHolder">{siteConfig.baridimob.holder}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                          <span className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant">RIP / CCP</span>
                          <span className="font-specs-code text-[12px] text-[#1a1b1f] font-semibold tracking-widest select-all" id="baridimobRip">{siteConfig.baridimob.rip}</span>
                        </div>
                        <div className="flex justify-between items-baseline border-t border-[#E5E5E7]/60 pt-1.5 mt-0.5">
                          <span className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant">Amount to Pay</span>
                          <span className="font-headline-sm text-[16px] text-[#1a1b1f] font-semibold" id="baridimobAmount">DA {orderedSubtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                          <span className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant">Payment Reference</span>
                          <span className="font-specs-code text-[12px] text-[#765840] font-semibold select-all" id="baridimobRef">{orderId}</span>
                        </div>
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full border-2 border-[#E5E5E7] text-[#77767b] flex items-center justify-center font-specs-code text-[10px] shrink-0 mt-0.5">3</span>
                    <div>
                      <p className="font-headline-sm text-[13px] text-[#1a1b1f]">Send Payment Proof via WhatsApp</p>
                      <p className="font-body-sm text-[12px] text-[#46464a]">After transferring, send a screenshot of the BaridiMob confirmation to our curator on WhatsApp. Include your Order ID <strong className="text-[#1a1b1f]">{orderId}</strong> in the message.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full border-2 border-[#E5E5E7] text-[#77767b] flex items-center justify-center font-specs-code text-[10px] shrink-0 mt-0.5">4</span>
                    <div>
                      <p className="font-headline-sm text-[13px] text-[#1a1b1f]">Payment Verification &amp; Dispatch</p>
                      <p className="font-body-sm text-[12px] text-[#46464a]">Our team manually verifies your payment and confirms your delivery window within 24 hours.</p>
                    </div>
                  </li>
                </ol>
                <p className="font-specs-code text-[11px] text-[#ba1a1a] border-t border-[#E5E5E7]/60 pt-3">
                  Payment is <strong>not</strong> confirmed until our team verifies your BaridiMob transfer. Do not share your card PIN or bank password with anyone.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/catalog" className="inline-block px-6 py-3 rounded-lg bg-[#1a1b1f] text-white font-label-md text-[11px] tracking-[0.04em] uppercase hover:bg-[#2D2D2F] transition-colors">Continue Exploring</Link>
              {orderId && <Link href="/order-tracking" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-neutral-800 text-white font-label-md text-[11px] tracking-[0.04em] uppercase hover:bg-neutral-700 transition-colors">Track Order</Link>}
              {orderId && (() => {
                const msg = buildWhatsAppMessage({
                  orderId,
                  customerName: form.name,
                  customerPhone: form.phone,
                  wilaya: form.wilaya,
                  deliveryAddress: form.address,
                  notes: form.notes,
                  items: orderedItems.map(it => ({ slug: it.slug, qty: it.qty, priceBase: it.price_base })),
                  subtotal: orderedSubtotal,
                });
                const url = getWhatsAppUrl(msg, process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER);
                if (!url) {
                  return (
                    <span className="text-[12px] text-[#77767b] font-body-sm" id="whatsappUnavailableNotice">
                      WhatsApp ordering unavailable (no business number configured).
                    </span>
                  );
                }
                return (
                  <a
                    id="whatsappOrderBtn"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#25D366] text-white font-label-md text-[11px] tracking-[0.04em] uppercase hover:bg-[#1ebe57] transition-colors shadow-sm"
                    aria-label="Open WhatsApp to share order details"
                    title="Open WhatsApp to share order details with the curator (this is not payment confirmation)"
                  >
                    Order via WhatsApp
                  </a>
                );
              })()}
            </div>
            {orderId && process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER && (
              <p className="font-specs-code text-[11px] text-[#86868B] mt-4">
                Opening WhatsApp shares order details with our curator — this is <strong>not</strong> payment confirmation.
              </p>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Order summary */}
            <aside className="lg:col-span-1 order-2 lg:order-1">
              <div className="bg-[#F5F5F7] rounded-2xl p-6 border border-[#E5E5E7]/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)] sticky top-24">
                <h2 className="font-headline-sm text-[20px] mb-4">Order Summary</h2>
                <div className="flex flex-col gap-3 mb-4">
                  {items.map((it) => (
                    <div key={it.slug} className="flex gap-3 items-center">
                      <div className="w-12 h-12 rounded-lg bg-[#fff] border border-[#E5E5E7]/60 overflow-hidden shrink-0 flex items-center justify-center"><span className="font-specs-code text-[10px] text-[#86868B]">{it.slug.slice(0,3)}</span></div>
                      <div className="min-w-0 flex-1"><p className="font-headline-sm text-[15px] truncate">{it.slug}</p><p className="font-specs-code text-[11px] text-[#86868B]">Qty: {it.qty}</p></div>
                      <span className="font-headline-sm text-[14px]">${((products[it.slug]?.price_base || 0) * it.qty).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E5E5E7]/60 pt-4 flex items-center justify-between mb-2"><span className="font-body-sm text-[13px]">Subtotal</span><span className="font-headline-sm text-[16px]">${subtotal.toLocaleString()}</span></div>
                <div className="flex items-center justify-between mb-4 font-body-sm text-[13px] text-[#77767b]"><span>Shipping</span><span>White-Glove (Complimentary)</span></div>
                <div className="border-t border-[#E5E5E7]/60 pt-4 flex items-baseline justify-between"><span className="font-headline-sm text-[18px]">Estimated Total</span><span className="font-headline-md text-[20px] text-[#1a1b1f] font-semibold">${subtotal.toLocaleString()}</span></div>
              </div>
            </aside>

            {/* Customer form */}
            <form onSubmit={handleSubmit} className="lg:col-span-2 order-1 lg:order-2" noValidate>
              <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E5E7]/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)] mb-6">
                <h2 className="font-headline-sm text-[20px] mb-6">Customer Information</h2>
                <div className="grid md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label htmlFor="name" className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant mb-1 block">Full Name <span className="text-[#ba1a1a]">*</span></label>
                    <input id="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg bg-[#F5F5F7] border border-[#E5E5E7]/60 px-3 py-2.5 text-[15px] text-[#1a1b1f] focus:outline-none focus:ring-2 focus:ring-[#1a1b1f]/10 focus:border-[#1a1b1f]/30 transition" placeholder="Your name" />
                    {errors.name && <p className="text-[#ba1a1a] text-[12px] mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="phone" className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant mb-1 block">Phone <span className="text-[#ba1a1a]">*</span></label>
                    <input id="phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg bg-[#F5F5F7] border border-[#E5E5E7]/60 px-3 py-2.5 text-[15px] text-[#1a1b1f] focus:outline-none focus:ring-2 focus:ring-[#1a1b1f]/10 focus:border-[#1a1b1f]/30 transition" placeholder="+213 5XX XXX XXX" />
                    {errors.phone && <p className="text-[#ba1a1a] text-[12px] mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <label htmlFor="wilaya" className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant mb-1 block">Wilaya <span className="text-[#ba1a1a]">*</span></label>
                    <input id="wilaya" value={form.wilaya} onChange={e => setForm({ ...form, wilaya: e.target.value })} className="w-full rounded-lg bg-[#F5F5F7] border border-[#E5E5E7]/60 px-3 py-2.5 text-[15px] text-[#1a1b1f] focus:outline-none focus:ring-2 focus:ring-[#1a1b1f]/10 focus:border-[#1a1b1f]/30 transition" placeholder="Algiers, Oran, Constantine..." />
                    {errors.wilaya && <p className="text-[#ba1a1a] text-[12px] mt-1">{errors.wilaya}</p>}
                  </div>
                  <div>
                    <label htmlFor="address" className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant mb-1 block">Delivery Address <span className="text-[#ba1a1a]">*</span></label>
                    <input id="address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg bg-[#F5F5F7] border border-[#E5E5E7]/60 px-3 py-2.5 text-[15px] text-[#1a1b1f] focus:outline-none focus:ring-2 focus:ring-[#1a1b1f]/10 focus:border-[#1a1b1f]/30 transition" placeholder="Street, building, floor" />
                    {errors.address && <p className="text-[#ba1a1a] text-[12px] mt-1">{errors.address}</p>}
                  </div>
                </div>
                <div className="mb-6">
                  <label htmlFor="notes" className="font-label-md text-[11px] uppercase tracking-[0.04em] text-on-surface-variant mb-1 block">Order Notes (optional)</label>
                  <textarea id="notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full rounded-lg bg-[#F5F5F7] border border-[#E5E5E7]/60 px-3 py-2.5 text-[15px] text-[#1a1b1f] focus:outline-none focus:ring-2 focus:ring-[#1a1b1f]/10 focus:border-[#1a1b1f]/30 transition resize-none" placeholder="Special instructions, preferred delivery window..." />
                </div>
                <button type="submit" className="w-full md:w-auto md:min-w-[240px] py-3.5 rounded-xl bg-[#1a1b1f] text-white font-label-md text-[11px] uppercase tracking-[0.04em] hover:bg-[#2D2D2F] transition-colors shadow-sm">Confirm Order</button>
                {errors.submit && <p className="text-[#ba1a1a] text-[12px] mt-2">{errors.submit}</p>}
                <p className="font-specs-code text-[11px] text-[#86868B] mt-3">No payment required now. A curator will reach out to complete verification.</p>
              </div>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}

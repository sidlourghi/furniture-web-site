"use client";
import { useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

type TrackedOrder = {
  order_id: string;
  status: string;
  payment_status: string | null;
  subtotal: number;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  wilaya: string;
};
type TrackedItem = { slug: string; quantity: number; price_base: number };
type TrackResult = { ok: boolean; data?: { order?: TrackedOrder; items?: TrackedItem[] }; error?: string };

export default function OrderTrackingPage() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId, phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setResult({ ok: true, data });
      } else {
        setResult({ ok: false, error: data.error || "Not found" });
      }
    } catch {
      setResult({ ok: false, error: "Network error." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-50 p-8 max-w-xl mx-auto">
      <h1 className="text-3xl font-semibold tracking-tight mb-2">Track Your Order</h1>
      <p className="text-neutral-400 text-sm mb-8">Enter your Order ID and phone number to check status.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="oid" className="block text-xs text-neutral-400 mb-1">Order ID</label>
          <input id="oid" value={orderId} onChange={e => setOrderId(e.target.value)} placeholder="e.g. ORD-..." className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="ph" className="block text-xs text-neutral-400 mb-1">Phone</label>
          <input id="ph" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+213 ..." className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm" />
        </div>
        <button type="submit" disabled={loading || !orderId.trim() || !phone.trim()} className="bg-neutral-50 text-neutral-950 rounded px-4 py-2 text-sm font-medium hover:bg-white transition disabled:opacity-40">
          {loading ? "Searching..." : "Track Order"}
        </button>
      </form>
      {result && !result.ok && <p className="text-rose-300 text-sm mt-4">{result.error}</p>}
      {result?.ok && result.data && (
        <section className="mt-8 bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <h2 className="text-lg font-medium mb-3">Order {result.data.order?.order_id}</h2>
          <div className="grid md:grid-cols-3 gap-4 text-sm mb-4">
            <div><div className="text-neutral-400 text-xs">Status</div><div className="font-medium text-neutral-200">{result.data.order?.status}</div></div>
            <div><div className="text-neutral-400 text-xs">Payment</div><div className="font-medium">{result.data.order?.payment_status || 'unverified'}</div></div>
            <div><div className="text-neutral-400 text-xs">Total</div><div className="font-medium">{siteConfig.currencySymbol}{(result.data.order?.subtotal ?? 0).toLocaleString()}</div></div>
          </div>
          <div className="text-xs text-neutral-400 mb-3">Created: {result.data.order?.created_at ? new Date(result.data.order.created_at).toLocaleString() : "—"}</div>
          <h3 className="text-xs uppercase tracking-widest text-neutral-500 mb-2">Items</h3>
          <table className="w-full text-sm border-collapse">
            <thead><tr className="border-b border-neutral-800 text-neutral-400 text-xs"><th className="text-left py-1">Item</th><th className="text-left py-1">Qty</th><th className="text-left py-1">Price</th></tr></thead>
            <tbody>
              {(result.data.items || []).map((it) => (
                <tr key={it.slug} className="border-b border-neutral-900"><td className="py-1">{it.slug}</td><td className="py-1">{it.quantity}</td><td className="py-1">{siteConfig.currencySymbol}{it.price_base.toLocaleString()}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 text-xs text-neutral-500">Customer: {result.data.order?.customer_name} · {result.data.order?.customer_phone} · {result.data.order?.wilaya}</div>
        </section>
      )}
      <div className="mt-6"><Link href="/catalog" className="text-sm text-neutral-400 hover:text-white underline">Continue exploring</Link></div>
    </main>
  );
}

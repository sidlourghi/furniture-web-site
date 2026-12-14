import { createServerSupabaseClient, serverRoleKey, serverRoleSupabaseUrl } from "@/lib/supabase-server";
import { getAdminUser } from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { OrderStatusForm } from "./order-status-form";
import { siteConfig } from "@/lib/config";

type OrderItemRow = { slug: string; quantity: number; price_base: number };

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const user = await getAdminUser(supabase);
  if (!user) redirect("/admin/login");

  const sb = createClient(serverRoleSupabaseUrl, serverRoleKey || "");
  // Fetch by UUID; id is the row UUID
  const { data: order, error: orderErr } = await sb.from("orders").select("*").eq("id", id).single();
  if (!order || orderErr) return notFound();

  const { data: items } = await sb.from("order_items").select("slug, quantity, price_base").eq("order_id", id).returns<OrderItemRow[]>();

  return (
    <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50">
      <h1 className="text-3xl font-semibold tracking-tight mb-1">Order {order.order_id}</h1>
      <p className="text-neutral-400 text-sm mb-6">Distinct fields: order status vs payment status. Payment is manual; BaridiMob is not auto-verified.</p>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <h2 className="text-xs uppercase tracking-widest text-neutral-500 mb-3">Customer</h2>
          <div className="text-sm"><strong className="text-neutral-200">{order.customer_name}</strong></div>
          <div className="text-sm text-neutral-300">{order.customer_phone}</div>
          <div className="text-sm text-neutral-300">{order.delivery_address}</div>
          <div className="text-sm text-neutral-300">Wilaya: {order.wilaya}</div>
          {order.notes && <div className="text-xs text-neutral-500 mt-2">Notes: {order.notes}</div>}
        </section>
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <h2 className="text-xs uppercase tracking-widest text-neutral-500 mb-3">Order</h2>
          <div className="text-sm">Status: <span className="font-medium text-neutral-200">{order.status}</span></div>
          <div className="text-sm">Subtotal: <span className="font-medium">{siteConfig.currencySymbol}{Number(order.subtotal).toLocaleString()}</span></div>
          <div className="text-sm">Created: {new Date(order.created_at).toLocaleString()}</div>
        </section>
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
          <h2 className="text-xs uppercase tracking-widest text-neutral-500 mb-3">Payment (manual only)</h2>
          <div className="text-sm">Status: <span className={`font-medium ${order.payment_status === 'verified' ? 'text-emerald-300' : order.payment_status === 'rejected' ? 'text-rose-300' : 'text-amber-300'}`}>{order.payment_status || 'unverified'}</span></div>
          {order.payment_verified_at && <div className="text-xs text-neutral-400 mt-1">Verified: {new Date(order.payment_verified_at).toLocaleString()}</div>}
          {order.payment_verified_by && <div className="text-xs text-neutral-400">By: {order.payment_verified_by}</div>}
          <p className="text-[11px] text-neutral-500 mt-3">Not processed by BaridiMob automatically.</p>
        </section>
      </div>

      <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-6">
        <h2 className="text-sm font-medium mb-3">Items</h2>
        {(items || []).length === 0 ? <p className="text-neutral-500 text-xs">No items recorded.</p> : (
          <table className="w-full text-sm border-collapse">
            <thead><tr className="text-left text-neutral-400 border-b border-neutral-800"><th className="py-1 pr-4">Slug</th><th className="py-1 pr-4">Qty</th><th className="py-1 pr-4">Price</th></tr></thead>
            <tbody>
              {(items || []).map((it) => (
                <tr key={it.slug} className="border-b border-neutral-900"><td className="py-2 pr-4">{it.slug}</td><td className="py-2 pr-4">{it.quantity}</td><td className="py-2 pr-4">{siteConfig.currencySymbol}{it.price_base.toLocaleString()}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="flex gap-3 mb-6 items-start">
        <OrderStatusForm orderId={order.id} initialStatus={order.status} initialPaymentStatus={order.payment_status || "unverified"} />
        <Link href="/admin/orders" className="inline-flex items-center px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-sm transition">Back to list</Link>
      </div>
    </main>
  );
}

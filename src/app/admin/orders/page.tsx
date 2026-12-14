import { createServerSupabaseClient, serverRoleKey, serverRoleSupabaseUrl } from "@/lib/supabase-server";
import { getAdminUser } from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

type OrderRow = {
  id: string;
  order_id: string;
  customer_name: string;
  customer_phone: string;
  wilaya: string;
  status: string;
  subtotal: number;
  created_at: string;
  payment_status: string | null;
  payment_verified_at: string | null;
  payment_verified_by: string | null;
};

export default async function AdminOrdersPage() {
  const supabase = await createServerSupabaseClient();
  const user = await getAdminUser(supabase);
  if (!user) redirect("/admin/login");

  // Service-role only for server read (never exposed to browser)
  const sb = createClient(serverRoleSupabaseUrl, serverRoleKey || "");
  const { data: orders, error } = await sb
    .from("orders")
    .select("id, order_id, customer_name, customer_phone, wilaya, status, subtotal, created_at, payment_status, payment_verified_at, payment_verified_by")
    .order("created_at", { ascending: false })
    .returns<OrderRow[]>();

  return (
    <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50">
      <h1 className="text-3xl font-semibold tracking-tight mb-2">Admin — Orders</h1>
      <p className="text-neutral-400 mb-6">Authenticated. Order status and payment status are distinct. Payment is manual only — never automatically verified.</p>
      <div className="mb-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-neutral-400">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3"><strong className="text-neutral-200">Order status</strong> — order flow (pending / processing / shipped / delivered / cancelled)</div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3"><strong className="text-neutral-200">Payment status</strong> — manual verification only (unverified / verified / rejected). Not auto-processed by BaridiMob.</div>
      </div>

      {error ? (
        <p className="text-red-400 text-sm">Fetch error: {error.message}</p>
      ) : (
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-neutral-800 text-neutral-400">
              <th className="py-2 pr-4">Order</th>
              <th className="py-2 pr-4">Customer</th>
              <th className="py-2 pr-4">Phone</th>
              <th className="py-2 pr-4">Wilaya</th>
              <th className="py-2 pr-4">Total</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Payment</th>
              <th className="py-2 pr-4">Created</th>
            </tr>
          </thead>
          <tbody>
            {(orders || []).map((o) => (
              <tr key={o.id} className="border-b border-neutral-900 hover:bg-neutral-900/50">
                <td className="py-3 pr-4 font-mono text-xs text-neutral-300"><Link href={`/admin/orders/${o.id}`} className="underline decoration-neutral-600 hover:text-white">{o.order_id}</Link></td>
                <td className="py-3 pr-4">{o.customer_name}</td>
                <td className="py-3 pr-4">{o.customer_phone}</td>
                <td className="py-3 pr-4">{o.wilaya}</td>
                <td className="py-3 pr-4">{siteConfig.currencySymbol}{o.subtotal.toLocaleString()}</td>
                <td className="py-3 pr-4"><span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-800 text-neutral-200">{o.status}</span></td>
                <td className="py-3 pr-4"><span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${o.payment_status === 'verified' ? 'bg-emerald-900/60 text-emerald-200' : o.payment_status === 'rejected' ? 'bg-rose-900/60 text-rose-200' : 'bg-amber-900/40 text-amber-200'}`}>{o.payment_status || 'unverified'}</span></td>
                <td className="py-3 pr-4 text-neutral-500 text-xs">{new Date(o.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {(!orders || orders.length === 0) && (
              <tr><td colSpan={8} className="py-6 text-neutral-500">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </main>
  );
}

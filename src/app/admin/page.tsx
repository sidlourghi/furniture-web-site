import { createServerSupabaseClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect("/admin/login");
  return (
    <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50">
      <h1 className="text-3xl font-semibold tracking-tight mb-2">Admin Dashboard</h1>
      <p className="text-neutral-400">Authenticated via Supabase Auth.</p>
      <div className="mt-4 flex gap-3">
        <a href="/admin/orders" className="px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-sm transition">Orders</a>
        <a href="/admin/products" className="px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-sm transition">Products</a>
      </div>
      <div className="mt-6 p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-500">User: {session.user.email}</div>
    </main>
  );
}

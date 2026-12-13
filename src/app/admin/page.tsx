import { createServerSupabaseClient } from "@/lib/supabase-server";
import { getAdminUser } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  const user = await getAdminUser(supabase);
  if (!user) redirect("/admin/login");
  return (
    <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50">
      <h1 className="text-3xl font-semibold tracking-tight mb-2">Admin Dashboard</h1>
      <p className="text-neutral-400">Authenticated via Supabase Auth.</p>
      <div className="mt-4 flex gap-3">
        <Link href="/admin/orders" className="px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-sm transition">Orders</Link>
        <Link href="/admin/products" className="px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-sm transition">Products</Link>
      </div>
      <div className="mt-6 p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-500">User: {user.email}</div>
    </main>
  );
}

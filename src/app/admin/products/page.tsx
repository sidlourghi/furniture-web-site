import { createServerSupabaseClient, serverRoleSupabaseUrl, serverRoleKey } from "@/lib/supabase-server";
import { getAdminUser } from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ProductRowActions } from "./row-actions";
import { siteConfig } from "@/lib/config";

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  price_base: number | null;
  active: boolean | null;
  stock_quantity: number | null;
  stock_low_threshold: number | null;
};

export default async function AdminProductsPage() {
  const supabase = await createServerSupabaseClient();
  const user = await getAdminUser(supabase);
  if (!user) redirect("/admin/login");

  const url = serverRoleSupabaseUrl || (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = serverRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  let products: ProductRow[] = [];
  if (url && key) {
    const sb = createClient(url, key);
    const { data } = await sb.from("products").select("id, name, slug, category, price_base, active, stock_quantity, stock_low_threshold").order("created_at", { ascending: false }).returns<ProductRow[]>();
    products = data || [];
  }

  return (
    <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50">
      <h1 className="text-3xl font-semibold tracking-tight mb-2">Admin — Products</h1>
      <p className="text-neutral-400 mb-6">Manage Atelier studio collection.</p>
      <Link href="/admin/products/edit" className="inline-block mb-6 px-4 py-2 bg-neutral-50 text-neutral-950 rounded font-medium text-sm hover:bg-white transition">+ New Product</Link>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left border-b border-neutral-800 text-neutral-400">
            <th className="py-2 pr-4">Name</th>
            <th className="py-2 pr-4">Slug</th>
            <th className="py-2 pr-4">Category</th>
            <th className="py-2 pr-4">Price</th>
            <th className="py-2 pr-4">Active</th>
            <th className="py-2 pr-4">Stock</th>
            <th className="py-2 pr-4">Low ≤</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b border-neutral-900 hover:bg-neutral-900/50">
              <td className="py-3 pr-4 font-medium">{p.name}</td>
              <td className="py-3 pr-4 font-mono text-xs text-neutral-400">{p.slug}</td>
              <td className="py-3 pr-4 text-neutral-300">{p.category || "—"}</td>
              <td className="py-3 pr-4">{siteConfig.currencySymbol}{(p.price_base || 0).toLocaleString()}</td>
              <td className="py-3 pr-4"><span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${p.active ? "bg-emerald-900/60 text-emerald-200" : "bg-rose-900/60 text-rose-200"}`}>{p.active ? "Active" : "Inactive"}</span></td>
              <td className="py-3 pr-4 text-xs text-neutral-300">{p.stock_quantity ?? 0}</td>
              <td className="py-3 pr-4 text-xs text-neutral-300">{p.stock_low_threshold ?? 3}</td>
              <td className="py-3">
                <ProductRowActions id={p.id} />
              </td>
            </tr>
          ))}
          {products.length === 0 && <tr><td colSpan={8} className="py-6 text-neutral-500">No products found.</td></tr>}
        </tbody>
      </table>

      <Link href="/admin" className="inline-block mt-8 text-sm text-neutral-400 hover:text-white">Back to admin</Link>
    </main>
  );
}

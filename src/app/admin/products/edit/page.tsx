import { createServerSupabaseClient, serverRoleSupabaseUrl, serverRoleKey } from "@/lib/supabase-server";
import { getAdminUser } from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import Link from "next/link";

type ProductDetailRow = {
  id: string;
  slug: string;
  name: string;
  price_base: number | null;
  category: string | null;
  description: string | null;
  active: boolean | null;
  stock_quantity: number | null;
  stock_low_threshold: number | null;
  product_colors?: { name: string | null }[] | null;
  product_sizes?: { label: string | null }[] | null;
  product_specs?: { spec_key: string | null; spec_value: string | null }[] | null;
};

export default async function AdminProductEditPage({ searchParams }: { searchParams?: Promise<{ id?: string } | { [key: string]: string | string[] | undefined }> }) {
  const supabase = await createServerSupabaseClient();
  const user = await getAdminUser(supabase);
  if (!user) redirect("/admin/login");

  const sp = await searchParams;
  const id = typeof sp === "object" && sp !== null ? (sp.id as string || "") : "";

  const url = serverRoleSupabaseUrl || (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = serverRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  let product: ProductDetailRow | null = null;
  if (url && key && id) {
    const sb = createClient(url, key);
    const { data } = await sb.from("products").select("*, product_colors(name), product_sizes(label), product_specs(spec_key, spec_value), product_photos(storage_path, is_primary)").eq("id", id).single();
    product = data;
  }

  if (id && !product) return <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50"><h1>Product not found</h1><Link href="/admin/products" className="text-neutral-400">Back</Link></main>;

  const isCreate = !product;
  product = product || { id: "", slug: "", name: "", price_base: 0, category: "", description: "", active: true, stock_quantity: 0, stock_low_threshold: 3 };

  const colorsStr = product.product_colors?.map((c) => c.name).filter(Boolean).join(", ") || "";
  const sizesStr = product.product_sizes?.map((s) => s.label).filter(Boolean).join(", ") || "";
  const specsStr = product.product_specs?.map((sp) => `${sp.spec_key || ""}=${sp.spec_value || ""}`).filter((s) => s.includes("=")).join("; ") || "";

  return (
    <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50">
      <h1 className="text-3xl font-semibold tracking-tight mb-2">{isCreate ? "New Product" : "Edit Product"}</h1>
      <p className="text-neutral-400 mb-6">{isCreate ? "Create a new catalog product." : "Update fields. Leave photos empty to keep current images."}</p>
      <form action="/api/admin/products" method="POST" className="flex flex-col gap-4 max-w-xl" encType="multipart/form-data">
        {!isCreate && <input type="hidden" name="id" value={product.id} />}
        <input name="slug" value={product.slug || ""} placeholder="slug" required className="bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm" />
        <input name="name" value={product.name || ""} placeholder="Product name" required className="bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm" />
        <input name="price_base" type="number" value={product.price_base || 0} placeholder="Price (number)" required className="bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm" />
        <input name="category" value={product.category || ""} placeholder="Category" className="bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm" />
        <textarea name="description" placeholder="Description" rows={3} defaultValue={product.description || ""} className="bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm" />
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={product.active !== false} /> Active</label>
        </div>
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-2 w-1/2"><span className="w-36 inline-block">Stock Qty</span><input type="number" name="stock_quantity" min="0" value={product.stock_quantity ?? 0} className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1 text-sm" /></label>
          <label className="flex items-center gap-2 w-1/2"><span className="w-36 inline-block">Low Threshold</span><input type="number" name="stock_low_threshold" min="1" value={product.stock_low_threshold ?? 3} className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1 text-sm" /></label>
        </div>
        <div className="text-sm text-neutral-400">
          {(() => {
            const qty = product.stock_quantity ?? 0;
            const threshold = product.stock_low_threshold ?? 3;
            const label = qty === 0 ? "Out of Stock" : qty <= threshold ? "Low Stock" : "In Stock";
            const color = qty === 0 ? "text-rose-300" : qty <= threshold ? "text-amber-300" : "text-emerald-300";
            return <>Status: <span className={color}>{label}</span></>;
          })()}
        </div>
        <div className="text-xs text-neutral-500">Colors (comma-separated): <input name="colors" defaultValue={colorsStr} className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1" /></div>
        <div className="text-xs text-neutral-500">Sizes (comma-separated): <input name="sizes" defaultValue={sizesStr} className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1" /></div>
        <div className="text-xs text-neutral-500">Specs (key=value;key=value): <input name="specs" defaultValue={specsStr} className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1" /></div>
        <input type="file" name="photos" accept="image/*" multiple className="text-sm text-neutral-300" />
        <p className="text-xs text-neutral-500">Upload new photos only if you want to replace existing images.</p>
        <button type="submit" className="w-full py-3 bg-neutral-50 text-neutral-950 rounded font-medium hover:bg-white transition">Update Product</button>
      </form>
      <Link href="/admin/products" className="inline-block mt-6 text-sm text-neutral-400 hover:text-white">Back to products</Link>
    </main>
  );
}

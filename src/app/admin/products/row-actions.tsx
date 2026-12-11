"use client";

export function ProductRowActions({ id }: { id: string }) {
  async function handleDelete() {
    if (!confirm("Delete this product and all related data?")) return;
    const res = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) window.location.reload();
  }

  return (
    <div className="flex gap-2">
      <a href={`/admin/products/edit?id=${id}`} className="text-xs px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700">Edit</a>
      <button type="button" onClick={handleDelete} className="text-xs px-2 py-1 rounded bg-rose-900/40 text-rose-200 hover:bg-rose-900/60">Delete</button>
    </div>
  );
}

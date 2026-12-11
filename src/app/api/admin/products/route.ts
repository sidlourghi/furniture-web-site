import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, serverRoleSupabaseUrl, serverRoleKey } from "@/lib/supabase-server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = serverRoleSupabaseUrl || (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = serverRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  const sb = createClient(url, key);
  const { data, error } = await sb.from("products").select("*, product_colors(name), product_sizes(label), product_specs(spec_key, spec_value), product_photos(storage_path, is_primary)").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data || [] });
}

export async function PUT(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = serverRoleSupabaseUrl || (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = serverRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  const sb = createClient(url, key);
  const formData = await req.formData();
  const id = (formData.get("id") as string || "").trim();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const slug = (formData.get("slug") as string || "").trim();
  const name = (formData.get("name") as string || "").trim();
  const priceBase = parseInt(formData.get("price_base") as string || "0", 10);
  const category = (formData.get("category") as string || "").trim();
  const description = (formData.get("description") as string || "").trim();
  const active = formData.get("active") === "on" || formData.get("active") === "true";
  const stockQuantity = parseInt(formData.get("stock_quantity") as string || "0", 10);
  const stockLowThreshold = parseInt(formData.get("stock_low_threshold") as string || "3", 10);
  const { error: updateErr } = await sb.from("products").update({ slug, name, price_base: priceBase, category: category || null, description: description || null, active, stock_quantity: stockQuantity, stock_low_threshold: stockLowThreshold }).eq("id", id);
  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });
  // Replace colors
  await sb.from("product_colors").delete().eq("product_id", id);
  const colorsRaw = (formData.get("colors") as string || "").split(",").map(s => s.trim()).filter(Boolean);
  for (const c of colorsRaw) await sb.from("product_colors").insert({ product_id: id, name: c });
  // Replace sizes
  await sb.from("product_sizes").delete().eq("product_id", id);
  const sizesRaw = (formData.get("sizes") as string || "").split(",").map(s => s.trim()).filter(Boolean);
  for (const s of sizesRaw) await sb.from("product_sizes").insert({ product_id: id, label: s, value: s });
  // Replace specs
  await sb.from("product_specs").delete().eq("product_id", id);
  const specsRaw = (formData.get("specs") as string || "").split(";").map(s => s.trim()).filter(Boolean);
  for (const pair of specsRaw) {
    const [spec_key, spec_value] = pair.split("=").map(s => s.trim());
    if (spec_key) await sb.from("product_specs").insert({ product_id: id, spec_key: spec_key || "", spec_value: spec_value || "" });
  }
  // Photos: if new files provided, delete old and upload new (simplest)
  const photos = formData.getAll("photos") as File[];
  if (photos && photos.length > 0 && photos.every(p => p && p.name)) {
    // Get existing photo paths for cleanup
    const { data: existingPhotos } = await sb.from("product_photos").select("storage_path").eq("product_id", id);
    if (existingPhotos) {
      for (const ph of existingPhotos) { if (ph.storage_path) await sb.storage.from("product-photos").remove([ph.storage_path]).catch(() => {}); }
    }
    await sb.from("product_photos").delete().eq("product_id", id);
    let isPrimary = true;
    for (const photo of photos) {
      if (!photo || !photo.name) continue;
      const filePath = `products/${id}/${photo.name}`;
      const arrayBuffer = await photo.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      await sb.storage.from("product-photos").upload(filePath, buffer, { contentType: photo.type, upsert: true }).catch(() => {});
      await sb.from("product_photos").insert({ product_id: id, storage_path: filePath, is_primary: isPrimary });
      isPrimary = false;
    }
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = serverRoleSupabaseUrl || (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = serverRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  const sb = createClient(url, key);
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  // Get photo paths for storage cleanup
  const { data: photoData } = await sb.from("product_photos").select("storage_path").eq("product_id", id);
  if (photoData) {
    for (const ph of photoData) { if (ph.storage_path) await sb.storage.from("product-photos").remove([ph.storage_path]).catch(() => {}); }
  }
  // Cascade deletes handle colors/sizes/specs/photos (DB FK ON DELETE CASCADE)
  const { error } = await sb.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const id = (formData.get("id") as string || "").trim();
  if (id) {
    // Update mode (called via form POST with hidden id)
    const urlId = serverRoleSupabaseUrl || (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
    const keyId = serverRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    if (!urlId || !keyId) return NextResponse.json({ error: "Service role missing" }, { status: 503 });
    const sbUp = createClient(urlId, keyId);
    const slugUp = (formData.get("slug") as string || "").trim();
    const nameUp = (formData.get("name") as string || "").trim();
    const priceBaseUp = parseInt(formData.get("price_base") as string || "0", 10);
    const categoryUp = (formData.get("category") as string || "").trim();
    const descriptionUp = (formData.get("description") as string || "").trim();
    const activeUp = formData.get("active") === "on" || formData.get("active") === "true";
    const stockQuantityUp = parseInt(formData.get("stock_quantity") as string || "0", 10);
    const stockLowThresholdUp = parseInt(formData.get("stock_low_threshold") as string || "3", 10);
    const { error: updateErrUp } = await sbUp.from("products").update({ slug: slugUp, name: nameUp, price_base: priceBaseUp, category: categoryUp || null, description: descriptionUp || null, active: activeUp, stock_quantity: stockQuantityUp, stock_low_threshold: stockLowThresholdUp }).eq("id", id);
    if (updateErrUp) return NextResponse.json({ error: updateErrUp.message }, { status: 500 });
    await sbUp.from("product_colors").delete().eq("product_id", id);
    const colorsRawUp = (formData.get("colors") as string || "").split(",").map(s => s.trim()).filter(Boolean);
    for (const c of colorsRawUp) await sbUp.from("product_colors").insert({ product_id: id, name: c });
    await sbUp.from("product_sizes").delete().eq("product_id", id);
    const sizesRawUp = (formData.get("sizes") as string || "").split(",").map(s => s.trim()).filter(Boolean);
    for (const s of sizesRawUp) await sbUp.from("product_sizes").insert({ product_id: id, label: s, value: s });
    await sbUp.from("product_specs").delete().eq("product_id", id);
    const specsRawUp = (formData.get("specs") as string || "").split(";").map(s => s.trim()).filter(Boolean);
    for (const pair of specsRawUp) {
      const [spec_keyUp, spec_valueUp] = pair.split("=").map(s => s.trim());
      if (spec_keyUp) await sbUp.from("product_specs").insert({ product_id: id, spec_key: spec_keyUp || "", spec_value: spec_valueUp || "" });
    }
    const photosUp = formData.getAll("photos") as File[];
    const hasNewPhotos = photosUp && photosUp.length > 0 && photosUp.every(p => p && p.name);
    if (hasNewPhotos) {
      const { data: existingPhotosUp } = await sbUp.from("product_photos").select("storage_path").eq("product_id", id);
      if (existingPhotosUp) {
        for (const phUp of existingPhotosUp) { if (phUp.storage_path) await sbUp.storage.from("product-photos").remove([phUp.storage_path]).catch(() => {}); }
      }
      await sbUp.from("product_photos").delete().eq("product_id", id);
      let isPrimaryUp = true;
      for (const photo of photosUp) {
        if (!photo || !photo.name) continue;
        const filePathUp = `products/${id}/${photo.name}`;
        const arrayBufferUp = await photo.arrayBuffer();
        const bufferUp = Buffer.from(arrayBufferUp);
        await sbUp.storage.from("product-photos").upload(filePathUp, bufferUp, { contentType: photo.type, upsert: true }).catch(() => {});
        await sbUp.from("product_photos").insert({ product_id: id, storage_path: filePathUp, is_primary: isPrimaryUp });
        isPrimaryUp = false;
      }
    }
    return NextResponse.json({ ok: true, updated: true, id });
  }

  // Create mode (no id)
  const slug = (formData.get("slug") as string || "").trim();
  const name = (formData.get("name") as string || "").trim();
  const priceBase = parseInt(formData.get("price_base") as string || "0", 10);
  const category = (formData.get("category") as string || "").trim();
  const description = (formData.get("description") as string || "").trim();
  const active = formData.get("active") === "on" || formData.get("active") === "true";
  const stockQuantity = parseInt(formData.get("stock_quantity") as string || "0", 10);
  const stockLowThreshold = parseInt(formData.get("stock_low_threshold") as string || "3", 10);

  if (!slug || !name) return NextResponse.json({ error: "slug and name required" }, { status: 400 });

  const url = serverRoleSupabaseUrl || (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = serverRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return NextResponse.json({ error: "Service role missing" }, { status: 503 });

  const sb = createClient(url, key);

  const { data: product, error: insertErr } = await sb.from("products").insert({
    slug, name, price_base: priceBase, category: category || null, description: description || null, active,
    stock_quantity: stockQuantity, stock_low_threshold: stockLowThreshold
  }).select("id").single();
  if (insertErr || !product) return NextResponse.json({ error: insertErr?.message || "insert failed" }, { status: 500 });

  // Colors
  const colorsRaw = (formData.get("colors") as string || "").split(",").map(s => s.trim()).filter(Boolean);
  for (const c of colorsRaw) {
    await sb.from("product_colors").insert({ product_id: product.id, name: c });
  }

  // Sizes
  const sizesRaw = (formData.get("sizes") as string || "").split(",").map(s => s.trim()).filter(Boolean);
  for (const s of sizesRaw) {
    await sb.from("product_sizes").insert({ product_id: product.id, label: s, value: s });
  }

  // Specs
  const specsRaw = (formData.get("specs") as string || "").split(";").map(s => s.trim()).filter(Boolean);
  for (const pair of specsRaw) {
    const [spec_key, spec_value] = pair.split("=").map(s => s.trim());
    if (spec_key) await sb.from("product_specs").insert({ product_id: product.id, spec_key: spec_key || "", spec_value: spec_value || "" });
  }

  // Photos (upload to Supabase Storage)
  const photos = formData.getAll("photos") as File[];
  let isPrimary = true;
  const storageBucket = "product-photos"; // configure in Supabase

  for (const photo of photos) {
    if (!photo || !photo.name) continue;
    const filePath = `products/${product.id}/${photo.name}`;
    const arrayBuffer = await photo.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const { error: uploadErr } = await sb.storage.from(storageBucket).upload(filePath, buffer, { contentType: photo.type, upsert: true });
    if (uploadErr) {
      console.error("upload error:", uploadErr.message);
      continue;
    }
    await sb.from("product_photos").insert({ product_id: product.id, storage_path: filePath, is_primary: isPrimary });
    isPrimary = false;
  }

  return NextResponse.json({ ok: true, product });
}

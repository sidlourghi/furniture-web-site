// One-time pass to give every seeded product a real photo instead of the
// single placeholder each got in scripts/seed-products.js. Every photo —
// local or web-sourced — ends up resized and uploaded to Supabase Storage,
// not hotlinked: hotlinked Unsplash URLs are slow/unreliable to fetch from
// the Playwright-controlled browser in this environment (even though curl
// reaches them fine), and the original SEED data already had one dead
// Unsplash link, so storage is also the more durable choice.
//
// - klint-recline / aero-dining-chair: the user's own photos in
//   furniture-assets/.
// - everything else: a category-matched photo found via web search,
//   verified live (200, image/jpeg) before being added here.
//
// Usage: node scripts/seed-product-photos.js

const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
const sharp = require("sharp");

function loadEnv() {
  const envPath = path.join(__dirname, "..", ".env");
  const env = {};
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}

const ASSETS_DIR = path.join(__dirname, "..", "furniture-assets");

// Local, multi-photo galleries for the two products that actually match the
// user's own chair/sofa photos.
const LOCAL_PHOTOS = {
  "aero-dining-chair": ["chair/chair1.jpg", "chair/chair2.jpg", "chair/chair3.jpg"],
  "klint-recline": ["sofa/sofa1.jpg", "sofa/sofa2.jpg", "sofa/sofa3.jpg"],
};

// Single web photo per product, for everything furniture-assets doesn't
// cover. Each URL was verified live (200, image/jpeg) before being added;
// downloaded and re-hosted in Supabase Storage rather than hotlinked.
const WEB_PHOTOS = {
  "columnar-side-table": "https://images.unsplash.com/photo-1795640010496-c8c895835118",
  "monolith-console": "https://images.unsplash.com/photo-1759351020795-71561dd53314",
  "optical-glass-pendant": "https://images.unsplash.com/photo-1485178594207-7ea7f2318cf5",
  "glass-pendant-cluster": "https://images.unsplash.com/photo-1475783006851-1d68dd683eff",
  "oak-arch-bookshelf": "https://images.unsplash.com/photo-1781032392300-ed3bdf78ef4c",
  "astrid-floating-platform-bed": "https://images.unsplash.com/photo-1752407828784-67a92663c866",
  "fluted-travertine-nightstand": "https://images.unsplash.com/photo-1766431066492-9bec8410a57b",
  "columnar-bedside-stool": "https://images.unsplash.com/photo-1544042322-8b731f6aa256",
  "pillar-monolith-stool": "https://images.unsplash.com/photo-1477120206578-46b3ca98a4e2",
  "saltholm-wool-rug": "https://images.unsplash.com/photo-1683106185141-a3be4992d0c5",
  "alabaster-bedside-lamp": "https://images.unsplash.com/photo-1770816855458-f2eb88247058",
  "brass-desk-lamp": "https://images.unsplash.com/photo-1774647002242-b2e7c7c97bc5",
  "travertine-floor-lamp": "https://images.unsplash.com/photo-1678705424487-a59e52b08275",
  "oak-arch-lamp": "https://images.unsplash.com/photo-1795289064943-fe1224a69d2b",
  "jutland-low-oak-dresser": "https://images.unsplash.com/photo-1556020685-ae41abfc9365",
  "oak-wall-desk": "https://images.unsplash.com/photo-1758366278228-df4e14ff74c5",
  "brass-bookshelf": "https://images.unsplash.com/photo-1563506443044-9e89ed059ff0",
  "nordic-monolith-table": "https://images.unsplash.com/photo-1504624720567-64a41aa25d70",
  "ovoid-stone-table": "https://images.unsplash.com/photo-1546617956-e3deefb51d58",
};

async function main() {
  const env = loadEnv();
  const url = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
    process.exit(1);
  }
  const sb = createClient(url, key);

  for (const [slug, files] of Object.entries(LOCAL_PHOTOS)) {
    const { data: product, error } = await sb.from("products").select("id").eq("slug", slug).single();
    if (error || !product) { console.error(`FAILED ${slug}: product not found`, error?.message); continue; }

    await sb.from("product_photos").delete().eq("product_id", product.id);
    let isPrimary = true;
    for (const rel of files) {
      const buf = await sharp(path.join(ASSETS_DIR, rel)).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
      const filePath = `products/${product.id}/${path.basename(rel)}`;
      const { error: uploadErr } = await sb.storage.from("product-photos").upload(filePath, buf, { contentType: "image/jpeg", upsert: true });
      if (uploadErr) { console.error(`upload ${slug}/${rel}:`, uploadErr.message); continue; }
      await sb.from("product_photos").insert({ product_id: product.id, storage_path: filePath, is_primary: isPrimary });
      isPrimary = false;
    }
    console.log(`seeded photos: ${slug} (${files.length} local)`);
  }

  for (const [slug, photoUrl] of Object.entries(WEB_PHOTOS)) {
    const { data: product, error } = await sb.from("products").select("id").eq("slug", slug).single();
    if (error || !product) { console.error(`FAILED ${slug}: product not found`, error?.message); continue; }

    const res = await fetch(`${photoUrl}?w=1200&q=80`);
    if (!res.ok) { console.error(`download ${slug}:`, res.status); continue; }
    const raw = Buffer.from(await res.arrayBuffer());
    const buf = await sharp(raw).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();

    await sb.from("product_photos").delete().eq("product_id", product.id);
    const filePath = `products/${product.id}/web.jpg`;
    const { error: uploadErr } = await sb.storage.from("product-photos").upload(filePath, buf, { contentType: "image/jpeg", upsert: true });
    if (uploadErr) { console.error(`upload ${slug}:`, uploadErr.message); continue; }
    const { error: photoErr } = await sb.from("product_photos").insert({ product_id: product.id, storage_path: filePath, is_primary: true });
    if (photoErr) { console.error(`photo row for ${slug}:`, photoErr.message); continue; }
    console.log(`seeded photos: ${slug} (1 web, re-hosted)`);
  }

  console.log("Done.");
}

main();

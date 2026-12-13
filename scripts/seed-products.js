// Seeds the `products` + `product_photos` tables from the same catalog data
// that src/lib/products.ts falls back to when the DB has no rows.
// Safe to re-run: upserts products by slug, replaces each product's photos.
//
// Usage: node scripts/seed-products.js

const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

function loadEnv() {
  const envPath = path.join(__dirname, "..", ".env");
  const env = {};
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}

// Mirrors the SEED array in src/lib/products.ts — kept separate so this
// script has no dependency on Next.js/TypeScript to run.
const SEED = [
  { slug: "klint-recline", name: "Klint Recline Lounge & Ottoman", price_base: 3450, description: "Sculptural molded plywood shell wrapped in heavy bouclé textile.", image: "https://images.unsplash.com/photo-1567538096630-e0c55bd63764?w=600&q=80", category: "Lounge Seating", in_stock: true },
  { slug: "aero-dining-chair", name: "Aero Dining Chair", price_base: 890, description: "Cantilever silhouette shaped from cast alloy with organic oak seat.", image: "https://images.unsplash.com/photo-1503602642458-232111c9406a?w=600&q=80", category: "Dining Chairs", in_stock: false },
  { slug: "columnar-side-table", name: "Columnar Side Table", price_base: 1620, description: "Fluted beige Italian travertine stone with minimalist ceramic vase.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "monolith-console", name: "Monolith Console", price_base: 4200, description: "Solid travertine block with hand-carved fluted face and brass feet.", image: "https://images.unsplash.com/photo-1493663284031-b7f8659076a3?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "optical-glass-pendant", name: "Optical Glass Pendant", price_base: 780, description: "Hand-blown borosilicate glass with brushed brass suspension.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-arch-bookshelf", name: "Oak Arch Bookshelf", price_base: 2100, description: "Double-arched white oak shelving with concealed fixings.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Workspace", in_stock: true },
  { slug: "astrid-floating-platform-bed", name: "Astrid Floating Platform Bed", price_base: 4650, description: "Solid white oak floating platform with 120mm recessed plinth and Belgian woven linen headboard.", image: "https://images.unsplash.com/photo-1505693314120-0d443867891c?w=600&q=80", category: "Platform Beds", in_stock: true },
  { slug: "fluted-travertine-nightstand", name: "Fluted Travertine Monolithic Nightstand", price_base: 1150, description: "Single-block Italian travertine with precision fluting and concealed drawer.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", category: "Monolithic Nightstands", in_stock: true },
  { slug: "columnar-bedside-stool", name: "Columnar Bedside Stool", price_base: 1280, description: "Architectural travertine cylindrical stool with delicate fluted structure.", image: "https://images.unsplash.com/photo-1493663284031-b7f8659076a3?w=600&q=80", category: "Monolithic Nightstands", in_stock: true },
  { slug: "saltholm-wool-rug", name: "Saltholm Organic Wool Bedroom Rug", price_base: 1850, description: "Hand-loomed New Zealand wool with acoustic dampening properties.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Bedroom Rugs", in_stock: true },
  { slug: "alabaster-bedside-lamp", name: "Alabaster Soft Ambient Bedside Pillar Lamp", price_base: 680, description: "Hand-carved alabaster stone with 2200K circadian glow and brass rotary dimmer.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Bedroom Lighting", in_stock: true },
  { slug: "jutland-low-oak-dresser", name: "Jutland Low Oak Dresser", price_base: 3200, description: "Low-profile Scandinavian white oak dresser with push-to-open drawers.", image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80", category: "Wardrobe Storage", in_stock: true },
  { slug: "brass-desk-lamp", name: "Brass Architect Desk Lamp", price_base: 420, description: "Brushed brass articulated arm with precision tension joints and warm LED.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-wall-desk", name: "Oak Wall-Mounted Desk", price_base: 2800, description: "Floating white oak desk with integrated cable management and concealed mounting.", image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80", category: "Desks", in_stock: true },
  { slug: "brass-bookshelf", name: "Brass Grid Bookshelf", price_base: 3600, description: "Modular brushed brass shelving system with adjustable oak shelves.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Storage", in_stock: true },
  { slug: "glass-pendant-cluster", name: "Optical Glass Pendant Cluster", price_base: 1200, description: "Three hand-blown borosilicate glass pendants at staggered heights.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "travertine-floor-lamp", name: "Travertine Floor Lamp", price_base: 1850, description: "Monolithic Italian travertine base with linen shade and brass accents.", image: "https://images.unsplash.com/photo-1540932998262-2004d8381b32?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-arch-lamp", name: "Oak Arch Wall Sconce", price_base: 580, description: "Curved white oak arm with frosted glass diffuser and integrated LED.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "nordic-monolith-table", name: "Nordic Monolith Dining Table", price_base: 4250, description: "Solid Scandinavian white oak 8-seat table with architectural trestle base.", image: "https://images.unsplash.com/photo-1617098900591-3f90928e8c54?w=600&q=80", category: "Dining Tables", in_stock: false },
  { slug: "ovoid-stone-table", name: "Ovoid Low Stone Table", price_base: 2190, description: "Organic-shaped beige travertine low table with subtle fluted detail.", image: "https://images.unsplash.com/photo-1493663284031-b7f8659076a3?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "pillar-monolith-stool", name: "Pillar Monolith Stool", price_base: 640, description: "Solid travertine cylindrical stool — side table or extra seating.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", category: "Dining Seating", in_stock: true },
];

const IN_STOCK_QTY = 15;

async function main() {
  const env = loadEnv();
  const url = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
    process.exit(1);
  }
  const sb = createClient(url, key);

  for (const p of SEED) {
    const { data: product, error: upsertErr } = await sb
      .from("products")
      .upsert(
        {
          slug: p.slug,
          name: p.name,
          description: p.description,
          price_base: p.price_base,
          category: p.category,
          // `active` means "listed at all", not "in stock" — out-of-stock items
          // (aero-dining-chair, nordic-monolith-table) still belong in the
          // catalog with an Out of Stock badge. Without stock_quantity (below)
          // there's no column to carry that distinction yet, so every seeded
          // product is active; re-seed with STOCK=1 once the migration below
          // runs to also set stock_quantity to 0 for the out-of-stock pair.
          active: true,
          // stock_quantity / stock_low_threshold are NOT included: the live
          // `products` table doesn't have these columns yet, even though
          // schemas/admin-products.sql and create_order_atomic() both assume
          // they exist. Run that migration first, then add them back here
          // (or re-run with STOCK=1) once the columns exist.
          ...(process.env.STOCK ? { stock_quantity: p.in_stock ? IN_STOCK_QTY : 0, stock_low_threshold: 3 } : {}),
        },
        { onConflict: "slug" }
      )
      .select("id")
      .single();
    if (upsertErr) {
      console.error(`FAILED ${p.slug}:`, upsertErr.message);
      continue;
    }

    // Only seed a placeholder photo if this product has none — re-running
    // this script (e.g. to top up stock) must not clobber the real photos
    // scripts/seed-product-photos.js already set up.
    const { count } = await sb.from("product_photos").select("id", { count: "exact", head: true }).eq("product_id", product.id);
    if (!count) {
      const { error: photoErr } = await sb
        .from("product_photos")
        .insert({ product_id: product.id, storage_path: p.image, is_primary: true });
      if (photoErr) console.error(`photo for ${p.slug}:`, photoErr.message);
    }

    console.log(`seeded ${p.slug}`);
  }

  console.log(`Done: ${SEED.length} products.`);
}

main();

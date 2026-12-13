import type { Product } from "./products-types";
import { createServerSupabaseClient } from "./supabase-server";
import { siteConfig } from "./config";

const SEED: Product[] = [
  { slug: "klint-recline", name: "Klint Recline Lounge & Ottoman", price: "$3,450", price_base: 3450, ref: "AT-8820", badge: "New Edition", description: "Sculptural molded plywood shell wrapped in heavy bouclé textile.", image: "https://images.unsplash.com/photo-1567538096630-e0c55bd63764?w=600&q=80", category: "Lounge Seating", in_stock: true },
  { slug: "aero-dining-chair", name: "Aero Dining Chair", price: "$890", price_base: 890, ref: "AT-4102", badge: "Icon Archive", description: "Cantilever silhouette shaped from cast alloy with organic oak seat.", image: "https://images.unsplash.com/photo-1503602642458-232111c9406a?w=600&q=80", category: "Dining Chairs", in_stock: false },
  { slug: "columnar-side-table", name: "Columnar Side Table", price: "$1,620", price_base: 1620, ref: "AT-1904", badge: "Limited Batch", description: "Fluted beige Italian travertine stone with minimalist ceramic vase.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "monolith-console", name: "Monolith Console", price: "$4,200", price_base: 4200, ref: "AT-3321", badge: "", description: "Solid travertine block with hand-carved fluted face and brass feet.", image: "https://images.unsplash.com/photo-1493663284031-b7f8659076a3?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "optical-glass-pendant", name: "Optical Glass Pendant", price: "$780", price_base: 780, ref: "AT-5012", badge: "New Edition", description: "Hand-blown borosilicate glass with brushed brass suspension.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-arch-bookshelf", name: "Oak Arch Bookshelf", price: "$2,100", price_base: 2100, ref: "AT-7760", badge: "Limited Batch", description: "Double-arched white oak shelving with concealed fixings.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Workspace", in_stock: true },
  { slug: "astrid-floating-platform-bed", name: "Astrid Floating Platform Bed", price: "$4,650", price_base: 4650, ref: "AT-9101", badge: "Studio Edition", description: "Solid white oak floating platform with 120mm recessed plinth and Belgian woven linen headboard.", image: "https://images.unsplash.com/photo-1505693314120-0d443867891c?w=600&q=80", category: "Platform Beds", in_stock: true },
  { slug: "fluted-travertine-nightstand", name: "Fluted Travertine Monolithic Nightstand", price: "$1,150", price_base: 1150, ref: "AT-1905", badge: "Limited Batch", description: "Single-block Italian travertine with precision fluting and concealed drawer.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", category: "Monolithic Nightstands", in_stock: true },
  { slug: "columnar-bedside-stool", name: "Columnar Bedside Stool", price: "$1,280", price_base: 1280, ref: "AT-1906", badge: "", description: "Architectural travertine cylindrical stool with delicate fluted structure.", image: "https://images.unsplash.com/photo-1493663284031-b7f8659076a3?w=600&q=80", category: "Monolithic Nightstands", in_stock: true },
  { slug: "saltholm-wool-rug", name: "Saltholm Organic Wool Bedroom Rug", price: "$1,850", price_base: 1850, ref: "AT-6620", badge: "New Edition", description: "Hand-loomed New Zealand wool with acoustic dampening properties.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Bedroom Rugs", in_stock: true },
  { slug: "alabaster-bedside-lamp", name: "Alabaster Soft Ambient Bedside Pillar Lamp", price: "$680", price_base: 680, ref: "AT-5013", badge: "Limited Batch", description: "Hand-carved alabaster stone with 2200K circadian glow and brass rotary dimmer.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Bedroom Lighting", in_stock: true },
  { slug: "jutland-low-oak-dresser", name: "Jutland Low Oak Dresser", price: "$3,200", price_base: 3200, ref: "AT-7761", badge: "", description: "Low-profile Scandinavian white oak dresser with push-to-open drawers.", image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80", category: "Wardrobe Storage", in_stock: true },
  { slug: "brass-desk-lamp", name: "Brass Architect Desk Lamp", price: "$420", price_base: 420, ref: "AT-5014", badge: "New Edition", description: "Brushed brass articulated arm with precision tension joints and warm LED.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-wall-desk", name: "Oak Wall-Mounted Desk", price: "$2,800", price_base: 2800, ref: "AT-7762", badge: "", description: "Floating white oak desk with integrated cable management and concealed mounting.", image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80", category: "Desks", in_stock: true },
  { slug: "brass-bookshelf", name: "Brass Grid Bookshelf", price: "$3,600", price_base: 3600, ref: "AT-7763", badge: "Limited Batch", description: "Modular brushed brass shelving system with adjustable oak shelves.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Storage", in_stock: true },
  { slug: "glass-pendant-cluster", name: "Optical Glass Pendant Cluster", price: "$1,200", price_base: 1200, ref: "AT-5015", badge: "New Edition", description: "Three hand-blown borosilicate glass pendants at staggered heights.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "travertine-floor-lamp", name: "Travertine Floor Lamp", price: "$1,850", price_base: 1850, ref: "AT-5016", badge: "Limited Batch", description: "Monolithic Italian travertine base with linen shade and brass accents.", image: "https://images.unsplash.com/photo-1540932998262-2004d8381b32?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-arch-lamp", name: "Oak Arch Wall Sconce", price: "$580", price_base: 580, ref: "AT-5017", badge: "", description: "Curved white oak arm with frosted glass diffuser and integrated LED.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "nordic-monolith-table", name: "Nordic Monolith Dining Table", price: "$4,250", price_base: 4250, ref: "AT-3322", badge: "Studio Edition", description: "Solid Scandinavian white oak 8-seat table with architectural trestle base.", image: "https://images.unsplash.com/photo-1617098900591-3f90928e8c54?w=600&q=80", category: "Dining Tables", in_stock: false },
  { slug: "ovoid-stone-table", name: "Ovoid Low Stone Table", price: "$2,190", price_base: 2190, ref: "AT-1907", badge: "Limited Batch", description: "Organic-shaped beige travertine low table with subtle fluted detail.", image: "https://images.unsplash.com/photo-1493663284031-b7f8659076a3?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "pillar-monolith-stool", name: "Pillar Monolith Stool", price: "$640", price_base: 640, ref: "AT-1908", badge: "", description: "Solid travertine cylindrical stool — side table or extra seating.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", category: "Dining Seating", in_stock: true },
];

const CATEGORY_GROUPS: Record<string, string[]> = {
  bedroom: ["Platform Beds", "Monolithic Nightstands", "Wardrobe Storage", "Acoustic Headboards", "Bedroom Rugs", "Bedroom Lighting"],
  workspace: ["Desks", "Storage", "Workspace"],
  lighting: ["Lighting", "Bedroom Lighting"],
  dining: ["Dining Tables", "Dining Chairs", "Low Tables", "Dining Seating"],
};
const ALL_SEED_CATEGORIES = ["Lounge Seating", "Dining Chairs", "Low Tables", "Lighting", "Workspace", "Platform Beds", "Monolithic Nightstands", "Wardrobe Storage", "Bedroom Rugs", "Bedroom Lighting", "Desks", "Storage", "Dining Tables", "Dining Seating"];

function formatPrice(price_base: number) {
  return `${siteConfig.currencySymbol}${price_base.toLocaleString()}`;
}

// SEED entries hardcode a "$"-prefixed price string; re-derive it from price_base
// so the fallback catalog respects the configured site currency too.
function withFormattedPrice(p: Product): Product {
  return { ...p, price: formatPrice(p.price_base) };
}

type ProductRow = {
  slug: string;
  name: string;
  description: string | null;
  price_base: number | null;
  ref: string | null;
  badge: string | null;
  category: string | null;
  active: boolean | null;
  stock_quantity: number | null;
  stock_low_threshold: number | null;
  product_colors?: { name: string | null }[] | null;
  product_sizes?: { label: string | null; value: string | null }[] | null;
  product_specs?: { spec_key: string | null; spec_value: string | null }[] | null;
  product_photos?: { storage_path: string | null; is_primary: boolean | null }[] | null;
};

function mapRow(r: ProductRow): Product {
  const colors = (r.product_colors || []).map((c) => c.name).filter((n): n is string => Boolean(n));
  const sizes = (r.product_sizes || []).map((s) => s.label || s.value).filter((s): s is string => Boolean(s));
  const specsObj: Record<string, string> = {};
  (r.product_specs || []).forEach((sp) => { if (sp.spec_key) specsObj[sp.spec_key] = sp.spec_value || ""; });
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
  const photos = (r.product_photos || [])
    .slice()
    .sort((a, b) => (a.is_primary ? -1 : 1) - (b.is_primary ? -1 : 1))
    .map((ph) => ({
      src: !ph.storage_path ? "" : /^https?:\/\//.test(ph.storage_path) ? ph.storage_path : base ? `${base}/storage/v1/object/public/product-photos/${ph.storage_path}` : "",
      alt: r.name,
      label: ph.is_primary ? "Primary" : "Detail",
    }))
    .filter((ph) => ph.src);
  const primaryPhoto = photos[0]?.src || "";
  let desc = r.description || "";
  if (colors.length) desc += (desc ? " " : "") + "Colors: " + colors.join(", ");
  if (sizes.length) desc += (desc ? " " : "") + "Sizes: " + sizes.join(", ");
  return {
    slug: r.slug,
    name: r.name,
    price: formatPrice(r.price_base || 0),
    price_base: r.price_base || 0,
    ref: r.ref || "",
    badge: r.badge || "",
    description: desc,
    image: primaryPhoto,
    category: r.category || "",
    in_stock: r.active !== false,
    stock_quantity: r.stock_quantity ?? 0,
    stock_low_threshold: r.stock_low_threshold ?? 3,
    colors,
    sizes,
    specs: specsObj,
    photos: photos.map((ph) => ({ src: ph.src, alt: ph.label })),
  };
}

const PRODUCT_SELECT = "*, product_colors(*), product_sizes(*), product_specs(*), product_photos(*, storage_path, is_primary)";

function filterSeedByCategory(category: string | undefined, results: Product[]) {
  if (category === "bedroom" || category === "workspace" || category === "lighting" || category === "dining") {
    return results.filter((p) => CATEGORY_GROUPS[category].includes(p.category));
  }
  if (category && category !== "All Pieces") {
    return results.filter((p) => p.category === category);
  }
  return results;
}

export async function getProducts(category?: string, query?: string) {
  try {
    const sb = await createServerSupabaseClient();
    let queryBuilder = sb.from("products").select(PRODUCT_SELECT).eq("active", true).order("created_at", { ascending: false });

    if (category === "bedroom" || category === "workspace" || category === "lighting" || category === "dining") {
      queryBuilder = queryBuilder.in("category", CATEGORY_GROUPS[category]);
    } else if (category && category !== "All Pieces") {
      queryBuilder = queryBuilder.eq("category", category);
    }

    const { data, error } = await queryBuilder;
    if (!error && data && Array.isArray(data) && data.length > 0) {
      let mapped = data.map((r) => mapRow(r as ProductRow));
      if (query) {
        const q = query.toLowerCase();
        mapped = mapped.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
      }
      return mapped;
    }
  } catch {
    // fall through to seed
  }
  // Fallback: SEED
  let results = filterSeedByCategory(category, SEED.filter((p) => ALL_SEED_CATEGORIES.includes(p.category)));
  if (query) {
    const q = query.toLowerCase();
    results = results.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  return results.map(withFormattedPrice);
}

export async function getProductBySlug(slug: string) {
  try {
    const sb = await createServerSupabaseClient();
    const { data, error } = await sb.from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("active", true).single();
    if (!error && data) return mapRow(data as ProductRow);
  } catch {
    // fall through
  }
  const seeded = SEED.find((p) => p.slug === slug);
  return seeded ? withFormattedPrice(seeded) : null;
}

/** Bulk lookup for cart/checkout: avoids one request per line item. */
export async function getProductsBySlugs(slugs: string[]): Promise<Record<string, Product>> {
  const uniqueSlugs = Array.from(new Set(slugs)).filter(Boolean);
  const map: Record<string, Product> = {};
  if (uniqueSlugs.length === 0) return map;
  try {
    const sb = await createServerSupabaseClient();
    const { data, error } = await sb.from("products").select(PRODUCT_SELECT).in("slug", uniqueSlugs);
    if (!error && data) {
      for (const row of data) {
        const p = mapRow(row as ProductRow);
        map[p.slug] = p;
      }
    }
  } catch {
    // fall through to seed below for whatever wasn't found
  }
  for (const slug of uniqueSlugs) {
    if (!map[slug]) {
      const seeded = SEED.find((p) => p.slug === slug);
      if (seeded) map[slug] = withFormattedPrice(seeded);
    }
  }
  return map;
}

export async function seedProducts() {
  return;
}

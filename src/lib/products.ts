import type { Product } from "./products-types";
import { createServerSupabaseClient } from "./supabase-server";

const SEED: Product[] = [
  { slug: "klint-recline", name: "Klint Recline Lounge & Ottoman", price: "$3,450", price_base: 3450, ref: "AT-8820", badge: "New Edition", description: "Sculptural molded plywood shell wrapped in heavy bouclé textile.", image: "https://images.unsplash.com/photo-1567538096630-e0c55bd63764?w=600&q=80", category: "Lounge Seating", in_stock: true },
  { slug: "aero-dining-chair", name: "Aero Dining Chair", price: "$890", price_base: 890, ref: "AT-4102", badge: "Icon Archive", description: "Cantilever silhouette shaped from cast alloy with organic oak seat.", image: "https://images.unsplash.com/photo-1503602642458-232111c9406a?w=600&q=80", category: "Dining Chairs", in_stock: false },
  { slug: "columnar-side-table", name: "Columnar Side Table", price: "$1,620", price_base: 1620, ref: "AT-1904", badge: "Limited Batch", description: "Fluted beige Italian travertine stone with minimalist ceramic vase.", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "monolith-console", name: "Monolith Console", price: "$4,200", price_base: 4200, ref: "AT-3321", badge: "", description: "Solid travertine block with hand-carved fluted face and brass feet.", image: "https://images.unsplash.com/photo-1493663284031-b7f8659076a3?w=600&q=80", category: "Low Tables", in_stock: true },
  { slug: "optical-glass-pendant", name: "Optical Glass Pendant", price: "$780", price_base: 780, ref: "AT-5012", badge: "New Edition", description: "Hand-blown borosilicate glass with brushed brass suspension.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-arch-bookshelf", name: "Oak Arch Bookshelf", price: "$2,100", price_base: 2100, ref: "AT-7760", badge: "Limited Batch", description: "Double-arched white oak shelving with concealed fixings.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Workspace", in_stock: true },
  { slug: "astrid-floating-platform-bed", name: "Astrid Floating Platform Bed", price: "$4,650", price_base: 4650, ref: "AT-9101", badge: "Studio Edition", description: "Solid white oak floating platform with 120mm recessed plinth and Belgian woven linen headboard.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAFsKuXGsURfIco93ImGw01aqOkubGAPt5SDw0nvDdZY0y4jwXHv0zh3EwA_WYkDA1bei-bBAKHPgGi-NHHJPpRt7u4R8gUnGb5MUKk-8nKKO9vQuD1OeFHvFQcbbKwIuOwiysY6-BQTndx5Evbu8BUuL0g0i2NbZ0XUDfZK3c627OPfWnDc0ZsgVrbg-OI9cHoxyz0HrtHlxSvqgxtRLDexWHmMPG_fu5naooky19l-LU03U4aJJtjtw", category: "Platform Beds", in_stock: true },
  { slug: "fluted-travertine-nightstand", name: "Fluted Travertine Monolithic Nightstand", price: "$1,150", price_base: 1150, ref: "AT-1905", badge: "Limited Batch", description: "Single-block Italian travertine with precision fluting and concealed drawer.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDpyPvTvOzgU5zdKP1gUuDDz926h7xpjGHlatBLmCq5xSAQh7mjco8ShI2N7-FWxlhhLqDFMekSQ-xzEhaJVr5_hE1eSSBr2jBwGfKQ0M5GbOiRSn5sssu6jCsRDWrdgvaCqA4p3nt5P5nSe67kJjuhmmt_ARRpMkpTnfWeIv2G8vDTllFM5U2csC_n-4impCUYvN0-CiIWCv_QtwaFwS9YMXLQovd1t0HjsjInYqqWAthB4MALG2rJpA", category: "Monolithic Nightstands", in_stock: true },
  { slug: "columnar-bedside-stool", name: "Columnar Bedside Stool", price: "$1,280", price_base: 1280, ref: "AT-1906", badge: "", description: "Architectural travertine cylindrical stool with delicate fluted structure.", image: "https://lh3.googleusercontent.com/aida/AEtjO1Xc-5ZvaOFoSGB6HQtCTQpSZWLDvN-54EObZvHb23S_Pqahtg0BEIW83APeerdT8zF5Cs-oYR4Y9SfwemSO5ZhJZktmbWXVoGgvwSsuKgnFNbjoWF8ZLP00nIhQ0n7YReDUSYALHMXg-MnglKgEPh0dFv7vwTb_i72rTtkhOuLDXcbTWi0y5sOfA-DLN8OHSRgY8STAjYHiZYVp396MdUsJvNhxuIAay-55J1AqDxy2YodG_Kc-Epw7k_Hn", category: "Monolithic Nightstands", in_stock: true },
  { slug: "saltholm-wool-rug", name: "Saltholm Organic Wool Bedroom Rug", price: "$1,850", price_base: 1850, ref: "AT-6620", badge: "New Edition", description: "Hand-loomed New Zealand wool with acoustic dampening properties.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD3Te4FXluBEuZvXfodDIcd708y5dCtgLh5eyL4G8TluJ8awo_WNSL5GxMtgEnAKKFxdPWBkvQpkgxEHP2vUoPl_JjMzVti8du53tiuGoZ8oLIs75-CwJ1UmPhzFLIUPvE1rQ6sIHtzXE8tVIZVoDybtTOqwexKaf-n8OWXgZ0uGieXIMaIuV6roW7AUaI-SzDultN5ppx4HrKf4QKmOuf29VdwJOaS9l9uO1VO5X_icDINAe5ifjz1CA", category: "Bedroom Rugs", in_stock: true },
  { slug: "alabaster-bedside-lamp", name: "Alabaster Soft Ambient Bedside Pillar Lamp", price: "$680", price_base: 680, ref: "AT-5013", badge: "Limited Batch", description: "Hand-carved alabaster stone with 2200K circadian glow and brass rotary dimmer.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAivpRItnEK2zGyFWQ3D95kJS6dRTKWd0UGqNJINkKerqVRlErEbpWkX30m6aRCqPxZcxASSPHBtcu4hve7OwDrNdcWUH50g-X5zcX_e4r9ObsKSMFbA57PJQhzYi3rJ8LcwJdksxX32YabGW2uqrlCCxgHBnMG5ss-9gOTk6CYzob25udYydM3py7m7TDOZ3Os0_PfdYsg1j9ZulvRheVgYdI4UiI6B2x_UoLY1iheaNwI6gwPK8cLHg", category: "Bedroom Lighting", in_stock: true },
  { slug: "jutland-low-oak-dresser", name: "Jutland Low Oak Dresser", price: "$3,200", price_base: 3200, ref: "AT-7761", badge: "", description: "Low-profile Scandinavian white oak dresser with push-to-open drawers.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA-U7SqFNDIO6dRlOS3UUlcvXng-z1bql9NczQYS708GyD3FQALMdyA7EgXUQEHVKNmPygmzwLwOz-sIw0h7D4-ZPr6jtlWc5QNn2njZN26z5J2ocCs6T66Sn7BaQWT3S-BpFTxjQJwgRX889zocKyZFOPw3I-DCiBTsvCzCv0R7klIKXuFjQYEEd9otTJ28puFdZljBJJdjc2Tp8Xc6QulypTQ_ZnYxtS7QmZm-IfosuYLJb66uQzOvQ", category: "Wardrobe Storage", in_stock: true },
  { slug: "brass-desk-lamp", name: "Brass Architect Desk Lamp", price: "$420", price_base: 420, ref: "AT-5014", badge: "New Edition", description: "Brushed brass articulated arm with precision tension joints and warm LED.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-wall-desk", name: "Oak Wall-Mounted Desk", price: "$2,800", price_base: 2800, ref: "AT-7762", badge: "", description: "Floating white oak desk with integrated cable management and concealed mounting.", image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80", category: "Desks", in_stock: true },
  { slug: "brass-bookshelf", name: "Brass Grid Bookshelf", price: "$3,600", price_base: 3600, ref: "AT-7763", badge: "Limited Batch", description: "Modular brushed brass shelving system with adjustable oak shelves.", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", category: "Storage", in_stock: true },
  { slug: "glass-pendant-cluster", name: "Optical Glass Pendant Cluster", price: "$1,200", price_base: 1200, ref: "AT-5015", badge: "New Edition", description: "Three hand-blown borosilicate glass pendants at staggered heights.", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "travertine-floor-lamp", name: "Travertine Floor Lamp", price: "$1,850", price_base: 1850, ref: "AT-5016", badge: "Limited Batch", description: "Monolithic Italian travertine base with linen shade and brass accents.", image: "https://images.unsplash.com/photo-1540932998262-2004d8381b32?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "oak-arch-lamp", name: "Oak Arch Wall Sconce", price: "$580", price_base: 580, ref: "AT-5017", badge: "", description: "Curved white oak arm with frosted glass diffuser and integrated LED.", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", category: "Lighting", in_stock: true },
  { slug: "nordic-monolith-table", name: "Nordic Monolith Dining Table", price: "$4,250", price_base: 4250, ref: "AT-3322", badge: "Studio Edition", description: "Solid Scandinavian white oak 8-seat table with architectural trestle base.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCqFlgc49Za1uOCdauWOdvOcaMcfX9oHftsQjwF1VnrkaNOYuawKCT8sowRioqVOSW2V5aOCBLZVvQFwjt8hlJOsYISjzQKjwjXTpc3LjgK2CwIabVKhuDuCLLXf28erAlzknincYOtq7Hjw8y5ouOliOHfC2uzllqqm8gzsnxXMtKQN72wzrYVauiPX5Lg2HTL_UisUGKOL6AVuT-lWOKSreMn58W6mzq5vXqSb1UoMWO7fY_raGPS3w", category: "Dining Tables", in_stock: false },
  { slug: "ovoid-stone-table", name: "Ovoid Low Stone Table", price: "$2,190", price_base: 2190, ref: "AT-1907", badge: "Limited Batch", description: "Organic-shaped beige travertine low table with subtle fluted detail.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCaxhxoIxaUhSr2Cq27N6LhBmcefsNUK3bV7t8OeH3kHOY4_Xko1aKswC4OKfSkR5kJ_L2lwJrJUuqhCWDzLhIfR1vD0qVYSh7-1jNCYcF0ej1D_8B0xYN0Wh6W8bq9TqTh2rXQdrxZTCrn1aqW1n84Y6fZMGm3SPCbk1G5MeWj9s9vNHRvnZI5vV-8RDa3S4qJJ9ENM0VQU", category: "Low Tables", in_stock: true },
  { slug: "pillar-monolith-stool", name: "Pillar Monolith Stool", price: "$640", price_base: 640, ref: "AT-1908", badge: "", description: "Solid travertine cylindrical stool — side table or extra seating.", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAILVeRjuqk1rS1Kv_y8fVywhHicWFuHJp3nkEqxoeJOj__ZxXko0QvBh_Zyxlx5e8HsG_x1fJVhrSgA5NQnJscv-4a9dDKjM8PKFKojD1Ff0L6_lHBRxGeMQXoQiB4K8yaoD8cPPnlIYRwqUOiFHtPsc8RHFK_6-0zj9WQBAcTFzK6tkmh4J5WJ0Sx", category: "Dining Seating", in_stock: true },
];

function buildPrice(price_base: number) {
  return "$" + price_base.toLocaleString();
}

export async function getProducts(category?: string, query?: string) {
  try {
    const sb = await createServerSupabaseClient();
    let queryBuilder = sb.from("products").select("*, product_colors(*), product_sizes(*), product_specs(*), product_photos(*, storage_path, is_primary)").eq("active", true).order("created_at", { ascending: false });

    if (category === "bedroom") {
      queryBuilder = queryBuilder.in("category", ["Platform Beds", "Monolithic Nightstands", "Wardrobe Storage", "Acoustic Headboards", "Bedroom Rugs", "Bedroom Lighting"]);
    } else if (category === "workspace") {
      queryBuilder = queryBuilder.in("category", ["Desks", "Storage", "Workspace"]);
    } else if (category === "lighting") {
      queryBuilder = queryBuilder.in("category", ["Lighting", "Bedroom Lighting"]);
    } else if (category === "dining") {
      queryBuilder = queryBuilder.in("category", ["Dining Tables", "Dining Chairs", "Low Tables", "Dining Seating"]);
    } else if (category && category !== "All Pieces") {
      queryBuilder = queryBuilder.eq("category", category);
    }

    const { data, error } = await queryBuilder;
    if (!error && data && Array.isArray(data) && data.length > 0) {
      const mapped = data.map((r: any) => {
        const colors = (r.product_colors || []).map((c: any) => c.name).filter(Boolean);
        const sizes = (r.product_sizes || []).map((s: any) => s.label || s.value).filter(Boolean);
        const specsObj: Record<string, string> = {};
        (r.product_specs || []).forEach((sp: any) => { if (sp.spec_key) specsObj[sp.spec_key] = sp.spec_value || ""; });
        const photos = (r.product_photos || []).sort((a: any, b: any) => (a.is_primary ? -1 : 1)).map((ph: any) => {
          const url = ph.storage_path ? `https://supabase-url/storage/v1/object/public/product-photos/${ph.storage_path}` : "";
          return { src: url, alt: r.name, label: ph.is_primary ? "Primary" : "Detail" as const };
        }).filter((ph: any) => ph.src);
        const primaryPhoto = photos[0]?.src || "";
        let desc = r.description || "";
        if (colors.length) desc += (desc ? " " : "") + "Colors: " + colors.join(", ");
        if (sizes.length) desc += (desc ? " " : "") + "Sizes: " + sizes.join(", ");
        return {
          slug: r.slug,
          name: r.name,
          price: "$" + (r.price_base || 0).toLocaleString(),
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
          photos: photos.map((ph: any) => ({ src: ph.src, alt: ph.label })),
        } as Product;
      });
      if (query) {
        const q = query.toLowerCase();
        return mapped.filter((p: Product) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
      }
      return mapped;
    }
  } catch (e) {
    // fall through to seed
  }
  // Fallback: SEED
  let results = SEED.filter((p) => ["Lounge Seating", "Dining Chairs", "Low Tables", "Lighting", "Workspace", "Platform Beds", "Monolithic Nightstands", "Wardrobe Storage", "Bedroom Rugs", "Bedroom Lighting", "Desks", "Storage", "Dining Tables", "Dining Seating"].includes(p.category));
  if (category === "bedroom") {
    results = results.filter((p) => ["Platform Beds", "Monolithic Nightstands", "Wardrobe Storage", "Acoustic Headboards", "Bedroom Rugs", "Bedroom Lighting"].includes(p.category));
  } else if (category === "workspace") {
    results = results.filter((p) => ["Desks", "Storage", "Workspace"].includes(p.category));
  } else if (category === "lighting") {
    results = results.filter((p) => ["Lighting", "Bedroom Lighting"].includes(p.category));
  } else if (category === "dining") {
    results = results.filter((p) => ["Dining Tables", "Dining Chairs", "Low Tables", "Dining Seating"].includes(p.category));
  } else if (category && category !== "All Pieces") {
    results = results.filter((p) => p.category === category);
  }
  if (query) {
    const q = query.toLowerCase();
    results = results.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  return results;
}

export async function getProductBySlug(slug: string) {
  try {
    const sb = await createServerSupabaseClient();
    const { data, error } = await sb.from("products").select("*, product_colors(*), product_sizes(*), product_specs(*), product_photos(*, storage_path, is_primary)").eq("slug", slug).eq("active", true).single();
    if (!error && data) {
      const r = data;
      const colors = (r.product_colors || []).map((c: any) => c.name).filter(Boolean);
      const sizes = (r.product_sizes || []).map((s: any) => s.label || s.value).filter(Boolean);
      const specsObj: Record<string, string> = {};
      (r.product_specs || []).forEach((sp: any) => { if (sp.spec_key) specsObj[sp.spec_key] = sp.spec_value || ""; });
      const photoObjs = (r.product_photos || []).sort((a: any, b: any) => (a.is_primary ? -1 : 1)).map((ph: any) => {
        return ph.storage_path ? `https://supabase-url/storage/v1/object/public/product-photos/${ph.storage_path}` : "";
      }).filter(Boolean);
      const primaryPhoto = photoObjs[0] || "";
      let desc = r.description || "";
      if (colors.length) desc += (desc ? " " : "") + "Colors: " + colors.join(", ");
      if (sizes.length) desc += (desc ? " " : "") + "Sizes: " + sizes.join(", ");
      return {
        slug: r.slug,
        name: r.name,
        price: "$" + (r.price_base || 0).toLocaleString(),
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
        photos: photoObjs.map((src: string) => ({ src, alt: r.name })),
      } as Product;
    }
  } catch (e) {
    // fall through
  }
  return SEED.find((p) => p.slug === slug) || null;
}

export async function seedProducts() {
  return;
}

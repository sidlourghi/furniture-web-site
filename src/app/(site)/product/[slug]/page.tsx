

import Link from "next/link";
import { Ruler, ChevronDown, Leaf, Truck, Package2, RefreshCcw, ShieldCheck, ArrowRight } from "lucide-react";
import { AddToBagButton } from "./add-to-bag-button";
import { ProductImage } from "@/components/product-image";
import { ProductGallery } from "./product-gallery";
import { ProductOptions } from "./product-options";

import { getProductBySlug, getProducts } from "@/lib/products";
import { notFound } from "next/navigation";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = (await getProducts(product.category)).filter((r) => r.slug !== slug).slice(0, 3);
  const { stock_quantity, stock_low_threshold = 3, in_stock } = product;
  // stock_quantity is only tracked for Supabase-backed products; seed/fallback
  // products only know in_stock, so treat "untracked" as unlimited rather than zero.
  const effectiveStock = stock_quantity ?? (in_stock ? 999 : 0);
  let stockStatus = '';
  let isOutOfStock = false;
  if (effectiveStock === 0) {
    stockStatus = 'Out of Stock';
    isOutOfStock = true;
  } else if (effectiveStock <= stock_low_threshold) {
    stockStatus = 'Low Stock';
  } else {
    stockStatus = 'In Stock';
  }
  const colors = product.colors && product.colors.length ? product.colors : [];
  const sizes = product.sizes && product.sizes.length ? product.sizes : [];
  const specsData = product.specs || {};
  const photosArr = (product.photos && product.photos.length ? product.photos : [{ src: product.image, alt: product.name, label: "Perspective" }]);
  const p = {
    name: product.name,
    price: product.price,
    priceBase: product.price_base,
    images: photosArr.map((ph, i) => ({ src: ph.src, alt: ph.alt || product.name, label: i === 0 ? "Perspective" : (ph.alt || "Detail") })),
    ref: product.ref,
    badge: product.badge,
    description: product.description,
    specs: {
      dims: [
        { label: "Dimensions", value: sizes.length ? sizes.join(", ") : (specsData["Dimensions"] || specsData["Size"] || "See spec sheet"), sub: specsData["Material"] ? (specsData["Material"]) : "" },
      ],
      mats: [{ label: "Material", body: specsData["Material"] || specsData["Finish"] || product.description || "Standard construction.", color: specsData["Material"] ? "bg-swatch-natural" : "bg-swatch-natural" }],
      ship: specsData["Shipping"] || specsData["Delivery"] || "White glove included.",
    },
    finishes: colors.length ? colors.map((c, i) => ({ name: c, colorClass: "bg-swatch-natural", ring: i === 0 })) : [{ name: "Natural", colorClass: "bg-swatch-natural", ring: true }],
    fabrics: [{ name: "Standard", colorClass: "bg-swatch-fabric", priceMod: 0, note: "Standard", ring: true }],
    colors,
    sizes,
    specsData,
  };

  return (
    <div className="w-full bg-surface min-h-screen font-body-md text-body-md text-on-surface">
        {/* Breadcrumb / Spec Ribbon */}
        <section className="max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] pt-6 pb-2">
          <nav aria-label="Breadcrumb" className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 font-specs-code text-[11px] text-outline uppercase tracking-[0.04em]">
              <Link href="/catalog" className="hover:text-on-surface transition-colors">Catalog</Link>
              <span>/</span>
              <Link href="/catalog" className="hover:text-on-surface transition-colors">Living Room</Link>
              <span>/</span>
              <span className="text-on-surface font-semibold">{p.name}</span>
            </div>
            <div className="hidden md:flex items-center gap-3 text-outline font-specs-code text-[11px] uppercase tracking-wider">
              <span>REF: {p.ref}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-bg text-accent-fg font-label-sm text-[11px]">FSC CERTIFIED</span>
            </div>
          </nav>
        </section>

        <section className="max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT: Gallery + Specs */}
            <div className="lg:col-span-7 flex flex-col gap-8">
              {/* Gallery */}
              <ProductGallery images={p.images} badge={p.badge} />

              {/* Specs Accordions */}
              <div className="flex flex-col gap-3">
                {/* Dimensions */}
                <details className="rounded-2xl bg-surface border border-border/60 shadow-sm overflow-hidden group" open>
                  <summary className="w-full flex items-center justify-between p-5 bg-surface-container-low/60 cursor-pointer list-none focus:outline-none">
                    <div className="flex items-center gap-3">
                      <Ruler aria-hidden className="text-secondary w-[22px] h-[22px]" />
                      <span className="font-headline-sm text-[18px] text-on-surface tracking-tight">Dimensions & Spatial Footprint</span>
                    </div>
                    <ChevronDown aria-hidden className="text-on-surface w-5 h-5 transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <div className="p-5 pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-border/60">
                      {p.specs.dims.map(d => (
                        <div key={d.label} className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1">
                          <span className="font-specs-code text-[11px] text-outline uppercase tracking-wider">{d.label}</span>
                          <span className="font-headline-sm text-[18px] text-on-surface font-semibold">{d.value}</span>
                          <span className="font-body-sm text-[13px] text-outline">{d.sub}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>

                {/* Materiality */}
                <details className="rounded-2xl bg-surface border border-border/60 shadow-sm overflow-hidden group" open>
                  <summary className="w-full flex items-center justify-between p-5 bg-surface-container-low/60 cursor-pointer list-none focus:outline-none">
                    <div className="flex items-center gap-3">
                      <Leaf aria-hidden className="text-secondary w-[22px] h-[22px]" />
                      <span className="font-headline-sm text-[18px] text-on-surface tracking-tight">Materiality & Provenance</span>
                    </div>
                    <ChevronDown aria-hidden className="text-on-surface w-5 h-5 transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <div className="p-5 pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-border/60">
                      {p.specs.mats.map(m => (
                        <div key={m.label} className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${m.color}`} />
                            <span className="font-label-md text-[11px] uppercase tracking-wider text-on-surface font-semibold">{m.label}</span>
                          </div>
                          <p className="font-body-sm text-[13px] text-on-surface-variant leading-relaxed">{m.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>

                {/* Logistics */}
                <details className="rounded-2xl bg-surface border border-border/60 shadow-sm overflow-hidden group" open>
                  <summary className="w-full flex items-center justify-between p-5 bg-surface-container-low/60 cursor-pointer list-none focus:outline-none">
                    <div className="flex items-center gap-3">
                      <Truck aria-hidden className="text-secondary w-[22px] h-[22px]" />
                      <span className="font-headline-sm text-[18px] text-on-surface tracking-tight">Complimentary White Glove Placement</span>
                    </div>
                    <ChevronDown aria-hidden className="text-on-surface w-5 h-5 transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <div className="p-5 pt-0">
                    <p className="pt-4 border-t border-border/60 font-body-sm text-[13px] text-on-surface-variant leading-relaxed">{p.specs.ship}</p>
                  </div>
                </details>
              </div>
            </div>

            {/* RIGHT: Sticky Config Panel */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6 bg-surface rounded-2xl border border-border/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)] p-6 lg:p-8">
              {/* Header */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-[11px] uppercase tracking-[0.08em] text-secondary font-semibold">Atelier Studio Collection</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-low text-outline font-specs-code text-[11px]">{stockStatus}</span>
              </div>
              <h1 className="font-headline-lg text-[28px] md:text-[36px] font-semibold tracking-tight text-on-surface leading-[1.15]">{p.name}</h1>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="font-display-mobile text-[28px] md:text-[36px] text-on-surface font-semibold tracking-tight" id="priceDisplay">{p.price}</span>
              </div>

              <p className="font-body-md text-[15px] text-on-surface-variant leading-relaxed">{p.description}</p>

              <div className="h-px w-full bg-border/60" />

              <ProductOptions finishes={p.finishes} fabrics={p.fabrics} />

              {/* Quantity + Add to Bag */}
              <AddToBagButton slug={product.slug} stockQuantity={effectiveStock} label={'Add to Bag — ' + p.price} isOutOfStock={isOutOfStock} />

              {/* Trust */}
              <div className="grid grid-cols-1 gap-3 pt-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/60">
                  <Package2 aria-hidden className="text-secondary w-[22px] h-[22px] shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-label-sm text-[13px] font-semibold text-on-surface">White-Glove Placement Included</span>
                    <span className="font-specs-code text-[11px] text-outline">Unboxing, assembly, and debris removal</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/60">
                  <RefreshCcw aria-hidden className="text-secondary w-[22px] h-[22px] shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-label-sm text-[13px] font-semibold text-on-surface">30-Day In-Home Trial</span>
                    <span className="font-specs-code text-[11px] text-outline">Complimentary returns in original finish</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/60">
                  <ShieldCheck aria-hidden className="text-secondary w-[22px] h-[22px] shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-label-sm text-[13px] font-semibold text-on-surface">10-Year Frame Warranty</span>
                    <span className="font-specs-code text-[11px] text-outline">Engineered for generational longevity</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Exhibition */}
          {related.length > 0 && (
            <section className="mt-20 md:mt-28 flex flex-col gap-6" aria-label="Related pieces">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="font-headline-lg text-[28px] md:text-[36px] font-semibold tracking-tight text-on-surface leading-tight">More from {product.category}</h2>
                </div>
                <Link href="/catalog" className="inline-flex items-center gap-2 font-label-md text-[11px] uppercase tracking-[0.08em] text-on-surface hover:text-secondary transition-colors">
                  View Complete Catalog
                  <ArrowRight aria-hidden className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map(r => (
                  <Link key={r.slug} href={`/product/${r.slug}`} className="group rounded-2xl bg-surface border border-border/60 p-5 flex flex-col gap-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] hover:shadow-xl hover:-translate-y-1 transition-transform duration-500 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-on-surface">
                    <div className="aspect-[4/3] rounded-xl bg-surface-container-low overflow-hidden relative flex items-center justify-center">
                      <ProductImage src={r.image} alt={r.name} className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-700 ease-out" />
                      {r.badge && <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-surface/90 text-on-surface font-specs-code text-[10px] uppercase tracking-wider backdrop-blur">{r.badge}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-specs-code text-[11px] text-outline uppercase tracking-wider">{r.category}</span>
                      <h3 className="font-headline-sm text-[20px] text-on-surface tracking-tight group-hover:text-secondary transition-colors">{r.name}</h3>
                      <span className="font-body-md text-[15px] font-semibold text-on-surface mt-1">{r.price}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </section>
    </div>
  );
}



import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Link from "next/link";


import { getProductBySlug } from "@/lib/products";
import { notFound } from "next/navigation";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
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
      mats: [{ label: "Material", body: specsData["Material"] || specsData["Finish"] || product.description || "Standard construction.", color: specsData["Material"] ? "bg-[#ddd7c5]" : "bg-[#ddd7c5]" }],
      ship: specsData["Shipping"] || specsData["Delivery"] || "White glove included.",
    },
    finishes: colors.length ? colors.map((c, i) => ({ name: c, colorClass: "bg-[#ddd7c5]", ring: i === 0 })) : [{ name: "Natural", colorClass: "bg-[#ddd7c5]", ring: true }],
    fabrics: [{ name: "Standard", colorClass: "bg-[#edece8]", priceMod: 0, note: "Standard", ring: true }],
    colors,
    sizes,
    specsData,
  };

  const mainImage = p.images[0];

  return (
    <>
      <Header />
      <main className="w-full pt-[80px] bg-[#faf8fe] min-h-screen font-body-md text-body-md text-[#1a1b1f]">
        {/* Breadcrumb / Spec Ribbon */}
        <section className="max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] pt-6 pb-2">
          <nav aria-label="Breadcrumb" className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 font-specs-code text-[11px] text-[#77767b] uppercase tracking-[0.04em]">
              <Link href="/catalog" className="hover:text-[#1a1b1f] transition-colors">Catalog</Link>
              <span>/</span>
              <Link href="/catalog" className="hover:text-[#1a1b1f] transition-colors">Living Room</Link>
              <span>/</span>
              <span className="text-[#1a1b1f] font-semibold">{p.name}</span>
            </div>
            <div className="hidden md:flex items-center gap-3 text-[#77767b] font-specs-code text-[11px] uppercase tracking-wider">
              <span>REF: {p.ref}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2b1a00] text-[#ffc370] font-label-sm text-[11px]">FSC CERTIFIED</span>
            </div>
          </nav>
        </section>

        <section className="max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT: Gallery + Specs */}
            <div className="lg:col-span-7 flex flex-col gap-8">
              {/* Primary Gallery */}
              <div className="relative w-full rounded-2xl bg-[#F5F5F7] overflow-hidden shadow-sm group" id="galleryMain">
                <img
                  id="mainGalleryImg"
                  src={mainImage.src}
                  alt={mainImage.alt}
                  className="w-full aspect-[4/3] md:aspect-[16/10] object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#1a1b1f]/10 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#faf8fe]/90 backdrop-blur-md shadow-sm text-[#1a1b1f] font-label-sm text-[11px] uppercase tracking-wider">{p.badge}</span>
                </div>
              </div>

              {/* Thumbnail Strip */}
              <div className="grid grid-cols-4 gap-3 md:gap-4">
                {p.images.map((img, i) => (
                  <button
                    key={img.src}
                    type="button"
                    data-thumb-src={img.src}
                    data-thumb-idx={String(i)}
                    className={`thumb-btn relative aspect-square rounded-xl bg-[#F5F5F7] overflow-hidden shadow-sm transition-all focus:outline-none ${i === 0 ? "ring-2 ring-[#1a1b1f] opacity-100" : "opacity-60 hover:opacity-100"}`}
                    aria-label={`View ${img.label}`}
                  >
                    <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1.5 left-2 font-specs-code text-[10px] text-[#1a1b1f] bg-[#faf8fe]/90 px-1.5 py-0.5 rounded backdrop-blur">{img.label}</span>
                  </button>
                ))}
              </div>

              {/* Specs Accordions */}
              <div className="flex flex-col gap-3">
                {/* Dimensions */}
                <details className="rounded-2xl bg-[#faf8fe] border border-[#E5E5E7]/60 shadow-sm overflow-hidden group" open>
                  <summary className="w-full flex items-center justify-between p-5 bg-[#F5F5F7]/60 cursor-pointer list-none focus:outline-none">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#765840] text-[22px]">straighten</span>
                      <span className="font-headline-sm text-[18px] text-[#1a1b1f] tracking-tight">Dimensions & Spatial Footprint</span>
                    </div>
                    <span className="material-symbols-outlined text-[#1a1b1f] transition-transform duration-300 group-open:rotate-180">expand_more</span>
                  </summary>
                  <div className="p-5 pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-[#E5E5E7]/60">
                      {p.specs.dims.map(d => (
                        <div key={d.label} className="p-4 rounded-xl bg-[#F5F5F7] flex flex-col gap-1">
                          <span className="font-specs-code text-[11px] text-[#77767b] uppercase tracking-wider">{d.label}</span>
                          <span className="font-headline-sm text-[18px] text-[#1a1b1f] font-semibold">{d.value}</span>
                          <span className="font-body-sm text-[13px] text-[#77767b]">{d.sub}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>

                {/* Materiality */}
                <details className="rounded-2xl bg-[#faf8fe] border border-[#E5E5E7]/60 shadow-sm overflow-hidden group" open>
                  <summary className="w-full flex items-center justify-between p-5 bg-[#F5F5F7]/60 cursor-pointer list-none focus:outline-none">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#765840] text-[22px]">nature</span>
                      <span className="font-headline-sm text-[18px] text-[#1a1b1f] tracking-tight">Materiality & Provenance</span>
                    </div>
                    <span className="material-symbols-outlined text-[#1a1b1f] transition-transform duration-300 group-open:rotate-180">expand_more</span>
                  </summary>
                  <div className="p-5 pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-[#E5E5E7]/60">
                      {p.specs.mats.map(m => (
                        <div key={m.label} className="p-4 rounded-xl bg-[#F5F5F7] flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${m.color}`} />
                            <span className="font-label-md text-[11px] uppercase tracking-wider text-[#1a1b1f] font-semibold">{m.label}</span>
                          </div>
                          <p className="font-body-sm text-[13px] text-[#46464a] leading-relaxed">{m.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>

                {/* Logistics */}
                <details className="rounded-2xl bg-[#faf8fe] border border-[#E5E5E7]/60 shadow-sm overflow-hidden group" open>
                  <summary className="w-full flex items-center justify-between p-5 bg-[#F5F5F7]/60 cursor-pointer list-none focus:outline-none">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#765840] text-[22px]">local_shipping</span>
                      <span className="font-headline-sm text-[18px] text-[#1a1b1f] tracking-tight">Complimentary White Glove Placement</span>
                    </div>
                    <span className="material-symbols-outlined text-[#1a1b1f] transition-transform duration-300 group-open:rotate-180">expand_more</span>
                  </summary>
                  <div className="p-5 pt-0">
                    <p className="pt-4 border-t border-[#E5E5E7]/60 font-body-sm text-[13px] text-[#46464a] leading-relaxed">{p.specs.ship}</p>
                  </div>
                </details>
              </div>
            </div>

            {/* RIGHT: Sticky Config Panel */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6 bg-[#faf8fe] rounded-2xl border border-[#E5E5E7]/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)] p-6 lg:p-8">
              {/* Header */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-[11px] uppercase tracking-[0.08em] text-[#765840] font-semibold">Atelier Studio Collection</span>
                  <div className="flex items-center gap-1.5 bg-[#F5F5F7] px-2.5 py-1 rounded-full">
                    <span className="material-symbols-outlined text-[#d4a843] text-[15px] fill-current" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="font-specs-code text-[11px] font-semibold text-[#1a1b1f]">4.96</span>
                    <span className="font-specs-code text-[11px] text-[#77767b]">(64 reviews)</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[#77767b] font-specs-code text-[11px]">{stockStatus}</span>
              </div>
              <h1 className="font-headline-lg text-[28px] md:text-[36px] font-semibold tracking-tight text-[#1a1b1f] leading-[1.15]">{p.name}</h1>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="font-display-mobile text-[28px] md:text-[36px] text-[#1a1b1f] font-semibold tracking-tight" id="priceDisplay">{p.price}</span>
                <span className="font-body-sm text-[13px] text-[#77767b]">or $310/mo for 12 mo at 0% APR</span>
              </div>

              <p className="font-body-md text-[15px] text-[#46464a] leading-relaxed">{p.description}</p>

              <div className="h-px w-full bg-[#E5E5E7]/60" />

              {/* Timber Finish */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="timber-label" className="font-label-md text-[11px] uppercase tracking-[0.08em] text-[#1a1b1f] font-semibold">Timber Finish</label>
                  <span className="font-specs-code text-[11px] text-[#77767b]">Oiled Matte Lamination</span>
                </div>
                <label id="timber-label" className="font-label-sm text-[13px] text-[#765840] font-medium">{p.finishes.find(f => f.ring)?.name || p.finishes[0].name}</label>
                <div className="flex items-center gap-3" role="radiogroup" aria-label="Timber finish">
                  {p.finishes.map(f => (
                    <button
                      key={f.name}
                      type="button"
                      data-timber-name={f.name}
                      className={`timber-opt w-10 h-10 rounded-full p-0.5 bg-[#faf8fe] shadow-sm transition-transform focus:outline-none ${f.ring ? "ring-2 ring-[#1a1b1f] ring-offset-2" : "hover:scale-105"}`}
                      aria-checked={f.ring}
                      role="radio"
                      title={f.name}
                    >
                      <span className={`w-full h-full rounded-full ${f.colorClass} block`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Upholstery / Fabric */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="fabric-label" className="font-label-md text-[11px] uppercase tracking-[0.08em] text-[#1a1b1f] font-semibold">Upholstery Textile</label>
                  <span className="font-specs-code text-[11px] text-[#77767b]">100,000 Martindale Rubs</span>
                </div>
                <label id="fabric-label" className="font-label-sm text-[13px] text-[#765840] font-medium">{p.fabrics.find(f => f.ring)?.name || p.fabrics[0].name}</label>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Upholstery fabric">
                  {p.fabrics.map(f => (
                    <button
                      key={f.name}
                      type="button"
                      data-fabric-name={f.name}
                      data-price-mod={f.priceMod}
                      className={`fabric-opt p-3 rounded-xl bg-[#faf8fe] text-left flex flex-col gap-1.5 transition-all focus:outline-none ${f.ring ? "ring-2 ring-[#1a1b1f] bg-[#F5F5F7]" : "hover:bg-[#F5F5F7]"}`}
                      aria-checked={f.ring}
                      role="radio"
                      title={f.name}
                    >
                      <div className={`w-6 h-6 rounded-full ${f.colorClass} shadow-inner`} />
                      <span className="font-label-sm text-[11px] font-semibold text-[#1a1b1f]">{f.name}</span>
                      <span className="font-specs-code text-[10px] text-[#77767b]">{f.note}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* AR Preview Button */}
              <button type="button" className="w-full flex items-center justify-between p-4 rounded-xl bg-[#F5F5F7]/60 hover:bg-[#F5F5F7] text-[#1a1b1f] transition-all group focus:outline-none">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[24px] text-[#765840]">view_in_ar</span>
                  <div className="flex flex-col text-left">
                    <span className="font-label-md text-[11px] uppercase tracking-wider font-semibold">View In Your Room</span>
                    <span className="font-specs-code text-[11px] text-[#77767b]">True-Scale 3D LiDAR Projection</span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[20px] text-[#1a1b1f] group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </button>

              {/* Quantity + Add to Bag */}
              <form method="post" action="#" className="flex flex-col gap-3 pt-2">
                <div className="flex items-center gap-3">
                  <label htmlFor="qty" className="font-label-md text-[11px] uppercase tracking-[0.08em] text-[#1a1b1f] font-semibold shrink-0">Quantity</label>
                  <input id="qty" name="qty" type="number" min={1} defaultValue={1} className="w-16 px-3 py-2 rounded-lg border border-[#E5E5E7]/60 bg-white text-[#1a1b1f] font-body-sm text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1a1b1f]/10" />
                </div>
                <button id="addToBagBtn" type="submit" disabled={isOutOfStock} className={`w-full py-4 px-6 rounded-xl text-white font-headline-sm text-[16px] font-semibold transition-all flex items-center justify-center gap-2 shadow-md ${isOutOfStock ? 'bg-neutral-400 cursor-not-allowed opacity-60' : 'bg-[#1a1b1f] hover:bg-[#2D2D2F] active:scale-[0.99]'}`}>
                  <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                  <span id="addToBagLabel">{isOutOfStock ? 'Out of Stock' : 'Add to Bag — ' + p.price}</span>
                </button>
                <button type="button" className="w-full py-3.5 px-6 rounded-xl bg-[#F5F5F7] text-[#1a1b1f] font-body-md text-[15px] font-medium hover:bg-[#eeedf3] transition-colors flex items-center justify-center gap-2">
                  <span className="font-specs-code text-[10px] uppercase tracking-widest text-[#77767b]">Pay with</span>
                  <span className="font-headline-sm text-[15px] text-[#1a1b1f]">Apple Pay</span>
                </button>
              </form>

              {/* Trust */}
              <div className="grid grid-cols-1 gap-3 pt-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F5F7]/60">
                  <span className="material-symbols-outlined text-[#765840] text-[22px]">inventory_2</span>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-[13px] font-semibold text-[#1a1b1f]">White-Glove Placement Included</span>
                    <span className="font-specs-code text-[11px] text-[#77767b]">Unboxing, assembly, and debris removal</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F5F7]/60">
                  <span className="material-symbols-outlined text-[#765840] text-[22px]">published_with_changes</span>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-[13px] font-semibold text-[#1a1b1f]">30-Day In-Home Trial</span>
                    <span className="font-specs-code text-[11px] text-[#77767b]">Complimentary returns in original finish</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F5F7]/60">
                  <span className="material-symbols-outlined text-[#765840] text-[22px]">verified_user</span>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-[13px] font-semibold text-[#1a1b1f]">10-Year Frame Warranty</span>
                    <span className="font-specs-code text-[11px] text-[#77767b]">Engineered for generational longevity</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Exhibition */}
          <section className="mt-20 md:mt-28 flex flex-col gap-6" aria-label="Related pieces">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="font-label-sm text-[11px] uppercase tracking-[0.08em] text-[#765840] font-semibold">Architectural Companions</span>
                <h2 className="font-headline-lg text-[28px] md:text-[36px] font-semibold tracking-tight text-[#1a1b1f] leading-tight mt-2">Curated for the Lounge Suite</h2>
              </div>
              <Link href="/catalog" className="inline-flex items-center gap-2 font-label-md text-[11px] uppercase tracking-[0.08em] text-[#1a1b1f] hover:text-[#765840] transition-colors">
                View Complete Living Catalog
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: "Viggo Pedestal Stand", price: "$1,120", tag: "SOLID TRAVERTINE", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80", alt: "Pedestal stand" },
                { title: "Alabaster Floor Column", price: "$890", tag: "BRUSHED BRASS", image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&q=80", alt: "Floor lamp" },
                { title: "Saltholm Wool Area Rug", price: "$2,200", tag: "NEW ZEALAND WOOL", image: "https://images.unsplash.com/photo-1594620302200-9a7625a1a006?w=600&q=80", alt: "Wool rug" },
              ].map(r => (
                <a key={r.title} href="/catalog" className="group rounded-2xl bg-[#faf8fe] border border-[#E5E5E7]/60 p-5 flex flex-col gap-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all duration-500 focus:outline-none">
                  <div className="aspect-[4/3] rounded-xl bg-[#F5F5F7] overflow-hidden relative">
                    <img src={r.image} alt={r.alt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#faf8fe]/90 text-[#1a1b1f] font-specs-code text-[10px] uppercase tracking-wider backdrop-blur">{r.tag}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-specs-code text-[11px] text-[#77767b] uppercase tracking-wider">Accent</span>
                    <h3 className="font-headline-sm text-[20px] text-[#1a1b1f] tracking-tight group-hover:text-[#765840] transition-colors">{r.title}</h3>
                    <span className="font-body-md text-[15px] font-semibold text-[#1a1b1f] mt-1">{r.price}</span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </section>
      </main>

<script dangerouslySetInnerHTML={{ __html: `
(function() {
  function wire() {
    // Gallery thumbs
    document.querySelectorAll('.thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const src = btn.querySelector('img')?.src || '';
        const main = document.getElementById('mainGalleryImg');
        if (main && src) main.src = src;
        document.querySelectorAll('.thumb-btn').forEach(b => {
          b.classList.remove('ring-2', 'ring-[#1a1b1f]', 'opacity-100');
          b.classList.add('opacity-60');
        });
        btn.classList.add('ring-2', 'ring-[#1a1b1f]', 'opacity-100');
        btn.classList.remove('opacity-60');
      });
    });

    // Timber selection
    document.querySelectorAll('.timber-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.timber-opt').forEach(b => b.classList.remove('ring-2', 'ring-[#1a1b1f]', 'ring-offset-2'));
        btn.classList.add('ring-2', 'ring-[#1a1b1f]', 'ring-offset-2');
        const lbl = document.getElementById('timber-label');
        if (lbl) lbl.textContent = btn.title || btn.getAttribute('aria-label') || '';
      });
    });

    // Fabric selection
    document.querySelectorAll('.fabric-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.fabric-opt').forEach(b => {
          b.classList.remove('ring-2', 'ring-[#1a1b1f]', 'bg-[#F5F5F7]');
          b.classList.add('bg-[#faf8fe]', 'hover:bg-[#F5F5F7]');
        });
        btn.classList.remove('bg-[#faf8fe]', 'hover:bg-[#F5F5F7]');
        btn.classList.add('ring-2', 'ring-[#1a1b1f]', 'bg-[#F5F5F7]');
        const lbl = document.getElementById('fabric-label');
        if (lbl) lbl.textContent = btn.querySelector('span.font-label-sm')?.textContent || '';
        const priceEl = document.getElementById('priceDisplay');
        if (priceEl) {
          const base = 3450; // simplified; will use data attribute ideally
          // Skip price update to avoid needing data-attrs for all products; just leave current price
        }
        const bagEl = document.getElementById('addToBagLabel');
        if (bagEl) bagEl.textContent = 'Add to Bag — $3,450';
      });
    });
    // Form submission -> Add to Cart
    const form = document.getElementById('addToBagBtn')?.closest('form');
    if (form) {
      form.addEventListener('submit', (e) => {
        const btn = document.getElementById('addToBagBtn');
        if (btn && btn.disabled) { e.preventDefault(); return; }
        e.preventDefault();
        const qty = parseInt(document.getElementById('qty')?.value || '1', 10);
        const stockQuantity = ${effectiveStock};
        if (stockQuantity === 0) return;
        try {
          const raw = localStorage.getItem('atelier_cart');
          const cart = raw ? JSON.parse(raw) : [];
          const slug = window.location.pathname.split('/').filter(Boolean).pop();
          if (slug) {
            const existing = cart.find((i) => i.slug === slug);
            const maxAdd = Math.max(0, stockQuantity - ((existing?.qty || 0)));
            const allowedQty = Math.min(qty, maxAdd);
            if (allowedQty <= 0) {
              // Show small message (reuse existing style: inline text under button area)
              const msgEl = document.getElementById('cartStockMsg');
              if (msgEl) msgEl.textContent = 'Cannot add: exceeds available stock';
              return;
            }
            if (existing) existing.qty += allowedQty;
            else cart.push({ slug, qty: allowedQty, stock_quantity: stockQuantity });
            localStorage.setItem('atelier_cart', JSON.stringify(cart));
            window.location.href = '/cart';
          }
        } catch (err) {}
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
` }} />

      <Footer />
    </>
  );
}

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Link from "next/link";
import { getProducts } from "@/lib/products";
import { QuickAddButton } from "./quick-add-button";

const CATEGORIES: Record<string, { title: string; subtitle: string; breadcrumb: string }> = {
  bedroom: { title: "Bedroom Sanctuary", subtitle: "Restful minimalism engineered with monolithic joinery, floating cantilevers, and acoustic textiles designed for architectural silence.", breadcrumb: "Bedroom" },
  workspace: { title: "Workspace", subtitle: "Architectural desks and storage for focused creative work.", breadcrumb: "Workspace" },
  lighting: { title: "Lighting", subtitle: "Hand-finished fixtures calibrated for warm circadian glow.", breadcrumb: "Lighting" },
  dining: { title: "Dining", subtitle: "Sculptural seating and monolithic tables for enduring interior spaces.", breadcrumb: "Dining" },
};

export default async function CatalogPage({ searchParams }: { searchParams?: Promise<{ cat?: string; q?: string } | { [key: string]: string | string[] | undefined }> }) {
  const sp = await searchParams;
  const catParam = typeof sp === 'object' && sp !== null ? (sp.cat as string | undefined) : undefined;
  const queryParam = typeof sp === 'object' && sp !== null ? (sp.q as string | undefined) : undefined;
  const categoryFilter = catParam ? catParam : undefined;
  const catConfig = CATEGORIES[categoryFilter || ''] || { title: "Living & Dining Collection", subtitle: "Sculptural seating and monolithic tables carved from slow-growth Scandinavian timber and Italian travertine.", breadcrumb: "Living & Dining" };
  const products = await getProducts(categoryFilter, queryParam);
  return (
    <>
      <Header />
      <main className="w-full pt-[80px] bg-[#faf8fe] min-h-screen">
        <section className="w-full max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] pt-[3rem] pb-[1.25rem]">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-specs-code text-[11px] text-[#77767b] uppercase tracking-[0.04em] mb-6">
            <Link href="/" className="hover:text-[#1a1b1f] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#1a1b1f]">{catConfig.breadcrumb}</span>
          </nav>
          <h1 className="font-headline-lg text-[28px] md:text-[40px] font-semibold tracking-tight text-[#1a1b1f] leading-tight mb-2">{queryParam ? `Search: "${queryParam}"` : catConfig.title}</h1>
          <p className="font-body-lg text-[15px] md:text-[17px] text-[#46464a] max-w-2xl leading-relaxed">
            {queryParam ? `${products.length} result${products.length === 1 ? "" : "s"} found.` : catConfig.subtitle}
          </p>
        </section>

        <section className="w-full max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {["All Pieces", "Lounge Seating", "Dining Chairs", "Low Tables", "Lighting", "Workspace"].map((label) => {
              const active = label === "All Pieces" ? !categoryFilter : categoryFilter === label;
              const href = label === "All Pieces" ? "/catalog" : `/catalog?cat=${encodeURIComponent(label)}`;
              return (
                <Link key={label} href={href} className={`px-4 py-2 rounded-full font-label-md text-[11px] uppercase tracking-[0.04em] whitespace-nowrap border transition-all ${active ? "bg-[#1a1b1f] text-white border-[#1a1b1f] shadow-sm" : "bg-[#F5F5F7] text-[#46464a] border-[#E5E5E7]/60 hover:bg-[#eeedf3] hover:text-[#1a1b1f]"}`}>
                  {label}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="w-full max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] pb-[6rem]">
          {products.length === 0 ? (
            <div className="bg-[#F5F5F7] rounded-xl p-10 text-center border border-[#E5E5E7]/60">
              <p className="font-headline-sm text-[20px] mb-2">No pieces found</p>
              <p className="font-body-sm text-[13px] text-[#46464a]">Try a different search term or browse all collections.</p>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <article key={p.slug} className="group flex flex-col bg-[#faf8fe] rounded-xl p-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] hover:shadow-xl hover:-translate-y-1 border border-[#E5E5E7]/60 transition-all duration-500">
                <div className="relative w-full aspect-square bg-[#F5F5F7] rounded-lg overflow-hidden flex items-center justify-center mb-4">
                  {p.badge ? (
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#faf8fe]/90 backdrop-blur-md text-[#1a1b1f] shadow-sm font-specs-code text-[11px] uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9E7D62] inline-block mr-1.5" />
                      {p.badge}
                    </div>
                  ) : null}
                  <a href={`/product/${p.slug}`} className="w-full h-full flex items-center justify-center">
                    <img alt={p.name} className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-700 ease-out" src={p.image} />
                  </a>
                </div>
                <div className="flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[#86868B] font-specs-code text-[11px] uppercase tracking-wider mb-1">
                      <span>{p.ref || "Collection"}</span>
                      <span className={p.in_stock ? "text-[#9E7D62]" : "text-[#77767b]"}>
                        {p.in_stock ? "In Stock" : "Made to Order"}
                      </span>
                    </div>
                    <a href={`/product/${p.slug}`}>
                      <h3 className="font-headline-sm text-[20px] text-[#1a1b1f] tracking-tight mb-1 group-hover:text-[#765840] transition-colors leading-snug">{p.name}</h3>
                    </a>
                    <p className="font-body-sm text-[13px] text-[#46464a] mb-3 line-clamp-2 leading-relaxed">{p.description}</p>
                  </div>
                  <div className="pt-3 border-t border-[#E5E5E7]/60">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-headline-sm text-[18px] text-[#1a1b1f] font-semibold">{p.price}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <a href={`/product/${p.slug}`} className="w-full py-2.5 px-3 rounded-lg bg-[#F5F5F7] text-[#1a1b1f] hover:bg-[#eeedf3] hover:text-[#1a1b1f] font-label-md text-[11px] transition-colors text-center border border-[#E5E5E7]/60">Configure</a>
                      <QuickAddButton slug={p.slug} inStock={p.in_stock} stockQuantity={p.stock_quantity} />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

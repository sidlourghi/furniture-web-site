"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full bg-[#F5F5F7] border-t border-[#E5E5E7]/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-6">
              <span className="font-headline text-[20px] font-semibold tracking-tight text-primary uppercase">Atelier</span>
            </Link>
            <p className="font-body-md text-[15px] text-on-surface-variant leading-relaxed max-w-sm mb-8">
              High-end industrial craftsmanship, architectural restraint, and precise functional minimalism. Tactile Scandinavian architecture distilled into sculpted living furniture.
            </p>
            <div>
              <h5 className="font-label-md text-[11px] uppercase tracking-[0.06em] text-on-surface-variant mb-2">Private Client Inquiries</h5>
              <a href="mailto:concierge@atelier.dz" className="font-body-sm text-[13px] text-on-surface hover:text-secondary transition-colors">concierge@atelier.dz</a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="font-label-md text-[12px] uppercase tracking-[0.04em] text-on-surface mb-5">Curated Collections</h4>
            <ul className="flex flex-col gap-2.5 font-body-sm text-[13px] text-on-surface-variant">
              {["Nordic White Oak Living", "Brushed Brass Series", "Optical Glass Illumination", "Monolithic Stone Forms", "Archive Collection 2025"].map(i => (
                <li key={i}><Link href="/catalog" className="hover:text-on-surface transition-colors">{i}</Link></li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-label-md text-[12px] uppercase tracking-[0.04em] text-on-surface mb-5">Client Services</h4>
            <ul className="flex flex-col gap-2.5 font-body-sm text-[13px] text-on-surface-variant">
              {["White Glove Delivery", "Trade & Architecture Program", "AR Spatial Consulting", "Material Warranty", "Restoration & Care"].map(i => (
                <li key={i}><Link href="/catalog" className="hover:text-on-surface transition-colors">{i}</Link></li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-label-md text-[12px] uppercase tracking-[0.04em] text-on-surface mb-5">Gazette & Releases</h4>
            <p className="font-body-sm text-[13px] text-on-surface-variant mb-4">Receive seasonal monographs, limited drops, and private salon invites.</p>
            <form className="flex items-center bg-white rounded-full shadow-[0_1px_8px_rgba(0,0,0,0.04)] px-1 py-1 gap-2" onSubmit={e => e.preventDefault()}>
              <input type="email" placeholder="Your email" className="bg-transparent px-3 text-[13px] text-on-surface placeholder:text-outline focus:outline-none w-full" />
              <button type="submit" className="bg-primary text-on-primary font-label-md text-[11px] uppercase tracking-wider px-4 py-2 rounded-full hover:bg-[#2D2D2F] transition-colors shrink-0">Subscribe</button>
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-[#E5E5E7]/60">
          <span className="font-specs-code text-[12px] text-on-surface-variant tracking-[0.02em]">© 2025 ATELIER. All rights reserved.</span>
          <div className="flex items-center gap-6 font-specs-code text-[12px] text-on-surface-variant tracking-[0.02em]">
            <Link href="/catalog" className="hover:text-on-surface transition-colors">Privacy Policy</Link>
            <Link href="/catalog" className="hover:text-on-surface transition-colors">Terms of Specification</Link>
            <Link href="/catalog" className="hover:text-on-surface transition-colors">Sustainability Index</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

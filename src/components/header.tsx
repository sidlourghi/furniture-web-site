"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count } = useCart();

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-[#E5E5E7]/60 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem] h-[80px] flex items-center justify-between gap-4">
        {/* Logo + Nav */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-1.5 shrink-0">
            <span className="font-headline text-[20px] font-semibold tracking-tight text-primary leading-none uppercase">Atelier</span>
            <span className="hidden sm:inline font-label-md text-[11px] tracking-[0.06em] uppercase text-on-surface-variant">Furniture</span>
          </Link>
          <nav className="hidden xl:flex items-center gap-6">
            {[
              { label: "Living Room", href: "/catalog" },
              { label: "Bedroom", href: "/catalog?cat=bedroom" },
              { label: "Workspace", href: "/catalog?cat=workspace" },
              { label: "Lighting", href: "/catalog?cat=lighting" },
              { label: "Dining", href: "/catalog?cat=dining" },
            ].map((item) => (
              <Link key={item.label} href={item.href} className="font-label-md text-[12px] uppercase tracking-[0.04em] text-on-surface-variant hover:text-on-surface transition-colors">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3 md:gap-4">
          <form action="/catalog" method="GET" className="hidden md:flex items-center bg-[#F5F5F7] rounded-full px-4 py-2 gap-2 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
            <Search size={16} className="text-on-surface-variant" />
            <input
              type="search"
              name="q"
              placeholder="Search catalog..."
              className="bg-transparent text-[13px] font-body-md text-on-surface placeholder:text-outline focus:outline-none w-28 lg:w-36"
            />
          </form>
          <button aria-label="Wishlist" className="hidden md:inline-flex p-2 hover:opacity-70 transition-opacity">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
          <Link href="/cart" aria-label="Cart" className="relative p-2 hover:opacity-70 transition-opacity">
            <ShoppingBag size={22} strokeWidth={1.5} />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center">{count}</span>
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 -mr-2 hover:opacity-70 transition-opacity"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="xl:hidden bg-white/95 backdrop-blur-xl border-t border-[#E5E5E7]/60 shadow-[0_24px_48px_rgba(29,29,31,0.08)]">
          <nav className="flex flex-col px-[1.25rem] py-4 gap-1">
            {[
              { label: "Living Room", href: "/catalog" },
              { label: "Bedroom", href: "/catalog?cat=bedroom" },
              { label: "Workspace", href: "/catalog?cat=workspace" },
              { label: "Lighting", href: "/catalog?cat=lighting" },
              { label: "Dining", href: "/catalog?cat=dining" },
            ].map((item) => (
              <Link key={item.label} href={item.href} onClick={() => setMobileOpen(false)} className="font-label-md text-[13px] uppercase tracking-[0.04em] text-on-surface-variant hover:text-on-surface py-3 border-b border-[#E5E5E7]/40 transition-colors">{item.label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

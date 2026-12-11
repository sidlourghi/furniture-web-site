"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import {
  Maximize2,
  Sparkles,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  Calendar,
  ShoppingBag,
  Plus,
} from "lucide-react";

export function HeroSection() {
  const router = useRouter();
  const { add } = useCart();
  const [selectedFinish, setSelectedFinish] = useState("Natural Nordic Oak");
  const [selectedUpholstery, setSelectedUpholstery] = useState("Chalk Ivory");

  const finishes = [
    { name: "Nordic Oak", fullName: "Natural Nordic Oak", color: "#E4D5B7" },
    { name: "Smoked Ash", fullName: "Smoked Ash", color: "#3F3934" },
    { name: "Walnut", fullName: "Blackened Walnut", color: "#1C1815" },
  ];

  const upholsteries = [
    { name: "Chalk Ivory", color: "#F4F1EA" },
    { name: "Warm Oat", color: "#D7CEBE" },
    { name: "Basalt", color: "#484542" },
  ];

  return (
    <section className="relative w-full overflow-hidden pb-12 pt-6">
      <div className="max-w-[1440px] mx-auto px-[1.25rem] md:px-[3rem]">
        {/* Typographic Header Lead */}
        <div className="grid grid-cols-12 gap-6 mb-8 items-end">
          <div className="col-span-12 lg:col-span-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-mono text-[12px] uppercase tracking-widest text-[#765840] font-semibold">
                Series 04 — Autumn Exhibition
              </span>
              <span className="text-[#C7C6CA] font-mono">/</span>
              <span className="font-mono text-[12px] text-[#46464A]">Edition of 250</span>
            </div>
            <h1 className="text-[38px] md:text-[56px] leading-[44px] md:leading-[64px] font-semibold text-[#030304] tracking-tight">
              Engineered serenity.
              <br />
              <span className="text-[#765840] font-normal italic">Crafted in Copenhagen.</span>
            </h1>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:pb-1">
            <p className="text-[15px] md:text-[17px] leading-[24px] md:leading-[26px] text-[#46464A]">
              Tactile Scandinavian architecture distilled into sculpted living furniture. Timeless proportions, organic bouclé, and pure structural calm.
            </p>
          </div>
        </div>

        {/* Main Stage Bento */}
        <div className="grid grid-cols-12 gap-6 items-stretch">
          {/* Center/Left Gallery Visual with Hotspots */}
          <div className="col-span-12 lg:col-span-8 relative bg-white rounded-2xl p-6 lg:p-8 shadow-sm flex flex-col justify-between min-h-[540px] border border-[#E5E5E7]/60">
            {/* Stage Micro Header */}
            <div className="flex items-center justify-between z-10 w-full mb-4">
              <div className="flex items-center gap-2">
                <span className="bg-[#E9E7ED] px-3 py-1 rounded-full text-[11px] font-semibold text-[#1A1B1F] uppercase tracking-wider">
                  Specimen No. 12
                </span>
                <span className="bg-[#FDD5B6] text-[#785B42] px-3 py-1 rounded-full text-[11px] font-semibold">
                  In Stock Studio Launch
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button aria-label="AR View" className="p-2 rounded-full bg-[#EEEDF3] hover:bg-[#E3E2E7] transition-colors text-[#1A1B1F]">
                  <Sparkles size={16} />
                </button>
                <button aria-label="Fullscreen" className="p-2 rounded-full bg-[#EEEDF3] hover:bg-[#E3E2E7] transition-colors text-[#1A1B1F]">
                  <Maximize2 size={16} />
                </button>
              </div>
            </div>

            {/* Hero Image Container with Hotspots */}
            <div className="relative flex-1 w-full flex items-center justify-center my-4 group min-h-[320px]">
              <Image
                src="https://lh3.googleusercontent.com/aida/AEtjO1UQu9FoqtWhVglIuqj59GDK1HQehF97q1i-1cb7qP3IMquQeu4FByDVYju3ik8N3VmgB_u8dmjRVkFmFr58O-wetmK-Pne9lesj6ux-bmZWDV7mjEgOo8fDJK0ptZMOrZmT8hcg3AYNxcyPad1k1o85HY2uT22humyyRqwmIzLjmKgpu3QGAi9FWd5F3ORy7WszKwZ1E2K6rnmwuYEbeP1fj56lVBKa3Z6vHE0j0FMMRARt5kTQK_zxBEg"
                alt="Klint Recline Lounge and Ottoman"
                width={700}
                height={480}
                priority
                unoptimized
                className="max-h-[440px] w-auto object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />

              {/* Hotspot 1: Bouclé Fabric */}
              <div className="absolute top-[28%] left-[26%] z-20 group/hotspot">
                <button
                  aria-label="Inspect Italian Bouclé"
                  className="w-7 h-7 rounded-full bg-[#030304] text-white flex items-center justify-center shadow-lg transition-transform transform hover:scale-110"
                >
                  <Plus size={14} />
                </button>
                <div className="absolute left-9 top-0 hidden group-hover/hotspot:flex flex-col bg-white/95 backdrop-blur-md p-3.5 rounded-xl shadow-xl w-60 z-30 border border-[#E5E5E7]/60 pointer-events-none">
                  <span className="text-[11px] text-[#765840] uppercase font-semibold tracking-wider">Tactile Layer</span>
                  <span className="text-[14px] font-semibold text-[#030304]">Hand-tufted Italian Bouclé</span>
                  <p className="text-[12px] text-[#46464A] mt-1">100% natural unbleached virgin wool with stain repellence.</p>
                </div>
              </div>

              {/* Hotspot 2: Solid Wood Frame */}
              <div className="absolute top-[58%] left-[32%] z-20 group/hotspot">
                <button
                  aria-label="Inspect Oak Frame"
                  className="w-7 h-7 rounded-full bg-[#030304] text-white flex items-center justify-center shadow-lg transition-transform transform hover:scale-110"
                >
                  <Plus size={14} />
                </button>
                <div className="absolute left-9 top-0 hidden group-hover/hotspot:flex flex-col bg-white/95 backdrop-blur-md p-3.5 rounded-xl shadow-xl w-60 z-30 border border-[#E5E5E7]/60 pointer-events-none">
                  <span className="text-[11px] text-[#765840] uppercase font-semibold tracking-wider">Joinery & Frame</span>
                  <span className="text-[14px] font-semibold text-[#030304]">Solid Danish White Oak</span>
                  <p className="text-[12px] text-[#46464A] mt-1">7-layer slow-molded cold-bent laminate with plant oil finish.</p>
                </div>
              </div>
            </div>

            {/* Bottom Specs Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 bg-[#F4F3F8]/80 px-4 py-2.5 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-[#46464A]">
                  <Ruler size={16} />
                  <span className="font-mono text-[12px]">86H × 84W × 92D cm</span>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-[#46464A]">
                  <ShieldCheck size={16} />
                  <span className="font-mono text-[12px]">Architect Certified</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] text-[#765840] font-semibold">LiDAR 3D Ready</span>
                <span className="w-2 h-2 rounded-full bg-[#765840] animate-pulse"></span>
              </div>
            </div>
          </div>

          {/* Right Configuration Card */}
          <div className="col-span-12 lg:col-span-4 bg-white rounded-2xl p-6 lg:p-8 shadow-sm flex flex-col justify-between border border-[#E5E5E7]/60">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#46464A]">Living Seating</span>
                <div className="flex items-center gap-1 text-[#765840]">
                  <Star size={14} className="fill-[#765840]" />
                  <span className="font-mono text-[12px] text-[#1A1B1F] font-semibold">4.96</span>
                  <span className="font-mono text-[12px] text-[#46464A]">(48)</span>
                </div>
              </div>

              <h2 className="text-[24px] font-semibold text-[#030304] leading-tight mb-2">
                Klint Recline Lounge & Ottoman
              </h2>
              <p className="text-[14px] text-[#46464A] leading-relaxed mb-5">
                A sculptural retreat balancing weightless suspension with grounded organic timber architecture.
              </p>

              {/* Price */}
              <div className="bg-[#F4F3F8] p-4 rounded-xl mb-5 flex items-baseline justify-between">
                <div>
                  <span className="text-[24px] font-bold text-[#030304]">185,000</span>
                  <span className="font-mono text-[12px] text-[#46464A] ml-1.5">DZD</span>
                </div>
                <span className="font-mono text-[11px] text-[#765840] font-semibold">Custom Atelier Edition</span>
              </div>

              {/* Finishes */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-[#1A1B1F]">
                    Architectural Shell
                  </label>
                  <span className="font-mono text-[11px] text-[#765840]">{selectedFinish}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {finishes.map((f) => (
                    <button
                      key={f.name}
                      onClick={() => setSelectedFinish(f.fullName)}
                      className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-[12px] font-medium transition-all ${
                        selectedFinish === f.fullName
                          ? "bg-[#E9E7ED] text-[#030304] ring-2 ring-[#030304]"
                          : "bg-[#F4F3F8] text-[#46464A] hover:bg-[#E9E7ED]"
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full inline-block shrink-0 shadow-inner" style={{ backgroundColor: f.color }} />
                      <span className="truncate">{f.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Upholstery */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-[#1A1B1F]">
                    Bouclé Upholstery
                  </label>
                  <span className="font-mono text-[11px] text-[#46464A]">{selectedUpholstery}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {upholsteries.map((u) => (
                    <button
                      key={u.name}
                      onClick={() => setSelectedUpholstery(u.name)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                        selectedUpholstery === u.name
                          ? "bg-[#E9E7ED] text-[#030304] font-semibold ring-1 ring-[#030304]"
                          : "bg-[#F4F3F8] text-[#46464A] hover:bg-[#E9E7ED]"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full shadow-inner" style={{ backgroundColor: u.color }} />
                      <span>{u.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Guarantee Summary */}
              <div className="flex flex-col gap-2 py-3 bg-[#FAFAFC] rounded-xl px-3.5 mb-5 text-[#46464A] border border-[#E5E5E7]/40">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <Truck size={14} className="text-[#765840] shrink-0" />
                  <span>Livraison et installation gratuite Alger & Wilayas</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <Calendar size={14} className="text-[#765840] shrink-0" />
                  <span>Fabrication artisanale sur commande</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => { add("klint-recline", 1, 999); router.push("/cart"); }}
                className="w-full h-12 rounded-xl bg-[#030304] text-white text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-[#1D1D1F] transition-all shadow-md"
              >
                <ShoppingBag size={18} />
                Order Specimen Request
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

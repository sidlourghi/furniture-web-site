"use client";

import { useState } from "react";
import { ProductImage } from "@/components/product-image";

type GalleryImage = { src?: string; alt: string; label: string };

export function ProductGallery({ images, badge }: { images: GalleryImage[]; badge?: string }) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];

  return (
    <>
      <div className="relative w-full rounded-2xl bg-surface-container-low overflow-hidden shadow-sm group">
        <ProductImage
          src={main.src}
          alt={main.alt}
          className="w-full aspect-[4/3] md:aspect-[16/10] object-cover object-center transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.02]"
          imgId="mainGalleryImg"
          priority
        />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-on-surface/10 via-transparent to-transparent" />
        {badge && (
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface/90 backdrop-blur-md shadow-sm text-on-surface font-label-sm text-[11px] uppercase tracking-wider">{badge}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-3 md:gap-4">
        {images.map((img, i) => (
          <button
            key={img.src ?? i}
            type="button"
            onClick={() => setActive(i)}
            className={`thumb-btn relative aspect-square rounded-xl bg-surface-container-low overflow-hidden shadow-sm transition-opacity motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-on-surface focus-visible:ring-offset-2 ${
              i === active ? "ring-2 ring-on-surface opacity-100" : "opacity-60 hover:opacity-100"
            }`}
            aria-label={`View ${img.label}`}
            aria-pressed={i === active}
          >
            <ProductImage src={img.src} alt={img.alt} className="w-full h-full object-cover" />
            <span className="absolute bottom-1.5 left-2 font-specs-code text-[10px] text-on-surface bg-surface/90 px-1.5 py-0.5 rounded backdrop-blur">
              {img.label}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

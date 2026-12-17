"use client";

import { useState } from "react";

type Finish = { name: string; colorClass: string; ring?: boolean };
type Fabric = { name: string; colorClass: string; priceMod: number; note: string; ring?: boolean };

export function ProductOptions({ finishes, fabrics }: { finishes: Finish[]; fabrics: Fabric[] }) {
  const [timberIdx, setTimberIdx] = useState(() => Math.max(0, finishes.findIndex((f) => f.ring)));
  const [fabricIdx, setFabricIdx] = useState(() => Math.max(0, fabrics.findIndex((f) => f.ring)));

  return (
    <>
      {/* Timber Finish */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span id="timber-heading" className="font-label-md text-[11px] uppercase tracking-[0.08em] text-on-surface font-semibold">
            Timber Finish
          </span>
          <span className="font-specs-code text-[11px] text-outline">Oiled Matte Lamination</span>
        </div>
        <span id="timber-label" className="font-label-sm text-[13px] text-secondary font-medium">
          {finishes[timberIdx]?.name}
        </span>
        <div className="flex items-center gap-3" role="radiogroup" aria-labelledby="timber-heading">
          {finishes.map((f, i) => (
            <button
              key={f.name}
              type="button"
              onClick={() => setTimberIdx(i)}
              className={`timber-opt w-10 h-10 rounded-full p-0.5 bg-surface shadow-sm transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-on-surface ${
                i === timberIdx ? "ring-2 ring-on-surface ring-offset-2" : "hover:scale-105"
              }`}
              aria-checked={i === timberIdx}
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
          <span id="fabric-heading" className="font-label-md text-[11px] uppercase tracking-[0.08em] text-on-surface font-semibold">
            Upholstery Textile
          </span>
          <span className="font-specs-code text-[11px] text-outline">100,000 Martindale Rubs</span>
        </div>
        <span id="fabric-label" className="font-label-sm text-[13px] text-secondary font-medium">
          {fabrics[fabricIdx]?.name}
        </span>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="fabric-heading">
          {fabrics.map((f, i) => (
            <button
              key={f.name}
              type="button"
              onClick={() => setFabricIdx(i)}
              className={`fabric-opt p-3 rounded-xl text-left flex flex-col gap-1.5 transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-on-surface ${
                i === fabricIdx ? "ring-2 ring-on-surface bg-surface-container-low" : "bg-surface hover:bg-surface-container-low"
              }`}
              aria-checked={i === fabricIdx}
              role="radio"
              title={f.name}
            >
              <div className={`w-6 h-6 rounded-full ${f.colorClass} shadow-inner`} />
              <span className="font-label-sm text-[11px] font-semibold text-on-surface">{f.name}</span>
              <span className="font-specs-code text-[10px] text-outline">{f.note}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

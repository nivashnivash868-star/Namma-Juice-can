"use client";

import React, { useEffect, useRef } from "react";
import { Stage } from "@/components/Stage";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";

export function ChillSection() {
  const active = useBeerStore((s) => s.active);
  const beer = BEERS[active];

  const backdropRef = useRef<HTMLDivElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const tempRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const f = rig.frost;
      const fizz = rig.fizz;
      const range = rig.range;
      const clipPct = Math.max(0, (f - range) * 78);

      if (backdropRef.current) {
        backdropRef.current.style.clipPath = `circle(${clipPct.toFixed(1)}% at 50% 50%)`;
      }
      if (row1Ref.current) {
        row1Ref.current.style.transform = `translateX(${-fizz * 180}px)`;
      }
      if (row2Ref.current) {
        row2Ref.current.style.transform = `translateX(${fizz * 180 - 140}px)`;
      }
      if (tempRef.current) {
        const tempVal = Math.round(24 - f * (24 - beer.serveTemp));
        tempRef.current.textContent = `${tempVal}°C`;
      }
      if (copyRef.current) {
        const op = Math.max(0, Math.min(1, f * 1.4 - range * 1.6));
        copyRef.current.style.opacity = `${op}`;
      }
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, [beer.serveTemp]);

  return (
    <Stage
      id="chill"
      heightVh={230}
      back={
        <div className="relative h-full w-full bg-[#f2ece1] overflow-hidden">
          <div
            ref={backdropRef}
            className="absolute inset-0 flex flex-col justify-center gap-4 overflow-hidden"
            style={{
              clipPath: "circle(0% at 50% 50%)",
              background:
                "radial-gradient(circle at 50% 50%, #e0f2fe 0%, #bae6fd 52%, #7dd3fc 100%)",
            }}
          >
            {/* Two-row opposite marquee */}
            <div
              ref={row1Ref}
              className="font-display font-black uppercase whitespace-nowrap leading-none select-none"
              style={{
                fontSize: "clamp(3.8rem, 11vw, 9.5rem)",
                color: "var(--accent)",
              }}
            >
              CRACK ✦ POUR ✦ REPEAT ✦ CRACK ✦ POUR ✦ REPEAT ✦
            </div>
            <div
              ref={row2Ref}
              className="font-display font-black uppercase whitespace-nowrap leading-none select-none"
              style={{
                fontSize: "clamp(3.8rem, 11vw, 9.5rem)",
                color: "transparent",
                WebkitTextStroke: "2px #0c4a6e",
              }}
            >
              ICE COLD ✦ {beer.canWord} ✦ ICE COLD ✦ {beer.canWord} ✦
            </div>
          </div>
        </div>
      }
      front={
        <div className="relative h-full w-full flex flex-col justify-between px-5 md:px-12 pt-24 pb-10 text-[#0c4a6e]">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              (04) Served ice cold
            </span>
            <span
              ref={tempRef}
              className="font-display text-5xl md:text-8xl font-black tabular-nums leading-none"
            >
              24°C
            </span>
          </div>

          <div ref={copyRef} className="mt-auto max-w-md ml-auto text-right">
            <h2 className="font-display text-3xl md:text-5xl font-black leading-[0.95] m-0 mb-3 text-[#0c4a6e]">
              Cold-conditioned.
              <br />
              Never rushed.
            </h2>
            <p className="text-sm md:text-base text-[#0c4a6e]/80 m-0">
              Drop {beer.name} to {beer.serveTemp}°C before you crack the tab.
              Tighter CO₂, brighter aromatics, zero chill haze.
            </p>
          </div>
        </div>
      }
    />
  );
}

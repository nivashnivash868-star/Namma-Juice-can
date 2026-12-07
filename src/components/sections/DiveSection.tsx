"use client";

import React, { useEffect, useRef } from "react";
import { Stage } from "@/components/Stage";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";

export function DiveSection() {
  const active = useBeerStore((s) => s.active);
  const beer = BEERS[active];

  const copyRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const deep = rig.deep;
      const dive = rig.dive;
      if (copyRef.current) {
        const op = Math.max(0, Math.min(1, (deep - 0.15) * 1.8));
        copyRef.current.style.opacity = `${op}`;
        copyRef.current.style.transform = `translateY(${(1 - op) * 24}px)`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = `${Math.max(0, 1 - dive * 2.5)}`;
      }
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Stage
      id="dive"
      heightVh={300}
      back={
        <div className="relative h-full w-full flex flex-col items-center justify-center bg-[#f2ece1] px-4">
          <div className="text-center leading-[0.82] select-none">
            <div
              className="font-display stretch-type ink-mask font-black uppercase tracking-tighter"
              style={{
                fontSize: "clamp(6rem, 24vw, 22rem)",
                color: "var(--accent)",
              }}
            >
              DIVE
            </div>
            <div
              className="font-serif-italic text-[#16120e] -mt-2 md:-mt-6"
              style={{ fontSize: "clamp(3.2rem, 11vw, 9.5rem)" }}
            >
              in.
            </div>
          </div>
        </div>
      }
      front={
        <div className="relative h-full w-full flex flex-col justify-between px-5 md:px-12 pt-24 pb-10">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#16120e]/70">
            (01) Dive in
          </div>

          <div
            ref={copyRef}
            className="max-w-md text-[#f2ece1] my-auto opacity-0"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#f2ece1]/75 mb-3">
              cold-pressed · zero preservatives · fresh —
            </p>
            <h2 className="font-display text-4xl md:text-6xl font-black leading-[0.95] m-0 mb-4">
              Orchard to fridge
              <br />
              <span className="font-serif-italic font-normal">
                in days, not months
              </span>
            </h2>
            <p className="text-sm md:text-base text-[#f2ece1]/85 leading-relaxed m-0">
              {beer.name} goes straight from our Bengaluru cold-press room into
              chilled aluminium—no flash heat, no concentrates, every drop of
              real fruit intact.
            </p>
          </div>

          <div
            ref={hintRef}
            className="flex flex-col items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#16120e]/60"
          >
            <span>keep going, it&apos;s rising</span>
            <span className="w-px h-7 bg-[#16120e]/35 animate-pulse" />
          </div>
        </div>
      }
    />
  );
}

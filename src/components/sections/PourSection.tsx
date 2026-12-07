"use client";

import React, { useEffect, useRef, useState } from "react";
import { Stage } from "@/components/Stage";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";

const STEPS = [
  "Tilt the glass to 45°",
  "Pour hard down the side",
  "Straighten up for the head",
];

export function PourSection() {
  const active = useBeerStore((s) => s.active);
  const beer = BEERS[active];

  const [stepIdx, setStepIdx] = useState(0);
  const [fillPct, setFillPct] = useState(0);
  const pourWordRef = useRef<HTMLDivElement>(null);
  const fillBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastStep = -1;
    let lastPct = -1;
    const update = () => {
      const p = rig.pour;
      const pct = Math.round(p * 94);
      const st = p > 0.65 ? 2 : p > 0.25 ? 1 : 0;

      if (st !== lastStep) {
        lastStep = st;
        setStepIdx(st);
      }
      if (pct !== lastPct) {
        lastPct = pct;
        setFillPct(pct);
      }
      if (pourWordRef.current) {
        pourWordRef.current.style.setProperty(
          "--wdth",
          `${Math.round(75 + p * 75)}`
        );
      }
      if (fillBarRef.current) {
        fillBarRef.current.style.height = `${pct}%`;
      }
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Stage
      id="pour"
      heightVh={320}
      back={
        <div
          className="relative h-full w-full flex flex-col justify-between overflow-hidden"
          style={{
            background: `linear-gradient(180deg, #f2ece1 0%, color-mix(in srgb, ${beer.colors.accent} 16%, #f2ece1) 78%)`,
          }}
        >
          {/* Slanting window-light stripes */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-24deg, rgba(255,255,255,0.7) 0 44px, transparent 44px 120px)",
            }}
          />

          {/* Giant outlined POUR */}
          <div className="my-auto flex items-center justify-center select-none pointer-events-none">
            <div
              ref={pourWordRef}
              className="font-display font-black uppercase leading-none"
              style={{
                fontSize: "clamp(6.5rem, 25vw, 22rem)",
                color: "transparent",
                WebkitTextStroke: "2px rgba(22,18,14,0.2)",
              }}
            >
              POUR
            </div>
          </div>

          {/* Polished wood counter */}
          <div
            className="h-24 md:h-32 w-full border-t border-[#3b210e]/30"
            style={{
              background:
                "linear-gradient(180deg, #6e3f1d 0%, #44250f 55%, #2a1608 100%)",
            }}
          />
        </div>
      }
      front={
        <div className="relative h-full w-full flex flex-col justify-between px-5 md:px-12 pt-24 pb-10 text-[#16120e]">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#16120e]/65">
            (05) The perfect pour
          </div>

          <div className="my-auto flex items-center justify-between gap-6">
            {/* Left copy & 3 steps */}
            <div className="max-w-sm">
              <h2 className="font-display text-4xl md:text-6xl font-black leading-[0.94] m-0 mb-5">
                Pour it like
                <br />
                <span className="font-serif-italic font-normal">
                  you mean it
                </span>
              </h2>
              <div className="flex flex-col gap-2.5">
                {STEPS.map((s, idx) => (
                  <div
                    key={s}
                    className={`flex items-center gap-3 text-sm md:text-base transition-all duration-300 ${
                      stepIdx === idx
                        ? "opacity-100 font-semibold translate-x-1"
                        : "opacity-40"
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#f2ece1]"
                      style={{
                        backgroundColor:
                          stepIdx >= idx ? beer.colors.accent : "#16120e",
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right vertical fill meter */}
            <div className="hidden md:flex flex-col items-end gap-3">
              <div className="flex items-end gap-3">
                <div className="text-right font-mono text-xs space-y-1">
                  <div className="font-bold">FILL {fillPct}%</div>
                  <div className="text-[#16120e]/60">
                    HEAD {((fillPct / 94) * 1.4).toFixed(1)} cm
                  </div>
                </div>
                <div className="w-4 h-44 rounded-full bg-[#16120e]/10 overflow-hidden flex items-end p-0.5">
                  <div
                    ref={fillBarRef}
                    className="w-full rounded-full transition-colors"
                    style={{
                      height: "0%",
                      backgroundColor: beer.colors.liquid,
                    }}
                  />
                </div>
              </div>
              <p className="font-serif-italic text-sm text-[#16120e]/75 m-0">
                {beer.pourNote}
              </p>
            </div>
          </div>

          <div />
        </div>
      }
    />
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import { Stage } from "@/components/Stage";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";

function isDarkHex(hex: string) {
  const c = hex.replace("#", "");
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.55;
}

export function FlavourSection() {
  const active = useBeerStore((s) => s.active);
  const beer = BEERS[active];

  const [burstStep, setBurstStep] = useState(0);
  const [windSpeed, setWindSpeed] = useState("12.0");
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastStep = -1;
    const update = () => {
      const b = rig.burst;
      const step = b > 0.72 ? 3 : b > 0.45 ? 2 : b > 0.18 ? 1 : 0;
      if (step !== lastStep) {
        lastStep = step;
        setBurstStep(step);
      }
      const w = (1 + Math.min(2.6, Math.abs(rig.smoothVel) / 650)) * 18.4;
      setWindSpeed(w.toFixed(1));

      if (titleRef.current) {
        const drift = rig.orbit * -60;
        titleRef.current.style.transform = `translateX(${drift}px)`;
      }
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Stage
      id="flavour"
      heightVh={240}
      back={
        <div className="relative h-full w-full flex items-center justify-center bg-[#f2ece1] overflow-hidden">
          <div
            ref={titleRef}
            className="font-display stretch-type ink-mask font-black uppercase whitespace-nowrap select-none"
            style={{
              fontSize: "clamp(6rem, 23vw, 21rem)",
              color: "var(--accent)",
            }}
          >
            FLAVOUR
          </div>
        </div>
      }
      front={
        <div className="relative h-full w-full flex flex-col justify-between px-5 md:px-12 pt-24 pb-8 text-[#16120e]">
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#16120e]/65">
              (03) Flavour
            </span>
            <div className="hidden md:block text-right max-w-xs">
              <div className="text-xs uppercase tracking-[0.18em] text-[#16120e]/55 mb-1">
                Tastes like
              </div>
              <p className="font-serif-italic text-base text-[#16120e]/90 m-0">
                {beer.tastingNotes.map((n) => n.title).join(" · ")} — pour at{" "}
                {beer.serveTemp}°C →
              </p>
            </div>
          </div>

          {/* Three ink splats */}
          <div className="my-auto grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 items-center">
            {beer.tastingNotes.map((note, idx) => {
              const show = burstStep > idx;
              const darkText = !isDarkHex(note.splat);
              return (
                <div
                  key={note.title}
                  className={`relative p-6 md:p-7 transition-all duration-500 ${
                    show
                      ? "opacity-100 scale-100 translate-y-0"
                      : "opacity-0 scale-75 translate-y-6"
                  }`}
                  style={{
                    backgroundColor: note.splat,
                    color: darkText ? "#16120e" : "#f2ece1",
                    borderRadius:
                      idx === 0
                        ? "58% 42% 62% 38% / 44% 58% 42% 56%"
                        : idx === 1
                          ? "42% 58% 46% 54% / 56% 38% 62% 44%"
                          : "52% 48% 38% 62% / 48% 62% 38% 52%",
                    boxShadow: "0 18px 38px rgba(22,18,14,0.22)",
                  }}
                >
                  <div className="font-display text-xl md:text-2xl font-black uppercase tracking-tight mb-1">
                    {note.title}
                  </div>
                  <p className="text-xs md:text-sm opacity-90 m-0 leading-snug">
                    {note.text}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Bottom wind speed gauge */}
          <div className="hidden md:flex flex-col items-center">
            <div className="font-display text-4xl font-black tabular-nums leading-none">
              {windSpeed}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#16120e]/60 mt-1">
              {beer.windUnit} / SEC
            </div>
          </div>
        </div>
      }
    />
  );
}

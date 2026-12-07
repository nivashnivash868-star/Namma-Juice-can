"use client";

import React, { useEffect, useRef } from "react";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { cardBoxRects, scrollCache } from "@/lib/rig";
import { flyCanToCart } from "@/components/FlyToCart";

export function LineupSection() {
  const hoveredCard = useBeerStore((s) => s.hoveredCard);
  const openCard = useBeerStore((s) => s.openCard);
  const setHoveredCard = useBeerStore((s) => s.setHoveredCard);
  const tapCard = useBeerStore((s) => s.tapCard);
  const closeCard = useBeerStore((s) => s.closeCard);
  const setActive = useBeerStore((s) => s.setActive);

  const sectionRef = useRef<HTMLElement>(null);
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Measure each card's can box into cardBoxRects every frame while near viewport
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const vw = Math.max(1, scrollCache.viewportWidth);
      const vh = Math.max(1, scrollCache.viewportHeight);
      for (let i = 0; i < BEERS.length; i++) {
        const el = boxRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const inView = r.bottom > -vh * 0.5 && r.top < vh * 1.5;
        cardBoxRects[i].visible = inView;
        if (inView) {
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          cardBoxRects[i].x = cx / vw - 0.5;
          cardBoxRects[i].y = -(cy / vh - 0.5);
          cardBoxRects[i].s = Math.max(0.14, (r.height / vh) * 0.92);
        }
      }
      raf = requestAnimationFrame(measure);
    };
    raf = requestAnimationFrame(measure);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCard();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [closeCard]);

  return (
    <section
      id="shop"
      ref={sectionRef}
      data-stage="shop"
      className="relative z-[5] w-full bg-[#f2ece1] px-4 md:px-10 py-14 md:py-24"
    >
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-6 md:mb-10">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#16120e]/60 mb-1">
              (06) The range
            </div>
            <h2 className="font-display text-4xl md:text-7xl font-black uppercase tracking-tight leading-none m-0">
              THE{" "}
              <span className="font-serif-italic font-normal lowercase">
                line-up
              </span>
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#16120e]/70 m-0">
            Six cans. One juicery. Zero filler.
          </p>
        </div>

        {/* 6 cards: 2x3 on mobile, 6-col row on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4">
          {BEERS.map((beer, i) => {
            const isOpen = openCard === i;
            const isDimmed = openCard !== null && !isOpen;
            const isDark = beer.id === "nightjar";

            return (
              <div
                key={beer.id}
                onMouseEnter={() => setHoveredCard(i)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => {
                  setActive(i);
                  tapCard(i);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActive(i);
                    tapCard(i);
                  }
                }}
                className={`group relative rounded-2xl md:rounded-3xl p-3 md:p-4 cursor-pointer select-none transition-all duration-500 border-2 border-dashed ${
                  isDimmed ? "opacity-40 scale-95" : "opacity-100"
                } ${
                  hoveredCard === i ? "-translate-y-2 shadow-2xl" : "shadow-md"
                }`}
                style={{
                  aspectRatio: "2 / 3",
                  background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${beer.colors.can} 82%, #ffffff) 0%, ${beer.colors.can} 100%)`,
                  borderColor: isDark
                    ? "rgba(201,150,47,0.45)"
                    : "rgba(22,18,14,0.22)",
                  color: isDark ? "#f2ece1" : "#16120e",
                }}
              >
                {!isOpen ? (
                  <div className="h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider opacity-70">
                        <span>{beer.num}</span>
                        <span>{beer.abv}</span>
                      </div>
                      <h3 className="font-display text-lg md:text-2xl font-black uppercase tracking-tight leading-none m-0 mt-1">
                        {beer.name}
                      </h3>
                      <p className="text-[11px] font-serif-italic opacity-80 m-0">
                        {beer.style}
                      </p>
                    </div>

                    {/* Reserved box where 3D can lands + peeking character */}
                    <div
                      ref={(el) => {
                        boxRefs.current[i] = el;
                      }}
                      className="relative flex-1 w-full my-1"
                    >
                      <div
                        className={`absolute right-1 bottom-2 w-9 h-9 rounded-full border-2 border-[#16120e] flex items-center justify-center gap-0.5 shadow-md transition-all duration-500 pointer-events-none ${
                          hoveredCard === i
                            ? "translate-x-2 -translate-y-1 scale-110 opacity-100"
                            : "translate-x-0 opacity-85"
                        }`}
                        style={{
                          backgroundColor:
                            beer.ingredients[0].color ?? beer.colors.accent,
                        }}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-white flex items-center justify-center">
                          <span className="w-1 h-1 rounded-full bg-[#16120e]" />
                        </span>
                        <span className="w-2.5 h-2.5 rounded-full bg-white flex items-center justify-center">
                          <span className="w-1 h-1 rounded-full bg-[#16120e]" />
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-display font-black text-base md:text-lg">
                        ₹{beer.price}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add ${beer.name} to cart`}
                        onClick={(e) => {
                          e.stopPropagation();
                          flyCanToCart(beer.id, e.currentTarget);
                        }}
                        className="w-8 h-8 rounded-full bg-[#16120e] text-[#f2ece1] border-0 flex items-center justify-center text-base font-bold cursor-pointer transition-transform hover:scale-110 active:scale-95"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col justify-between bg-[#16120e]/92 text-[#f2ece1] -m-3 md:-m-4 p-3.5 md:p-4 rounded-2xl md:rounded-3xl">
                    <div>
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/60">
                        <span>{beer.release}</span>
                        <span>Tap to close</span>
                      </div>
                      <h3 className="font-display text-xl font-black uppercase m-0 mt-1">
                        {beer.name}
                      </h3>
                      <div className="flex gap-2 mt-2 text-[11px] font-mono text-white/80">
                        <span>{beer.abv}</span>
                        <span>·</span>
                        <span>{beer.ibu}</span>
                        <span>·</span>
                        <span>{beer.serveTemp}°C</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 my-2">
                      {beer.tastingNotes.map((n) => (
                        <span
                          key={n.title}
                          className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/12"
                        >
                          {n.title}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        flyCanToCart(beer.id, e.currentTarget);
                      }}
                      className="w-full py-2 rounded-full text-xs font-bold border-0 cursor-pointer text-[#f2ece1]"
                      style={{ backgroundColor: beer.colors.accent }}
                    >
                      Add · ₹{beer.price}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

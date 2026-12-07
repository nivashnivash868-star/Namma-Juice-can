"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig, scrollCache } from "@/lib/rig";
import { flyCanToCart } from "@/components/FlyToCart";

export function HeroSection() {
  const active = useBeerStore((s) => s.active);
  const entered = useBeerStore((s) => s.entered);
  const next = useBeerStore((s) => s.next);
  const setActive = useBeerStore((s) => s.setActive);

  const beer = BEERS[active];
  const [prevIdx, setPrevIdx] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const dropletsRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const wheelLock = useRef(0);

  // Spatter droplets deterministic positions
  const droplets = useMemo(() => {
    return Array.from({ length: 56 }, (_, i) => ({
      x: ((i * 79) % 100),
      y: 25 + ((i * 53) % 52),
      size: 4 + ((i * 19) % 12),
      delay: (i % 12) * 18,
    }));
  }, []);

  useEffect(() => {
    if (prevIdx !== active) {
      setIsSliding(true);
      const timer = window.setTimeout(() => {
        setPrevIdx(active);
        setIsSliding(false);
      }, 650);
      if (dropletsRef.current) {
        const dots = dropletsRef.current.children;
        for (let i = 0; i < dots.length; i++) {
          const el = dots[i] as HTMLElement;
          el.animate(
            [
              { transform: "scale(0)", opacity: 0 },
              { transform: "scale(1.35)", opacity: 0.9, offset: 0.6 },
              { transform: "scale(1)", opacity: 0.85 },
            ],
            {
              duration: 420,
              delay: (i % 10) * 20,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            }
          );
        }
      }
      return () => window.clearTimeout(timer);
    }
  }, [active, prevIdx]);

  // Keyboard & horizontal wheel switching while hero is visible
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!scrollCache.heroVisible) return;
      if (e.key === "ArrowRight") next(1);
      else if (e.key === "ArrowLeft") next(-1);
    };
    const onWheel = (e: WheelEvent) => {
      if (!scrollCache.heroVisible) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4 && Math.abs(e.deltaX) > 28) {
        const now = performance.now();
        if (now - wheelLock.current < 650) return;
        wheelLock.current = now;
        next(e.deltaX > 0 ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, [next]);

  // Scroll-away sink/fade driven by rig.story
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const s = Math.min(1, rig.story * 2.2);
      if (nameRef.current) {
        nameRef.current.style.transform = `translateY(${s * 80}px) scale(${1 + s * 0.14}) rotate(-7deg)`;
        nameRef.current.style.opacity = `${Math.max(0, 1 - s * 1.3)}`;
      }
      if (controlsRef.current) {
        controlsRef.current.style.transform = `translateY(${-s * 45}px)`;
        controlsRef.current.style.opacity = `${Math.max(0, 1 - s * 1.6)}`;
      }
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  const prevBeer = BEERS[prevIdx];

  return (
    <section
      id="beers"
      data-stage="beers"
      className="relative h-[100svh] w-full overflow-hidden select-none"
      onPointerDown={(e) => {
        dragStart.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!dragStart.current) return;
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;
        dragStart.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          next(dx < 0 ? 1 : -1);
        }
      }}
    >
      {/* Hidden SVG filter for dry-brush edge */}
      <svg className="hidden" aria-hidden="true">
        <defs>
          <filter id="dry-brush">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04"
              numOctaves="3"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Two cross-fading backdrop layers */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle at 50% 48%, #ffffff 0%, color-mix(in srgb, ${prevBeer.colors.accent} 18%, #f2ece1) 52%, color-mix(in srgb, ${prevBeer.colors.accent} 38%, #f2ece1) 100%)`,
        }}
      />
      <div
        key={beer.id}
        className="absolute inset-0 animate-[fadeIn_0.7s_ease_forwards]"
        style={{
          background: `radial-gradient(circle at 50% 48%, #ffffff 0%, color-mix(in srgb, ${beer.colors.accent} 18%, #f2ece1) 52%, color-mix(in srgb, ${beer.colors.accent} 38%, #f2ece1) 100%)`,
        }}
      />

      {/* Paint splash swipes + spatter droplets */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-[2]"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1200 500"
          className="w-[92vw] max-w-[1100px] -rotate-[7deg] opacity-90"
        >
          {beer.colors.splash.map((col, idx) => (
            <path
              key={idx}
              d={`M ${80 + idx * 45} ${330 - idx * 38} Q ${420 + idx * 30} ${
                235 - idx * 30
              } 1120 ${190 - idx * 24}`}
              fill="none"
              stroke={col}
              strokeWidth={38 - idx * 5}
              strokeLinecap="round"
              opacity={0.78 - idx * 0.1}
            />
          ))}
        </svg>

        <div
          ref={dropletsRef}
          className="absolute inset-0 overflow-hidden pointer-events-none"
        >
          {droplets.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: d.size,
                height: d.size,
                backgroundColor: beer.colors.splash[i % 4],
                opacity: 0.72,
              }}
            />
          ))}
        </div>
      </div>

      {/* Giant Sedgwick brush name behind can with whip-slide + motion blur */}
      <div
        ref={nameRef}
        className={`absolute inset-x-0 top-[26%] md:inset-0 flex items-center justify-center pointer-events-none z-[3] transition-opacity duration-700 ${
          entered ? "opacity-100" : "opacity-0"
        }`}
        style={{ transform: "rotate(-7deg)" }}
      >
        <h1
          key={beer.id}
          className="font-brush text-[#16120e] text-center leading-none tracking-tight m-0 px-4 transition-all duration-500"
          style={{
            fontSize: "clamp(4.4rem, 17vw, 15.5rem)",
            maxWidth: "90vw",
            filter: isSliding ? "blur(3px)" : "none",
            transform: isSliding ? "scaleX(1.18)" : "scaleX(1)",
          }}
        >
          {beer.name}
        </h1>
      </div>

      {/* Front UI Controls (above WebGL canvas z-20) */}
      <div
        ref={controlsRef}
        className={`relative z-20 h-full w-full flex flex-col justify-between px-4 md:px-10 pt-24 pb-6 md:pb-9 transition-opacity duration-700 ${
          entered ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Top / Mobile pager */}
        <div className="flex justify-center md:hidden">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/55 backdrop-blur-md">
            {BEERS.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Select ${b.name}`}
                onClick={() => setActive(i)}
                className="h-2 rounded-full border-0 cursor-pointer transition-all duration-300"
                style={{
                  width: i === active ? 22 : 8,
                  backgroundColor:
                    i === active ? beer.colors.accent : "rgba(22,18,14,0.25)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Middle: Left & Right arrows */}
        <div className="my-auto flex items-center justify-between w-full">
          <button
            type="button"
            aria-label="Previous beer"
            onClick={() => next(-1)}
            className="w-11 h-11 md:w-13 md:h-13 rounded-full bg-white/60 hover:bg-white/85 backdrop-blur-md border border-[#16120e]/10 flex items-center justify-center text-[#16120e] text-lg font-bold cursor-pointer transition-transform active:scale-95"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next beer"
            onClick={() => next(1)}
            className="w-11 h-11 md:w-13 md:h-13 rounded-full bg-white/60 hover:bg-white/85 backdrop-blur-md border border-[#16120e]/10 flex items-center justify-center text-[#16120e] text-lg font-bold cursor-pointer transition-transform active:scale-95"
          >
            →
          </button>
        </div>

        {/* Bottom row: Info, Desktop Pager, Price + Add */}
        <div className="flex items-end justify-between gap-4">
          {/* Bottom-left: Info */}
          <div className="max-w-[300px]">
            <div className="flex items-center gap-2.5 mb-1">
              <span
                className="px-2 py-0.5 rounded-md text-xs font-bold text-[#f2ece1]"
                style={{ backgroundColor: beer.colors.accent }}
              >
                {beer.num}
              </span>
              <span
                className="font-serif-italic text-base md:text-lg font-medium"
                style={{ color: beer.colors.accent }}
              >
                {beer.style}
              </span>
            </div>
            <p className="hidden md:block text-sm text-[#16120e]/80 m-0 mb-1">
              {beer.blurb}
            </p>
            <p className="text-xs font-semibold tracking-wide text-[#16120e]/65 m-0">
              {beer.abv} · {beer.ibu} · {beer.volume}
            </p>
          </div>

          {/* Bottom-center: Desktop pager */}
          <div className="hidden md:flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/60 backdrop-blur-md border border-[#16120e]/10">
              {BEERS.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  aria-label={`Select ${b.name}`}
                  onClick={() => setActive(i)}
                  className="h-2 rounded-full border-0 cursor-pointer transition-all duration-300"
                  style={{
                    width: i === active ? 26 : 8,
                    backgroundColor:
                      i === active ? beer.colors.accent : "rgba(22,18,14,0.22)",
                  }}
                />
              ))}
            </div>
            <span className="text-[11px] font-bold tracking-widest text-[#16120e]/60">
              {beer.num} / 0{BEERS.length}
            </span>
          </div>

          {/* Bottom-right: Price + Add to Cart */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-display text-xl md:text-2xl font-black text-[#16120e]">
              ₹{beer.price}
            </span>
            <button
              ref={addBtnRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                flyCanToCart(beer.id, addBtnRef.current);
              }}
              className="relative z-30 pointer-events-auto px-4 md:px-5 py-2.5 rounded-full text-xs md:text-sm font-bold tracking-wide text-[#f2ece1] border-0 cursor-pointer shadow-lg transition-transform hover:scale-105 active:scale-95"
              style={{ backgroundColor: beer.colors.accent }}
            >
              ADD TO CART +
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

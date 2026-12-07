"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { scrollToTop } from "@/lib/director";

export function FooterSection() {
  const showToast = useBeerStore((s) => s.showToast);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [isOpenNow, setIsOpenNow] = useState(true);
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);

  useEffect(() => {
    try {
      const hourStr = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        hour12: false,
      }).format(new Date());
      const h = parseInt(hourStr, 10);
      setIsOpenNow(h >= 12 && h < 23);
    } catch {
      setIsOpenNow(true);
    }
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail("");
    showToast("You're on the Namma Juice Can list!");
  };

  const letters = "NAMMA JUICE CAN".split("");

  return (
    <footer className="relative z-[5] w-full bg-[#16120e] text-[#f2ece1] overflow-hidden">
      {/* 3px rainbow stripe of six beer colours */}
      <div className="flex h-[3px] w-full">
        {BEERS.map((b) => (
          <div
            key={b.id}
            className="flex-1 h-full"
            style={{ backgroundColor: b.colors.accent }}
          />
        ))}
      </div>

      <div className="max-w-[1320px] mx-auto px-5 md:px-10 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Left: Can list */}
          <div className="md:col-span-6">
            <p className="font-serif-italic text-base text-[#f2ece1]/70 m-0 mb-1">
              fresh drops, first
            </p>
            <h3 className="font-display text-3xl md:text-5xl font-black uppercase tracking-tight m-0 mb-5">
              Get on the{" "}
              <span
                className="px-2 rounded-lg text-[#f2ece1]"
                style={{ backgroundColor: "var(--accent)" }}
              >
                can list
              </span>
            </h3>
            <form
              onSubmit={handleJoin}
              className="flex items-center max-w-md rounded-full bg-white/8 border border-white/15 p-1.5"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 bg-transparent border-0 outline-none px-4 text-sm text-[#f2ece1] placeholder:text-white/40"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border-0 cursor-pointer text-[#f2ece1]"
                style={{ backgroundColor: "var(--accent)" }}
              >
                {joined ? "JOINED ✓" : "JOIN →"}
              </button>
            </form>
          </div>

          {/* Right: Taproom + Hours + Back to top */}
          <div className="md:col-span-6 flex flex-wrap justify-between gap-6">
            <div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-white/50 mb-2">
                Taproom
              </div>
              <p className="text-sm text-white/85 m-0 leading-relaxed">
                42, 12th Main, Indiranagar
                <br />
                Bengaluru 560038
              </p>
              <a
                href="#beers"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTop();
                }}
                className="inline-block mt-2 text-xs font-semibold text-orange-400 no-underline"
              >
                Get directions ↗
              </a>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-white/50 mb-2">
                Hours (IST)
              </div>
              <p className="text-sm text-white/85 m-0">Tue–Sun · 12:00–23:30</p>
              <div className="inline-flex items-center gap-1.5 mt-2 text-xs font-medium">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOpenNow ? "bg-emerald-400" : "bg-rose-400"
                  }`}
                />
                <span>{isOpenNow ? "Open now" : "Closed now"}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="w-20 h-20 rounded-full border border-dashed border-white/30 bg-white/5 hover:bg-white/10 text-[#f2ece1] text-[10px] font-bold uppercase tracking-widest cursor-pointer flex items-center justify-center text-center leading-tight transition-transform hover:scale-105"
            >
              BACK TO
              <br />
              THE TOP ✦
            </button>
          </div>
        </div>

        {/* Giant interactive KILNHOUSE wordmark */}
        <div className="py-8 md:py-12 flex justify-between items-center select-none overflow-hidden">
          {letters.map((ch, idx) => {
            const dist =
              hoveredLetter === null ? 99 : Math.abs(hoveredLetter - idx);
            const active = dist <= 1;
            const beerCol = BEERS[idx % BEERS.length].colors.accent;
            return (
              <span
                key={idx}
                onMouseEnter={() => setHoveredLetter(idx)}
                onMouseLeave={() => setHoveredLetter(null)}
                className="font-display font-black uppercase leading-none transition-all duration-300 cursor-default"
                style={{
                  fontSize: "clamp(1.75rem, 7.6vw, 6.8rem)",
                  color: hoveredLetter === idx ? "#f2ece1" : beerCol,
                  transform: active
                    ? `translateY(${hoveredLetter === idx ? -10 : -4}px)`
                    : "translateY(0)",
                  fontVariationSettings: `"wdth" ${
                    hoveredLetter === idx ? 145 : active ? 120 : 100
                  }, "wght" 900`,
                }}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            );
          })}
        </div>

        {/* Legal & Credits */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs text-white/50">
          <div className="flex items-center gap-4">
            <span>© {new Date().getFullYear()} Namma Juice Can.</span>
            <button
              type="button"
              onClick={() => setCreditsOpen((o) => !o)}
              className="bg-transparent border-0 p-0 text-white/70 underline cursor-pointer text-xs"
            >
              {creditsOpen ? "Hide Credits" : "3D & Model Credits"}
            </button>
          </div>
          <span>Freshly canned in Bengaluru.</span>
        </div>

        {creditsOpen && (
          <div className="mt-4 p-4 rounded-xl bg-white/5 text-xs text-white/70 leading-relaxed">
            Built from the Kilnhouse Playbook. Procedural 500 ml aluminium can,
            pint glass, kraft carrier, and 3D ingredient meshes rendered in
            three.js via @react-three/fiber.
          </div>
        )}
      </div>
    </footer>
  );
}

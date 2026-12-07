"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Stage } from "@/components/Stage";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";

export function ReadSection() {
  const active = useBeerStore((s) => s.active);
  const beer = BEERS[active];
  const words = useMemo(() => beer.description.split(" "), [beer.description]);

  const [readIdx, setReadIdx] = useState(0);
  const fuseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const update = () => {
      const p = Math.max(0, Math.min(1, rig.read));
      const idx = Math.min(words.length, Math.floor(p * (words.length + 1)));
      if (idx !== last) {
        last = idx;
        setReadIdx(idx);
      }
      if (fuseRef.current) {
        fuseRef.current.style.width = `${(p * 100).toFixed(1)}%`;
      }
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, [words.length]);

  // Determine active mark note
  const readText = words.slice(0, readIdx).join(" ");
  const activeMarks = beer.marks.filter((m) => readText.includes(m.phrase));
  const latestNote = activeMarks[activeMarks.length - 1] ?? null;

  return (
    <Stage
      id="read"
      heightVh={320}
      dark
      back={
        <div
          className="relative h-full w-full bg-[#120e0b] overflow-hidden"
          style={{
            backgroundImage:
              "radial-gradient(circle at 72% 48%, rgba(255, 118, 40, 0.24) 0%, rgba(18, 14, 11, 0.96) 55%)",
          }}
        >
          {/* Horizontal spotlight beam */}
          <div
            className="absolute inset-x-0 top-[44%] h-[2px] opacity-45"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,140,66,0.9) 55%, transparent 100%)",
              boxShadow: "0 0 36px 8px rgba(255, 118, 40, 0.35)",
            }}
          />
        </div>
      }
      front={
        <div className="relative h-full w-full flex flex-col justify-between px-5 md:px-12 pt-24 pb-8 text-[#f2ece1]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#f2ece1]/60">
              (02) Read the can
            </span>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-orange-400">
              <span className="inline-block animate-spin [animation-duration:6s]">
                ↻
              </span>
              <span>turn it around</span>
            </div>
          </div>

          <div className="my-auto max-w-xl bg-gradient-to-t from-[#120e0b]/90 via-[#120e0b]/60 to-transparent md:bg-none p-3 md:p-0 rounded-2xl">
            {/* Fuse progress bar + odometer */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-1 rounded-full bg-white/15 overflow-hidden">
                <div
                  ref={fuseRef}
                  className="h-full bg-orange-500 rounded-full"
                  style={{ width: "0%" }}
                />
              </div>
              <span className="text-xs font-mono tabular-nums text-[#f2ece1]/70">
                {readIdx} / {words.length} words read
              </span>
            </div>

            {/* Word-by-word read display with ink-band, underline, and ring marks */}
            <p className="font-serif-italic text-2xl md:text-4xl leading-snug m-0 mb-5">
              {words.map((w, i) => {
                const isRead = i < readIdx;
                const isCurrent = i === readIdx - 1;
                const clean = w.toLowerCase().replace(/[^a-z]/g, "");
                const markIdx = beer.marks.findIndex((m) =>
                  m.phrase
                    .toLowerCase()
                    .split(" ")
                    .some((p) => p.replace(/[^a-z]/g, "") === clean && clean.length > 2)
                );
                const mark = markIdx >= 0 ? beer.marks[markIdx] : null;
                const isBand = isRead && mark?.style === "band";
                const isUnderline = isRead && mark?.style === "underline";
                const isRing = isRead && mark?.style === "ring";

                return (
                  <span
                    key={i}
                    className={`inline-block mr-[0.26em] transition-all duration-150 ${
                      isBand
                        ? "px-1.5 rounded bg-orange-600 text-[#120e0b] not-italic font-display font-black uppercase tracking-tight"
                        : isUnderline
                          ? "underline decoration-orange-400 decoration-2 underline-offset-4"
                          : isRing
                            ? "px-1.5 rounded-full border border-orange-400/85"
                            : ""
                    }`}
                    style={{
                      color: isBand
                        ? "#120e0b"
                        : isCurrent
                          ? "#ff7a2f"
                          : isRead
                            ? "#f2ece1"
                            : "rgba(242, 236, 225, 0.22)",
                      textShadow:
                        isCurrent && !isBand
                          ? "0 0 18px rgba(255,122,47,0.75)"
                          : "none",
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </p>

            {/* Brewer's note */}
            <div className="min-h-[64px] border-l-2 border-orange-500/70 pl-4 py-1">
              {latestNote ? (
                <>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-orange-400 font-semibold">
                    Brewer&apos;s note · {latestNote.phrase}
                  </div>
                  <p className="text-sm md:text-base text-[#f2ece1]/85 m-0 mt-1">
                    {latestNote.note}
                  </p>
                </>
              ) : (
                <p className="text-xs uppercase tracking-[0.18em] text-[#f2ece1]/40 m-0">
                  Scroll to scan the back panel…
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-6 text-xs text-[#f2ece1]/65">
            <span>PURE {beer.abv}</span>
            <span>{beer.ibu}</span>
            <span>SERVE {beer.serveTemp}°C</span>
          </div>
        </div>
      }
    />
  );
}

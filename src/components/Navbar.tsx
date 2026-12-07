"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useBeerStore } from "@/store/useBeerStore";
import { activeNavState } from "@/lib/rig";
import {
  scrollToSection,
  scrollToTop,
  startSmoothScroll,
  stopSmoothScroll,
} from "@/lib/director";
import { CanLogo } from "./CanLogo";

const LINKS = [
  { id: "beers", label: "Beers" },
  { id: "dive", label: "Dive in" },
  { id: "flavour", label: "Flavour" },
  { id: "shop", label: "Shop" },
];

export function Navbar() {
  const cart = useBeerStore((s) => s.cart);
  const logoDone = useBeerStore((s) => s.logoDone);
  const setCartOpen = useBeerStore((s) => s.setCartOpen);

  const totalCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const [activeId, setActiveId] = useState("beers");
  const [inDark, setInDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const pillRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const badgeRef = useRef<HTMLSpanElement>(null);
  const cartBtnRef = useRef<HTMLButtonElement>(null);
  const prevCount = useRef(0);

  // Poll activeNavState without layout thrashing
  useEffect(() => {
    let raf = 0;
    const check = () => {
      if (activeNavState.currentSectionId !== activeId) {
        setActiveId(activeNavState.currentSectionId);
      }
      if (activeNavState.inDark !== inDark) {
        setInDark(activeNavState.inDark);
      }
      raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, [activeId, inDark]);

  // Slide active-link pill
  useEffect(() => {
    const btn = linkRefs.current[activeId];
    const pill = pillRef.current;
    if (!btn || !pill) return;
    gsap.to(pill, {
      x: btn.offsetLeft,
      width: btn.offsetWidth,
      duration: 0.7,
      ease: "expo.out",
    });
  }, [activeId]);

  // Pop cart badge on count change
  useEffect(() => {
    if (totalCount !== prevCount.current) {
      prevCount.current = totalCount;
      if (badgeRef.current) {
        gsap.fromTo(
          badgeRef.current,
          { scale: 1.6 },
          { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }
        );
      }
      if (cartBtnRef.current) {
        gsap.fromTo(
          cartBtnRef.current,
          { scaleX: 1.08, scaleY: 0.92 },
          { scaleX: 1, scaleY: 1, duration: 0.35, ease: "power2.out" }
        );
      }
    }
  }, [totalCount]);

  // Lock smooth scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) stopSmoothScroll();
    else if (logoDone) startSmoothScroll();
  }, [menuOpen, logoDone]);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <header className="fixed top-[10px] inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
        <nav
          aria-label="Primary"
          className={`pointer-events-auto flex items-center justify-between w-full max-w-[980px] h-[60px] px-4 md:px-5 rounded-full backdrop-blur-xl transition-colors duration-500 border ${
            inDark
              ? "bg-[#16120e]/75 text-[#f2ece1] border-white/15"
              : "bg-[#f2ece1]/75 text-[#16120e] border-[#16120e]/12"
          }`}
          style={{
            backgroundImage: inDark
              ? undefined
              : "linear-gradient(90deg, rgba(242,236,225,0.82) 55%, color-mix(in srgb, var(--accent) 16%, #f2ece1) 100%)",
          }}
        >
          {/* Left: Logo + Wordmark */}
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer bg-transparent border-0 p-0 text-inherit"
          >
            <div className="h-9 w-7 flex items-center justify-center">
              <CanLogo size={26} showWordmark={false} />
            </div>
            <span
              className={`font-logo font-bold tracking-tight text-base md:text-lg transition-all duration-500 ${
                logoDone ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"
              }`}
            >
              NAMMA JUICE CAN
            </span>
          </button>

          {/* Center: Desktop links */}
          <div className="hidden md:flex relative items-center gap-1">
            <div
              ref={pillRef}
              className={`absolute left-0 top-1 bottom-1 rounded-full transition-colors ${
                inDark ? "bg-white/14" : "bg-[#16120e]/10"
              }`}
              style={{ width: 64 }}
            />
            {LINKS.map((l) => (
              <button
                key={l.id}
                ref={(el) => {
                  linkRefs.current[l.id] = el;
                }}
                type="button"
                onClick={() => handleNavClick(l.id)}
                className="relative z-10 px-4 py-1.5 text-sm font-medium rounded-full bg-transparent border-0 text-inherit cursor-pointer"
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Right: Cart + Mobile burger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              ref={cartBtnRef}
              id="nav-cart-target"
              type="button"
              onClick={() => setCartOpen(true)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold cursor-pointer border-0 transition-colors ${
                inDark
                  ? "bg-[#f2ece1] text-[#16120e]"
                  : "bg-[#16120e] text-[#f2ece1]"
              }`}
            >
              <span>Cart</span>
              <span
                ref={badgeRef}
                className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-bold text-[#f2ece1]"
                style={{ backgroundColor: "var(--accent)" }}
              >
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((o) => !o)}
              className={`md:hidden flex flex-col items-center justify-center w-9 h-9 rounded-full border-0 cursor-pointer ${
                inDark ? "bg-white/15 text-[#f2ece1]" : "bg-[#16120e]/10 text-[#16120e]"
              }`}
            >
              <span
                className={`block w-4 h-0.5 bg-current transition-transform duration-300 ${
                  menuOpen ? "translate-y-[3px] rotate-45" : "-translate-y-1"
                }`}
              />
              <span
                className={`block w-4 h-0.5 bg-current transition-transform duration-300 ${
                  menuOpen ? "-translate-y-[1px] -rotate-45" : "translate-y-1"
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile full-screen ink overlay */}
      <div
        className="fixed inset-0 z-40 bg-[#16120e] text-[#f2ece1] flex flex-col justify-center px-8 transition-all duration-500 md:hidden"
        style={{
          clipPath: menuOpen
            ? "inset(0% 0% 0% 0%)"
            : "inset(0% 0% 100% 0%)",
          pointerEvents: menuOpen ? "auto" : "none",
        }}
      >
        <div className="flex flex-col gap-6">
          {LINKS.map((l, idx) => (
            <button
              key={l.id}
              type="button"
              onClick={() => handleNavClick(l.id)}
              className="flex items-baseline gap-4 text-left bg-transparent border-0 text-[#f2ece1] cursor-pointer p-0"
              style={{
                transitionDelay: `${idx * 60}ms`,
              }}
            >
              <span className="font-serif-italic text-lg text-[#f2ece1]/50">
                0{idx + 1}
              </span>
              <span className="font-display text-5xl font-black uppercase tracking-tight">
                {l.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

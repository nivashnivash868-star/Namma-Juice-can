"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useBeerStore } from "@/store/useBeerStore";
import { startSmoothScroll } from "@/lib/director";
import { CanLogo } from "./CanLogo";

export function PreloaderGate() {
  const ready = useBeerStore((s) => s.ready);
  const entered = useBeerStore((s) => s.entered);
  const setEntered = useBeerStore((s) => s.setEntered);
  const setLogoDone = useBeerStore((s) => s.setLogoDone);

  const gateRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const mainCanRef = useRef<HTMLDivElement>(null);
  const twinCanRef = useRef<HTMLDivElement>(null);
  const clinkBurstRef = useRef<HTMLDivElement>(null);

  const [hidden, setHidden] = useState(false);
  const progressRef = useRef({ val: 0, finaleStarted: false });

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setEntered(true);
      setLogoDone(true);
      startSmoothScroll();
      setHidden(true);
      return;
    }

    const seen =
      typeof sessionStorage !== "undefined" &&
      sessionStorage.getItem("kh_seen") === "1";

    // Step counter to 86% over 2.2s (or 0.6s if seen)
    const tween = gsap.to(progressRef.current, {
      val: 86,
      duration: seen ? 0.65 : 2.1,
      ease: "power2.out",
      onUpdate: () => {
        const v = Math.round(progressRef.current.val);
        if (numRef.current) numRef.current.textContent = `${v}%`;
        if (statusRef.current) {
          statusRef.current.textContent =
            v < 45 ? "Chilling the cans" : "Cracking one open";
        }
      },
    });

    return () => {
      tween.kill();
    };
  }, [setEntered, setLogoDone]);

  useEffect(() => {
    if (!ready || progressRef.current.finaleStarted || entered) return;
    progressRef.current.finaleStarted = true;

    const seen =
      typeof sessionStorage !== "undefined" &&
      sessionStorage.getItem("kh_seen") === "1";

    const tl = gsap.timeline({
      onComplete: () => {
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.setItem("kh_seen", "1");
        }
        setLogoDone(true);
        setHidden(true);
      },
    });

    // Finish counter to 100%
    tl.to(progressRef.current, {
      val: 100,
      duration: seen ? 0.2 : 0.35,
      ease: "power2.out",
      onUpdate: () => {
        const v = Math.round(progressRef.current.val);
        if (numRef.current) numRef.current.textContent = `${v}%`;
      },
      onComplete: () => {
        if (statusRef.current) statusRef.current.textContent = "Cheers!";
      },
    });

    // Clink two cans
    if (mainCanRef.current && twinCanRef.current) {
      tl.to(
        mainCanRef.current,
        { x: 18, rotation: 10, duration: seen ? 0.18 : 0.28, ease: "back.in(2)" },
        "-=0.1"
      );
      tl.to(
        twinCanRef.current,
        { x: -18, rotation: -12, duration: seen ? 0.18 : 0.28, ease: "back.in(2)" },
        "<"
      );
      if (clinkBurstRef.current) {
        tl.fromTo(
          clinkBurstRef.current,
          { scale: 0.2, opacity: 1 },
          { scale: 1.8, opacity: 0, duration: 0.45, ease: "power3.out" }
        );
      }
      // Merge into single can
      tl.to(twinCanRef.current, {
        x: 0,
        opacity: 0,
        scale: 0.7,
        duration: 0.25,
      });
      tl.to(
        mainCanRef.current,
        { x: 0, rotation: 0, scale: 1.08, duration: 0.3, ease: "elastic.out(1, 0.5)" },
        "<"
      );
    }

    // Unlock hero & wipe gate upward
    tl.call(() => {
      setEntered(true);
      startSmoothScroll();
    });

    if (gateRef.current) {
      tl.to(gateRef.current, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: seen ? 0.55 : 0.95,
        ease: "expo.inOut",
      });
    }
  }, [ready, entered, setEntered, setLogoDone]);

  if (hidden) return null;

  return (
    <div
      ref={gateRef}
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f2ece1] text-[#16120e] select-none"
    >
      <div className="relative flex items-center justify-center mb-6">
        <div ref={mainCanRef} className="relative z-10 -translate-x-6">
          <CanLogo size={96} liquidLevel={0.78} color="#d23a22" />
        </div>
        <div ref={twinCanRef} className="relative z-0 translate-x-6 -ml-10">
          <CanLogo
            size={88}
            liquidLevel={0.74}
            color="#2457d6"
            showWordmark={false}
          />
        </div>
        <div
          ref={clinkBurstRef}
          className="pointer-events-none absolute -top-4 h-12 w-12 rounded-full border-4 border-[#e9a800] opacity-0"
        />
      </div>

      <span
        ref={numRef}
        className="font-logo text-5xl md:text-6xl font-bold tracking-tight tabular-nums"
      >
        0%
      </span>
      <p
        ref={statusRef}
        className="mt-2 text-xs uppercase tracking-[0.22em] text-[#16120e]/65 font-medium"
      >
        Chilling the cans
      </p>
    </div>
  );
}

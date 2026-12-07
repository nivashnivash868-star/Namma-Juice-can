"use client";

import React, { useEffect } from "react";
import { initScrollSystem } from "@/lib/director";
import { PreloaderGate } from "@/components/PreloaderGate";
import { Navbar } from "@/components/Navbar";
import { Toast } from "@/components/Toast";
import { CartDrawer } from "@/components/CartDrawer";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import { HeroSection } from "@/components/sections/HeroSection";
import { DiveSection } from "@/components/sections/DiveSection";
import { ReadSection } from "@/components/sections/ReadSection";
import { FlavourSection } from "@/components/sections/FlavourSection";
import { ChillSection } from "@/components/sections/ChillSection";
import { PourSection } from "@/components/sections/PourSection";
import { LineupSection } from "@/components/sections/LineupSection";
import { SixPackSection } from "@/components/sections/SixPackSection";
import { FooterSection } from "@/components/sections/FooterSection";

export default function HomePage() {
  useEffect(() => {
    const cleanup = initScrollSystem();
    return cleanup;
  }, []);

  return (
    <main className="relative w-full min-h-[100svh] bg-[#f2ece1]">
      {/* Stable 100svh probe for mobile URL-bar stability */}
      <div
        id="vh-probe"
        aria-hidden="true"
        className="fixed top-0 left-0 h-[100svh] w-0 pointer-events-none invisible"
      />

      <div className="film-grain" aria-hidden="true" />

      <PreloaderGate />
      <Navbar />
      <Toast />
      <CartDrawer />

      {/* Single fixed transparent WebGL canvas */}
      <SceneCanvas />

      {/* Scrollable DOM sections */}
      <HeroSection />
      <DiveSection />
      <ReadSection />
      <FlavourSection />
      <ChillSection />
      <PourSection />
      <LineupSection />
      <SixPackSection />
      <FooterSection />
    </main>
  );
}

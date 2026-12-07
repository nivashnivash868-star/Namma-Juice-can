"use client";

import React from "react";
import { useBeerStore } from "@/store/useBeerStore";

export function Toast() {
  const toast = useBeerStore((s) => s.toast);

  return (
    <div
      aria-live="polite"
      className={`fixed top-[80px] left-1/2 -translate-x-1/2 z-[60] pointer-events-none transition-all duration-300 ${
        toast
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-3"
      }`}
    >
      <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#16120e] text-[#f2ece1] text-xs md:text-sm font-medium shadow-xl border border-white/10 whitespace-nowrap">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: "var(--accent)" }}
        />
        <span>{toast}</span>
      </div>
    </div>
  );
}

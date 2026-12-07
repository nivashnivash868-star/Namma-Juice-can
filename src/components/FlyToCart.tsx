"use client";

import gsap from "gsap";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";

export function flyCanToCart(
  beerId: string,
  fromEl: HTMLElement | null,
  count = 1,
  quiet = false
) {
  const store = useBeerStore.getState();
  // Always update cart state immediately so clicks are never lost or delayed
  store.addToCart(beerId, count, quiet);

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const targetEl =
    typeof document !== "undefined"
      ? document.getElementById("nav-cart-target")
      : null;
  if (reduced || !fromEl || !targetEl) {
    return;
  }

  try {
    const beer = BEERS.find((b) => b.id === beerId) ?? BEERS[0];
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = targetEl.getBoundingClientRect();

    const sx = fromRect.left + fromRect.width / 2;
    const sy = fromRect.top + fromRect.height / 2;
    const ex = toRect.left + toRect.width / 2;
    const ey = toRect.top + toRect.height / 2;

    const token = document.createElement("div");
    token.style.cssText = `
      position: fixed;
      left: ${sx}px;
      top: ${sy}px;
      width: 34px;
      height: 62px;
      margin-left: -17px;
      margin-top: -31px;
      border-radius: 6px;
      background: linear-gradient(90deg, rgba(0,0,0,0.28) 0%, ${beer.colors.can} 28%, ${beer.colors.can} 72%, rgba(0,0,0,0.34) 100%);
      border-top: 4px solid #d9dde2;
      border-bottom: 4px solid #b8bec6;
      box-shadow: 0 10px 24px rgba(22,18,14,0.28);
      z-index: 95;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: ${beer.id === "nightjar" ? "#f2ece1" : "#16120e"};
      font-family: var(--font-big-shoulders), sans-serif;
      font-weight: 900;
      font-size: 9px;
      letter-spacing: 0.04em;
    `;
    token.textContent = beer.canWord;
    document.body.appendChild(token);

    const cx = (sx + ex) / 2;
    const cy = Math.min(sy, ey) - 110;
    const state = { t: 0 };

    gsap.to(state, {
      t: 1,
      duration: 0.75,
      ease: "power2.in",
      onUpdate: () => {
        const p = state.t;
        const inv = 1 - p;
        const x = inv * inv * sx + 2 * inv * p * cx + p * p * ex;
        const y = inv * inv * sy + 2 * inv * p * cy + p * p * ey;
        const scale = 1 - p * 0.68;
        const rot = p * 22;
        token.style.left = `${x}px`;
        token.style.top = `${y}px`;
        token.style.transform = `scale(${scale}) rotate(${rot}deg)`;
      },
      onComplete: () => {
        token.remove();
      },
    });
  } catch {
    // Cart was already updated above
  }
}

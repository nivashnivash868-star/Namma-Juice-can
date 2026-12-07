"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { rig, scrollCache, sectionTops, activeNavState } from "./rig";

gsap.registerPlugin(ScrollTrigger);

interface Pose {
  x: number;
  y: number;
  s: number;
  rx: number;
  ry: number;
  rz: number;
}

interface PoseSet {
  hero: Pose;
  dive: { from: Pose; to: Pose };
  read: { from: Pose; to: Pose };
  tasting: { from: Pose; to: Pose };
  chill: { from: Pose; to: Pose };
  pour: { from: Pose; to: Pose };
}

const DESKTOP_POSES: PoseSet = {
  hero: { x: 0, y: -0.02, s: 0.62, rx: 0.08, ry: 0.25, rz: -0.1 },
  dive: {
    from: { x: 0.04, y: -0.02, s: 0.64, rx: 0.1, ry: 0.35, rz: -0.14 },
    to: { x: 0.2, y: -0.05, s: 0.62, rx: 0.14, ry: 1.1, rz: -0.22 },
  },
  read: {
    from: { x: 0.22, y: -0.02, s: 0.92, rx: 0.02, ry: Math.PI - 0.14, rz: 0.03 },
    to: { x: 0.22, y: 0.08, s: 0.92, rx: 0.02, ry: Math.PI + 0.12, rz: -0.02 },
  },
  tasting: {
    from: { x: 0.02, y: 0.02, s: 0.56, rx: 0.12, ry: 0.2, rz: 0.14 },
    to: { x: 0.05, y: 0.0, s: 0.54, rx: 0.08, ry: 1.4, rz: -0.1 },
  },
  chill: {
    from: { x: 0.0, y: -0.02, s: 0.6, rx: 0.06, ry: -0.25, rz: -0.08 },
    to: { x: 0.0, y: -0.02, s: 0.62, rx: 0.08, ry: 0.35, rz: 0.06 },
  },
  pour: {
    from: { x: 0.16, y: 0.14, s: 0.54, rx: 0.04, ry: -0.15, rz: -0.2 },
    to: { x: 0.14, y: 0.14, s: 0.54, rx: 0.04, ry: -0.15, rz: -1.62 },
  },
};

const MOBILE_POSES: PoseSet = {
  hero: { x: 0, y: -0.08, s: 0.44, rx: 0.08, ry: 0.22, rz: -0.08 },
  dive: {
    from: { x: 0, y: -0.08, s: 0.44, rx: 0.08, ry: 0.25, rz: -0.1 },
    to: { x: 0.12, y: -0.08, s: 0.42, rx: 0.12, ry: 0.9, rz: -0.16 },
  },
  read: {
    from: { x: 0.14, y: 0.16, s: 0.62, rx: 0.02, ry: Math.PI - 0.1, rz: 0.02 },
    to: { x: 0.14, y: 0.22, s: 0.62, rx: 0.02, ry: Math.PI + 0.1, rz: -0.02 },
  },
  tasting: {
    from: { x: 0, y: 0.05, s: 0.42, rx: 0.1, ry: 0.2, rz: 0.12 },
    to: { x: 0, y: 0.04, s: 0.42, rx: 0.08, ry: 1.2, rz: -0.08 },
  },
  chill: {
    from: { x: 0, y: 0.0, s: 0.46, rx: 0.06, ry: -0.2, rz: -0.06 },
    to: { x: 0, y: 0.0, s: 0.48, rx: 0.08, ry: 0.3, rz: 0.05 },
  },
  pour: {
    from: { x: 0.14, y: 0.18, s: 0.4, rx: 0.04, ry: -0.12, rz: -0.2 },
    to: { x: 0.14, y: 0.18, s: 0.4, rx: 0.04, ry: -0.12, rz: -1.58 },
  },
};

const MOBILE_SHORT_POSES: PoseSet = {
  ...MOBILE_POSES,
  hero: { x: 0, y: -0.07, s: 0.39, rx: 0.08, ry: 0.22, rz: -0.08 },
  read: {
    from: { x: 0.14, y: 0.18, s: 0.54, rx: 0.02, ry: Math.PI - 0.1, rz: 0.02 },
    to: { x: 0.14, y: 0.23, s: 0.54, rx: 0.02, ry: Math.PI + 0.1, rz: -0.02 },
  },
  pour: {
    from: { x: 0.14, y: 0.19, s: 0.36, rx: 0.04, ry: -0.12, rz: -0.2 },
    to: { x: 0.14, y: 0.19, s: 0.36, rx: 0.04, ry: -0.12, rz: -1.58 },
  },
};

export function getActivePoseSet(): PoseSet {
  const { viewportWidth: w, viewportHeight: h } = scrollCache;
  if (w < 768) {
    return h / Math.max(1, w) < 1.95 ? MOBILE_SHORT_POSES : MOBILE_POSES;
  }
  return DESKTOP_POSES;
}

let lenisInstance: Lenis | null = null;
let masterTl: gsap.core.Timeline | null = null;
let masterST: ScrollTrigger | null = null;
let lastScrollY = 0;
let lastScrollTime = 0;
let resizeTimer: number | null = null;
let prevW = 0;
let prevH = 0;
let stretchTargets: HTMLElement[] = [];

export function getLenis() {
  return lenisInstance;
}

export function stopSmoothScroll() {
  lenisInstance?.stop();
}

export function startSmoothScroll() {
  lenisInstance?.start();
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { duration: 1.2 });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

export function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { duration: 1.4 });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function measureSectionTops() {
  sectionTops.length = 0;
  const ids = ["beers", "dive", "read", "flavour", "chill", "pour", "shop"];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      sectionTops.push({ id, top: rect.top + scrollCache.scrollY });
    }
  }
}

export function buildDirector() {
  if (typeof window === "undefined") return;

  if (masterST) {
    masterST.kill();
    masterST = null;
  }
  if (masterTl) {
    masterTl.kill();
    masterTl = null;
  }

  const probe = document.getElementById("vh-probe");
  const vh = probe ? probe.clientHeight : window.innerHeight;
  const vw = window.innerWidth;
  scrollCache.viewportWidth = vw;
  scrollCache.viewportHeight = vh;
  scrollCache.isTouch =
    window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  scrollCache.isShortMobile = vw < 768 && vh / Math.max(1, vw) < 1.95;

  const P = getActivePoseSet();

  const diveEl = document.getElementById("dive");
  const readEl = document.getElementById("read");
  const flavourEl = document.getElementById("flavour");
  const chillEl = document.getElementById("chill");
  const pourEl = document.getElementById("pour");
  const rangeEl = document.getElementById("shop");

  const docOffset = (el: HTMLElement | null, fallbackVh: number) =>
    el ? el.getBoundingClientRect().top + window.scrollY : fallbackVh * vh;

  const pinLen = (el: HTMLElement | null, fallbackVh: number) =>
    Math.max(100, (el ? el.offsetHeight : fallbackVh * vh) - vh);

  const K = docOffset(diveEl, 1);
  const Rd = docOffset(readEl, 4);
  const T = docOffset(flavourEl, 7.2);
  const C = docOffset(chillEl, 9.6);
  const Po = docOffset(pourEl, 11.9);
  const R = docOffset(rangeEl, 15.1);

  const pinDive = pinLen(diveEl, 3.0);
  const pinRead = pinLen(readEl, 3.2);
  const pinFlavour = pinLen(flavourEl, 2.4);
  const pinChill = pinLen(chillEl, 2.3);
  const pinPour = pinLen(pourEl, 3.2);

  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );
  scrollCache.maxScroll = maxScroll;

  measureSectionTops();

  const tl = gsap.timeline({ paused: true });

  // Reset at 0
  tl.set(
    rig,
    {
      x: P.dive.from.x,
      y: P.dive.from.y,
      s: P.dive.from.s,
      rx: P.dive.from.rx,
      ry: P.dive.from.ry,
      rz: P.dive.from.rz,
      story: 0,
      range: 0,
      bubbles: 0,
      dive: 0,
      deep: 0,
      spot: 0,
      read: 0,
      burst: 0,
      pop: 0,
      orbit: 0,
      frost: 0,
      fizz: 0,
      glass: 0,
      lock: 0,
      pour: 0,
    },
    0
  );

  // Hero -> Solo flight
  tl.to(rig, { story: 1, duration: Math.max(1, K), ease: "none" }, 0);

  // 01: Dive in
  tl.to(
    rig,
    {
      dive: 1,
      duration: 0.3 * vh + 0.4 * pinDive,
      ease: "none",
    },
    Math.max(0, K - 0.3 * vh)
  );
  tl.to(
    rig,
    {
      x: P.dive.to.x,
      y: P.dive.to.y,
      s: P.dive.to.s,
      rx: P.dive.to.rx,
      ry: P.dive.to.ry,
      rz: P.dive.to.rz,
      duration: 0.85 * pinDive,
      ease: "power2.inOut",
    },
    K + 0.12 * pinDive
  );
  tl.to(
    rig,
    {
      deep: 1,
      duration: 0.38 * pinDive + 0.1 * vh,
      ease: "power2.in",
    },
    K + 0.62 * pinDive
  );

  // 02: Read the can
  tl.to(
    rig,
    {
      x: P.read.from.x,
      y: P.read.from.y,
      s: P.read.from.s,
      rx: P.read.from.rx,
      ry: P.read.from.ry,
      rz: P.read.from.rz,
      duration: vh,
      ease: "power2.inOut",
    },
    Math.max(0, Rd - vh)
  );
  tl.to(
    rig,
    { spot: 1, duration: 0.9 * vh, ease: "power2.out" },
    Math.max(0, Rd - vh)
  );
  tl.to(
    rig,
    { read: 1, duration: 0.9 * pinRead, ease: "none" },
    Rd
  );
  tl.to(
    rig,
    {
      x: P.read.to.x,
      y: P.read.to.y,
      s: P.read.to.s,
      rx: P.read.to.rx,
      ry: P.read.to.ry,
      rz: P.read.to.rz,
      duration: pinRead,
      ease: "none",
    },
    Rd
  );
  tl.to(
    rig,
    { spot: 0, duration: 0.85 * vh, ease: "power2.in" },
    Math.max(0, T - vh)
  );

  // 03: Flavour
  tl.to(
    rig,
    {
      x: P.tasting.from.x,
      y: P.tasting.from.y,
      s: P.tasting.from.s,
      rx: P.tasting.from.rx,
      ry: P.tasting.from.ry,
      rz: P.tasting.from.rz,
      duration: vh,
      ease: "power2.inOut",
    },
    Math.max(0, T - vh)
  );
  tl.to(
    rig,
    { burst: 1, pop: 1, duration: 0.8 * vh, ease: "power2.out" },
    Math.max(0, T - 0.55 * vh)
  );
  tl.to(
    rig,
    {
      x: P.tasting.to.x,
      y: P.tasting.to.y,
      s: P.tasting.to.s,
      rx: P.tasting.to.rx,
      ry: P.tasting.to.ry,
      rz: P.tasting.to.rz,
      orbit: 1,
      duration: pinFlavour,
      ease: "none",
    },
    T
  );
  tl.to(
    rig,
    { burst: 0, pop: 0, duration: 0.6 * vh, ease: "power2.in" },
    Math.max(0, C - vh)
  );

  // 04: Served ice cold
  tl.to(
    rig,
    {
      x: P.chill.from.x,
      y: P.chill.from.y,
      s: P.chill.from.s,
      rx: P.chill.from.rx,
      ry: P.chill.from.ry,
      rz: P.chill.from.rz,
      duration: 0.9 * vh,
      ease: "power2.inOut",
    },
    Math.max(0, C - vh)
  );
  tl.to(
    rig,
    { frost: 1, duration: 0.9 * vh, ease: "power2.out" },
    Math.max(0, C - 0.5 * vh)
  );
  tl.to(
    rig,
    { fizz: 1, duration: 0.55 * pinChill, ease: "none" },
    C
  );
  tl.to(
    rig,
    {
      x: P.chill.to.x,
      y: P.chill.to.y,
      s: P.chill.to.s,
      rx: P.chill.to.rx,
      ry: P.chill.to.ry,
      rz: P.chill.to.rz,
      bubbles: 1,
      duration: pinChill,
      ease: "none",
    },
    C
  );

  // 05: The perfect pour
  tl.to(
    rig,
    {
      x: P.pour.from.x,
      y: P.pour.from.y,
      s: P.pour.from.s,
      rx: P.pour.from.rx,
      ry: P.pour.from.ry,
      rz: P.pour.from.rz,
      duration: vh,
      ease: "power2.inOut",
    },
    Math.max(0, Po - vh)
  );
  tl.to(
    rig,
    { glass: 1, duration: 0.8 * vh, ease: "power2.out" },
    Po
  );
  tl.to(
    rig,
    { lock: 1, duration: 0.9 * vh, ease: "power2.inOut" },
    Po
  );
  tl.to(
    rig,
    {
      pour: 1,
      rz: P.pour.to.rz,
      duration: 0.92 * pinPour,
      ease: "none",
    },
    Po
  );

  // 06: The line-up (range cards)
  tl.to(
    rig,
    {
      range: 1,
      lock: 0,
      glass: 0,
      frost: 0,
      bubbles: 0,
      pour: 0,
      duration: vh,
      ease: "power2.inOut",
    },
    Math.max(0, R - vh)
  );

  // Pad timeline to maxScroll
  tl.to({}, { duration: 0.01 }, maxScroll);

  masterTl = tl;
  masterST = ScrollTrigger.create({
    start: 0,
    end: maxScroll,
    scrub: true,
    animation: tl,
    onUpdate: () => {
      // Update active nav link + dark state without reading layout
      const threshold = scrollCache.scrollY + scrollCache.viewportHeight * 0.45;
      let current = "beers";
      for (const s of sectionTops) {
        if (s.top <= threshold) {
          current = s.id;
        }
      }
      activeNavState.currentSectionId = current;
      activeNavState.inDark =
        current === "read" || current === "flavour" || rig.spot > 0.3;
      scrollCache.heroVisible = scrollCache.scrollY < scrollCache.viewportHeight * 1.1;
    },
  });

  ScrollTrigger.refresh();
}

export function initScrollSystem() {
  if (typeof window === "undefined") return () => {};

  const isTouch =
    window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  scrollCache.isTouch = isTouch;
  scrollCache.viewportWidth = window.innerWidth;
  scrollCache.viewportHeight = window.innerHeight;
  prevW = window.innerWidth;
  prevH = window.innerHeight;

  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    syncTouch: false,
  });
  lenisInstance = lenis;
  lenis.stop(); // Locked until preloader gate opens

  lenis.on("scroll", ({ scroll }: { scroll: number }) => {
    scrollCache.scrollY = scroll;
    ScrollTrigger.update();
  });

  gsap.ticker.lagSmoothing(0);

  const tickerCb = (time: number) => {
    lenis.raf(time * 1000);

    const now = performance.now();
    const dt = Math.max(0.001, (now - lastScrollTime) / 1000);
    if (lastScrollTime > 0) {
      const instantVel = (scrollCache.scrollY - lastScrollY) / dt;
      rig.vel = instantVel;
      rig.smoothVel += (instantVel - rig.smoothVel) * (1 - Math.exp(-10 * dt));

      const skew = Math.max(-2.5, Math.min(2.5, rig.smoothVel * 0.0012));
      const stretch = Math.min(46, Math.abs(skew) * 18);

      for (const el of stretchTargets) {
        el.style.setProperty("--scroll-skew", `${skew.toFixed(2)}deg`);
        el.style.setProperty("--scroll-stretch", `${stretch.toFixed(1)}`);
      }
    }
    lastScrollY = scrollCache.scrollY;
    lastScrollTime = now;
  };

  // Add as very first ticker callback
  gsap.ticker.add(tickerCb, false, true);

  // Pointer tracking
  const onPointerMove = (e: PointerEvent) => {
    const w = Math.max(1, scrollCache.viewportWidth);
    const h = Math.max(1, scrollCache.viewportHeight);
    rig.px = (e.clientX / w) * 2 - 1;
    rig.py = -((e.clientY / h) * 2 - 1);
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  // IntersectionObserver for .stretch-type elements (25% margin)
  const visibleSet = new Set<HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) visibleSet.add(el);
        else visibleSet.delete(el);
      }
      stretchTargets = Array.from(visibleSet);
    },
    { rootMargin: "25% 0px 25% 0px" }
  );

  const observeAllStretch = () => {
    document
      .querySelectorAll<HTMLElement>(".stretch-type")
      .forEach((el) => io.observe(el));
  };
  observeAllStretch();

  // Build after fonts load
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      buildDirector();
      observeAllStretch();
    });
  } else {
    buildDirector();
  }

  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Ignore pure height changes on touch devices (URL bar resize)
    if (scrollCache.isTouch && w === prevW && h !== prevH) {
      return;
    }
    prevW = w;
    prevH = h;
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      buildDirector();
      observeAllStretch();
    }, 180);
  };
  window.addEventListener("resize", onResize, { passive: true });

  return () => {
    gsap.ticker.remove(tickerCb);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("resize", onResize);
    io.disconnect();
    if (resizeTimer) window.clearTimeout(resizeTimer);
    masterST?.kill();
    masterTl?.kill();
    lenis.destroy();
    lenisInstance = null;
  };
}

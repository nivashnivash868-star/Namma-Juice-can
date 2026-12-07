export interface CanRig {
  // Viewport-fraction coordinates (-0.5..0.5 around center) and scale
  x: number;
  y: number;
  s: number;
  rx: number;
  ry: number;
  rz: number;

  // Section progress values (0..1)
  intro: number;
  story: number;
  range: number;
  bubbles: number;
  dive: number;
  deep: number;
  spot: number;
  read: number;
  burst: number;
  pop: number;
  orbit: number;
  frost: number;
  fizz: number;
  glass: number;
  lock: number;
  pour: number;

  // Pour / read helpers
  glassX: number;
  glassY: number;
  glassH: number;
  readLineH: number;

  // Live motion
  vel: number;
  smoothVel: number;
  px: number;
  py: number;
}

export const rig: CanRig = {
  x: 0,
  y: -0.02,
  s: 1,
  rx: 0.08,
  ry: 0.25,
  rz: -0.1,

  intro: 0,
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

  glassX: 0.02,
  glassY: -0.16,
  glassH: 0.52,
  readLineH: 0,

  vel: 0,
  smoothVel: 0,
  px: 0,
  py: 0,
};

export const scrollCache = {
  scrollY: 0,
  viewportWidth: 1440,
  viewportHeight: 900,
  maxScroll: 1000,
  isTouch: false,
  isShortMobile: false,
  heroVisible: true,
  inDarkSection: false,
};

export interface CardBoxRect {
  x: number; // viewport fraction (-0.5..0.5)
  y: number; // viewport fraction (-0.5..0.5, +up)
  s: number; // relative scale
  visible: boolean;
}

export const cardBoxRects: CardBoxRect[] = Array.from({ length: 6 }, () => ({
  x: 0,
  y: 0,
  s: 0.45,
  visible: false,
}));

export const sectionTops: { id: string; top: number }[] = [];
export const activeNavState = {
  currentSectionId: "beers",
  inDark: false,
};

export interface LabelLineMetrics {
  headerY: number;
  descStartY: number;
  descEndY: number;
  specY: number;
}

export const labelLineMetrics: LabelLineMetrics = {
  headerY: 0.26,
  descStartY: 0.34,
  descEndY: 0.62,
  specY: 0.72,
};

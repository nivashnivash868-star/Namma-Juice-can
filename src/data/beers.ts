export type IngredientKind =
  | "hop"
  | "grapefruit"
  | "lime"
  | "lemon"
  | "mango"
  | "grain"
  | "bean"
  | "nib"
  | "oat"
  | "salt"
  | "berry"
  | "kokum"
  | "leaf";

export type MotifKind =
  | "flames"
  | "waves"
  | "stars"
  | "rays"
  | "halftone"
  | "rings";

export interface BeerMark {
  phrase: string;
  note: string;
  style: "band" | "underline" | "ring";
}

export interface TastingNote {
  title: string;
  text: string;
  splat: string;
}

export interface BeerIngredient {
  kind: IngredientKind;
  label: string;
  color?: string;
}

export interface Beer {
  id: string;
  num: string;
  name: string;
  canWord: string;
  style: string;
  release: string;
  abv: string;
  ibu: string;
  volume: string;
  price: number;
  serveTemp: number;
  blurb: string;
  pourNote: string;
  windUnit: string;
  features: [string, string, string];
  description: string;
  marks: [BeerMark, BeerMark, BeerMark];
  tastingNotes: [TastingNote, TastingNote, TastingNote];
  colors: {
    can: string;
    labelInk: string;
    accent: string;
    deep: string;
    lid: string;
    liquid: string;
    foam: string;
    splash: [string, string, string, string];
  };
  motif: MotifKind;
  ingredients: [BeerIngredient, BeerIngredient, BeerIngredient];
  breathKind: "fire" | "frost" | "steam" | "sun" | "juice" | "sour";
}

export const BEERS: Beer[] = [
  {
    id: "orange",
    num: "01",
    name: "Orange",
    canWord: "ORANGE",
    style: "Cold-Pressed Citrus",
    release: "Batch #14",
    abv: "100%",
    ibu: "0g Sugar",
    volume: "500 ml",
    price: 120,
    serveTemp: 4,
    blurb: "Sun-ripened Nagpur oranges, bright zest, zero added sugar.",
    pourNote: "orange pours bright sunshine",
    windUnit: "ORANGES",
    features: ["Cold-pressed daily", "Nagpur Valencia oranges", "Vitamin C boost"],
    description:
      "Our brightest can. Sweet Nagpur oranges pressed cold at dawn, a flash of fresh citrus zest, and a clean finish that wakes you right up.",
    marks: [
      {
        phrase: "Nagpur oranges",
        note: "Tree-ripened Valencia oranges pressed within 24 hours of harvest.",
        style: "band",
      },
      {
        phrase: "flash of fresh citrus zest",
        note: "Micro-planed peel oil folded in for unmistakable aroma.",
        style: "underline",
      },
      {
        phrase: "wakes you right up",
        note: "Zero concentrate, zero added sugar, pure cold-pressed juice.",
        style: "ring",
      },
    ],
    tastingNotes: [
      {
        title: "Sweet Pulp",
        text: "Juicy orchard sweetness with a natural velvety body.",
        splat: "#f97316",
      },
      {
        title: "Citrus Zest",
        text: "Bright aromatic peel oil that lifts right out of the can.",
        splat: "#fb923c",
      },
      {
        title: "Crisp Tang",
        text: "Refreshing, sunny, and gone before you know it.",
        splat: "#facc15",
      },
    ],
    colors: {
      can: "#ea580c",
      labelInk: "#16120e",
      accent: "#ea580c",
      deep: "#431407",
      lid: "#d9dde2",
      liquid: "#f97316",
      foam: "#fff7ed",
      splash: ["#ea580c", "#f97316", "#facc15", "#9a3412"],
    },
    motif: "flames",
    ingredients: [
      { kind: "grapefruit", label: "Orange", color: "#f97316" },
      { kind: "lemon", label: "Zest", color: "#fbbf24" },
      { kind: "leaf", label: "Leaf", color: "#4e7d2e" },
    ],
    breathKind: "sun",
  },
  {
    id: "blueberry",
    num: "02",
    name: "Blueberry",
    canWord: "BLUEBERRY",
    style: "Wild Berry Crush",
    release: "Batch #09",
    abv: "100%",
    ibu: "Antioxidant",
    volume: "500 ml",
    price: 150,
    serveTemp: 3,
    blurb: "Crushed wild blueberries, hint of lime, frosty finish.",
    pourNote: "blueberry pours deep indigo",
    windUnit: "BERRIES",
    features: ["Whole crushed berries", "Cold-filtered clarity", "Hint of lime"],
    description:
      "Built for humid afternoons. Crushed wild blueberries, a squeeze of green lime, and a chill so crisp it feels like cold water on sunburnt shoulders.",
    marks: [
      {
        phrase: "Crushed wild blueberries",
        note: "Packed with whole-fruit anthocyanins and natural berry sweetness.",
        style: "band",
      },
      {
        phrase: "squeeze of green lime",
        note: "Freshly juiced lime balances the deep berry richness.",
        style: "underline",
      },
      {
        phrase: "cold water on sunburnt shoulders",
        note: "Flash-chilled to 2°C before canning for maximum snap.",
        style: "ring",
      },
    ],
    tastingNotes: [
      {
        title: "Wild Berry",
        text: "Lush dark blueberry jamminess without any syrup.",
        splat: "#2563eb",
      },
      {
        title: "Lime Snap",
        text: "A bright citrus lift that keeps every sip lively.",
        splat: "#38bdf8",
      },
      {
        title: "Clean Chill",
        text: "Featherlight finish built for warm Bengaluru days.",
        splat: "#6366f1",
      },
    ],
    colors: {
      can: "#2457d6",
      labelInk: "#111827",
      accent: "#2457d6",
      deep: "#0c1e4f",
      lid: "#d9dde2",
      liquid: "#3b82f6",
      foam: "#eff6ff",
      splash: ["#2457d6", "#3b82f6", "#38bdf8", "#1e3a8a"],
    },
    motif: "waves",
    ingredients: [
      { kind: "berry", label: "Blueberry", color: "#2563eb" },
      { kind: "lime", label: "Lime", color: "#5cb83c" },
      { kind: "leaf", label: "Mint", color: "#4e7d2e" },
    ],
    breathKind: "frost",
  },
  {
    id: "cold-coffee",
    num: "03",
    name: "Cold Coffee",
    canWord: "COLD COFFEE",
    style: "Chikmagalur Brew",
    release: "Batch #11",
    abv: "18h Steep",
    ibu: "Arabica",
    volume: "500 ml",
    price: 160,
    serveTemp: 5,
    blurb: "Chikmagalur espresso, dark cacao, velvet oat milk.",
    pourNote: "cold coffee pours midnight silk",
    windUnit: "BEANS",
    features: ["Single-estate Arabica", "Roasted cacao nibs", "Silky oat milk"],
    description:
      "Midnight in a tin. Freshly brewed Chikmagalur espresso steeped over toasted cacao nibs and creamy oat milk, poured thick with a velvety crema.",
    marks: [
      {
        phrase: "Chikmagalur espresso",
        note: "Coarse-ground Arabica cold-steeped for 18 smooth hours.",
        style: "band",
      },
      {
        phrase: "toasted cacao nibs",
        note: "Idukki single-origin nibs roasted in-house.",
        style: "underline",
      },
      {
        phrase: "velvety crema",
        note: "Nitrogen-kissed oat milk for a café-grade pour from a can.",
        style: "ring",
      },
    ],
    tastingNotes: [
      {
        title: "Cold Espresso",
        text: "Smooth dark roast aroma with zero bitterness.",
        splat: "#c9962f",
      },
      {
        title: "70% Cacao",
        text: "Rich chocolate mocha notes right on the mid-palate.",
        splat: "#78350f",
      },
      {
        title: "Velvet Oat",
        text: "Creamy, chilled finish built for slow sipping.",
        splat: "#d97706",
      },
    ],
    colors: {
      can: "#1c1714",
      labelInk: "#c9962f",
      accent: "#c9962f",
      deep: "#140f0b",
      lid: "#d2b46c",
      liquid: "#2c1a10",
      foam: "#d6b084",
      splash: ["#c9962f", "#926018", "#573714", "#1c1714"],
    },
    motif: "stars",
    ingredients: [
      { kind: "bean", label: "Coffee", color: "#4a2c18" },
      { kind: "nib", label: "Cacao", color: "#5e3319" },
      { kind: "oat", label: "Oats", color: "#e3cca1" },
    ],
    breathKind: "steam",
  },
  {
    id: "mango-juice",
    num: "04",
    name: "Mango Juice",
    canWord: "MANGO",
    style: "Alphonso Nectar",
    release: "Batch #16",
    abv: "100%",
    ibu: "Alphonso",
    volume: "500 ml",
    price: 140,
    serveTemp: 4,
    blurb: "Ratnagiri Alphonso puree, honeyed nectar, five-o'clock sun.",
    pourNote: "mango juice pours liquid gold",
    windUnit: "MANGOS",
    features: ["Ratnagiri Alphonso", "Zero added sugar", "Velvet puree"],
    description:
      "Summer in a can. Ripe Ratnagiri Alphonso mangoes blended into silky golden nectar with a squeeze of lemon, glowing like late afternoon light.",
    marks: [
      {
        phrase: "Ratnagiri Alphonso",
        note: "100% real tree-ripened Alphonso pulp—never from concentrate.",
        style: "band",
      },
      {
        phrase: "silky golden nectar",
        note: "Micro-milled for a lush, spoon-thick yet drinkable texture.",
        style: "underline",
      },
      {
        phrase: "late afternoon light",
        note: "Finished with a touch of lemon juice to keep it bright.",
        style: "ring",
      },
    ],
    tastingNotes: [
      {
        title: "Alphonso Gold",
        text: "Lush tropical stone fruit bursting straight out of the can.",
        splat: "#e9a800",
      },
      {
        title: "Honeyed Pulp",
        text: "Naturally sweet mango richness with zero cane sugar.",
        splat: "#f59e0b",
      },
      {
        title: "Lemon Lift",
        text: "Clean citrus snap that keeps the finish refreshing.",
        splat: "#facc15",
      },
    ],
    colors: {
      can: "#e9a800",
      labelInk: "#16120e",
      accent: "#e9a800",
      deep: "#4a3300",
      lid: "#d9dde2",
      liquid: "#f4b41a",
      foam: "#fff9ec",
      splash: ["#e9a800", "#f59e0b", "#fbbf24", "#92400e"],
    },
    motif: "rays",
    ingredients: [
      { kind: "mango", label: "Mango", color: "#ff9d2e" },
      { kind: "lemon", label: "Lemon", color: "#f7d438" },
      { kind: "leaf", label: "Leaf", color: "#5f8c3a" },
    ],
    breathKind: "sun",
  },
  {
    id: "apple",
    num: "05",
    name: "Apple",
    canWord: "APPLE",
    style: "Crisp Orchard Press",
    release: "Batch #19",
    abv: "100%",
    ibu: "Himachal",
    volume: "500 ml",
    price: 130,
    serveTemp: 3,
    blurb: "Himachal red apples, crisp orchard snap, sparkling clean.",
    pourNote: "apple pours clear amber",
    windUnit: "APPLES",
    features: ["Himachal Kinnaur apples", "Cold-pressed & sparkling", "Zero preservatives"],
    description:
      "Crisp, loud, and unapologetically fresh. Cold-pressed Himachal red apples with a gentle sparkle and a clean orchard snap in every sip.",
    marks: [
      {
        phrase: "Himachal red apples",
        note: "High-altitude Kinnaur apples prized for their crisp crunch.",
        style: "band",
      },
      {
        phrase: "gentle sparkle",
        note: "Lightly carbonated for a refreshing, cider-house lift.",
        style: "underline",
      },
      {
        phrase: "clean orchard snap",
        note: "Pressed whole with zero added flavours or colours.",
        style: "ring",
      },
    ],
    tastingNotes: [
      {
        title: "Red Apple",
        text: "Freshly sliced orchard apple right on the nose.",
        splat: "#dc2626",
      },
      {
        title: "Crisp Fizz",
        text: "Fine bubbles that dance across the palate.",
        splat: "#fb7185",
      },
      {
        title: "Orchard Honey",
        text: "Balanced sweet-tart finish that leaves you wanting more.",
        splat: "#f97316",
      },
    ],
    colors: {
      can: "#d23a22",
      labelInk: "#16120e",
      accent: "#d23a22",
      deep: "#48100a",
      lid: "#d9dde2",
      liquid: "#f59e0b",
      foam: "#fffbeb",
      splash: ["#d23a22", "#ef4444", "#fb7185", "#7f1d1d"],
    },
    motif: "halftone",
    ingredients: [
      { kind: "kokum", label: "Apple", color: "#dc2626" },
      { kind: "lemon", label: "Sparkle", color: "#fde047" },
      { kind: "leaf", label: "Leaf", color: "#4e7d2e" },
    ],
    breathKind: "juice",
  },
  {
    id: "grapes",
    num: "06",
    name: "Grapes",
    canWord: "GRAPES",
    style: "Concord Grape Fizz",
    release: "Batch #12",
    abv: "100%",
    ibu: "Nashik",
    volume: "500 ml",
    price: 135,
    serveTemp: 4,
    blurb: "Nashik black grapes, Himalayan pink salt, tart berry fizz.",
    pourNote: "grapes pours ruby purple",
    windUnit: "GRAPES",
    features: ["Nashik black grapes", "Himalayan pink salt", "Lightly sparkling"],
    description:
      "Electric purple and mouth-watering. Sun-ripened Nashik black grapes pressed with a crack of Himalayan pink salt for a bright, punchy fizz.",
    marks: [
      {
        phrase: "Nashik black grapes",
        note: "Seedless black grapes pressed skin-on for deep ruby colour.",
        style: "band",
      },
      {
        phrase: "Himalayan pink salt",
        note: "A tiny pinch sharpens the fruit and adds mineral sparkle.",
        style: "underline",
      },
      {
        phrase: "bright, punchy fizz",
        note: "Naturally sweet grape juice lifted with crisp bubbles.",
        style: "ring",
      },
    ],
    tastingNotes: [
      {
        title: "Black Grape",
        text: "Deep vineyard sweetness with bold skin tannins.",
        splat: "#9b2f7c",
      },
      {
        title: "Berry Tart",
        text: "Juicy purple tang that wakes up your taste buds.",
        splat: "#a855f7",
      },
      {
        title: "Pink Salt",
        text: "Saline sparkle that leaves your palate refreshed.",
        splat: "#f472b6",
      },
    ],
    colors: {
      can: "#9b2f7c",
      labelInk: "#16120e",
      accent: "#9b2f7c",
      deep: "#360b2b",
      lid: "#d9dde2",
      liquid: "#7e22ce",
      foam: "#f3e8ff",
      splash: ["#9b2f7c", "#9333ea", "#f472b6", "#4a0e3b"],
    },
    motif: "rings",
    ingredients: [
      { kind: "berry", label: "Grapes", color: "#7e22ce" },
      { kind: "salt", label: "Pink Salt", color: "#f9a8d4" },
      { kind: "leaf", label: "Leaf", color: "#4e7d2e" },
    ],
    breathKind: "sour",
  },
];

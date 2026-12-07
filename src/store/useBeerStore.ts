import { create } from "zustand";
import { BEERS } from "@/data/beers";

interface BeerState {
  active: number;
  dir: 1 | -1;
  hoveredCard: number | null;
  openCard: number | null;
  ready: boolean;
  entered: boolean;
  logoDone: boolean;
  cart: Record<string, number>;
  cartOpen: boolean;
  toast: string | null;
  toastTimer: number | null;
  setActive: (index: number, explicitDir?: 1 | -1) => void;
  next: (step?: number) => void;
  setHoveredCard: (index: number | null) => void;
  tapCard: (index: number) => void;
  closeCard: () => void;
  setReady: (ready: boolean) => void;
  setEntered: (entered: boolean) => void;
  setLogoDone: (done: boolean) => void;
  addToCart: (beerId: string, count?: number, quiet?: boolean) => void;
  updateCartQty: (beerId: string, delta: number) => void;
  removeFromCart: (beerId: string) => void;
  setCartOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  clearCart: () => void;
}

export const useBeerStore = create<BeerState>((set, get) => ({
  active: 0,
  dir: 1,
  hoveredCard: null,
  openCard: null,
  ready: false,
  entered: false,
  logoDone: false,
  cart: {},
  cartOpen: false,
  toast: null,
  toastTimer: null,

  setActive: (index, explicitDir) => {
    const n = BEERS.length;
    const nextIdx = ((index % n) + n) % n;
    const prev = get().active;
    if (nextIdx === prev) return;
    let dir: 1 | -1 = explicitDir ?? 1;
    if (!explicitDir) {
      const forward = (nextIdx - prev + n) % n;
      const backward = (prev - nextIdx + n) % n;
      dir = forward <= backward ? 1 : -1;
    }
    set({ active: nextIdx, dir });
  },

  next: (step = 1) => {
    const prev = get().active;
    get().setActive(prev + step, step >= 0 ? 1 : -1);
  },

  setHoveredCard: (index) => set({ hoveredCard: index }),

  tapCard: (index) =>
    set((s) => ({ openCard: s.openCard === index ? null : index })),

  closeCard: () => set({ openCard: null }),

  setReady: (ready) => set({ ready }),
  setEntered: (entered) => set({ entered }),
  setLogoDone: (logoDone) => set({ logoDone }),

  addToCart: (beerId, count = 1, quiet = false) => {
    set((s) => ({
      cart: { ...s.cart, [beerId]: (s.cart[beerId] ?? 0) + count },
    }));
    if (!quiet) {
      const beer = BEERS.find((b) => b.id === beerId);
      if (beer) {
        get().showToast(`Added ${beer.name} to your cart`);
      }
    }
  },

  updateCartQty: (beerId, delta) => {
    set((s) => {
      const nextQty = (s.cart[beerId] ?? 0) + delta;
      if (nextQty <= 0) {
        const rest = { ...s.cart };
        delete rest[beerId];
        return { cart: rest };
      }
      return { cart: { ...s.cart, [beerId]: nextQty } };
    });
  },

  removeFromCart: (beerId) => {
    set((s) => {
      const rest = { ...s.cart };
      delete rest[beerId];
      return { cart: rest };
    });
  },

  setCartOpen: (cartOpen) => set({ cartOpen }),

  showToast: (msg) => {
    const prevTimer = get().toastTimer;
    if (prevTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(prevTimer);
    }
    let timer: number | null = null;
    if (typeof window !== "undefined") {
      timer = window.setTimeout(() => {
        set({ toast: null, toastTimer: null });
      }, 2200);
    }
    set({ toast: msg, toastTimer: timer });
  },

  clearCart: () => set({ cart: {} }),
}));

// Subscribe to active beer changes outside React to update root CSS variables
if (typeof window !== "undefined") {
  let lastActive = -1;
  const applyColors = (idx: number) => {
    if (idx === lastActive) return;
    lastActive = idx;
    const beer = BEERS[idx];
    if (!beer) return;
    const root = document.documentElement;
    root.style.setProperty("--accent", beer.colors.accent);
    root.style.setProperty("--deep", beer.colors.deep);
  };
  applyColors(useBeerStore.getState().active);
  useBeerStore.subscribe((state) => applyColors(state.active));
}

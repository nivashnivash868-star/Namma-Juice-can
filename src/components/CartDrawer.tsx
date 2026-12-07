"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import {
  scrollToSection,
  startSmoothScroll,
  stopSmoothScroll,
} from "@/lib/director";

export function CartDrawer() {
  const cart = useBeerStore((s) => s.cart);
  const cartOpen = useBeerStore((s) => s.cartOpen);
  const setCartOpen = useBeerStore((s) => s.setCartOpen);
  const updateCartQty = useBeerStore((s) => s.updateCartQty);
  const removeFromCart = useBeerStore((s) => s.removeFromCart);
  const clearCart = useBeerStore((s) => s.clearCart);
  const showToast = useBeerStore((s) => s.showToast);

  const [mode, setMode] = useState<"pickup" | "delivery">("delivery");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (cartOpen) {
      stopSmoothScroll();
    } else {
      startSmoothScroll();
      setOrderId(null);
    }
  }, [cartOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && cartOpen) setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  const items = BEERS.filter((b) => (cart[b.id] ?? 0) > 0).map((beer) => ({
    beer,
    qty: cart[beer.id],
  }));

  const totalCans = items.reduce((s, it) => s + it.qty, 0);
  const subtotal = items.reduce((s, it) => s + it.qty * it.beer.price, 0);
  const hasSixPackDiscount = totalCans >= 6;
  const discount = hasSixPackDiscount ? Math.round(subtotal * 0.12) : 0;
  const total = subtotal - discount;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const code = `NJC-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderId(code);
    clearCart();
    showToast(`Order ${code} confirmed! Cheers!`);
  };

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 bg-[#16120e]/60 backdrop-blur-sm"
      />

      {/* Drawer panel */}
      <aside
        aria-label="Shopping Cart"
        className="relative z-10 w-full max-w-md h-full bg-[#f2ece1] text-[#16120e] shadow-2xl flex flex-col justify-between overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#16120e]/12">
          <div>
            <h2 className="font-display text-2xl font-black uppercase tracking-tight m-0">
              Your Cart
            </h2>
            <p className="text-xs text-[#16120e]/60 m-0">
              {totalCans} {totalCans === 1 ? "can" : "cans"} selected
            </p>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setCartOpen(false)}
            className="w-9 h-9 rounded-full bg-[#16120e]/10 hover:bg-[#16120e]/20 border-0 flex items-center justify-center text-base font-bold cursor-pointer text-[#16120e]"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {orderId ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl text-[#f2ece1] mb-4"
                style={{ backgroundColor: "var(--accent)" }}
              >
                ✓
              </div>
              <h3 className="font-display text-3xl font-black uppercase m-0 mb-2">
                Order Confirmed!
              </h3>
              <p className="font-mono text-xs uppercase tracking-widest text-[#16120e]/60 m-0 mb-4">
                Order #{orderId}
              </p>
              <p className="text-sm text-[#16120e]/80 max-w-xs m-0 mb-6">
                Thanks{name ? `, ${name}` : ""}! We&apos;re chilling your cans
                for{" "}
                {mode === "pickup"
                  ? "pickup at 42, 12th Main, Indiranagar"
                  : "Bengaluru cold-chain delivery"}
                .
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="px-6 py-2.5 rounded-full text-sm font-bold bg-[#16120e] text-[#f2ece1] border-0 cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <p className="font-serif-italic text-xl text-[#16120e]/70 m-0 mb-2">
                Your cooler is empty.
              </p>
              <p className="text-xs text-[#16120e]/55 max-w-xs m-0 mb-6">
                Pick individual cans or mix any 6 to unlock 12% off.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  scrollToSection("shop");
                }}
                className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-[#f2ece1] border-0 cursor-pointer mb-6"
                style={{ backgroundColor: "var(--accent)" }}
              >
                Browse the Line-Up →
              </button>

              <div className="w-full text-left border-t border-[#16120e]/10 pt-5">
                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#16120e]/55 mb-3">
                  Quick Add
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {BEERS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => updateCartQty(b.id, 1)}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/70 hover:bg-white border border-[#16120e]/10 cursor-pointer text-left"
                    >
                      <span className="text-xs font-bold text-[#16120e] truncate">
                        {b.name}
                      </span>
                      <span className="text-[11px] font-semibold text-[#16120e]/70 ml-1">
                        +₹{b.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {items.map(({ beer, qty }) => (
                <div
                  key={beer.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/65 border border-[#16120e]/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-12 rounded-lg shrink-0 flex items-center justify-center text-[9px] font-bold"
                      style={{
                        backgroundColor: beer.colors.can,
                        color: beer.id === "nightjar" ? "#f2ece1" : "#16120e",
                      }}
                    >
                      {beer.num}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-black text-base uppercase leading-tight truncate">
                        {beer.name}
                      </div>
                      <div className="text-xs text-[#16120e]/60">
                        {beer.style} · ₹{beer.price}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center rounded-full bg-[#16120e]/8 px-1.5 py-0.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${beer.name}`}
                        onClick={() => updateCartQty(beer.id, -1)}
                        className="w-6 h-6 rounded-full border-0 bg-transparent text-[#16120e] font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-xs font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${beer.name}`}
                        onClick={() => updateCartQty(beer.id, 1)}
                        className="w-6 h-6 rounded-full border-0 bg-transparent text-[#16120e] font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${beer.name}`}
                      onClick={() => removeFromCart(beer.id)}
                      className="text-xs text-[#16120e]/45 hover:text-[#16120e] bg-transparent border-0 cursor-pointer p-1"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              {/* Checkout form */}
              <form
                id="cart-checkout-form"
                onSubmit={handleCheckout}
                className="pt-3 border-t border-[#16120e]/10 space-y-3"
              >
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("delivery")}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      mode === "delivery"
                        ? "bg-[#16120e] text-[#f2ece1] border-[#16120e]"
                        : "bg-white/50 text-[#16120e] border-[#16120e]/15"
                    }`}
                  >
                    Bengaluru Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("pickup")}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      mode === "pickup"
                        ? "bg-[#16120e] text-[#f2ece1] border-[#16120e]"
                        : "bg-white/50 text-[#16120e] border-[#16120e]/15"
                    }`}
                  >
                    Taproom Pickup
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-[#16120e]/15 text-sm text-[#16120e] outline-none"
                />
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Phone or email for order updates"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-[#16120e]/15 text-sm text-[#16120e] outline-none"
                />
              </form>
            </>
          )}
        </div>

        {/* Footer Summary & Buy Button */}
        {items.length > 0 && !orderId && (
          <div className="px-6 py-5 border-t border-[#16120e]/12 bg-[#e7dfd0]/70 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#16120e]/70">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              {hasSixPackDiscount && (
                <div className="flex justify-between font-semibold text-emerald-700">
                  <span>Six-pack discount (12% off)</span>
                  <span>−₹{discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-display font-black pt-1">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <button
              type="submit"
              form="cart-checkout-form"
              className="w-full py-3.5 rounded-full text-sm font-bold uppercase tracking-wider text-[#f2ece1] border-0 cursor-pointer shadow-lg transition-transform active:scale-[0.98]"
              style={{ backgroundColor: "var(--accent)" }}
            >
              Buy Now · ₹{total.toLocaleString("en-IN")} →
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

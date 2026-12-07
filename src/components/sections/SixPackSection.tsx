"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { flyCanToCart } from "@/components/FlyToCart";

function Carrier3D({
  pack,
  shakeSignal,
  onRemoveSlot,
}: {
  pack: (number | null)[];
  shakeSignal: number;
  onRemoveSlot: (slotIdx: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const lastShake = useRef(0);
  const shakeT = useRef(0);

  const slotCoords: [number, number, number][] = [
    [-0.95, 0.2, 0.42],
    [0, 0.2, 0.42],
    [0.95, 0.2, 0.42],
    [-0.95, 0.2, -0.42],
    [0, 0.2, -0.42],
    [0.95, 0.2, -0.42],
  ];

  useFrame((state, delta) => {
    if (lastShake.current !== shakeSignal) {
      lastShake.current = shakeSignal;
      shakeT.current = 0.45;
    }
    if (shakeT.current > 0) {
      shakeT.current = Math.max(0, shakeT.current - delta);
    }
    if (groupRef.current) {
      const wobble =
        shakeT.current > 0 ? Math.sin(shakeT.current * 45) * 0.14 : 0;
      groupRef.current.rotation.y =
        -0.28 + Math.sin(state.clock.elapsedTime * 0.7) * 0.08;
      groupRef.current.rotation.z = wobble;
    }
  });

  const kraftMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: "#ddb256",
      roughness: 0.78,
      metalness: 0.04,
    });
  }, []);

  const frontLabelMat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ddb256";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.fillStyle = "#16120e";
    ctx.font = '900 54px "Big Shoulders Display", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("THE NAMMA JUICE CAN SIX", 512, 118);
    BEERS.forEach((b, idx) => {
      ctx.fillStyle = b.colors.accent;
      ctx.beginPath();
      ctx.arc(362 + idx * 60, 178, 16, 0, Math.PI * 2);
      ctx.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 });
  }, []);

  return (
    <group ref={groupRef} position={[0, -0.25, 0]} rotation={[0.24, -0.28, 0]}>
      {/* Base */}
      <mesh position={[0, -0.38, 0]} material={kraftMat}>
        <boxGeometry args={[3.1, 0.12, 1.8]} />
      </mesh>
      {/* Front & Back walls */}
      <mesh position={[0, -0.05, 0.85]} material={frontLabelMat}>
        <boxGeometry args={[3.1, 0.78, 0.08]} />
      </mesh>
      <mesh position={[0, -0.05, -0.85]} material={kraftMat}>
        <boxGeometry args={[3.1, 0.78, 0.08]} />
      </mesh>
      {/* Side walls */}
      <mesh position={[-1.51, -0.05, 0]} material={kraftMat}>
        <boxGeometry args={[0.08, 0.78, 1.7]} />
      </mesh>
      <mesh position={[1.51, -0.05, 0]} material={kraftMat}>
        <boxGeometry args={[0.08, 0.78, 1.7]} />
      </mesh>
      {/* Center handle board */}
      <mesh position={[0, 0.48, 0]} material={kraftMat}>
        <boxGeometry args={[3.05, 1.15, 0.08]} />
      </mesh>

      {/* Packed cans */}
      {pack.map((beerIdx, sIdx) => {
        if (beerIdx === null) return null;
        const beer = BEERS[beerIdx];
        const pos = slotCoords[sIdx];
        return (
          <group
            key={`${sIdx}-${beer.id}`}
            position={pos}
            onClick={(e) => {
              e.stopPropagation();
              onRemoveSlot(sIdx);
            }}
          >
            <mesh>
              <cylinderGeometry args={[0.32, 0.32, 1.05, 24]} />
              <meshStandardMaterial
                color={beer.colors.can}
                roughness={0.28}
                metalness={0.25}
              />
            </mesh>
            <mesh position={[0, 0.54, 0]}>
              <cylinderGeometry args={[0.28, 0.31, 0.06, 24]} />
              <meshStandardMaterial
                color={beer.colors.lid}
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function SixPackSection() {
  const showToast = useBeerStore((s) => s.showToast);
  const [pack, setPack] = useState<(number | null)[]>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [shakeSignal, setShakeSignal] = useState(0);
  const [packedDone, setPackedDone] = useState(false);
  const checkoutBtnRef = useRef<HTMLButtonElement>(null);

  const filledCount = pack.filter((x) => x !== null).length;

  const addBeer = (beerIdx: number) => {
    const emptyIdx = pack.findIndex((x) => x === null);
    if (emptyIdx === -1) {
      setShakeSignal((s) => s + 1);
      showToast("Six-pack is full! Tap a can to swap.");
      return;
    }
    const next = [...pack];
    next[emptyIdx] = beerIdx;
    setPack(next);
    setPackedDone(false);
  };

  const removeSlot = (slotIdx: number) => {
    const next = [...pack];
    next[slotIdx] = null;
    setPack(next);
    setPackedDone(false);
  };

  const oneOfEach = () => {
    setPack([0, 1, 2, 3, 4, 5]);
    setPackedDone(false);
  };

  const surpriseMe = () => {
    setPack(
      Array.from({ length: 6 }, () => Math.floor(Math.random() * BEERS.length))
    );
    setPackedDone(false);
  };

  const emptyIt = () => {
    setPack([null, null, null, null, null, null]);
    setPackedDone(false);
  };

  // Price: 12% off, rounded up to end in 9
  const rawTotal = pack.reduce<number>(
    (sum, bIdx) => sum + (bIdx !== null ? BEERS[bIdx].price : 0),
    0
  );
  const discounted = rawTotal * 0.88;
  const finalPrice =
    rawTotal > 0 ? Math.ceil((discounted - 9) / 10) * 10 + 9 : 0;

  const handleCheckout = () => {
    if (filledCount < 6) return;
    pack.forEach((bIdx, i) => {
      if (bIdx === null) return;
      window.setTimeout(() => {
        flyCanToCart(
          BEERS[bIdx].id,
          checkoutBtnRef.current,
          1,
          i < 5 // quiet until last can
        );
      }, i * 85);
    });
    setPackedDone(true);
    showToast("Six-pack added! 12% discount applied.");
  };

  return (
    <section className="relative z-[5] w-full bg-[#f2ece1] px-3 md:px-10 pb-16">
      <div className="max-w-[1320px] mx-auto rounded-[2rem] md:rounded-[2.75rem] bg-[#16120e] text-[#f2ece1] p-5 md:p-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6 md:mb-8">
          <div>
            <p className="font-serif-italic text-base md:text-lg text-[#f2ece1]/70 m-0">
              can&apos;t pick one?
            </p>
            <h2 className="font-display text-3xl md:text-6xl font-black uppercase tracking-tight leading-none m-0 mt-1">
              BUILD YOUR{" "}
              <span
                className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-xl text-[#f2ece1]"
                style={{ backgroundColor: "var(--accent)" }}
              >
                6
              </span>{" "}
              PACK &amp; SAVE 12%
            </h2>
          </div>

          <div className="hidden md:flex items-center justify-center w-20 h-20 rounded-full border border-dashed border-white/25 text-[10px] font-bold tracking-widest text-center uppercase animate-spin [animation-duration:14s]">
            ANY SIX
            <br />
            ANY MIX
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: 6 Beer Tiles */}
          <div className="lg:col-span-6 grid grid-cols-6 lg:grid-cols-3 gap-2 md:gap-3">
            {BEERS.map((beer, idx) => {
              const countInPack = pack.filter((x) => x === idx).length;
              return (
                <button
                  key={beer.id}
                  type="button"
                  onClick={() => addBeer(idx)}
                  className="relative flex flex-col justify-between p-2.5 md:p-3.5 rounded-2xl border border-white/10 text-left cursor-pointer transition-transform hover:-translate-y-1 active:scale-95 bg-white/5 text-[#f2ece1]"
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: beer.colors.accent }}
                    />
                    {countInPack > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white text-[#16120e]">
                        ×{countInPack}
                      </span>
                    )}
                  </div>
                  <div className="my-2 md:my-4">
                    <div className="font-display font-black text-xs md:text-lg uppercase leading-none truncate">
                      {beer.name}
                    </div>
                    <div className="hidden md:block text-[11px] text-white/60 mt-1">
                      {beer.style}
                    </div>
                  </div>
                  <div className="flex items-center justify-between w-full text-[11px] font-semibold">
                    <span>₹{beer.price}</span>
                    <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center">
                      +
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: 3D Kraft Carrier + Controls */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative h-[220px] md:h-[290px] w-full rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden">
              <div className="absolute top-3 left-4 text-[11px] font-bold uppercase tracking-[0.18em] text-white/50 pointer-events-none">
                THE NAMMA JUICE CAN SIX · TAP A CAN TO REMOVE
              </div>
              <Canvas camera={{ position: [0, 1.5, 5.2], fov: 35 }} gl={{ alpha: true }}>
                <ambientLight intensity={0.85} />
                <directionalLight position={[4, 6, 4]} intensity={1.3} />
                <Carrier3D
                  pack={pack}
                  shakeSignal={shakeSignal}
                  onRemoveSlot={removeSlot}
                />
              </Canvas>
            </div>

            {/* Quick action chips */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={oneOfEach}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-[#f2ece1] border-0 cursor-pointer"
              >
                One of each
              </button>
              <button
                type="button"
                onClick={surpriseMe}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-[#f2ece1] border-0 cursor-pointer"
              >
                Surprise me
              </button>
              <button
                type="button"
                onClick={emptyIt}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-[#f2ece1] border-0 cursor-pointer"
              >
                Empty it
              </button>
            </div>

            {/* Checkout CTA */}
            <button
              ref={checkoutBtnRef}
              type="button"
              onClick={handleCheckout}
              disabled={filledCount < 6}
              className="w-full py-3.5 px-5 rounded-full flex items-center justify-between text-sm md:text-base font-bold border-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-transform active:scale-[0.98]"
              style={{
                backgroundColor:
                  filledCount === 6 ? "var(--accent)" : "rgba(255,255,255,0.14)",
                color: "#f2ece1",
              }}
            >
              <span>
                {packedDone
                  ? "Packed! In your cart ✓"
                  : filledCount === 0
                    ? "Pick 6 cans"
                    : filledCount < 6
                      ? `Pick ${6 - filledCount} more`
                      : "Add the six-pack →"}
              </span>
              <span className="flex items-center gap-2 font-mono">
                <span className="flex gap-1">
                  {pack.map((p, idx) => (
                    <span
                      key={idx}
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor:
                          p !== null ? "#f2ece1" : "rgba(255,255,255,0.25)",
                      }}
                    />
                  ))}
                </span>
                {rawTotal > 0 && <span>₹{finalPrice.toLocaleString("en-IN")}</span>}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

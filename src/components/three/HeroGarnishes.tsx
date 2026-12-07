"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig, scrollCache } from "@/lib/rig";
import { IngredientMesh } from "./IngredientMeshes";

interface SlotDef {
  x: number;
  y: number;
  z: number;
  scale: number;
  kindIdx: number; // 0 = fruit1, 1 = fruit2/second, 2 = leaf
  delay: number;
  isCharacter?: boolean;
}

const DESKTOP_SLOTS: SlotDef[] = [
  { x: -1.45, y: 0.72, z: 0.3, scale: 0.36, kindIdx: 0, delay: 0.0 },
  { x: 1.48, y: -0.62, z: 0.45, scale: 0.44, kindIdx: 0, delay: 0.08, isCharacter: true },
  { x: -1.15, y: -0.78, z: -0.2, scale: 0.22, kindIdx: 1, delay: 0.14 },
  { x: 1.18, y: 0.85, z: -0.35, scale: 0.21, kindIdx: 1, delay: 0.18 },
  { x: -0.78, y: 1.08, z: -0.5, scale: 0.18, kindIdx: 1, delay: 0.22 },
  { x: 0.82, y: -1.05, z: -0.4, scale: 0.22, kindIdx: 2, delay: 0.1 },
  { x: -1.68, y: 0.02, z: -0.6, scale: 0.24, kindIdx: 2, delay: 0.16 },
  { x: 1.65, y: 0.18, z: -0.55, scale: 0.21, kindIdx: 2, delay: 0.2 },
  { x: 0.55, y: 1.15, z: -0.7, scale: 0.19, kindIdx: 2, delay: 0.24 },
];

const PHONE_SLOTS: SlotDef[] = [
  { x: -0.82, y: 0.62, z: 0.25, scale: 0.26, kindIdx: 0, delay: 0.0 },
  { x: 0.86, y: -0.48, z: 0.35, scale: 0.32, kindIdx: 0, delay: 0.08, isCharacter: true },
  { x: -0.72, y: -0.52, z: -0.2, scale: 0.16, kindIdx: 1, delay: 0.14 },
  { x: 0.74, y: 0.66, z: -0.3, scale: 0.16, kindIdx: 1, delay: 0.18 },
  { x: 0.42, y: -0.74, z: -0.35, scale: 0.16, kindIdx: 2, delay: 0.12 },
];

export function HeroGarnishes() {
  const active = useBeerStore((s) => s.active);
  const dir = useBeerStore((s) => s.dir);
  const entered = useBeerStore((s) => s.entered);
  const { size } = useThree();
  const isPhone = size.width < 768;
  const slots = isPhone ? PHONE_SLOTS : DESKTOP_SLOTS;

  const kitRefs = useRef<(THREE.Group | null)[]>([]);
  const pieceRefs = useRef<(THREE.Group | null)[][]>(
    BEERS.map(() => [])
  );
  const transitionT = useRef<number[]>(BEERS.map((_, i) => (i === 0 ? 1 : 0)));
  const lastActive = useRef(0);

  // Character face refs (per beer)
  const pupilLRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pupilRRefs = useRef<(THREE.Mesh | null)[]>([]);
  const eyeLRefs = useRef<(THREE.Group | null)[]>([]);
  const eyeRRefs = useRef<(THREE.Group | null)[]>([]);
  const cheekLRefs = useRef<(THREE.Mesh | null)[]>([]);
  const cheekRRefs = useRef<(THREE.Mesh | null)[]>([]);
  const breathRefs = useRef<(THREE.InstancedMesh | null)[]>([]);

  const blinkState = useRef({ nextBlink: 2.5, blinking: 0 });
  const breathState = useRef({ timer: 7.4, active: 0 });
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const hideFactor = Math.max(0, 1 - rig.story * 2.4);

    if (lastActive.current !== active) {
      lastActive.current = active;
      breathState.current.timer = 7.4; // triggers 1.6s after landing
    }

    // Blink logic
    blinkState.current.nextBlink -= dt;
    if (blinkState.current.nextBlink <= 0) {
      blinkState.current.blinking = 0.16;
      blinkState.current.nextBlink = 2.2 + Math.random() * 2.6;
    }
    if (blinkState.current.blinking > 0) {
      blinkState.current.blinking = Math.max(0, blinkState.current.blinking - dt);
    }
    const eyeScaleY = blinkState.current.blinking > 0 ? 0.12 : 1;

    // Breath logic (every 9s)
    breathState.current.timer += dt;
    if (breathState.current.timer >= 9.0) {
      breathState.current.timer = 0;
      breathState.current.active = 1.4;
    }
    if (breathState.current.active > 0) {
      breathState.current.active = Math.max(0, breathState.current.active - dt);
    }
    const breathProgress =
      breathState.current.active > 0 ? 1 - breathState.current.active / 1.4 : 0;

    for (let b = 0; b < BEERS.length; b++) {
      const targetT = b === active && entered ? 1 : 0;
      const speed = b === active ? 2.4 : 3.2;
      transitionT.current[b] +=
        (targetT - transitionT.current[b]) * (1 - Math.exp(-speed * dt));

      const k = transitionT.current[b];
      const kit = kitRefs.current[b];
      if (!kit) continue;
      kit.visible = k > 0.01 && hideFactor > 0.01;
      if (!kit.visible) continue;

      const spread = 1 + rig.story * 1.8;
      for (let i = 0; i < slots.length; i++) {
        const piece = pieceRefs.current[b]?.[i];
        if (!piece) continue;
        const slot = slots[i];
        const enterOff = (1 - k) * dir * 3.2;
        const bob = Math.sin(t * 1.4 + i * 1.1) * 0.06;
        const depthParallax = 0.08 + Math.abs(slot.z) * 0.14;

        piece.position.set(
          slot.x * spread + enterOff + rig.px * depthParallax,
          slot.y * spread + bob + rig.py * depthParallax,
          slot.z
        );

        const s = slot.scale * k * hideFactor;
        piece.scale.setScalar(Math.max(0.001, s));

        if (slot.isCharacter) {
          piece.rotation.set(
            Math.sin(t * 0.9) * 0.08,
            -0.25 + rig.px * 0.2,
            Math.cos(t * 0.8) * 0.06
          );
        } else {
          piece.rotation.set(
            t * 0.4 + i + (1 - k) * 4,
            t * 0.55 + i * 0.7,
            (1 - k) * 4
          );
        }
      }

      if (b === active) {
        const pL = pupilLRefs.current[b];
        const pR = pupilRRefs.current[b];
        const eL = eyeLRefs.current[b];
        const eR = eyeRRefs.current[b];
        const cL = cheekLRefs.current[b];
        const cR = cheekRRefs.current[b];
        if (pL && pR) {
          pL.position.x = rig.px * 0.035;
          pL.position.y = rig.py * 0.035;
          pR.position.x = rig.px * 0.035;
          pR.position.y = rig.py * 0.035;
        }
        if (eL && eR) {
          eL.scale.y = eyeScaleY;
          eR.scale.y = eyeScaleY;
        }
        if (cL && cR) {
          const swell = 1 + Math.sin(breathProgress * Math.PI) * 0.45;
          cL.scale.setScalar(swell);
          cR.scale.setScalar(swell);
        }

        const br = breathRefs.current[b];
        if (br) {
          br.visible = breathState.current.active > 0;
          if (br.visible) {
            for (let p = 0; p < 16; p++) {
              const pProg = Math.max(0, Math.min(1, breathProgress * 1.4 - p * 0.03));
              dummy.position.set(
                1.25 - pProg * 2.4,
                -0.48 + Math.sin(p * 1.7 + pProg * 5) * 0.25 + pProg * 0.35,
                0.7
              );
              const sc = Math.sin(pProg * Math.PI) * 0.08;
              dummy.scale.setScalar(Math.max(0.001, sc));
              dummy.rotation.set(pProg * 3, pProg * 2, 0);
              dummy.updateMatrix();
              br.setMatrixAt(p, dummy.matrix);
            }
            br.instanceMatrix.needsUpdate = true;
          }
        }
      }
    }
  });

  return (
    <group>
      {BEERS.map((beer, bIdx) => (
        <group
          key={beer.id}
          ref={(el) => {
            kitRefs.current[bIdx] = el;
          }}
          visible={bIdx === 0}
        >
          {slots.map((slot, sIdx) => {
            const ing =
              slot.kindIdx === 0
                ? beer.ingredients[0]
                : slot.kindIdx === 1
                  ? beer.ingredients[1]
                  : { kind: "leaf" as const, color: "#4e7d2e" };
            return (
              <group
                key={sIdx}
                ref={(el) => {
                  if (!pieceRefs.current[bIdx]) pieceRefs.current[bIdx] = [];
                  pieceRefs.current[bIdx][sIdx] = el;
                }}
              >
                <IngredientMesh kind={ing.kind} color={ing.color} />
                {slot.isCharacter && (
                  <group position={[0, 0.05, 0.46]} scale={0.7}>
                    {/* Eyes */}
                    <group
                      ref={(el) => {
                        eyeLRefs.current[bIdx] = el;
                      }}
                      position={[-0.16, 0.14, 0]}
                    >
                      <mesh>
                        <circleGeometry args={[0.11, 20]} />
                        <meshBasicMaterial color="#ffffff" />
                      </mesh>
                      <mesh
                        ref={(el) => {
                          pupilLRefs.current[bIdx] = el;
                        }}
                        position={[0, 0, 0.01]}
                      >
                        <circleGeometry args={[0.055, 16]} />
                        <meshBasicMaterial color="#16120e" />
                      </mesh>
                    </group>
                    <group
                      ref={(el) => {
                        eyeRRefs.current[bIdx] = el;
                      }}
                      position={[0.16, 0.14, 0]}
                    >
                      <mesh>
                        <circleGeometry args={[0.11, 20]} />
                        <meshBasicMaterial color="#ffffff" />
                      </mesh>
                      <mesh
                        ref={(el) => {
                          pupilRRefs.current[bIdx] = el;
                        }}
                        position={[0, 0, 0.01]}
                      >
                        <circleGeometry args={[0.055, 16]} />
                        <meshBasicMaterial color="#16120e" />
                      </mesh>
                    </group>
                    {/* Blush cheeks */}
                    <mesh
                      ref={(el) => {
                        cheekLRefs.current[bIdx] = el;
                      }}
                      position={[-0.27, -0.02, 0]}
                    >
                      <circleGeometry args={[0.075, 16]} />
                      <meshBasicMaterial color="#ff6b81" transparent opacity={0.75} />
                    </mesh>
                    <mesh
                      ref={(el) => {
                        cheekRRefs.current[bIdx] = el;
                      }}
                      position={[0.27, -0.02, 0]}
                    >
                      <circleGeometry args={[0.075, 16]} />
                      <meshBasicMaterial color="#ff6b81" transparent opacity={0.75} />
                    </mesh>
                    {/* Wide smile + pink tongue */}
                    <mesh position={[0, -0.09, 0]} rotation={[0, 0, Math.PI]}>
                      <circleGeometry args={[0.14, 18, 0, Math.PI]} />
                      <meshBasicMaterial color="#16120e" />
                    </mesh>
                    <mesh position={[0, -0.15, 0.01]}>
                      <circleGeometry args={[0.065, 16]} />
                      <meshBasicMaterial color="#fb7185" />
                    </mesh>
                  </group>
                )}
              </group>
            );
          })}

          {/* Breath stream */}
          <instancedMesh
            ref={(el) => {
              breathRefs.current[bIdx] = el;
            }}
            args={[undefined, undefined, 16]}
            visible={false}
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshBasicMaterial
              color={
                beer.breathKind === "fire"
                  ? "#ff6b2b"
                  : beer.breathKind === "frost"
                    ? "#bae6fd"
                    : beer.breathKind === "steam"
                      ? "#f5d08a"
                      : beer.breathKind === "sun"
                        ? "#fde047"
                        : beer.breathKind === "juice"
                          ? "#fb7185"
                          : "#f472b6"
              }
            />
          </instancedMesh>
        </group>
      ))}
    </group>
  );
}

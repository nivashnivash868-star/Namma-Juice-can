"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";
import { getIngredientGeometry } from "./IngredientMeshes";

export function IngredientStorm() {
  const active = useBeerStore((s) => s.active);
  const { size } = useThree();
  const isPhone = size.width < 768;
  const count = isPhone ? 36 : 72;

  const meshRefs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => ({
      isTight: i < 16,
      angle: (i / 16) * Math.PI * 2 + (i % 7) * 0.4,
      radius: i < 16 ? 0.85 + (i % 4) * 0.18 : 1.35 + ((i * 19) % 100) / 42,
      yOffset: ((i * 53) % 100) / 100 - 0.5,
      speed: 0.35 + ((i * 31) % 100) / 150,
      scale: i < 16 ? 0.14 : 0.1 + ((i * 23) % 100) / 650,
    }));
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const burst = rig.burst;
    const wind = 1 + Math.min(2.6, Math.abs(rig.smoothVel) / 650);

    for (let b = 0; b < BEERS.length; b++) {
      const m = meshRefs.current[b];
      if (!m) continue;
      const show = b === active && burst > 0.01;
      m.visible = show;
      if (!show) continue;

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const ang = p.angle + t * p.speed * wind + rig.orbit * 2.4;
        const r = p.radius * (0.35 + 0.65 * burst);
        const updraft = p.isTight
          ? p.yOffset * 0.9
          : (((p.yOffset + 0.5 + t * 0.16 * wind) % 1.0) - 0.5) * 3.4;

        dummy.position.set(
          Math.cos(ang) * r,
          updraft,
          Math.sin(ang) * (p.isTight ? r : r * 0.55)
        );
        dummy.rotation.set(t * 0.9 + i, t * 1.1 + i * 0.4, i);
        dummy.scale.setScalar(p.scale * burst);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {BEERS.map((beer, bIdx) => {
        const lead = beer.ingredients[0];
        const geo = getIngredientGeometry(lead.kind);
        return (
          <instancedMesh
            key={beer.id}
            ref={(el) => {
              meshRefs.current[bIdx] = el;
            }}
            args={[geo, undefined, count]}
            visible={false}
          >
            <meshStandardMaterial
              color={lead.color ?? beer.colors.accent}
              roughness={0.48}
            />
          </instancedMesh>
        );
      })}
    </group>
  );
}

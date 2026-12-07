"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { rig } from "@/lib/rig";

export function ColdFizz() {
  const { size, viewport } = useThree();
  const isPhone = size.width < 768;
  const count = isPhone ? 60 : 120;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo(() => {
    return Array.from({ length: 120 }, (_, i) => ({
      x: ((i * 89) % 100) / 100 - 0.5,
      y: ((i * 151) % 100) / 100 - 0.5,
      z: ((i * 61) % 100) / 100 - 0.5,
      speed: 0.16 + ((i * 37) % 100) / 380,
      scale: 0.014 + ((i * 13) % 100) / 3800,
    }));
  }, []);

  useFrame((state) => {
    const m = meshRef.current;
    if (!m) return;
    const vis = rig.frost > 0.05 && rig.glass < 0.7;
    m.visible = vis;
    if (!vis) return;

    const t = state.clock.elapsedTime;
    const alpha = rig.frost * (1 - rig.glass);
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const yOff = ((s.y + 0.5 + t * s.speed + rig.fizz * 0.4) % 1.0) - 0.5;
      dummy.position.set(
        s.x * viewport.width * 0.9,
        yOff * viewport.height,
        s.z * 1.4
      );
      dummy.scale.setScalar(s.scale * alpha);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} visible={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#e0f2fe" transparent opacity={0.6} />
    </instancedMesh>
  );
}

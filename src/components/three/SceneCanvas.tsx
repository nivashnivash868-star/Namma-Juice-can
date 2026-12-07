"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { cardBoxRects, rig, scrollCache } from "@/lib/rig";
import {
  createBrushedRoughnessMap,
  createCanGeometries,
  createShadowTexture,
} from "./CanGeometry";
import { createLabelMaterial, LabelShaderUniforms } from "./CanLabelShader";
import { paintAllLabelsOnePerFrame } from "@/lib/labelPainter";
import { generateCondensationMaps } from "@/lib/condensation";
import { HeroGarnishes } from "./HeroGarnishes";
import { DiveTide } from "./DiveTide";
import { IngredientStorm } from "./IngredientStorm";
import { ColdFizz } from "./ColdFizz";
import { PourScene } from "./PourScene";

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(x: number, min: number, max: number) {
  return Math.max(min, Math.min(max, x));
}

function SceneRig({ onReady }: { onReady: () => void }) {
  const active = useBeerStore((s) => s.active);
  const dir = useBeerStore((s) => s.dir);
  const entered = useBeerStore((s) => s.entered);
  const hoveredCard = useBeerStore((s) => s.hoveredCard);
  const openCard = useBeerStore((s) => s.openCard);

  const { viewport, size, gl, scene, camera } = useThree();
  const isPhone = size.width < 768;

  const geos = useMemo(() => createCanGeometries(), []);
  const brushedMap = useMemo(() => createBrushedRoughnessMap(), []);
  const shadowTex = useMemo(() => createShadowTexture(), []);
  const condMaps = useMemo(() => generateCondensationMaps(isPhone ? 256 : 512), [isPhone]);

  const metalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e2e6ec",
        metalness: 1,
        roughness: 0.2,
      }),
    []
  );

  const labelMaterials = useMemo(() => {
    return BEERS.map((beer) => {
      const shoulderMat = new THREE.MeshStandardMaterial({
        color: beer.colors.lid,
        metalness: 0.92,
        roughness: 0.22,
      });
      const { material, uniforms } = createLabelMaterial(
        null,
        brushedMap,
        condMaps.coverageMap,
        condMaps.normalMap
      );
      return { material, uniforms, shoulderMat };
    });
  }, [brushedMap, condMaps]);

  const canRefs = useRef<(THREE.Group | null)[]>([]);
  const shadowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const rimLRef = useRef<THREE.PointLight>(null);
  const rimRRef = useRef<THREE.PointLight>(null);

  // Per-can hero transition state
  const heroPresence = useRef<number[]>(BEERS.map((_, i) => (i === 0 ? 1 : 0)));
  const lastActive = useRef(0);
  const cardSpin = useRef<number[]>(BEERS.map(() => 0));
  const lastOpenCard = useRef<number | null>(null);

  // Paint labels 1 per frame and warm-up shaders behind preloader
  useEffect(() => {
    const cancel = paintAllLabelsOnePerFrame(
      isPhone,
      (idx, tex) => {
        const entry = labelMaterials[idx];
        if (entry) {
          entry.material.map = tex;
          entry.material.needsUpdate = true;
        }
      },
      () => {
        // Warm up shaders asynchronously if supported
        if (typeof gl.compileAsync === "function") {
          gl.compileAsync(scene, camera)
            .catch(() => {})
            .finally(() => onReady());
        } else {
          gl.compile(scene, camera);
          onReady();
        }
      }
    );
    return cancel;
  }, [isPhone, labelMaterials, gl, scene, camera, onReady]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const worldW = viewport.width;
    const worldH = viewport.height;

    if (lastActive.current !== active) {
      lastActive.current = active;
    }
    if (lastOpenCard.current !== openCard) {
      if (openCard !== null) {
        cardSpin.current[openCard] += Math.PI * 2;
      }
      lastOpenCard.current = openCard;
    }

    // Lighting transitions for Section 02 (Read the can)
    const spot = rig.spot;
    if (ambientRef.current) ambientRef.current.intensity = lerp(0.5, 0.14, spot);
    if (keyRef.current) keyRef.current.intensity = lerp(1.6, 0.45, spot);
    if (fillRef.current) fillRef.current.intensity = lerp(0.95, 0.25, spot);
    if (rimLRef.current) rimLRef.current.intensity = spot * 6.5;
    if (rimRRef.current) rimRRef.current.intensity = spot * 5.0;

    // Scene environment intensity
    scene.environmentIntensity = lerp(1.0, 0.2, spot);

    // Update label shader uniforms for active beer
    const activeUniforms: LabelShaderUniforms | undefined =
      labelMaterials[active]?.uniforms;
    if (activeUniforms) {
      activeUniforms.uSpot.value = spot;
      activeUniforms.uReadRow.value = 0.24 + rig.read * 0.56;
      activeUniforms.uFrost.value = rig.frost;
    }

    const lean =
      clamp(rig.smoothVel * 0.00032, -0.55, 0.55) *
      (1 - rig.lock) *
      (1 - 0.8 * spot);

    for (let i = 0; i < BEERS.length; i++) {
      const can = canRefs.current[i];
      if (!can) continue;

      const isAct = i === active;
      const targetPresence = isAct ? 1 : 0;
      heroPresence.current[i] +=
        (targetPresence - heroPresence.current[i]) *
        (1 - Math.exp(-(isAct ? 4.2 : 5.5) * dt));
      const pres = heroPresence.current[i];

      // 1. Hero pose
      const heroBaseY = isPhone ? -0.08 : -0.02;
      const heroScale = isPhone
        ? scrollCache.isShortMobile
          ? 0.39
          : 0.44
        : 0.62;
      const introDrop = entered ? 0 : -0.8;
      const slideX = (1 - pres) * (isAct ? -dir : dir) * 0.85;
      const slideY = (1 - pres) * -0.7;

      const hx = slideX;
      const hy = heroBaseY + slideY + introDrop + Math.sin(t * 1.5 + i) * 0.012;
      const hs = heroScale * (0.65 + 0.35 * pres);
      const hrx = 0.08;
      const hry = 0.25 + Math.sin(t * 0.6 + i) * 0.08 + (1 - pres) * dir * 1.4;
      const hrz = -0.1 + (1 - pres) * dir * 0.35;

      // 2. Story pose (only active can stays in story; others hide)
      let sx = isAct ? rig.x : hx;
      let sy = isAct ? rig.y : hy - 1.6;
      let ss = isAct ? rig.s : 0.001;
      let srx = isAct ? rig.rx : hrx;
      let sry = isAct ? rig.ry : hry;
      let srz = isAct ? rig.rz : hrz;

      // Pour lock: position lip over glass rim
      if (isAct && rig.lock > 0.01) {
        const lockX = rig.glassX + 0.14;
        const lockY = rig.glassY + rig.glassH * 0.56;
        sx = lerp(sx, lockX, rig.lock);
        sy = lerp(sy, lockY, rig.lock);
      }

      // 3. Range card pose
      const rect = cardBoxRects[i];
      const rxCard = rect.visible ? rect.x : (i - 2.5) * 0.15;
      const ryCard = rect.visible ? rect.y : -0.05;
      const rsCard = rect.visible ? rect.s : 0.36;
      const hoverLift = hoveredCard === i ? 0.025 : 0;
      const hoverWobble = hoveredCard === i ? Math.sin(t * 5) * 0.08 : 0;

      // Interpolate Hero -> Story -> Range
      const storyT = Math.min(1, rig.story * 1.6);
      const rangeT = rig.range;

      let tx = lerp(hx, sx, storyT);
      let ty = lerp(hy, sy, storyT);
      let ts = lerp(hs, ss, storyT);
      let trx = lerp(hrx, srx, storyT);
      let tryRot = lerp(hry, sry, storyT);
      let trz = lerp(hrz, srz, storyT);

      tx = lerp(tx, rxCard, rangeT);
      ty = lerp(ty, ryCard + hoverLift, rangeT);
      ts = lerp(ts, rsCard, rangeT);
      trx = lerp(trx, 0.06, rangeT);
      tryRot = lerp(tryRot, 0.15 + cardSpin.current[i] + hoverWobble, rangeT);
      trz = lerp(trz, -0.05 + hoverWobble * 0.3, rangeT);

      // Mouse parallax (attenuated in read & pour)
      const pWeight = (1 - spot * 0.7) * (1 - rig.lock * 0.85) * (1 - rangeT * 0.6);
      const pxPos = (rig.px * 0.15) / Math.max(1, worldW) * pWeight;
      const pyPos = (rig.py * 0.08) / Math.max(1, worldH) * pWeight;

      const worldX = (tx + pxPos) * worldW;
      const worldY = (ty + pyPos) * worldH;
      const worldS = ts * worldH;

      const inRangeOutOfView = rangeT > 0.7 && !rect.visible;
      const vis =
        !inRangeOutOfView &&
        (isAct || pres > 0.02 || rangeT > 0.02) &&
        worldS > 0.01;
      can.visible = vis;

      if (vis) {
        const k = 1 - Math.exp(-7 * dt);
        can.position.x = lerp(can.position.x, worldX, k);
        can.position.y = lerp(can.position.y, worldY, k);
        can.position.z = lerp(
          can.position.z,
          openCard === i ? 0.8 : 0,
          k
        );
        can.scale.setScalar(lerp(can.scale.x, worldS, k));

        can.rotation.x = lerp(
          can.rotation.x,
          trx + rig.py * 0.08 * pWeight + lean * 0.35,
          k
        );
        can.rotation.y = lerp(
          can.rotation.y,
          tryRot + rig.px * 0.25 * pWeight,
          k
        );
        can.rotation.z = lerp(can.rotation.z, trz + lean * 0.2, k);
      }

      const sh = shadowRefs.current[i];
      if (sh) {
        sh.visible = vis && spot < 0.5 && rig.dive < 0.3;
        if (sh.visible) {
          sh.position.set(can.position.x, can.position.y - worldS * 0.56, -0.2);
          sh.scale.set(worldS * 0.72, worldS * 0.24, 1);
        }
      }
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.5} />
      <directionalLight
        ref={keyRef}
        position={[4, 6, 6]}
        intensity={1.6}
        color="#fff6ea"
      />
      <directionalLight
        ref={fillRef}
        position={[-6, 2, 3]}
        intensity={0.95}
        color="#dbeafe"
      />
      <pointLight
        ref={rimLRef}
        position={[-3.2, 0.5, -2.0]}
        intensity={0}
        color="#ff6b2b"
        distance={10}
      />
      <pointLight
        ref={rimRRef}
        position={[3.2, -0.5, -2.0]}
        intensity={0}
        color="#ff8c42"
        distance={10}
      />

      <Environment resolution={512}>
        {/* Top softbox */}
        <Lightformer
          form="rect"
          intensity={1.8}
          position={[0, 5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
          color="#fffaf0"
        />
        {/* Tall left & right strips */}
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-5, 0, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[2, 10, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[5, 0, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[2, 10, 1]}
          color="#ffffff"
        />
        {/* Warm front panel */}
        <Lightformer
          form="rect"
          intensity={0.9}
          position={[0, 0, 6]}
          scale={[6, 6, 1]}
          color="#fff2e0"
        />
        {/* Warm floor bounce */}
        <Lightformer
          form="rect"
          intensity={0.8}
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[10, 10, 1]}
          color="#f5e6d3"
        />
        {/* Ring light */}
        <Lightformer
          form="ring"
          intensity={1.4}
          position={[0, 1, -4]}
          scale={4}
          color="#ffffff"
        />
        {/* Crisp back edge strips */}
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[-2.2, 0, -4]}
          scale={[0.35, 8, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[2.2, 0, -4]}
          scale={[0.35, 8, 1]}
          color="#ffffff"
        />
      </Environment>

      {/* Six cans */}
      {BEERS.map((beer, i) => (
        <React.Fragment key={beer.id}>
          <group
            ref={(el) => {
              canRefs.current[i] = el;
            }}
            visible={i === 0}
          >
            <mesh
              geometry={geos.labelWall}
              material={labelMaterials[i].material}
            />
            <mesh
              geometry={geos.shoulder}
              material={labelMaterials[i].shoulderMat}
            />
            <mesh geometry={geos.metal} material={metalMat} />
            <mesh geometry={geos.tab} material={metalMat} />
          </group>
          <mesh
            ref={(el) => {
              shadowRefs.current[i] = el;
            }}
            rotation={[-Math.PI / 2, 0, 0]}
            visible={i === 0}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={shadowTex}
              transparent
              depthWrite={false}
              opacity={0.75}
            />
          </mesh>
        </React.Fragment>
      ))}

      <HeroGarnishes />
      <DiveTide />
      <IngredientStorm />
      <ColdFizz />
      <PourScene />
    </>
  );
}

export function SceneCanvas() {
  const setReady = useBeerStore((s) => s.setReady);
  const entered = useBeerStore((s) => s.entered);

  const isPhone =
    typeof window !== "undefined" && window.innerWidth < 768;
  const maxDpr =
    typeof window !== "undefined"
      ? Math.min(isPhone ? 1.6 : 2, window.devicePixelRatio || 1)
      : 1.5;
  const minDpr = isPhone ? 1.25 : 1;

  const [dpr, setDpr] = useState(maxDpr);
  const flipFlops = useRef(0);

  return (
    <div className="webgl-stage" aria-hidden="true">
      <Canvas
        dpr={dpr}
        style={{ pointerEvents: "none" }}
        camera={{ position: [0, 0.35, 10], fov: 30 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.NeutralToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        {entered && (
          <PerformanceMonitor
            onDecline={() => {
              if (flipFlops.current >= 3) return;
              flipFlops.current++;
              setDpr((d) => Math.max(minDpr, +(d - 0.25).toFixed(2)));
            }}
            onIncline={() => {
              if (flipFlops.current >= 3) return;
              setDpr((d) => Math.min(maxDpr, +(d + 0.25).toFixed(2)));
            }}
          />
        )}
        <SceneRig onReady={() => setReady(true)} />
      </Canvas>
    </div>
  );
}

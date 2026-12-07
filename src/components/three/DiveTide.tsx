"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";

const TIDE_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TIDE_FRAG = `
  uniform float uTime;
  uniform float uDive;
  uniform float uDeep;
  uniform float uFadeOut;
  uniform float uFront;
  uniform vec3 uLiquidColor;
  uniform vec3 uFoamColor;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    if (uDive <= 0.001 || uFadeOut <= 0.001) discard;
    float wave = sin(vUv.x * 9.0 + uTime * 2.2) * 0.015
               + sin(vUv.x * 17.0 - uTime * 1.5) * 0.008
               + sin(vUv.x * 4.5 + uTime * 0.9) * 0.018;
    float surfaceY = mix(-0.12, 1.18, uDive) + wave;
    float dist = surfaceY - vUv.y;
    if (dist < -0.04) discard;

    float edgeNoise = noise(vec2(vUv.x * 24.0, uTime * 0.6)) * 0.035;
    float foamBand = smoothstep(0.08 + edgeNoise, 0.0, abs(dist));
    float underMask = smoothstep(-0.01, 0.03, dist);

    // Caustics & light shafts
    float shaft = sin(vUv.x * 12.0 + vUv.y * 4.0 - uTime * 0.8) * 0.5 + 0.5;
    vec3 bodyCol = mix(uLiquidColor * 1.15, uLiquidColor * 0.45, clamp(dist * 1.4, 0.0, 1.0));
    bodyCol += uLiquidColor * shaft * 0.14 * (1.0 - uDeep * 0.7);
    bodyCol = mix(bodyCol, vec3(0.04, 0.03, 0.03), uDeep * 0.78);

    vec3 col = mix(bodyCol, uFoamColor, foamBand * 0.92);
    float alpha = underMask * (uFront > 0.5 ? mix(0.28, 0.92, foamBand) : 0.94);
    alpha *= uFadeOut;

    gl_FragColor = vec4(col, alpha);
  }
`;

export function DiveTide() {
  const active = useBeerStore((s) => s.active);
  const { size, viewport } = useThree();
  const isPhone = size.width < 768;
  const bubbleCount = isPhone ? 170 : 320;

  const backMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: TIDE_VERT,
        fragmentShader: TIDE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uDive: { value: 0 },
          uDeep: { value: 0 },
          uFadeOut: { value: 1 },
          uFront: { value: 0 },
          uLiquidColor: { value: new THREE.Color(BEERS[0].colors.liquid) },
          uFoamColor: { value: new THREE.Color(BEERS[0].colors.foam) },
        },
      }),
    []
  );

  const frontMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: TIDE_VERT,
        fragmentShader: TIDE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uDive: { value: 0 },
          uDeep: { value: 0 },
          uFadeOut: { value: 1 },
          uFront: { value: 1 },
          uLiquidColor: { value: new THREE.Color(BEERS[0].colors.liquid) },
          uFoamColor: { value: new THREE.Color(BEERS[0].colors.foam) },
        },
      }),
    []
  );

  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => {
    return Array.from({ length: 320 }, (_, i) => ({
      x: ((i * 73) % 100) / 100 - 0.5,
      y: ((i * 197) % 100) / 100 - 0.5,
      z: ((i * 41) % 100) / 100 - 0.5,
      speed: 0.12 + ((i * 29) % 100) / 400,
      size: 0.012 + ((i * 17) % 100) / 3600,
    }));
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const beer = BEERS[active];
    const fadeOut = Math.max(
      0,
      1 - Math.min(1, (rig.spot + rig.burst + rig.frost + rig.glass + rig.range) * 1.4)
    );

    for (const m of [backMat, frontMat]) {
      m.uniforms.uTime.value = t;
      m.uniforms.uDive.value = rig.dive;
      m.uniforms.uDeep.value = rig.deep;
      m.uniforms.uFadeOut.value = fadeOut;
      m.uniforms.uLiquidColor.value.set(beer.colors.liquid);
      m.uniforms.uFoamColor.value.set(beer.colors.foam);
    }

    const bMesh = bubblesRef.current;
    if (bMesh) {
      const activeBubbles = rig.dive > 0.05 && fadeOut > 0.02;
      bMesh.visible = activeBubbles;
      if (activeBubbles) {
        const boost = 1 + Math.min(3.0, Math.abs(rig.smoothVel) / 700);
        for (let i = 0; i < bubbleCount; i++) {
          const s = seeds[i];
          const yOff = ((s.y + 0.5 + t * s.speed * boost) % 1.0) - 0.5;
          dummy.position.set(
            s.x * viewport.width * 1.05 + Math.sin(t * 2 + i) * 0.04,
            yOff * viewport.height,
            s.z * 1.2
          );
          dummy.scale.setScalar(s.size * fadeOut);
          dummy.updateMatrix();
          bMesh.setMatrixAt(i, dummy.matrix);
        }
        bMesh.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      <mesh position={[0, 0, -1.6]} material={backMat}>
        <planeGeometry args={[viewport.width * 1.3, viewport.height * 1.3]} />
      </mesh>
      <mesh position={[0, 0, 1.3]} material={frontMat}>
        <planeGeometry args={[viewport.width * 1.3, viewport.height * 1.3]} />
      </mesh>
      <instancedMesh
        ref={bubblesRef}
        args={[undefined, undefined, bubbleCount]}
        visible={false}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.45} />
      </instancedMesh>
    </group>
  );
}

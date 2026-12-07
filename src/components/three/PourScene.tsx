"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BEERS } from "@/data/beers";
import { useBeerStore } from "@/store/useBeerStore";
import { rig } from "@/lib/rig";

export function PourScene() {
  const active = useBeerStore((s) => s.active);
  const { viewport } = useThree();

  const groupRef = useRef<THREE.Group>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const poolRef = useRef<THREE.Mesh>(null);
  const carbRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Pint glass lathe profile (total height = 1.0, base at y = -0.5, rim at y = +0.5)
  const glassGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.5),
      new THREE.Vector2(0.24, -0.5),
      new THREE.Vector2(0.26, -0.44),
      new THREE.Vector2(0.25, -0.2),
      new THREE.Vector2(0.32, 0.25),
      new THREE.Vector2(0.335, 0.48),
      new THREE.Vector2(0.345, 0.5),
      new THREE.Vector2(0.325, 0.5),
      new THREE.Vector2(0.31, 0.25),
      new THREE.Vector2(0.23, -0.2),
      new THREE.Vector2(0.22, -0.42),
      new THREE.Vector2(0.0, -0.42),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  // Glass reflection-only premultiplied fresnel shader
  const glassMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uOpacity: { value: 1 },
      },
      vertexShader: `
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          float fres = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 2.6);
          float spec = pow(max(0.0, dot(reflect(-vViewDir, normalize(vNormalW)), normalize(vec3(0.4, 0.7, 0.5)))), 28.0);
          float alpha = clamp(fres * 0.68 + spec * 0.75 + 0.08, 0.0, 0.92) * uOpacity;
          vec3 col = mix(vec3(0.85, 0.92, 0.98), vec3(1.0), spec);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  const streamGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.85, 0),
      new THREE.Vector3(0.14, 0.62, 0),
      new THREE.Vector3(0.04, 0.15, 0),
      new THREE.Vector3(0.02, -0.36, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.026, 12, false);
  }, []);

  const seeds = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        x: Math.cos(i * 2.4) * (0.04 + (i % 5) * 0.038),
        z: Math.sin(i * 2.4) * (0.04 + (i % 5) * 0.038),
        y: ((i * 37) % 100) / 100,
        speed: 0.25 + ((i * 19) % 100) / 300,
      })),
    []
  );

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const vis = rig.glass > 0.01;
    g.visible = vis;
    if (!vis) return;

    const beer = BEERS[active];
    const t = state.clock.elapsedTime;
    const pour = rig.pour;

    const worldH = viewport.height * rig.glassH;
    const gx = rig.glassX * viewport.width;
    const gy = (rig.glassY - (1 - rig.glass) * 0.35) * viewport.height;

    g.position.set(gx, gy, 0.2);
    g.scale.setScalar(worldH);
    // Tilt 45° at start of pour, straighten up for the head
    const tilt =
      Math.sin(Math.min(1, pour * 1.4) * Math.PI) * 0.36 * (1 - Math.max(0, (pour - 0.65) / 0.35));
    g.rotation.set(0, 0, tilt);

    glassMat.uniforms.uOpacity.value = rig.glass;

    // Liquid fill
    const fill = Math.max(0.001, Math.min(0.84, pour * 0.92));
    if (liquidRef.current) {
      liquidRef.current.visible = fill > 0.02;
      liquidRef.current.scale.set(1, fill, 1);
      liquidRef.current.position.y = -0.42 + fill * 0.44;
      (liquidRef.current.material as THREE.MeshStandardMaterial).color.set(
        beer.colors.liquid
      );
    }

    // Foam head
    const head = Math.max(0, (pour - 0.15) / 0.85) * 0.14;
    if (foamRef.current) {
      foamRef.current.visible = head > 0.005;
      foamRef.current.scale.set(1, Math.max(0.01, head * 6), 1);
      foamRef.current.position.y = -0.42 + fill * 0.88 + head * 0.3;
      (foamRef.current.material as THREE.MeshStandardMaterial).color.set(
        beer.colors.foam
      );
    }

    // Stream
    if (streamRef.current) {
      const streamOn = pour > 0.05 && pour < 0.94;
      streamRef.current.visible = streamOn;
      if (streamOn) {
        (streamRef.current.material as THREE.MeshStandardMaterial).color.set(
          beer.colors.liquid
        );
        streamRef.current.scale.set(
          0.85 + Math.sin(t * 28) * 0.12,
          1,
          0.85 + Math.cos(t * 24) * 0.12
        );
      }
    }

    // Counter light pool
    if (poolRef.current) {
      poolRef.current.visible = fill > 0.05;
      poolRef.current.scale.setScalar(0.4 + fill * 0.9);
      (poolRef.current.material as THREE.MeshBasicMaterial).color.set(
        beer.colors.liquid
      );
      (poolRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.22 * fill * rig.glass;
    }

    // Carbonation strings
    if (carbRef.current) {
      carbRef.current.visible = fill > 0.15;
      if (carbRef.current.visible) {
        for (let i = 0; i < 48; i++) {
          const s = seeds[i];
          const py = -0.4 + (((s.y + t * s.speed) % 1) * fill * 0.84);
          dummy.position.set(s.x, py, s.z);
          dummy.scale.setScalar(0.009);
          dummy.updateMatrix();
          carbRef.current.setMatrixAt(i, dummy.matrix);
        }
        carbRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Pint glass */}
      <mesh geometry={glassGeo} material={glassMat} renderOrder={4} />

      {/* Liquid body */}
      <mesh ref={liquidRef} visible={false} renderOrder={2}>
        <cylinderGeometry args={[0.295, 0.22, 0.88, 32]} />
        <meshStandardMaterial
          color="#e58d22"
          roughness={0.18}
          metalness={0.04}
          transparent
          opacity={0.94}
        />
      </mesh>

      {/* Domed foam head */}
      <mesh ref={foamRef} visible={false} renderOrder={3}>
        <cylinderGeometry args={[0.31, 0.298, 0.12, 32]} />
        <meshStandardMaterial color="#fbf4e6" roughness={0.75} />
      </mesh>

      {/* Ballistic pour stream */}
      <mesh ref={streamRef} geometry={streamGeo} visible={false} renderOrder={2}>
        <meshStandardMaterial color="#e58d22" roughness={0.15} transparent opacity={0.92} />
      </mesh>

      {/* Carbonation strings */}
      <instancedMesh ref={carbRef} args={[undefined, undefined, 48]} visible={false}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
      </instancedMesh>

      {/* Counter light pool */}
      <mesh
        ref={poolRef}
        position={[0, -0.52, -0.05]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <circleGeometry args={[0.6, 32]} />
        <meshBasicMaterial color="#e58d22" transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

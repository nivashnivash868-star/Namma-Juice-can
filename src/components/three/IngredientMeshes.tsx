"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { IngredientKind } from "@/data/beers";

const geoCache = new Map<IngredientKind, THREE.BufferGeometry>();

export function getIngredientGeometry(kind: IngredientKind): THREE.BufferGeometry {
  const existing = geoCache.get(kind);
  if (existing) return existing;

  let geo: THREE.BufferGeometry;
  switch (kind) {
    case "hop": {
      const pts = [
        new THREE.Vector2(0, -0.5),
        new THREE.Vector2(0.3, -0.32),
        new THREE.Vector2(0.42, 0.0),
        new THREE.Vector2(0.28, 0.35),
        new THREE.Vector2(0.0, 0.55),
      ];
      geo = new THREE.LatheGeometry(pts, 10);
      break;
    }
    case "grapefruit":
    case "lime":
    case "lemon": {
      geo = new THREE.CylinderGeometry(0.45, 0.45, 0.16, 18);
      geo.rotateX(Math.PI * 0.5);
      break;
    }
    case "mango": {
      geo = new THREE.SphereGeometry(0.42, 18, 14);
      geo.scale(0.82, 1.18, 0.78);
      break;
    }
    case "bean": {
      geo = new THREE.SphereGeometry(0.38, 16, 12);
      geo.scale(0.75, 1.15, 0.65);
      break;
    }
    case "nib": {
      geo = new THREE.DodecahedronGeometry(0.34, 0);
      geo.scale(1.1, 0.75, 0.9);
      break;
    }
    case "oat": {
      geo = new THREE.SphereGeometry(0.34, 12, 10);
      geo.scale(1.1, 0.35, 0.7);
      break;
    }
    case "grain": {
      geo = new THREE.CapsuleGeometry(0.18, 0.44, 6, 10);
      break;
    }
    case "salt": {
      geo = new THREE.OctahedronGeometry(0.35, 0);
      break;
    }
    case "berry":
    case "kokum": {
      geo = new THREE.IcosahedronGeometry(0.38, 1);
      break;
    }
    case "leaf":
    default: {
      geo = new THREE.SphereGeometry(0.38, 12, 8);
      geo.scale(0.55, 1.25, 0.12);
      break;
    }
  }

  geoCache.set(kind, geo);
  return geo;
}

export function IngredientMesh({
  kind,
  color = "#7a9e3b",
  scale = 1,
}: {
  kind: IngredientKind;
  color?: string;
  scale?: number;
}) {
  const geo = useMemo(() => getIngredientGeometry(kind), [kind]);
  const isCitrus = kind === "grapefruit" || kind === "lime" || kind === "lemon";

  return (
    <group scale={scale}>
      <mesh geometry={geo} castShadow={false} receiveShadow={false}>
        <meshStandardMaterial
          color={color}
          roughness={kind === "salt" ? 0.18 : 0.52}
          metalness={kind === "salt" ? 0.1 : 0.02}
        />
      </mesh>
      {isCitrus && (
        <mesh scale={[0.84, 0.84, 1.06]}>
          <cylinderGeometry args={[0.45, 0.45, 0.16, 16]} />
          <meshStandardMaterial
            color="#fff7e6"
            roughness={0.6}
          />
        </mesh>
      )}
    </group>
  );
}

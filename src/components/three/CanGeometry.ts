import * as THREE from "three";

export interface CanGeometries {
  labelWall: THREE.BufferGeometry;
  shoulder: THREE.BufferGeometry;
  metal: THREE.BufferGeometry;
  tab: THREE.BufferGeometry;
}

/**
 * 500 ml aluminium can proportions:
 * Total height = 1.0 (from y = -0.5 to y = +0.5)
 * Body radius = 0.215
 * Label wall: y = -0.39 to +0.36
 * Shoulder + neck + bottom bevel: shoulder geometry
 * Lid + countersink + rim + base: metal geometry
 */
export function createCanGeometries(): CanGeometries {
  const segs = 64;
  const r = 0.215;

  // 1. Label wall cylinder (open-ended), rotated so u=0.5 faces +Z
  const labelWall = new THREE.CylinderGeometry(r, r, 0.75, segs, 1, true);
  // Three.js CylinderGeometry starts at angle 0 (+Z) and wraps around.
  // Rotating Y by -Math.PI places u=0.5 at +Z!
  labelWall.rotateY(Math.PI);
  labelWall.translate(0, -0.015, 0);

  // 2. Shoulder + bottom taper
  const shoulderPts = [
    new THREE.Vector2(r, 0.36),
    new THREE.Vector2(r * 0.96, 0.405),
    new THREE.Vector2(r * 0.87, 0.455),
    new THREE.Vector2(r * 0.84, 0.48),
  ];
  const shoulderTop = new THREE.LatheGeometry(shoulderPts, segs);

  const baseBevelPts = [
    new THREE.Vector2(r * 0.84, -0.48),
    new THREE.Vector2(r * 0.96, -0.43),
    new THREE.Vector2(r, -0.39),
  ];
  const shoulderBottom = new THREE.LatheGeometry(baseBevelPts, segs);
  const shoulder = mergeSimpleGeometries([shoulderTop, shoulderBottom]);

  // 3. Metal: lid rim, countersink, inner lid, bottom base
  const lidPts = [
    new THREE.Vector2(0.0, 0.47),
    new THREE.Vector2(r * 0.72, 0.47),
    new THREE.Vector2(r * 0.78, 0.498),
    new THREE.Vector2(r * 0.84, 0.498),
    new THREE.Vector2(r * 0.84, 0.48),
  ];
  const lidGeo = new THREE.LatheGeometry(lidPts, segs);

  const bottomPts = [
    new THREE.Vector2(0.0, -0.46),
    new THREE.Vector2(r * 0.68, -0.46),
    new THREE.Vector2(r * 0.8, -0.5),
    new THREE.Vector2(r * 0.84, -0.48),
  ];
  const bottomGeo = new THREE.LatheGeometry(bottomPts, segs);
  const metal = mergeSimpleGeometries([lidGeo, bottomGeo]);

  // 4. Pull tab on top of lid
  const tab = new THREE.BoxGeometry(0.048, 0.008, 0.095);
  tab.translate(0, 0.484, 0.018);

  return { labelWall, shoulder, metal, tab };
}

function mergeSimpleGeometries(
  geos: THREE.BufferGeometry[]
): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;

  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
    totalIndices += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of nonIndexed) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    positions.set(pos.array as Float32Array, offset * 3);
    if (norm) normals.set(norm.array as Float32Array, offset * 3);
    if (uv) uvs.set(uv.array as Float32Array, offset * 2);
    offset += pos.count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return merged;
}

export function createBrushedRoughnessMap(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#555";
  ctx.fillRect(0, 0, 256, 64);
  for (let y = 0; y < 64; y++) {
    const v = 65 + Math.floor(((y * 37) % 19) * 2.5);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, "rgba(22, 18, 14, 0.42)");
  grad.addColorStop(0.55, "rgba(22, 18, 14, 0.14)");
  grad.addColorStop(1, "rgba(22, 18, 14, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

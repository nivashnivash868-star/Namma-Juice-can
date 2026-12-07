import * as THREE from "three";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CondensationMaps {
  coverageMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
}

export function generateCondensationMaps(size = 512): CondensationMaps {
  const rand = mulberry32(202604);

  const covCanvas = document.createElement("canvas");
  covCanvas.width = size;
  covCanvas.height = size;
  const covCtx = covCanvas.getContext("2d")!;

  const normCanvas = document.createElement("canvas");
  normCanvas.width = size;
  normCanvas.height = size;
  const normCtx = normCanvas.getContext("2d")!;

  // Base mist in coverage R channel
  covCtx.fillStyle = "rgb(55, 0, 0)";
  covCtx.fillRect(0, 0, size, size);

  // Neutral normal
  normCtx.fillStyle = "rgb(128, 128, 255)";
  normCtx.fillRect(0, 0, size, size);

  // Four size passes of beads
  const passes = [
    { count: 16, rMin: 7, rMax: 12 },
    { count: 55, rMin: 4, rMax: 7 },
    { count: 180, rMin: 2, rMax: 4 },
    { count: 420, rMin: 0.9, rMax: 2 },
  ];

  const drawBead = (x: number, y: number, r: number) => {
    // Dry halo in mist
    covCtx.fillStyle = "rgb(12, 0, 0)";
    covCtx.beginPath();
    covCtx.arc(x, y, r * 1.55, 0, Math.PI * 2);
    covCtx.fill();

    // Bead coverage in G channel
    covCtx.fillStyle = "rgb(12, 235, 0)";
    covCtx.beginPath();
    covCtx.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2);
    covCtx.fill();

    // Spherical normal gradient
    const grad = normCtx.createRadialGradient(
      x - r * 0.3,
      y - r * 0.3,
      r * 0.1,
      x,
      y,
      r
    );
    grad.addColorStop(0, "rgb(110, 110, 255)");
    grad.addColorStop(0.65, "rgb(155, 165, 240)");
    grad.addColorStop(1, "rgb(128, 128, 255)");
    normCtx.fillStyle = grad;
    normCtx.beginPath();
    normCtx.arc(x, y, r, 0, Math.PI * 2);
    normCtx.fill();
  };

  for (const pass of passes) {
    for (let i = 0; i < pass.count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = pass.rMin + rand() * (pass.rMax - pass.rMin);
      drawBead(x, y, r);
      if (x < r * 2) drawBead(x + size, y, r);
      if (x > size - r * 2) drawBead(x - size, y, r);
    }
  }

  // Nine runners sliding down
  for (let r = 0; r < 9; r++) {
    const rx = rand() * size;
    const y0 = rand() * size * 0.35;
    const y1 = y0 + size * (0.35 + rand() * 0.35);
    covCtx.fillStyle = "rgb(8, 0, 0)";
    covCtx.fillRect(rx - 4, y0, 8, y1 - y0);
    drawBead(rx, y1, 7 + rand() * 4);
  }

  const coverageMap = new THREE.CanvasTexture(covCanvas);
  coverageMap.wrapS = THREE.RepeatWrapping;
  coverageMap.wrapT = THREE.ClampToEdgeWrapping;
  coverageMap.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.needsUpdate = true;

  return { coverageMap, normalMap };
}

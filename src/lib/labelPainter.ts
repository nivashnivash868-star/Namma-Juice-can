import * as THREE from "three";
import { Beer, BEERS, IngredientKind } from "@/data/beers";
import { labelLineMetrics } from "./rig";

const LABEL_W = 2048;
const LABEL_H = 1316;

function drawIngredientVector(
  ctx: CanvasRenderingContext2D,
  kind: IngredientKind,
  cx: number,
  cy: number,
  r: number,
  color?: string
) {
  ctx.save();
  ctx.translate(cx, cy);

  switch (kind) {
    case "hop": {
      ctx.fillStyle = color ?? "#5f8c3a";
      for (let row = -2; row <= 2; row++) {
        const w = r * (0.7 - Math.abs(row) * 0.12);
        const y = row * r * 0.24;
        ctx.beginPath();
        ctx.ellipse(-w * 0.3, y, w * 0.48, r * 0.24, -0.3, 0, Math.PI * 2);
        ctx.ellipse(w * 0.3, y, w * 0.48, r * 0.24, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#2d4818";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }
    case "grapefruit":
    case "lime":
    case "lemon": {
      const rind =
        kind === "grapefruit"
          ? "#ff7a45"
          : kind === "lime"
            ? "#4ca634"
            : "#f5c71a";
      const flesh =
        kind === "grapefruit"
          ? "#ef4b42"
          : kind === "lime"
            ? "#8ee04e"
            : "#ffe766";
      ctx.fillStyle = rind;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff8ee";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flesh;
      for (let i = 0; i < 8; i++) {
        const a0 = (i * Math.PI) / 4 + 0.06;
        const a1 = ((i + 1) * Math.PI) / 4 - 0.06;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.62, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "mango": {
      ctx.fillStyle = color ?? "#ff9d2e";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.62, r * 0.82, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff5e36";
      ctx.beginPath();
      ctx.ellipse(-r * 0.14, -r * 0.16, r * 0.32, r * 0.45, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4b7c2c";
      ctx.beginPath();
      ctx.ellipse(r * 0.25, -r * 0.65, r * 0.24, r * 0.1, 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "bean": {
      ctx.fillStyle = color ?? "#4a2c18";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.56, r * 0.76, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1c0e06";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.12, -r * 0.65);
      ctx.quadraticCurveTo(r * 0.18, 0, -r * 0.05, r * 0.65);
      ctx.stroke();
      break;
    }
    case "kokum":
    case "berry": {
      ctx.fillStyle = color ?? "#7b1e4a";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4c0f2d";
      ctx.beginPath();
      ctx.arc(-r * 0.15, -r * 0.15, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "salt": {
      ctx.fillStyle = color ?? "#f9a8d4";
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillRect(-r * 0.18, -r * 0.55, r * 0.36, r * 0.36);
        ctx.restore();
      }
      break;
    }
    default: {
      ctx.fillStyle = color ?? "#d4a656";
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(-r * 0.22, i * r * 0.22, r * 0.24, r * 0.12, -0.5, 0, Math.PI * 2);
        ctx.ellipse(r * 0.22, i * r * 0.22, r * 0.24, r * 0.12, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawMotif(ctx: CanvasRenderingContext2D, beer: Beer, w: number, h: number) {
  ctx.save();
  switch (beer.motif) {
    case "flames": {
      // Orange sunrays from center
      ctx.fillStyle = "rgba(255, 145, 36, 0.28)";
      const rays = 16;
      for (let i = 0; i < rays; i++) {
        const a0 = (i / rays) * Math.PI * 2;
        const a1 = a0 + Math.PI / rays;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.52);
        ctx.lineTo(w * 0.5 + Math.cos(a0) * w, h * 0.52 + Math.sin(a0) * w);
        ctx.lineTo(w * 0.5 + Math.cos(a1) * w, h * 0.52 + Math.sin(a1) * w);
        ctx.closePath();
        ctx.fill();
      }
      // Integer-repeating dark flame strip at bottom
      const count = 16;
      const step = w / count;
      ctx.fillStyle = "#3c0c05";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < count; i++) {
        const x0 = i * step;
        ctx.quadraticCurveTo(x0 + step * 0.25, h - 220, x0 + step * 0.5, h - 120);
        ctx.quadraticCurveTo(x0 + step * 0.75, h - 260, x0 + step, h - 80);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "waves": {
      const count = 8;
      const step = w / count;
      for (let band = 0; band < 4; band++) {
        ctx.fillStyle = band % 2 === 0 ? "rgba(255,255,255,0.16)" : "rgba(12,30,79,0.3)";
        const baseY = h * (0.25 + band * 0.18);
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        for (let i = 0; i < count; i++) {
          const x = i * step;
          ctx.bezierCurveTo(
            x + step * 0.33,
            baseY - 55,
            x + step * 0.66,
            baseY + 55,
            x + step,
            baseY
          );
        }
        ctx.lineTo(w, baseY + 90);
        ctx.lineTo(0, baseY + 90);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "stars": {
      ctx.fillStyle = "rgba(201, 150, 47, 0.35)";
      const cols = 16;
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = ((c + (r % 2) * 0.5) / cols) * w;
          const sy = ((r + 0.5) / rows) * h;
          const sr = ((c * 7 + r * 13) % 4) * 3 + 4;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "rays": {
      ctx.fillStyle = "rgba(210, 82, 0, 0.18)";
      const rays = 20;
      for (let i = 0; i < rays; i++) {
        const a0 = (i / rays) * Math.PI * 2;
        const a1 = a0 + Math.PI / rays;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.5);
        ctx.lineTo(w * 0.5 + Math.cos(a0) * w, h * 0.5 + Math.sin(a0) * w);
        ctx.lineTo(w * 0.5 + Math.cos(a1) * w, h * 0.5 + Math.sin(a1) * w);
        ctx.closePath();
        ctx.fill();
      }
      // Horizon stripes
      ctx.fillStyle = "rgba(146, 64, 14, 0.25)";
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(0, h * (0.76 + i * 0.055), w, 18);
      }
      break;
    }
    case "halftone": {
      ctx.fillStyle = "rgba(244, 63, 94, 0.26)";
      const cols = 32;
      const rows = 18;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rad = 4 + (r / rows) * 16;
          ctx.beginPath();
          ctx.arc((c / cols) * w, (r / rows) * h, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "rings": {
      ctx.strokeStyle = "rgba(244, 114, 182, 0.28)";
      ctx.lineWidth = 10;
      const centres = [0.25, 0.5, 0.75];
      for (const cxFrac of centres) {
        for (let r = 120; r <= 480; r += 90) {
          ctx.beginPath();
          ctx.arc(w * cxFrac, h * 0.5, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      break;
    }
  }
  ctx.restore();
}

function drawBackPanelAt(
  ctx: CanvasRenderingContext2D,
  beer: Beer,
  cx: number,
  h: number,
  scale: number
) {
  ctx.save();
  ctx.translate(cx, 0);
  ctx.scale(scale, scale);

  const ink = beer.id === "nightjar" ? "#f2ece1" : "#16120e";
  const panelW = 540;

  // Header
  ctx.fillStyle = ink;
  ctx.font = '800 32px "Big Shoulders Display", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("NAMMA JUICE CAN", 0, 290);

  ctx.font = '600 18px "Inter Tight", sans-serif';
  ctx.fillText("BREWED & CANNED IN BENGALURU", 0, 326);
  labelLineMetrics.headerY = 308 / LABEL_H;

  // Rule
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-panelW * 0.42, 355);
  ctx.lineTo(panelW * 0.42, 355);
  ctx.stroke();

  // Description in Instrument Serif italic
  ctx.font = 'italic 30px "Instrument Serif", Georgia, serif';
  ctx.textAlign = "left";
  const words = beer.description.split(" ");
  const maxW = panelW * 0.84;
  let line = "";
  let y = 420;
  const lineH = 44;
  labelLineMetrics.descStartY = (y - 24) / LABEL_H;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, -maxW / 2, y);
      line = word;
      y += lineH;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, -maxW / 2, y);
    y += lineH;
  }
  labelLineMetrics.descEndY = (y + 10) / LABEL_H;

  // Spec table
  const specY = Math.max(y + 55, 860);
  labelLineMetrics.specY = specY / LABEL_H;

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-panelW * 0.42, specY - 36);
  ctx.lineTo(panelW * 0.42, specY - 36);
  ctx.stroke();

  const cols = [
    { label: "PURE", val: beer.abv, x: -panelW * 0.28 },
    { label: "CRAFT", val: beer.ibu, x: 0 },
    { label: "SERVE", val: `${beer.serveTemp}°C`, x: panelW * 0.28 },
  ];
  ctx.textAlign = "center";
  for (const c of cols) {
    ctx.font = '700 18px "Inter Tight", sans-serif';
    ctx.fillText(c.label, c.x, specY);
    ctx.font = '800 38px "Big Shoulders Display", sans-serif';
    ctx.fillText(c.val, c.x, specY + 42);
  }

  // Barcode
  const bcY = specY + 86;
  const bcW = 240;
  ctx.fillStyle = ink;
  for (let i = 0; i < 36; i++) {
    const barW = ((i * 17 + beer.name.length) % 4) * 1.6 + 2;
    const bx = -bcW / 2 + i * (bcW / 36);
    ctx.fillRect(bx, bcY, barW, 56);
  }

  ctx.restore();
}

export function paintBeerLabel(
  beer: Beer,
  isPhone: boolean
): THREE.CanvasTexture {
  const scale = isPhone ? 0.62 : 1;
  const w = Math.round(LABEL_W * scale);
  const h = Math.round(LABEL_H * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // 1. Flat field colour
  ctx.fillStyle = beer.colors.can;
  ctx.fillRect(0, 0, w, h);

  // 2. Integer-repeating motif
  drawMotif(ctx, beer, w, h);

  // 3. Front centre (x = w/2)
  const cx = w * 0.5;
  const isDarkCan = beer.id === "nightjar";
  const ink = isDarkCan ? "#f2ece1" : "#16120e";

  ctx.save();
  ctx.scale(scale, scale);

  // Top NAMMA JUICE CAN with flanking rules
  ctx.fillStyle = ink;
  ctx.font = '800 40px "Big Shoulders Display", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("NAMMA JUICE CAN", LABEL_W * 0.5, 195);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(LABEL_W * 0.5 - 280, 180);
  ctx.lineTo(LABEL_W * 0.5 - 165, 180);
  ctx.moveTo(LABEL_W * 0.5 + 165, 180);
  ctx.lineTo(LABEL_W * 0.5 + 280, 180);
  ctx.stroke();

  // Big circular badge (~520px wide)
  const badgeY = 580;
  ctx.fillStyle = isDarkCan ? "#241d18" : "#f2ece1";
  ctx.beginPath();
  ctx.arc(LABEL_W * 0.5, badgeY, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = isDarkCan ? "#c9962f" : "#16120e";
  ctx.stroke();

  // Ingredient art inside badge
  drawIngredientVector(
    ctx,
    beer.ingredients[0].kind,
    LABEL_W * 0.5,
    badgeY,
    200,
    beer.ingredients[0].color
  );

  // Beer name fitted to 560px over solid offset shadow
  ctx.font = '900 175px "Big Shoulders Display", sans-serif';
  const measured = ctx.measureText(beer.canWord).width;
  const fitScale = Math.min(1, 560 / Math.max(1, measured));
  ctx.save();
  ctx.translate(LABEL_W * 0.5, 1020);
  ctx.scale(fitScale, fitScale);
  ctx.textAlign = "center";
  // Offset shadow
  ctx.fillStyle = isDarkCan ? "#c9962f" : "#16120e";
  ctx.fillText(beer.canWord, 10, 10);
  // Foreground fill
  ctx.fillStyle = isDarkCan ? "#f2ece1" : "#fff9ef";
  ctx.fillText(beer.canWord, 0, 0);
  ctx.restore();

  // Style subtitle
  ctx.fillStyle = ink;
  ctx.font = 'italic 38px "Instrument Serif", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText(beer.style, LABEL_W * 0.5, 1088);

  // 4. Back panel drawn twice at seam (x=0 and x=LABEL_W)
  ctx.restore();
  drawBackPanelAt(ctx, beer, 0, h, scale);
  drawBackPanelAt(ctx, beer, w, h, scale);

  // 5. Fine print grain
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 900; i++) {
    const gx = ((i * 7919) % 1000) * 0.001 * w;
    const gy = ((i * 6271) % 1000) * 0.001 * h;
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function paintAllLabelsOnePerFrame(
  isPhone: boolean,
  onOne: (index: number, tex: THREE.CanvasTexture) => void,
  onDone: () => void
) {
  let idx = 0;
  let raf = 0;
  const step = () => {
    if (idx >= BEERS.length) {
      onDone();
      return;
    }
    const tex = paintBeerLabel(BEERS[idx], isPhone);
    onOne(idx, tex);
    idx++;
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

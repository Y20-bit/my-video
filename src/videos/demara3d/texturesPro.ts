import * as THREE from "three";

/** Deterministic PRNG so every frame across 16 parallel chunks renders identically. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function finalize(
  canvas: HTMLCanvasElement,
  rx = 1,
  ry = 1,
  srgb = false,
  repeat = true,
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeat) t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

export interface PBRSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

function packSet(
  ac: HTMLCanvasElement,
  bc: HTMLCanvasElement,
  rc: HTMLCanvasElement,
  rx = 1,
  ry = 1,
): PBRSet {
  const map = finalize(ac, rx, ry, true);
  const bumpMap = finalize(bc, rx, ry, false);
  const roughnessMap = finalize(rc, rx, ry, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/** 1024px heavily detailed painted warship steel with lap joints, chipped paint, rust & salt streaks. */
export function makeSteelPlate1024(baseHex = "#3d5975", rx = 2, ry = 1.2, seed = 1951): PBRSet {
  const s = 1024;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(seed);

  a.fillStyle = baseHex;
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#989898";
  r.fillRect(0, 0, s, s);

  // Macro mottled repaint clouds
  for (let i = 0; i < 1100; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const rad = 18 + rng() * 96;
    const dark = rng() > 0.48;
    a.fillStyle = dark ? "rgba(14,24,36,0.09)" : "rgba(116,148,178,0.08)";
    a.beginPath();
    a.arc(x, y, rad, 0, Math.PI * 2);
    a.fill();
    const rv = Math.floor(110 + rng() * 92);
    r.fillStyle = `rgba(${rv},${rv},${rv},0.16)`;
    r.beginPath();
    r.arc(x, y, rad * 0.85, 0, Math.PI * 2);
    r.fill();
  }

  // Fine orange-peel brush & marine paint grain
  for (let i = 0; i < 16000; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const bv = Math.floor(106 + rng() * 46);
    b.fillStyle = `rgba(${bv},${bv},${bv},0.32)`;
    b.fillRect(x, y, 2, 2);
    if (rng() > 0.65) {
      a.fillStyle = rng() > 0.5 ? "rgba(10,16,24,0.12)" : "rgba(145,168,188,0.08)";
      a.fillRect(x, y, 2, 2);
    }
  }

  // Welded horizontal & vertical panel grid + tiny dimple rivets
  a.strokeStyle = "rgba(12,20,30,0.52)";
  a.lineWidth = 4;
  b.strokeStyle = "rgba(38,38,38,0.85)";
  b.lineWidth = 5;
  r.strokeStyle = "rgba(210,210,210,0.8)";
  r.lineWidth = 5;
  for (const pos of [0, 512]) {
    a.beginPath(); a.moveTo(0, pos + 2); a.lineTo(s, pos + 2); a.stroke();
    a.beginPath(); a.moveTo(pos + 2, 0); a.lineTo(pos + 2, s); a.stroke();
    b.beginPath(); b.moveTo(0, pos + 2); b.lineTo(s, pos + 2); b.stroke();
    b.beginPath(); b.moveTo(pos + 2, 0); b.lineTo(pos + 2, s); b.stroke();
    r.beginPath(); r.moveTo(0, pos + 2); r.lineTo(s, pos + 2); r.stroke();
    r.beginPath(); r.moveTo(pos + 2, 0); r.lineTo(pos + 2, s); r.stroke();

    // Seam rivet dots
    for (let k = 16; k < s; k += 32) {
      for (const [rxp, ryp] of [
        [k, pos + 14],
        [pos + 14, k],
      ]) {
        a.fillStyle = "rgba(18,28,40,0.45)";
        a.beginPath(); a.arc(rxp, ryp, 4.2, 0, Math.PI * 2); a.fill();
        a.fillStyle = "rgba(128,158,184,0.28)";
        a.beginPath(); a.arc(rxp - 1.2, ryp - 1.2, 2.0, 0, Math.PI * 2); a.fill();
        b.fillStyle = "#c8c8c8";
        b.beginPath(); b.arc(rxp, ryp, 4.5, 0, Math.PI * 2); b.fill();
      }
    }
  }

  // Subtle vertical rain/salt grime + rust bleeds near seams
  for (let i = 0; i < 85; i++) {
    const x = rng() * s;
    const len = 48 + rng() * 260;
    const y = rng() > 0.45 ? rng() * (s - len) : (rng() > 0.5 ? 6 : 518);
    const rust = rng() > 0.72;
    const g = a.createLinearGradient(x, y, x, y + len);
    g.addColorStop(0, rust ? "rgba(88,46,24,0.28)" : "rgba(14,20,28,0.22)");
    g.addColorStop(1, "rgba(14,20,28,0)");
    a.fillStyle = g;
    a.fillRect(x, y, 2 + rng() * 8, len);
  }

  return packSet(ac, bc, rc, rx, ry);
}

/** 1024px wet diamond-plate steel ship deck with reflective puddle roughness patches. */
export function makeWetDeckPlate1024(rx = 4, ry = 4): PBRSet {
  const s = 1024;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(8051);

  a.fillStyle = "#223140";
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#707070";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#969696";
  r.fillRect(0, 0, s, s);

  // Diamond checker raised lugs
  const step = 32;
  for (let y = 0; y < s; y += step) {
    for (let x = 0; x < s; x += step) {
      const horiz = ((x / step) + (y / step)) % 2 === 0;
      const cx = x + step * 0.5;
      const cy = y + step * 0.5;
      b.save();
      b.translate(cx, cy);
      b.rotate(horiz ? Math.PI / 4 : -Math.PI / 4);
      b.fillStyle = "#d4d4d4";
      b.beginPath(); b.ellipse(0, 0, 10, 3.4, 0, 0, Math.PI * 2); b.fill();
      b.restore();

      a.save();
      a.translate(cx, cy);
      a.rotate(horiz ? Math.PI / 4 : -Math.PI / 4);
      a.fillStyle = "rgba(92,118,142,0.22)";
      a.beginPath(); a.ellipse(0, 0, 9.5, 3.0, 0, 0, Math.PI * 2); a.fill();
      a.restore();
    }
  }

  // Glossy dark rainwater puddles (roughness ~0.08–0.18!)
  for (let i = 0; i < 18; i++) {
    const px = rng() * s;
    const py = rng() * s;
    const rad = 60 + rng() * 165;
    const rg = r.createRadialGradient(px, py, rad * 0.1, px, py, rad);
    rg.addColorStop(0, "rgba(22,22,22,0.92)");
    rg.addColorStop(0.7, "rgba(44,44,44,0.65)");
    rg.addColorStop(1, "rgba(150,150,150,0)");
    r.fillStyle = rg;
    r.beginPath(); r.arc(px, py, rad, 0, Math.PI * 2); r.fill();

    const ag = a.createRadialGradient(px, py, 0, px, py, rad);
    ag.addColorStop(0, "rgba(10,16,24,0.45)");
    ag.addColorStop(1, "rgba(10,16,24,0)");
    a.fillStyle = ag;
    a.beginPath(); a.arc(px, py, rad, 0, Math.PI * 2); a.fill();
  }

  return packSet(ac, bc, rc, rx, ry);
}

/** 1024px rich oiled walnut/oak wood (desk, paneling, planked ship floor). */
export function makeWood1024(planks: boolean, baseRgb: [number, number, number], rx = 1, ry = 1, seed = 4411): PBRSet {
  const s = 1024;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(seed);

  a.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = planks ? "#848484" : "#565656";
  r.fillRect(0, 0, s, s);

  const count = planks ? 8 : 1;
  const pH = s / count;
  for (let p = 0; p < count; p++) {
    const y0 = p * pH;
    const d = (rng() - 0.5) * 20;
    a.fillStyle = `rgb(${Math.max(12, Math.min(240, baseRgb[0] + d))},${Math.max(10, Math.min(230, baseRgb[1] + d * 0.72))},${Math.max(8, Math.min(220, baseRgb[2] + d * 0.52))})`;
    a.fillRect(0, y0, s, pH);

    // Dense cathedral fibers & fine pores
    const fibers = planks ? 80 : 320;
    for (let g = 0; g < fibers; g++) {
      const gy = y0 + rng() * pH;
      const dark = rng() > 0.36;
      a.strokeStyle = dark
        ? `rgba(18,9,4,${0.12 + rng() * 0.24})`
        : `rgba(${Math.min(255, baseRgb[0] + 64)},${Math.min(255, baseRgb[1] + 44)},${Math.min(255, baseRgb[2] + 24)},${0.07 + rng() * 0.14})`;
      a.lineWidth = 0.9 + rng() * 3.0;
      a.beginPath();
      const amp = 1.5 + rng() * 8.5;
      const freq = 0.005 + rng() * 0.014;
      const ph = rng() * Math.PI * 2;
      for (let x = 0; x <= s; x += 20) {
        const y = gy + Math.sin(x * freq + ph) * amp;
        if (x === 0) a.moveTo(x, y);
        else a.lineTo(x, y);
      }
      a.stroke();

      const bv = dark ? 92 : 154;
      b.strokeStyle = `rgba(${bv},${bv},${bv},0.26)`;
      b.lineWidth = 1.2;
      b.stroke();
      const rv = dark ? 116 : 64;
      r.strokeStyle = `rgba(${rv},${rv},${rv},0.22)`;
      r.lineWidth = 2.0;
      r.stroke();
    }

    // Subtle knots
    if (rng() > 0.3) {
      const kx = 80 + rng() * (s - 160);
      const ky = y0 + pH * (0.24 + rng() * 0.52);
      for (let kr = 3; kr < 28; kr += 4) {
        a.strokeStyle = "rgba(18,9,4,0.22)";
        a.lineWidth = 1.6;
        a.beginPath(); a.ellipse(kx, ky, kr * 2.5, kr * 0.72, 0, 0, Math.PI * 2); a.stroke();
      }
    }

    if (planks) {
      a.fillStyle = "rgba(8,4,2,0.82)";
      a.fillRect(0, y0, s, 4);
      b.fillStyle = "rgba(16,16,16,0.92)";
      b.fillRect(0, y0, s, 5);
      r.fillStyle = "rgba(220,220,220,0.9)";
      r.fillRect(0, y0, s, 5);
    }
  }

  return packSet(ac, bc, rc, rx, ry);
}

/** 1024px brushed aged marine brass with crevice tarnish & micro-scratches. */
export function makeBrass1024(): PBRSet {
  const s = 1024;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(9901);

  a.fillStyle = "#d9ad60";
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#5c5c5c";
  r.fillRect(0, 0, s, s);

  for (let i = 0; i < 420; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const rad = 14 + rng() * 68;
    a.fillStyle = rng() > 0.45 ? "rgba(86,58,20,0.12)" : "rgba(235,198,120,0.09)";
    a.beginPath(); a.arc(x, y, rad, 0, Math.PI * 2); a.fill();
    const rv = Math.floor(54 + rng() * 98);
    r.fillStyle = `rgba(${rv},${rv},${rv},0.16)`;
    r.beginPath(); r.arc(x, y, rad * 0.85, 0, Math.PI * 2); r.fill();
  }
  for (let i = 0; i < 3400; i++) {
    const y = rng() * s;
    const x = rng() * s;
    const len = 28 + rng() * 180;
    const hi = rng() > 0.5;
    b.strokeStyle = hi ? "rgba(166,166,166,0.18)" : "rgba(92,92,92,0.18)";
    b.lineWidth = 1;
    b.beginPath(); b.moveTo(x, y); b.lineTo(x + len, y); b.stroke();
    r.strokeStyle = hi ? "rgba(52,52,52,0.18)" : "rgba(124,124,124,0.15)";
    r.beginPath(); r.moveTo(x, y); r.lineTo(x + len, y); r.stroke();
  }
  return packSet(ac, bc, rc, 1, 1);
}

/** 1024px hospital/infirmary glazed ceramic tile wall with aged grout. */
export function makeHospitalTile1024(rx = 3, ry = 1.6): PBRSet {
  const s = 1024;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(19514);

  a.fillStyle = "#c4d1ca"; // classic 1951 seafoam-white surgical ceramic
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#9c9c9c";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#3c3c3c"; // glossy ceramic tile face
  r.fillRect(0, 0, s, s);

  const n = 8;
  const tw = s / n;
  for (let ty = 0; ty < n; ty++) {
    for (let tx = 0; tx < n; tx++) {
      const sh = Math.floor((rng() - 0.5) * 10);
      a.fillStyle = `rgb(${188 + sh},${202 + sh},${196 + sh})`;
      a.fillRect(tx * tw + 4, ty * tw + 4, tw - 8, tw - 8);
      if (rng() > 0.72) {
        a.fillStyle = "rgba(86,98,92,0.045)";
        a.beginPath(); a.arc(tx * tw + rng() * tw, ty * tw + rng() * tw, 24 + rng() * 32, 0, Math.PI * 2); a.fill();
      }
      // Subtle realistic aged grout
      a.strokeStyle = "rgba(92,106,100,0.38)";
      a.lineWidth = 4;
      a.strokeRect(tx * tw + 2, ty * tw + 2, tw - 4, tw - 4);
      b.strokeStyle = "#484848";
      b.lineWidth = 5;
      b.strokeRect(tx * tw + 2, ty * tw + 2, tw - 4, tw - 4);
      r.strokeStyle = "#c8c8c8";
      r.lineWidth = 5;
      r.strokeRect(tx * tw + 2, ty * tw + 2, tw - 4, tw - 4);
    }
  }
  return packSet(ac, bc, rc, rx, ry);
}

/** 1024px weathered poured prison concrete with cracks, moisture stains & pitting. */
export function makeConcrete1024(hex = "#5d6166", rx = 2.5, ry = 1.6, seed = 1955): PBRSet {
  const s = 1024;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(seed);

  a.fillStyle = hex;
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#c8c8c8";
  r.fillRect(0, 0, s, s);

  // Soft painterly concrete variation (subtle, never cave-muddy)
  for (let i = 0; i < 650; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const rad = 22 + rng() * 110;
    const dark = rng() > 0.48;
    a.fillStyle = dark ? "rgba(24,26,28,0.042)" : "rgba(195,198,194,0.038)";
    a.beginPath(); a.arc(x, y, rad, 0, Math.PI * 2); a.fill();
    const rv = Math.floor(155 + rng() * 80);
    r.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    r.beginPath(); r.arc(x, y, rad * 0.8, 0, Math.PI * 2); r.fill();
  }
  for (let i = 0; i < 18000; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const bv = Math.floor(72 + rng() * 112);
    b.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    b.fillRect(x, y, 2, 2);
  }
  // Formwork seams & hairline cracks
  a.strokeStyle = "rgba(28,30,32,0.42)";
  a.lineWidth = 4;
  for (const y of [0, 340, 680]) {
    a.beginPath(); a.moveTo(0, y); a.lineTo(s, y); a.stroke();
  }
  for (let c = 0; c < 6; c++) {
    let cx = rng() * s;
    let cy = rng() * s;
    a.strokeStyle = "rgba(22,22,22,0.38)";
    a.lineWidth = 1.5;
    b.strokeStyle = "rgba(32,32,32,0.7)";
    b.lineWidth = 2;
    a.beginPath(); b.beginPath();
    a.moveTo(cx, cy); b.moveTo(cx, cy);
    for (let st = 0; st < 14; st++) {
      cx += (rng() - 0.5) * 48;
      cy += rng() * 32;
      a.lineTo(cx, cy); b.lineTo(cx, cy);
    }
    a.stroke(); b.stroke();
  }
  return packSet(ac, bc, rc, rx, ry);
}

/** Cross-woven linen/wool cloth PBR set (books, wool blankets, surgical drapes). */
export function makeCloth512(hex: string, rx = 3, ry = 3): PBRSet {
  const s = 512;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(hex.length * 419 + hex.charCodeAt(1));
  a.fillStyle = hex;
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#e4e4e4";
  r.fillRect(0, 0, s, s);

  for (let y = 0; y < s; y += 3) {
    a.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.085)";
    a.fillRect(0, y, s, 1.5);
    b.fillStyle = y % 6 === 0 ? "rgba(170,170,170,0.45)" : "rgba(92,92,92,0.45)";
    b.fillRect(0, y, s, 1.5);
  }
  for (let x = 0; x < s; x += 3) {
    a.fillStyle = x % 6 === 0 ? "rgba(255,255,255,0.038)" : "rgba(0,0,0,0.075)";
    a.fillRect(x, 0, 1.5, s);
    b.fillStyle = x % 6 === 0 ? "rgba(162,162,162,0.35)" : "rgba(96,96,96,0.35)";
    b.fillRect(x, 0, 1.5, s);
  }
  for (let i = 0; i < 240; i++) {
    a.fillStyle = rng() > 0.5 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.04)";
    a.beginPath(); a.arc(rng() * s, rng() * s, 8 + rng() * 24, 0, Math.PI * 2); a.fill();
  }
  return packSet(ac, bc, rc, rx, ry);
}

/** Stacked cream book page-edge striations. */
export function makePageEdgeTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rng = mulberry32(2027);
  ctx.fillStyle = "#cdc0a6";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 178 + Math.floor(rng() * 44);
    ctx.fillStyle = `rgb(${shade},${shade - 10},${shade - 32})`;
    ctx.fillRect(0, y, 256, 1.5);
  }
  return finalize(c, 2, 1, true);
}

/** Crisp 1951 documentary prop document texture factory. */
export function makePropDocTex(kind: "dossier" | "telegram" | "life_mag" | "xray" | "typewriter" | "clipboard" | "frosted_door"): THREE.CanvasTexture {
  const w = 1024;
  const h = kind === "telegram" ? 640 : kind === "frosted_door" ? 1024 : 1320;
  const [c, ctx] = makeCanvas(w, h);

  if (kind === "dossier") {
    ctx.fillStyle = "#e6dcc2";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2b2620";
    ctx.lineWidth = 4;
    ctx.strokeRect(54, 54, w - 108, h - 108);
    ctx.fillStyle = "#1f1c18";
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillText("ROYAL CANADIAN NAVY", 96, 140);
    ctx.font = "26px monospace";
    ctx.fillStyle = "#5c5347";
    ctx.fillText("MEDICAL CORPS · OFFICER FILE #1951-044", 96, 190);
    ctx.fillRect(96, 214, w - 192, 3);
    ctx.fillStyle = "#1e1b17";
    ctx.font = "bold 46px monospace";
    ctx.fillText("DR. JOSEPH C. CYR", 96, 300);
    ctx.font = "30px monospace";
    const lines = [
      "RANK:     SURGEON-LIEUTENANT",
      "POSTING:  HMCS CAYUGA (DDE-218)",
      "ORIGIN:   GRAND FALLS, NB",
      "DEGREE:   M.D., LAVAL UNIVERSITY",
      "DATE:     MARCH 1951",
      "",
      "VERIFICATION:  [ WAIVED — WARTIME ]",
      "REFERENCES:    PENDING REVIEW",
    ];
    let ly = 390;
    for (const ln of lines) {
      ctx.fillText(ln, 96, ly);
      ly += 68;
    }
    // Red rubber APPROVED stamp tilted diagonally!
    ctx.save();
    ctx.translate(610, 990);
    ctx.rotate(-0.22);
    ctx.strokeStyle = "#a82420";
    ctx.lineWidth = 10;
    ctx.strokeRect(-220, -64, 440, 128);
    ctx.strokeStyle = "#a82420";
    ctx.lineWidth = 3;
    ctx.strokeRect(-206, -50, 412, 100);
    ctx.fillStyle = "#a82420";
    ctx.font = "bold 64px monospace";
    ctx.textAlign = "center";
    ctx.fillText("APPROVED", 0, 22);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.font = "italic 34px Georgia, serif";
    ctx.fillStyle = "#2b2b2b";
    ctx.fillText("F. W. Demara Jr. (alias)", 100, 1140);
  } else if (kind === "telegram") {
    ctx.fillStyle = "#e8d89e";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1f2b38";
    ctx.fillRect(0, 0, w, 120);
    ctx.fillStyle = "#f2e5b6";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText("RCN NAVAL SIGNAL · PRIORITY", 58, 76);
    ctx.fillStyle = "#1b1915";
    ctx.font = "bold 30px monospace";
    ctx.fillText("TO: HMCS CAYUGA  ·  OCT 1951", 58, 198);
    ctx.fillText("FROM: NAVAL HQ OTTAWA", 58, 246);
    ctx.fillRect(58, 272, w - 116, 4);
    ctx.font = "bold 42px monospace";
    ctx.fillStyle = "#8f1f1c";
    ctx.fillText("STOP. YOUR MEDICAL OFFICER", 58, 366);
    ctx.fillText("IS AN IMPOSTOR. STOP.", 58, 428);
    ctx.fillStyle = "#201e1a";
    ctx.font = "28px monospace";
    ctx.fillText("REAL DR. JOSEPH CYR CONFIRMED", 58, 518);
    ctx.fillText("ALIVE IN NEW BRUNSWICK.", 58, 562);
  } else if (kind === "life_mag") {
    ctx.fillStyle = "#ebe5d8";
    ctx.fillRect(0, 0, w, h);
    // Iconic bold red magazine masthead bar
    ctx.fillStyle = "#b51e1e";
    ctx.fillRect(0, 0, w, 240);
    ctx.fillStyle = "#f8f5ef";
    ctx.font = "bold 170px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("LIFE", w / 2, 182);
    ctx.textAlign = "left";
    // Subtle B&W archival halftone-look silhouette card (overlaid by real photo texture when loaded!)
    ctx.fillStyle = "#1c1f24";
    ctx.fillRect(72, 290, w - 144, 650);
    const pg = ctx.createRadialGradient(w / 2, 540, 40, w / 2, 560, 390);
    pg.addColorStop(0, "rgba(180,176,168,0.35)");
    pg.addColorStop(1, "rgba(18,20,24,0.95)");
    ctx.fillStyle = pg;
    ctx.fillRect(72, 290, w - 144, 650);
    ctx.fillStyle = "#181818";
    ctx.font = "bold 62px Georgia, serif";
    ctx.fillText("THE GREAT IMPOSTOR", 72, 1060);
    ctx.font = "34px Georgia, serif";
    ctx.fillStyle = "#46423d";
    ctx.fillText("16 Wounded Saved. Zero Medical School.", 72, 1126);
    ctx.font = "26px monospace";
    ctx.fillText("SPECIAL REPORT · 1952", 72, 1218);
  } else if (kind === "xray") {
    ctx.fillStyle = "#08121a";
    ctx.fillRect(0, 0, w, h);
    const rg = ctx.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h * 0.45, 490);
    rg.addColorStop(0, "rgba(130,192,225,0.45)");
    rg.addColorStop(1, "rgba(6,14,22,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    // Thoracic rib arches
    ctx.strokeStyle = "rgba(218,242,255,0.72)";
    for (let i = 0; i < 9; i++) {
      const ry = 280 + i * 74;
      const rw = 260 + Math.sin((i / 8) * Math.PI) * 110;
      ctx.lineWidth = 18 - i * 0.6;
      ctx.beginPath();
      ctx.ellipse(w / 2, ry, rw, 54, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    // Spine column
    ctx.fillStyle = "rgba(215,240,255,0.58)";
    ctx.fillRect(w / 2 - 28, 170, 56, 860);
    // Metallic bullet fragment bright dot near heart!
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(w / 2 + 54, 595, 16, 10, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e04a3e";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(w / 2 + 54, 595, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(220,240,255,0.85)";
    ctx.font = "bold 32px monospace";
    ctx.fillText("THORAX AP · FRAG 1.8CM", 72, 1180);
    ctx.fillText("HMCS CAYUGA · 1951", 72, 1230);
  } else if (kind === "typewriter") {
    ctx.fillStyle = "#efe8d4";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#221e1b";
    ctx.font = "36px monospace";
    const lines = [
      "CONFIDENTIAL — OFFICE OF RECORD",
      "--------------------------------",
      "SUBJECT:  DR. JOSEPH C. CYR",
      "IDENTITY: FERDINAND W. DEMARA",
      "",
      "1. NO MEDICAL DEGREE ON FILE.",
      "2. 16 SURGERIES PERFORMED AT SEA.",
      "3. 0 FATALITIES RECORDED.",
      "",
      "RECOMMEND: QUIET DISCHARGE.",
      "AVOID PUBLIC COURT TRIAL.",
    ];
    let y = 160;
    for (const ln of lines) {
      ctx.fillText(ln, 78, y);
      y += 74;
    }
  } else if (kind === "clipboard") {
    ctx.fillStyle = "#ece5d2";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1b242c";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText("SICKBAY LOG · OCT 1951", 78, 130);
    ctx.fillRect(78, 158, w - 156, 4);
    ctx.font = "34px monospace";
    let y = 240;
    for (let i = 1; i <= 16; i++) {
      ctx.fillStyle = "#232629";
      ctx.fillText(`CASE ${String(i).padStart(2, "0")}   STABLE`, 84, y);
      ctx.fillStyle = "#1e7a48";
      ctx.fillText("✓", w - 150, y);
      ctx.fillStyle = "rgba(30,30,30,0.16)";
      ctx.fillRect(84, y + 18, w - 168, 2);
      y += 58;
    }
    ctx.fillStyle = "#9c2420";
    ctx.font = "bold 44px monospace";
    ctx.fillText("FATALITIES: 0", 84, 1235);
  } else {
    // Frosted recruiting office door glass
    ctx.fillStyle = "#bfd0dc";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#1b2632";
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    ctx.fillStyle = "#1b2632";
    ctx.textAlign = "center";
    ctx.font = "bold 66px Georgia, serif";
    ctx.fillText("ROYAL CANADIAN", w / 2, 340);
    ctx.fillText("NAVY", w / 2, 430);
    ctx.font = "bold 44px monospace";
    ctx.fillStyle = "#364554";
    ctx.fillText("RECRUITING OFFICE", w / 2, 540);
    ctx.font = "34px monospace";
    ctx.fillText("SAINT JOHN, N.B. · 1951", w / 2, 620);
  }

  return finalize(c, 1, 1, true, false);
}

/** Dual-temperature cinema HDR environment map tailored per world mood. */
export function makeWorldEnvMap(
  renderer: THREE.WebGLRenderer,
  topHex: string,
  midHex: string,
  botHex: string,
  coolHex: string,
  warmHex: string,
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const w = 512;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.0, topHex);
  g.addColorStop(0.45, midHex);
  g.addColorStop(0.6, botHex);
  g.addColorStop(1.0, "#0c1015");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const cg = ctx.createRadialGradient(w * 0.25, h * 0.34, 4, w * 0.25, h * 0.34, 110);
  cg.addColorStop(0, coolHex);
  cg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, w, h);

  const wg = ctx.createRadialGradient(w * 0.72, h * 0.44, 4, w * 0.72, h * 0.44, 96);
  wg.addColorStop(0, warmHex);
  wg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, w, h);

  const eq = new THREE.CanvasTexture(c);
  eq.mapping = THREE.EquirectangularReflectionMapping;
  eq.colorSpace = THREE.SRGBColorSpace;
  const rt = pmrem.fromEquirectangular(eq);
  eq.dispose();
  pmrem.dispose();
  return rt.texture;
}

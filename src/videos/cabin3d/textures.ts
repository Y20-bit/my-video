import * as THREE from "three";

/** Deterministic PRNG so every Remotion frame renders identically across chunks. */
function mulberry32(seed: number): () => number {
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

function finalizeTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = false,
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

export interface PBRMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/** Mottled painted battleship steel bulkhead with weld seams and subtle salt weathering. */
export function createHullSteelMaps(repeatX = 2, repeatY = 1.2): PBRMaps {
  const s = 512;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(1951);

  a.fillStyle = "#3f5d7b";
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#969696"; // ~0.59 base roughness
  r.fillRect(0, 0, s, s);

  // Soft painterly steel mottling
  for (let i = 0; i < 650; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const rad = 10 + rng() * 58;
    const dark = rng() > 0.5;
    a.fillStyle = dark ? "rgba(18,30,44,0.10)" : "rgba(74,104,132,0.09)";
    a.beginPath();
    a.arc(x, y, rad, 0, Math.PI * 2);
    a.fill();

    const rv = Math.floor(118 + rng() * 72);
    r.fillStyle = `rgba(${rv},${rv},${rv},0.16)`;
    r.beginPath();
    r.arc(x, y, rad * 0.9, 0, Math.PI * 2);
    r.fill();

    const bv = Math.floor(105 + rng() * 48);
    b.fillStyle = `rgba(${bv},${bv},${bv},0.14)`;
    b.beginPath();
    b.arc(x, y, rad * 0.5, 0, Math.PI * 2);
    b.fill();
  }

  // Fine orange-peel brush & paint speckle
  for (let i = 0; i < 4200; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const d = Math.floor(110 + rng() * 40);
    b.fillStyle = `rgba(${d},${d},${d},0.28)`;
    b.fillRect(x, y, 2, 2);
    if (rng() > 0.7) {
      a.fillStyle = rng() > 0.5 ? "rgba(12,20,30,0.14)" : "rgba(110,138,162,0.09)";
      a.fillRect(x, y, 2, 2);
    }
  }

  // Subtle vertical grime / condensation streaks
  for (let i = 0; i < 38; i++) {
    const x = rng() * s;
    const len = 40 + rng() * 200;
    const y = rng() * (s - len);
    const g = a.createLinearGradient(x, y, x, y + len);
    g.addColorStop(0, "rgba(16,24,34,0.16)");
    g.addColorStop(1, "rgba(16,24,34,0)");
    a.fillStyle = g;
    a.fillRect(x, y, 2 + rng() * 5, len);
  }

  // Subtle steel plate seam
  a.strokeStyle = "rgba(14,22,32,0.45)";
  a.lineWidth = 3;
  a.strokeRect(1.5, 1.5, s - 3, s - 3);
  b.strokeStyle = "rgba(40,40,40,0.75)";
  b.lineWidth = 3;
  b.strokeRect(1.5, 1.5, s - 3, s - 3);

  return {
    map: finalizeTex(ac, repeatX, repeatY, true),
    bumpMap: finalizeTex(bc, repeatX, repeatY, false),
    roughnessMap: finalizeTex(rc, repeatX, repeatY, false),
  };
}

/** Rich oiled dark naval oak wood grain (desk top or planked floor). */
export function createWoodMaps(planks: boolean, repeatX = 1, repeatY = 1): PBRMaps {
  const s = 512;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(planks ? 4411 : 7733);

  a.fillStyle = planks ? "#3a2518" : "#4b2e1b";
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = planks ? "#828282" : "#5e5e5e"; // desk glossier varnished oak (~0.36)
  r.fillRect(0, 0, s, s);

  const plankCount = planks ? 6 : 1;
  const pH = s / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * pH;
    const shade = (rng() - 0.5) * 18;
    a.fillStyle = `rgb(${Math.max(20, (planks ? 58 : 74) + shade)},${Math.max(14, (planks ? 37 : 46) + shade * 0.65)},${Math.max(10, (planks ? 23 : 27) + shade * 0.45)})`;
    a.fillRect(0, y0, s, pH);

    // Organic longitudinal grain fibers
    for (let g = 0; g < (planks ? 38 : 130); g++) {
      const gy = y0 + rng() * pH;
      const dark = rng() > 0.38;
      a.strokeStyle = dark ? `rgba(22,12,6,${0.14 + rng() * 0.22})` : `rgba(128,84,48,${0.08 + rng() * 0.12})`;
      a.lineWidth = 1 + rng() * 2.5;
      a.beginPath();
      const waveAmp = 1.5 + rng() * 5.0;
      const freq = 0.008 + rng() * 0.015;
      const ph = rng() * Math.PI * 2;
      for (let x = 0; x <= s; x += 16) {
        const y = gy + Math.sin(x * freq + ph) * waveAmp;
        if (x === 0) a.moveTo(x, y);
        else a.lineTo(x, y);
      }
      a.stroke();

      const bv = dark ? 95 : 148;
      b.strokeStyle = `rgba(${bv},${bv},${bv},0.28)`;
      b.lineWidth = 1.2;
      b.stroke();

      const rv = dark ? 112 : 76;
      r.strokeStyle = `rgba(${rv},${rv},${rv},0.22)`;
      r.lineWidth = 2.0;
      r.stroke();
    }

    // Subtle knots
    if (rng() > 0.35) {
      const kx = 40 + rng() * (s - 80);
      const ky = y0 + pH * (0.25 + rng() * 0.5);
      for (let kr = 2; kr < 18; kr += 3) {
        a.strokeStyle = "rgba(24,13,6,0.25)";
        a.lineWidth = 1.5;
        a.beginPath();
        a.ellipse(kx, ky, kr * 2.2, kr * 0.75, 0, 0, Math.PI * 2);
        a.stroke();
      }
    }

    if (planks) {
      a.fillStyle = "rgba(12,7,3,0.75)";
      a.fillRect(0, y0, s, 3);
      b.fillStyle = "rgba(20,20,20,0.9)";
      b.fillRect(0, y0, s, 4);
      r.fillStyle = "rgba(210,210,210,0.9)";
      r.fillRect(0, y0, s, 4);
    }
  }

  return {
    map: finalizeTex(ac, repeatX, repeatY, true),
    bumpMap: finalizeTex(bc, repeatX, repeatY, false),
    roughnessMap: finalizeTex(rc, repeatX, repeatY, false),
  };
}

/** Brushed aged marine brass with patina and micro-scratch roughness variation. */
export function createBrassMaps(): PBRMaps {
  const s = 512;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(9901);

  a.fillStyle = "#d9ad60";
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#5c5c5c"; // ~0.36 warm brushed marine brass sheen
  r.fillRect(0, 0, s, s);

  // Tarnish blotches
  for (let i = 0; i < 240; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const rad = 10 + rng() * 44;
    a.fillStyle = rng() > 0.45 ? "rgba(86,58,22,0.14)" : "rgba(222,182,102,0.10)";
    a.beginPath();
    a.arc(x, y, rad, 0, Math.PI * 2);
    a.fill();
    const rv = Math.floor(62 + rng() * 88);
    r.fillStyle = `rgba(${rv},${rv},${rv},0.18)`;
    r.beginPath();
    r.arc(x, y, rad * 0.85, 0, Math.PI * 2);
    r.fill();
  }

  // Fine brushed directional streaks
  for (let i = 0; i < 1600; i++) {
    const y = rng() * s;
    const x = rng() * s;
    const len = 18 + rng() * 110;
    const bright = rng() > 0.5;
    b.strokeStyle = bright ? "rgba(165,165,165,0.20)" : "rgba(90,90,90,0.20)";
    b.lineWidth = 1;
    b.beginPath();
    b.moveTo(x, y);
    b.lineTo(x + len, y);
    b.stroke();
    r.strokeStyle = bright ? "rgba(58,58,58,0.18)" : "rgba(118,118,118,0.16)";
    r.beginPath();
    r.moveTo(x, y);
    r.lineTo(x + len, y);
    r.stroke();
  }

  return {
    map: finalizeTex(ac, 1, 1, true),
    bumpMap: finalizeTex(bc, 1, 1, false),
    roughnessMap: finalizeTex(rc, 1, 1, false),
  };
}

/** Fine cross-woven cloth texture for vintage hardcover books and wool blankets. */
export function createClothMaps(baseHex: string): PBRMaps {
  const s = 256;
  const [ac, a] = makeCanvas(s, s);
  const [bc, b] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);
  const rng = mulberry32(baseHex.length * 313 + baseHex.charCodeAt(1));

  a.fillStyle = baseHex;
  a.fillRect(0, 0, s, s);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, s, s);
  r.fillStyle = "#dedede";
  r.fillRect(0, 0, s, s);

  for (let y = 0; y < s; y += 3) {
    a.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)";
    a.fillRect(0, y, s, 1);
    b.fillStyle = y % 6 === 0 ? "rgba(165,165,165,0.45)" : "rgba(95,95,95,0.45)";
    b.fillRect(0, y, s, 1);
  }
  for (let x = 0; x < s; x += 3) {
    a.fillStyle = x % 6 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.07)";
    a.fillRect(x, 0, 1, s);
    b.fillStyle = x % 6 === 0 ? "rgba(155,155,155,0.35)" : "rgba(100,100,100,0.35)";
    b.fillRect(x, 0, 1, s);
  }
  for (let i = 0; i < 160; i++) {
    a.fillStyle = rng() > 0.5 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.04)";
    a.beginPath();
    a.arc(rng() * s, rng() * s, 6 + rng() * 18, 0, Math.PI * 2);
    a.fill();
  }

  return {
    map: finalizeTex(ac, 3, 3, true),
    bumpMap: finalizeTex(bc, 3, 3, false),
    roughnessMap: finalizeTex(rc, 3, 3, false),
  };
}

/** Stacked cream book-page edges. */
export function createPageEdgeMap(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rng = mulberry32(2027);
  ctx.fillStyle = "#cdc0a6";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 180 + Math.floor(rng() * 44);
    ctx.fillStyle = `rgb(${shade},${shade - 10},${shade - 32})`;
    ctx.fillRect(0, y, 256, 1.5);
  }
  return finalizeTex(c, 2, 1, true);
}

/**
 * Procedural HDR-feel cinema environment map via PMREMGenerator.
 * Gives brass, chrome surgical tray, amber vial, and glass syringe realistic
 * dual-temperature reflections (cool sea-fog porthole lobe + warm tungsten desk lamp lobe!).
 */
export function createCabinEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const w = 512;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);

  // Balanced slate-blue cabin envelope so brass, chrome, and glass gleam instead of black-crushing
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0.0, "#3a5674");
  baseGrad.addColorStop(0.45, "#46637e");
  baseGrad.addColorStop(0.56, "#322b24");
  baseGrad.addColorStop(1.0, "#1c1f24");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Bright cool overcast porthole softbox (back-left)
  const fogGrad = ctx.createRadialGradient(w * 0.28, h * 0.36, 4, w * 0.28, h * 0.36, 98);
  fogGrad.addColorStop(0.0, "rgba(228, 244, 255, 1.0)");
  fogGrad.addColorStop(0.45, "rgba(136, 178, 218, 0.85)");
  fogGrad.addColorStop(1.0, "rgba(56, 84, 112, 0)");
  ctx.fillStyle = fogGrad;
  ctx.fillRect(0, 0, w, h);

  // Warm tungsten banker lamp softbox (right-lower + front bounce)
  const lampGrad = ctx.createRadialGradient(w * 0.68, h * 0.44, 4, w * 0.68, h * 0.44, 82);
  lampGrad.addColorStop(0.0, "rgba(255, 232, 176, 1.0)");
  lampGrad.addColorStop(0.42, "rgba(255, 184, 98, 0.85)");
  lampGrad.addColorStop(1.0, "rgba(70, 42, 18, 0)");
  ctx.fillStyle = lampGrad;
  ctx.fillRect(0, 0, w, h);

  // Overhead soft ceiling fill panel
  ctx.fillStyle = "rgba(182, 206, 232, 0.48)";
  ctx.fillRect(w * 0.1, h * 0.06, w * 0.8, 26);

  const equirect = new THREE.CanvasTexture(c);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;
  const rt = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return rt.texture;
}

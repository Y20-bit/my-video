import * as THREE from "three";

// Deterministic PRNG for procedural textures (100% reproducible on CI runners)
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

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function finishTex(c: HTMLCanvasElement, rx = 1, ry = 1, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SuezTextures {
  sandAlbedo: THREE.CanvasTexture;
  sandBump: THREE.CanvasTexture;
  strataCut: THREE.CanvasTexture;
  waterAlbedo: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  hullSide: THREE.CanvasTexture;
  containerSide: THREE.CanvasTexture;
  ripRap: THREE.CanvasTexture;
  skyDay: THREE.CanvasTexture;
  foam: THREE.CanvasTexture;
}

export function createSuezTextures(): SuezTextures {
  const rng = mulberry32(20210323);

  // 1. Sunlit Egyptian Desert Sand (ripples + warm grain)
  const [cs, sctx] = makeCanvas(512, 512);
  sctx.fillStyle = "#E1BE88";
  sctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const wave = Math.sin(y * 0.14) * 0.5 + Math.sin(y * 0.055 + 1.1) * 0.5;
    sctx.fillStyle = wave > 0 ? `rgba(255,244,214,${wave * 0.16})` : `rgba(170,122,68,${-wave * 0.18})`;
    sctx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 6500; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 0.8 + rng() * 2.2;
    sctx.fillStyle = rng() > 0.5 ? "rgba(252,235,198,0.22)" : "rgba(155,108,58,0.22)";
    sctx.fillRect(x, y, r, r);
  }
  const sandAlbedo = finishTex(cs, 16, 16, true);

  const [cb, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = Math.round(128 + 52 * Math.sin(y * 0.28) + 22 * Math.sin(y * 0.11));
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(0, y, 256, 1);
  }
  const sandBump = finishTex(cb, 16, 16, false);

  // 2. Geological Cutaway Strata (Sand -> Compacted Clay -> Limestone -> Sandstone)
  const [cc, cctx] = makeCanvas(512, 512);
  const grad = cctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#E3BD7C");
  grad.addColorStop(0.24, "#CC9852");
  grad.addColorStop(0.27, "#9C6538");
  grad.addColorStop(0.56, "#834F2B");
  grad.addColorStop(0.60, "#6E5D4F");
  grad.addColorStop(0.84, "#54473D");
  grad.addColorStop(0.87, "#3B312B");
  grad.addColorStop(1.0, "#2A221E");
  cctx.fillStyle = grad;
  cctx.fillRect(0, 0, 512, 512);
  // Subtle wavy horizontal rock/sediment bands & pebbles
  for (let band = 0; band < 18; band++) {
    const y0 = band * 28 + rng() * 10;
    cctx.strokeStyle = band % 2 === 0 ? "rgba(255,220,170,0.16)" : "rgba(28,16,8,0.22)";
    cctx.lineWidth = 2 + rng() * 4;
    cctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const yy = y0 + Math.sin(x * 0.025 + band) * 5;
      if (x === 0) cctx.moveTo(x, yy);
      else cctx.lineTo(x, yy);
    }
    cctx.stroke();
  }
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rx = 2 + rng() * 8;
    const ry = 1.5 + rng() * 4;
    cctx.fillStyle = rng() > 0.45 ? "rgba(225,190,145,0.24)" : "rgba(38,24,14,0.28)";
    cctx.beginPath();
    cctx.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
    cctx.fill();
  }
  const strataCut = finishTex(cc, 2, 1, true);

  // 3. Vibrant Suez Turquoise Water (matches #1 Short saturated daytime water!)
  const [cw, wctx] = makeCanvas(512, 512);
  wctx.fillStyle = "#0F7EA8";
  wctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const w = 18 + rng() * 54;
    const h = 2 + rng() * 6;
    wctx.fillStyle = rng() > 0.45 ? "rgba(85,205,232,0.18)" : "rgba(6,62,98,0.24)";
    wctx.fillRect(x, y, w, h);
    if (x + w > 512) wctx.fillRect(x - 512, y, w, h);
  }
  const waterAlbedo = finishTex(cw, 6, 36, true);

  const [cwb, wbctx] = makeCanvas(256, 256);
  wbctx.fillStyle = "#808080";
  wbctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 360; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const w = 12 + rng() * 34;
    const g = 100 + Math.round(rng() * 90);
    wbctx.fillStyle = `rgb(${g},${g},${g})`;
    wbctx.fillRect(x, y, w, 2 + rng() * 3);
  }
  const waterBump = finishTex(cwb, 8, 40, false);

  // 4. Ever Given Hull Branding ("EVERGREEN" bold white stripe on deep emerald hull)
  const [ch, hctx] = makeCanvas(1024, 256);
  hctx.fillStyle = "#0D5A4B";
  hctx.fillRect(0, 0, 1024, 158);
  hctx.fillStyle = "#FFFFFF";
  hctx.fillRect(0, 158, 1024, 10);
  hctx.fillStyle = "#B82924";
  hctx.fillRect(0, 168, 1024, 88);
  // Subtle welded steel plate seams
  hctx.fillStyle = "rgba(0,0,0,0.12)";
  for (let x = 0; x < 1024; x += 48) hctx.fillRect(x, 0, 2, 256);
  hctx.fillStyle = "rgba(255,255,255,0.08)";
  for (let y = 26; y < 155; y += 34) hctx.fillRect(0, y, 1024, 2);
  // Clean iconic white hull lettering
  hctx.fillStyle = "#F5F8F6";
  hctx.font = "900 88px Arial, Helvetica, sans-serif";
  hctx.textAlign = "center";
  hctx.textBaseline = "middle";
  hctx.fillText("EVERGREEN", 512, 82);
  // Plimsoll waterline marks
  hctx.fillStyle = "rgba(255,255,255,0.75)";
  hctx.font = "700 18px Arial, sans-serif";
  hctx.fillText("EVER GIVEN", 130, 38);
  const hullSide = finishTex(ch, 1, 1, true);
  hullSide.wrapS = THREE.ClampToEdgeWrapping;
  hullSide.wrapT = THREE.ClampToEdgeWrapping;

  // 5. Corrugated Shipping Container Texture (vertical ribs)
  const [cct, ctctx] = makeCanvas(128, 64);
  ctctx.fillStyle = "#FFFFFF";
  ctctx.fillRect(0, 0, 128, 64);
  for (let x = 4; x < 124; x += 6) {
    ctctx.fillStyle = "rgba(0,0,0,0.14)";
    ctctx.fillRect(x, 4, 2, 56);
    ctctx.fillStyle = "rgba(255,255,255,0.16)";
    ctctx.fillRect(x + 2, 4, 2, 56);
  }
  ctctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctctx.lineWidth = 3;
  ctctx.strokeRect(1.5, 1.5, 125, 61);
  const containerSide = finishTex(cct, 1, 1, true);

  // 6. Canal Rip-Rap Concrete/Rock Embankment
  const [cr, rctx] = makeCanvas(256, 256);
  rctx.fillStyle = "#9C8D78";
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 6 + rng() * 14;
    const tone = 115 + Math.round(rng() * 75);
    rctx.fillStyle = `rgb(${tone + 12},${tone},${tone - 16})`;
    rctx.beginPath();
    rctx.ellipse(x, y, r, r * 0.72, rng() * Math.PI, 0, Math.PI * 2);
    rctx.fill();
    rctx.strokeStyle = "rgba(40,32,24,0.35)";
    rctx.lineWidth = 1.5;
    rctx.stroke();
  }
  const ripRap = finishTex(cr, 3, 28, true);

  // 7. Bright Daytime Suez Sky Dome (vivid cerulean -> warm pale desert horizon)
  const [csk, skctx] = makeCanvas(32, 512);
  const sg = skctx.createLinearGradient(0, 0, 0, 512);
  sg.addColorStop(0.0, "#1C66C8");
  sg.addColorStop(0.32, "#3894E4");
  sg.addColorStop(0.56, "#88CBF5");
  sg.addColorStop(0.76, "#D9ECF9");
  sg.addColorStop(0.92, "#F2E2C9");
  sg.addColorStop(1.0, "#E4BE88");
  skctx.fillStyle = sg;
  skctx.fillRect(0, 0, 32, 512);
  const skyDay = finishTex(csk, 1, 1, true);
  skyDay.wrapS = THREE.ClampToEdgeWrapping;
  skyDay.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Soft Foam Sprite
  const [cf, fctx] = makeCanvas(128, 128);
  const fg = fctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  fg.addColorStop(0.0, "rgba(255,255,255,0.92)");
  fg.addColorStop(0.55, "rgba(235,248,255,0.55)");
  fg.addColorStop(1.0, "rgba(255,255,255,0.0)");
  fctx.fillStyle = fg;
  fctx.fillRect(0, 0, 128, 128);
  const foam = finishTex(cf, 1, 1, true);
  foam.wrapS = THREE.ClampToEdgeWrapping;
  foam.wrapT = THREE.ClampToEdgeWrapping;

  return {
    sandAlbedo,
    sandBump,
    strataCut,
    waterAlbedo,
    waterBump,
    hullSide,
    containerSide,
    ripRap,
    skyDay,
    foam,
  };
}

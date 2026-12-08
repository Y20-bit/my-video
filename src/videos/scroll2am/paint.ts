import * as THREE from "three";

type G = CanvasRenderingContext2D;
type R = () => number;

const TAU = Math.PI * 2;
const cache = new Map<string, THREE.CanvasTexture>();

export function rng(seed: number): R {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function ctex(key: string, w: number, h: number, draw: (g: G, r: R) => void, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const fullKey = `${key}|${w}x${h}|${repeatX}x${repeatY}`;
  const hit = cache.get(fullKey);
  if (hit) return hit;

  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d")!;
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  draw(g, rng(hash));

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  cache.set(fullKey, tex);
  return tex;
}

const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const U = (r: R, a: number, b: number) => a + (b - a) * r();

const wrapX = (W: number, x: number, w: number, fn: (xx: number) => void) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};

const blotch = (g: G, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save();
  g.translate(x, y);
  g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};

const grain = (g: G, r: R, W: number, x: number, y: number, len: number, amp: number, lw: number, col: string) => {
  const n = Math.max(2, Math.round(len / 160));
  const dy = Array.from({ length: n + 1 }, () => (r() - 0.5) * 2 * amp);
  wrapX(W, x, len, (xx) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(xx, y + dy[0]);
    for (let i = 1; i <= n; i++) {
      const x1 = xx + (len * i) / n;
      g.quadraticCurveTo(x1 - len / n / 2, y + (dy[i - 1] + dy[i]) / 2 + (i % 2 ? 0.3 : -0.3) * amp, x1, y + dy[i]);
    }
    g.stroke();
  });
};

const nail = (g: G, x: number, y: number, rad: number, col = "#3a2212") => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(255,240,215,0.55)";
  g.beginPath();
  g.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.36, 0, TAU);
  g.fill();
};

/** 2048x2048 HD painted oak floorboards matching textures.md §5.1 */
export const planksHD = (rx = 2, ry = 2) =>
  ctex("planksHD", 2048, 2048, (g, r) => {
    const S = 2048, B = 256, GAP = 8;
    const fills = ["#efbd82", "#e8b47a", "#f4c58b", "#e3ae74", "#ecb97e"];
    for (let i = 0; i < 8; i++) {
      const y = i * B;
      g.save();
      g.beginPath();
      g.rect(0, y, S, B);
      g.clip();
      g.fillStyle = pick(r, fills);
      g.fillRect(0, y, S, B);
      for (let k = 0; k < 5; k++) {
        const x = U(r, 0, S), rad = U(r, 120, 260), light = r() > 0.5;
        wrapX(S, x - rad * 3, rad * 6, (xx) =>
          blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,236,200" : "150,90,40", light ? 0.12 : 0.08)
        );
      }
      for (let k = 0; k < 10; k++) {
        const light = r() < 0.3;
        grain(g, r, S, U(r, 0, S), y + U(r, 18, B - 18), U(r, 500, 1500), U(r, 2, 7), U(r, 1.5, 3.5),
          light ? "rgba(255,238,205,0.14)" : "rgba(140,82,36,0.13)");
      }
      if (r() < 0.35) {
        const kx = U(r, 120, S - 120), ky = y + U(r, 70, B - 70), rx = U(r, 14, 24), ry = rx * U(r, 0.45, 0.6);
        g.strokeStyle = "rgba(140,82,36,0.20)";
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(kx, ky, rx * 2.3, ry * 1.9, 0, 0, TAU);
        g.stroke();
        g.fillStyle = "rgba(150,88,38,0.30)";
        g.beginPath();
        g.ellipse(kx, ky, rx, ry, 0, 0, TAU);
        g.fill();
      }
      g.fillStyle = "rgba(255,238,200,0.35)";
      g.fillRect(0, y + GAP / 2 + 1, S, 3);
      const sh = g.createLinearGradient(0, y + B - GAP / 2 - 18, 0, y + B - GAP / 2);
      sh.addColorStop(0, "rgba(80,35,10,0)");
      sh.addColorStop(1, "rgba(80,35,10,0.24)");
      g.fillStyle = sh;
      g.fillRect(0, y + B - GAP / 2 - 18, S, 18);

      const jx = (i * 580 + 340 + U(r, -80, 80)) % S;
      g.fillStyle = "#66300f";
      g.fillRect(jx - 3, y, 6, B);
      nail(g, jx - 24, y + 54, 4.5);
      nail(g, jx - 24, y + B - 54, 4.5);
      nail(g, jx + 24, y + 54, 4.5);
      nail(g, jx + 24, y + B - 54, 4.5);
      g.restore();

      g.fillStyle = "#66300f";
      g.fillRect(0, y, S, GAP / 2);
      g.fillRect(0, y + B - GAP / 2, S, GAP / 2);
    }
  }, rx, ry);

/** Striped painted plaster wallpaper for rooms & hallways */
export const wallpaperTex = (key: string, base: string, stripe: string, rx = 3, ry = 1) =>
  ctex(`wall_${key}`, 512, 512, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = stripe;
    for (let x = 0; x < 512; x += 64) {
      g.fillRect(x, 0, 26, 512);
    }
    for (let k = 0; k < 24; k++) {
      blotch(g, U(r, 0, 512), U(r, 0, 512), U(r, 40, 110), 1, r() > 0.5 ? "255,255,255" : "40,50,90", 0.035);
    }
  }, rx, ry);

/** Woven rug with concentric border + subtle fabric crosshatch */
export const rugTex = (key: string, base: string, border: string, accent: string) =>
  ctex(`rug_${key}`, 1024, 1024, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = border;
    g.lineWidth = 56;
    g.strokeRect(54, 54, 916, 916);
    g.strokeStyle = accent;
    g.lineWidth = 18;
    g.strokeRect(114, 114, 796, 796);
    g.strokeStyle = "rgba(255,255,255,0.16)";
    g.lineWidth = 4;
    for (let i = 160; i < 880; i += 40) {
      g.beginPath();
      g.moveTo(150, i);
      g.lineTo(874, i);
      g.stroke();
    }
    for (let k = 0; k < 40; k++) {
      blotch(g, U(r, 80, 944), U(r, 80, 944), U(r, 40, 90), 1.4, "255,245,230", 0.04);
    }
  });

/** Rich quilted cosmic comforter pattern (stars/planets/stitch seams — zero text!) */
export const quiltTex = (key: string, c1: string, c2: string, seam = "rgba(35,40,80,0.22)") =>
  ctex(`quilt_${key}`, 1024, 1024, (g, r) => {
    g.fillStyle = c1;
    g.fillRect(0, 0, 1024, 1024);
    // Soft folded top bed sheet cuff
    g.fillStyle = c2;
    g.fillRect(0, 0, 1024, 148);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.fillRect(0, 138, 1024, 12);
    g.strokeStyle = seam;
    g.lineWidth = 4;
    for (let k = -1024; k < 2048; k += 128) {
      g.beginPath();
      g.moveTo(k, 148);
      g.lineTo(k + 1024, 1024);
      g.stroke();
      g.beginPath();
      g.moveTo(k, 148);
      g.lineTo(k - 1024, 1024);
      g.stroke();
    }
    // Cozy crescent moons & stars across comforter (pure iconography!)
    for (let i = 0; i < 18; i++) {
      const mx = U(r, 90, 934), my = U(r, 200, 940), rad = U(r, 16, 28);
      g.fillStyle = "rgba(255,226,130,0.52)";
      g.beginPath();
      g.arc(mx, my, rad, 0, TAU);
      g.fill();
      g.fillStyle = c1;
      g.beginPath();
      g.arc(mx + rad * 0.45, my - rad * 0.2, rad * 0.86, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 28; i++) {
      const sx = U(r, 60, 964), sy = U(r, 175, 964);
      g.fillStyle = "rgba(245,248,255,0.58)";
      g.beginPath();
      g.arc(sx, sy, U(r, 4, 8), 0, TAU);
      g.fill();
    }
  });

/** Molded wood wainscoting dado panel texture */
export const wainscotTex = (key: string, base: string, panelRim: string, rx = 4, ry = 1) =>
  ctex(`wainscot_${key}`, 512, 512, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (const px of [24, 186, 348]) {
      g.fillStyle = "rgba(255,255,255,0.22)";
      g.fillRect(px - 6, 46, 152, 412);
      g.fillStyle = panelRim;
      g.fillRect(px, 52, 140, 400);
      g.fillStyle = base;
      g.fillRect(px + 14, 66, 112, 372);
    }
  }, rx, ry);

/** Woven drapery fabric texture */
export const curtainTex = (col: string, stripeCol: string) =>
  ctex(`curt_${col}`, 256, 512, (g) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 256, 512);
    g.fillStyle = stripeCol;
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 512);
    g.fillStyle = "rgba(255,255,255,0.14)";
    for (let y = 0; y < 512; y += 8) g.fillRect(0, y, 256, 2);
  });

/** Pure iconographic wall poster (ZERO text!) */
export const posterArtTex = (kind: "saturn" | "mountain") =>
  ctex(`poster_${kind}`, 512, 640, (g) => {
    if (kind === "saturn") {
      const gr = g.createLinearGradient(0, 0, 0, 640);
      gr.addColorStop(0, "#1d2759");
      gr.addColorStop(1, "#4d387a");
      g.fillStyle = gr;
      g.fillRect(0, 0, 512, 640);
      g.fillStyle = "#fff5c8";
      for (const [x, y, r] of [[80, 90, 5], [410, 120, 6], [130, 510, 4], [430, 460, 5], [270, 80, 4]]) {
        g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      }
      g.save();
      g.translate(256, 310);
      g.rotate(-0.35);
      g.strokeStyle = "#f7cf7c";
      g.lineWidth = 22;
      g.beginPath();
      g.ellipse(0, 0, 185, 48, 0, Math.PI, TAU);
      g.stroke();
      g.fillStyle = "#f28e5c";
      g.beginPath();
      g.arc(0, 0, 92, 0, TAU);
      g.fill();
      g.strokeStyle = "#241726";
      g.lineWidth = 8;
      g.stroke();
      g.strokeStyle = "#ffe29a";
      g.lineWidth = 22;
      g.beginPath();
      g.ellipse(0, 0, 185, 48, 0, 0, Math.PI);
      g.stroke();
      g.restore();
    } else {
      const gr = g.createLinearGradient(0, 0, 0, 640);
      gr.addColorStop(0, "#ff9f78");
      gr.addColorStop(0.55, "#f5cf93");
      gr.addColorStop(1, "#72558f");
      g.fillStyle = gr;
      g.fillRect(0, 0, 512, 640);
      g.fillStyle = "#fff7dc";
      g.beginPath();
      g.arc(360, 145, 58, 0, TAU);
      g.fill();
      g.fillStyle = "#483a75";
      g.beginPath();
      g.moveTo(0, 640); g.lineTo(180, 290); g.lineTo(340, 490); g.lineTo(440, 330); g.lineTo(512, 430); g.lineTo(512, 640);
      g.closePath();
      g.fill();
      g.fillStyle = "#312554";
      g.beginPath();
      g.moveTo(0, 640); g.lineTo(130, 430); g.lineTo(270, 540); g.lineTo(410, 405); g.lineTo(512, 520); g.lineTo(512, 640);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = "#f5efe2";
    g.lineWidth = 24;
    g.strokeRect(12, 12, 488, 616);
    g.strokeStyle = "#241726";
    g.lineWidth = 8;
    g.strokeRect(4, 4, 504, 632);
  });

/** Analog 2:00 bedside clock face (tick marks only — ZERO digits/text!) */
export const analogClockTex = () =>
  ctex("analogClock_2am", 512, 512, (g) => {
    g.fillStyle = "#f7f5ec";
    g.beginPath();
    g.arc(256, 256, 240, 0, TAU);
    g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 18;
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2;
      const r0 = i % 3 === 0 ? 175 : 192;
      g.strokeStyle = i === 2 ? "#e24343" : "#241726";
      g.lineWidth = i % 3 === 0 ? 14 : 8;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      g.lineTo(256 + Math.cos(a) * 218, 256 + Math.sin(a) * 218);
      g.stroke();
    }
    // Minute hand at 12:00 (up)
    g.strokeStyle = "#241726";
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(256, 256);
    g.lineTo(256, 84);
    g.stroke();
    // Hour hand at 2:00 (-30 deg from horizontal right = -pi/6)
    g.strokeStyle = "#d93b3b";
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(256, 256);
    g.lineTo(256 + Math.cos(-Math.PI / 6) * 124, 256 + Math.sin(-Math.PI / 6) * 124);
    g.stroke();
    g.fillStyle = "#241726";
    g.beginPath();
    g.arc(256, 256, 18, 0, TAU);
    g.fill();
  });

/** Glowing smartphone feed screen (pure graphical cards & play icon — ZERO text!) */
export const phoneUiTex = () =>
  ctex("phoneUi", 256, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#5cf2ff");
    gr.addColorStop(0.55, "#4fa7ff");
    gr.addColorStop(1, "#9a66ff");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 512);
    // Card UI blocks
    g.fillStyle = "rgba(255,255,255,0.22)";
    g.fillRect(18, 30, 220, 280);
    // Play triangle
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(106, 138);
    g.lineTo(106, 202);
    g.lineTo(164, 170);
    g.closePath();
    g.fill();
    // Right action dots (heart, bubble, share)
    for (const y of [250, 305, 360]) {
      g.fillStyle = y === 250 ? "#ff5277" : "#ffffff";
      g.beginPath();
      g.arc(208, y, 16, 0, TAU);
      g.fill();
    }
    // Lower bar graphics
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.fillRect(24, 344, 136, 18);
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.fillRect(24, 376, 98, 14);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.fillRect(18, 434, 220, 54);
  });

/** 4-panel painted interior wood door */
export const doorPanelTex = (base = "#d6a46c", trim = "#9c6838") =>
  ctex(`door_${base}`, 512, 1024, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 1024);
    const panels: [number, number, number, number][] = [
      [62, 62, 166, 390], [284, 62, 166, 390],
      [62, 520, 166, 420], [284, 520, 166, 420],
    ];
    for (const [x, y, w, h] of panels) {
      g.fillStyle = "rgba(255,240,215,0.28)";
      g.fillRect(x - 6, y - 6, w + 12, h + 12);
      g.fillStyle = trim;
      g.fillRect(x, y, w, h);
      g.fillStyle = base;
      g.fillRect(x + 18, y + 18, w - 36, h - 36);
      g.strokeStyle = "rgba(65,35,12,0.38)";
      g.lineWidth = 4;
      g.strokeRect(x, y, w, h);
    }
  });

/** Painted clapboard house siding */
export const clapboardTex = (col = "#93c5d4", rx = 2, ry = 2) =>
  ctex(`clap_${col}`, 512, 512, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 42) {
      g.fillStyle = "rgba(255,255,255,0.20)";
      g.fillRect(0, y + 2, 512, 4);
      g.fillStyle = "rgba(35,50,75,0.28)";
      g.fillRect(0, y + 38, 512, 4);
    }
    for (let k = 0; k < 20; k++) {
      blotch(g, U(r, 0, 512), U(r, 0, 512), U(r, 30, 80), 2, "255,255,255", 0.04);
    }
  }, rx, ry);

/** Staggered roof shingles */
export const roofShinglesTex = (col = "#b85c4a", rx = 3, ry = 2) =>
  ctex(`roof_${col}`, 512, 512, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 512, 512);
    const rows = 8, rh = 512 / rows, cols = 6, cw = 512 / cols;
    for (let row = 0; row < rows; row++) {
      const y = row * rh;
      const off = (row % 2) * (cw * 0.5);
      for (let colI = -1; colI <= cols; colI++) {
        const x = colI * cw + off;
        const k = (r() - 0.5) * 0.14;
        g.fillStyle = k > 0 ? `rgba(255,235,215,${k.toFixed(2)})` : `rgba(35,15,20,${(-k).toFixed(2)})`;
        g.fillRect(x, y, cw, rh);
        g.strokeStyle = "rgba(42,20,24,0.34)";
        g.lineWidth = 3;
        g.strokeRect(x, y, cw, rh);
      }
      g.fillStyle = "rgba(35,15,20,0.25)";
      g.fillRect(0, y + rh - 5, 512, 5);
    }
  }, rx, ry);

/** Sunlit suburban grass with rich film foliage green (textures.md §5.1) */
export const grassHD = (rx = 6, ry = 6) =>
  ctex("grassHD_v2", 1024, 1024, (g, r) => {
    g.fillStyle = "#5c9632";
    g.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 18; k++) {
      blotch(g, U(r, 0, 1024), U(r, 0, 1024), U(r, 110, 260), 1.3, r() > 0.5 ? "118,175,68" : "74,126,38", 0.34);
    }
    g.strokeStyle = "#417322";
    g.lineWidth = 3;
    g.lineCap = "round";
    for (let k = 0; k < 650; k++) {
      const x = U(r, 0, 1024), y = U(r, 0, 1024), h = U(r, 8, 16);
      g.beginPath();
      g.moveTo(x - 5, y);
      g.lineTo(x, y - h);
      g.lineTo(x + 5, y);
      g.stroke();
    }
    const fcols = ["#f7f3e8", "#f4d24a", "#f3a9bb"];
    for (let k = 0; k < 18; k++) {
      g.fillStyle = pick(r, fcols);
      g.beginPath();
      g.arc(U(r, 20, 1004), U(r, 20, 1004), 4.5, 0, TAU);
      g.fill();
    }
  }, rx, ry);

/** Corrugated cardboard moving box with packing tape & pure icon (ZERO text!) */
export const cardboardTex = () =>
  ctex("cardboardBox", 512, 512, (g, r) => {
    g.fillStyle = "#d9a96e";
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 16) {
      g.fillStyle = y % 32 === 0 ? "rgba(130,80,35,0.06)" : "rgba(255,235,205,0.05)";
      g.fillRect(0, y, 512, 8);
    }
    // Tape strips across center & top
    g.fillStyle = "#ecd7a8";
    g.fillRect(0, 0, 512, 64);
    g.fillRect(216, 0, 80, 512);
    g.strokeStyle = "rgba(110,70,30,0.35)";
    g.lineWidth = 3;
    g.strokeRect(216, 0, 80, 512);
    // Up-arrows + cup icon (zero text)
    g.fillStyle = "#5c381c";
    for (const ax of [70, 130]) {
      g.beginPath();
      g.moveTo(ax, 380); g.lineTo(ax - 18, 412); g.lineTo(ax + 18, 412); g.closePath();
      g.fill();
      g.fillRect(ax - 6, 412, 12, 34);
    }
    for (let k = 0; k < 12; k++) {
      blotch(g, U(r, 40, 472), U(r, 40, 472), U(r, 25, 60), 1.4, "140,88,40", 0.06);
    }
  });

/** Pure iconographic House-For-Sale yard sign (House + Brass Key — ZERO text/symbols!) */
export const saleSignTex = () =>
  ctex("saleSignIcon_v2", 512, 384, (g) => {
    g.fillStyle = "#fff9ef";
    g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "#d63b3b";
    g.lineWidth = 22;
    g.strokeRect(18, 18, 476, 348);
    // Stylized red roof + blue cottage house silhouette
    g.fillStyle = "#d63b3b";
    g.beginPath();
    g.moveTo(180, 78); g.lineTo(84, 165); g.lineTo(276, 165); g.closePath();
    g.fill();
    g.fillStyle = "#4c82c9";
    g.fillRect(108, 165, 144, 120);
    g.fillStyle = "#ffd866";
    g.fillRect(160, 208, 40, 77);
    // Brass house key badge icon on right (zero glyphs!)
    g.fillStyle = "#f2b838";
    g.beginPath();
    g.arc(365, 175, 68, 0, TAU);
    g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 9;
    g.stroke();
    // Stylized key silhouette inside gold badge
    g.fillStyle = "#241726";
    g.beginPath();
    g.arc(342, 175, 18, 0, TAU);
    g.fill();
    g.fillStyle = "#f2b838";
    g.beginPath();
    g.arc(342, 175, 7, 0, TAU);
    g.fill();
    g.fillStyle = "#241726";
    g.fillRect(356, 169, 48, 12);
    g.fillRect(382, 181, 8, 13);
    g.fillRect(396, 181, 8, 16);
    // Decorative green checkmark circle in corner
    g.fillStyle = "#48b566";
    g.beginPath();
    g.arc(418, 290, 40, 0, TAU);
    g.fill();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 9;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(398, 290); g.lineTo(412, 304); g.lineTo(438, 276);
    g.stroke();
  });

/** Window night/day backdrop sky texture */
export const windowBackdropTex = (night: boolean) =>
  ctex(`winBg_${night ? "n" : "d"}`, 512, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    if (night) {
      gr.addColorStop(0, "#101a42");
      gr.addColorStop(1, "#2a4180");
    } else {
      gr.addColorStop(0, "#4a92e0");
      gr.addColorStop(1, "#bde0fa");
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
    if (night) {
      g.fillStyle = "#f2f7ff";
      g.beginPath();
      g.arc(360, 120, 48, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.8)";
      for (const [x, y, r] of [[90, 80, 4], [180, 150, 3], [440, 210, 4], [120, 260, 3], [270, 70, 5]]) {
        g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      }
    } else {
      g.fillStyle = "#fff9e8";
      g.beginPath(); g.ellipse(180, 150, 70, 38, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(230, 140, 55, 42, 0, 0, TAU); g.fill();
    }
    g.fillStyle = night ? "#1b284d" : "#4c8a38";
    g.beginPath();
    g.moveTo(0, 512); g.lineTo(0, 380); g.quadraticCurveTo(130, 320, 250, 390);
    g.quadraticCurveTo(380, 340, 512, 375); g.lineTo(512, 512); g.closePath();
    g.fill();
  });

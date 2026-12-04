import * as THREE from "three";

const TAU = Math.PI * 2;
const TEX_CACHE = new Map<string, THREE.CanvasTexture>();

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const U = (r: () => number, a: number, b: number) => a + r() * (b - a);
function pick<T>(r: () => number, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length) % arr.length];
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function ctex(
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, r: () => number) => void,
  repeatX = 1,
  repeatY = 1,
  noColorSpace = false
): THREE.CanvasTexture {
  const fullKey = `${key}_${repeatX}_${repeatY}_${noColorSpace ? 1 : 0}`;
  const cached = TEX_CACHE.get(fullKey);
  if (cached) return cached;

  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d")!;
  draw(g, mulberry32(hashStr(key)));

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = noColorSpace ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  TEX_CACHE.set(fullKey, tex);
  return tex;
}

function wrapX(W: number, x: number, w: number, fn: (xx: number) => void) {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
}

function wrap2(
  W: number,
  H: number,
  x: number,
  y: number,
  rad: number,
  fn: (xx: number, yy: number) => void
) {
  for (const ox of [0, -W, W]) {
    for (const oy of [0, -H, H]) {
      const X = x + ox;
      const Y = y + oy;
      if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
    }
  }
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function blotch(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rad: number,
  sx: number,
  rgb: string,
  a: number
) {
  g.save();
  g.translate(x, y);
  g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
}

function grain(
  g: CanvasRenderingContext2D,
  r: () => number,
  W: number,
  x: number,
  y: number,
  len: number,
  amp: number,
  lw: number,
  col: string
) {
  const n = Math.max(2, Math.round(len / 180));
  const dy = Array.from({ length: n + 1 }, () => (r() - 0.5) * 2 * amp);
  wrapX(W, x, len, (xx) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(xx, y + dy[0]);
    for (let i = 1; i <= n; i++) {
      const x1 = xx + (len * i) / n;
      g.quadraticCurveTo(
        x1 - len / n / 2,
        y + (dy[i - 1] + dy[i]) / 2 + (i % 2 ? 0.3 : -0.3) * amp,
        x1,
        y + dy[i]
      );
    }
    g.stroke();
  });
}

function nail(g: CanvasRenderingContext2D, x: number, y: number, rad: number, col = "#3a2212") {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(255,240,215,0.55)";
  g.beginPath();
  g.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.36, 0, TAU);
  g.fill();
}

export const planksHD = (_key = "para5_planks", repX = 2, repY = 2, warm = true) => {
  const baseKey = warm ? "para5_planks_warm" : "para5_planks_dark";
  const fullKey = `${baseKey}_${repX}_${repY}`;
  const cached = TEX_CACHE.get(fullKey);
  if (cached) return cached;

  const base = ctex(
    baseKey,
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      const B = 128;
      const GAP = 4.2;
      const fills = warm
        ? ["#efbd82", "#e8b47a", "#f4c58b", "#e3ae74", "#ecb97e"]
        : ["#bc8d5e", "#b08254", "#c49668", "#a6784b", "#b7885a"];
      const seam = warm ? "#66300f" : "#4a2410";

      for (let i = 0; i < 8; i++) {
        const y = i * B;
        g.save();
        g.beginPath();
        g.rect(0, y, S, B);
        g.clip();
        g.fillStyle = pick(r, fills);
        g.fillRect(0, y, S, B);

        for (let k = 0; k < 6; k++) {
          const x = U(r, 0, S);
          const rad = U(r, 60, 135);
          const light = r() > 0.5;
          wrapX(S, x - rad * 3, rad * 6, (xx) =>
            blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,238,204" : "148,88,38", light ? 0.13 : 0.09)
          );
        }
        for (let k = 0; k < 12; k++) {
          const light = r() < 0.32;
          grain(
            g,
            r,
            S,
            U(r, 0, S),
            y + U(r, 9, B - 9),
            U(r, 260, 740),
            U(r, 1, 3),
            U(r, 1, 2.2),
            light ? "rgba(255,240,208,0.16)" : "rgba(138,80,34,0.14)"
          );
        }
        if (r() < 0.38) {
          const kx = U(r, 70, S - 70);
          const ky = y + U(r, 35, B - 35);
          const rx = U(r, 7, 13);
          const ry = rx * U(r, 0.45, 0.62);
          g.strokeStyle = "rgba(140,82,36,0.22)";
          g.lineWidth = 1.6;
          g.beginPath();
          g.ellipse(kx, ky, rx * 2.2, ry * 1.9, 0, 0, TAU);
          g.stroke();
          g.fillStyle = "rgba(150,88,38,0.28)";
          g.beginPath();
          g.ellipse(kx, ky, rx, ry, 0, 0, TAU);
          g.fill();
        }
        g.fillStyle = "rgba(255,238,200,0.36)";
        g.fillRect(0, y + GAP / 2 + 0.5, S, 1.5);
        const sh = g.createLinearGradient(0, y + B - GAP / 2 - 9, 0, y + B - GAP / 2);
        sh.addColorStop(0, "rgba(80,35,10,0)");
        sh.addColorStop(1, "rgba(80,35,10,0.24)");
        g.fillStyle = sh;
        g.fillRect(0, y + B - GAP / 2 - 9, S, 9);

        const jx = U(r, 55, S - 55);
        g.fillStyle = seam;
        g.fillRect(jx - 1.5, y, 3, B);
        g.fillStyle = "rgba(255,238,200,0.28)";
        g.fillRect(jx + 1.5, y, 1, B);
        for (const nx of [jx - 12, jx + 12]) {
          for (const f of [0.28, 0.72]) nail(g, nx, y + B * f, 2.6);
        }
        g.restore();
      }
      for (let i = 0; i <= 8; i++) {
        g.fillStyle = "rgba(102,48,15,0.48)";
        g.fillRect(0, i * B - GAP / 2 - 0.5, S, GAP + 1);
        g.fillStyle = seam;
        g.fillRect(0, i * B - GAP / 2, S, GAP);
      }
    },
    1,
    1
  );
  if (repX === 1 && repY === 1) return base;
  const tex = base.clone();
  tex.repeat.set(repX, repY);
  tex.needsUpdate = true;
  TEX_CACHE.set(fullKey, tex);
  return tex;
};

export const beamHD = (key = "para5_beam", repX = 1, repY = 1) =>
  ctex(
    key,
    1024,
    512,
    (g, r) => {
      const W = 1024;
      const H = 512;
      const T = H / 7;
      for (let k = 0; k < 7; k++) {
        const y = k * T;
        g.save();
        g.beginPath();
        g.rect(0, y, W, T);
        g.clip();
        g.fillStyle = pick(r, ["#a8743f", "#9e6b39", "#b07a44"]);
        g.fillRect(0, y, W, T);
        for (let i = 0; i < 6; i++) {
          const light = r() < 0.3;
          grain(
            g,
            r,
            W,
            U(r, 0, W),
            y + U(r, 8, T - 8),
            U(r, 250, 700),
            U(r, 1.5, 4),
            U(r, 1.5, 3),
            light ? "rgba(255,232,190,0.12)" : "rgba(85,48,20,0.16)"
          );
        }
        g.fillStyle = "rgba(255,235,195,0.30)";
        g.fillRect(0, y + 3, W, 3);
        const sh = g.createLinearGradient(0, y + T - 12, 0, y + T);
        sh.addColorStop(0, "rgba(60,28,8,0)");
        sh.addColorStop(1, "rgba(60,28,8,0.24)");
        g.fillStyle = sh;
        g.fillRect(0, y + T - 12, W, 12);
        g.restore();
        g.fillStyle = "#4a2510";
        g.fillRect(0, y, W, 3);
      }
    },
    repX,
    repY
  );

export const stoneHD = (
  key = "para5_stone",
  cols: readonly string[] = ["#ddd0bf", "#d3c5b3", "#e5d9c9", "#cabba8"],
  mortar = "#a39584",
  repX = 1,
  repY = 1
) =>
  ctex(
    key,
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      const H = 128;
      const J = 7;
      g.fillStyle = mortar;
      g.fillRect(0, 0, S, S);
      for (let row = 0; row < S / H; row++) {
        const y = row * H;
        let x = row % 2 ? -140 : 0;
        while (x < S) {
          const w = Math.round(U(r, 200, 360));
          const col = pick(r, cols);
          const bx = x + J / 2;
          const by = y + J / 2;
          const bw = w - J;
          const bh = H - J;
          const drawBlock = (dx: number) => {
            g.save();
            rr(g, dx, by, bw, bh, 5);
            g.clip();
            g.fillStyle = col;
            g.fillRect(dx, by, bw, bh);
            g.fillStyle = "rgba(255,250,240,0.24)";
            g.fillRect(dx, by, bw, 6);
            g.fillStyle = "rgba(255,250,240,0.12)";
            g.fillRect(dx, by, 4, bh);
            g.fillStyle = "rgba(70,55,45,0.16)";
            g.fillRect(dx, by + bh - 5, bw, 5);
            for (let s = 0; s < 16; s++) {
              g.fillStyle = r() > 0.5 ? "rgba(255,248,236,0.25)" : "rgba(85,72,58,0.18)";
              g.beginPath();
              g.arc(dx + U(r, 8, bw - 8), by + U(r, 8, bh - 8), U(r, 1, 2.2), 0, TAU);
              g.fill();
            }
            if (r() < 0.18) {
              g.strokeStyle = "rgba(85,72,58,0.26)";
              g.lineWidth = 1.6;
              g.beginPath();
              const cx0 = dx + U(r, 24, bw - 24);
              const cy0 = by + U(r, 14, bh - 14);
              g.moveTo(cx0, cy0);
              g.lineTo(cx0 + U(r, -16, 16), cy0 + U(r, 12, 28));
              g.stroke();
            }
            g.restore();
          };
          wrapX(S, bx, bw, drawBlock);
          x += w;
        }
      }
    },
    repX,
    repY
  );

export const cobbleHD = (repX = 4, repY = 4) =>
  ctex(
    "para5_cobble",
    512,
    512,
    (g, r) => {
      g.save();
      g.scale(0.5, 0.5);
      const S = 1024;
      const R = 42.67;
      g.fillStyle = "#8c7e69";
      g.fillRect(0, 0, S, S);
      const cols = ["#c8bea9", "#bdb29e", "#d3c9b7", "#b5a994", "#ccc2b0", "#bfb6a6"];
      for (let row = 0; row < 24; row++) {
        const y = row * R;
        let x = row % 2 ? -30 : 0;
        while (x < S) {
          const w = U(r, 48, 72);
          const h = R - 5;
          const col = pick(r, cols);
          wrapX(S, x + 2.5, w - 5, (dx) => {
            g.save();
            rr(g, dx, y + 2.5, w - 5, h, 8);
            g.clip();
            g.fillStyle = col;
            g.fillRect(dx, y + 2.5, w - 5, h);
            const gr = g.createLinearGradient(dx, y + 2.5, dx + w - 5, y + 2.5 + h);
            gr.addColorStop(0, "rgba(255,248,236,0.22)");
            gr.addColorStop(0.55, "rgba(255,248,236,0)");
            gr.addColorStop(1, "rgba(65,52,38,0.20)");
            g.fillStyle = gr;
            g.fillRect(dx, y + 2.5, w - 5, h);
            g.restore();
          });
          x += w;
        }
      }
      g.restore();
    },
    repX,
    repY
  );

export const grassHD = (rep = 24) =>
  ctex(
    "para5_grass",
    512,
    512,
    (g, r) => {
      g.save();
      g.scale(0.5, 0.5);
      const S = 1024;
      g.fillStyle = "#72b13b";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 16; i++) {
        const x = U(r, 0, S);
        const y = U(r, 0, S);
        const rad = U(r, 120, 320);
        const light = r() > 0.5;
        wrap2(S, S, x, y, rad * 1.4, (xx, yy) =>
          blotch(g, xx, yy, rad, 1.4, light ? "142,202,82" : "88,150,46", 0.36)
        );
      }
      g.lineWidth = 2;
      g.lineCap = "round";
      g.lineJoin = "round";
      for (let i = 0; i < 650; i++) {
        const x = U(r, 0, S);
        const y = U(r, 0, S);
        const h = U(r, 7, 16);
        const lean = U(r, -3, 3);
        const light = r() < 0.42;
        wrap2(S, S, x, y, 20, (xx, yy) => {
          g.strokeStyle = light ? "rgba(170,222,102,0.40)" : "rgba(74,134,36,0.44)";
          g.beginPath();
          g.moveTo(xx - 3 + lean, yy - h);
          g.lineTo(xx, yy);
          g.lineTo(xx + 3 + lean, yy - h * 0.8);
          g.stroke();
        });
      }
      for (let i = 0; i < 20; i++) {
        const x = U(r, 0, S);
        const y = U(r, 0, S);
        const c = pick(r, ["#f7f3e8", "#f4d24a", "#f3a9bb", "#f7f3e8"]);
        wrap2(S, S, x, y, 8, (xx, yy) => {
          g.fillStyle = c;
          g.beginPath();
          g.arc(xx, yy, 3.8, 0, TAU);
          g.fill();
          g.fillStyle = "rgba(240,190,60,0.9)";
          g.beginPath();
          g.arc(xx, yy, 1.5, 0, TAU);
          g.fill();
        });
      }
      g.restore();
    },
    rep,
    rep
  );

/** High-resolution storybook patchwork farmland with crop furrows, hedgerows & lanes */
export const farmlandHD = () =>
  ctex(
    "para5_farmland_hd",
    1024,
    1024,
    (g, r) => {
      g.save();
      g.scale(0.5, 0.5);
      const S = 2048;
      g.fillStyle = "#5ea33a";
      g.fillRect(0, 0, S, S);

      // Large geometric/organic agricultural fields with furrows & hedgerows
      const fieldCols = [
        "#73b844",
        "#61a438",
        "#85c652",
        "#dfbd62",
        "#d0a64c",
        "#508c32",
        "#94cc5a",
        "#a8784c",
      ];
      const grid = 6;
      const cell = S / grid;
      for (let gy = 0; gy < grid; gy++) {
        for (let gx = 0; gx < grid; gx++) {
          const x0 = gx * cell + U(r, -18, 18);
          const y0 = gy * cell + U(r, -18, 18);
          const w = cell + U(r, -10, 14);
          const h = cell + U(r, -10, 14);
          const col = pick(r, fieldCols);

          g.save();
          rr(g, x0 + 10, y0 + 10, w - 20, h - 20, 24);
          g.clip();
          g.fillStyle = col;
          g.fillRect(x0, y0, w, h);

          // Plowed crop lines across field
          const angle = pick(r, [0, 0.25, -0.25, 1.57]);
          g.translate(x0 + w * 0.5, y0 + h * 0.5);
          g.rotate(angle);
          g.strokeStyle = col === "#dfbd62" || col === "#d0a64c"
            ? "rgba(148,106,36,0.28)"
            : "rgba(42,84,26,0.22)";
          g.lineWidth = 4;
          for (let py = -w; py < w; py += 20) {
            g.beginPath();
            g.moveTo(-w, py);
            g.lineTo(w, py);
            g.stroke();
          }
          g.restore();

          // Lush dark-green hedgerow border around each field
          g.strokeStyle = "#3c7426";
          g.lineWidth = 14;
          rr(g, x0 + 8, y0 + 8, w - 16, h - 16, 22);
          g.stroke();
          g.strokeStyle = "#8cd054";
          g.lineWidth = 4;
          rr(g, x0 + 13, y0 + 13, w - 26, h - 26, 20);
          g.stroke();
        }
      }

      // Winding dusty country road
      g.strokeStyle = "#8a6842";
      g.lineWidth = 46;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, 480);
      g.bezierCurveTo(600, 340, 1360, 1280, S, 1020);
      g.stroke();
      g.strokeStyle = "#dfc08e";
      g.lineWidth = 34;
      g.stroke();

      // Hedgerow tree canopy puffs along field edges
      for (let i = 0; i < 120; i++) {
        const tx = U(r, 0, S);
        const ty = U(r, 0, S);
        const tr = U(r, 14, 30);
        wrap2(S, S, tx, ty, tr + 4, (xx, yy) => {
          g.fillStyle = "rgba(38,76,22,0.72)";
          g.beginPath();
          g.arc(xx + 3, yy + 4, tr, 0, TAU);
          g.fill();
          g.fillStyle = r() > 0.4 ? "#599e36" : "#74b844";
          g.beginPath();
          g.arc(xx, yy, tr * 0.85, 0, TAU);
          g.fill();
        });
      }
      g.restore();
    },
    3,
    3
  );

export const dirtPathHD = (repX = 4, repY = 2) =>
  ctex(
    "para5_dirt",
    512,
    512,
    (g, r) => {
      g.save();
      g.scale(0.5, 0.5);
      const S = 1024;
      g.fillStyle = "#dfb98a";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 20; i++) {
        const x = U(r, 0, S);
        const y = U(r, 0, S);
        const rad = U(r, 80, 220);
        const light = r() > 0.5;
        wrap2(S, S, x, y, rad * 1.4, (xx, yy) =>
          blotch(g, xx, yy, rad, 1.4, light ? "244,220,180" : "172,130,84", 0.25)
        );
      }
      for (let i = 0; i < 240; i++) {
        const x = U(r, 0, S);
        const y = U(r, 0, S);
        const rad = U(r, 2, 5.5);
        wrap2(S, S, x, y, 10, (xx, yy) => {
          g.fillStyle = r() > 0.5 ? "rgba(130,98,64,0.32)" : "rgba(255,244,224,0.38)";
          g.beginPath();
          g.ellipse(xx, yy, rad, rad * 0.68, 0.3, 0, TAU);
          g.fill();
        });
      }
      g.restore();
    },
    repX,
    repY
  );

export const roofHD = (col: string, slate = false) =>
  ctex(`para5_roof_${col}_${slate ? 1 : 0}`, 1024, 1024, (g, r) => {
    const S = 1024;
    const C = 64;
    const TW = slate ? 52 : 77;
    g.fillStyle = col;
    g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / C; row++) {
      const y = row * C;
      const off = ((row % 2) * TW) / 2 + U(r, -5, 5);
      const n = Math.ceil(S / TW) + 1;
      for (let i = 0; i < n; i++) {
        const x = i * TW - off;
        const tone = U(r, -1, 1);
        const fill = tone > 0 ? `rgba(255,240,225,${0.12 * tone})` : `rgba(60,25,20,${-0.12 * tone})`;
        wrapX(S, x, TW, (xx) => {
          g.fillStyle = fill;
          g.fillRect(xx, y, TW, C);
          const gr = g.createLinearGradient(xx, 0, xx + TW, 0);
          gr.addColorStop(0, "rgba(255,240,225,0.14)");
          gr.addColorStop(0.55, "rgba(255,240,225,0)");
          gr.addColorStop(1, slate ? "rgba(20,25,35,0.12)" : "rgba(60,25,20,0.14)");
          g.fillStyle = gr;
          g.fillRect(xx, y, TW, C);
          g.fillStyle = slate ? "rgba(20,25,35,0.22)" : "rgba(60,25,20,0.20)";
          g.fillRect(xx, y, 2, C);
        });
      }
      g.fillStyle = slate ? "rgba(220,230,245,0.20)" : "rgba(255,235,220,0.24)";
      g.fillRect(0, y + C - 9, S, 3);
      g.fillStyle = slate ? "rgba(15,20,30,0.30)" : "rgba(55,22,18,0.30)";
      g.fillRect(0, y + C - 5, S, 5);
    }
  });

export const facadeHD = (key: string, wallCol: string, shutterCol: string, brick = false) =>
  ctex(`para5_fac_${key}_${brick ? 1 : 0}`, 512, 512, (g, r) => {
    g.save();
    g.scale(0.5, 0.5);
    const S = 1024;
    g.fillStyle = wallCol;
    g.fillRect(0, 0, S, S);
    if (brick) {
      const BH = 32;
      const BW = 84;
      const bricks = ["#cf5e30", "#d96c3d", "#c65428", "#dca55f"];
      g.fillStyle = "#efe0c4";
      g.fillRect(0, 0, S, S);
      for (let row = 0; row < S / BH; row++) {
        const y = row * BH;
        const off = (row % 2) * (BW * 0.5);
        for (let col = -1; col < S / BW + 1; col++) {
          g.fillStyle = pick(r, bricks);
          g.fillRect(col * BW + off + 3, y + 3, BW - 6, BH - 6);
        }
      }
    } else {
      for (let i = 0; i < 16; i++) {
        blotch(g, U(r, 0, S), U(r, 0, S), U(r, 90, 220), 1.4, r() > 0.5 ? "255,246,232" : "110,92,74", 0.06);
      }
      // Subtle timber framing posts on plaster facades
      g.fillStyle = "#7a4e32";
      g.fillRect(0, 0, 28, S);
      g.fillRect(S - 28, 0, 28, S);
      g.fillRect(0, 420, S, 22);
    }
    g.fillStyle = "#c9bfb0";
    g.fillRect(0, S - 92, S, 92);
    g.fillStyle = "rgba(85,72,58,0.34)";
    g.fillRect(0, S - 95, S, 5);

    const curtains = ["#f5c4c8", "#f3e3c6", "#d7e6cf"];
    const xs = [180, 512, 844];
    const ys = [230, 620];
    for (const wy of ys) {
      for (const wx of xs) {
        if (wy === 620 && wx === 512) {
          g.fillStyle = "#f7f2e8";
          g.beginPath();
          g.arc(wx, wy + 24, 84, Math.PI, 0);
          g.lineTo(wx + 84, S - 92);
          g.lineTo(wx - 84, S - 92);
          g.closePath();
          g.fill();
          g.fillStyle = shutterCol;
          g.beginPath();
          g.arc(wx, wy + 28, 68, Math.PI, 0);
          g.lineTo(wx + 68, S - 92);
          g.lineTo(wx - 68, S - 92);
          g.closePath();
          g.fill();
          g.fillStyle = "#f4c542";
          g.beginPath();
          g.arc(wx + 42, wy + 130, 8, 0, TAU);
          g.fill();
          continue;
        }
        g.fillStyle = shutterCol;
        g.fillRect(wx - 118, wy - 86, 48, 172);
        g.fillRect(wx + 70, wy - 86, 48, 172);
        g.fillStyle = "rgba(40,34,46,0.20)";
        for (let sy = wy - 76; sy < wy + 80; sy += 14) {
          g.fillRect(wx - 114, sy, 40, 3);
          g.fillRect(wx + 74, sy, 40, 3);
        }
        g.fillStyle = "#f7f2e8";
        g.fillRect(wx - 70, wy - 92, 140, 184);
        const gl = g.createLinearGradient(wx, wy - 78, wx, wy + 78);
        gl.addColorStop(0, "#8d9cdb");
        gl.addColorStop(1, "#5761a8");
        g.fillStyle = gl;
        g.fillRect(wx - 56, wy - 78, 112, 156);
        if (r() < 0.45) {
          g.fillStyle = pick(r, curtains);
          g.beginPath();
          g.moveTo(wx - 56, wy - 78);
          g.lineTo(wx - 16, wy - 78);
          g.quadraticCurveTo(wx - 34, wy + 10, wx - 56, wy + 78);
          g.closePath();
          g.fill();
          g.beginPath();
          g.moveTo(wx + 56, wy - 78);
          g.lineTo(wx + 16, wy - 78);
          g.quadraticCurveTo(wx + 34, wy + 10, wx + 56, wy + 78);
          g.closePath();
          g.fill();
        }
        g.save();
        g.beginPath();
        g.rect(wx - 56, wy - 78, 112, 156);
        g.clip();
        g.fillStyle = "rgba(255,255,255,0.44)";
        g.beginPath();
        g.moveTo(wx - 56, wy - 20);
        g.lineTo(wx + 20, wy - 96);
        g.lineTo(wx + 42, wy - 96);
        g.lineTo(wx - 56, wy + 2);
        g.closePath();
        g.fill();
        g.restore();
        g.fillStyle = "#f7f2e8";
        g.fillRect(wx - 4, wy - 78, 8, 156);
        g.fillRect(wx - 56, wy - 4, 112, 8);
        g.fillStyle = "#efe7d8";
        g.fillRect(wx - 82, wy + 86, 164, 18);
      }
    }
    g.restore();
  });

/** Ripstop stitched parachute/balloon silk texture with gore panels, stitch ticks & load tapes */
export const stripesHD = (key: string, c1: string, c2: string, bands = 12) =>
  ctex(`para5_str_${key}_${bands}`, 1024, 512, (g) => {
    const W = 1024;
    const H = 512;
    const bw = W / bands;
    for (let i = 0; i < bands; i++) {
      g.fillStyle = i % 2 === 0 ? c1 : c2;
      g.fillRect(i * bw, 0, bw + 1, H);
      const gr = g.createLinearGradient(i * bw, 0, (i + 1) * bw, 0);
      gr.addColorStop(0, "rgba(255,255,255,0.18)");
      gr.addColorStop(0.5, "rgba(255,255,255,0)");
      gr.addColorStop(1, "rgba(55,28,36,0.16)");
      g.fillStyle = gr;
      g.fillRect(i * bw, 0, bw, H);
      g.fillStyle = "rgba(68,36,42,0.42)";
      g.fillRect(i * bw, 0, 2.5, H);
      // Stitched ripstop crosshatch & gore stitch ticks
      g.strokeStyle = "rgba(255,255,255,0.18)";
      g.lineWidth = 1.5;
      g.setLineDash([5, 6]);
      g.beginPath();
      g.moveTo(i * bw + 6, 0);
      g.lineTo(i * bw + 6, H);
      g.stroke();
      g.setLineDash([]);
    }
    // Subtle ripstop micro-grid
    g.strokeStyle = "rgba(45,25,35,0.08)";
    g.lineWidth = 1;
    for (let x = 0; x < W; x += 24) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    g.strokeStyle = "rgba(68,36,42,0.24)";
    g.lineWidth = 2.5;
    for (let y = 96; y < H; y += 96) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    g.fillStyle = "rgba(55,32,40,0.30)";
    g.fillRect(0, H - 22, W, 22);
  });

export const flatRadialChuteHD = () =>
  ctex("para5_flatchute", 1024, 1024, (g) => {
    const C = 512;
    const R = 508;
    const wedges = 12;
    for (let i = 0; i < wedges; i++) {
      const a0 = (i / wedges) * TAU;
      const a1 = ((i + 1) / wedges) * TAU;
      g.fillStyle = i % 2 === 0 ? "#e85648" : "#fcf4e6";
      g.beginPath();
      g.moveTo(C, C);
      g.arc(C, C, R, a0, a1);
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(68,36,42,0.48)";
      g.lineWidth = 3.5;
      g.stroke();
    }
    g.strokeStyle = "rgba(68,36,42,0.24)";
    g.lineWidth = 2.5;
    for (const rrVal of [178, 312, 432, 496]) {
      g.beginPath();
      g.arc(C, C, rrVal, 0, TAU);
      g.stroke();
    }
    g.save();
    g.setLineDash([14, 12]);
    g.strokeStyle = "rgba(255,235,120,0.95)";
    g.lineWidth = 7;
    g.beginPath();
    g.arc(C, C, 179, 0, TAU);
    g.stroke();
    g.restore();
  });

export const targetHD = () =>
  ctex("para5_target", 1024, 1024, (g) => {
    const C = 512;
    g.clearRect(0, 0, 1024, 1024);
    const rings: [number, string][] = [
      [482, "#3d2530"],
      [468, "#faf4e8"],
      [386, "#e85648"],
      [298, "#faf4e8"],
      [210, "#e85648"],
      [126, "#faf4e8"],
      [68, "#f6cb46"],
    ];
    for (const [rad, col] of rings) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(C, C, rad, 0, TAU);
      g.fill();
      g.strokeStyle = "#3d2530";
      g.lineWidth = 4;
      g.stroke();
    }
  });

export const mudHD = () =>
  ctex("para5_mud", 1024, 1024, (g, r) => {
    g.fillStyle = "#7a5130";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 60; i++) {
      const light = r() > 0.45;
      blotch(g, U(r, 0, 1024), U(r, 0, 1024), U(r, 56, 170), 1.3, light ? "154,108,68" : "82,48,24", 0.46);
    }
    for (let i = 0; i < 24; i++) {
      const x = U(r, 64, 960);
      const y = U(r, 64, 960);
      const rad = U(r, 16, 48);
      g.strokeStyle = "rgba(232,196,152,0.55)";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(x, y, rad, 0, TAU);
      g.stroke();
    }
  });

export const blueprintHD = () =>
  ctex("para5_blueprint", 1024, 1024, (g) => {
    g.fillStyle = "#1d4a7c";
    g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(180,228,255,0.20)";
    g.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 64) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 1024);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(1024, i);
      g.stroke();
    }
    g.strokeStyle = "rgba(180,228,255,0.45)";
    g.lineWidth = 4;
    g.strokeRect(36, 36, 952, 952);
    // Canopy elevation schematic with shroud convergence & stitch marks
    g.strokeStyle = "#f4f9ff";
    g.lineWidth = 8;
    g.beginPath();
    g.arc(512, 412, 268, Math.PI, 0);
    g.closePath();
    g.stroke();
    for (let i = -3; i <= 3; i++) {
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(512 + i * 82, 412);
      g.lineTo(512, 710);
      g.stroke();
    }
    // Dotted dimension arc & harness circle
    g.setLineDash([12, 10]);
    g.strokeStyle = "#ffe074";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(512, 412, 304, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = "#f4f9ff";
    g.font = "900 54px sans-serif";
    g.textAlign = "center";
    g.fillText("STITCH FOR STITCH", 512, 855);
    g.font = "700 32px sans-serif";
    g.fillStyle = "#ffe074";
    g.fillText("12-GORE SILK CANOPY · SPEC A1", 512, 916);
  });

export const quiltHD = () =>
  ctex("para5_quilt", 512, 512, (g) => {
    const cols = ["#c94e46", "#f2cf78", "#4d8ac8", "#f6ebd4"];
    const sz = 64;
    for (let y = 0; y < 512; y += sz) {
      for (let x = 0; x < 512; x += sz) {
        const idx = ((x / sz) + (y / sz)) % cols.length;
        g.fillStyle = cols[idx];
        g.fillRect(x, y, sz, sz);
        g.strokeStyle = "rgba(45,25,35,0.28)";
        g.lineWidth = 2;
        g.strokeRect(x + 2, y + 2, sz - 4, sz - 4);
      }
    }
  });

export const braidedRugHD = () =>
  ctex("para5_rug", 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    const rings: [number, string][] = [
      [246, "#3a4c78"],
      [216, "#d97a46"],
      [182, "#f0d494"],
      [144, "#9e3e3e"],
      [104, "#568c74"],
      [64, "#d97a46"],
    ];
    for (const [r, c] of rings) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(256, 256, r, 0, TAU);
      g.fill();
      g.strokeStyle = "rgba(40,25,20,0.35)";
      g.lineWidth = 4;
      g.stroke();
    }
  });

export const bannerSignHD = (key: string, topText: string, subText: string, bg: string, fg: string) =>
  ctex(key, 1024, 256, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = "#241726";
    g.lineWidth = 12;
    g.strokeRect(10, 10, 1004, 236);
    g.strokeStyle = "#f6d25a";
    g.lineWidth = 6;
    g.strokeRect(24, 24, 976, 208);
    g.fillStyle = fg;
    g.font = "900 72px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(topText, 512, subText ? 96 : 132);
    if (subText) {
      g.font = "800 44px sans-serif";
      g.fillStyle = "#ffe688";
      g.fillText(subText, 512, 180);
    }
  });

export const glassHighlightHD = () =>
  ctex("para5_glass", 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.fillStyle = "rgba(185,238,255,0.08)";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(255,255,255,0.22)";
    g.beginPath();
    g.moveTo(48, 0);
    g.lineTo(114, 0);
    g.lineTo(0, 220);
    g.lineTo(0, 140);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(148, 0);
    g.lineTo(174, 0);
    g.lineTo(0, 320);
    g.lineTo(0, 286);
    g.closePath();
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.34)";
    g.lineWidth = 6;
    g.strokeRect(6, 6, 500, 500);
  });

export const cloudHD = (seed: number, pal: { lit: string; mid: string; shade: string }) => {
  const hex2rgb = (h: string) => {
    const n = parseInt(h.slice(1), 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  };
  return ctex(`para5_cloud_${seed}_${pal.lit}`, 512, 256, (g, r) => {
    g.save();
    g.scale(0.5, 0.5);
    g.clearRect(0, 0, 1024, 512);
    const lobes: [number, number, number][] = [];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const x = 180 + f * 660 + U(r, -24, 24);
      const arch = Math.sin(f * Math.PI);
      const rad = 82 + arch * 94 + U(r, -12, 16);
      const y = 330 - arch * 68 + U(r, -12, 12);
      lobes.push([x, y, rad]);
    }
    const drawLayer = (rgb: string, ox: number, oy: number, sc: number) => {
      for (const [x, y, rad] of lobes) {
        const lx = x + ox * rad;
        const ly = y + oy * rad;
        const lr = rad * sc;
        const gr = g.createRadialGradient(lx, ly, lr * 0.45, lx, ly, lr * 1.15);
        gr.addColorStop(0, `rgba(${rgb},1)`);
        gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr;
        g.beginPath();
        g.arc(lx, ly, lr * 1.15, 0, TAU);
        g.fill();
      }
    };
    drawLayer(hex2rgb(pal.shade), 0.04, 0.12, 1.0);
    drawLayer(hex2rgb(pal.mid), -0.04, -0.10, 0.90);
    drawLayer(hex2rgb(pal.lit), -0.10, -0.24, 0.72);
    g.globalCompositeOperation = "destination-out";
    const cut = g.createLinearGradient(0, 356, 0, 412);
    cut.addColorStop(0, "rgba(0,0,0,0)");
    cut.addColorStop(1, "rgba(0,0,0,1)");
    g.fillStyle = cut;
    g.fillRect(0, 356, 1024, 160);
    g.globalCompositeOperation = "source-over";
    g.restore();
  });
};

function makeWaterData(key: string, coverM: number, nArcs: number, nGlints: number) {
  return ctex(
    key,
    1024,
    1024,
    (g, r) => {
      g.clearRect(0, 0, 1024, 1024);
      const pxPerM = 1024 / coverM;
      for (let i = 0; i < nArcs; i++) {
        const x = U(r, 0, 1024);
        const y = U(r, 0, 1024);
        const w = U(r, 18, 44) * (pxPerM / 128);
        const sag = w * U(r, 0.25, 0.42);
        const lw = U(r, 3, 5);
        wrap2(1024, 1024, x, y, w, (xx, yy) => {
          g.strokeStyle = "rgba(0,255,0,0.9)";
          g.lineWidth = lw;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(xx - w * 0.5, yy + lw * 1.5);
          g.quadraticCurveTo(xx, yy - sag + lw * 1.5, xx + w * 0.5, yy + lw * 1.5);
          g.stroke();

          g.strokeStyle = "rgba(255,0,0,0.95)";
          g.beginPath();
          g.moveTo(xx - w * 0.5, yy);
          g.quadraticCurveTo(xx, yy - sag, xx + w * 0.5, yy);
          g.stroke();
        });
      }
      for (let i = 0; i < nGlints; i++) {
        const x = U(r, 0, 1024);
        const y = U(r, 0, 1024);
        const w = U(r, 40, 130);
        wrap2(1024, 1024, x, y, w, (xx, yy) => {
          g.strokeStyle = "rgba(0,0,255,0.9)";
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(xx - w * 0.5, yy);
          g.lineTo(xx + w * 0.5, yy);
          g.stroke();
        });
      }
    },
    1,
    1,
    true
  );
}

export const waterNearHD = () => makeWaterData("para5_wnear", 8, 28, 5);
export const waterFarHD = () => makeWaterData("para5_wfar", 40, 220, 28);

export const glowSpriteTex = () =>
  ctex("para5_glow", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
    gr.addColorStop(0, "rgba(255,244,205,0.95)");
    gr.addColorStop(0.28, "rgba(255,214,142,0.52)");
    gr.addColorStop(0.65, "rgba(255,172,110,0.14)");
    gr.addColorStop(1, "rgba(255,150,90,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });

export const starFxTex = () =>
  ctex("para5_starfx", 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = "#ffe666";
    g.strokeStyle = "#241726";
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const r = i % 2 === 0 ? 50 : 22;
      const x = 64 + Math.cos(a) * r;
      const y = 64 + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    g.stroke();
  });

export const windLineTex = () =>
  ctex("para5_windline", 64, 256, (g) => {
    g.clearRect(0, 0, 64, 256);
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.72)");
    gr.addColorStop(0.65, "rgba(255,255,255,0.72)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.strokeStyle = gr;
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(32, 14);
    g.lineTo(32, 242);
    g.stroke();
  });

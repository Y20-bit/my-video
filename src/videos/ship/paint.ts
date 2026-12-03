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
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  TEX_CACHE.set(fullKey, tex);
  return tex;
}

function wrapX(W: number, x: number, w: number, fn: (xx: number) => void) {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
}

function wrap2(W: number, H: number, x: number, y: number, rad: number, fn: (xx: number, yy: number) => void) {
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

function blotch(g: CanvasRenderingContext2D, x: number, y: number, rad: number, sx: number, rgb: string, a: number) {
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

function grain(g: CanvasRenderingContext2D, r: () => number, W: number, x: number, y: number, len: number, amp: number, lw: number, col: string) {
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
      g.quadraticCurveTo(x1 - len / n / 2, y + (dy[i - 1] + dy[i]) / 2 + (i % 2 ? 0.3 : -0.3) * amp, x1, y + dy[i]);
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

/** Sunlit or weathered wood planks */
export const planksHD = (key = "ship_planks", repX = 2, repY = 2, warm = true) => {
  const baseKey = `${key}_${warm ? "warm" : "dark"}`;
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
        ? ["#ecc088", "#e5b67d", "#f1c790", "#dfb076", "#e9bc82"]
        : ["#bc8d5e", "#b08254", "#c49668", "#a6784b", "#b7885a"];
      const seam = warm ? "#653110" : "#492412";

      for (let i = 0; i < 8; i++) {
        const y = i * B;
        g.save();
        g.beginPath();
        g.rect(0, y, S, B);
        g.clip();
        g.fillStyle = pick(r, fills);
        g.fillRect(0, y, S, B);
        for (let k = 0; k < 5; k++) {
          const x = U(r, 0, S);
          const rad = U(r, 60, 130);
          const light = r() > 0.5;
          wrapX(S, x - rad * 3, rad * 6, (xx) =>
            blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,238,204" : "145,86,38", light ? 0.12 : 0.08)
          );
        }
        for (let k = 0; k < 10; k++) {
          const light = r() < 0.3;
          grain(g, r, S, U(r, 0, S), y + U(r, 9, B - 9), U(r, 250, 720), U(r, 1, 3), U(r, 1, 2), light ? "rgba(255,238,205,0.14)" : "rgba(138,80,34,0.13)");
        }
        if (r() < 0.35) {
          const kx = U(r, 70, S - 70);
          const ky = y + U(r, 35, B - 35);
          g.strokeStyle = "rgba(140,82,36,0.20)";
          g.lineWidth = 1.5;
          g.beginPath();
          g.ellipse(kx, ky, 18, 9, 0, 0, TAU);
          g.stroke();
        }
        g.fillStyle = "rgba(255,240,205,0.34)";
        g.fillRect(0, y + GAP / 2 + 0.5, S, 1.5);
        const sh = g.createLinearGradient(0, y + B - GAP / 2 - 9, 0, y + B - GAP / 2);
        sh.addColorStop(0, "rgba(80,35,10,0)");
        sh.addColorStop(1, "rgba(80,35,10,0.22)");
        g.fillStyle = sh;
        g.fillRect(0, y + B - GAP / 2 - 9, S, 9);

        const jx = U(r, 60, S - 60);
        g.fillStyle = seam;
        g.fillRect(jx - 1.5, y, 3, B);
        for (const nx of [jx - 12, jx + 12]) {
          for (const f of [0.28, 0.72]) nail(g, nx, y + B * f, 2.5);
        }
        g.restore();
      }
      for (let i = 0; i <= 8; i++) {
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

/** Harbor limestone seawall masonry with tide line stain */
export const quayStoneHD = (repX = 3, repY = 1) =>
  ctex(
    "ship_quay_stone",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      const H = 128;
      const J = 7;
      g.fillStyle = "#9d907d";
      g.fillRect(0, 0, S, S);
      const cols = ["#dfd2bf", "#d4c6b2", "#e6daca", "#cabca7"];
      for (let row = 0; row < S / H; row++) {
        const y = row * H;
        let x = row % 2 ? -140 : 0;
        while (x < S) {
          const w = Math.round(U(r, 190, 340));
          const col = pick(r, cols);
          const bx = x + J / 2;
          const by = y + J / 2;
          const bw = w - J;
          const bh = H - J;
          wrapX(S, bx, bw, (dx) => {
            g.save();
            rr(g, dx, by, bw, bh, 5);
            g.clip();
            g.fillStyle = col;
            g.fillRect(dx, by, bw, bh);
            g.fillStyle = "rgba(255,250,240,0.22)";
            g.fillRect(dx, by, bw, 6);
            g.fillStyle = "rgba(65,52,40,0.14)";
            g.fillRect(dx, by + bh - 5, bw, 5);
            for (let s = 0; s < 14; s++) {
              g.fillStyle = r() > 0.5 ? "rgba(255,248,236,0.22)" : "rgba(85,72,58,0.16)";
              g.beginPath();
              g.arc(dx + U(r, 8, bw - 8), by + U(r, 8, bh - 8), U(r, 1, 2.2), 0, TAU);
              g.fill();
            }
            g.restore();
          });
          x += w;
        }
      }
      // Subtle seaweed/salt dampness along bottom 28% tide band
      const tide = g.createLinearGradient(0, S * 0.68, 0, S);
      tide.addColorStop(0, "rgba(42,76,72,0)");
      tide.addColorStop(0.5, "rgba(38,68,62,0.22)");
      tide.addColorStop(1, "rgba(28,54,48,0.42)");
      g.fillStyle = tide;
      g.fillRect(0, S * 0.68, S, S * 0.32);
    },
    repX,
    repY
  );

/** Staggered harbor pier flagstones */
export const cobblePierHD = (repX = 4, repY = 3) =>
  ctex(
    "ship_cobble_pier",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      const R = 64;
      g.fillStyle = "#91836e";
      g.fillRect(0, 0, S, S);
      const cols = ["#cfc2ae", "#c3b6a0", "#d8ccb8", "#bdb09a", "#cbc0ab"];
      for (let row = 0; row < 16; row++) {
        const y = row * R;
        let x = row % 2 ? -40 : 0;
        while (x < S) {
          const w = U(r, 96, 150);
          const col = pick(r, cols);
          wrapX(S, x + 3, w - 6, (dx) => {
            g.save();
            rr(g, dx, y + 3, w - 6, R - 6, 8);
            g.clip();
            g.fillStyle = col;
            g.fillRect(dx, y + 3, w - 6, R - 6);
            g.fillStyle = "rgba(255,250,240,0.18)";
            g.fillRect(dx, y + 3, w - 6, 4);
            g.fillStyle = "rgba(65,52,38,0.14)";
            g.fillRect(dx, y + R - 7, w - 6, 4);
            g.restore();
          });
          x += w;
        }
      }
    },
    repX,
    repY
  );

/** Riveted Cargo Ship Hull Plates (upper navy/slate, crisp white waterline stripe, lower oxide red) */
export const hullSteelHD = () =>
  ctex(
    "ship_hull_steel_v1",
    1024,
    512,
    (g, r) => {
      const W = 1024;
      const H = 512;
      // Upper topsides: weathered deep marine teal-navy
      g.fillStyle = "#2d4c68";
      g.fillRect(0, 0, W, H * 0.56);
      // Boot-top white Plimsoll band
      g.fillStyle = "#f2eee4";
      g.fillRect(0, H * 0.56, W, H * 0.06);
      // Anti-fouling lower hull: vibrant maritime oxide red-rust
      g.fillStyle = "#b83b32";
      g.fillRect(0, H * 0.62, W, H * 0.38);

      // Steel plate courses + rivets
      const rows = 8;
      const rh = H / rows;
      for (let row = 0; row < rows; row++) {
        const y = row * rh;
        let x = row % 2 ? -64 : 0;
        while (x < W) {
          const pw = U(r, 110, 170);
          const shade = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(18,24,36,0.08)";
          g.fillStyle = shade;
          g.fillRect(x, y, pw, rh);
          g.strokeStyle = "rgba(20,24,32,0.34)";
          g.lineWidth = 2.2;
          g.strokeRect(x, y, pw, rh);
          // Rivets along top/left edges
          for (let rx = x + 10; rx < x + pw - 6; rx += 16) {
            g.fillStyle = "rgba(24,28,36,0.38)";
            g.beginPath();
            g.arc(rx, y + 7, 1.8, 0, TAU);
            g.fill();
            g.fillStyle = "rgba(255,250,242,0.20)";
            g.beginPath();
            g.arc(rx - 0.6, y + 6.4, 1.0, 0, TAU);
            g.fill();
          }
          x += pw;
        }
      }
      // Subtle salt & rust streaks below deck edge and porthole level
      for (let i = 0; i < 26; i++) {
        const sx = U(r, 12, W - 12);
        const sy = U(r, 18, H * 0.54);
        const len = U(r, 24, 92);
        const gr = g.createLinearGradient(sx, sy, sx, sy + len);
        gr.addColorStop(0, r() > 0.45 ? "rgba(168,82,42,0.34)" : "rgba(240,245,250,0.22)");
        gr.addColorStop(1, "rgba(168,82,42,0)");
        g.fillStyle = gr;
        g.fillRect(sx - 3, sy, 6, len);
      }
    },
    2,
    1
  );

/** Kuwait 1964 Port Warehouse Facade */
export const warehouseHD = (seedTag = "wh_a", baseHex = "#e5d1b2", trimHex = "#2e6478", signText = "KUWAIT PORT · BERTH 4") =>
  ctex(
    `ship_${seedTag}`,
    1024,
    512,
    (g, r) => {
      const W = 1024;
      const H = 512;
      g.fillStyle = baseHex;
      g.fillRect(0, 0, W, H);
      // Corrugated vertical ribs on upper half
      for (let x = 0; x < W; x += 24) {
        g.fillStyle = "rgba(255,250,240,0.12)";
        g.fillRect(x, 0, 8, H * 0.44);
        g.fillStyle = "rgba(65,50,40,0.10)";
        g.fillRect(x + 12, 0, 8, H * 0.44);
      }
      // Stone plinth base
      g.fillStyle = "#c8b59b";
      g.fillRect(0, H * 0.88, W, H * 0.12);
      g.fillStyle = "#4d3c30";
      g.fillRect(0, H * 0.44, W, 8);

      // Painted port signage band
      g.fillStyle = trimHex;
      g.fillRect(W * 0.14, H * 0.14, W * 0.72, 62);
      g.strokeStyle = "#f7eed8";
      g.lineWidth = 4;
      g.strokeRect(W * 0.14 + 5, H * 0.14 + 5, W * 0.72 - 10, 52);
      g.fillStyle = "#fcf6e8";
      g.font = "bold 32px Arial, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(signText, W * 0.5, H * 0.14 + 32);

      // 3 arched cargo loading bays
      for (let i = 0; i < 3; i++) {
        const bx = 135 + i * 285;
        const bw = 185;
        const bh = 210;
        const by = H - bh;
        g.fillStyle = "#3f3842";
        g.beginPath();
        g.roundRect(bx, by, bw, bh, [26, 26, 0, 0]);
        g.fill();
        g.strokeStyle = "#f2e5ce";
        g.lineWidth = 6;
        g.stroke();
        // Horizontal roll-up shutter slats
        for (let sy = by + 26; sy < H - 8; sy += 16) {
          g.fillStyle = sy % 32 === 0 ? "#667486" : "#566374";
          g.fillRect(bx + 10, sy, bw - 20, 11);
        }
      }
      // Subtle weathering
      for (let i = 0; i < 12; i++) {
        blotch(g, U(r, 0, W), U(r, 0, H), U(r, 40, 100), 1.4, "120,90,60", 0.08);
      }
    },
    1,
    1
  );

/** Wooden Cargo Crate */
export const crateWoodHD = (label = "CARGO") =>
  ctex(
    `ship_crate_${label}`,
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#d9a362";
      g.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 64) {
        g.fillStyle = r() > 0.5 ? "#dfab6a" : "#cf9756";
        g.fillRect(0, y, S, 60);
        g.fillStyle = "#5c2e12";
        g.fillRect(0, y + 60, S, 4);
      }
      // Outer frame & diagonal brace
      g.strokeStyle = "#5c2e12";
      g.lineWidth = 4;
      g.fillStyle = "#e6b678";
      g.fillRect(0, 0, S, 48);
      g.fillRect(0, S - 48, S, 48);
      g.fillRect(0, 0, 48, S);
      g.fillRect(S - 48, 0, 48, S);
      g.strokeRect(2, 2, S - 4, S - 4);
      g.strokeRect(48, 48, S - 96, S - 96);

      g.save();
      g.translate(S / 2, S / 2);
      g.rotate(Math.PI / 4);
      g.fillStyle = "#dca765";
      g.fillRect(-300, -24, 600, 48);
      g.strokeRect(-300, -24, 600, 48);
      g.restore();

      g.fillStyle = "rgba(42,24,14,0.72)";
      g.font = "bold 46px Arial, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(label, S / 2, S / 2);
    },
    1,
    1
  );

/** Industrial Steel Drum */
export const drumSteelHD = (mainCol = "#d95b38", stripeCol = "#f6d24c", label = "AIR") =>
  ctex(
    `ship_drum_${mainCol}_${label}`,
    512,
    512,
    (g) => {
      g.fillStyle = mainCol;
      g.fillRect(0, 0, 512, 512);
      g.fillStyle = stripeCol;
      g.fillRect(0, 175, 512, 160);
      for (const ry of [140, 360]) {
        g.fillStyle = "rgba(255,255,255,0.22)";
        g.fillRect(0, ry - 8, 512, 8);
        g.fillStyle = "rgba(18,16,24,0.35)";
        g.fillRect(0, ry, 512, 8);
      }
      g.fillStyle = "#241726";
      g.font = "bold 54px Arial, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(label, 256, 256);
    },
    1,
    1
  );

/** Sunlit Ocean Floor Sand with ripples */
export const sandBedHD = (rep = 6) =>
  ctex(
    "ship_sand_bed",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      g.fillStyle = "#5298a8";
      g.fillRect(0, 0, S, S);
      // Soft underwater rippled dunes
      for (let row = 0; row < 20; row++) {
        const y = row * 51.2;
        g.strokeStyle = "rgba(146,230,236,0.26)";
        g.lineWidth = 14;
        g.beginPath();
        for (let x = 0; x <= S; x += 32) {
          const yy = y + Math.sin((x / S) * TAU * 3 + row * 0.7) * 14;
          if (x === 0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.stroke();
        g.strokeStyle = "rgba(16,64,88,0.24)";
        g.lineWidth = 10;
        g.beginPath();
        for (let x = 0; x <= S; x += 32) {
          const yy = y + 14 + Math.sin((x / S) * TAU * 3 + row * 0.7) * 14;
          if (x === 0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.stroke();
      }
      for (let i = 0; i < 65; i++) {
        g.fillStyle = r() > 0.5 ? "rgba(185,244,246,0.34)" : "rgba(24,78,104,0.34)";
        g.beginPath();
        g.ellipse(U(r, 0, S), U(r, 0, S), U(r, 4, 14), U(r, 3, 9), U(r, 0, TAU), 0, TAU);
        g.fill();
      }
    },
    rep,
    rep
  );

/** Swimming Pool Mosaic Tiles with caustic glow */
export const poolTileHD = (repX = 4, repY = 3) =>
  ctex(
    "ship_pool_tile",
    512,
    512,
    (g, r) => {
      const S = 512;
      const T = 32;
      g.fillStyle = "#e2f7fc";
      g.fillRect(0, 0, S, S);
      const cols = ["#36c2eb", "#4fd0f2", "#28b3e0", "#5ad9f7", "#31bce6"];
      for (let y = 0; y < S; y += T) {
        for (let x = 0; x < S; x += T) {
          g.fillStyle = pick(r, cols);
          g.fillRect(x + 2, y + 2, T - 4, T - 4);
          g.fillStyle = "rgba(255,255,255,0.18)";
          g.fillRect(x + 2, y + 2, T - 4, 3);
        }
      }
      // Subtle bright caustic web lines
      g.strokeStyle = "rgba(220,252,255,0.28)";
      g.lineWidth = 4;
      for (let i = 0; i < 14; i++) {
        g.beginPath();
        g.arc(U(r, 0, S), U(r, 0, S), U(r, 24, 64), 0, TAU);
        g.stroke();
      }
    },
    repX,
    repY
  );

/** Terracotta Patio Deck */
export const terracottaHD = (repX = 5, repY = 5) =>
  ctex(
    "ship_terracotta",
    512,
    512,
    (g, r) => {
      const S = 512;
      const T = 128;
      g.fillStyle = "#b88d74";
      g.fillRect(0, 0, S, S);
      const cols = ["#e5a97f", "#dc9d72", "#ebb28a", "#d69469"];
      for (let y = 0; y < S; y += T) {
        for (let x = 0; x < S; x += T) {
          g.fillStyle = pick(r, cols);
          g.fillRect(x + 4, y + 4, T - 8, T - 8);
          g.fillStyle = "rgba(255,244,230,0.24)";
          g.fillRect(x + 4, y + 4, T - 8, 5);
          g.fillStyle = "rgba(95,52,32,0.14)";
          g.fillRect(x + 4, y + T - 9, T - 8, 5);
        }
      }
    },
    repX,
    repY
  );

/** Colorful 6-Panel Beach Ball Texture */
export const beachBallHD = () =>
  ctex(
    "ship_beach_ball",
    1024,
    512,
    (g) => {
      const W = 1024;
      const H = 512;
      const stripes = ["#ef473a", "#fff8ec", "#2296f3", "#fff8ec", "#ffcb38", "#fff8ec"];
      const sw = W / stripes.length;
      for (let i = 0; i < stripes.length; i++) {
        g.fillStyle = stripes[i];
        g.fillRect(i * sw, 0, sw + 2, H);
        g.fillStyle = "#241726";
        g.fillRect(i * sw - 2, 0, 4, H);
      }
      // White circular end caps at poles
      g.fillStyle = "#fff8ec";
      g.fillRect(0, 0, W, 62);
      g.fillRect(0, H - 62, W, 62);
      g.fillStyle = "#241726";
      g.fillRect(0, 60, W, 4);
      g.fillRect(0, H - 64, W, 4);
    },
    1,
    1
  );

/** Blueprint Schematic Texture */
export const blueprintHD = () =>
  ctex(
    "ship_blueprint",
    1024,
    768,
    (g) => {
      const W = 1024;
      const H = 768;
      g.fillStyle = "#164684";
      g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(155,212,255,0.20)";
      g.lineWidth = 1.5;
      for (let x = 0; x <= W; x += 32) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, H);
        g.stroke();
      }
      for (let y = 0; y <= H; y += 32) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(W, y);
        g.stroke();
      }
      g.strokeStyle = "#e6f5ff";
      g.lineWidth = 4;
      g.strokeRect(28, 28, W - 56, H - 56);
      // Ship silhouette schematic + spheres inside hull
      g.beginPath();
      g.moveTo(140, 420);
      g.lineTo(240, 560);
      g.lineTo(780, 560);
      g.lineTo(890, 400);
      g.lineTo(720, 400);
      g.lineTo(700, 290);
      g.lineTo(540, 290);
      g.lineTo(520, 400);
      g.closePath();
      g.stroke();
      // Spheres drawn inside hull
      g.fillStyle = "rgba(230,245,255,0.75)";
      for (let bx = 260; bx <= 740; bx += 36) {
        for (let by = 430; by <= 510; by += 34) {
          g.beginPath();
          g.arc(bx, by, 13, 0, TAU);
          g.fill();
        }
      }
      // Upward arrows
      g.strokeStyle = "#8ce9ff";
      g.lineWidth = 5;
      for (const ax of [320, 512, 700]) {
        g.beginPath();
        g.moveTo(ax, 360);
        g.lineTo(ax, 210);
        g.lineTo(ax - 18, 236);
        g.moveTo(ax, 210);
        g.lineTo(ax + 18, 236);
        g.stroke();
      }
      g.fillStyle = "#e6f5ff";
      g.font = "bold 36px monospace";
      g.fillText("KUWAIT SALVAGE · 27,000,000 SPHERES", 64, 96);
    },
    1,
    1
  );

/** Patent Application Paper (with toggleable REJECTED stamp) */
export const patentDocHD = (stamped: boolean) =>
  ctex(
    `ship_patent_${stamped ? "rejected" : "clean"}`,
    768,
    1024,
    (g) => {
      const W = 768;
      const H = 1024;
      g.fillStyle = "#fbf6ea";
      g.fillRect(0, 0, W, H);
      g.strokeStyle = "#2b2530";
      g.lineWidth = 6;
      g.strokeRect(28, 28, W - 56, H - 56);

      g.fillStyle = "#241726";
      g.font = "bold 40px Georgia, serif";
      g.textAlign = "center";
      g.fillText("PATENT APPLICATION", W / 2, 110);
      g.font = "24px monospace";
      g.fillStyle = "#5c4c58";
      g.fillText("FILING NO. 1964-KW-27M · K. KROYER", W / 2, 155);

      g.strokeStyle = "#3a2e3e";
      g.lineWidth = 3;
      g.strokeRect(90, 200, W - 180, 320);
      // Technical ship + balls sketch
      g.beginPath();
      g.moveTo(150, 380);
      g.lineTo(220, 470);
      g.lineTo(540, 470);
      g.lineTo(620, 360);
      g.closePath();
      g.stroke();
      for (let x = 235; x <= 530; x += 28) {
        g.beginPath();
        g.arc(x, 420, 11, 0, TAU);
        g.stroke();
      }

      // Mock text lines
      g.fillStyle = "#6c6270";
      for (let i = 0; i < 8; i++) {
        g.fillRect(96, 565 + i * 38, i % 3 === 2 ? 420 : 576, 12);
      }

      if (stamped) {
        g.save();
        g.translate(W * 0.52, H * 0.48);
        g.rotate(-0.24);
        g.strokeStyle = "#d92828";
        g.lineWidth = 14;
        g.strokeRect(-225, -72, 450, 144);
        g.fillStyle = "rgba(217,40,40,0.12)";
        g.fillRect(-225, -72, 450, 144);
        g.fillStyle = "#d92828";
        g.font = "bold 76px Impact, Arial Black, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("REJECTED", 0, -6);
        g.font = "bold 22px monospace";
        g.fillText("PRIOR ART: 1949 DUCK COMIC", 0, 46);
        g.restore();
      }
    },
    1,
    1
  );

/** Open 1949 Comic Book Spread: Original Sailor Duck Raising Sunken Yacht with Ping-Pong Balls! */
export const comicBookHD = () =>
  ctex(
    "ship_comic_1949_v1",
    1024,
    768,
    (g, r) => {
      const W = 1024;
      const H = 768;
      // Aged newsprint pages
      g.fillStyle = "#f4e6c6";
      g.fillRect(0, 0, W, H);
      // Subtle halftone tint
      for (let i = 0; i < 60; i++) {
        blotch(g, U(r, 0, W), U(r, 0, H), U(r, 40, 120), 1.3, "180,140,85", 0.06);
      }
      // Center book gutter shadow
      const gut = g.createLinearGradient(W * 0.46, 0, W * 0.54, 0);
      gut.addColorStop(0, "rgba(70,45,25,0)");
      gut.addColorStop(0.5, "rgba(70,45,25,0.42)");
      gut.addColorStop(1, "rgba(70,45,25,0)");
      g.fillStyle = gut;
      g.fillRect(W * 0.45, 0, W * 0.1, H);

      // Left page masthead & 2 panels
      g.fillStyle = "#d93c2c";
      g.fillRect(36, 30, 444, 68);
      g.strokeStyle = "#241726";
      g.lineWidth = 4;
      g.strokeRect(36, 30, 444, 68);
      g.fillStyle = "#ffe46b";
      g.font = "bold 34px Impact, Arial Black, sans-serif";
      g.textAlign = "center";
      g.fillText("QUACK'S SALVAGE · 1949!", 258, 76);

      // Helper: draw our original cartoon sailor duck (white beak-head, blue sailor tunic & cap!)
      const drawSailorDuck = (cx: number, cy: number, scale: number, happy: boolean) => {
        g.save();
        g.translate(cx, cy);
        g.scale(scale, scale);
        // Body (blue sailor shirt)
        g.fillStyle = "#1f5fb8";
        g.strokeStyle = "#241726";
        g.lineWidth = 4;
        g.beginPath();
        g.ellipse(0, 56, 30, 38, 0, 0, TAU);
        g.fill();
        g.stroke();
        // Collar
        g.fillStyle = "#f4c542";
        g.beginPath();
        g.moveTo(-22, 26);
        g.lineTo(0, 44);
        g.lineTo(22, 26);
        g.closePath();
        g.fill();
        g.stroke();
        // Head (white duck head)
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(0, -10, 34, 0, TAU);
        g.fill();
        g.stroke();
        // Blue sailor cap
        g.fillStyle = "#2268c8";
        g.beginPath();
        g.ellipse(-2, -42, 26, 12, -0.1, 0, TAU);
        g.fill();
        g.stroke();
        g.fillStyle = "#182c4e";
        g.fillRect(-16, -34, 32, 8);
        // Orange duck bill
        g.fillStyle = "#f48c2c";
        g.beginPath();
        g.ellipse(24, -4, 24, 12, happy ? -0.15 : 0.05, 0, TAU);
        g.fill();
        g.stroke();
        // Eyes
        g.fillStyle = "#241726";
        g.beginPath();
        g.arc(-6, -16, 4.5, 0, TAU);
        g.arc(10, -16, 4.5, 0, TAU);
        g.fill();
        g.restore();
      };

      // Panel 1 (left): Duck pumping white ping-pong balls into hose
      g.fillStyle = "#bfe6fa";
      g.fillRect(36, 114, 444, 286);
      g.strokeRect(36, 114, 444, 286);
      g.fillStyle = "#278cc2";
      g.fillRect(36, 300, 444, 100);
      drawSailorDuck(145, 255, 1.05, false);
      // Hose & white ping-pong balls
      g.strokeStyle = "#f06834";
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(190, 265);
      g.quadraticCurveTo(310, 240, 365, 360);
      g.stroke();
      g.fillStyle = "#ffffff";
      g.strokeStyle = "#241726";
      g.lineWidth = 2.5;
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.arc(335 + (i % 4) * 18, 325 + Math.floor(i / 4) * 18, 8, 0, TAU);
        g.fill();
        g.stroke();
      }
      // Speech bubble
      g.fillStyle = "#fffdf6";
      rr(g, 200, 128, 252, 64, 18);
      g.fill();
      g.stroke();
      g.fillStyle = "#241726";
      g.font = "bold 21px Comic Sans MS, Arial, sans-serif";
      g.fillText("PUMP THE BALLS!", 326, 166);

      // Panel 2 (bottom-left): Yacht underwater filling with spheres
      g.fillStyle = "#1972a4";
      g.fillRect(36, 418, 444, 316);
      g.strokeStyle = "#241726";
      g.lineWidth = 4;
      g.strokeRect(36, 418, 444, 316);
      g.fillStyle = "#d94f43";
      g.beginPath();
      g.moveTo(120, 560);
      g.lineTo(175, 650);
      g.lineTo(360, 650);
      g.lineTo(410, 560);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "#ffffff";
      for (let x = 185; x <= 355; x += 22) {
        for (let y = 582; y <= 630; y += 22) {
          g.beginPath();
          g.arc(x, y, 9, 0, TAU);
          g.fill();
          g.stroke();
        }
      }

      // Right page BIG SPLASH PANEL: Yacht shoots to surface!
      g.fillStyle = "#92d8f8";
      g.fillRect(544, 34, 444, 700);
      g.strokeStyle = "#241726";
      g.lineWidth = 5;
      g.strokeRect(544, 34, 444, 700);
      // Sunburst rays
      g.fillStyle = "rgba(255,244,160,0.45)";
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        g.beginPath();
        g.moveTo(766, 360);
        g.lineTo(766 + Math.cos(a) * 320, 360 + Math.sin(a) * 320);
        g.lineTo(766 + Math.cos(a + 0.16) * 320, 360 + Math.sin(a + 0.16) * 320);
        g.closePath();
        g.fill();
      }
      // Sea water
      g.fillStyle = "#197cb5";
      g.fillRect(544, 470, 444, 264);
      // Floating yacht shooting up!
      g.fillStyle = "#e85446";
      g.beginPath();
      g.moveTo(610, 415);
      g.lineTo(665, 495);
      g.lineTo(865, 495);
      g.lineTo(920, 415);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "#fffcf6";
      g.fillRect(685, 355, 130, 60);
      g.strokeRect(685, 355, 130, 60);
      drawSailorDuck(766, 305, 1.0, true);
      // Year badge
      g.fillStyle = "#ffe24f";
      rr(g, 566, 54, 152, 58, 12);
      g.fill();
      g.stroke();
      g.fillStyle = "#241726";
      g.font = "bold 36px Impact, Arial Black, sans-serif";
      g.fillText("1949!", 642, 94);
    },
    1,
    1
  );

/** Mahogany Office Desk */
export const woodMahoganyHD = () =>
  ctex(
    "ship_mahogany",
    512,
    512,
    (g, r) => {
      g.fillStyle = "#6e392a";
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 24; i++) {
        grain(g, r, 512, U(r, 0, 512), U(r, 0, 512), U(r, 180, 440), 4, 2.5, r() > 0.5 ? "rgba(160,92,68,0.22)" : "rgba(42,18,14,0.28)");
      }
    },
    2,
    2
  );

/** Analog Dial Gauge Texture */
export const gaugeFaceHD = (label = "PSI") =>
  ctex(
    `ship_gauge_${label}`,
    256,
    256,
    (g) => {
      g.fillStyle = "#faf6ea";
      g.beginPath();
      g.arc(128, 128, 120, 0, TAU);
      g.fill();
      g.lineWidth = 16;
      g.strokeStyle = "#3ec28f";
      g.beginPath();
      g.arc(128, 128, 92, Math.PI * 0.75, Math.PI * 1.65);
      g.stroke();
      g.strokeStyle = "#ef4d3a";
      g.beginPath();
      g.arc(128, 128, 92, Math.PI * 1.65, Math.PI * 2.25);
      g.stroke();
      g.strokeStyle = "#241726";
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
        g.lineWidth = i % 2 === 0 ? 6 : 3.5;
        const r0 = i % 2 === 0 ? 74 : 84;
        g.beginPath();
        g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
        g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
        g.stroke();
      }
      g.fillStyle = "#241726";
      g.font = "bold 26px Arial, sans-serif";
      g.textAlign = "center";
      g.fillText(label, 128, 198);
    },
    1,
    1
  );

/** Unlit Sign Texture */
export const bannerSignHD = (key: string, title: string, sub: string, bgHex: string, borderHex: string) =>
  ctex(
    `ship_sign_${key}`,
    1024,
    256,
    (g) => {
      g.fillStyle = bgHex;
      g.fillRect(0, 0, 1024, 256);
      g.strokeStyle = borderHex;
      g.lineWidth = 14;
      g.strokeRect(14, 14, 996, 228);
      g.fillStyle = "#ffffff";
      g.font = "bold 74px Arial Black, Impact, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(title, 512, sub ? 98 : 128);
      if (sub) {
        g.fillStyle = borderHex;
        g.font = "bold 40px Arial, sans-serif";
        g.fillText(sub, 512, 182);
      }
    },
    1,
    1
  );

/** Water Near / Far Foam Crest Textures (noColorSpace=true masks) */
export const waterNearHD = (repX = 6, repY = 6) =>
  ctex(
    "ship_water_near",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      g.clearRect(0, 0, S, S);
      for (let i = 0; i < 42; i++) {
        const x = U(r, 0, S);
        const y = U(r, 0, S);
        const w = U(r, 55, 130);
        const h = U(r, 5, 11);
        wrap2(S, S, x, y, w * 0.6, (xx, yy) => {
          g.fillStyle = r() > 0.35 ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.60)";
          g.beginPath();
          g.ellipse(xx, yy, w * 0.5, h * 0.5, U(r, -0.1, 0.1), 0, TAU);
          g.fill();
        });
      }
    },
    repX,
    repY,
    true
  );

export const waterFarHD = (repX = 10, repY = 10) =>
  ctex(
    "ship_water_far",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      g.clearRect(0, 0, S, S);
      for (let i = 0; i < 28; i++) {
        const x = U(r, 0, S);
        const y = U(r, 0, S);
        const w = U(r, 60, 140);
        const h = U(r, 4, 9);
        wrap2(S, S, x, y, w * 0.6, (xx, yy) => {
          g.fillStyle = "rgba(255,255,255,0.65)";
          g.beginPath();
          g.ellipse(xx, yy, w * 0.5, h * 0.5, 0, 0, TAU);
          g.fill();
        });
      }
    },
    repX,
    repY,
    true
  );

/** Soft 3-Tone Painted Cloud Sprite */
export const cloudHD = (seed: number, pal: { lit: string; mid: string; shade: string }) =>
  ctex(
    `ship_cloud_${seed}_${pal.lit}_${pal.shade}`,
    512,
    256,
    (g, r) => {
      const W = 512;
      const H = 256;
      const puffs = [
        [0.24, 0.62, 0.14],
        [0.37, 0.48, 0.18],
        [0.52, 0.42, 0.21],
        [0.67, 0.49, 0.17],
        [0.79, 0.62, 0.13],
      ];
      const drawPuffs = (ox: number, oy: number, col: string) => {
        g.fillStyle = col;
        for (const [px, py, pr] of puffs) {
          g.beginPath();
          g.arc((px + ox) * W, (py + oy) * H, pr * W * (0.95 + r() * 0.08), 0, TAU);
          g.fill();
        }
        g.fillRect(W * 0.22, H * (0.58 + oy), W * 0.58, H * 0.16);
      };
      drawPuffs(0.01, 0.04, pal.shade);
      drawPuffs(0.0, 0.01, pal.mid);
      drawPuffs(0.0, -0.02, pal.lit);
    },
    1,
    1
  );

export const glowSpriteTex = () =>
  ctex(
    "ship_glow_sprite",
    256,
    256,
    (g) => {
      const gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.32, "rgba(255,255,255,0.60)");
      gr.addColorStop(0.7, "rgba(255,255,255,0.14)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    },
    1,
    1
  );

export const starFxTex = (fillHex = "#ffd84d") =>
  ctex(
    `ship_star_${fillHex}`,
    128,
    128,
    (g) => {
      g.translate(64, 64);
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 52 : 22;
        const a = (i / 10) * TAU - Math.PI / 2;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      g.fillStyle = fillHex;
      g.fill();
      g.strokeStyle = "#241726";
      g.lineWidth = 7;
      g.lineJoin = "round";
      g.stroke();
    },
    1,
    1
  );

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

/** Classic cream & slate-teal porcelain barbershop checkered tile floor */
export const barberTileHD = (repX = 5, repY = 5) =>
  ctex(
    "barber_tile_floor_v1",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      const N = 4;
      const T = S / N;
      for (let row = 0; row < N; row++) {
        for (let col = 0; col < N; col++) {
          const isDark = (row + col) % 2 === 1;
          const x = col * T;
          const y = row * T;
          g.save();
          g.beginPath();
          g.rect(x, y, T, T);
          g.clip();

          g.fillStyle = isDark ? pick(r, ["#325a64", "#2e545e", "#36606a"]) : pick(r, ["#f4ecda", "#efe6d2", "#f7f0df"]);
          g.fillRect(x, y, T, T);

          // Subtle ceramic marbling blotches
          for (let k = 0; k < 4; k++) {
            blotch(
              g,
              x + U(r, 30, T - 30),
              y + U(r, 30, T - 30),
              U(r, 40, 90),
              1.4,
              isDark ? "76,126,138" : "220,206,178",
              0.18
            );
          }

          // Top-left bevel highlight & bottom-right bevel shade
          g.fillStyle = isDark ? "rgba(180,225,235,0.12)" : "rgba(255,255,250,0.35)";
          g.fillRect(x + 4, y + 4, T - 8, 5);
          g.fillStyle = isDark ? "rgba(18,34,40,0.20)" : "rgba(160,145,120,0.14)";
          g.fillRect(x + 4, y + T - 9, T - 8, 5);

          // Small decorative diamond corner pip on light tiles
          if (!isDark) {
            g.fillStyle = "#c8864c";
            g.beginPath();
            g.moveTo(x + T * 0.5, y + 20);
            g.lineTo(x + T * 0.5 + 10, y + 30);
            g.lineTo(x + T * 0.5, y + 40);
            g.lineTo(x + T * 0.5 - 10, y + 30);
            g.closePath();
            g.fill();
          }
          g.restore();
        }
      }
      // Crisp tile mortar grout
      g.strokeStyle = "#8a7d6a";
      g.lineWidth = 4.5;
      for (let i = 0; i <= N; i++) {
        const p = i * T;
        g.beginPath();
        g.moveTo(p, 0);
        g.lineTo(p, S);
        g.moveTo(0, p);
        g.lineTo(S, p);
        g.stroke();
      }
    },
    repX,
    repY
  );

/** Warm barbershop cream-stripe plaster + oak dado rail + walnut raised-panel wainscot */
export const barberWallHD = (repX = 3, repY = 1) =>
  ctex(
    "barber_wall_panel_v1",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      // Upper warm butter-cream wallpaper plaster (0..640)
      g.fillStyle = "#ecd6a8";
      g.fillRect(0, 0, S, 640);
      // Subtle vintage vertical stripe motif
      for (let x = 0; x < S; x += 64) {
        g.fillStyle = "rgba(216,178,116,0.26)";
        g.fillRect(x, 0, 24, 640);
      }
      for (let i = 0; i < 32; i++) {
        blotch(g, U(r, 0, S), U(r, 0, 620), U(r, 70, 180), 1.3, r() > 0.5 ? "246,226,184" : "212,172,110", 0.16);
      }
      // Crown molding
      g.fillStyle = "#7b4826";
      g.fillRect(0, 0, S, 48);
      g.fillStyle = "#b87842";
      g.fillRect(0, 32, S, 10);
      g.fillStyle = "#482612";
      g.fillRect(0, 48, S, 5);

      // Oak chair rail (636..676)
      g.fillStyle = "#c48446";
      g.fillRect(0, 636, S, 40);
      g.fillStyle = "#f2cf9a";
      g.fillRect(0, 640, S, 7);
      g.fillStyle = "#4e2812";
      g.fillRect(0, 634, S, 4);
      g.fillRect(0, 674, S, 4);

      // Lower rich walnut/mahogany raised-panel wainscoting (676..1024)
      g.fillStyle = "#6e3e22";
      g.fillRect(0, 676, S, 348);
      for (let k = 0; k < 4; k++) {
        const px = k * 256 + 22;
        const pw = 212;
        const py = 706;
        const ph = 240;
        // Raised panel body
        g.fillStyle = "#854d2b";
        g.fillRect(px, py, pw, ph);
        // Bevel highlights & shadows
        g.fillStyle = "rgba(245,204,158,0.28)";
        g.fillRect(px, py, pw, 8);
        g.fillRect(px, py, 8, ph);
        g.fillStyle = "rgba(38,18,10,0.34)";
        g.fillRect(px, py + ph - 8, pw, 8);
        g.fillRect(px + pw - 8, py, 8, ph);
        g.strokeStyle = "#3c1e0e";
        g.lineWidth = 4;
        g.strokeRect(px + 14, py + 14, pw - 28, ph - 28);
      }
      // Dark walnut baseboard
      g.fillStyle = "#482614";
      g.fillRect(0, 964, S, 60);
    },
    repX,
    repY
  );

/** Warm oiled mahogany / oak wood grain for counter cabinetry & mirror trim */
export const oakWoodHD = (repX = 2, repY = 1) =>
  ctex(
    "barber_oak_wood_v1",
    1024,
    512,
    (g, r) => {
      const W = 1024;
      const fills = ["#a86834", "#9c5e2c", "#b4723c", "#965828"];
      const B = 128;
      for (let i = 0; i < 4; i++) {
        const y = i * B;
        g.save();
        g.beginPath();
        g.rect(0, y, W, B);
        g.clip();
        g.fillStyle = pick(r, fills);
        g.fillRect(0, y, W, B);
        for (let k = 0; k < 8; k++) {
          grain(g, r, W, U(r, 0, W), y + U(r, 12, B - 12), U(r, 220, 620), U(r, 2, 5), U(r, 1.5, 3), r() > 0.4 ? "rgba(62,28,10,0.20)" : "rgba(255,222,175,0.16)");
        }
        g.fillStyle = "rgba(255,228,185,0.18)";
        g.fillRect(0, y + 2, W, 4);
        g.fillStyle = "rgba(48,20,8,0.25)";
        g.fillRect(0, y + B - 4, W, 4);
        g.restore();
      }
    },
    repX,
    repY
  );

/** Polished Carrara marble counter top texture */
export const marbleCounterHD = () =>
  ctex("barber_marble_counter", 1024, 512, (g, r) => {
    const W = 1024, H = 512;
    g.fillStyle = "#f4efe4";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 20; i++) {
      blotch(g, U(r, 0, W), U(r, 0, H), U(r, 80, 220), 1.8, r() > 0.5 ? "226,220,208" : "255,252,246", 0.28);
    }
    // Soft marble veins
    g.lineCap = "round";
    for (let v = 0; v < 14; v++) {
      g.strokeStyle = v % 3 === 0 ? "rgba(180,152,110,0.24)" : "rgba(148,154,168,0.22)";
      g.lineWidth = U(r, 2, 5);
      g.beginPath();
      let vx = U(r, 0, W);
      let vy = U(r, 0, H);
      g.moveTo(vx, vy);
      for (let s = 0; s < 6; s++) {
        vx += U(r, 40, 120);
        vy += U(r, -50, 50);
        g.lineTo(vx, vy);
      }
      g.stroke();
    }
  });

/** Tufted cherry/oxblood barbershop leather upholstery */
export const leatherTuftHD = () =>
  ctex("barber_leather_tuft", 512, 512, (g) => {
    const S = 512;
    g.fillStyle = "#c83c3e";
    g.fillRect(0, 0, S, S);
    const step = 128;
    for (let y = 0; y <= S; y += step) {
      for (let x = 0; x <= S; x += step) {
        const cx = x + ((y / step) % 2) * (step * 0.5);
        const gr = g.createRadialGradient(cx, y, 4, cx, y, 76);
        gr.addColorStop(0, "rgba(74,16,22,0.52)");
        gr.addColorStop(0.55, "rgba(176,42,46,0.12)");
        gr.addColorStop(1, "rgba(255,160,150,0.10)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(cx, y, 76, 0, TAU);
        g.fill();

        g.fillStyle = "#8a2228";
        g.beginPath();
        g.arc(cx, y, 7, 0, TAU);
        g.fill();
      }
    }
  });

/** Seamless helical red-white-blue rotating barber pole stripe pattern */
export const barberPoleHD = () =>
  ctex(
    "barber_pole_helix",
    512,
    512,
    (g) => {
      const S = 512;
      g.fillStyle = "#fbf6eb";
      g.fillRect(0, 0, S, S);
      // Seamless diagonal stripes across 3x3 wrap offsets
      const bands: Array<[number, string]> = [
        [0, "#e23a36"],
        [128, "#fbf6eb"],
        [256, "#2c6ec8"],
        [384, "#fbf6eb"],
      ];
      for (let rep = -2; rep <= 3; rep++) {
        for (const [off, col] of bands) {
          g.fillStyle = col;
          g.beginPath();
          const x0 = off + rep * S;
          g.moveTo(x0, 0);
          g.lineTo(x0 + 128, 0);
          g.lineTo(x0 + 128 + S, S);
          g.lineTo(x0 + S, S);
          g.closePath();
          g.fill();
        }
      }
      // Subtle glossy cylindrical highlight sheen
      const sheen = g.createLinearGradient(0, 0, S, 0);
      sheen.addColorStop(0, "rgba(255,255,255,0)");
      sheen.addColorStop(0.28, "rgba(255,255,255,0.28)");
      sheen.addColorStop(0.45, "rgba(255,255,255,0)");
      g.fillStyle = sheen;
      g.fillRect(0, 0, S, S);
    },
    1,
    3
  );

/** Striped shop awning canvas texture */
export const stripedAwningHD = (repX = 4, colA = "#dc443c", colB = "#fbf5e6") =>
  ctex(
    `barber_awning_${colA}_${colB}`,
    512,
    512,
    (g) => {
      for (let i = 0; i < 4; i++) {
        g.fillStyle = i % 2 === 0 ? colA : colB;
        g.fillRect(i * 128, 0, 128, 512);
      }
      g.fillStyle = "rgba(36,23,38,0.16)";
      g.fillRect(0, 468, 512, 44);
    },
    repX,
    1
  );

/** Exterior red-orange town brick with warm cream mortar */
export const brickShopHD = (repX = 4, repY = 2) =>
  ctex(
    "barber_brick_shop",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#eedcc2";
      g.fillRect(0, 0, S, S);
      const rows = 8;
      const cols = 4;
      const rh = S / rows;
      const bw = S / cols;
      const pal = ["#cf5f34", "#d9733d", "#c5522c", "#dd844a", "#cb5d32"];
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (bw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * bw + off;
          const y = row * rh;
          g.fillStyle = pick(r, pal);
          g.fillRect(x + 3, y + 3, bw - 6, rh - 6);
          g.fillStyle = "rgba(255,232,205,0.18)";
          g.fillRect(x + 5, y + 4, bw - 10, 5);
        }
      }
    },
    repX,
    repY
  );

/** Warm sunlit concrete sidewalk slabs */
export const sidewalkHD = (repX = 6, repY = 3) =>
  ctex(
    "barber_sidewalk",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#dfd5c0";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 60; i++) {
        blotch(g, U(r, 0, S), U(r, 0, S), U(r, 30, 80), 1.2, r() > 0.5 ? "248,242,228" : "188,176,156", 0.14);
      }
      g.strokeStyle = "#8a7d6a";
      g.lineWidth = 4;
      for (let p = 0; p <= S; p += 256) {
        g.beginPath();
        g.moveTo(p, 0);
        g.lineTo(p, S);
        g.moveTo(0, p);
        g.lineTo(S, p);
        g.stroke();
      }
    },
    repX,
    repY
  );

/** Sunlit city asphalt street texture */
export const asphaltStreetHD = (repX = 8, repY = 6) =>
  ctex(
    "barber_asphalt_street",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#768294";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 28; i++) {
        blotch(g, U(r, 0, S), U(r, 0, S), U(r, 40, 110), 1.4, r() > 0.5 ? "126,138,156" : "92,102,118", 0.18);
      }
      for (let i = 0; i < 240; i++) {
        g.fillStyle = pick(r, ["rgba(180,188,204,0.24)", "rgba(74,82,96,0.20)"]);
        g.fillRect(U(r, 0, S), U(r, 0, S), 3, 3);
      }
    },
    repX,
    repY
  );

/** Lush sunlit grass lawn */
export const grassLawnHD = (repX = 8, repY = 8) =>
  ctex(
    "barber_grass",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#72b33a";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 26; i++) {
        const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 48, 120);
        wrap2(S, S, x, y, rad, (xx, yy) =>
          blotch(g, xx, yy, rad, 1.3, r() > 0.5 ? "130,198,66" : "88,156,46", 0.25)
        );
      }
      for (let i = 0; i < 24; i++) {
        g.fillStyle = pick(r, ["#fcf7e2", "#ffe066", "#f7a24b"]);
        g.beginPath();
        g.arc(U(r, 0, S), U(r, 0, S), U(r, 2.5, 4.5), 0, TAU);
        g.fill();
      }
    },
    repX,
    repY
  );

/** Multi-tone fluffy sky cloud */
export const cloudHD = (seed = 1, pal = { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" }) =>
  ctex(`barber_cloud_${seed}_${pal.lit}_${pal.shade}`, 512, 256, (g, r) => {
    const W = 512, H = 256;
    g.clearRect(0, 0, W, H);
    const puffs = [
      [140, 152, 62], [210, 124, 78], [292, 128, 72], [362, 154, 58], [250, 156, 70],
    ];
    for (const [px, py, pr] of puffs) {
      const jx = px + (r() - 0.5) * 14;
      const jy = py + (r() - 0.5) * 8;
      g.fillStyle = pal.shade;
      g.beginPath();
      g.arc(jx, jy + 12, pr, 0, TAU);
      g.fill();
      g.fillStyle = pal.mid;
      g.beginPath();
      g.arc(jx, jy + 4, pr * 0.96, 0, TAU);
      g.fill();
      g.fillStyle = pal.lit;
      g.beginPath();
      g.arc(jx, jy - 4, pr * 0.88, 0, TAU);
      g.fill();
    }
  });

/** Analog wall clock dial (12 radial ticks, ZERO numerals) */
export const clockFaceHD = () =>
  ctex("barber_clock_face", 512, 512, (g) => {
    const C = 256;
    g.fillStyle = "#fcf5e4";
    g.beginPath();
    g.arc(C, C, 240, 0, TAU);
    g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 10;
    g.stroke();
    g.strokeStyle = "#c89642";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(C, C, 218, 0, TAU);
    g.stroke();
    g.strokeStyle = "#241726";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const r0 = i % 3 === 0 ? 172 : 192;
      g.lineWidth = i % 3 === 0 ? 10 : 5;
      g.beginPath();
      g.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
      g.lineTo(C + Math.cos(a) * 212, C + Math.sin(a) * 212);
      g.stroke();
    }
    g.fillStyle = "#241726";
    g.beginPath();
    g.arc(C, C, 12, 0, TAU);
    g.fill();
  });

/** Vintage framed scissors & comb poster (ZERO text) */
export const posterScissorsHD = () =>
  ctex("barber_poster_scissors", 512, 640, (g) => {
    g.fillStyle = "#f9f1de";
    g.fillRect(0, 0, 512, 640);
    g.strokeStyle = "#b87e3c";
    g.lineWidth = 10;
    g.strokeRect(24, 24, 464, 592);
    g.strokeStyle = "#241726";
    g.lineWidth = 4;
    g.strokeRect(38, 38, 436, 564);

    // Center teal crest medallion
    g.fillStyle = "#326c78";
    g.beginPath();
    g.arc(256, 310, 155, 0, TAU);
    g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 6;
    g.stroke();

    // Crossed golden scissors icon
    g.save();
    g.translate(256, 310);
    for (const ang of [-0.45, 0.45]) {
      g.save();
      g.rotate(ang);
      g.fillStyle = "#f4cf62";
      g.strokeStyle = "#241726";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(-10, -110);
      g.lineTo(10, -110);
      g.lineTo(6, 55);
      g.lineTo(-6, 55);
      g.closePath();
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(0, 82, 28, 0, TAU);
      g.fillStyle = "#f2c648";
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#241726";
    g.beginPath();
    g.arc(0, 0, 10, 0, TAU);
    g.fill();
    g.restore();

    // Decorative corner diamonds
    for (const [dx, dy] of [[68, 74], [444, 74], [68, 566], [444, 566]]) {
      g.fillStyle = "#d94b43";
      g.beginPath();
      g.arc(dx, dy, 12, 0, TAU);
      g.fill();
    }
  });

/** Vintage framed straight-razor & shave brush poster (ZERO text) */
export const posterRazorHD = () =>
  ctex("barber_poster_razor", 512, 640, (g) => {
    g.fillStyle = "#efe3cb";
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = "#c8463e";
    g.fillRect(28, 28, 456, 584);
    g.fillStyle = "#faf3e4";
    g.fillRect(46, 46, 420, 548);

    // Mustache emblem
    g.fillStyle = "#482a1e";
    g.beginPath();
    g.moveTo(256, 260);
    g.bezierCurveTo(215, 220, 130, 260, 118, 305);
    g.bezierCurveTo(155, 315, 215, 295, 256, 278);
    g.bezierCurveTo(297, 295, 357, 315, 394, 305);
    g.bezierCurveTo(382, 260, 297, 220, 256, 260);
    g.fill();

    // Straight razor diagonal under mustache
    g.save();
    g.translate(256, 415);
    g.rotate(-0.22);
    g.fillStyle = "#dce4ee";
    g.strokeStyle = "#241726";
    g.lineWidth = 6;
    g.fillRect(-125, -18, 155, 36);
    g.strokeRect(-125, -18, 155, 36);
    g.fillStyle = "#8a4e28";
    g.fillRect(28, -14, 105, 28);
    g.strokeRect(28, -14, 105, 28);
    g.restore();

    // Top barber-stripe ribbon bars (no letters!)
    const cols = ["#e23a36", "#2c6ec8", "#e23a36"];
    cols.forEach((c, idx) => {
      g.fillStyle = c;
      g.fillRect(88 + idx * 116, 98, 96, 26);
    });
  });

/** Green paper cash bill with portrait oval (ZERO $ signs, ZERO digits, ZERO letters) */
export const cashBillHD = () =>
  ctex("barber_cash_bill", 512, 256, (g) => {
    g.fillStyle = "#8fd47e";
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#2e6b34";
    g.lineWidth = 14;
    g.strokeRect(14, 14, 484, 228);
    g.fillStyle = "#c4ecb4";
    g.fillRect(36, 36, 440, 184);
    g.fillStyle = "#5aa85a";
    g.beginPath();
    g.ellipse(256, 128, 66, 76, 0, 0, TAU);
    g.fill();
    g.strokeStyle = "#245428";
    g.lineWidth = 5;
    g.stroke();
    // Tiny smiling cartoon head silhouette inside emblem
    g.fillStyle = "#faf6ea";
    g.beginPath();
    g.arc(256, 122, 32, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = "#241726";
    g.beginPath();
    g.arc(246, 118, 4, 0, TAU);
    g.arc(266, 118, 4, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(256, 128, 12, 0.2, Math.PI - 0.2);
    g.stroke();
  });

/** Illustrated magazine cover on waiting bench (ZERO text) */
export const magazineHD = (col = "#e8644c") =>
  ctex(`barber_mag_${col}`, 256, 320, (g) => {
    g.fillStyle = "#fbf6ea";
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = col;
    g.fillRect(14, 14, 228, 56);
    g.fillStyle = "#4888b8";
    g.fillRect(20, 86, 216, 160);
    g.fillStyle = "#ffd64a";
    g.beginPath();
    g.arc(128, 166, 52, 0, TAU);
    g.fill();
    g.fillStyle = "#3a4458";
    g.fillRect(20, 262, 130, 16);
    g.fillRect(20, 286, 180, 14);
  });

/** Soft radial glow texture */
export const glowSpriteTex = (col = "255,244,200") =>
  ctex(`barber_glow_${col}`, 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, `rgba(${col},0.92)`);
    gr.addColorStop(0.35, `rgba(${col},0.42)`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

/** Crisp comic star burst texture */
export const starFxTex = () =>
  ctex("barber_star_fx", 128, 128, (g) => {
    g.fillStyle = "#ffe554";
    g.strokeStyle = "#8a4e16";
    g.lineWidth = 5;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? 52 : 22;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = 64 + Math.cos(a) * rad;
      const y = 64 + Math.sin(a) * rad;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    g.stroke();
  });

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

function nail(g: CanvasRenderingContext2D, x: number, y: number, rad: number, col = "#492412") {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.fill();
}

/** Sunlit warm classroom oak floor planks */
export const oakFloorHD = (repX = 4, repY = 4) =>
  ctex(
    "teacher_oak_floor_v2",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      const B = 128;
      const GAP = 3.6;
      const fills = ["#d6a870", "#cc9e66", "#dcb078", "#c6965e", "#d2a46c"];
      const seam = "#6b3714";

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
          const rad = U(r, 60, 120);
          const light = r() > 0.5;
          wrapX(S, x - rad * 3, rad * 6, (xx) =>
            blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,240,210" : "150,90,42", light ? 0.12 : 0.08)
          );
        }
        for (let k = 0; k < 10; k++) {
          const light = r() < 0.3;
          grain(g, r, S, U(r, 0, S), y + U(r, 10, B - 10), U(r, 240, 700), U(r, 1, 3), U(r, 1, 2), light ? "rgba(255,240,212,0.14)" : "rgba(138,80,34,0.12)");
        }
        g.fillStyle = "rgba(255,240,210,0.12)";
        g.fillRect(0, y + 3, S, 5);
        g.fillStyle = "rgba(95,45,15,0.10)";
        g.fillRect(0, y + B - 5, S, 4);
        g.restore();

        g.fillStyle = seam;
        g.fillRect(0, y - GAP * 0.5, S, GAP);
        const jx = (i * 380 + 180) % S;
        g.fillRect(jx, y, GAP, B);
        nail(g, (jx + 22) % S, y + 26, 2.8);
        nail(g, (jx + 22) % S, y + B - 26, 2.8);
      }
      g.fillStyle = seam;
      g.fillRect(0, S - GAP * 0.5, S, GAP * 0.5);
    },
    repX,
    repY
  );

/** Classroom upper sunny-butter plaster wall + oak chair rail + sage beadboard wainscot */
export const classroomWallHD = (repX = 3, repY = 1) =>
  ctex(
    "teacher_classroom_wall_v4",
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      // Upper warm golden-ochre plaster (0..640) -> prevents wide +Z glare while staying rich & sunny
      g.fillStyle = "#dec080";
      g.fillRect(0, 0, S, 640);
      for (let i = 0; i < 40; i++) {
        blotch(g, U(r, 0, S), U(r, 0, 620), U(r, 80, 200), 1.3, r() > 0.5 ? "236,208,150" : "204,162,98", 0.20);
      }
      // Subtle top crown molding
      g.fillStyle = "#caa05c";
      g.fillRect(0, 0, S, 44);
      g.fillStyle = "#6c482c";
      g.fillRect(0, 44, S, 6);

      // Oak chair rail (640..676)
      g.fillStyle = "#c88d52";
      g.fillRect(0, 640, S, 36);
      g.fillStyle = "#f2cf9a";
      g.fillRect(0, 644, S, 7);
      g.fillStyle = "#5c3014";
      g.fillRect(0, 638, S, 4);
      g.fillRect(0, 674, S, 4);

      // Lower rich teal-emerald wainscot paneling (676..1024)
      g.fillStyle = "#428876";
      g.fillRect(0, 676, S, 348);
      for (let x = 0; x < S; x += 64) {
        g.fillStyle = x % 128 === 0 ? "#4a9481" : "#3b7f6e";
        g.fillRect(x, 676, 62, 348);
        g.fillStyle = "rgba(25,48,44,0.32)";
        g.fillRect(x + 61, 676, 3, 348);
        g.fillStyle = "rgba(220,252,240,0.18)";
        g.fillRect(x + 2, 676, 3, 348);
      }
      // Dark wood baseboard
      g.fillStyle = "#593822";
      g.fillRect(0, 968, S, 56);
    },
    repX,
    repY
  );

/** Sunlit emerald chalkboard with pure icon/diagram doodles (ZERO text/numbers!) */
/** Sunlit emerald chalkboard with pure icon/diagram doodles (ZERO text/numbers!) */
export const chalkboardHD = () =>
  ctex("teacher_chalkboard_v6", 1024, 512, (g, r) => {
    const W = 1024, H = 512;
    g.fillStyle = "#62a282";
    g.fillRect(0, 0, W, H);
    // Soft chalk eraser smudges
    for (let i = 0; i < 24; i++) {
      blotch(g, U(r, 60, W - 60), U(r, 40, H - 40), U(r, 60, 140), 1.8, "236,252,242", 0.11);
    }

    g.lineCap = "round";
    g.lineJoin = "round";
    // Geometry circle + triangle diagram on left (no letters or numbers!)
    g.strokeStyle = "rgba(248,250,242,0.82)";
    g.lineWidth = 4.2;
    g.beginPath();
    g.arc(195, 190, 82, 0, TAU);
    g.stroke();
    g.beginPath();
    g.moveTo(195, 108);
    g.lineTo(124, 240);
    g.lineTo(266, 240);
    g.closePath();
    g.stroke();
    // Dashed height line
    g.setLineDash([8, 8]);
    g.beginPath();
    g.moveTo(195, 108);
    g.lineTo(195, 240);
    g.stroke();
    g.setLineDash([]);

    // Sine wave physics diagram in middle (chalk yellow & cyan)
    g.strokeStyle = "rgba(252,226,120,0.86)";
    g.lineWidth = 4.0;
    g.beginPath();
    g.moveTo(355, 195);
    g.lineTo(665, 195);
    g.moveTo(375, 95);
    g.lineTo(375, 295);
    g.stroke();
    g.strokeStyle = "rgba(154,232,255,0.88)";
    g.lineWidth = 5.0;
    g.beginPath();
    for (let x = 375; x <= 655; x += 6) {
      const y = 195 - Math.sin((x - 375) * 0.036) * 68;
      if (x === 375) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();

    // Cute chalk smiling sun + little stick house doodle on right
    g.strokeStyle = "rgba(255,214,132,0.88)";
    g.lineWidth = 4.0;
    g.beginPath();
    g.arc(840, 145, 38, 0, TAU);
    g.stroke();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      g.beginPath();
      g.moveTo(840 + Math.cos(a) * 48, 145 + Math.sin(a) * 48);
      g.lineTo(840 + Math.cos(a) * 62, 145 + Math.sin(a) * 62);
      g.stroke();
    }
    g.strokeStyle = "rgba(244,248,242,0.82)";
    g.beginPath();
    g.rect(760, 295, 160, 110);
    g.moveTo(745, 295);
    g.lineTo(840, 232);
    g.lineTo(935, 295);
    g.stroke();
  });

/** Analog wall clock dial (12 radial ticks, ZERO digits) */
export const clockFaceHD = () =>
  ctex("teacher_clock_face", 512, 512, (g) => {
    const C = 256;
    g.fillStyle = "#fcf6e6";
    g.beginPath();
    g.arc(C, C, 240, 0, TAU);
    g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 10;
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const r0 = i % 3 === 0 ? 176 : 194;
      g.lineWidth = i % 3 === 0 ? 10 : 5;
      g.beginPath();
      g.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
      g.lineTo(C + Math.cos(a) * 216, C + Math.sin(a) * 216);
      g.stroke();
    }
    g.fillStyle = "#241726";
    g.beginPath();
    g.arc(C, C, 12, 0, TAU);
    g.fill();
  });

/** Illustrated Solar System poster (ZERO text) */
export const posterSolarHD = () =>
  ctex("teacher_poster_solar_v2", 512, 640, (g, r) => {
    g.fillStyle = "#4278b8";
    g.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 48; i++) {
      g.fillStyle = "rgba(255,248,210,0.8)";
      g.beginPath();
      g.arc(U(r, 20, 492), U(r, 20, 620), U(r, 1.5, 4), 0, TAU);
      g.fill();
    }
    // Sun
    const gr = g.createRadialGradient(256, 310, 12, 256, 310, 110);
    gr.addColorStop(0, "#fff4a8");
    gr.addColorStop(0.55, "#ffae36");
    gr.addColorStop(1, "rgba(255,130,30,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(256, 310, 110, 0, TAU);
    g.fill();
    g.fillStyle = "#ffd646";
    g.beginPath();
    g.arc(256, 310, 58, 0, TAU);
    g.fill();
    // Orbits + planets
    g.strokeStyle = "rgba(180,210,255,0.45)";
    g.lineWidth = 3;
    for (const rad of [105, 165, 220]) {
      g.beginPath();
      g.ellipse(256, 310, rad, rad * 0.85, -0.2, 0, TAU);
      g.stroke();
    }
    // Blue Earth
    g.fillStyle = "#3ba4e8";
    g.beginPath();
    g.arc(165, 232, 22, 0, TAU);
    g.fill();
    g.fillStyle = "#62c462";
    g.beginPath();
    g.arc(160, 228, 10, 0, TAU);
    g.fill();
    // Ringed Saturn
    g.fillStyle = "#f2c278";
    g.beginPath();
    g.arc(370, 420, 28, 0, TAU);
    g.fill();
    g.strokeStyle = "#ffe5a8";
    g.lineWidth = 6;
    g.beginPath();
    g.ellipse(370, 420, 48, 14, -0.35, 0, TAU);
    g.stroke();
  });

/** Illustrated World Globe & Botanical Classroom Poster (ZERO text) */
export const posterGlobeHD = () =>
  ctex("teacher_poster_globe", 512, 640, (g) => {
    g.fillStyle = "#fdf4e2";
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = "#e6f2fa";
    g.fillRect(28, 28, 456, 584);
    // Globe circle
    g.fillStyle = "#48a6e2";
    g.beginPath();
    g.arc(256, 290, 145, 0, TAU);
    g.fill();
    g.strokeStyle = "#241726";
    g.lineWidth = 7;
    g.stroke();
    // Green stylized continents
    g.fillStyle = "#6bc256";
    g.beginPath();
    g.ellipse(205, 250, 52, 68, 0.35, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(320, 315, 62, 54, -0.2, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(260, 385, 36, 24, 0.1, 0, TAU);
    g.fill();
    // Color blocks strip at bottom
    const cols = ["#e85d52", "#f4b942", "#5db868", "#4898d8", "#9864c4"];
    cols.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(58 + i * 80, 495, 66, 66);
    });
  });

/** Desk graded papers with red check & gold star (ZERO text) */
export const paperGradedHD = () =>
  ctex("teacher_graded_paper", 512, 512, (g) => {
    g.fillStyle = "#fbf7ee";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#b8cee4";
    g.lineWidth = 2.5;
    for (let y = 76; y < 470; y += 36) {
      g.beginPath();
      g.moveTo(42, y);
      g.lineTo(470, y);
      g.stroke();
    }
    // Red margin line
    g.strokeStyle = "#e68e8a";
    g.beginPath();
    g.moveTo(96, 20);
    g.lineTo(96, 492);
    g.stroke();
    // Stylized squiggle writing lines (no readable characters!)
    g.strokeStyle = "#52586c";
    g.lineWidth = 4;
    for (let y = 112; y < 410; y += 72) {
      g.beginPath();
      for (let x = 116; x <= 420; x += 14) {
        const yy = y - 8 + Math.sin(x * 0.25 + y) * 5;
        if (x === 116) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
    // Red checkmark + gold star
    g.strokeStyle = "#e23a3a";
    g.lineWidth = 10;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(355, 115);
    g.lineTo(385, 152);
    g.lineTo(448, 82);
    g.stroke();
    g.fillStyle = "#f7c438";
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? 34 : 15;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = 165 + Math.cos(a) * rad;
      const y = 415 + Math.sin(a) * rad;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
  });

/** Open ruled spiral notebook with geometric doodle (ZERO text) */
export const notebookOpenHD = () =>
  ctex("teacher_notebook_open", 512, 384, (g) => {
    g.fillStyle = "#fcfaf2";
    g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "#bdd2e8";
    g.lineWidth = 2;
    for (let y = 42; y < 360; y += 26) {
      g.beginPath();
      g.moveTo(16, y);
      g.lineTo(496, y);
      g.stroke();
    }
    g.fillStyle = "#3a4254";
    g.fillRect(252, 0, 8, 384);
    g.strokeStyle = "#52586c";
    g.lineWidth = 3.2;
    for (let y = 68; y < 300; y += 52) {
      g.beginPath();
      for (let x = 36; x <= 228; x += 12) {
        const yy = y - 6 + Math.sin(x * 0.28 + y) * 4;
        if (x === 36) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
    // Cute doodle star on right page
    g.strokeStyle = "#e06448";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(380, 180, 44, 0, TAU);
    g.stroke();
  });

/** Hallway terrazzo tile floor */
export const hallTileHD = (repX = 3, repY = 2) =>
  ctex(
    "teacher_hall_tile",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#efe3cd";
      g.fillRect(0, 0, S, S);
      // Mineral terrazzo speckles
      for (let i = 0; i < 220; i++) {
        g.fillStyle = pick(r, ["#c8b496", "#8ea0ae", "#d89c6a", "#faf4e8"]);
        g.beginPath();
        g.arc(U(r, 0, S), U(r, 0, S), U(r, 2, 5.5), 0, TAU);
        g.fill();
      }
      // Subtle teal accent band + tile grout lines
      g.fillStyle = "#4882a6";
      g.fillRect(0, 224, S, 64);
      g.strokeStyle = "#988770";
      g.lineWidth = 4;
      for (let p = 0; p <= S; p += 128) {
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

/** School lockers painted steel texture */
export const lockerMetalHD = (repX = 6, repY = 1) =>
  ctex(
    "teacher_locker_metal",
    256,
    512,
    (g) => {
      g.fillStyle = "#3f82ad";
      g.fillRect(0, 0, 256, 512);
      g.fillStyle = "#4b91bd";
      g.fillRect(14, 14, 228, 484);
      g.strokeStyle = "#203d54";
      g.lineWidth = 5;
      g.strokeRect(8, 8, 240, 496);
      // Louver vent slits
      g.fillStyle = "#213c52";
      for (let k = 0; k < 5; k++) {
        g.fillRect(58, 48 + k * 18, 140, 8);
        g.fillRect(58, 390 + k * 18, 140, 8);
      }
      // Chrome handle recess
      g.fillStyle = "#d8e0e8";
      g.fillRect(184, 232, 24, 52);
      g.strokeStyle = "#241726";
      g.lineWidth = 3;
      g.strokeRect(184, 232, 24, 52);
    },
    repX,
    repY
  );

/** Exterior red-orange school brick with crisp cream mortar */
export const brickSchoolHD = (repX = 4, repY = 2) =>
  ctex(
    "teacher_brick_school",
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
          g.fillStyle = "rgba(255,232,205,0.16)";
          g.fillRect(x + 5, y + 4, bw - 10, 5);
        }
      }
    },
    repX,
    repY
  );

/** Warm concrete sidewalk slabs */
export const sidewalkHD = (repX = 4, repY = 4) =>
  ctex(
    "teacher_sidewalk",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#dad0bc";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 60; i++) {
        blotch(g, U(r, 0, S), U(r, 0, S), U(r, 30, 80), 1.2, r() > 0.5 ? "245,238,224" : "185,172,152", 0.14);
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

/** Clean sunlit warm-slate parking lot */
export const asphaltLotHD = (repX = 6, repY = 6) =>
  ctex(
    "teacher_asphalt_lot_v3",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#788496";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 28; i++) {
        blotch(g, U(r, 0, S), U(r, 0, S), U(r, 40, 110), 1.4, r() > 0.5 ? "126,138,156" : "92,102,118", 0.18);
      }
      for (let i = 0; i < 280; i++) {
        g.fillStyle = pick(r, ["rgba(180,188,204,0.26)", "rgba(74,82,96,0.22)"]);
        g.fillRect(U(r, 0, S), U(r, 0, S), 3, 3);
      }
    },
    repX,
    repY
  );

/** Rich sunlit grass lawn with flower dabs */
export const grassLawnHD = (repX = 8, repY = 8) =>
  ctex(
    "teacher_grass",
    512,
    512,
    (g, r) => {
      const S = 512;
      g.fillStyle = "#70b038";
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 26; i++) {
        const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 48, 120);
        wrap2(S, S, x, y, rad, (xx, yy) =>
          blotch(g, xx, yy, rad, 1.3, r() > 0.5 ? "128,196,64" : "86,154,44", 0.25)
        );
      }
      for (let i = 0; i < 28; i++) {
        const x = U(r, 0, S), y = U(r, 0, S);
        g.fillStyle = pick(r, ["#fcf7e2", "#ffe066", "#f7a24b"]);
        g.beginPath();
        g.arc(x, y, U(r, 2.5, 4.5), 0, TAU);
        g.fill();
      }
    },
    repX,
    repY
  );

/** Multi-tone fluffy sky cloud */
export const cloudHD = (seed = 1, pal = { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" }) =>
  ctex(`teacher_cloud_${seed}_${pal.lit}_${pal.shade}`, 512, 256, (g, r) => {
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

/** Soft radial glow texture */
export const glowSpriteTex = (col = "255,244,200") =>
  ctex(`teacher_glow_${col}`, 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, `rgba(${col},0.92)`);
    gr.addColorStop(0.35, `rgba(${col},0.42)`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

/** Crisp comic star burst texture */
export const starFxTex = () =>
  ctex("teacher_star_fx", 128, 128, (g) => {
    g.fillStyle = "#ffe554";
    g.strokeStyle = "#241726";
    g.lineWidth = 6;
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

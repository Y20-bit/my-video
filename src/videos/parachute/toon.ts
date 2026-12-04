export const DESIGN_W = 600;
export const DESIGN_H = 1000;
export const SOLE_Y = 975;

/** Reference ink core: dark plum (#241726), never crushed pure black */
export const INK = "#241726";
export const WHITE_HEAD = "#ffffff";

const SH_WHITE: [number, number, number] = [0.91, 0.89, 0.96];
const SH_SKIN: [number, number, number] = [0.95, 0.85, 0.84];
const SH_CLOTH: [number, number, number] = [0.64, 0.66, 0.74];

export type P2 = [number, number];
export type BlinkState = 0 | 1 | 2;

export type Expr =
  | "neutral"
  | "happy"
  | "deadpan"
  | "smug"
  | "evil"
  | "cackle"
  | "snore"
  | "proud"
  | "panic"
  | "gasp"
  | "wince"
  | "awe"
  | "relieved"
  | "muddy"
  | "dizzy"
  | "focused";

export type Pose =
  | "stand"
  | "walk"
  | "wallet"
  | "sneak"
  | "sketch"
  | "snoreSit"
  | "wave"
  | "hang"
  | "freefall"
  | "ripcord"
  | "flail"
  | "chill"
  | "push"
  | "trophy"
  | "mudSit"
  | "snip";

export interface Outfit {
  id: string;
  seed: number;
  build?: "adult" | "stout" | "kid";
  role: "hero" | "rival" | "town";
  headCol: string;
  shirt: string;
  vest: string;
  pants: string;
  accent: string;
  hairColor: string;
  hat?: "none" | "cap" | "tophat" | "bonnet" | "boater";
  dress?: boolean;
}

export interface DrawOpts {
  expr: Expr;
  pose: Pose;
  facing: -1 | 0 | 1;
  blink: BlinkState;
  phase: number;
  look?: number;
  lookY?: number;
  tiltDeg?: number;
  headTiltDeg?: number;
  lightRad?: number;
  chutePack?: boolean;
}

const TAU = Math.PI * 2;
const rad = (deg: number) => (deg * Math.PI) / 180;

const BUILD = {
  adult: { a: 118, torso: 1.10, legs: 1.40, tw: 0.80 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.90 },
  kid:   { a: 112, torso: 0.85, legs: 1.00, tw: 0.72 },
} as const;

export function mulHex(hex: string, m: [number, number, number]): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number, k: number) =>
    Math.max(0, Math.min(255, Math.round(v * k)))
      .toString(16)
      .padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
}

export function mixHex(a: string, b: string, t: number): string {
  const A = parseInt(a.slice(1), 16);
  const B = parseInt(b.slice(1), 16);
  const ch = (s: number) =>
    Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

function rnd(seed: number, k: number): number {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

interface Blob {
  a: number;
  b: number;
  nTop: number;
  nBot: number;
  egg: number;
  asym: number;
  rot: number;
  noise: number;
  seed: number;
}

function blobPts(cx: number, cy: number, B: Blob, n = 96): P2[] {
  const ph0 = rnd(B.seed, 11) * TAU;
  const ph1 = rnd(B.seed, 12) * TAU;
  const ph2 = rnd(B.seed, 13) * TAU;
  const cr = Math.cos(B.rot);
  const sr = Math.sin(B.rot);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.pow(Math.abs(c), e);
    const Y = Math.sign(s) * Math.pow(Math.abs(s), e);
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const wob =
      1 +
      B.noise *
        (Math.cos(2 * t + ph0) + 0.7 * Math.cos(3 * t + ph1) + 0.5 * Math.cos(4 * t + ph2));
    const x = B.a * X * wob;
    const y = B.b * Y * wob;
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return pts;
}

function headBlob(seed: number, a: number, facing: number): Blob {
  return {
    a,
    b: a * (0.94 + 0.05 * (rnd(seed, 1) - 0.5)),
    nTop: 1.75 + 0.25 * (rnd(seed, 2) - 0.5),
    nBot: 2.3 + 0.25 * (rnd(seed, 3) - 0.5),
    egg: -0.12 + 0.05 * (rnd(seed, 4) - 0.5),
    asym: (0.07 + 0.03 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
    rot: rad(7 * (rnd(seed, 7) - 0.5)),
    noise: 0.008,
    seed,
  };
}

function thickAngle(light: number): number {
  return Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
}

function pathPoly(g: CanvasRenderingContext2D, pts: P2[]) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
    else g.lineTo(pts[i][0], pts[i][1]);
  }
  g.closePath();
}

function strokeLine(g: CanvasRenderingContext2D, pts: P2[], w: number, col = INK) {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
    else g.lineTo(pts[i][0], pts[i][1]);
  }
  g.stroke();
}

function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number, col = INK) {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

function taper(g: CanvasRenderingContext2D, a: P2, b: P2, wa: number, wb: number, col = INK) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2);
  g.lineTo(b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2);
  g.lineTo(b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2);
  g.lineTo(a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2);
  g.closePath();
  g.fill();
  dot(g, a[0], a[1], wa / 2, col);
  dot(g, b[0], b[1], wb / 2, col);
}

function varInkRing(g: CanvasRenderingContext2D, pts: P2[], baseW: number, thickAng: number) {
  const n = pts.length;
  g.strokeStyle = INK;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (let i = 0; i < n; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % n];
    const nx = p1[1] - p0[1];
    const ny = -(p1[0] - p0[0]);
    const ang = Math.atan2(ny, nx);
    const weight = 0.5 + 0.5 * Math.cos(ang - thickAng);
    g.lineWidth = baseW * (0.52 + 1.02 * Math.pow(weight, 1.35));
    g.beginPath();
    g.moveTo(p0[0], p0[1]);
    g.lineTo(p1[0], p1[1]);
    g.stroke();
  }
}

function shadedFill(
  g: CanvasRenderingContext2D,
  pts: P2[],
  cx: number,
  cy: number,
  radA: number,
  litCol: string,
  shadeCol: string,
  light: number,
  stopStart = 0.48,
  rimCol?: string
) {
  const lx = Math.cos(light);
  const ly = Math.sin(light);
  const gr = g.createLinearGradient(
    cx + lx * radA * 1.15,
    cy + ly * radA * 1.15,
    cx - lx * radA * 1.15,
    cy - ly * radA * 1.15
  );
  gr.addColorStop(0, litCol);
  gr.addColorStop(stopStart, litCol);
  gr.addColorStop(1, shadeCol);

  pathPoly(g, pts);
  g.fillStyle = gr;
  g.fill();

  if (rimCol) {
    g.save();
    pathPoly(g, pts);
    g.clip();
    g.strokeStyle = rimCol;
    g.lineWidth = radA * 0.08;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      const d = (px - cx) * (-lx) + (py - cy) * (-ly);
      if (d > radA * 0.55) {
        if (i === 0) g.moveTo(px + lx * 4, py + ly * 4);
        else g.lineTo(px + lx * 4, py + ly * 4);
      }
    }
    g.stroke();
    g.restore();
  }
}

function drawFace(
  g: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  W: number,
  o: Outfit,
  expr: Expr,
  facing: number,
  look: number,
  lookY: number,
  blink: BlinkState
) {
  const u = W / 100;
  const ex = hx + (7.5 * facing + 5.0 * look) * u;
  const ey = hy + (1 + 4.5 * lookY) * u;
  const my = hy + (19 + 2.5 * lookY) * u;
  const eyeSep = 13 * u;

  for (const s of [-1, 1]) {
    const x = ex + s * eyeSep;

    if (blink === 2 || expr === "snore") {
      strokeLine(g, [[x - 6.8 * u, ey + 1 * u], [x, ey + 4.2 * u], [x + 6.8 * u, ey + 1 * u]], 3.6 * u);
      continue;
    }

    if (expr === "happy" || expr === "relieved") {
      strokeLine(g, [[x - 7.2 * u, ey + 3 * u], [x, ey - 4.4 * u], [x + 7.2 * u, ey + 3 * u]], 4.0 * u);
      continue;
    }

    if (expr === "cackle") {
      // Maniacal squeezed > < laughing eyes
      const inward = s === -1 ? 6.5 * u : -6.5 * u;
      strokeLine(g, [[x - inward, ey - 4.5 * u], [x + inward * 0.65, ey], [x - inward, ey + 4.5 * u]], 4.0 * u);
      continue;
    }

    if (expr === "wince") {
      if (s === 1) {
        strokeLine(g, [[x - 7 * u, ey - 4 * u], [x + 3 * u, ey], [x - 7 * u, ey + 4 * u]], 3.8 * u);
      } else {
        strokeLine(g, [[x - 7 * u, ey + 1 * u], [x + 7 * u, ey + 2.5 * u]], 3.8 * u);
      }
      continue;
    }

    if (expr === "muddy" || expr === "dizzy") {
      g.strokeStyle = INK;
      g.lineWidth = 2.8 * u;
      g.lineCap = "round";
      g.beginPath();
      for (let a = 0; a < 14.5; a += 0.38) {
        const rr = a * 0.55 * u;
        const px = x + Math.cos(a) * rr;
        const py = ey + Math.sin(a) * rr;
        if (a === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
      continue;
    }

    if (expr === "panic" || expr === "gasp") {
      const rShock = expr === "panic" ? 11.4 * u : 9.8 * u;
      const sx = ex + s * 11.5 * u;
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 3.8 * u;
      g.beginPath();
      g.arc(sx, ey - 1 * u, rShock, 0, TAU);
      g.fill();
      g.stroke();
      dot(g, sx + (facing * 1.6 + look * 3.5) * u, ey - 1 * u + lookY * 4.5 * u, 2.8 * u, INK);
      continue;
    }

    if (expr === "awe") {
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 3.4 * u;
      g.beginPath();
      g.ellipse(x, ey, 7.6 * u, 8.8 * u, 0, 0, TAU);
      g.fill();
      g.stroke();
      dot(g, x + look * 3.0 * u, ey + lookY * 3.6 * u, 3.6 * u, INK);
      continue;
    }

    const lidded = blink === 1 || expr === "deadpan" || expr === "smug" || expr === "focused" || expr === "evil";
    if (lidded) {
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x + look * 2.2 * u, ey + lookY * 2.2 * u, 6.2 * u, 0, Math.PI);
      g.closePath();
      g.fill();
      strokeLine(g, [[x - 7.8 * u, ey + lookY * 2.2 * u], [x + 7.8 * u, ey + lookY * 2.2 * u]], 3.2 * u);
    } else {
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(x + look * 2.5 * u, ey + lookY * 3.0 * u, 4.6 * u, 6.4 * u, 0, 0, TAU);
      g.fill();
    }
  }

  // Expressive eyebrows
  const by = ey - 18.0 * u;
  if (expr === "evil" || expr === "smug" || expr === "cackle") {
    taper(g, [ex - 21 * u, by - 3 * u], [ex - 6 * u, by + 6 * u], 4.4 * u, 2.4 * u);
    taper(g, [ex + 21 * u, by - 3 * u], [ex + 6 * u, by + 6 * u], 4.4 * u, 2.4 * u);
  } else if (expr === "panic" || expr === "gasp" || expr === "awe") {
    taper(g, [ex - 21 * u, by - 1 * u], [ex - 8 * u, by - 8 * u], 3.8 * u, 2.2 * u);
    taper(g, [ex + 21 * u, by - 1 * u], [ex + 8 * u, by - 8 * u], 3.8 * u, 2.2 * u);
  } else if (expr === "wince") {
    taper(g, [ex - 20 * u, by + 2 * u], [ex - 7 * u, by - 3 * u], 3.8 * u, 2.4 * u);
    taper(g, [ex + 20 * u, by + 4 * u], [ex + 7 * u, by + 1 * u], 3.8 * u, 2.4 * u);
  } else if (expr === "deadpan" || expr === "focused") {
    taper(g, [ex - 19 * u, by + 3 * u], [ex - 7 * u, by + 3 * u], 3.8 * u, 2.6 * u);
    taper(g, [ex + 19 * u, by + 3 * u], [ex + 7 * u, by + 3 * u], 3.8 * u, 2.6 * u);
  } else {
    taper(g, [ex - 19 * u, by + 1 * u], [ex - 7 * u, by - 2 * u], 3.8 * u, 2.2 * u);
    taper(g, [ex + 19 * u, by + 1 * u], [ex + 7 * u, by - 2 * u], 3.8 * u, 2.2 * u);
  }

  // Rival signature moustache + gold monocle
  if (o.role === "rival") {
    const musY = my - 5.5 * u;
    taper(g, [ex, musY], [ex - 18 * u, musY - 4 * u], 4.4 * u, 1.8 * u);
    taper(g, [ex, musY], [ex + 18 * u, musY - 4 * u], 4.4 * u, 1.8 * u);
    if (expr !== "panic") {
      g.save();
      if (expr === "muddy" || expr === "dizzy") {
        g.translate(ex + eyeSep, ey + 6 * u);
        g.rotate(0.45);
      } else {
        g.translate(ex + eyeSep, ey);
      }
      g.strokeStyle = "#e8b838";
      g.lineWidth = 2.6 * u;
      g.beginPath();
      g.arc(0, 0, 10.6 * u, 0, TAU);
      g.stroke();
      g.restore();
    }
  }

  // Mouths
  if (expr === "happy" || expr === "relieved" || expr === "proud") {
    g.fillStyle = "#7a2534";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.arc(ex, my - 2 * u, 11.8 * u, 0.08, Math.PI - 0.08);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#ec7686";
    g.beginPath();
    g.arc(ex, my + 5.5 * u, 5.2 * u, Math.PI, 0);
    g.fill();
  } else if (expr === "cackle") {
    g.fillStyle = "#6e1c2b";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.moveTo(ex - 14 * u, my - 3 * u);
    g.lineTo(ex + 14 * u, my - 3 * u);
    g.quadraticCurveTo(ex + 12 * u, my + 17 * u, ex, my + 16 * u);
    g.quadraticCurveTo(ex - 12 * u, my + 17 * u, ex - 14 * u, my - 3 * u);
    g.closePath();
    g.fill();
    g.stroke();
    // Upper teeth row
    g.fillStyle = "#ffffff";
    g.fillRect(ex - 10 * u, my - 2 * u, 20 * u, 4.5 * u);
    g.fillStyle = "#eb7688";
    g.beginPath();
    g.arc(ex, my + 12 * u, 5.5 * u, Math.PI, 0);
    g.fill();
  } else if (expr === "evil") {
    g.fillStyle = "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.moveTo(ex - 13 * u, my - 2 * u);
    g.quadraticCurveTo(ex, my + 12 * u, ex + 13 * u, my - 2 * u);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (expr === "panic") {
    g.fillStyle = "#5c1b29";
    g.strokeStyle = INK;
    g.lineWidth = 3.6 * u;
    g.beginPath();
    g.ellipse(ex, my + 3 * u, 9.2 * u, 12.2 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
    // Sweat drop
    g.fillStyle = "#8ce2ff";
    g.lineWidth = 2.4 * u;
    const swx = hx + 38 * u;
    const swy = hy - 14 * u;
    g.beginPath();
    g.moveTo(swx, swy - 9 * u);
    g.quadraticCurveTo(swx + 7 * u, swy + 4 * u, swx, swy + 7 * u);
    g.quadraticCurveTo(swx - 7 * u, swy + 4 * u, swx, swy - 9 * u);
    g.fill();
    g.stroke();
  } else if (expr === "gasp" || expr === "awe") {
    g.fillStyle = "#5c1b29";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.ellipse(ex, my + 2 * u, 6.2 * u, expr === "awe" ? 7.6 * u : 8.8 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
  } else if (expr === "wince") {
    strokeLine(
      g,
      [
        [ex - 11 * u, my + 2 * u],
        [ex - 4 * u, my - 2 * u],
        [ex + 3 * u, my + 3 * u],
        [ex + 10 * u, my - 1 * u],
      ],
      3.6 * u
    );
  } else if (expr === "snore") {
    g.fillStyle = "#5c1b29";
    g.strokeStyle = INK;
    g.lineWidth = 3.0 * u;
    g.beginPath();
    g.arc(ex + 3 * u, my + 1 * u, 5.2 * u, 0, TAU);
    g.fill();
    g.stroke();
  } else if (expr === "deadpan" || expr === "muddy" || expr === "dizzy" || expr === "focused") {
    strokeLine(g, [[ex - 9.5 * u, my + 1.5 * u], [ex + 9.5 * u, my + 1.5 * u]], 3.6 * u);
  } else if (expr === "smug") {
    strokeLine(g, [[ex - 7.5 * u, my + 2.5 * u], [ex + 5.5 * u, my + 2.5 * u], [ex + 12 * u, my - 2.5 * u]], 3.6 * u);
  } else {
    strokeLine(g, [[ex - 8 * u, my], [ex, my + 4.2 * u], [ex + 8 * u, my]], 3.6 * u);
  }
}

function drawHeadgear(
  g: CanvasRenderingContext2D,
  o: Outfit,
  hp: P2[],
  H: Blob,
  hx: number,
  hy: number,
  W: number,
  facing: number,
  expr: Expr,
  ow: number,
  thick: number
) {
  const u = W / 100;

  if (o.hat === "bonnet") {
    g.fillStyle = "#e8789a";
    g.strokeStyle = INK;
    g.lineWidth = ow * 0.78;
    g.beginPath();
    g.ellipse(hx - facing * 4 * u, hy - 2 * u, H.a * 1.15, H.b * 1.12, 0, 0, TAU);
    g.fill();
    g.stroke();
  }

  g.save();
  pathPoly(g, hp);
  g.clip();
  if (o.role === "hero") {
    g.fillStyle = "#8a5230";
    g.beginPath();
    g.ellipse(hx, hy - H.b * 0.94, H.a * 1.06, H.b * 0.44, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = ow * 0.72;
    g.stroke();
  } else if (o.role === "town") {
    g.fillStyle = o.hairColor;
    g.beginPath();
    g.ellipse(hx - facing * 4 * u, hy - H.b * 0.96, H.a * 1.02, H.b * 0.40, 0, 0, TAU);
    g.fill();
  }
  if (expr === "muddy") {
    g.fillStyle = "#6c4324";
    g.beginPath();
    g.moveTo(hx - H.a * 1.2, hy - H.b * 1.2);
    g.lineTo(hx + H.a * 1.2, hy - H.b * 1.2);
    g.lineTo(hx + H.a * 1.2, hy - H.b * 0.25);
    g.quadraticCurveTo(hx + 24 * u, hy + 10 * u, hx + 8 * u, hy - 12 * u);
    g.quadraticCurveTo(hx - 10 * u, hy + 16 * u, hx - 26 * u, hy - 8 * u);
    g.quadraticCurveTo(hx - 44 * u, hy + 10 * u, hx - H.a * 1.2, hy - H.b * 0.22);
    g.closePath();
    g.fill();
  }
  g.restore();

  varInkRing(g, hp, ow, thick);

  if (o.role === "hero") {
    const gx = hx + facing * 6 * u;
    const gy = hy - H.b * 0.80;
    for (const s of [-1, 1]) {
      const cx = gx + s * 13 * u;
      g.fillStyle = "#3c303e";
      g.strokeStyle = INK;
      g.lineWidth = 3.2 * u;
      g.beginPath();
      g.arc(cx, gy, 10.5 * u, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = "#8ce2ff";
      g.beginPath();
      g.arc(cx, gy, 6.8 * u, 0, TAU);
      g.fill();
    }
  }

  if (o.role === "rival" || o.hat === "tophat") {
    g.save();
    g.translate(hx - facing * 3 * u, hy - H.b * 0.88);
    g.rotate(expr === "muddy" ? -0.22 : facing * 0.06);
    g.fillStyle = "#2e2439";
    g.strokeStyle = INK;
    g.lineWidth = 3.8 * u;
    g.beginPath();
    g.moveTo(-24 * u, 0);
    g.lineTo(-27 * u, -40 * u);
    g.lineTo(27 * u, -40 * u);
    g.lineTo(24 * u, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#f4c542";
    g.fillRect(-24.5 * u, -12 * u, 49 * u, 8 * u);
    g.strokeRect(-24.5 * u, -12 * u, 49 * u, 8 * u);
    g.fillStyle = "#2e2439";
    g.beginPath();
    g.ellipse(0, 0, 38 * u, 7.5 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
    if (expr === "muddy") {
      g.fillStyle = "#6c4324";
      g.beginPath();
      g.ellipse(10 * u, -38 * u, 19 * u, 6 * u, 0.1, 0, TAU);
      g.fill();
      g.stroke();
    }
    g.restore();
  } else if (o.hat === "cap") {
    g.save();
    g.translate(hx, hy - H.b * 0.82);
    g.fillStyle = "#e2453c";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.arc(0, 0, 36 * u, Math.PI, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#b83028";
    g.beginPath();
    g.ellipse(facing * 18 * u, 0, 26 * u, 6 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.restore();
  } else if (o.hat === "boater") {
    g.save();
    g.translate(hx, hy - H.b * 0.86);
    g.fillStyle = "#f3d48c";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.fillRect(-24 * u, -20 * u, 48 * u, 20 * u);
    g.strokeRect(-24 * u, -20 * u, 48 * u, 20 * u);
    g.fillStyle = "#d94f48";
    g.fillRect(-24 * u, -9 * u, 48 * u, 6 * u);
    g.fillStyle = "#f3d48c";
    g.beginPath();
    g.ellipse(0, 0, 40 * u, 6.5 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.restore();
  }
}

export function drawCharacter(g: CanvasRenderingContext2D, o: Outfit, opts: DrawOpts) {
  g.clearRect(0, 0, DESIGN_W, DESIGN_H);

  const B = BUILD[o.build ?? "adult"];
  const H = headBlob(o.seed, B.a, opts.facing);
  const W = 2 * H.a;
  const HH = 2 * H.b;
  const u = W / 100;
  const light = opts.lightRad ?? rad(-135);
  const thick = thickAngle(light);
  const ow = 5.0 * u;

  const breathe = opts.pose === "snoreSit" ? Math.sin(TAU * opts.phase) * 3.5 * u : 0;
  const walkBob =
    opts.pose === "walk"
      ? 0.05 * HH * (1 - Math.cos(TAU * 2 * opts.phase)) * 0.5
      : opts.pose === "sneak"
      ? 0.04 * HH * (1 - Math.cos(TAU * 2 * opts.phase)) * 0.5
      : 0;

  const leanDeg =
    opts.tiltDeg ??
    (opts.pose === "walk"
      ? 3.5 * opts.facing
      : opts.pose === "sneak"
      ? 8.0 * opts.facing
      : opts.pose === "push"
      ? 8.5 * opts.facing
      : opts.pose === "freefall"
      ? -10.0 * (opts.facing || 1)
      : opts.pose === "ripcord"
      ? -6.5 * (opts.facing || 1)
      : 0);

  const isSitting = opts.pose === "snoreSit" || opts.pose === "mudSit";
  const sole = isSitting ? 942 : SOLE_Y;
  const legLen = isSitting ? B.legs * HH * 0.62 : B.legs * HH;
  const torsoBot = sole - legLen + walkBob;
  const chin = torsoBot - B.torso * HH - breathe;
  const hc = chin - H.b * 0.92;
  const cx = DESIGN_W * 0.5;
  const sw = Math.sin(TAU * opts.phase);

  const legCol = mixHex(o.pants, INK, 0.55);
  const armCol = mixHex(o.vest, INK, 0.5);

  if (opts.pose === "mudSit") {
    // Lower body submerged cleanly in mud pit
  } else if (opts.pose === "snoreSit") {
    for (const side of [-1, 1] as const) {
      const hx = cx + side * 14 * u;
      const hy = torsoBot - 0.1 * HH;
      const kx = cx + side * 30 * u;
      const ky = torsoBot + 0.34 * HH;
      const fx = cx + side * 20 * u;
      const fy = sole - 4 * u;
      strokeLine(g, [[hx, hy], [kx, ky], [fx, fy]], 5.8 * u, legCol);
      strokeLine(g, [[fx, fy], [fx + side * 16 * u, fy + 1 * u]], 7.4 * u, INK);
    }
  } else {
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const walkLift =
        opts.pose === "walk" || opts.pose === "sneak"
          ? Math.max(0, Math.sin(TAU * (opts.phase + ph))) * (opts.pose === "sneak" ? 42 : 52)
          : 0;
      const kick =
        opts.pose === "flail" || opts.pose === "freefall"
          ? Math.sin(TAU * 2 * (opts.phase + ph)) * (opts.pose === "flail" ? 22 : 14) * u
          : 0;
      const hx = cx + side * 15 * u;
      const hy = torsoBot - 0.12 * HH;
      const spread =
        opts.pose === "hang" || opts.pose === "chill"
          ? 15
          : opts.pose === "freefall" || opts.pose === "ripcord"
          ? 24
          : 22;
      const fx = cx + side * spread * u + kick;
      const fy = sole - 4 * u - walkLift - Math.abs(kick) * 0.35;
      strokeLine(
        g,
        [[hx, hy], [(hx + fx) * 0.5 + side * 1.5 * u, (hy + fy) * 0.5], [fx, fy]],
        5.8 * u,
        legCol
      );
      strokeLine(g, [[fx, fy], [fx + side * 16 * u, fy + 0.5 * u]], 7.4 * u, INK);
    }
  }

  g.save();
  if (leanDeg !== 0) {
    g.translate(cx, torsoBot);
    g.rotate(rad(leanDeg));
    g.translate(-cx, -torsoBot);
  }

  const T: Blob = {
    a: ((B.tw * 0.5) * W) / 1.06,
    b: 0.5 * (torsoBot - (chin - 0.24 * HH)),
    nTop: 2.2,
    nBot: 2.6,
    egg: o.dress ? 0.34 : 0.12,
    asym: 0.04 * opts.facing,
    rot: 0,
    noise: 0.006,
    seed: o.seed + 7,
  };
  const tcx = cx + 3 * u * opts.facing;
  const tcy = torsoBot - T.b;
  const tp = blobPts(tcx, tcy, T);

  const shY = chin + 0.12 * HH;
  const drawArm = (pts: P2[]) => {
    strokeLine(g, pts, 5.2 * u, armCol);
    const end = pts[pts.length - 1];
    dot(g, end[0], end[1], 5.5 * u, INK);
  };

  const armRest = (side: -1 | 1, swing: number): P2[] => {
    const x = tcx + side * 0.85 * T.a;
    const out = tcx + side * (1.14 * T.a + 4 * u);
    return [
      [x, shY],
      [out, shY + 0.48 * HH],
      [out + side * 3 * u + swing * 14 * u, shY + 0.90 * HH - Math.abs(swing) * 7 * u],
    ];
  };

  if (opts.pose === "wave") {
    drawArm(armRest(-1, 0));
    drawArm([
      [tcx + 0.85 * T.a, shY],
      [tcx + 1.38 * T.a, shY - 0.16 * HH],
      [tcx + 1.48 * T.a + sw * 12 * u, shY - 0.62 * HH],
    ]);
  } else if (opts.pose === "hang") {
    for (const s of [-1, 1] as const) {
      drawArm([
        [tcx + s * 0.85 * T.a, shY],
        [tcx + s * 1.48 * T.a, shY - 0.48 * HH],
        [tcx + s * 1.18 * T.a, hc - H.b - 22 * u],
      ]);
    }
  } else if (opts.pose === "freefall") {
    drawArm([
      [tcx - 0.85 * T.a, shY],
      [tcx - 1.62 * T.a, shY - 0.18 * HH + sw * 8 * u],
      [tcx - 1.98 * T.a, shY - 0.42 * HH - sw * 10 * u],
    ]);
    drawArm([
      [tcx + 0.85 * T.a, shY],
      [tcx + 1.62 * T.a, shY - 0.18 * HH - sw * 8 * u],
      [tcx + 1.98 * T.a, shY - 0.42 * HH + sw * 10 * u],
    ]);
  } else if (opts.pose === "flail") {
    drawArm([
      [tcx - 0.85 * T.a, shY],
      [tcx - 1.56 * T.a, shY - 0.26 * HH + sw * 16 * u],
      [tcx - 1.88 * T.a, shY - 0.62 * HH - sw * 14 * u],
    ]);
    drawArm([
      [tcx + 0.85 * T.a, shY],
      [tcx + 1.56 * T.a, shY - 0.26 * HH - sw * 16 * u],
      [tcx + 1.88 * T.a, shY - 0.62 * HH + sw * 14 * u],
    ]);
  } else if (opts.pose === "chill") {
    for (const s of [-1, 1] as const) {
      drawArm([
        [tcx + s * 0.85 * T.a, shY],
        [tcx + s * 1.45 * T.a, shY - 0.18 * HH],
        [tcx + s * 1.12 * T.a, chin - 0.28 * HH],
      ]);
    }
  } else if (opts.pose === "trophy") {
    drawArm(armRest(-1, 0));
    drawArm([
      [tcx + 0.85 * T.a, shY],
      [tcx + 1.42 * T.a, shY - 0.10 * HH],
      [tcx + 1.52 * T.a, shY - 0.54 * HH],
    ]);
  } else if (opts.pose === "push" || opts.pose === "wallet" || opts.pose === "sketch" || opts.pose === "snip" || opts.pose === "ripcord") {
    // Drawn foreground after torso so held props read clearly
  } else if (opts.pose === "sneak") {
    drawArm([
      [tcx - 0.85 * T.a, shY],
      [tcx - 1.25 * T.a, shY + 0.22 * HH],
      [tcx - 0.92 * T.a + sw * 10 * u, shY + 0.42 * HH],
    ]);
    drawArm([
      [tcx + 0.85 * T.a, shY],
      [tcx + 1.38 * T.a, shY + 0.12 * HH],
      [tcx + 1.68 * T.a, shY + 0.26 * HH],
    ]);
  } else {
    const armSw = opts.pose === "walk" ? sw : 0;
    drawArm(armRest(-1, -armSw));
    drawArm(armRest(1, armSw));
  }

  // Shaded Bean Torso
  shadedFill(
    g,
    tp,
    tcx,
    tcy,
    T.a,
    o.shirt,
    mulHex(o.shirt, SH_CLOTH),
    light,
    0.42,
    mixHex(o.shirt, "#ffffff", 0.35)
  );

  g.save();
  pathPoly(g, tp);
  g.clip();
  if (o.role === "hero") {
    const vestShade = mulHex(o.vest, SH_CLOTH);
    const vGr = g.createLinearGradient(tcx - T.a, tcy, tcx + T.a, tcy);
    vGr.addColorStop(0, o.vest);
    vGr.addColorStop(0.55, o.vest);
    vGr.addColorStop(1, vestShade);
    g.fillStyle = vGr;
    g.fillRect(tcx - T.a * 1.2, chin - 20, T.a * 0.86, torsoBot - chin + 40);
    g.fillRect(tcx + T.a * 0.34, chin - 20, T.a * 0.86, torsoBot - chin + 40);
    strokeLine(g, [[tcx - T.a * 0.34, chin], [tcx - T.a * 0.34, torsoBot]], 2.6 * u, INK);
    strokeLine(g, [[tcx + T.a * 0.34, chin], [tcx + T.a * 0.34, torsoBot]], 2.6 * u, INK);
    // Parachute chest harness straps & steel buckle
    strokeLine(g, [[tcx - T.a * 0.54, chin], [tcx - T.a * 0.44, torsoBot]], 5.0 * u, "#4c2f20");
    strokeLine(g, [[tcx + T.a * 0.54, chin], [tcx + T.a * 0.44, torsoBot]], 5.0 * u, "#4c2f20");
    strokeLine(g, [[tcx - T.a * 1.1, torsoBot - 0.30 * HH], [tcx + T.a * 1.1, torsoBot - 0.30 * HH]], 5.8 * u, "#4c2f20");
    g.fillStyle = "#f4ca46";
    g.strokeStyle = INK;
    g.lineWidth = 2.2 * u;
    g.fillRect(tcx - 7.5 * u, torsoBot - 0.36 * HH, 15 * u, 11 * u);
    g.strokeRect(tcx - 7.5 * u, torsoBot - 0.36 * HH, 15 * u, 11 * u);
  } else if (o.role === "rival") {
    const vGr = g.createLinearGradient(tcx - T.a, tcy, tcx + T.a, tcy);
    vGr.addColorStop(0, o.vest);
    vGr.addColorStop(0.5, o.vest);
    vGr.addColorStop(1, mulHex(o.vest, SH_CLOTH));
    g.fillStyle = vGr;
    g.fillRect(tcx - T.a * 1.2, chin - 20, T.a * 2.4, torsoBot - chin + 40);
    g.fillStyle = "#faf3e6";
    g.strokeStyle = INK;
    g.lineWidth = 2.6 * u;
    g.beginPath();
    g.moveTo(tcx - 16 * u, chin);
    g.lineTo(tcx + 16 * u, chin);
    g.lineTo(tcx, chin + 0.34 * HH);
    g.closePath();
    g.fill();
    g.stroke();
    for (let i = 0; i < 3; i++) {
      dot(g, tcx + 3 * u * opts.facing, chin + (0.44 + i * 0.18) * HH, 3.2 * u, "#f6d048");
    }
  } else {
    for (let i = 0; i < 3; i++) {
      dot(g, tcx + 2 * u * opts.facing, chin + (0.20 + i * 0.22) * HH, 2.5 * u, mulHex(o.shirt, [0.6, 0.6, 0.65]));
    }
  }
  if (opts.expr === "muddy") {
    g.fillStyle = "rgba(96,60,32,0.88)";
    g.fillRect(tcx - T.a * 1.2, chin + 10, T.a * 2.4, torsoBot - chin + 30);
  }
  g.restore();
  varInkRing(g, tp, ow * 0.94, thick);

  if (o.role === "hero") {
    const waveFreq = opts.pose === "freefall" || opts.pose === "ripcord" ? 4 : 2;
    const waveAmp = opts.pose === "freefall" || opts.pose === "ripcord" ? 13 * u : 7 * u;
    const waveY = Math.sin(opts.phase * TAU * waveFreq) * waveAmp;
    g.fillStyle = "#f7ca44";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.moveTo(tcx - 26 * u, chin + 4 * u);
    g.quadraticCurveTo(tcx - 58 * u, chin + waveY, tcx - 76 * u, chin + 16 * u - waveY);
    g.lineTo(tcx - 70 * u, chin + 28 * u - waveY);
    g.quadraticCurveTo(tcx - 52 * u, chin + 14 * u + waveY, tcx - 22 * u, chin + 16 * u);
    g.closePath();
    g.fill();
    g.stroke();

    g.beginPath();
    g.moveTo(tcx - 28 * u, chin - 1 * u);
    g.quadraticCurveTo(tcx, chin + 14 * u, tcx + 28 * u, chin - 1 * u);
    g.lineTo(tcx + 31 * u, chin + 12 * u);
    g.quadraticCurveTo(tcx, chin + 25 * u, tcx - 31 * u, chin + 12 * u);
    g.closePath();
    g.fill();
    g.stroke();
  }

  // Foreground prop poses
  if (opts.pose === "wallet") {
    const wy = shY + 0.42 * HH;
    drawArm([[tcx - 0.85 * T.a, shY], [tcx - 1.15 * T.a, wy - 8 * u], [tcx - 24 * u, wy]]);
    drawArm([[tcx + 0.85 * T.a, shY], [tcx + 1.15 * T.a, wy - 8 * u], [tcx + 24 * u, wy]]);
    g.save();
    g.translate(tcx, wy);
    g.fillStyle = "#8a522a";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.moveTo(-28 * u, -10 * u);
    g.lineTo(0, -2 * u);
    g.lineTo(28 * u, -10 * u);
    g.lineTo(24 * u, 18 * u);
    g.lineTo(0, 24 * u);
    g.lineTo(-24 * u, 18 * u);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#4d2a12";
    g.beginPath();
    g.moveTo(-22 * u, -6 * u);
    g.lineTo(0, 2 * u);
    g.lineTo(22 * u, -6 * u);
    g.lineTo(0, 12 * u);
    g.closePath();
    g.fill();
    // Fluttering moth emerging from empty wallet
    const my = (-18 - opts.phase * 28) * u;
    const mx = Math.sin(opts.phase * TAU * 3) * 11 * u;
    const flap = 0.65 + 0.35 * Math.cos(opts.phase * TAU * 6);
    g.fillStyle = "#fffaf0";
    g.lineWidth = 2.0 * u;
    g.beginPath();
    g.ellipse(mx - 6 * u * flap, my, 6.8 * u * flap, 3.6 * u, -0.35, 0, TAU);
    g.ellipse(mx + 6 * u * flap, my, 6.8 * u * flap, 3.6 * u, 0.35, 0, TAU);
    g.fill();
    g.stroke();
    g.restore();
  }

  if (opts.pose === "push") {
    const wy = shY + 0.35 * HH;
    drawArm([[tcx - 0.85 * T.a, shY], [tcx - 1.1 * T.a, wy], [tcx - 16 * u, wy + 12 * u]]);
    drawArm([[tcx + 0.85 * T.a, shY], [tcx + 1.1 * T.a, wy], [tcx + 16 * u, wy + 12 * u]]);
  }

  if (opts.pose === "ripcord") {
    // One arm yanking gleaming silver D-ring harness handle at chest, other spread wide
    drawArm([
      [tcx - 0.85 * T.a, shY],
      [tcx - 1.56 * T.a, shY - 0.22 * HH],
      [tcx - 1.92 * T.a, shY - 0.50 * HH],
    ]);
    const rx = tcx + 18 * u;
    const ry = shY + 0.28 * HH;
    drawArm([[tcx + 0.85 * T.a, shY], [tcx + 1.25 * T.a, ry - 4 * u], [rx, ry]]);
    // Silver D-ring ripcord handle
    g.save();
    g.translate(rx, ry + 2 * u);
    g.rotate(0.25);
    g.strokeStyle = "#f0f4ff";
    g.lineWidth = 4.6 * u;
    g.beginPath();
    g.arc(0, 0, 11 * u, -0.4, Math.PI + 0.4);
    g.closePath();
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 2.0 * u;
    g.stroke();
    g.restore();
  }

  if (opts.pose === "snip") {
    // Foreground tailor shears held forward with opening/snapping steel blades
    const sx = tcx - 22 * u;
    const sy = shY + 0.32 * HH;
    drawArm([[tcx - 0.85 * T.a, shY], [tcx - 1.18 * T.a, sy - 10 * u], [sx, sy]]);
    drawArm(armRest(1, 0.18));
    const snap = Math.max(0.05, Math.abs(Math.sin(opts.phase * TAU * 3))) * 0.42;
    g.save();
    g.translate(sx - 6 * u, sy);
    g.rotate(-0.28);
    for (const s of [-1, 1] as const) {
      g.save();
      g.rotate(s * snap);
      // Chrome blade
      g.fillStyle = "#e6eef8";
      g.strokeStyle = INK;
      g.lineWidth = 2.6 * u;
      g.beginPath();
      g.moveTo(0, -3 * u);
      g.lineTo(-34 * u, s * 2 * u);
      g.lineTo(-2 * u, s * 6 * u);
      g.closePath();
      g.fill();
      g.stroke();
      // Gold scissor bow handle
      g.strokeStyle = "#f2c138";
      g.lineWidth = 4.5 * u;
      g.beginPath();
      g.ellipse(12 * u, s * 7 * u, 7.5 * u, 5 * u, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = INK;
      g.lineWidth = 1.8 * u;
      g.stroke();
      g.restore();
    }
    dot(g, 0, 0, 3.2 * u, "#d4a428");
    g.restore();
  }

  if (opts.pose === "sketch") {
    const wy = shY + 0.38 * HH;
    drawArm([[tcx - 0.85 * T.a, shY], [tcx - 1.2 * T.a, wy], [tcx - 24 * u, wy]]);
    drawArm([[tcx + 0.85 * T.a, shY], [tcx + 1.15 * T.a, wy - 14 * u], [tcx + 10 * u, wy - 6 * u]]);
    g.save();
    g.translate(tcx - 6 * u, wy);
    g.rotate(-0.12);
    g.fillStyle = "#245282";
    g.strokeStyle = INK;
    g.lineWidth = 2.8 * u;
    g.fillRect(-20 * u, -14 * u, 40 * u, 28 * u);
    g.strokeRect(-20 * u, -14 * u, 40 * u, 28 * u);
    g.strokeStyle = "#f4f9ff";
    g.lineWidth = 2 * u;
    g.beginPath();
    g.arc(0, 4 * u, 11 * u, Math.PI, 0);
    g.stroke();
    g.restore();
  }

  if (opts.pose === "trophy") {
    g.save();
    g.translate(tcx + 1.54 * T.a, shY - 0.66 * HH);
    g.fillStyle = "#fad042";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.moveTo(-17 * u, -18 * u);
    g.lineTo(17 * u, -18 * u);
    g.quadraticCurveTo(15 * u, 9 * u, 0, 13 * u);
    g.quadraticCurveTo(-15 * u, 9 * u, -17 * u, -18 * u);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillRect(-5.5 * u, 13 * u, 11 * u, 10 * u);
    g.strokeRect(-5.5 * u, 13 * u, 11 * u, 10 * u);
    g.fillStyle = "#7a4924";
    g.fillRect(-14 * u, 22 * u, 28 * u, 8 * u);
    g.strokeRect(-14 * u, 22 * u, 28 * u, 8 * u);
    g.restore();
  }

  g.save();
  if (opts.headTiltDeg) {
    g.translate(cx, chin);
    g.rotate(rad(opts.headTiltDeg));
    g.translate(-cx, -chin);
  }
  const hp = blobPts(cx, hc, H);
  const headShade = mulHex(o.headCol, o.headCol === WHITE_HEAD ? SH_WHITE : SH_SKIN);
  shadedFill(g, hp, cx, hc, H.a, o.headCol, headShade, light, 0.56);
  drawHeadgear(g, o, hp, H, cx, hc, W, opts.facing, opts.expr, ow, thick);
  drawFace(g, cx, hc, W, o, opts.expr, opts.facing, opts.look ?? 0, opts.lookY ?? 0, opts.blink);
  g.restore();

  g.restore();
}

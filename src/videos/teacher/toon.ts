export const DESIGN_W = 600;
export const DESIGN_H = 1000;
export const SOLE_Y = 975;

/** Reference dark plum ink core (#241726), never crushed pure black */
export const INK = "#241726";
export const WHITE_HEAD = "#ffffff";

const SH_WHITE: [number, number, number] = [0.93, 0.91, 0.97];
const SH_SKIN: [number, number, number] = [0.96, 0.87, 0.85];
const SH_CLOTH: [number, number, number] = [0.78, 0.79, 0.86];

export type P2 = [number, number];
export type BlinkState = 0 | 1 | 2;

export type Expr =
  | "neutral"
  | "deadpan"
  | "focused"
  | "smug"
  | "innocent"
  | "happy"
  | "laugh"
  | "panic"
  | "jawdrop"
  | "stunned"
  | "confused"
  | "angry"
  | "skeptical"
  | "slump"
  | "whisper";

export type Pose =
  | "stand"
  | "walk"
  | "sprint"
  | "sit"
  | "sitHandsUp"
  | "sitSlump"
  | "sitSighShrug"
  | "lookBack"
  | "sitLoom"
  | "raiseFist"
  | "confusedFreeze"
  | "holdChalk"
  | "gaspHands"
  | "sitChair"
  | "questioning"
  | "sipMug"
  | "leanDesk"
  | "raiseHand"
  | "snatchKeys"
  | "driveCar"
  | "whisperClass"
  | "pointTwin";

export interface Outfit {
  id: string;
  seed: number;
  build?: "adult" | "stout" | "kid";
  role: "hero" | "teacher" | "bully" | "student";
  headCol: string;
  shirt: string;
  vest: string;
  pants: string;
  accent: string;
  hairColor: string;
  hairStyle?: "tousled" | "bun" | "flattop" | "bob" | "beanie" | "pigtails" | "parted";
  glasses?: boolean;
  skirt?: boolean;
  varsity?: boolean;
}

export interface DrawOpts {
  expr: Expr;
  pose: Pose;
  facing: -1 | 0 | 1;
  blink: BlinkState;
  phase: number;
  look?: number;
  speakAmp?: number;
  tiltDeg?: number;
  headTiltDeg?: number;
  lightRad?: number;
}

const TAU = Math.PI * 2;
const rad = (deg: number) => (deg * Math.PI) / 180;

const BUILD = {
  adult: { a: 118, torso: 1.10, legs: 1.40, tw: 0.80 },
  stout: { a: 122, torso: 1.16, legs: 1.34, tw: 0.96 },
  kid: { a: 115, torso: 0.96, legs: 1.24, tw: 0.76 },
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
    const wob = 1 + B.noise * (Math.cos(2 * t + ph0) + 0.7 * Math.cos(3 * t + ph1) + 0.5 * Math.cos(4 * t + ph2));
    const x = B.a * X * wob;
    const y = B.b * Y * wob;
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return pts;
}

function headBlob(seed: number, a: number, facing: number): Blob {
  return {
    a,
    b: a * (0.94 + 0.04 * (rnd(seed, 1) - 0.5)),
    nTop: 1.74 + 0.20 * (rnd(seed, 2) - 0.5),
    nBot: 2.28 + 0.20 * (rnd(seed, 3) - 0.5),
    egg: -0.12 + 0.03 * (rnd(seed, 4) - 0.5),
    asym: (0.075 + 0.025 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
    rot: rad(5 * (rnd(seed, 7) - 0.5)),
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
  blink: BlinkState,
  speakAmp: number
) {
  const u = W / 100;
  const ex = hx + (7.5 * facing + 3.5 * look) * u;
  const ey = hy + 1 * u;
  const my = hy + 19.5 * u;
  const eyeSep = 13 * u;

  for (const s of [-1, 1]) {
    const x = ex + s * eyeSep;

    if (blink === 2) {
      strokeLine(g, [[x - 6.8 * u, ey + 1 * u], [x, ey + 4 * u], [x + 6.8 * u, ey + 1 * u]], 3.6 * u);
      continue;
    }

    if (expr === "slump") {
      // Dizzy X X eyes
      strokeLine(g, [[x - 5.5 * u, ey - 5.5 * u], [x + 5.5 * u, ey + 5.5 * u]], 3.4 * u);
      strokeLine(g, [[x + 5.5 * u, ey - 5.5 * u], [x - 5.5 * u, ey + 5.5 * u]], 3.4 * u);
      continue;
    }

    if (expr === "laugh") {
      strokeLine(
        g,
        [
          [x - 7.5 * u, ey - 4 * u],
          [x + (s < 0 ? 5.5 : -5.5) * u, ey + 1 * u],
          [x - 7.5 * u, ey + 6 * u],
        ],
        3.8 * u
      );
      continue;
    }

    if (expr === "happy") {
      strokeLine(g, [[x - 7.2 * u, ey + 3 * u], [x, ey - 4.4 * u], [x + 7.2 * u, ey + 3 * u]], 4.0 * u);
      continue;
    }

    if (expr === "panic" || expr === "jawdrop" || expr === "stunned" || expr === "confused") {
      const rShock = (expr === "jawdrop" ? 11.8 : 10.6) * u;
      const sx = ex + s * 11.2 * u;
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 3.8 * u;
      g.beginPath();
      g.arc(sx, ey - 1 * u, rShock, 0, TAU);
      g.fill();
      g.stroke();
      if (expr === "confused") {
        // Crossed asymmetrical pupils
        const pxOff = s < 0 ? 3.5 * u : -3.5 * u;
        const pyOff = s < 0 ? -3.0 * u : 3.2 * u;
        dot(g, sx + pxOff, ey - 1 * u + pyOff, 2.8 * u, INK);
      } else {
        dot(g, sx + facing * 1.8 * u + look * 2.5 * u, ey - 1 * u, 2.7 * u, INK);
      }
      continue;
    }

    const lidded = blink === 1 || expr === "deadpan" || expr === "smug" || expr === "focused" || expr === "skeptical" || expr === "angry";
    if (lidded) {
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x, ey, 6.4 * u, 0, Math.PI);
      g.closePath();
      g.fill();
      strokeLine(g, [[x - 7.8 * u, ey], [x + 7.8 * u, ey]], 3.2 * u);
    } else {
      // Innocent or neutral vertical oval eyes (no catchlight dots per style bible)
      const rx = expr === "innocent" ? 5.6 * u : 4.6 * u;
      const ry = expr === "innocent" ? 7.8 * u : 6.4 * u;
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(x + look * 1.5 * u, ey, rx, ry, 0, 0, TAU);
      g.fill();
    }
  }

  // Teacher's stylish cat-eye glasses
  if (o.glasses) {
    g.strokeStyle = "#2b202e";
    g.lineWidth = 3.0 * u;
    for (const s of [-1, 1]) {
      const gx = ex + s * (expr === "panic" || expr === "jawdrop" || expr === "stunned" ? 11.2 * u : eyeSep);
      g.beginPath();
      g.ellipse(gx, ey, 12.2 * u, 9.6 * u, s * -0.14, 0, TAU);
      g.stroke();
    }
    strokeLine(g, [[ex - 2.2 * u, ey], [ex + 2.2 * u, ey]], 2.6 * u, "#2b202e");
  }

  // Expressive Brows
  const by = ey - 18.5 * u;
  if (expr === "smug") {
    taper(g, [ex - 20 * u, by - 2 * u], [ex - 6 * u, by + 5 * u], 4.2 * u, 2.4 * u);
    taper(g, [ex + 20 * u, by - 2 * u], [ex + 6 * u, by + 5 * u], 4.2 * u, 2.4 * u);
  } else if (expr === "angry") {
    taper(g, [ex - 21 * u, by - 5 * u], [ex - 6 * u, by + 7 * u], 4.8 * u, 2.6 * u);
    taper(g, [ex + 21 * u, by - 5 * u], [ex + 6 * u, by + 7 * u], 4.8 * u, 2.6 * u);
  } else if (expr === "skeptical" || expr === "confused") {
    taper(g, [ex - 19 * u, by + 4 * u], [ex - 7 * u, by + 2 * u], 4.0 * u, 2.6 * u);
    taper(g, [ex + 19 * u, by - 7 * u], [ex + 7 * u, by - 4 * u], 4.2 * u, 2.4 * u);
  } else if (expr === "panic" || expr === "jawdrop" || expr === "stunned") {
    taper(g, [ex - 21 * u, by + 1 * u], [ex - 8 * u, by - 7 * u], 3.8 * u, 2.2 * u);
    taper(g, [ex + 21 * u, by + 1 * u], [ex + 8 * u, by - 7 * u], 3.8 * u, 2.2 * u);
  } else if (expr === "deadpan" || expr === "focused") {
    taper(g, [ex - 19 * u, by + 3.5 * u], [ex - 7 * u, by + 3.5 * u], 3.8 * u, 2.6 * u);
    taper(g, [ex + 19 * u, by + 3.5 * u], [ex + 7 * u, by + 3.5 * u], 3.8 * u, 2.6 * u);
  } else if (expr === "innocent") {
    taper(g, [ex - 18 * u, by - 2 * u], [ex - 7 * u, by - 6 * u], 3.4 * u, 2.0 * u);
    taper(g, [ex + 18 * u, by - 2 * u], [ex + 7 * u, by - 6 * u], 3.4 * u, 2.0 * u);
  } else {
    taper(g, [ex - 19 * u, by + 1 * u], [ex - 7 * u, by - 2 * u], 3.8 * u, 2.2 * u);
    taper(g, [ex + 19 * u, by + 1 * u], [ex + 7 * u, by - 2 * u], 3.8 * u, 2.2 * u);
  }

  // Live speaking mouth override when talking on ones!
  if (speakAmp > 0.16 && expr !== "jawdrop" && expr !== "slump") {
    const openH = (4.5 + speakAmp * 11.5) * u;
    const openW = (8.5 + speakAmp * 5.0) * u;
    g.fillStyle = "#5c1b29";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.ellipse(ex, my + 2.5 * u, openW, openH, 0, 0, TAU);
    g.fill();
    g.stroke();
    if (speakAmp > 0.45) {
      g.fillStyle = "#ffffff";
      g.fillRect(ex - openW * 0.65, my - openH * 0.55, openW * 1.3, 4.2 * u);
    }
    return;
  }

  // Static expressive mouths
  if (expr === "laugh") {
    g.fillStyle = "#6c1f2e";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.arc(ex, my - 2 * u, 14.5 * u, 0.06, Math.PI - 0.06);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.rect(ex - 11.5 * u, my - 1.5 * u, 23 * u, 5.5 * u);
    g.fill();
    g.stroke();
  } else if (expr === "happy") {
    g.fillStyle = "#7a2534";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.arc(ex, my - 2 * u, 11.5 * u, 0.08, Math.PI - 0.08);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (expr === "jawdrop") {
    g.fillStyle = "#c85266";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.ellipse(ex, my + 7 * u, 11.5 * u, 15.5 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
  } else if (expr === "panic" || expr === "whisper") {
    g.fillStyle = "#c85266";
    g.strokeStyle = INK;
    g.lineWidth = 3.0 * u;
    g.beginPath();
    g.ellipse(ex, my + 3 * u, 8.2 * u, 10.6 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
    if (expr === "panic") {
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
    }
  } else if (expr === "stunned" || expr === "angry") {
    g.fillStyle = "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.roundRect(ex - 11.5 * u, my - 2 * u, 23 * u, 9.5 * u, 3 * u);
    g.fill();
    g.stroke();
    strokeLine(g, [[ex - 4 * u, my - 2 * u], [ex - 4 * u, my + 7.5 * u]], 2.2 * u);
    strokeLine(g, [[ex + 4 * u, my - 2 * u], [ex + 4 * u, my + 7.5 * u]], 2.2 * u);
  } else if (expr === "confused" || expr === "slump") {
    strokeLine(
      g,
      [
        [ex - 11 * u, my + 2 * u],
        [ex - 4 * u, my - 2 * u],
        [ex + 4 * u, my + 3 * u],
        [ex + 11 * u, my - 1 * u],
      ],
      3.5 * u
    );
  } else if (expr === "deadpan" || expr === "focused") {
    strokeLine(g, [[ex - 9.5 * u, my + 1.5 * u], [ex + 9.5 * u, my + 1.5 * u]], 3.6 * u);
  } else if (expr === "smug" || expr === "skeptical") {
    strokeLine(g, [[ex - 7.5 * u, my + 2.5 * u], [ex + 5.5 * u, my + 2.5 * u], [ex + 12 * u, my - 2.5 * u]], 3.6 * u);
  } else {
    strokeLine(g, [[ex - 8 * u, my], [ex, my + 4.4 * u], [ex + 8 * u, my]], 3.6 * u);
  }
}

function drawHair(
  g: CanvasRenderingContext2D,
  o: Outfit,
  hp: P2[],
  H: Blob,
  hx: number,
  hy: number,
  W: number,
  facing: number,
  ow: number,
  thick: number
) {
  const u = W / 100;
  const style = o.hairStyle ?? "parted";

  // Teacher's cute top hair bun behind head outline
  if (style === "bun") {
    g.fillStyle = o.hairColor;
    g.strokeStyle = INK;
    g.lineWidth = ow * 0.85;
    g.beginPath();
    g.arc(hx - facing * 14 * u, hy - H.b * 1.12, 22 * u, 0, TAU);
    g.fill();
    g.stroke();
  }

  // Pigtails behind head
  if (style === "pigtails") {
    for (const s of [-1, 1]) {
      g.fillStyle = o.hairColor;
      g.strokeStyle = INK;
      g.lineWidth = ow * 0.78;
      g.beginPath();
      g.ellipse(hx + s * (H.a * 1.02), hy - H.b * 0.25, 16 * u, 28 * u, s * 0.25, 0, TAU);
      g.fill();
      g.stroke();
      dot(g, hx + s * (H.a * 0.92), hy - H.b * 0.56, 6.5 * u, o.accent);
    }
  }

  g.save();
  pathPoly(g, hp);
  g.clip();
  g.fillStyle = o.hairColor;
  if (style === "flattop") {
    g.fillRect(hx - H.a * 1.1, hy - H.b * 1.15, H.a * 2.2, H.b * 0.42);
    g.strokeStyle = INK;
    g.lineWidth = ow * 0.72;
    g.strokeRect(hx - H.a * 1.1, hy - H.b * 1.15, H.a * 2.2, H.b * 0.42);
  } else {
    g.beginPath();
    g.ellipse(hx - facing * 3 * u, hy - H.b * 0.92, H.a * 1.08, H.b * 0.44, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = ow * 0.72;
    g.stroke();
  }
  g.restore();

  varInkRing(g, hp, ow, thick);

  if (style === "tousled") {
    g.fillStyle = o.hairColor;
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.moveTo(hx - 15 * u, hy - H.b * 0.92);
    g.quadraticCurveTo(hx - 5 * u, hy - H.b * 1.32, hx + 15 * u, hy - H.b * 1.00);
    g.quadraticCurveTo(hx + 2 * u, hy - H.b * 0.90, hx - 15 * u, hy - H.b * 0.92);
    g.fill();
    g.stroke();
  } else if (style === "flattop") {
    // Bully spiky flat-top crest
    g.fillStyle = o.hairColor;
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.moveTo(hx - 36 * u, hy - H.b * 0.78);
    g.lineTo(hx - 32 * u, hy - H.b * 1.16);
    g.lineTo(hx - 12 * u, hy - H.b * 1.04);
    g.lineTo(hx + 2 * u, hy - H.b * 1.22);
    g.lineTo(hx + 16 * u, hy - H.b * 1.05);
    g.lineTo(hx + 34 * u, hy - H.b * 1.14);
    g.lineTo(hx + 36 * u, hy - H.b * 0.78);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (style === "beanie") {
    g.save();
    g.translate(hx, hy - H.b * 0.78);
    g.fillStyle = o.accent;
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.arc(0, 0, 38 * u, Math.PI, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillRect(-40 * u, -6 * u, 80 * u, 11 * u);
    g.strokeRect(-40 * u, -6 * u, 80 * u, 11 * u);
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
  const ow = 2.6 * u;

  const isSeated =
    opts.pose === "sit" ||
    opts.pose === "sitHandsUp" ||
    opts.pose === "sitSlump" ||
    opts.pose === "sitSighShrug" ||
    opts.pose === "lookBack" ||
    opts.pose === "sitLoom" ||
    opts.pose === "sitChair" ||
    opts.pose === "questioning" ||
    opts.pose === "raiseHand" ||
    opts.pose === "driveCar" ||
    opts.pose === "whisperClass" ||
    opts.pose === "pointTwin";

  const walkBob =
    opts.pose === "walk"
      ? 0.05 * HH * (1 - Math.cos(TAU * 2 * opts.phase)) * 0.5
      : opts.pose === "sprint"
      ? 0.08 * HH * (1 - Math.cos(TAU * 2 * opts.phase)) * 0.5
      : 0;

  const leanDeg =
    opts.tiltDeg ??
    (opts.pose === "walk"
      ? 3.5 * opts.facing
      : opts.pose === "sprint"
      ? 12.5 * (opts.facing || 1)
      : opts.pose === "snatchKeys"
      ? 9.0
      : opts.pose === "sitSlump"
      ? 8.0
      : 0);

  const sole = isSeated ? SOLE_Y - 95 : SOLE_Y;
  const legLen = B.legs * HH * (isSeated ? 0.56 : 1.0);
  const torsoBot = sole - legLen + walkBob;
  const chin = torsoBot - B.torso * HH;
  const hc = chin - H.b * 0.92;
  const cx = DESIGN_W * 0.5;
  const sw = Math.sin(TAU * opts.phase);

  const legCol = mixHex(o.pants, INK, 0.55);
  const armCol = mixHex(o.vest, INK, 0.5);

  // Legs (planted thin ink strokes 0.055 W)
  for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
    const walkLift =
      opts.pose === "walk"
        ? Math.max(0, Math.sin(TAU * (opts.phase + ph))) * 48
        : opts.pose === "sprint"
        ? Math.max(0, Math.sin(TAU * (opts.phase + ph))) * 85
        : 0;
    const hx = cx + side * 15 * u;
    const hy = torsoBot - 0.12 * HH;
    const fx = cx + side * (isSeated ? 18 : 22) * u;
    const stepX =
      opts.pose === "walk"
        ? Math.sin(TAU * (opts.phase + ph)) * 32 * (opts.facing || 1)
        : opts.pose === "sprint"
        ? Math.sin(TAU * (opts.phase + ph)) * 72 * (opts.facing || 1)
        : 0;
    const fy = sole - walkLift;
    const kx = (hx + fx + stepX) * 0.5 + (opts.facing || side * 0.35) * 14 * u;
    const ky = (hy + fy) * 0.5 - walkLift * 0.35;

    strokeLine(g, [[hx, hy], [kx, ky], [fx + stepX, fy]], 4.0 * u, legCol);
    const footDir = opts.facing !== 0 ? opts.facing : side;
    strokeLine(g, [[fx + stepX, fy], [fx + stepX + footDir * 15 * u, fy]], 4.6 * u, INK);
  }

  g.save();
  g.translate(cx, torsoBot);
  g.rotate(rad(leanDeg));
  g.translate(-cx, -torsoBot);

  // Bean torso
  const tw = W * B.tw * (opts.facing === 0 ? 1 : 0.88);
  const th = B.torso * HH;
  const T: Blob = {
    a: tw * 0.52,
    b: th * 0.56,
    nTop: 1.85,
    nBot: 2.35,
    egg: 0.12,
    asym: 0.04 * (opts.facing || 1),
    rot: 0,
    noise: 0.006,
    seed: o.seed + 50,
  };
  const ty = torsoBot - T.b * 0.92;
  const tp = blobPts(cx, ty, T);
  const clothLit = o.vest;
  const clothShade = mulHex(clothLit, SH_CLOTH);
  shadedFill(g, tp, cx, ty, T.a, clothLit, clothShade, light, 0.45);

  // Shirt & tie/collar/varsity trim clipped inside torso
  g.save();
  pathPoly(g, tp);
  g.clip();
  // Crisp white collar V + shirt panel
  g.fillStyle = o.shirt;
  g.beginPath();
  g.moveTo(cx - 20 * u, ty - T.b);
  g.lineTo(cx, ty - T.b * 0.12);
  g.lineTo(cx + 20 * u, ty - T.b);
  g.closePath();
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.6 * u;
  g.stroke();

  if (o.role === "hero") {
    // Classic school sweater-vest buttons
    for (let k = 0; k < 3; k++) {
      dot(g, cx + opts.facing * 4 * u, ty - 6 * u + k * 20 * u, 3.6 * u, o.accent);
    }
  } else if (o.role === "teacher") {
    // Pearl necklace dots + cardigan placket
    for (let k = -2; k <= 2; k++) {
      dot(g, cx + k * 7.5 * u, ty - T.b * 0.74 + Math.abs(k) * 2.5 * u, 3.2 * u, "#fff8eb");
    }
    strokeLine(g, [[cx, ty - T.b * 0.2], [cx, ty + T.b]], 3.0 * u, INK);
  } else if (o.varsity) {
    // Varsity jacket cream shoulder stripes + center snap line
    g.fillStyle = "#f4ebd8";
    g.fillRect(cx - T.a, ty - T.b, 14 * u, T.b * 1.4);
    g.fillRect(cx + T.a - 14 * u, ty - T.b, 14 * u, T.b * 1.4);
    strokeLine(g, [[cx, ty - T.b], [cx, ty + T.b]], 3.2 * u, INK);
  } else if (o.skirt) {
    g.fillStyle = o.pants;
    g.fillRect(cx - T.a * 1.1, ty + T.b * 0.35, T.a * 2.2, T.b * 0.8);
  }
  g.restore();

  varInkRing(g, tp, ow * 0.92, thick);

  // Arms & expressive gestures
  const drawArm = (side: -1 | 1, elbow: P2, hand: P2) => {
    const sx = cx + side * T.a * 0.74;
    const sy = ty - T.b * 0.50;
    strokeLine(g, [[sx, sy], elbow, hand], 3.8 * u, armCol);
    dot(g, hand[0], hand[1], 4.6 * u, INK);
  };

  if (opts.pose === "sitHandsUp" || opts.pose === "gaspHands") {
    drawArm(-1, [cx - 52 * u, ty - 34 * u], [cx - 38 * u, hc + 10 * u]);
    drawArm(1, [cx + 52 * u, ty - 34 * u], [cx + 38 * u, hc + 10 * u]);
  } else if (opts.pose === "sitSighShrug") {
    drawArm(-1, [cx - 56 * u, ty - 4 * u], [cx - 64 * u, ty - 28 * u]);
    drawArm(1, [cx + 56 * u, ty - 4 * u], [cx + 64 * u, ty - 28 * u]);
  } else if (opts.pose === "sitSlump") {
    drawArm(-1, [cx - 34 * u, ty + 20 * u], [cx + 6 * u, ty + 24 * u]);
    drawArm(1, [cx + 34 * u, ty + 20 * u], [cx - 6 * u, ty + 24 * u]);
  } else if (opts.pose === "raiseHand") {
    drawArm(-1, [cx - 44 * u, ty + 14 * u], [cx - 38 * u, ty + 48 * u]);
    drawArm(1, [cx + 46 * u, ty - 46 * u], [cx + 40 * u, hc - 72 * u]);
  } else if (opts.pose === "raiseFist") {
    drawArm(-1, [cx - 56 * u, ty + 4 * u], [cx - 54 * u, ty + 38 * u]);
    drawArm(1, [cx + 56 * u, ty - 44 * u], [cx + 42 * u, hc - 56 * u]);
    g.fillStyle = "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 3.0 * u;
    g.beginPath();
    g.arc(cx + 42 * u, hc - 56 * u, 9.5 * u, 0, TAU);
    g.fill();
    g.stroke();
  } else if (opts.pose === "confusedFreeze") {
    drawArm(-1, [cx - 52 * u, ty + 8 * u], [cx - 46 * u, ty + 44 * u]);
    drawArm(1, [cx + 58 * u, ty - 38 * u], [cx + 28 * u, hc - 34 * u]);
    g.fillStyle = "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 3.0 * u;
    g.beginPath();
    g.arc(cx + 28 * u, hc - 34 * u, 8.5 * u, 0, TAU);
    g.fill();
    g.stroke();
  } else if (opts.pose === "lookBack") {
    drawArm(-1, [cx - 48 * u, ty + 14 * u], [cx - 44 * u, ty + 44 * u]);
    drawArm(1, [cx + 54 * u, ty - 18 * u], [cx + 80 * u, ty - 34 * u]);
  } else if (opts.pose === "sipMug") {
    drawArm(-1, [cx - 44 * u, ty + 14 * u], [cx - 34 * u, ty + 46 * u]);
    // Arm reaches forward cleanly to grip the 3D coffee mug lifted to Hero's mouth
    drawArm(1, [cx + 42 * u, ty - 2 * u], [cx + 16 * u, hc + 24 * u]);
  } else if (opts.pose === "leanDesk") {
    drawArm(-1, [cx - 56 * u, ty + 8 * u], [cx - 64 * u, ty + 42 * u]);
    drawArm(1, [cx + 52 * u, ty - 24 * u], [cx + 76 * u, ty - 42 * u]);
  } else if (opts.pose === "snatchKeys") {
    drawArm(-1, [cx - 50 * u, ty + 12 * u], [cx - 44 * u, ty + 42 * u]);
    drawArm(1, [cx + 56 * u, ty - 22 * u], [cx + 84 * u, ty - 28 * u]);
    // Key ring + brass key in hand!
    g.strokeStyle = "#f2c242";
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.arc(cx + 88 * u, ty - 16 * u, 10 * u, 0, TAU);
    g.stroke();
    g.fillStyle = "#d94545";
    g.fillRect(cx + 82 * u, ty - 6 * u, 12 * u, 20 * u);
  } else if (opts.pose === "holdChalk") {
    drawArm(-1, [cx - 46 * u, ty + 12 * u], [cx - 38 * u, ty + 44 * u]);
    drawArm(1, [cx + 54 * u, ty - 28 * u], [cx + 68 * u, ty - 56 * u]);
    g.fillStyle = "#fafaf4";
    g.strokeStyle = INK;
    g.lineWidth = 2.2 * u;
    g.fillRect(cx + 66 * u, ty - 68 * u, 14 * u, 6 * u);
    g.strokeRect(cx + 66 * u, ty - 68 * u, 14 * u, 6 * u);
  } else if (opts.pose === "questioning") {
    drawArm(-1, [cx - 46 * u, ty + 12 * u], [cx - 34 * u, ty + 42 * u]);
    drawArm(1, [cx + 44 * u, ty - 4 * u], [cx + 18 * u, chin + 4 * u]);
  } else if (opts.pose === "whisperClass") {
    drawArm(-1, [cx - 44 * u, ty + 16 * u], [cx - 36 * u, ty + 44 * u]);
    drawArm(1, [cx + 42 * u, ty - 12 * u], [cx + 22 * u, hc + 18 * u]);
  } else if (opts.pose === "pointTwin") {
    drawArm(-1, [cx - 56 * u, ty - 18 * u], [cx - 78 * u, ty - 34 * u]);
    drawArm(1, [cx + 56 * u, ty - 18 * u], [cx + 78 * u, ty - 34 * u]);
  } else if (opts.pose === "driveCar") {
    drawArm(-1, [cx - 44 * u, ty - 6 * u], [cx - 26 * u, ty - 18 * u]);
    drawArm(1, [cx + 44 * u, ty - 6 * u], [cx + 26 * u, ty - 18 * u]);
  } else if (opts.pose === "walk" || opts.pose === "sprint") {
    const amp = opts.pose === "sprint" ? 56 * u : 26 * u;
    drawArm(-1, [cx - 44 * u - sw * amp * 0.4, ty + 8 * u], [cx - 36 * u - sw * amp, ty + 32 * u]);
    drawArm(1, [cx + 44 * u + sw * amp * 0.4, ty + 8 * u], [cx + 36 * u + sw * amp, ty + 32 * u]);
  } else {
    // Relaxed idle / seated on desk
    drawArm(-1, [cx - 45 * u, ty + 10 * u], [cx - 34 * u, ty + 42 * u]);
    drawArm(1, [cx + 45 * u, ty + 10 * u], [cx + 34 * u, ty + 42 * u]);
  }

  // Head
  const headY = opts.pose === "sitSlump" ? hc + 32 * u : hc;
  g.save();
  g.translate(cx, chin);
  g.rotate(rad(opts.headTiltDeg ?? 0));
  g.translate(-cx, -chin);

  const hp = blobPts(cx, headY, H);
  const headLit = o.headCol;
  const headShade = mulHex(headLit, headLit === WHITE_HEAD ? SH_WHITE : SH_SKIN);
  shadedFill(g, hp, cx, headY, H.a, headLit, headShade, light, 0.56);
  drawHair(g, o, hp, H, cx, headY, W, opts.facing, ow, thick);
  drawFace(g, cx, headY, W, o, opts.expr, opts.facing, opts.look ?? 0, opts.blink, opts.speakAmp ?? 0);

  g.restore();
  g.restore();
}

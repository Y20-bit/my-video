export const DESIGN_W = 600;
export const DESIGN_H = 1000;
export const SOLE_Y = 975;

/** Reference dark plum ink core (#241726), never crushed pure black */
export const INK = "#241726";
export const WHITE_HEAD = "#ffffff";

const SH_WHITE: [number, number, number] = [0.93, 0.91, 0.97];
const SH_CLOTH: [number, number, number] = [0.76, 0.78, 0.86];

export type P2 = [number, number];
export type BlinkState = 0 | 1 | 2;

export type HairState = "neat" | "pompadour" | "ruined" | "baldPatch";

export type Expr =
  | "neutral"
  | "fakeSmile"
  | "smug"
  | "deadpan"
  | "focused"
  | "stare"
  | "panic"
  | "jawdrop"
  | "crying"
  | "slump"
  | "laugh"
  | "happy"
  | "angry"
  | "nervous"
  | "evilGrin";

export type Pose =
  | "sit"
  | "sitCape"
  | "stand"
  | "walk"
  | "leanMirror"
  | "handMoney"
  | "takeMoney"
  | "godPose"
  | "ripCape"
  | "grabClippers"
  | "pointChair"
  | "shaveBarber"
  | "cryingSit"
  | "putApron"
  | "tossThrow"
  | "ragdollFly"
  | "sidewalkDizzy"
  | "spinChair"
  | "reachWallet"
  | "leanClose"
  | "backStand"
  | "backShave"
  | "backSit";

export interface Outfit {
  id: string;
  seed: number;
  build: "adult" | "stout";
  role: "hero" | "barber" | "victim";
  headCol: string;
  shirt: string;
  vest: string;
  pants: string;
  accent: string;
  hairColor: string;
  defaultHair: HairState;
  hasMustache?: boolean;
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
  hairState?: HairState;
  hasCape?: boolean;
  hasApron?: boolean;
  shavePct?: number;
}

const TAU = Math.PI * 2;
const rad = (deg: number) => (deg * Math.PI) / 180;

const BUILD = {
  adult: { a: 118, torso: 1.10, legs: 1.40, tw: 0.80 },
  stout: { a: 122, torso: 1.14, legs: 1.36, tw: 0.90 },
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
    rot: rad(4 * (rnd(seed, 7) - 0.5)),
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
  speakAmp: number,
  phase = 0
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
      strokeLine(g, [[x - 5.5 * u, ey - 5.5 * u], [x + 5.5 * u, ey + 5.5 * u]], 3.4 * u);
      strokeLine(g, [[x + 5.5 * u, ey - 5.5 * u], [x - 5.5 * u, ey + 5.5 * u]], 3.4 * u);
      continue;
    }

    if (expr === "crying") {
      // Squeezed wincing eyes with subtle glistening corner tear glints (ZERO big blobs or tubes across face/mustache!)
      strokeLine(
        g,
        [
          [x - 7.5 * u, ey - 4 * u],
          [x + (s < 0 ? 5.5 : -5.5) * u, ey + 1 * u],
          [x - 7.5 * u, ey + 6 * u],
        ],
        3.8 * u
      );
      const glX = x + s * (6.2 + Math.sin(phase * 6) * 0.6) * u;
      const glY = ey + 5.2 * u;
      g.fillStyle = "#b8efff";
      g.strokeStyle = INK;
      g.lineWidth = 1.6 * u;
      g.beginPath();
      g.ellipse(glX, glY, 2.8 * u, 2.2 * u, s * 0.25, 0, TAU);
      g.fill();
      g.stroke();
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

    if (expr === "stare") {
      const rx = 9.4 * u;
      const sx = ex + s * 11.8 * u;
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 3.8 * u;
      g.beginPath();
      g.arc(sx, ey - 0.5 * u, rx, 0, TAU);
      g.fill();
      g.stroke();
      dot(g, sx + facing * 1.4 * u + look * 2.4 * u, ey - 0.5 * u, 3.8 * u, INK);
      continue;
    }

    if (expr === "panic" || expr === "jawdrop" || expr === "nervous") {
      const rShock = (expr === "jawdrop" ? 11.8 : 10.4) * u;
      const sx = ex + s * 11.2 * u;
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 3.8 * u;
      g.beginPath();
      g.arc(sx, ey - 1 * u, rShock, 0, TAU);
      g.fill();
      g.stroke();
      dot(g, sx + facing * 1.8 * u + look * 2.5 * u, ey - 1 * u, 2.8 * u, INK);
      continue;
    }

    const lidded =
      blink === 1 ||
      expr === "deadpan" ||
      expr === "smug" ||
      expr === "focused" ||
      expr === "angry" ||
      expr === "evilGrin";
    if (lidded) {
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x, ey, 6.4 * u, 0, Math.PI);
      g.closePath();
      g.fill();
      strokeLine(g, [[x - 7.8 * u, ey], [x + 7.8 * u, ey]], 3.2 * u);
    } else {
      const rx = expr === "fakeSmile" ? 5.2 * u : 4.6 * u;
      const ry = expr === "fakeSmile" ? 7.2 * u : 6.4 * u;
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(x + look * 1.5 * u, ey, rx, ry, 0, 0, TAU);
      g.fill();
    }
  }

  // Expressive Brows
  const by = ey - 18.5 * u;
  if (expr === "smug" || expr === "evilGrin") {
    taper(g, [ex - 20 * u, by - 3 * u], [ex - 6 * u, by + 5 * u], 4.4 * u, 2.4 * u);
    taper(g, [ex + 20 * u, by - 3 * u], [ex + 6 * u, by + 5 * u], 4.4 * u, 2.4 * u);
  } else if (expr === "angry" || expr === "focused" || expr === "stare") {
    taper(g, [ex - 21 * u, by - 5 * u], [ex - 6 * u, by + 6 * u], 4.8 * u, 2.6 * u);
    taper(g, [ex + 21 * u, by - 5 * u], [ex + 6 * u, by + 6 * u], 4.8 * u, 2.6 * u);
  } else if (expr === "panic" || expr === "jawdrop" || expr === "nervous" || expr === "crying") {
    taper(g, [ex - 21 * u, by + 3 * u], [ex - 8 * u, by - 7 * u], 3.8 * u, 2.2 * u);
    taper(g, [ex + 21 * u, by + 3 * u], [ex + 8 * u, by - 7 * u], 3.8 * u, 2.2 * u);
  } else if (expr === "deadpan") {
    taper(g, [ex - 19 * u, by + 3.5 * u], [ex - 7 * u, by + 3.5 * u], 3.8 * u, 2.6 * u);
    taper(g, [ex + 19 * u, by + 3.5 * u], [ex + 7 * u, by + 3.5 * u], 3.8 * u, 2.6 * u);
  } else if (expr === "fakeSmile") {
    taper(g, [ex - 18 * u, by + 2 * u], [ex - 7 * u, by - 5 * u], 3.4 * u, 2.0 * u);
    taper(g, [ex + 18 * u, by + 2 * u], [ex + 7 * u, by - 5 * u], 3.4 * u, 2.0 * u);
  } else {
    taper(g, [ex - 19 * u, by + 1 * u], [ex - 7 * u, by - 2 * u], 3.8 * u, 2.2 * u);
    taper(g, [ex + 19 * u, by + 1 * u], [ex + 7 * u, by - 2 * u], 3.8 * u, 2.2 * u);
  }

  // Proud handlebar barber mustache
  if (o.hasMustache) {
    g.fillStyle = o.hairColor;
    g.strokeStyle = INK;
    g.lineWidth = 2.6 * u;
    g.beginPath();
    g.moveTo(ex, my - 6 * u);
    g.bezierCurveTo(ex - 10 * u, my - 12 * u, ex - 24 * u, my - 2 * u, ex - 25 * u, my - 9 * u);
    g.bezierCurveTo(ex - 20 * u, my + 2 * u, ex - 8 * u, my - 1 * u, ex, my - 2 * u);
    g.bezierCurveTo(ex + 8 * u, my - 1 * u, ex + 20 * u, my + 2 * u, ex + 25 * u, my - 9 * u);
    g.bezierCurveTo(ex + 24 * u, my - 2 * u, ex + 10 * u, my - 12 * u, ex, my - 6 * u);
    g.fill();
    g.stroke();
  }

  // Live speaking mouth override when talking on ones!
  if (speakAmp > 0.16 && expr !== "jawdrop" && expr !== "slump" && expr !== "fakeSmile") {
    const openH = (4.5 + speakAmp * 11.5) * u;
    const openW = (8.5 + speakAmp * 5.0) * u;
    g.fillStyle = "#5c1b29";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.ellipse(ex, my + 4.5 * u, openW, openH, 0, 0, TAU);
    g.fill();
    g.stroke();
    if (speakAmp > 0.45) {
      g.fillStyle = "#ffffff";
      g.fillRect(ex - openW * 0.65, my + 4.5 * u - openH * 0.55, openW * 1.3, 4.2 * u);
    }
    return;
  }

  // Static expressive mouths
  if (expr === "fakeSmile") {
    // Strained wide white teeth grin + sweat drop!
    g.fillStyle = "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.roundRect(ex - 14 * u, my - 2 * u, 28 * u, 11 * u, 4 * u);
    g.fill();
    g.stroke();
    strokeLine(g, [[ex - 5 * u, my - 2 * u], [ex - 5 * u, my + 9 * u]], 2.0 * u);
    strokeLine(g, [[ex + 5 * u, my - 2 * u], [ex + 5 * u, my + 9 * u]], 2.0 * u);
    strokeLine(g, [[ex - 14 * u, my + 3.5 * u], [ex + 14 * u, my + 3.5 * u]], 1.8 * u);
  } else if (expr === "laugh" || expr === "evilGrin") {
    g.fillStyle = "#6c1f2e";
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * u;
    g.beginPath();
    g.arc(ex, my - 1 * u, 14.5 * u, 0.06, Math.PI - 0.06);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.rect(ex - 11.5 * u, my - 0.5 * u, 23 * u, 5.5 * u);
    g.fill();
    g.stroke();
  } else if (expr === "happy") {
    g.fillStyle = "#7a2534";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.arc(ex, my - 1 * u, 11.5 * u, 0.08, Math.PI - 0.08);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (expr === "jawdrop") {
    g.fillStyle = "#c85266";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.ellipse(ex, my + 8 * u, 11.5 * u, 15.5 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
  } else if (expr === "panic") {
    g.fillStyle = "#c85266";
    g.strokeStyle = INK;
    g.lineWidth = 3.0 * u;
    g.beginPath();
    g.ellipse(ex, my + 4 * u, 8.2 * u, 10.6 * u, 0, 0, TAU);
    g.fill();
    g.stroke();
  } else if (expr === "crying") {
    g.fillStyle = "#c85266";
    g.strokeStyle = INK;
    g.lineWidth = 3.0 * u;
    g.beginPath();
    g.ellipse(ex, my + 6 * u, 11 * u, 7.5 * u, 0, Math.PI, TAU);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (expr === "angry") {
    g.fillStyle = "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.roundRect(ex - 11.5 * u, my, 23 * u, 9.5 * u, 3 * u);
    g.fill();
    g.stroke();
    strokeLine(g, [[ex - 4 * u, my], [ex - 4 * u, my + 9.5 * u]], 2.2 * u);
    strokeLine(g, [[ex + 4 * u, my], [ex + 4 * u, my + 9.5 * u]], 2.2 * u);
  } else if (expr === "nervous" || expr === "slump") {
    strokeLine(
      g,
      [
        [ex - 11 * u, my + 3 * u],
        [ex - 4 * u, my - 1 * u],
        [ex + 4 * u, my + 4 * u],
        [ex + 11 * u, my],
      ],
      3.5 * u
    );
  } else if (expr === "deadpan" || expr === "focused" || expr === "stare") {
    strokeLine(g, [[ex - 9.5 * u, my + 2.5 * u], [ex + 9.5 * u, my + 2.5 * u]], 3.6 * u);
  } else if (expr === "smug") {
    strokeLine(g, [[ex - 7.5 * u, my + 3.5 * u], [ex + 5.5 * u, my + 3.5 * u], [ex + 12 * u, my - 1.5 * u]], 3.6 * u);
  } else {
    strokeLine(g, [[ex - 8 * u, my + 1 * u], [ex, my + 5.2 * u], [ex + 8 * u, my + 1 * u]], 3.6 * u);
  }

  // Sweat drop on panic / fakeSmile / nervous
  if (expr === "panic" || expr === "fakeSmile" || expr === "nervous") {
    g.fillStyle = "#8ce2ff";
    g.strokeStyle = INK;
    g.lineWidth = 2.4 * u;
    const swx = hx + 39 * u;
    const swy = hy - 14 * u;
    g.beginPath();
    g.moveTo(swx, swy - 9 * u);
    g.quadraticCurveTo(swx + 7 * u, swy + 4 * u, swx, swy + 7 * u);
    g.quadraticCurveTo(swx - 7 * u, swy + 4 * u, swx, swy - 9 * u);
    g.fill();
    g.stroke();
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
  thick: number,
  hairState: HairState,
  isBack: boolean,
  shavePct: number
) {
  const u = W / 100;

  if (isBack) {
    // Rear view of head: hair wraps back of head, OR visibly shows shaved bald zigzag disaster!
    g.save();
    pathPoly(g, hp);
    g.clip();
    g.fillStyle = o.hairColor;
    if (hairState === "ruined" || hairState === "baldPatch") {
      // Half of back head shaved bare with ragged zigzag stripe & stubble dots!
      g.beginPath();
      g.moveTo(hx - H.a * 1.1, hy - H.b * 1.1);
      g.lineTo(hx + H.a * 1.1, hy - H.b * 1.1);
      g.lineTo(hx + H.a * 1.1, hy + H.b * 0.25);
      g.lineTo(hx + 16 * u, hy - 8 * u);
      g.lineTo(hx + 2 * u, hy + 18 * u);
      g.lineTo(hx - 14 * u, hy - 22 * u);
      g.lineTo(hx - 34 * u, hy + 12 * u);
      g.lineTo(hx - H.a * 1.1, hy - 10 * u);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = ow * 0.7;
      g.stroke();
      // Shaved stubble dots on bald patch
      for (const [sx, sy] of [[-24, -18], [-12, -26], [-18, -6], [-8, -14], [10, 6], [22, 12], [-28, 2]]) {
        dot(g, hx + sx * u, hy + sy * u, 1.5 * u, "#8c7b88");
      }
    } else {
      g.beginPath();
      g.ellipse(hx, hy - H.b * 0.22, H.a * 1.05, H.b * 0.85, 0, 0, TAU);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = ow * 0.72;
      g.stroke();
    }
    g.restore();
    varInkRing(g, hp, ow, thick);
    if (hairState === "ruined") {
      // Crooked absurd puff sticking off right side
      g.fillStyle = o.hairColor;
      g.strokeStyle = INK;
      g.lineWidth = 3.0 * u;
      g.beginPath();
      g.moveTo(hx + 14 * u, hy - H.b * 0.88);
      g.quadraticCurveTo(hx + 34 * u, hy - H.b * 1.32, hx + 40 * u, hy - H.b * 0.86);
      g.closePath();
      g.fill();
      g.stroke();
    }
    return;
  }

  // Front / 3-4 view hair
  g.save();
  pathPoly(g, hp);
  g.clip();
  g.fillStyle = o.hairColor;

  if (hairState === "ruined" || hairState === "baldPatch") {
    if (o.role === "victim") {
      // Victim's distinct ruined cut: right half shaved to stubble, jagged tuft on LEFT side!
      g.beginPath();
      g.moveTo(hx - 2 * u, hy - H.b * 1.15);
      g.lineTo(hx - H.a * 1.15, hy - H.b * 1.15);
      g.lineTo(hx - H.a * 1.15, hy - H.b * 0.42);
      g.lineTo(hx - 22 * u, hy - H.b * 0.66);
      g.lineTo(hx - 10 * u, hy - H.b * 0.40);
      g.lineTo(hx + 4 * u, hy - H.b * 0.72);
      g.lineTo(hx + 16 * u, hy - H.b * 0.96);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = ow * 0.72;
      g.stroke();
      for (const [sx, sy] of [[26, -34], [18, -38], [10, -32], [28, -26], [16, -24], [6, -26], [22, -31]]) {
        dot(g, hx + sx * u, hy + sy * u, 1.4 * u, "#8f7d8a");
      }
    } else {
      // Hilarious botched haircut: left half shaved down to skin/stubble, ragged zigzag cut, lone crooked tuft on right!
      g.beginPath();
      g.moveTo(hx + 2 * u, hy - H.b * 1.15);
      g.lineTo(hx + H.a * 1.15, hy - H.b * 1.15);
      g.lineTo(hx + H.a * 1.15, hy - H.b * 0.45);
      g.lineTo(hx + 22 * u, hy - H.b * 0.68);
      g.lineTo(hx + 12 * u, hy - H.b * 0.42);
      g.lineTo(hx - 2 * u, hy - H.b * 0.72);
      g.lineTo(hx - 16 * u, hy - H.b * 0.96);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = ow * 0.72;
      g.stroke();
      // Tiny buzz stubble specks across the shaved side
      for (const [sx, sy] of [[-26, -34], [-18, -38], [-10, -32], [-28, -26], [-16, -24], [-6, -26], [-22, -31]]) {
        dot(g, hx + sx * u, hy + sy * u, 1.4 * u, "#8f7d8a");
      }
    }
  } else if (hairState === "pompadour") {
    const shrink = 1 - shavePct * 0.75;
    g.beginPath();
    g.ellipse(hx - facing * 4 * u, hy - H.b * 0.86, H.a * 1.05 * shrink, H.b * 0.46 * shrink, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = ow * 0.72;
    g.stroke();
  } else {
    // Clean parted hair ("neat")
    g.beginPath();
    g.ellipse(hx - facing * 3 * u, hy - H.b * 0.90, H.a * 1.08, H.b * 0.46, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = ow * 0.72;
    g.stroke();
  }
  g.restore();

  varInkRing(g, hp, ow, thick);

  // Crest / silhouette tuft outside head outline
  if (hairState === "pompadour" && shavePct < 0.85) {
    const sc = 1 - shavePct * 0.8;
    g.fillStyle = o.hairColor;
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.moveTo(hx - 28 * u * sc, hy - H.b * 0.82);
    g.bezierCurveTo(hx - 32 * u * sc, hy - H.b * (1.42 * sc + 0.35), hx + 32 * u * sc, hy - H.b * (1.45 * sc + 0.35), hx + 30 * u * sc, hy - H.b * 0.84);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (hairState === "ruined" || hairState === "baldPatch") {
    if (o.role === "victim") {
      // Lone tuft on LEFT side for Victim
      g.fillStyle = o.hairColor;
      g.strokeStyle = INK;
      g.lineWidth = 3.0 * u;
      g.beginPath();
      g.moveTo(hx - 16 * u, hy - H.b * 0.90);
      g.quadraticCurveTo(hx - 34 * u, hy - H.b * 1.30, hx - 40 * u, hy - H.b * 0.86);
      g.quadraticCurveTo(hx - 26 * u, hy - H.b * 0.88, hx - 16 * u, hy - H.b * 0.90);
      g.fill();
      g.stroke();
    } else {
      // Lone crooked tuft sticking sideways on the right side
      g.fillStyle = o.hairColor;
      g.strokeStyle = INK;
      g.lineWidth = 3.0 * u;
      g.beginPath();
      g.moveTo(hx + 16 * u, hy - H.b * 0.90);
      g.quadraticCurveTo(hx + 34 * u, hy - H.b * 1.30, hx + 40 * u, hy - H.b * 0.86);
      g.quadraticCurveTo(hx + 26 * u, hy - H.b * 0.88, hx + 16 * u, hy - H.b * 0.90);
      g.fill();
      g.stroke();
    }
  } else if (hairState === "neat") {
    g.fillStyle = o.hairColor;
    g.strokeStyle = INK;
    g.lineWidth = 3.0 * u;
    g.beginPath();
    if (o.role === "victim") {
      // Wavy swept curls on Victim's neat head
      g.moveTo(hx - 22 * u, hy - H.b * 0.88);
      g.quadraticCurveTo(hx - 8 * u, hy - H.b * 1.24, hx + 2 * u, hy - H.b * 1.02);
      g.quadraticCurveTo(hx + 14 * u, hy - H.b * 1.26, hx + 24 * u, hy - H.b * 0.88);
      g.quadraticCurveTo(hx, hy - H.b * 0.85, hx - 22 * u, hy - H.b * 0.88);
    } else {
      g.moveTo(hx - 14 * u, hy - H.b * 0.92);
      g.quadraticCurveTo(hx - 2 * u, hy - H.b * 1.28, hx + 16 * u, hy - H.b * 0.96);
      g.quadraticCurveTo(hx + 2 * u, hy - H.b * 0.88, hx - 14 * u, hy - H.b * 0.92);
    }
    g.fill();
    g.stroke();
  }
}

export function drawCharacter(g: CanvasRenderingContext2D, o: Outfit, opts: DrawOpts) {
  g.clearRect(0, 0, DESIGN_W, DESIGN_H);

  const B = BUILD[o.build];
  const isBack = opts.pose === "backStand" || opts.pose === "backShave" || opts.pose === "backSit";
  const H = headBlob(o.seed, B.a, isBack ? 0 : opts.facing);
  const W = 2 * H.a;
  const HH = 2 * H.b;
  const u = W / 100;
  const light = opts.lightRad ?? rad(-135);
  const thick = thickAngle(light);
  const ow = 1.66 * u;

  const isSeated =
    opts.pose === "sit" ||
    opts.pose === "sitCape" ||
    opts.pose === "handMoney" ||
    opts.pose === "cryingSit" ||
    opts.pose === "reachWallet" ||
    opts.pose === "backSit";

  const walkBob = opts.pose === "walk" ? 0.05 * HH * (1 - Math.cos(TAU * 2 * opts.phase)) * 0.5 : 0;

  const leanDeg =
    opts.tiltDeg ??
    (opts.pose === "walk"
      ? 3.8 * opts.facing
      : opts.pose === "leanMirror" || opts.pose === "leanClose"
      ? 9.0 * (opts.facing || 1)
      : opts.pose === "tossThrow"
      ? 14.0
      : opts.pose === "ragdollFly"
      ? -32.0
      : opts.pose === "sidewalkDizzy"
      ? -18.0
      : opts.pose === "cryingSit"
      ? 7.0
      : 0);

  const sole = isSeated ? SOLE_Y - 76 : SOLE_Y;
  const legLen = B.legs * HH * (isSeated ? 0.56 : 1.0);
  const torsoBot = sole - legLen + walkBob;
  const chin = torsoBot - B.torso * HH;
  const hc = chin - H.b * 0.92;
  const cx = DESIGN_W * 0.5;
  const sw = Math.sin(TAU * opts.phase);

  const legCol = mixHex(o.pants, INK, 0.55);
  const armCol = mixHex(o.vest, INK, 0.5);

  // Legs
  if (opts.pose === "ragdollFly") {
    for (const s of [-1, 1] as const) {
      const flail = Math.sin(TAU * opts.phase + s * 1.4) * 32 * u;
      strokeLine(g, [[cx + s * 14 * u, torsoBot - 10 * u], [cx + s * 42 * u, torsoBot + 40 * u + flail], [cx + s * 72 * u, torsoBot + 22 * u - flail]], 3.1 * u, legCol);
    }
  } else if (opts.pose === "sidewalkDizzy") {
    strokeLine(g, [[cx - 12 * u, torsoBot - 8 * u], [cx - 48 * u, sole - 12 * u], [cx - 72 * u, sole - 4 * u]], 3.1 * u, legCol);
    strokeLine(g, [[cx + 12 * u, torsoBot - 8 * u], [cx + 42 * u, sole - 18 * u], [cx + 68 * u, sole - 2 * u]], 3.1 * u, legCol);
  } else {
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const walkLift = opts.pose === "walk" ? Math.max(0, Math.sin(TAU * (opts.phase + ph))) * 48 : 0;
      const hx = cx + side * 14 * u;
      const hy = torsoBot - (isSeated ? 0.04 : 0.12) * HH;
      const fx = cx + side * (isSeated ? 16 : 22) * u;
      const stepX = opts.pose === "walk" ? Math.sin(TAU * (opts.phase + ph)) * 34 * (opts.facing || 1) : 0;
      const fy = sole - walkLift;
      const kx = (hx + fx + stepX) * 0.5 + (isSeated ? side * 10 * u : (opts.facing || side * 0.35) * 14 * u);
      const ky = isSeated ? torsoBot + 18 * u : (hy + fy) * 0.5 - walkLift * 0.35;
      strokeLine(g, [[hx, hy], [kx, ky], [fx + stepX, fy]], 3.1 * u, legCol);
      const footDir = opts.facing !== 0 ? opts.facing : side;
      strokeLine(g, [[fx + stepX, fy], [fx + stepX + footDir * 14 * u, fy]], 3.6 * u, INK);
    }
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
    asym: 0.04 * (isBack ? 0 : opts.facing || 1),
    rot: 0,
    noise: 0.006,
    seed: o.seed + 50,
  };
  const ty = torsoBot - T.b * 0.92;
  const tp = blobPts(cx, ty, T);

  const clothLit = opts.hasCape ? "#e6eef6" : o.vest;
  const clothShade = mulHex(clothLit, SH_CLOTH);
  shadedFill(g, tp, cx, ty, T.a, clothLit, clothShade, light, 0.45);

  g.save();
  pathPoly(g, tp);
  g.clip();

  if (opts.hasCape) {
    // Classic crisp blue-and-cream striped barbershop cape draped around seated customer!
    for (let sx = -4; sx <= 4; sx++) {
      g.fillStyle = sx % 2 === 0 ? "#5ea6f2" : "#f7f3e8";
      g.fillRect(cx + sx * 16 * u - 6 * u, ty - T.b * 0.92, 12 * u, T.b * 2.1);
    }
    // Neck collar band
    g.fillStyle = "#ffffff";
    g.fillRect(cx - 26 * u, ty - T.b, 52 * u, 18 * u);
    g.strokeStyle = INK;
    g.lineWidth = 2.6 * u;
    g.strokeRect(cx - 26 * u, ty - T.b, 52 * u, 18 * u);
  } else if (!isBack) {
    // Shirt V + collar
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

    if (o.role === "barber") {
      // Dapper bowtie + vest buttons
      g.fillStyle = o.accent;
      g.beginPath();
      g.moveTo(cx, ty - T.b * 0.72);
      g.lineTo(cx - 12 * u, ty - T.b * 0.82);
      g.lineTo(cx - 12 * u, ty - T.b * 0.62);
      g.closePath();
      g.moveTo(cx, ty - T.b * 0.72);
      g.lineTo(cx + 12 * u, ty - T.b * 0.82);
      g.lineTo(cx + 12 * u, ty - T.b * 0.62);
      g.closePath();
      g.fill();
      g.stroke();
    } else if (o.role === "hero") {
      for (let k = 0; k < 3; k++) {
        dot(g, cx + opts.facing * 4 * u, ty - 6 * u + k * 20 * u, 3.4 * u, o.accent);
      }
    }

    if (opts.hasApron) {
      // Crisp white-and-teal striped barbershop apron over chest/waist!
      g.fillStyle = "#fbf8f0";
      g.fillRect(cx - T.a * 0.78, ty - T.b * 0.56, T.a * 1.56, T.b * 1.6);
      for (let k = -3; k <= 3; k++) {
        g.fillStyle = "#5ab4c4";
        g.fillRect(cx + k * 14 * u - 2.5 * u, ty - T.b * 0.56, 5 * u, T.b * 1.6);
      }
      g.strokeStyle = INK;
      g.lineWidth = 2.6 * u;
      g.strokeRect(cx - T.a * 0.78, ty - T.b * 0.56, T.a * 1.56, T.b * 1.6);
      // Pocket
      g.fillStyle = "#f4efe4";
      g.fillRect(cx - 18 * u, ty + 8 * u, 36 * u, 24 * u);
      g.strokeRect(cx - 18 * u, ty + 8 * u, 36 * u, 24 * u);
    }
  } else if (opts.hasApron) {
    // Back view apron tie straps across back!
    strokeLine(g, [[cx - T.a, ty + 4 * u], [cx + T.a, ty + 4 * u]], 4.0 * u, "#fbf8f0");
    strokeLine(g, [[cx, ty + 4 * u], [cx - 10 * u, ty + 24 * u]], 3.2 * u, "#fbf8f0");
    strokeLine(g, [[cx, ty + 4 * u], [cx + 10 * u, ty + 24 * u]], 3.2 * u, "#fbf8f0");
  }
  g.restore();

  varInkRing(g, tp, ow * 0.92, thick);

  // Arms & expressive gestures (tucked under cape unless reaching out with money/wallet!)
  const drawArm = (side: -1 | 1, elbow: P2, hand: P2) => {
    const sx = cx + side * T.a * 0.74;
    const sy = ty - T.b * 0.50;
    strokeLine(g, [[sx, sy], elbow, hand], 3.0 * u, armCol);
    dot(g, hand[0], hand[1], 3.5 * u, INK);
  };

  const capeCoversArms = opts.hasCape && opts.pose !== "handMoney" && opts.pose !== "reachWallet";
  const reachDir = (opts.facing || 1) as -1 | 1;

  if (capeCoversArms) {
    // Arms stay neatly tucked under the striped barbershop cape
  } else if (opts.pose === "godPose") {
    drawArm(-1, [cx - 60 * u, ty - 38 * u], [cx - 48 * u, hc - 38 * u]);
    drawArm(1, [cx + 60 * u, ty - 38 * u], [cx + 48 * u, hc - 38 * u]);
  } else if (opts.pose === "pointChair") {
    drawArm(reachDir, [cx + reachDir * 56 * u, ty - 10 * u], [cx + reachDir * 86 * u, ty - 28 * u]); // pointing at chair!
    drawArm((-reachDir) as -1 | 1, [cx - reachDir * 52 * u, ty - 26 * u], [cx - reachDir * 68 * u, ty - 52 * u]); // holding clippers!
  } else if (opts.pose === "grabClippers" || opts.pose === "shaveBarber" || opts.pose === "backShave") {
    const sDir = opts.pose === "shaveBarber" ? reachDir : 1;
    drawArm((-sDir) as -1 | 1, [cx - sDir * 44 * u, ty + 12 * u], [cx - sDir * 34 * u, ty + 38 * u]);
    drawArm(sDir as -1 | 1, [cx + sDir * 56 * u, ty - 20 * u], [cx + sDir * 82 * u, ty - 32 * u]);
  } else if (opts.pose === "ripCape" || opts.pose === "putApron") {
    drawArm(-1, [cx - 52 * u, ty - 18 * u], [cx - 24 * u, ty - 28 * u]);
    drawArm(1, [cx + 52 * u, ty - 18 * u], [cx + 24 * u, ty - 28 * u]);
  } else if (opts.pose === "tossThrow") {
    drawArm(-1, [cx + 46 * u, ty - 36 * u], [cx + 84 * u, ty - 56 * u]);
    drawArm(1, [cx + 58 * u, ty - 20 * u], [cx + 96 * u, ty - 38 * u]);
  } else if (opts.pose === "cryingSit") {
    drawArm(-1, [cx - 52 * u, ty - 28 * u], [cx - 22 * u, hc + 14 * u]);
    drawArm(1, [cx + 52 * u, ty - 28 * u], [cx + 22 * u, hc + 14 * u]);
  } else if (opts.pose === "handMoney" || opts.pose === "takeMoney" || opts.pose === "leanMirror" || opts.pose === "leanClose" || opts.pose === "spinChair") {
    if (!opts.hasCape) {
      drawArm((-reachDir) as -1 | 1, [cx - reachDir * 44 * u, ty + 14 * u], [cx - reachDir * 34 * u, ty + 42 * u]);
    }
    drawArm(reachDir, [cx + reachDir * 52 * u, ty - 14 * u], [cx + reachDir * 82 * u, ty - 22 * u]);
  } else if (opts.pose === "reachWallet") {
    drawArm(1, [cx + 56 * u, ty + 14 * u], [cx + 66 * u, ty + 4 * u]);
  } else if (opts.pose === "ragdollFly") {
    drawArm(-1, [cx - 58 * u, ty - 42 * u], [cx - 84 * u, ty - 72 * u]);
    drawArm(1, [cx + 58 * u, ty - 42 * u], [cx + 84 * u, ty - 72 * u]);
  } else if (opts.pose === "walk") {
    drawArm(-1, [cx - 44 * u - sw * 12 * u, ty + 8 * u], [cx - 36 * u - sw * 28 * u, ty + 34 * u]);
    drawArm(1, [cx + 44 * u + sw * 12 * u, ty + 8 * u], [cx + 36 * u + sw * 28 * u, ty + 34 * u]);
  } else {
    drawArm(-1, [cx - 45 * u, ty + 10 * u], [cx - 34 * u, ty + 42 * u]);
    drawArm(1, [cx + 45 * u, ty + 10 * u], [cx + 34 * u, ty + 42 * u]);
  }

  // Head
  const headY = opts.pose === "sit" && opts.expr === "slump" ? hc + 22 * u : hc;
  g.save();
  g.translate(cx, chin);
  g.rotate(rad(opts.headTiltDeg ?? 0));
  g.translate(-cx, -chin);

  const hp = blobPts(cx, headY, H);
  const headLit = o.headCol;
  const headShade = mulHex(headLit, SH_WHITE);
  shadedFill(g, hp, cx, headY, H.a, headLit, headShade, light, 0.56);
  drawHair(
    g,
    o,
    hp,
    H,
    cx,
    headY,
    W,
    isBack ? 0 : opts.facing,
    ow,
    thick,
    opts.hairState ?? o.defaultHair,
    isBack,
    opts.shavePct ?? 0
  );
  if (!isBack) {
    drawFace(g, cx, headY, W, o, opts.expr, opts.facing, opts.look ?? 0, opts.blink, opts.speakAmp ?? 0, opts.phase);
  }

  g.restore();
  g.restore();
}

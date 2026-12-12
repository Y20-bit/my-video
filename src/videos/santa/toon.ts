import { CharacterPose } from "./story";

export const INK = "#241726";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type P2 = [number, number];
type C3 = [number, number, number];

const SH_SKIN: C3 = [0.95, 0.85, 0.82];
const SH_CLOTH: C3 = [0.65, 0.66, 0.76];

const rad = (d: number) => (d * Math.PI) / 180;
const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2];
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

/** Exact Pen drawing class from templates/bridge/toon.ts: thick-thin plum inkRing, shadedFill crescent, gradFill. */
export class Pen {
  g: CanvasRenderingContext2D;
  ol = 10;
  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g;
    const w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    const r = rad(rot);
    const pts: P2[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = rad(a0 + ((a1 - a0) * i) / 40);
      const x = rx * Math.cos(a);
      const y = ry * Math.sin(a);
      pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
    }
    this.poly(pts, fill, ol);
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round";
    g.lineJoin = "round";
    this.path(pts, false);
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = rad(a0 + ((a1 - a0) * i) / 24);
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    this.g.beginPath();
    this.g.arc(cx, cy, r, 0, Math.PI * 2);
    this.g.fillStyle = fill;
    this.g.fill();
  }
  clip(pts: P2[], fn: () => void) {
    const g = this.g;
    g.save();
    this.path(pts, true);
    g.clip();
    fn();
    g.restore();
  }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.04, r1 = 1.26) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const gx = cx + Math.cos(light) * shift * R;
    const gy = cy + Math.sin(light) * shift * R;
    const gr = this.g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base);
    gr.addColorStop(r0 / r1, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    this.g.fillStyle = gr;
    this.g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.24) {
    const dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) {
      cx += x / n; cy += y / n;
      const d = x * dx + y * dy;
      lo = Math.min(lo, d); hi = Math.max(hi, d);
    }
    const dc = cx * dx + cy * dy;
    const gr = this.g.createLinearGradient(cx + dx * (hi - dc), cy + dy * (hi - dc), cx + dx * (lo - dc), cy + dy * (lo - dc));
    gr.addColorStop(0, base);
    gr.addColorStop(flat, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    this.g.fillStyle = gr;
    this.g.fill();
  }
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]);
      inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => {
      r.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
    g.beginPath();
    trace(out);
    trace(inn.reverse());
    g.fillStyle = col;
    g.fill("evenodd");
  }
}

const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([
    [a[0] + nx * wa / 2, a[1] + ny * wa / 2],
    [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2],
    [a[0] - nx * wa / 2, a[1] - ny * wa / 2],
  ], col, 0);
  p.dot(a[0], a[1], wa / 2, col);
  p.dot(b[0], b[1], wb / 2, col);
};

interface Blob { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; seed: number; }
function blobPts(cx: number, cy: number, B: Blob, n = 72): P2[] {
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + 0.008 * (Math.cos(2 * t + B.seed) + 0.6 * Math.cos(3 * t));
    pts.push([cx + B.a * X * r, cy + B.b * Y * r]);
  }
  return pts;
}

const LID = [0.5, 1.0, 1.0, 0.5];
function blinkAt(frame: number, seed: number): number {
  if (frame <= 2 || frame >= 1146) return 0; // Exact loop parity at f=1149 -> f=0!
  const per = 52 + (seed % 19);
  const loc = (frame + seed * 13) % per;
  return loc < LID.length ? LID[loc] : 0;
}

function drawEyePair(
  p: Pen,
  cx: number,
  ey: number,
  u: number,
  expr: CharacterPose["expression"],
  lid: number,
  skin: string,
  browCol = INK,
  weary = false
) {
  const gap = 14 * u;
  for (const side of [-1, 1]) {
    const x = cx + side * gap;
    const isShock = expr === "panic" || expr === "caught" || expr === "freeze";
    if (lid >= 1 && expr !== "smirk" && expr !== "boss") {
      p.stroke([[x - 8 * u, ey], [x + 8 * u, ey]], 3.8 * u);
    } else if (isShock) {
      p.ell(x, ey, 11 * u, 11 * u * (1 - 0.5 * lid), WHITE, 2.8 * u);
      p.dot(x + side * 1.5 * u, ey, 3.6 * u);
      if (lid > 0) {
        p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
        p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.8 * u);
      }
    } else if (expr === "smirk" || expr === "boss") {
      p.arc(x, ey + 2.5 * u, 8 * u, 5.5 * u, 200, 340, 4.0 * u);
    } else if (expr === "cry") {
      p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], 4.0 * u);
    } else {
      // Iconic solid oval cartoon eyes (zero bug-eyes in normal expressions!)
      p.ell(x, ey, 4.2 * u, 6.0 * u * (1 - 0.65 * lid), INK, 0);
      if (weary) {
        p.arc(x, ey + 5.5 * u, 8.5 * u, 3.5 * u, 15, 165, 2.2 * u, "#6e4e5e");
      }
    }

    // Tapered expressive eyebrows (asymmetric sly brow on 'scheme' = raised eyebrow, never angry!)
    const by = ey - (isShock ? 23 : 18) * u;
    if (isShock) {
      p.arc(x, by, 9 * u, 3 * u, 200, 340, 4.4 * u, browCol);
    } else if (expr === "scheme") {
      if (side < 0) {
        p.arc(x, by - 4 * u, 8.5 * u, 3.2 * u, 195, 345, 4.4 * u, browCol);
      } else {
        p.arc(x, by + 1 * u, 8.5 * u, 2.2 * u, 195, 345, 4.2 * u, browCol);
      }
    } else if (expr === "smirk" || expr === "boss") {
      p.arc(x, by - 2 * u, 8.5 * u, 2.8 * u, 200, 340, 4.4 * u, browCol);
    } else if (expr === "cry" || expr === "sweat" || expr === "weary") {
      taper(p, [x - side * 8.5 * u, by - 2.5 * u], [x + side * 8.5 * u, by + 3.5 * u], 5.0 * u, 2.5 * u, browCol);
    } else {
      taper(p, [x - side * 8.5 * u, by], [x + side * 8.5 * u, by - u], 5.0 * u, 2.5 * u, browCol);
    }
  }
}

function drawMouthExpr(
  p: Pen,
  mx: number,
  my: number,
  u: number,
  expr: CharacterPose["expression"],
  voice: number
) {
  const talk = voice * 7 * u;
  if (expr === "panic" || expr === "caught" || expr === "freeze") {
    p.ell(mx, my + 2 * u, 8.5 * u, 9 * u + talk * 0.6, MOUTH, 3.0 * u);
  } else if (expr === "smirk" || expr === "boss") {
    p.ell(mx, my - u, 12.5 * u, 8 * u + talk * 0.4, MOUTH, 0, 0, 180);
    p.clip([[mx - 13 * u, my - u], [mx + 13 * u, my - u], [mx + 13 * u, my + 2.5 * u], [mx - 13 * u, my + 2.5 * u]], () => {
      p.ell(mx, my - u, 12.5 * u, 8 * u + talk * 0.4, WHITE, 0, 0, 180);
    });
    p.ell(mx + 2 * u, my + 4.5 * u, 5 * u, 2.5 * u, TONGUE, 0);
    p.ell(mx, my - u, 12.5 * u, 8 * u + talk * 0.4, null, 3.0 * u, 0, 180);
  } else if (expr === "cry") {
    p.ell(mx, my + 2 * u, 11 * u, 8 * u + talk * 0.5, MOUTH, 3.0 * u, 180, 360);
  } else if (expr === "sweat" || expr === "weary") {
    const s: P2[] = [];
    for (let i = 0; i <= 12; i++) s.push([mx - 9 * u + i * 1.5 * u, my + 1.8 * u * Math.sin(i * 1.3)]);
    p.stroke(s, 3.0 * u);
  } else {
    p.arc(mx, my - 2 * u, 8 * u, 4 * u + talk * 0.3, 15, 165, 3.6 * u);
  }
}

/** Draw Frosted Tapered Glass of Milk & Scalloped Cookie on Santa's hands! */
function drawMilkAndCookie(p: Pen, gx: number, gy: number, cx: number, cy: number, u: number) {
  // Curved frosted drinking glass left
  const gl = [
    [gx - 12 * u, gy - 26 * u],
    [gx + 12 * u, gy - 26 * u],
    [gx + 9.5 * u, gy + 12 * u],
    [gx - 9.5 * u, gy + 12 * u],
  ] as P2[];
  p.poly(gl, "#d7eefc", 3.2 * u);
  const mk = [
    [gx - 10.5 * u, gy - 15 * u],
    [gx + 10.5 * u, gy - 15 * u],
    [gx + 8.8 * u, gy + 10.5 * u],
    [gx - 8.8 * u, gy + 10.5 * u],
  ] as P2[];
  p.poly(mk, "#faf6ee", 2.0 * u);
  p.stroke([[gx - 6 * u, gy - 20 * u], [gx - 4.5 * u, gy + 6 * u]], 2.2 * u, WHITE);

  // Scalloped chocolate-chip cookie right
  p.ell(cx, cy, 12.5 * u, 11.5 * u, "#cf8b45", 3.2 * u);
  for (const [bx, by] of [[-4, -3], [4, 2], [-2, 5], [3, -5]]) {
    p.dot(cx + bx * u, cy + by * u, 2.3 * u, "#3c1e12");
  }
}

/** 600 x 1000 Pen design space scaled dynamically onto high-DPI pooled canvas! */
export function drawHumanPen(
  p: Pen,
  kind: "santa" | "kid",
  pose: CharacterPose,
  frame: number,
  voice: number
): void {
  if (!pose.visible) return;
  const isSanta = kind === "santa" || Boolean(pose.isSantaSuit);
  const skin = "#ffe2c4";
  const a = isSanta ? 116 : 108;
  const H: Blob = { a, b: a * 0.94, nTop: 1.78, nBot: 2.32, egg: -0.12, asym: 0.05, seed: isSanta ? 7 : 3 };
  const W = 2 * H.a;
  const HH = 2 * H.b;
  const u = W / 100;
  const sole = 975;
  const light = rad(-125);
  const thick = Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
  const ow = 4.6 * u;
  const squash = pose.squashY || 1;
  const torsoK = (isSanta ? 1.16 : 0.86) * squash;
  const legsK = pose.pose === "kneel" ? 0.48 : pose.pose === "sit" ? 0.65 : isSanta ? 1.25 : 0.98;
  const torsoBot = sole - legsK * HH;
  const chin = torsoBot - torsoK * HH;
  const hc = chin - H.b;
  const hipY = torsoBot - 0.10 * HH;

  const jacket = isSanta ? "#cf2333" : pose.winterGear ? "#2f6fa4" : "#3f6eb8";
  const pants = isSanta ? "#9e1925" : "#2e487a";
  const armCol = isSanta ? "#ad1b28" : "#2f5798";
  const ph = (frame * 0.045) % 1;
  const stride = pose.pose === "run" ? 36 * u * Math.sin(ph * Math.PI * 2) : pose.pose === "sneak" || pose.pose === "walk" ? 22 * u * Math.sin(ph * Math.PI * 2) : 0;

  // 1. Legs with curved IK knee bend & crisp grounded soles at y = 975
  if (pose.pose === "kneel") {
    for (const side of [-1, 1]) {
      p.stroke(curve([300 + side * 14 * u, hipY], [300 + side * 34 * u, hipY + 0.28 * HH], [300 + side * 24 * u, sole - 6 * u]), 5.8 * u, pants);
      p.stroke([[300 + side * 24 * u, sole - 6 * u], [300 + side * 38 * u, sole - 4 * u]], 7.5 * u, INK);
    }
  } else if (pose.pose === "sit") {
    for (const side of [-1, 1]) {
      // Clear forward-bent knees & dangling dark boots below red coat trim!
      const hx = 300 + side * 15 * u;
      const kx = 300 + side * 22 * u;
      const ky = hipY + 0.24 * HH;
      const fx = 300 + side * 24 * u;
      const fy = hipY + 0.66 * HH;
      p.stroke(curve([hx, hipY], [kx, ky], [fx, fy]), 6.2 * u, pants);
      p.stroke([[fx - side * 2 * u, fy], [fx + side * 12 * u, fy + 2 * u]], 8.0 * u, INK);
    }
  } else {
    for (const [side, sMul] of [[-1, 1], [1, -1]] as const) {
      const hx = 300 + side * 14 * u;
      const fx = 300 + side * 18 * u + stride * sMul;
      const up = pose.pose === "run" ? Math.max(0, Math.sin(ph * Math.PI * 2 + (side > 0 ? Math.PI : 0))) * 16 * u : 0;
      const fy = sole - 4 * u - up;
      p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 3 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, pants);
      p.stroke([[fx - side * 2 * u, fy], [fx + side * 12 * u, fy]], 7.4 * u, INK);
    }
  }

  // 2. Torso Bean + Coat Trim
  const T: Blob = {
    a: isSanta ? 0.44 * W : 0.34 * W,
    b: 0.5 * (torsoBot - (chin - 0.22 * HH)),
    nTop: 2.2,
    nBot: 2.6,
    egg: isSanta ? 0.18 : 0.10,
    asym: 0.04,
    seed: 9,
  };
  const tcx = 300, tcy = torsoBot - T.b;
  const tp = blobPts(tcx, tcy, T);
  const S = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.14 * HH];

  // Back arm behind body
  if (pose.pose === "hold3") {
    const sh = S(-1);
    const hd: P2 = [sh[0] - 22 * u, sh[1] - 32 * u];
    p.stroke(curve(sh, [sh[0] - 18 * u, sh[1] - 8 * u], hd), 5.2 * u, armCol);
    p.dot(hd[0], hd[1], 5.5 * u);
    // 3 clearly splayed cartoon fingers!
    for (const aOff of [-22, 0, 22]) {
      const ang = rad(-90 + aOff);
      p.stroke([hd, [hd[0] + Math.cos(ang) * 14 * u, hd[1] + Math.sin(ang) * 14 * u]], 2.6 * u, skin);
      p.stroke([hd, [hd[0] + Math.cos(ang) * 14 * u, hd[1] + Math.sin(ang) * 14 * u]], 1.4 * u, INK);
    }
  } else {
    const shL = S(-1);
    const hdL: P2 =
      pose.prop === "milkCookie"
        ? [shL[0] - 20 * u, shL[1] + 6 * u]
        : [shL[0] - 10 * u, torsoBot - 0.06 * HH - stride * 0.35];
    p.stroke(curve(shL, [shL[0] - 12 * u, shL[1] + 22 * u], hdL), 5.2 * u, armCol);
    p.dot(hdL[0], hdL[1], 5.5 * u);
  }

  p.gradFill(tp, jacket, mul(jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (isSanta) {
      // Fur trim strip + bottom cuff + leather belt + gleaming gold buckle
      p.poly([[tcx - 8 * u, chin], [tcx + 8 * u, chin], [tcx + 8 * u, torsoBot], [tcx - 8 * u, torsoBot]], "#faf4eb", 2.2 * u);
      p.poly([[tcx - T.a * 1.1, torsoBot - 10 * u], [tcx + T.a * 1.1, torsoBot - 10 * u], [tcx + T.a * 1.1, torsoBot + 10 * u], [tcx - T.a * 1.1, torsoBot + 10 * u]], "#faf4eb", 2.4 * u);
      p.poly([[tcx - T.a * 1.1, hipY - 22 * u], [tcx + T.a * 1.1, hipY - 22 * u], [tcx + T.a * 1.1, hipY - 8 * u], [tcx - T.a * 1.1, hipY - 8 * u]], "#241921", 0);
      p.poly([[tcx - 13 * u, hipY - 25 * u], [tcx + 13 * u, hipY - 25 * u], [tcx + 13 * u, hipY - 5 * u], [tcx - 13 * u, hipY - 5 * u]], "#f5c74d", 2.4 * u);
    } else if (!pose.winterGear) {
      for (const [sx, sy] of [[-12, 18], [14, 28], [-8, 44], [12, 52]]) {
        p.dot(tcx + sx * u, chin + sy * u, 3.2 * u, "#fae27c");
      }
    } else {
      p.poly([[tcx - 24 * u, chin - 4 * u], [tcx + 24 * u, chin - 4 * u], [tcx + 24 * u, chin + 12 * u], [tcx - 24 * u, chin + 12 * u]], "#d92736", 2.4 * u);
    }
  });
  p.inkRing(tp, ow, thick);

  // Front arm + Props
  const shR = S(1);
  if (pose.prop === "milkCookie") {
    const hdR: P2 = [shR[0] + 19 * u, shR[1] + 4 * u];
    p.stroke(curve(shR, [shR[0] + 16 * u, shR[1] + 22 * u], hdR), 5.2 * u, armCol);
    drawMilkAndCookie(p, S(-1)[0] - 20 * u, S(-1)[1] - 4 * u, hdR[0] + 6 * u, hdR[1] - 6 * u, u);
    p.dot(hdR[0], hdR[1], 5.5 * u);
  } else if (pose.pose === "reach") {
    const hdR: P2 = [shR[0] + 24 * u, shR[1] - 32 * u];
    p.stroke(curve(shR, [shR[0] + 18 * u, shR[1] - 10 * u], hdR), 5.2 * u, armCol);
    p.dot(hdR[0], hdR[1], 5.5 * u);
  } else if (pose.prop === "scepter") {
    const hdR: P2 = [shR[0] + 18 * u, shR[1] - 12 * u];
    p.stroke(curve(shR, [shR[0] + 14 * u, shR[1] + 14 * u], hdR), 5.2 * u, armCol);
    const sTop = hc - 44 * u;
    const sBot = sole - 12 * u;
    p.stroke([[hdR[0], sBot], [hdR[0], sTop]], 7.5 * u, "#f6f0e6");
    for (let sy = sTop + 14 * u; sy < sBot - 12 * u; sy += 26 * u) {
      p.stroke([[hdR[0] - 2.5 * u, sy], [hdR[0] + 2.5 * u, sy + 9 * u]], 4.5 * u, "#d42634");
    }
    p.arc(hdR[0] + 10 * u, sTop, 10 * u, 10 * u, 180, 360, 7.5 * u, "#d42634");
    p.dot(hdR[0], hdR[1], 5.5 * u);
  } else {
    const hdR: P2 = pose.pose === "kneel" ? [tcx + 12 * u, chin + 20 * u] : [shR[0] + 10 * u, torsoBot - 0.06 * HH + stride * 0.35];
    p.stroke(curve(shR, [shR[0] + 12 * u, shR[1] + 22 * u], hdR), 5.2 * u, armCol);
    p.dot(hdR[0], hdR[1], 5.5 * u);
  }

  // 3. Asymmetric Bean Head + Soft Crescent Shade + thick-thin Plum inkRing
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);

  if (isSanta) {
    // Plush sculpted beard blob covering lower face cleanly
    const B: Blob = { a: H.a * 0.96, b: H.b * 0.72, nTop: 2.4, nBot: 1.5, egg: -0.22, asym: 0, seed: 11 };
    const bp = blobPts(300, hc + 24 * u, B);
    p.shadedFill(bp, "#faf6ef", "#dcd5ca", light, B.a);
    p.inkRing(bp, ow * 0.85, thick);
  }

  if (!isSanta) {
    // Swept chestnut bangs curving cleanly on top of crown (peeking neatly below winter beanie!)
    const cutY = pose.winterGear ? hc - 14 * u : hc - 8 * u;
    const arc = hp.filter(([, y]) => y < cutY);
    if (arc.length > 4) {
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) {
        arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
      }
      p.shadedFill(arc, "#5b3522", "#3a2013", light, H.a, 0.35);
      p.poly(arc, null, ow * 0.9);
    }
  }

  const lid = blinkAt(frame, isSanta ? 7 : 3);
  drawEyePair(p, 300, hc - 7 * u, u, pose.expression, lid, skin, isSanta ? "#241726" : INK, false);

  if (isSanta) {
    // Plush sculpted twin white mustache wings + cute rosy nose above mouth!
    p.ell(300 - 14 * u, hc + 10 * u, 15 * u, 7.5 * u, "#faf6ef", 2.8 * u, 0, 360, -12);
    p.ell(300 + 14 * u, hc + 10 * u, 15 * u, 7.5 * u, "#faf6ef", 2.8 * u, 0, 360, 12);
    p.ell(300, hc + 2 * u, 6.8 * u, 5.2 * u, "#eb7c7c", 2.4 * u);
    drawMouthExpr(p, 300, hc + 23 * u, u, pose.expression, voice);
  } else {
    drawMouthExpr(p, 300, hc + 21 * u, u, pose.expression, voice);
  }

  // Animated Comic Sweat / Tear droplets
  if (pose.tears > 0.05) {
    for (const side of [-1, 1]) {
      for (let t = 0; t < 2; t++) {
        const ph2 = (frame * 0.13 + t * 0.5) % 1;
        p.ell(300 + side * (16 + ph2 * 22) * u, hc - 4 * u + ph2 * 26 * u - Math.sin(ph2 * Math.PI) * 14 * u, 3.6 * u, 5 * u, "#8cd9ff", 2.2 * u);
      }
    }
  }
  if (pose.sweat > 0.05) {
    for (let s = 0; s < 3; s++) {
      const ph2 = (frame * 0.11 + s * 0.34) % 1;
      p.ell(300 + (s - 1) * 28 * u + (s - 1) * ph2 * 14 * u, hc - 24 * u - Math.sin(ph2 * Math.PI) * 18 * u + ph2 * 28 * u, 3.5 * u, 4.8 * u, "#9be0ff", 2.0 * u);
    }
  }

  // Hat: Velvet Santa Hat OR Kid Winter Pom-Pom Beanie (sits cleanly ABOVE eyebrows!)
  if (isSanta) {
    const hatPts: P2[] = [
      [300 - 44 * u, hc - 25 * u],
      [300 + 6 * u, hc - 78 * u],
      [300 + 50 * u, hc - 38 * u],
      [300 + 44 * u, hc - 25 * u],
    ];
    p.shadedFill(hatPts, "#cf2333", "#8e1622", light, 44 * u);
    p.poly(hatPts, null, ow * 0.9);
    p.ell(300, hc - 25 * u, 47 * u, 7.5 * u, "#faf6ef", ow * 0.85);
    p.ell(300 + 50 * u, hc - 37 * u, 11 * u, 11 * u, "#faf6ef", ow * 0.8);
  } else if (pose.winterGear) {
    const beanie = hp.filter(([, y]) => y < hc - 26 * u);
    if (beanie.length > 3) {
      p.shadedFill(beanie, "#cf2333", "#8e1622", light, H.a);
      p.poly(beanie, null, ow * 0.9);
      p.poly([[300 - 41 * u, hc - 31 * u], [300 + 41 * u, hc - 31 * u], [300 + 42 * u, hc - 22 * u], [300 - 42 * u, hc - 22 * u]], "#faf6ef", ow * 0.7);
      p.ell(300, hc - 66 * u, 9 * u, 9 * u, "#faf6ef", ow * 0.75);
    }
  }
}

export function drawRudolphPen(p: Pen, pose: CharacterPose, frame: number, facingLeft = true): void {
  if (!pose.visible) return;
  p.g.save();
  if (facingLeft) {
    p.g.translate(720, 0);
    p.g.scale(-1, 1);
  }
  const fur = "#9c5e38";
  const belly = "#dfc09a";
  const u = 2.15;
  const footY = 670;
  const gallop = pose.pose === "run" ? Math.sin(frame * 0.58) * 38 : 0;
  const light = rad(-125);
  const thick = Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));

  for (const [hx, dx] of [[250, -gallop], [295, gallop], [395, -gallop], [440, gallop]]) {
    p.stroke([[hx, footY - 115], [hx + dx, footY - 18]], 20, "#754325");
    p.dot(hx + dx, footY - 16, 15, INK);
  }

  const body = blobPts(345, footY - 165, { a: 122, b: 68, nTop: 2.1, nBot: 2.1, egg: 0.06, asym: 0.05, seed: 5 });
  p.gradFill(body, fur, mul(fur, SH_CLOTH), light);
  p.inkRing(body, 11, thick);

  const chest = blobPts(425, footY - 175, { a: 44, b: 50, nTop: 2.0, nBot: 2.0, egg: 0, asym: 0, seed: 6 });
  p.shadedFill(chest, belly, mul(belly, SH_SKIN), light, 44);
  p.inkRing(chest, 9, thick);

  const headBob = pose.expression === "weary" ? 24 : -14;
  const hx = 445, hy = footY - 265 + headBob;
  p.stroke([[405, footY - 188], [hx - 14, hy + 28]], 46, fur);

  // Red sleigh collar & 3 shiny golden bells
  p.poly([[390, footY - 224 + headBob * 0.4], [462, footY - 224 + headBob * 0.4], [462, footY - 196 + headBob * 0.4], [390, footY - 196 + headBob * 0.4]], "#cf2333", 7);
  for (const bx of [404, 426, 448]) {
    p.ell(bx, footY - 190 + headBob * 0.4, 11, 11, "#ffd24d", 5.5);
  }

  const antLift = pose.expression === "smirk" ? -14 : 8;
  for (const ax of [-20, 16]) {
    p.stroke([[hx + ax, hy - 44], [hx + ax - 18, hy - 125 + antLift]], 19, INK);
    p.stroke([[hx + ax, hy - 44], [hx + ax - 18, hy - 125 + antLift]], 11, "#e2c391");
    p.stroke([[hx + ax - 8, hy - 86 + antLift], [hx + ax + 24, hy - 108 + antLift]], 17, INK);
    p.stroke([[hx + ax - 8, hy - 86 + antLift], [hx + ax + 24, hy - 108 + antLift]], 9, "#e2c391");
  }

  const hp = blobPts(hx, hy, { a: 76, b: 68, nTop: 1.8, nBot: 2.2, egg: -0.1, asym: 0.08, seed: 8 });
  p.shadedFill(hp, fur, mul(fur, SH_SKIN), light, 76);
  p.inkRing(hp, 11, thick);

  const lid = blinkAt(frame, 11);
  drawEyePair(p, hx + 6, hy - 14, u, pose.expression === "smirk" ? "smirk" : "weary", lid, fur, INK, pose.expression === "weary");
  drawMouthExpr(p, hx + 16, hy + 28, u, pose.expression === "smirk" ? "smirk" : "sweat", 0.15);

  const glow = pose.noseGlow ?? 0.3;
  // Soft radiant glowing halo directly around Rudolph's painted snout (zero misaligned 3D ball!)
  if (glow > 0.35) {
    p.dot(hx + 62, hy + 8, 36 + glow * 14, `rgba(255, 52, 74, ${(0.18 + glow * 0.25).toFixed(2)})`);
  }
  p.ell(hx + 62, hy + 8, 22 + glow * 4, 22 + glow * 4, glow > 0.6 ? "#ff2942" : "#db414e", 7);
  if (glow > 0.5) {
    p.ell(hx + 55, hy + 1, 7, 5, "#ffb8c0", 0);
  }
  p.g.restore();
}

// 2D bean-head cartoon characters & effects drawn on Canvas2D (600 x 1000 design space, soles at y = 975).
// Upgraded benchmark detail: mitten+thumb hands, expressive sleepy eyes/bangs, hair ornaments, textured robe/pajamas,
// grained maple bat, rich smartphone UI graphics, ceiling-pressed frog-cling pose, ZERO text/digits anywhere.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.94, 0.84, 0.82];
const SH_CLOTH: C3 = [0.64, 0.66, 0.74];
const SH_HAIR: C3 = [0.62, 0.62, 0.70];

export type Build = "adult" | "stout" | "kid";
export type Role = "hero" | "mom" | "dad";
export type Expr =
  | "neutral" | "stern" | "grin" | "laugh" | "nervous" | "shock"
  | "dazed" | "pained" | "smile" | "smile_closed" | "sleep" | "scream" | "whisper" | "smug";

export type Outfit = {
  role: Role;
  jacket: string;
  pants: string;
  boots: string;
  skin: string;
  hair?: string;
  bun?: boolean;
  bald?: boolean;
  moustache?: string;
  collar?: string;
  sash?: string;
  stripe?: string;
  build: Build;
};

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const OUTFITS: Record<Role, Outfit> = {
  hero: {
    role: "hero",
    jacket: "#3d9fb5",
    stripe: "#266f82",
    collar: "#f4f1e6",
    pants: "#2b395c",
    boots: "#f0eee6",
    skin: SKIN,
    hair: "#593825",
    build: "kid",
  },
  mom: {
    role: "mom",
    jacket: "#8659b2",
    sash: "#d4b5f2",
    collar: "#b890e0",
    pants: "#43315c",
    boots: "#f294b4",
    skin: "#f7d4b6",
    hair: "#422720",
    bun: true,
    build: "adult",
  },
  dad: {
    role: "dad",
    jacket: "#f4efe4",
    stripe: "#ddd4c5",
    collar: "#d9cfc2",
    pants: "#3a5482",
    boots: "#5c3b28",
    skin: "#f5c498",
    hair: "#624b3d",
    bald: true,
    moustache: "#4d3121",
    build: "stout",
  },
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0;
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.8; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.06 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.25 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.25 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.05 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(6 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth";

const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [4, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  sleep: { eye: ["dash", "dash"], brow: [1, 1], mouth: "dash" },
  scream: { eye: ["shock", "shock"], brow: [-8, -6], mouth: "laugh" },
  whisper: { eye: ["lid", "lid"], brow: [2, -3], mouth: "o" },
  smug: { eye: ["lid", "lid"], brow: [-2, 1], mouth: "smirk" },
};

const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, lookY: number, skin: string) => {
  const lx = x + look * 3.5 * u, ly = ey + lookY * 3.2 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ly, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ly, 3.2 * u, 4.6 * u, INK, 0); break;
    case "lid": p.ell(lx, ly - u, 7.2 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ly, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11.4 * u, WHITE, 2.6 * u);
      p.dot(lx - side * 1.1 * u, ly + 0.5 * u, 3.4 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1, openScale = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u * openScale, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u * openScale, u, true); break;
    case "o": p.ell(mx + 3 * u, my, 3.5 * u * openScale, 4 * u * openScale, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u * openScale, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
  }
};

const faceFront = (
  p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lookY: number,
  lid: number, skin: string, moustache?: string, stout = false, sweat = false, role?: Role
) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, lookY, skin);
    // Sleep-deprived subtle 2 AM bag curve under Hero/Mom eyes
    if (role === "hero" || role === "mom") {
      p.arc(x, ey + 9.5 * u, 5.5 * u, 2.2 * u, 15, 165, 1.4 * u, mix(skin, INK, 0.25));
    }
    const [dI, dO] = F.brow, by = ey - 20 * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], stout ? 6 * u : 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * 19 * u, cy + 10.5 * u], 5.5 * u, 1.6 * u, moustache);
  if (expr === "nervous" || sweat) {
    p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3.6 * u, 5.8 * u, "#9fd4ff", 2 * u);
  }
};

const faceSide = (
  p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, skin: string, moustache?: string, stout = false, sweat = false
) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, 0, skin);
  const by = ey - 20 * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], stout ? 6 * u : 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + 11.5 * u], 5.5 * u, 1.6 * u, moustache);
  if (expr === "nervous" || sweat) p.ell(hx - 28 * u, hy - 22 * u, 3.6 * u, 5.8 * u, "#9fd4ff", 2 * u);
};

// ---------------- hair / bald shine / jewelry ----------------
const drawHeadTop = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b;
  if (o.bald) {
    // Glossy bare pate highlight + graying side-temple hair tufts on Dad
    p.arc(cx - 12 * u, crown + 16 * u, 21 * u, 7.5 * u, 195, 295, 4.8 * u, "#fff8ec");
    if (o.hair) {
      if (side) {
        p.ell(cx - 34 * u, hc - 4 * u, 11 * u, 15 * u, o.hair, 2.4 * u);
      } else {
        for (const s of [-1, 1]) {
          p.ell(cx + s * 46 * u, hc - 4 * u, 7.5 * u, 13 * u, o.hair, 2.4 * u);
        }
      }
    }
    return;
  }
  if (!o.hair) return;
  if (o.bun) {
    const bx = side ? cx - 26 * u : cx - 8 * u * (facing || 1);
    const by = crown - 12 * u;
    const bp = blobPts(bx, by, { a: 23 * u, b: 20 * u, nTop: 2.0, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.015, seed: H.seed + 19 }, 36);
    p.shadedFill(bp, o.hair, mul(o.hair, SH_HAIR), light, 22 * u, 0.35);
    p.inkRing(bp, ow * 0.78, thick);
    // Gold hairclip pearl pin + pearl earrings
    p.dot(bx + 12 * u, by - 4 * u, 3.6 * u, "#ffe084");
    if (!side) {
      for (const s of [-1, 1]) p.ell(cx + s * 45 * u, hc + 12 * u, 3.4 * u, 3.4 * u, "#fff0c2", 1.5 * u);
    }
  }
  const cut = crown + 0.40 * HH;
  const keep = (x: number, y: number) => y < cut || (side && x < cx - 6 * u && y < hc + 0.38 * H.b);
  const n = hp.length;
  const startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
  const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
    .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
  if (arc.length < 3) return;
  const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
  for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 5.5 * u : 0)]);
  p.shadedFill(arc, o.hair, mul(o.hair, SH_HAIR), light, H.a, 0.35);
  p.poly(arc, null, ow * 0.85);
  if (o.role === "hero") {
    p.poly([[cx - 6 * u, crown + 2 * u], [cx + 12 * u, crown - 19 * u], [cx + 11 * u, crown + 3 * u]], o.hair, ow * 0.65);
  }
};

// ---------------- builds & poses ----------------
const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.78 },
  stout: { a: 120, torso: 1.14, legs: 1.32, tw: 0.94 },
  kid: { a: 114, torso: 0.96, legs: 1.16, tw: 0.78 },
};

export type CharacterPose =
  | "stand" | "walk" | "sprint"
  | "bedScroll" | "shovePhone" | "fakeSleep" | "sitUpPoint"
  | "ceilingCling" | "carryBat" | "boxPeek" | "carryBox";

export type FrontOpts = {
  pose?: CharacterPose;
  phase?: number;
  expr?: Expr;
  look?: number;
  lookY?: number;
  blink?: boolean | number;
  tilt?: number;
  headTilt?: number;
  armPose?: number;
  light?: number;
  facing?: -1 | 0 | 1;
  seed?: number;
  sweat?: boolean;
  phoneGlow?: boolean;
  splatHead?: boolean;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3.2, INK);
  p.stroke([a, b], w, col);
};

const drawHand = (p: Pen, hx: number, hy: number, u: number, skin: string, thumbSide = 1) => {
  p.ell(hx + thumbSide * 3.8 * u, hy - 2.6 * u, 2.5 * u, 2.2 * u, skin, 1.8 * u);
  p.ell(hx, hy, 5.2 * u, 4.6 * u, skin, 2.2 * u);
};

const drawPhoneProp = (p: Pen, hx: number, hy: number, u: number, glow: boolean, angle = 0) => {
  const pts = rotPts(rrect(hx - 15 * u, hy - 24 * u, hx + 15 * u, hy + 24 * u, 4.5 * u), angle, hx, hy);
  p.poly(pts, "#181c28", 2.6 * u);
  const scr = rotPts(rrect(hx - 11.5 * u, hy - 19 * u, hx + 11.5 * u, hy + 19 * u, 2.2 * u), angle, hx, hy);
  p.poly(scr, glow ? "#7ff6ff" : "#3a5070", 0);
  if (glow) {
    // Rich vibrant UI cards without any text/numbers!
    const topCard = rotPts(rrect(hx - 8.5 * u, hy - 14 * u, hx + 8.5 * u, hy - 2 * u, 1.5 * u), angle, hx, hy);
    p.poly(topCard, "#ff6b94", 0);
    const botCard = rotPts(rrect(hx - 8.5 * u, hy + 2 * u, hx + 8.5 * u, hy + 14 * u, 1.5 * u), angle, hx, hy);
    p.poly(botCard, "#5ce09e", 0);
    p.dot(hx, hy - 8 * u, 3.2 * u, "#ffffff");
  }
};

const drawBatProp = (p: Pen, hx: number, hy: number, u: number, angle: number) => {
  const R = (pts: P2[]) => rotPts(pts, angle, hx, hy);
  // Knob + dark grip tape
  p.band(R([[hx, hy + 18 * u], [hx, hy + 12 * u]]), "#3c281b", 7 * u, 1.4 * u, "round");
  p.band(R([[hx, hy + 14 * u], [hx, hy - 36 * u]]), "#313646", 5.2 * u, 1.5 * u, "round");
  // Tapered golden maple barrel + highlight grain stripe
  p.band(R([[hx, hy - 36 * u], [hx, hy - 116 * u]]), "#d49452", 11.5 * u, 1.8 * u, "round");
  p.stroke(R([[hx - 2.2 * u, hy - 44 * u], [hx - 3.2 * u, hy - 108 * u]]), 2.2 * u, "#f3cb91");
};

const drawBoxProp = (p: Pen, cx: number, cy: number, u: number) => {
  p.poly(rrect(cx - 56 * u, cy - 38 * u, cx + 56 * u, cy + 44 * u, 6 * u), "#d4a064", 3 * u);
  p.poly(rrect(cx - 56 * u, cy - 38 * u, cx + 56 * u, cy - 22 * u, 3 * u), "#ebd4a2", 2.4 * u);
  p.poly([[cx - 9 * u, cy - 38 * u], [cx + 9 * u, cy - 38 * u], [cx + 9 * u, cy - 4 * u], [cx - 9 * u, cy - 4 * u]], "#e3cf9d", 1.8 * u);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const {
    pose = "stand", phase = 0, expr = "neutral", look = 0, lookY = 0, blink = false,
    tilt = 0, headTilt = 0, armPose = 0, light = DEF_LIGHT, facing = 0, seed = 1,
    sweat = false, phoneGlow = false, splatHead = false,
  } = opts;
  const Bd = BUILD[o.build], skin = o.skin, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;

  // Special pose: ceilingCling — pressed flush against ceiling above Dad & Mom!
  if (pose === "ceilingCling") {
    const cx = 300, cy = 328; // high up so bent feet press into ceiling plaster cleanly & full body stays in-frame!
    const wob = Math.sin(phase * two) * 3.5 * u;
    p.rot = tilt ? [rad(tilt), cx, cy] : null;
    for (const s of [-1, 1]) {
      // Bent knees pressed wide against ceiling
      p.stroke(curve([cx + s * 24 * u, cy - 6 * u], [cx + s * 74 * u, cy - 62 * u + wob], [cx + s * 86 * u, cy - 114 * u]), legW, legCol);
      footStroke(p, [cx + s * 86 * u, cy - 114 * u], [cx + s * 102 * u, cy - 117 * u], footW, footCol);
      // Palms bracing flat inside knees against ceiling
      const hx = cx + s * 46 * u, hy = cy - 120 * u;
      p.stroke(curve([cx + s * 28 * u, cy + 10 * u], [cx + s * 58 * u, cy - 66 * u - wob], [hx, hy]), 5.2 * u, armCol);
      drawHand(p, hx, hy, u, skin, s);
    }
    const T: Blob = { a: 0.38 * W, b: 0.45 * HH, nTop: 2.2, nBot: 2.6, egg: 0.08, asym: 0, rot: 0, noise: 0.006, seed: seed + 7 };
    const tp = blobPts(cx, cy, T);
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.stripe) for (let x = cx - T.a; x <= cx + T.a; x += 18 * u) p.stroke([[x, cy - 0.5 * HH], [x, cy + 0.5 * HH]], 5 * u, o.stripe);
      if (o.collar) {
        p.poly([[cx - 22 * u, cy + 0.40 * HH], [cx, cy + 0.16 * HH], [cx + 22 * u, cy + 0.40 * HH]], o.collar, 1.8 * u);
      }
    });
    p.inkRing(tp, ow, thick);
    const hy = cy + 0.48 * HH;
    const hp = blobPts(cx, hy, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    drawHeadTop(p, o, hp, H, cx, hy, light, thick, ow, facing, false);
    faceFront(p, cx, hy, W, expr, facing, look, lookY, lid, skin, o.moustache, false, sweat, o.role);
    p.rot = null;
    return;
  }

  const isBed = pose === "bedScroll" || pose === "shovePhone" || pose === "fakeSleep" || pose === "sitUpPoint";
  const isSleep = pose === "fakeSleep";
  const bob = pose === "walk" ? 0.02 * tall * Math.cos(2 * two * phase) : 0;
  // Sit high enough in bed & cardboard truck box so torso/hands stay completely clear above rim/blanket!
  const torsoBot = isSleep
    ? sole - 0.52 * HH
    : isBed
    ? sole - 0.66 * HH
    : pose === "boxPeek"
    ? sole - 0.88 * HH
    : sole - Bd.legs * HH + bob;
  const chin = torsoBot - (isSleep ? 0.40 : Bd.torso) * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;

  p.rot = null;
  if (!isBed && pose !== "boxPeek") {
    const L = pose === "walk" ? 50 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }

  const sway = pose === "walk" ? 1.5 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const T: Blob = {
    a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
    nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];

  type Arm = { pts: [P2, P2, P2]; front: boolean; side: number };
  const arms: Arm[] = [];
  if (pose === "bedScroll" || pose === "boxPeek") {
    arms.push({ pts: [sh(-1), [tcx - 0.9 * T.a, chin + 0.5 * HH], [tcx - 10 * u, chin + 0.44 * HH]], front: true, side: -1 });
    arms.push({ pts: [sh(1), [tcx + 0.9 * T.a, chin + 0.5 * HH], [tcx + 10 * u, chin + 0.44 * HH]], front: true, side: 1 });
  } else if (pose === "shovePhone") {
    const k = clamp(armPose, 0, 1);
    const hx = tcx - (12 + 48 * k) * u, hy = chin + (0.45 + 0.35 * k) * HH;
    arms.push({ pts: [sh(-1), [tcx - 1.2 * T.a, chin + 0.4 * HH], [hx, hy]], front: true, side: -1 });
    arms.push({ pts: [sh(1), [tcx + 1.1 * T.a, chin + 0.48 * HH], [tcx + 1.15 * T.a, chin + 0.85 * HH]], front: false, side: 1 });
  } else if (pose === "fakeSleep") {
    for (const s of [-1, 1]) {
      arms.push({ pts: [sh(s), [tcx + s * 1.0 * T.a, chin + 0.52 * HH], [tcx + s * 0.45 * T.a, chin + 0.62 * HH]], front: false, side: s });
    }
  } else if (pose === "sitUpPoint") {
    arms.push({ pts: [sh(-1), [tcx - 1.1 * T.a, chin + 0.5 * HH], [tcx - 1.15 * T.a, chin + 0.85 * HH]], front: false, side: -1 });
    arms.push({ pts: [sh(1), [tcx + 1.25 * T.a, chin + 0.08 * HH], [tcx + 1.95 * T.a + 28 * u, chin - 0.04 * HH]], front: true, side: 1 });
  } else if (pose === "carryBat") {
    arms.push({ pts: [sh(-1), [tcx - 1.1 * T.a, chin + 0.48 * HH], [tcx - 1.12 * T.a, chin + 0.9 * HH]], front: false, side: -1 });
    const k = clamp(armPose, 0, 1);
    const hx = tcx + (1.1 + 0.1 * k) * T.a, hy = chin + (0.18 - 0.12 * k) * HH;
    arms.push({ pts: [sh(1), [tcx + 1.18 * T.a, chin + 0.44 * HH], [hx, hy]], front: true, side: 1 });
  } else if (pose === "carryBox") {
    arms.push({ pts: [sh(-1), [tcx - 1.05 * T.a, chin + 0.55 * HH], [tcx - 0.72 * T.a, chin + 0.58 * HH]], front: true, side: -1 });
    arms.push({ pts: [sh(1), [tcx + 1.05 * T.a, chin + 0.55 * HH], [tcx + 0.72 * T.a, chin + 0.58 * HH]], front: true, side: 1 });
  } else {
    const sw = pose === "walk" ? Math.sin(two * phase) : 0;
    for (const [s, f] of [[-1, -sw], [1, sw]] as const) {
      const S = sh(s), ex = tcx + s * (1.12 * T.a + 4 * u);
      arms.push({ pts: [S, [ex, S[1] + 0.48 * HH], [ex + s * 3 * u - s * 5 * u * f, chin + 1.02 * HH]], front: false, side: s });
    }
  }

  const drawArm = (a: Arm) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    drawHand(p, a.pts[2][0], a.pts[2][1], u, skin, -a.side);
  };
  for (const a of arms) if (!a.front) drawArm(a);

  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.stripe) {
      for (let x = tcx - T.a; x <= tcx + T.a; x += 18 * u) {
        p.stroke([[x, chin - 0.2 * HH], [x, torsoBot + 0.1 * HH]], 5 * u, o.stripe);
      }
    }
    if (o.collar) {
      p.poly([[tcx - 24 * u, chin - 2 * u], [tcx, chin + 22 * u], [tcx + 24 * u, chin - 2 * u]], o.collar, 1.8 * u);
    }
    if (o.sash) {
      p.band([[tcx - 1.3 * T.a, torsoBot - 0.34 * HH], [tcx + 1.3 * T.a, torsoBot - 0.34 * HH]], o.sash, 0.12 * HH, 1.8 * u);
      p.ell(tcx - 10 * u * (facing || 1), torsoBot - 0.34 * HH, 8 * u, 9 * u, o.sash, 2.2 * u);
    }
  });
  p.inkRing(tp, ow, thick);

  if (pose === "carryBox") drawBoxProp(p, tcx, chin + 0.56 * HH, u);
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (pose === "carryBat") drawBatProp(p, hx, hy, u, rad(-28 + 38 * armPose));
  }
  if (pose === "bedScroll" || pose === "boxPeek") {
    drawPhoneProp(p, tcx, chin + 0.42 * HH, u, phoneGlow);
  } else if (pose === "shovePhone" && armPose < 0.85) {
    const [hx, hy] = arms[0].pts[2];
    drawPhoneProp(p, hx, hy, u, phoneGlow, rad(-42 * armPose));
  }

  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawHeadTop(p, o, hp, H, 300, hc, light, thick, ow, facing, false);
  faceFront(p, 300, hc, W, expr, facing, look, lookY, lid, skin, o.moustache, o.build === "stout", sweat, o.role);
  if (splatHead) {
    // Shiny wet sweat puddle + cartoon bump right on Dad's bald dome
    const sy = hc - H.b - 2 * u;
    p.ell(300, sy + 2 * u, 28 * u, 7.5 * u, "#72d4ff", 2.2 * u);
    p.ell(294, sy + u, 11 * u, 3 * u, "#ffffff", 0);
  }
  p.rot = null;
};

export type SideOpts = {
  pose?: "walk" | "sprint" | "stand" | "carryBat" | "carryBox";
  phase?: number;
  expr?: Expr;
  blink?: boolean | number;
  stomp?: number;
  stride?: number;
  light?: number;
  seed?: number;
  sweat?: boolean;
};

const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { pose = "walk", phase = 0, expr = "neutral", blink = false, stomp = 1, stride = 1, light = DEF_LIGHT, seed = 1, sweat = false } = opts;
  const Bd = BUILD[o.build], skin = o.skin, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;

  if (pose === "walk" || pose === "sprint") {
    const isSprint = pose === "sprint";
    const S = (isSprint ? 440 : 340) * stride, liftH = isSprint ? 95 : Math.max(24, 42 * stomp);
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5;
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(38 * Math.sin(Math.PI * L.s) * (1 - 1.5 * L.s)), near });
    lean = isSprint ? 24 + 4 * Math.cos(2 * two * phase) : 4 + 3 * Math.cos(2 * two * phase);
    nearFwd = nL.x / (S / 2);
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }

  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : shade(footCol, 0.85));
  }

  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(22) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };

  let near: [P2, P2, P2], far: [P2, P2, P2] | null = null;
  if (pose === "sprint") {
    near = [S, [S[0] + 24 * u, S[1] - 18 * u], [S[0] + 44 * u + nearFwd * 16 * u, S[1] - 46 * u]];
    far = [S, [S[0] - 12 * u, S[1] - 24 * u], [S[0] - 28 * u - nearFwd * 14 * u, S[1] - 54 * u]];
  } else if (pose === "carryBat") {
    far = [S, [S[0] + 22 * u, S[1] + 18 * u], [S[0] + 38 * u, S[1] - 8 * u]];
    near = [S, [S[0] + 18 * u, S[1] + 24 * u], [S[0] + 34 * u, S[1] - 2 * u]];
  } else if (pose === "carryBox") {
    far = [S, [S[0] + 32 * u, S[1] + 26 * u], [S[0] + 52 * u, S[1] + 12 * u]];
    near = [S, [S[0] + 28 * u, S[1] + 30 * u], [S[0] + 46 * u, S[1] + 20 * u]];
  } else {
    near = swingArm(rad(-32) * nearFwd);
    far = swingArm(rad(32) * nearFwd);
  }
  if (far) {
    p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
    drawHand(p, far[2][0], far[2][1], u, shade(skin, 0.88), 1);
  }

  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.stripe) for (let x = tcx - T.a; x <= tcx + T.a; x += 18 * u) p.stroke([[x, chin - 0.2 * HH], [x, torsoBot + 0.1 * HH]], 5 * u, o.stripe);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.34 * HH], [tcx + 1.3 * T.a, torsoBot - 0.34 * HH]], o.sash, 0.12 * HH, 1.8 * u);
  });
  p.inkRing(tp, ow, thick);
  if (pose === "carryBox") drawBoxProp(p, S[0] + 54 * u, S[1] + 14 * u, u);
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
  drawHand(p, near[2][0], near[2][1], u, skin, 1);
  if (pose === "carryBat") drawBatProp(p, near[2][0], near[2][1], u, rad(-35));

  const hx = 300 + 4 * u;
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawHeadTop(p, o, hp, H, hx, hc, light, thick, ow, 1, true);
  faceSide(p, hx, hc, W, expr, lid, skin, o.moustache, o.build === "stout", sweat);
  p.rot = null;
};

// ---------------- 2D cartoon FX sprites (ZERO text!) ----------------
export const fxSweatDrop = (p: Pen) => {
  p.poly([[64, 14], [96, 78], [84, 108], [64, 114], [44, 108], [32, 78]], "#8ee4ff", 7);
  p.ell(54, 78, 8, 16, "#ffffff", 0, 0, 360, -15);
};

export const fxSweatSplat = (p: Pen, t: number) => {
  const c = 160, u = clamp(t, 0, 1);
  for (let i = 0; i < 9; i++) {
    const a = rad(190 + i * 20), d = 26 + 105 * u, y = 210 + d * Math.sin(a) + 125 * u * u, r = 16 * (1 - 0.55 * u);
    p.ell(c + d * Math.cos(a), y, r, r * 1.25, "#8ce2ff", 4);
  }
  p.ell(c, 224, 68 * (0.55 + 0.45 * u), 18, "#67ceff", 5);
};

export const fxBurst = (p: Pen, t: number, col = "#ffe45e", rays = 10, r0 = 36, r1 = 220) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
};

export const fxSpookyEyes = (p: Pen) => {
  p.ell(94, 100, 36, 17, "#fff468", 5, 0, 360, -10);
  p.ell(94, 100, 6, 13, INK, 0, 0, 360, -10);
  p.ell(186, 100, 36, 17, "#fff468", 5, 0, 360, 10);
  p.ell(186, 100, 6, 13, INK, 0, 0, 360, 10);
};

export const fxSleepBreath = (p: Pen, t: number) => {
  const r = 45 + 65 * t;
  p.ell(150, 150, r, r * 0.72, `rgba(215, 232, 255, ${(1 - t) * 0.75})`, 4);
};

export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

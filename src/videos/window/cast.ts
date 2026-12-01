// Polished Reference-Grade 2D Bean-Head Characters (600x1000 canvas, layer NOINK + cardShade).
// Fixes: ZERO seat-headrest clipping, unobstructed napkin snatch held cleanly in the open gap
// between passenger & attendant, tailored bouncer lapel/pocket-square details, natural seated pose.
import * as THREE from "three";
import { NOINK } from "./ink";
import { cardShade } from "./cardshade";
import {
  ATT_POS, BEATS, BOUNCER_STAGE, FPS, PASS_POS, WIN, clamp01, glide, shotAt, type V3,
} from "./story";

const LEAD = 2;
const LID = [0.5, 1, 1, 0.5] as const;
const CARD_W = 600;
const CARD_H = 1000;
const INK = "#241726";
const HEAD_WHITE = "#f8f1ef";
const MOUTH_DARK = "#521d2a";

type P2 = [number, number];
type Expr = "neutral" | "smile" | "grin" | "nervous" | "shock" | "stern" | "pained" | "o";

const rad = (deg: number) => (deg * Math.PI) / 180;
const hh = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export const lidAt = (f: number, seed: number, swaps: readonly number[] = []): number => {
  for (const sf of swaps) {
    const k = f - (sf - LEAD) + 1;
    if (k >= 0 && k < 4) return LID[k];
  }
  const t = f / FPS;
  let s = -2 * hh(seed, 9);
  for (let n = 0; s <= t && n < 240; n++) {
    const k = Math.floor((t - s) * FPS);
    if (k >= 0 && k < 4) return LID[k];
    s += 0.5 + 1.8 * hh(seed * 31 + n, 13);
  }
  return 0;
};

type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

function blobPts(cx: number, cy: number, B: Blob, n = 96): P2[] {
  const ph = [hh(B.seed, 11), hh(B.seed, 12), hh(B.seed, 13)].map((v) => v * Math.PI * 2);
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
}

function headBlob(seed: number, a = 116, facing = 0): Blob {
  return {
    a, b: a * (0.94 + 0.05 * (hh(seed, 1) - 0.5)),
    nTop: 1.75 + 0.25 * (hh(seed, 2) - 0.5), nBot: 2.3 + 0.25 * (hh(seed, 3) - 0.5),
    egg: -0.12 + 0.04 * (hh(seed, 4) - 0.5),
    asym: (0.065 + 0.03 * hh(seed, 5)) * (facing || (hh(seed, 6) < 0.5 ? -1 : 1)),
    rot: rad(5 * (hh(seed, 7) - 0.5)), noise: 0.008, seed,
  };
}

function tracePoly(g: CanvasRenderingContext2D, pts: P2[]) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}

function drawInkRing(g: CanvasRenderingContext2D, pts: P2[], baseW: number, lightRad: number) {
  const thickDir = Math.atan2(-Math.sin(lightRad) + 0.85, -Math.cos(lightRad));
  const n = pts.length;
  const outer: P2[] = new Array(n), inner: P2[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const p = pts[(i - 1 + n) % n], q = pts[(i + 1) % n];
    const tx = q[0] - p[0], ty = q[1] - p[1], len = Math.hypot(tx, ty) || 1;
    const nx = ty / len, ny = -tx / len;
    const hw = baseW * (0.52 + 0.92 * (0.5 + 0.5 * Math.cos(Math.atan2(ny, nx) - thickDir))) * 0.5;
    outer[i] = [pts[i][0] + nx * hw, pts[i][1] + ny * hw];
    inner[i] = [pts[i][0] - nx * hw, pts[i][1] - ny * hw];
  }
  g.fillStyle = INK; g.beginPath();
  g.moveTo(outer[0][0], outer[0][1]);
  for (let i = 1; i < n; i++) g.lineTo(outer[i][0], outer[i][1]);
  g.closePath();
  g.moveTo(inner[0][0], inner[0][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(inner[i][0], inner[i][1]);
  g.closePath(); g.fill("evenodd");
}

function drawShadedBlob(g: CanvasRenderingContext2D, pts: P2[], cx: number, cy: number, rx: number, lit: string, shade: string, light: number, rim?: string) {
  g.save(); tracePoly(g, pts); g.fillStyle = lit; g.fill(); g.clip();
  const lx = Math.cos(light), ly = Math.sin(light);
  const gr = g.createLinearGradient(cx + lx * rx, cy + ly * rx, cx - lx * rx, cy - ly * rx);
  gr.addColorStop(0, lit); gr.addColorStop(0.56, lit); gr.addColorStop(1, shade);
  g.fillStyle = gr; g.fillRect(cx - rx * 1.6, cy - rx * 1.7, rx * 3.2, rx * 3.4);
  if (rim) {
    g.strokeStyle = rim; g.lineWidth = 6; g.save(); g.translate(-lx * 3, -ly * 3); tracePoly(g, pts); g.stroke(); g.restore();
  }
  g.restore();
}

function drawTaper(g: CanvasRenderingContext2D, a: P2, b: P2, wa: number, wb: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  g.fillStyle = INK; g.beginPath();
  g.moveTo(a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2); g.lineTo(b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2);
  g.lineTo(b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2); g.lineTo(a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2);
  g.closePath(); g.fill();
  g.beginPath(); g.arc(a[0], a[1], wa / 2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(b[0], b[1], wb / 2, 0, Math.PI * 2); g.fill();
}

function drawStickArm(g: CanvasRenderingContext2D, s: P2, e: P2, h: P2, u: number) {
  g.strokeStyle = INK; g.lineWidth = 5.4 * u; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(s[0], s[1]); g.quadraticCurveTo(e[0], e[1], h[0], h[1]); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(h[0], h[1], 5.6 * u, 0, Math.PI * 2); g.fill();
}

type EyeK = "dot" | "small" | "lid" | "happy" | "dash" | "squeeze" | "shock";
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: string }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3.2, -2.2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  nervous: { eye: ["small", "small"], brow: [-3.2, 2.2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  o: { eye: ["dot", "dot"], brow: [-2.5, -2.5], mouth: "o" },
};

function drawFaceV2(g: CanvasRenderingContext2D, cx: number, cy: number, W: number, expr: Expr, facing: -1 | 0 | 1, look: number, lid: number) {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing, lw = 3.8 * u;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  g.lineCap = "round"; g.lineJoin = "round";

  for (const side of [-1, 1] as const) {
    const x = fx + side * ex, lx = x + look * 3 * u;
    const baseKind = F.eye[(facing ? side === facing : side > 0) ? 1 : 0];
    const kind: EyeK = lid >= 1 ? "dash" : lid > 0 ? "lid" : baseKind;

    if (kind === "dot") { g.fillStyle = INK; g.beginPath(); g.ellipse(lx, ey, 3.8 * u, 5.5 * u, 0, 0, Math.PI * 2); g.fill(); }
    else if (kind === "small") { g.fillStyle = INK; g.beginPath(); g.ellipse(lx, ey, 3 * u, 4.4 * u, 0, 0, Math.PI * 2); g.fill(); }
    else if (kind === "lid") {
      g.fillStyle = INK; g.beginPath(); g.ellipse(lx, ey - u, 7 * u, 6 * u, 0, 0, Math.PI); g.fill();
      g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 9 * u, ey - u); g.lineTo(x + 9 * u, ey - u); g.stroke();
    } else if (kind === "happy") {
      g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.ellipse(x, ey + 3 * u, 8 * u, 6 * u, 0, rad(200), rad(340)); g.stroke();
    } else if (kind === "dash") {
      g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 8.5 * u, ey); g.lineTo(x + 8.5 * u, ey); g.stroke();
    } else if (kind === "squeeze") {
      g.strokeStyle = INK; g.lineWidth = lw; g.beginPath();
      g.moveTo(x + 6 * u * side, ey - 5 * u); g.lineTo(x - 6 * u * side, ey); g.lineTo(x + 6 * u * side, ey + 5 * u); g.stroke();
    } else {
      g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 2.6 * u;
      g.beginPath(); g.arc(x, ey, 11 * u, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u, 0, Math.PI * 2); g.fill();
    }

    const [dI, dO] = F.brow, by = ey - 20 * u;
    if (kind === "shock") {
      g.strokeStyle = INK; g.lineWidth = 4 * u; g.beginPath(); g.ellipse(x, by - 6 * u, 9 * u, 3 * u, 0, rad(200), rad(340)); g.stroke();
    } else {
      drawTaper(g, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
    }
  }

  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  g.strokeStyle = INK; g.lineWidth = 4 * u;
  if (F.mouth === "dash") { g.beginPath(); g.moveTo(mx - 5.5 * u, my); g.lineTo(mx + 5.5 * u, my - 0.8 * u); g.stroke(); }
  else if (F.mouth === "frown") { g.beginPath(); g.ellipse(mx, my + 3 * u, 6.5 * u, 3.5 * u, 0, rad(200), rad(340)); g.stroke(); }
  else if (F.mouth === "smirk") { g.beginPath(); g.ellipse(mx + u, my - 3 * u, 7 * u, 4 * u, 0, rad(10), rad(150)); g.stroke(); }
  else if (F.mouth === "grin") {
    const rx = 12 * u, ry = 8 * u, y = my - u;
    g.save(); g.beginPath(); g.ellipse(mx, y, rx, ry, 0, 0, Math.PI); g.closePath();
    g.fillStyle = MOUTH_DARK; g.fill(); g.clip(); g.fillStyle = "#ffffff"; g.fillRect(mx - rx, y, rx * 2, 3.2 * u); g.restore();
    g.strokeStyle = INK; g.lineWidth = 3 * u; g.beginPath(); g.ellipse(mx, y, rx, ry, 0, 0, Math.PI); g.closePath(); g.stroke();
  } else if (F.mouth === "o") {
    g.fillStyle = MOUTH_DARK; g.strokeStyle = INK; g.lineWidth = 2.8 * u;
    g.beginPath(); g.ellipse(mx + 3 * u, my, 4.5 * u, 5.2 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (F.mouth === "O") {
    g.fillStyle = MOUTH_DARK; g.strokeStyle = INK; g.lineWidth = 3.2 * u;
    g.beginPath(); g.ellipse(mx, my + 2 * u, 9 * u, 11 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (F.mouth === "wave") {
    g.lineWidth = 3 * u; g.beginPath();
    for (let i = 0; i <= 12; i++) {
      const px = mx - 9 * u + i * 1.5 * u, py = my + 1.5 * u * Math.sin(i * 1.3);
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    g.fillStyle = "#9fd4ff"; g.strokeStyle = INK; g.lineWidth = 2 * u;
    g.beginPath(); g.ellipse(cx + 40 * u * (facing || 1), cy - 22 * u, 3.5 * u, 5.5 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else {
    g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 3 * u;
    g.fillRect(mx - 12 * u, my - 4 * u, 24 * u, 8 * u); g.strokeRect(mx - 12 * u, my - 4 * u, 24 * u, 8 * u);
    g.lineWidth = 1.6 * u;
    for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(mx + k * 6 * u, my - 4 * u); g.lineTo(mx + k * 6 * u, my + 4 * u); g.stroke(); }
  }
}

type RoleSpec = {
  seed: number; build: "adult" | "stout"; jacket: string; shade: string; rim: string;
  hair: "tuft" | "bob" | "none"; hairCol?: string; scarf?: string; tie?: string; hoodie?: boolean; shades?: boolean;
};

const PASSENGER: RoleSpec = { seed: 11, build: "adult", jacket: "#e57245", shade: "#a84928", rim: "#ffbe9e", hair: "tuft", hairCol: "#5e3c2c", hoodie: true };
const ATTENDANT: RoleSpec = { seed: 23, build: "adult", jacket: "#305891", shade: "#1e3761", rim: "#8fb8f0", hair: "bob", hairCol: "#30232b", scarf: "#f5c74c" };
const BOUNCER: RoleSpec = { seed: 41, build: "stout", jacket: "#434f73", shade: "#2a3350", rim: "#96a8cf", hair: "none", tie: "#f7f3eb", shades: true };

function drawCharacterV2(
  g: CanvasRenderingContext2D, role: RoleSpec,
  opts: {
    expr: Expr; facing: -1 | 0 | 1; look: number; lid: number; tilt: number; headTilt: number; light: number;
    seated?: boolean; hideL?: boolean; hideR?: boolean;
    overlay?: (g: CanvasRenderingContext2D, u: number, tcx: number, chin: number, HH: number) => void;
  },
) {
  const { expr, facing, look, lid, tilt, headTilt, light, seated, hideL, hideR, overlay } = opts;
  const H = headBlob(role.seed, 116, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, ow = 5.2 * u;
  const sole = 975;
  const legLen = (seated ? 0.94 : role.build === "stout" ? 1.32 : 1.4) * HH;
  const torsoLen = (role.build === "stout" ? 1.15 : 1.08) * HH;
  const torsoBot = sole - legLen, chin = torsoBot - torsoLen, hc = chin - H.b;

  // 1. Thin stick legs & outward feet (seated pose bends cleanly down over front of cushion)
  g.strokeStyle = INK; g.lineCap = "round"; g.lineJoin = "round";
  for (const s of [-1, 1] as const) {
    const hx = 300 + s * 15 * u, hy = torsoBot - 0.12 * HH;
    if (seated) {
      const kx = hx + facing * 14 * u + s * 6 * u, ky = torsoBot + 0.12 * HH;
      const fx = kx + s * 4 * u, fy = sole - 12 * u;
      g.lineWidth = 5.8 * u; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
      g.lineWidth = 7.4 * u; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + (facing || s) * 14 * u, fy + 1.5 * u); g.stroke();
    } else {
      const fx = 300 + s * 22 * u, fy = sole - 4 * u;
      g.lineWidth = 5.8 * u; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo((hx + fx) / 2 + s * 2 * u, (hy + fy) / 2, fx, fy); g.stroke();
      g.lineWidth = 7.5 * u; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + s * 16 * u, fy + 0.5 * u); g.stroke();
    }
  }

  g.save(); g.translate(300, torsoBot); g.rotate(rad(tilt)); g.translate(-300, -torsoBot);

  const tw = role.build === "stout" ? 0.92 : 0.8;
  const T: Blob = { a: ((tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: role.seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);

  for (const s of [-1, 1] as const) {
    if ((s === -1 && hideL) || (s === 1 && hideR)) continue;
    const sx = tcx + s * 0.85 * T.a, sy = chin + 0.12 * HH, ex = tcx + s * (1.14 * T.a + 4 * u);
    drawStickArm(g, [sx, sy], [ex, sy + 0.46 * HH], [ex + s * 3 * u, sy + 0.92 * HH], u);
  }

  drawShadedBlob(g, tp, tcx, tcy, T.a, role.jacket, role.shade, light, role.rim);
  g.save(); tracePoly(g, tp); g.clip();
  if (role.hoodie) {
    g.strokeStyle = "#f7f0e6"; g.lineWidth = 2.6 * u;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(tcx + s * 6 * u + 4 * u * facing, chin + 4 * u); g.lineTo(tcx + s * 7 * u + 4 * u * facing, chin + 34 * u); g.stroke();
    }
    g.fillStyle = role.shade; g.globalAlpha = 0.4; g.fillRect(tcx - 24 * u, torsoBot - 24 * u, 48 * u, 20 * u); g.globalAlpha = 1;
  }
  if (role.scarf) {
    g.fillStyle = role.scarf; g.fillRect(tcx - T.a, chin - 4 * u, T.a * 2, 16 * u);
    g.beginPath(); g.moveTo(tcx + 4 * u, chin + 10 * u); g.lineTo(tcx + 22 * u, chin + 42 * u); g.lineTo(tcx + 2 * u, chin + 38 * u); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.2 * u; g.stroke();
    for (let i = 0; i < 3; i++) { g.fillStyle = "#f5c74c"; g.beginPath(); g.arc(tcx + 4 * u * facing, chin + 24 * u + i * 18 * u, 2.4 * u, 0, Math.PI * 2); g.fill(); }
  }
  if (role.tie) {
    // Crisp tailored security suit V-shirt, dark tie, lapels & red pocket square
    g.fillStyle = role.tie;
    g.beginPath(); g.moveTo(tcx - 16 * u, chin - 4 * u); g.lineTo(tcx + 16 * u, chin - 4 * u); g.lineTo(tcx + 2 * u * facing, chin + 36 * u); g.closePath(); g.fill();
    g.fillStyle = "#1d2233"; g.beginPath(); g.moveTo(tcx - 4 * u, chin + 2 * u); g.lineTo(tcx + 4 * u, chin + 2 * u); g.lineTo(tcx + 2 * u * facing, chin + 34 * u); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.2 * u;
    g.beginPath(); g.moveTo(tcx - 20 * u, chin); g.lineTo(tcx + 2 * u * facing, chin + 38 * u); g.lineTo(tcx + 20 * u, chin); g.stroke();
    g.fillStyle = "#e0404c"; g.fillRect(tcx + 18 * u, chin + 28 * u, 11 * u, 5 * u);
  }
  g.restore();
  drawInkRing(g, tp, ow, light);

  g.save(); g.translate(300, chin); g.rotate(rad(headTilt)); g.translate(-300, -chin);
  const hp = blobPts(300, hc, H);
  drawShadedBlob(g, hp, 300, hc, H.a, HEAD_WHITE, "#e6e0ee", light);
  if (role.hair !== "none" && role.hairCol) {
    g.save(); tracePoly(g, hp); g.clip();
    g.fillStyle = role.hairCol;
    if (role.hair === "bob") {
      g.beginPath(); g.ellipse(300 - facing * 10, hc - H.b * 0.74, H.a * 1.06, H.b * 0.42, rad(facing * -4), 0, Math.PI * 2); g.fill();
    } else {
      g.beginPath(); g.ellipse(300 - facing * 12, hc - H.b * 0.68, H.a * 1.08, H.b * 0.56, rad(facing * -6), 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  drawInkRing(g, hp, ow, light);
  if (role.hair === "bob") {
    // Sleek airline crew pillbox cap perched cleanly atop crown with gold trim & plum ink outline
    g.save();
    g.translate(300 - facing * 8 * u, hc - H.b * 0.94);
    g.rotate(rad(facing * 7));
    const cw = 36 * u, ch = 15 * u;
    g.beginPath();
    g.moveTo(-cw, ch * 0.5);
    g.lineTo(-cw * 0.88, -ch * 0.75);
    g.quadraticCurveTo(0, -ch * 1.08, cw * 0.88, -ch * 0.75);
    g.lineTo(cw, ch * 0.5);
    g.quadraticCurveTo(0, ch * 0.85, -cw, ch * 0.5);
    g.closePath();
    g.fillStyle = "#244478"; g.fill();
    g.save(); g.clip();
    g.fillStyle = "#193059"; g.fillRect(0, -ch * 1.2, cw * 1.2, ch * 2.4);
    g.fillStyle = "#f5c74c"; g.fillRect(-cw * 1.1, ch * 0.12, cw * 2.2, 3.8 * u);
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 3.8 * u; g.lineJoin = "round"; g.stroke();
    g.restore();
  }
  drawFaceV2(g, 300, hc, W, expr, facing, look, lid);

  if (role.shades) {
    const fx = 300 + 7 * u * facing, ey = hc;
    g.fillStyle = "#181524"; g.strokeStyle = INK; g.lineWidth = 2.4 * u;
    g.fillRect(fx - 26 * u, ey - 7 * u, 22 * u, 13 * u); g.strokeRect(fx - 26 * u, ey - 7 * u, 22 * u, 13 * u);
    g.fillRect(fx + 4 * u, ey - 7 * u, 22 * u, 13 * u); g.strokeRect(fx + 4 * u, ey - 7 * u, 22 * u, 13 * u);
    g.beginPath(); g.moveTo(fx - 4 * u, ey - 3 * u); g.lineTo(fx + 4 * u, ey - 3 * u); g.stroke();
    g.strokeStyle = "#ffffff"; g.lineWidth = 1.8 * u;
    g.beginPath(); g.moveTo(fx - 21 * u, ey - 3 * u); g.lineTo(fx - 14 * u, ey + 3 * u);
    g.moveTo(fx + 9 * u, ey - 3 * u); g.lineTo(fx + 16 * u, ey + 3 * u); g.stroke();
  }
  g.restore();

  if (overlay) overlay(g, u, tcx, chin, HH);
  g.restore();
}

class ActorCard {
  readonly mesh: THREE.Mesh;
  private mat: THREE.MeshLambertMaterial;
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  private lastKey = "";

  constructor(heightM = 2.0) {
    const c = document.createElement("canvas"); c.width = CARD_W; c.height = CARD_H;
    this.ctx = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: this.tex, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide }));
    const geo = new THREE.PlaneGeometry(heightM * (CARD_W / CARD_H), heightM);
    geo.translate(0, heightM * 0.4875, 0);
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.layers.set(NOINK); this.mesh.castShadow = true; this.mesh.renderOrder = 1;
  }

  paint(key: string, draw: (g: CanvasRenderingContext2D) => void) {
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.ctx.clearRect(0, 0, CARD_W, CARD_H);
    draw(this.ctx);
    this.tex.needsUpdate = true;
  }

  faceCamera(camPos: THREE.Vector3, anchor: V3) {
    this.mesh.position.set(anchor[0], anchor[1], anchor[2]);
    this.mesh.rotation.set(0, Math.atan2(camPos.x - anchor[0], camPos.z - anchor[2]), 0);
  }

  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); }
}

class ComicBurstCard {
  readonly mesh: THREE.Mesh;
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  private mat: THREE.MeshBasicMaterial;
  private lastKey = "";

  constructor(sizeM = 0.44) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    this.ctx = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, sizeM), this.mat);
    this.mesh.layers.set(NOINK); this.mesh.renderOrder = 2; this.mesh.visible = false;
  }

  updateBurst(kind: "none" | "snatch" | "boing", p: number, pos: V3, camPos: THREE.Vector3) {
    if (kind === "none") { this.mesh.visible = false; return; }
    this.mesh.visible = true; this.mesh.position.set(pos[0], pos[1], pos[2]); this.mesh.lookAt(camPos);
    const key = `${kind}_${Math.round(p * 20)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const g = this.ctx; g.clearRect(0, 0, 256, 256); g.save(); g.translate(128, 128); g.lineCap = "round";
    if (kind === "snatch") {
      g.strokeStyle = INK; g.lineWidth = 7 * (1 - p * 0.45);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        g.beginPath(); g.moveTo(Math.cos(a) * (24 + p * 34), Math.sin(a) * (24 + p * 34)); g.lineTo(Math.cos(a) * (66 + p * 46), Math.sin(a) * (66 + p * 46)); g.stroke();
      }
      g.fillStyle = `rgba(255,250,242,${1 - p})`;
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.6;
        g.beginPath(); g.arc(Math.cos(a) * (28 + p * 40), Math.sin(a) * (28 + p * 40), 17 * (1 - p * 0.4), 0, Math.PI * 2); g.fill();
      }
    } else {
      g.strokeStyle = INK; g.lineWidth = 6.5;
      for (const s of [-1, 1]) for (const r of [40, 68]) {
        g.beginPath(); g.arc(s * 10, 0, r + p * 16, s > 0 ? -0.55 : Math.PI - 0.55, s > 0 ? 0.55 : Math.PI + 0.55); g.stroke();
      }
    }
    g.restore(); this.tex.needsUpdate = true;
  }

  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); }
}

export class WindowCast {
  readonly group = new THREE.Group();
  // Balanced heights so seated passenger head aligns cleanly with oval window without touching headrest!
  private passenger = new ActorCard(1.88);
  private attendant = new ActorCard(2.02);
  private bouncerOuter = new ActorCard(2.22);
  private bouncerInner = new ActorCard(2.22);
  private vfx = new ComicBurstCard(0.44);
  private camRight = new THREE.Vector3();

  private readonly passSwaps = [BEATS.spotHole, BEATS.napkinShot, BEATS.napkinSnatch, BEATS.innerPoke, BEATS.innerPoke + 28, BEATS.loopReturnGlide];
  private readonly attSwaps = [BEATS.napkinSnatch, BEATS.innerPoke + 12];

  constructor() {
    this.group.add(this.passenger.mesh, this.attendant.mesh, this.bouncerOuter.mesh, this.bouncerInner.mesh, this.vfx.mesh);
  }

  update(f: number, cam: THREE.PerspectiveCamera, sunDir?: THREE.Vector3) {
    const sh = shotAt(f);
    const inCabin = sh.mode === "cabin";
    const inBouncer = sh.mode === "bouncer";

    let l2d = rad(-135);
    if (sunDir) {
      this.camRight.set(1, 0, 0).applyQuaternion(cam.quaternion);
      l2d = Math.round(Math.atan2(-sunDir.y, sunDir.dot(this.camRight)) / (Math.PI / 4)) * (Math.PI / 4);
    }
    const lb = Math.round(l2d * 10);

    // 1. 2D PASSENGER (42 cm clear of seatback -> ZERO clipping!)
    this.passenger.mesh.visible = inCabin;
    if (inCabin) {
      let expr: Expr = "smile", look = -1, tilt = -3, headTilt = 0, propKey = "idle";
      let hideL = false, hideR = false;
      let overlay: ((g: CanvasRenderingContext2D, u: number, tcx: number, chin: number, HH: number) => void) | undefined;

      if (f < BEATS.spotHole - LEAD) {
        const cyc = ((f - BEATS.hookFlash) % 40 + 40) % 40;
        const lift = cyc < 16 ? glide(cyc / 16) : cyc < 24 ? 1 : 1 - glide((cyc - 24) / 14);
        expr = cyc >= 16 && cyc < 26 ? "grin" : "smile";
        headTilt = lift * 3; hideL = true; propKey = `pr_${Math.round(lift * 20)}`;
        // Left hand reaches out toward the tray pretzels & brings a crispy pretzel smoothly up to mouth
        overlay = (g, u, tcx, chin) => {
          const hx = THREE.MathUtils.lerp(tcx - 54 * u, tcx - 8 * u, lift);
          const hy = THREE.MathUtils.lerp(chin + 36 * u, chin - 22 * u, lift);
          drawStickArm(g, [tcx - 32 * u, chin + 12 * u], [tcx - 56 * u, chin + 34 * u], [hx, hy], u);
          if (lift < 0.85) {
            g.fillStyle = "#cc7b2b"; g.strokeStyle = INK; g.lineWidth = 2.4 * u;
            g.beginPath(); g.ellipse(hx - 4 * u, hy - 5 * u, 7.5 * u, 5.5 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          }
        };
      } else if (f < BEATS.napkinShot - LEAD) {
        expr = "nervous"; tilt = -6; headTilt = -4;
      } else if (f < BEATS.napkinSnatch - LEAD) {
        expr = "nervous"; hideL = true;
        const lunge = glide((f - (BEATS.napkinSnatch - 14)) / 14);
        tilt = -3 - 9 * lunge; propKey = `nk_${Math.round(lunge * 18)}`;
        overlay = (g, u, tcx, chin) => {
          const hx = THREE.MathUtils.lerp(tcx - 42 * u, tcx - 96 * u, lunge);
          const hy = THREE.MathUtils.lerp(chin + 28 * u, chin - 6 * u, lunge);
          drawStickArm(g, [tcx - 32 * u, chin + 12 * u], [tcx - 62 * u, chin + 24 * u], [hx, hy], u);
          g.fillStyle = "#faf8f2"; g.strokeStyle = INK; g.lineWidth = 2.6 * u;
          g.beginPath(); g.moveTo(hx - 20 * u, hy - 12 * u); g.lineTo(hx + 4 * u, hy - 18 * u); g.lineTo(hx + 10 * u, hy + 10 * u); g.lineTo(hx - 14 * u, hy + 16 * u); g.closePath(); g.fill(); g.stroke();
        };
      } else if (f < BEATS.cutawayStart) {
        // Unobstructed shock face leaning slightly right toward the stern attendant!
        expr = "shock"; look = 1; tilt = 5; headTilt = 4; hideL = true; propKey = "nk_0";
        overlay = (g, u, tcx, chin) => drawStickArm(g, [tcx - 32 * u, chin + 12 * u], [tcx - 56 * u, chin + 26 * u], [tcx - 74 * u, chin + 8 * u], u);
      } else {
        const dt = f - BEATS.innerPoke;
        const poke = dt >= -10 && dt < 0 ? glide((dt + 10) / 10) : dt >= 0 && dt < 18 ? 1 - glide(dt / 18) : 0;
        expr = dt < -LEAD ? "neutral" : dt < 28 ? "o" : "smile";
        look = dt >= 28 ? 1 : -1; tilt = -5 * poke;
        if (poke > 0.02) {
          hideL = true; propKey = `pk_${Math.round(poke * 18)}`;
          overlay = (g, u, tcx, chin) => {
            const hx = THREE.MathUtils.lerp(tcx - 42 * u, tcx - 88 * u, poke);
            const hy = THREE.MathUtils.lerp(chin + 26 * u, chin - 4 * u, poke);
            drawStickArm(g, [tcx - 32 * u, chin + 12 * u], [tcx - 58 * u, chin + 22 * u], [hx, hy], u);
            g.strokeStyle = INK; g.lineWidth = 3.8 * u; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - 12 * u, hy - 3 * u); g.stroke();
          };
        }
      }

      const lid = lidAt(f, 11, this.passSwaps);
      this.passenger.faceCamera(cam.position, PASS_POS);
      this.passenger.paint(`p_${expr}_${look}_${Math.round(lid * 2)}_${Math.round(tilt)}_${Math.round(headTilt)}_${propKey}_${lb}`, (g) => {
        drawCharacterV2(g, PASSENGER, { expr, facing: -1, look, lid, tilt, headTilt, light: l2d, seated: true, hideL, hideR, overlay });
      });
    }

    // 2. 2D FLIGHT ATTENDANT (cleanly framed in aisle; holds snatched napkin in the OPEN GAP between them—never on passenger's face!)
    const showAtt = inCabin && (f >= BEATS.napkinShot || f >= BEATS.payoffReassemble);
    this.attendant.mesh.visible = showAtt;
    if (showAtt) {
      const isPayoff = f >= BEATS.payoffReassemble;
      const snatched = f >= BEATS.napkinSnatch;
      const reach = isPayoff ? 0 : snatched ? 1 : f >= BEATS.napkinSnatch - 4 ? 0.2 : 0;
      const expr: Expr = isPayoff || snatched ? "stern" : "neutral";
      const lid = lidAt(f, 23, this.attSwaps);
      this.attendant.faceCamera(cam.position, ATT_POS);
      this.attendant.paint(`a_${expr}_${Math.round(lid * 2)}_${Math.round(reach * 10)}_${isPayoff ? 1 : 0}_${lb}`, (g) => {
        drawCharacterV2(g, ATTENDANT, {
          expr, facing: -1, look: -1, lid, tilt: snatched && !isPayoff ? -3 : 2, headTilt: 0, light: l2d,
          hideL: true, hideR: isPayoff,
          overlay: (gg, u, tcx, chin) => {
            if (isPayoff) {
              gg.strokeStyle = INK; gg.lineWidth = 5.4 * u; gg.lineCap = "round";
              gg.beginPath(); gg.moveTo(tcx - 32 * u, chin + 16 * u); gg.lineTo(tcx + 14 * u, chin + 28 * u); gg.lineTo(tcx + 34 * u, chin + 20 * u); gg.stroke();
              gg.beginPath(); gg.moveTo(tcx + 32 * u, chin + 16 * u); gg.lineTo(tcx - 14 * u, chin + 30 * u); gg.lineTo(tcx - 34 * u, chin + 22 * u); gg.stroke();
            } else {
              // Holds captured napkin slightly lower & closer to own torso so it never touches passenger's face
              const hx = THREE.MathUtils.lerp(tcx - 36 * u, tcx - 52 * u, reach);
              const hy = THREE.MathUtils.lerp(chin + 34 * u, chin + 30 * u, reach);
              drawStickArm(gg, [tcx - 32 * u, chin + 12 * u], [tcx - 46 * u, chin + 32 * u], [hx, hy], u);
              if (snatched) {
                gg.fillStyle = "#faf8f2"; gg.strokeStyle = INK; gg.lineWidth = 2.6 * u;
                gg.beginPath(); gg.moveTo(hx - 18 * u, hy - 10 * u); gg.lineTo(hx + 4 * u, hy - 14 * u); gg.lineTo(hx + 8 * u, hy + 10 * u); gg.lineTo(hx - 14 * u, hy + 14 * u); gg.closePath(); gg.fill(); gg.stroke();
              }
            }
          },
        });
      });
    }

    // 3. 2D BOUNCER DUO (shifted slightly right of ornate door jamb so arms brace cleanly against the door)
    this.bouncerOuter.mesh.visible = inBouncer;
    this.bouncerInner.mesh.visible = inBouncer;
    if (inBouncer) {
      const slam = ((f - BEATS.bouncerCut) % 18 + 18) % 18;
      const strain = slam < 6 ? Math.sin((slam / 6) * Math.PI) : 0;

      this.bouncerOuter.faceCamera(cam.position, [BOUNCER_STAGE[0] - 0.28 + strain * 0.06, 0, BOUNCER_STAGE[2] + 0.04]);
      this.bouncerOuter.paint(`b1_${Math.round(strain * 10)}_${lb}`, (g) => {
        drawCharacterV2(g, BOUNCER, {
          expr: "pained", facing: -1, look: -1, lid: 0, tilt: -8 + strain * 4, headTilt: -3, light: l2d, hideL: true, hideR: true,
          overlay: (gg, u, tcx, chin) => {
            const px = tcx - (84 + strain * 8) * u;
            drawStickArm(gg, [tcx - 36 * u, chin + 10 * u], [tcx - 60 * u, chin + 16 * u], [px, chin + 2 * u], u);
            drawStickArm(gg, [tcx + 12 * u, chin + 20 * u], [tcx - 38 * u, chin + 32 * u], [px + 4 * u, chin + 24 * u], u);
          },
        });
      });

      const b2Lid = lidAt(f, 57);
      this.bouncerInner.faceCamera(cam.position, [BOUNCER_STAGE[0] + 0.36, 0, BOUNCER_STAGE[2] + 0.16]);
      this.bouncerInner.paint(`b2_${Math.round(b2Lid * 2)}_${lb}`, (g) => {
        drawCharacterV2(g, BOUNCER, {
          expr: "smile", facing: -1, look: -1, lid: b2Lid, tilt: 3, headTilt: 2, light: l2d, hideL: true, hideR: true,
          overlay: (gg, u, tcx, chin) => {
            gg.strokeStyle = INK; gg.lineWidth = 5.6 * u; gg.lineCap = "round";
            gg.beginPath(); gg.moveTo(tcx - 38 * u, chin + 16 * u); gg.lineTo(tcx + 16 * u, chin + 30 * u); gg.lineTo(tcx + 38 * u, chin + 20 * u); gg.stroke();
            gg.beginPath(); gg.moveTo(tcx + 38 * u, chin + 16 * u); gg.lineTo(tcx - 16 * u, chin + 32 * u); gg.lineTo(tcx - 38 * u, chin + 22 * u); gg.stroke();
          },
        });
      });
    }

    // 4. 2D COMIC VFX BURSTS
    const snatchDt = f - BEATS.napkinSnatch;
    const pokeDt = f - BEATS.innerPoke;
    if (snatchDt >= 0 && snatchDt < 6) {
      this.vfx.updateBurst("snatch", snatchDt / 5, [0.18, 1.06, 0.88], cam.position);
    } else if (pokeDt >= 0 && pokeDt < 14) {
      this.vfx.updateBurst("boing", clamp01(pokeDt / 13), [WIN[0] + 0.04, WIN[1], WIN[2] + 0.14], cam.position);
    } else {
      this.vfx.updateBurst("none", 0, [0, 0, 0], cam.position);
    }
  }

  dispose() {
    this.passenger.dispose(); this.attendant.dispose();
    this.bouncerOuter.dispose(); this.bouncerInner.dispose(); this.vfx.dispose();
  }
}

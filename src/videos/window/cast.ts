// V2 Bean-Head Cast properly scaled for real 3D adult height (2.22 m card = 1.62 m human figure,
// head center at y = 1.35 m matching the cabin window), colored dark suits (L* >= 22, never crushed black).
import * as THREE from "three";
import { NOINK } from "./ink";
import { cardShade } from "./cardshade";
import {
  ATT_EYE,
  BEATS,
  BOUNCER_STAGE,
  FPS,
  PASS_EYE,
  WIN,
  clamp01,
  glide,
  shotAt,
  type V3,
} from "./story";

const LEAD = 2;
const LID = [0.5, 1, 1, 0.5] as const;
const CARD_W = 600;
const CARD_H = 1000;
const INK = "#241726";
const HEAD_WHITE = "#f8f1ef";

type Expr = "neutral" | "smile" | "grin" | "nervous" | "shock" | "stern" | "pained" | "o";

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

type CharacterSpec = {
  jacket: string;
  shadeJacket: string;
  pants: string;
  scarf?: string;
  tie?: string;
  hairCol?: string;
  stout?: boolean;
};

const PASSENGER: CharacterSpec = {
  jacket: "#e57347",
  shadeJacket: "#bd542e",
  pants: "#3e5578",
  hairCol: "#4f362c",
};
const ATTENDANT: CharacterSpec = {
  jacket: "#34598f",
  shadeJacket: "#24416e",
  pants: "#273f66",
  scarf: "#f5c752",
  hairCol: "#30242c",
};
const BOUNCER: CharacterSpec = {
  jacket: "#3e4663",      // lifted colored slate-navy suit (never crushes to black in club lighting)
  shadeJacket: "#2a3047",
  pants: "#323850",
  tie: "#f7f3eb",
  stout: true,
};

function drawBeanCharacter(
  g: CanvasRenderingContext2D,
  spec: CharacterSpec,
  opts: {
    expr: Expr;
    facing: -1 | 0 | 1;
    look: number;
    blink: number;
    tilt: number;
    headTilt: number;
    hideLeftArm?: boolean;
    hideRightArm?: boolean;
  },
) {
  const { expr, facing, look, blink, tilt, headTilt, hideLeftArm, hideRightArm } = opts;
  const sole = 975;
  const torsoRx = spec.stout ? 108 : 94;
  const torsoRy = 132;
  const torsoCy = 625;
  const headRx = 118;
  const headRy = 111;
  const headCy = 392;
  const chinY = headCy + headRy - 8;

  g.lineCap = "round"; g.lineJoin = "round";

  g.strokeStyle = INK; g.lineWidth = 14;
  for (const s of [-1, 1]) {
    const hx = 300 + s * 36, fx = 300 + s * 52;
    g.beginPath(); g.moveTo(hx, torsoCy + torsoRy - 20); g.lineTo(fx, sole - 10); g.stroke();
    g.lineWidth = 17;
    g.beginPath(); g.moveTo(fx, sole - 10); g.lineTo(fx + s * 34, sole - 8); g.stroke();
    g.lineWidth = 14;
  }

  g.save();
  g.translate(300, torsoCy + torsoRy);
  g.rotate((tilt * Math.PI) / 180);
  g.translate(-300, -(torsoCy + torsoRy));

  for (const s of [-1, 1]) {
    if ((s === -1 && hideLeftArm) || (s === 1 && hideRightArm)) continue;
    const sx = 300 + s * (torsoRx * 0.85), sy = chinY + 26;
    const ex = 300 + s * (torsoRx * 1.18), ey = sy + 104;
    const hx = ex + s * 8, hy = ey + 96;
    g.strokeStyle = INK; g.lineWidth = 13;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(hx, hy, 12, 0, Math.PI * 2); g.fill();
  }

  g.save();
  g.beginPath(); g.ellipse(300, torsoCy, torsoRx, torsoRy, 0, 0, Math.PI * 2);
  g.fillStyle = spec.jacket; g.fill(); g.clip();
  g.fillStyle = spec.shadeJacket;
  g.beginPath(); g.ellipse(300 - facing * 42 + 44, torsoCy + 24, torsoRx * 0.95, torsoRy * 1.05, 0, 0, Math.PI * 2); g.fill();
  if (spec.scarf) {
    g.fillStyle = spec.scarf; g.fillRect(180, chinY - 6, 240, 36);
    g.beginPath(); g.moveTo(318, chinY + 22); g.lineTo(356, chinY + 95); g.lineTo(310, chinY + 86); g.closePath(); g.fill();
  }
  if (spec.tie) {
    g.fillStyle = spec.tie;
    g.beginPath(); g.moveTo(268, chinY - 8); g.lineTo(332, chinY - 8); g.lineTo(300, chinY + 62); g.closePath(); g.fill();
  }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 11;
  g.beginPath(); g.ellipse(300, torsoCy, torsoRx, torsoRy, 0, 0, Math.PI * 2); g.stroke();

  g.save();
  g.translate(300, chinY); g.rotate((headTilt * Math.PI) / 180); g.translate(-300, -chinY);
  g.save();
  g.beginPath(); g.ellipse(300, headCy, headRx, headRy, 0, 0, Math.PI * 2);
  g.fillStyle = HEAD_WHITE; g.fill(); g.clip();
  g.fillStyle = "rgba(182,174,198,0.28)";
  g.beginPath(); g.ellipse(300 - facing * 55 + 48, headCy + 22, headRx, headRy, 0, 0, Math.PI * 2); g.fill();
  if (spec.hairCol) {
    g.fillStyle = spec.hairCol;
    g.beginPath(); g.ellipse(300 - facing * 10, headCy - 72, headRx * 1.05, 62, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 11.5;
  g.beginPath(); g.ellipse(300, headCy, headRx, headRy, 0, 0, Math.PI * 2); g.stroke();

  const fx = 300 + 18 * facing, ey = headCy + 6, ex = 31;
  for (const s of [-1, 1]) {
    const x = fx + s * ex, lx = x + look * 8;
    if (blink >= 1) {
      g.strokeStyle = INK; g.lineWidth = 8.5;
      g.beginPath(); g.moveTo(x - 18, ey); g.lineTo(x + 18, ey); g.stroke();
    } else if (blink > 0) {
      g.fillStyle = INK; g.beginPath(); g.arc(lx, ey + 2, 10, 0, Math.PI); g.fill();
      g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 19, ey); g.lineTo(x + 19, ey); g.stroke();
    } else if (expr === "shock") {
      g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 6.5;
      g.beginPath(); g.arc(x, ey, 24, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(lx - s * 3, ey + 2, 7.5, 0, Math.PI * 2); g.fill();
    } else if (expr === "pained") {
      g.strokeStyle = INK; g.lineWidth = 8;
      g.beginPath(); g.moveTo(x + 13 * s, ey - 12); g.lineTo(x - 13 * s, ey); g.lineTo(x + 13 * s, ey + 12); g.stroke();
    } else if (expr === "stern") {
      g.fillStyle = INK; g.beginPath(); g.arc(lx, ey + 2, 11, 0, Math.PI); g.fill();
      g.strokeStyle = INK; g.lineWidth = 8.5; g.beginPath(); g.moveTo(x - 20, ey); g.lineTo(x + 20, ey); g.stroke();
    } else {
      g.fillStyle = INK;
      const r = expr === "nervous" ? 8 : 10.5;
      g.beginPath(); g.ellipse(lx, ey, r * 0.85, r * 1.2, 0, 0, Math.PI * 2); g.fill();
    }

    const by = ey - 38;
    g.strokeStyle = INK; g.lineWidth = 8.5; g.beginPath();
    if (expr === "shock") g.arc(x, by - 10, 18, Math.PI * 1.15, Math.PI * 1.85);
    else if (expr === "stern") { g.moveTo(x - s * 18, by + 9); g.lineTo(x + s * 18, by - 6); }
    else if (expr === "nervous" || expr === "pained") { g.moveTo(x - s * 18, by - 7); g.lineTo(x + s * 18, by + 7); }
    else { g.moveTo(x - s * 17, by); g.lineTo(x + s * 17, by - 3); }
    g.stroke();
  }

  const mx = fx + 4 * facing, my = headCy + 52;
  g.strokeStyle = INK; g.lineWidth = 8.5;
  if (expr === "smile") { g.beginPath(); g.arc(mx, my - 8, 17, 0.2, Math.PI - 0.2); g.stroke(); }
  else if (expr === "grin") {
    g.fillStyle = "#521d2a"; g.beginPath(); g.arc(mx, my - 4, 24, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(mx - 19, my - 4, 38, 9);
  } else if (expr === "shock") {
    g.fillStyle = "#521d2a"; g.beginPath(); g.ellipse(mx, my + 4, 18, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (expr === "o") {
    g.fillStyle = "#521d2a"; g.beginPath(); g.ellipse(mx + 4, my + 2, 11, 13, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (expr === "nervous") {
    g.beginPath();
    for (let i = 0; i <= 10; i++) {
      const px = mx - 20 + i * 4, py = my + Math.sin(i * 1.4) * 4;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    g.fillStyle = "#8fd4ff"; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.ellipse(300 + 88 * (facing || 1), headCy - 40, 8, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (expr === "pained") {
    g.fillStyle = "#ffffff"; g.fillRect(mx - 24, my - 10, 48, 18); g.strokeRect(mx - 24, my - 10, 48, 18);
    for (const k of [-10, 0, 10]) { g.beginPath(); g.moveTo(mx + k, my - 10); g.lineTo(mx + k, my + 8); g.stroke(); }
  } else if (expr === "stern") {
    g.beginPath(); g.arc(mx, my + 12, 16, Math.PI + 0.35, -0.35); g.stroke();
  } else {
    g.beginPath(); g.moveTo(mx - 14, my); g.lineTo(mx + 14, my - 2); g.stroke();
  }

  g.restore();
  g.restore();
}

function drawPropArm(g: CanvasRenderingContext2D, sx: number, sy: number, ex: number, ey: number, hx: number, hy: number) {
  g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = "round";
  g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(hx, hy, 12, 0, Math.PI * 2); g.fill();
}

class ActorCard {
  readonly mesh: THREE.Mesh;
  private mat: THREE.MeshLambertMaterial;
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  private lastKey = "";

  constructor(heightM = 2.2) {
    const c = document.createElement("canvas");
    c.width = CARD_W; c.height = CARD_H;
    this.ctx = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = cardShade(
      new THREE.MeshLambertMaterial({ map: this.tex, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide }),
    );
    const w = heightM * (CARD_W / CARD_H);
    const geo = new THREE.PlaneGeometry(w, heightM);
    geo.translate(0, heightM * 0.4875, 0);
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.layers.set(NOINK);
    this.mesh.castShadow = true;
    this.mesh.renderOrder = 1;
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

  dispose() {
    this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose();
  }
}

class ComicBurstCard {
  readonly mesh: THREE.Mesh;
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  private mat: THREE.MeshBasicMaterial;
  private lastKey = "";

  constructor(sizeM = 0.48) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    this.ctx = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, sizeM), this.mat);
    this.mesh.layers.set(NOINK);
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }

  updateBurst(kind: "none" | "snatch" | "boing" | "door", p: number, pos: V3, camPos: THREE.Vector3) {
    if (kind === "none") { this.mesh.visible = false; return; }
    this.mesh.visible = true;
    this.mesh.position.set(pos[0], pos[1], pos[2]);
    this.mesh.lookAt(camPos);
    const key = `${kind}_${Math.round(p * 20)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const g = this.ctx;
    g.clearRect(0, 0, 256, 256);
    g.save(); g.translate(128, 128); g.lineCap = "round";
    if (kind === "snatch") {
      g.strokeStyle = INK; g.lineWidth = 7 * (1 - p * 0.5);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.3;
        g.beginPath();
        g.moveTo(Math.cos(a) * (26 + p * 34), Math.sin(a) * (26 + p * 34));
        g.lineTo(Math.cos(a) * (62 + p * 48), Math.sin(a) * (62 + p * 48));
        g.stroke();
      }
      g.fillStyle = `rgba(255,250,242,${1 - p})`;
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.6;
        g.beginPath(); g.arc(Math.cos(a) * (26 + p * 42), Math.sin(a) * (26 + p * 42), 18 * (1 - p * 0.4), 0, Math.PI * 2); g.fill();
      }
    } else if (kind === "boing") {
      g.strokeStyle = INK; g.lineWidth = 6.5;
      for (const s of [-1, 1]) for (const r of [42, 66]) {
        g.beginPath(); g.arc(s * 12, 0, r + p * 14, s > 0 ? -0.55 : Math.PI - 0.55, s > 0 ? 0.55 : Math.PI + 0.55); g.stroke();
      }
    } else {
      g.strokeStyle = "#ff6b63"; g.lineWidth = 7.5;
      for (const ang of [-0.65, 0, 0.65]) {
        g.beginPath();
        g.moveTo(Math.cos(ang) * (40 + p * 16), Math.sin(ang) * (40 + p * 16));
        g.lineTo(Math.cos(ang) * (88 + p * 24), Math.sin(ang) * (88 + p * 24));
        g.stroke();
      }
    }
    g.restore();
    this.tex.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose();
  }
}

export class WindowCast {
  readonly group = new THREE.Group();
  // Proper adult scale: 2.04 m seated (head y = 1.33 m), 2.24 m standing (head y = 1.38 m)
  private passenger = new ActorCard(2.04);
  private attendant = new ActorCard(2.24);
  private bouncerOuter = new ActorCard(2.26);
  private bouncerInner = new ActorCard(2.26);
  private vfx = new ComicBurstCard(0.46);

  private readonly passSwaps = [BEATS.spotHole, BEATS.napkinShot, BEATS.napkinSnatch, BEATS.innerPoke, BEATS.innerPoke + 28, BEATS.loopReturnGlide];
  private readonly attSwaps = [BEATS.napkinSnatch, BEATS.innerPoke + 12];

  constructor() {
    this.group.add(this.passenger.mesh, this.attendant.mesh, this.bouncerOuter.mesh, this.bouncerInner.mesh, this.vfx.mesh);
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const sh = shotAt(f);
    const inCabin = sh.mode === "cabin";
    const inBouncer = sh.mode === "bouncer";

    // 1. PASSENGER (seated on forward-facing heroSeat at [0.24, 0.08, 0.56], head at y = 1.33 m right next to window)
    this.passenger.mesh.visible = inCabin;
    if (inCabin) {
      let expr: Expr = "smile";
      let look = -1;
      let headTilt = 0;
      let tilt = -3;
      let propKey = "idle";
      let drawProp: ((g: CanvasRenderingContext2D) => void) | null = null;
      let hideL = false, hideR = false;

      if (f < BEATS.spotHole - LEAD) {
        const cyc = ((f - BEATS.hookFlash) % 42 + 42) % 42;
        const lift = cyc < 18 ? glide(cyc / 18) : cyc < 26 ? 1 : 1 - glide((cyc - 26) / 14);
        const chew = cyc >= 18 && cyc < 32 ? Math.sin((cyc - 18) * 1.1) : 0;
        expr = cyc >= 18 && cyc < 28 ? "grin" : "smile";
        headTilt = chew * 2.5;
        hideR = true;
        propKey = `pr_${Math.round(lift * 24)}_${Math.round(chew * 6)}`;
        drawProp = (g) => {
          g.fillStyle = "#4f8cc9"; g.strokeStyle = INK; g.lineWidth = 6;
          g.fillRect(216, 568, 66, 74); g.strokeRect(216, 568, 66, 74);
          g.strokeStyle = "#f2c14e"; g.lineWidth = 5;
          g.beginPath(); g.moveTo(226, 594); g.lineTo(272, 594); g.stroke();
          const hx = THREE.MathUtils.lerp(282, 274, lift);
          const hy = THREE.MathUtils.lerp(572, 448, lift) + chew * 6;
          drawPropArm(g, 358, 528, 370, 568, hx, hy);
          if (lift < 0.88) {
            g.fillStyle = "#c97b32"; g.strokeStyle = INK; g.lineWidth = 4.5;
            g.beginPath(); g.ellipse(hx - 10, hy - 10, 14, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          }
        };
      } else if (f < BEATS.napkinShot - LEAD) {
        expr = "nervous"; tilt = -6; headTilt = -4;
      } else if (f < BEATS.napkinSnatch - LEAD) {
        expr = "nervous"; hideL = true;
        const wind = glide((f - (BEATS.napkinSnatch - 16)) / 8);
        const lunge = glide((f - (BEATS.napkinSnatch - 6)) / 6);
        tilt = 3 * wind - 11 * lunge;
        propKey = `nk_${Math.round(lunge * 18)}_1`;
        drawProp = (g) => {
          const hx = THREE.MathUtils.lerp(205, 86, lunge);
          const hy = THREE.MathUtils.lerp(560, 486, lunge);
          drawPropArm(g, 232, 528, 162, 558, hx, hy);
          g.fillStyle = "#faf8f2"; g.strokeStyle = INK; g.lineWidth = 5;
          g.beginPath(); g.moveTo(hx - 40, hy - 22); g.lineTo(hx + 6, hy - 34); g.lineTo(hx + 16, hy + 18); g.lineTo(hx - 30, hy + 28); g.closePath(); g.fill(); g.stroke();
        };
      } else if (f < BEATS.cutawayStart) {
        expr = "shock"; tilt = 5; headTilt = 4; hideL = true; propKey = "nk_empty";
        drawProp = (g) => drawPropArm(g, 232, 528, 178, 564, 128, 512);
      } else {
        const dt = f - BEATS.innerPoke;
        const poke = dt >= -10 && dt < 0 ? glide((dt + 10) / 10) : dt >= 0 && dt < 18 ? 1 - glide(dt / 18) : 0;
        expr = dt < -LEAD ? "neutral" : dt < 26 ? "o" : f >= BEATS.loopReturnGlide - LEAD ? "smile" : "neutral";
        tilt = -5 * poke; look = f >= BEATS.loopReturnGlide - LEAD ? -1 : dt >= 26 ? 1 : -1;
        if (poke > 0.02) {
          hideL = true; propKey = `pk_${Math.round(poke * 18)}`;
          drawProp = (g) => {
            const hx = THREE.MathUtils.lerp(205, 112, poke);
            const hy = THREE.MathUtils.lerp(562, 502, poke);
            drawPropArm(g, 235, 528, 175, 560, hx, hy);
            g.strokeStyle = INK; g.lineWidth = 8;
            g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - 24, hy - 5); g.stroke();
          };
        }
      }

      const blink = lidAt(f, 11, this.passSwaps);
      this.passenger.faceCamera(cam.position, [PASS_EYE[0], 0.08, PASS_EYE[2]]);
      this.passenger.paint(`p_${expr}_${look}_${Math.round(blink * 2)}_${Math.round(tilt)}_${Math.round(headTilt)}_${propKey}`, (g) => {
        drawBeanCharacter(g, PASSENGER, { expr, facing: -1, look, blink, tilt, headTilt, hideLeftArm: hideL, hideRightArm: hideR });
        if (drawProp) drawProp(g);
      });
    }

    // 2. FLIGHT ATTENDANT (standing in aisle right beside passenger, facing left toward passenger/window)
    const showAtt = inCabin && (f >= BEATS.napkinShot || f >= BEATS.payoffReassemble);
    this.attendant.mesh.visible = showAtt;
    if (showAtt) {
      const isPayoff = f >= BEATS.payoffReassemble;
      const snatched = f >= BEATS.napkinSnatch;
      const reach = isPayoff ? 0 : snatched ? 1 : f >= BEATS.napkinSnatch - 4 ? 0.18 : 0;
      const expr: Expr = isPayoff || snatched ? "stern" : "neutral";
      const blink = lidAt(f, 23, this.attSwaps);
      this.attendant.faceCamera(cam.position, [ATT_EYE[0], 0.0, ATT_EYE[2]]);
      this.attendant.paint(`a_${expr}_${Math.round(blink * 2)}_${Math.round(reach * 10)}_${isPayoff ? 1 : 0}`, (g) => {
        drawBeanCharacter(g, ATTENDANT, {
          expr, facing: -1, look: -1, blink, tilt: snatched && !isPayoff ? -4 : 2, headTilt: 0,
          hideLeftArm: true, hideRightArm: isPayoff,
        });
        if (isPayoff) {
          g.strokeStyle = INK; g.lineWidth = 13;
          g.beginPath(); g.moveTo(226, 540); g.lineTo(334, 566); g.lineTo(374, 548); g.stroke();
          g.beginPath(); g.moveTo(374, 540); g.lineTo(266, 568); g.lineTo(226, 550); g.stroke();
        } else {
          // Left arm reaches left across frame to snatch napkin cleanly
          const hx = THREE.MathUtils.lerp(222, 76, reach);
          const hy = THREE.MathUtils.lerp(568, 492, reach);
          drawPropArm(g, 244, 526, 156, 548, hx, hy);
          if (snatched) {
            g.fillStyle = "#faf8f2"; g.strokeStyle = INK; g.lineWidth = 5;
            g.beginPath(); g.moveTo(hx - 38, hy - 22); g.lineTo(hx + 8, hy - 32); g.lineTo(hx + 16, hy + 18); g.lineTo(hx - 28, hy + 28); g.closePath(); g.fill(); g.stroke();
          }
        }
      });
    }

    // 3. BOUNCER DUO (Shot 7 — both centered inside 9:16 frame beside bulging red club door)
    this.bouncerOuter.mesh.visible = inBouncer;
    this.bouncerInner.mesh.visible = inBouncer;
    if (inBouncer) {
      const slam = ((f - BEATS.bouncerCut) % 18 + 18) % 18;
      const strain = slam < 6 ? Math.sin((slam / 6) * Math.PI) : 0;

      const drawShades = (g: CanvasRenderingContext2D) => {
        const fx = 282, ey = 398;
        g.fillStyle = "#171422"; g.strokeStyle = INK; g.lineWidth = 5;
        g.fillRect(fx - 64, ey - 16, 54, 30); g.fillRect(fx + 10, ey - 16, 54, 30);
        g.beginPath(); g.moveTo(fx - 10, ey - 6); g.lineTo(fx + 10, ey - 6); g.stroke();
        g.strokeStyle = "#ffffff"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(fx - 52, ey - 8); g.lineTo(fx - 36, ey + 6);
        g.moveTo(fx + 22, ey - 8); g.lineTo(fx + 38, ey + 6); g.stroke();
      };

      this.bouncerOuter.faceCamera(cam.position, [BOUNCER_STAGE[0] - 0.36 + strain * 0.04, 0, BOUNCER_STAGE[2]]);
      this.bouncerOuter.paint(`b1_${Math.round(strain * 10)}`, (g) => {
        drawBeanCharacter(g, BOUNCER, { expr: "pained", facing: -1, look: -1, blink: 0, tilt: -8 + strain * 4, headTilt: -3, hideLeftArm: true, hideRightArm: true });
        drawShades(g);
        const px = 110 - strain * 14;
        drawPropArm(g, 224, 520, 168, 535, px, 498);
        drawPropArm(g, 336, 540, 222, 566, px + 8, 548);
      });

      const b2Blink = lidAt(f, 57);
      this.bouncerInner.faceCamera(cam.position, [BOUNCER_STAGE[0] + 0.42, 0, BOUNCER_STAGE[2] + 0.14]);
      this.bouncerInner.paint(`b2_${Math.round(b2Blink * 2)}`, (g) => {
        drawBeanCharacter(g, BOUNCER, { expr: "smile", facing: -1, look: -1, blink: b2Blink, tilt: 3, headTilt: 2, hideLeftArm: true, hideRightArm: true });
        drawShades(g);
        g.strokeStyle = INK; g.lineWidth = 14;
        g.beginPath(); g.moveTo(212, 538); g.lineTo(334, 568); g.lineTo(382, 546); g.stroke();
        g.beginPath(); g.moveTo(388, 538); g.lineTo(266, 570); g.lineTo(218, 548); g.stroke();
      });
    }

    // 4. 2D COMIC VFX BURSTS
    const snatchDt = f - BEATS.napkinSnatch;
    const pokeDt = f - BEATS.innerPoke;
    if (snatchDt >= 0 && snatchDt < 6) {
      this.vfx.updateBurst("snatch", snatchDt / 5, [0.16, 1.25, 0.42], cam.position);
    } else if (pokeDt >= 0 && pokeDt < 14) {
      this.vfx.updateBurst("boing", clamp01(pokeDt / 13), [WIN[0] + 0.04, WIN[1], WIN[2] + 0.14], cam.position);
    } else if (inBouncer && ((f - BEATS.bouncerCut) % 18) < 6) {
      this.vfx.updateBurst("door", ((f - BEATS.bouncerCut) % 18) / 5, [BOUNCER_STAGE[0] - 0.72, 1.38, BOUNCER_STAGE[2] + 0.14], cam.position);
    } else {
      this.vfx.updateBurst("none", 0, [0, 0, 0], cam.position);
    }
  }

  dispose() {
    this.passenger.dispose(); this.attendant.dispose();
    this.bouncerOuter.dispose(); this.bouncerInner.dispose(); this.vfx.dispose();
  }
}

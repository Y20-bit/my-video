// SkinnyHouseShort – Expressive 2D cartoon cast on front sidewalk (z = -5.3 to -5.5).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, Outfit, Expr, FrontOpts, SideOpts,
  fxBurst, fxPuff, fxStars, fxCreak, fxCoin, fxShadow, fxContact,
} from "./toon";
import { FPS, SHOTS, SKINNY_X, clamp01, skinnyBuildAt } from "./story";
import { LightName } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

export const GREEDY: Outfit = {
  jacket: "#6b325c", pants: "#2d2a3d", boots: "#241a18",
  hat: "hair", hair: "#2e1a0e", moustache: "#2e1a0e",
  buttons: "#d9b46c", skin: "#f5c9a0", build: "stout",
};
export const SOLDIER: Outfit = {
  jacket: "#3d5578", pants: "#333c4f", boots: "#262018",
  hat: "cap", cap: "#2f415e",
  buttons: "#d9b856", skin: "#ffe2c2",
};

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};

export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r); return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g)); e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh); ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat  = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number]; };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.4 ? [1800, 3000, 3.0] : d < 6.8 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "day";
const sunOf = (root: THREE.Object3D) => { let s: THREE.DirectionalLight | null = null; root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; }); return s as THREE.DirectionalLight | null; };
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r); if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s; if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

const CONTACT: Record<LightName, [number, number, number]> = {
  day:    [0.2, 0.21, 0.33],
  golden: [0.24, 0.2, 0.33],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME !== "golden") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, cx2 = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * cx2, y: y + 0.018, z: z + oz * cx2, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME] ?? CONTACT.day, k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

const fxSweat = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#9fd8ff"; g.beginPath();
  g.moveTo(80, 18); g.bezierCurveTo(132, 82, 140, 126, 80, 172); g.bezierCurveTo(20, 126, 28, 82, 80, 18); g.closePath(); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 9; g.stroke();
  g.fillStyle = "rgba(255,255,255,0.72)"; g.beginPath(); g.ellipse(60, 72, 14, 24, -0.4, 0, Math.PI * 2); g.fill();
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  const tLocal = Math.max(0, t - s.a / FPS);
  const sDur = Math.max(0.5, (s.b - s.a) / FPS);
  LNAME = s.light;
  findSun(cam, SUN);

  const greedy: Who  = { i: 1, o: GREEDY,  okey: "greedy" };
  const soldier: Who = { i: 2, o: SOLDIER, okey: "soldier" };
  const Y0 = 0.14;

  if (id === 1) {
    out.places.push(person(cam, greedy, -1.2, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "pained", facing: 1, tilt: -3, blink: lidAt(t, 1) }, {}));
    blob(out, -1.2, Y0, -5.4);
    out.places.push(person(cam, soldier, 1.15, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "grin", facing: -1, prop: "coffee", headTilt: 4, blink: lidAt(t, 2) }, {}));
    blob(out, 1.15, Y0, -5.4);
    const cu = q((t * 1.6) % 1, 20);
    out.fx.push({ key: `creak1|${cu}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, cu), x: -1.2, y: 2.38, z: -5.4, w: 0.72, h: 0.72 });
  }

  if (id === 2) {
    const ph = (t * 0.72) % 1;
    out.places.push(person(cam, greedy, -2.3 + tLocal * 0.18, Y0, -5.3, { side: false, mirror: false },
      { mode: "stroll", phase: ph, expr: "smile", facing: 1, blink: lidAt(t, 1) }, {}));
    blob(out, -2.3 + tLocal * 0.18, Y0, -5.3);
    out.places.push(person(cam, soldier, 0.2 - tLocal * 0.15, Y0, -5.3, { side: false, mirror: false },
      { mode: "stroll", phase: ph + 0.5, expr: "relief", facing: -1, blink: lidAt(t, 2) }, {}));
    blob(out, 0.2 - tLocal * 0.15, Y0, -5.3);
  }

  if (id === 3) {
    const ph = (t * 0.95) % 1;
    const sx = SKINNY_X + tLocal * 1.15;
    out.places.push(person(cam, soldier, sx, Y0, -5.5, { side: true, mirror: false },
      {}, { mode: "march", phase: ph, expr: "stern", blink: lidAt(t, 2) }));
    blob(out, sx, Y0, -5.5);
    out.places.push(person(cam, greedy, -2.1, Y0, -5.3, { side: false, mirror: false },
      { mode: "stand", expr: "grin", facing: 1, wave: Math.sin(t * 5) * 0.6, headTilt: -4, blink: lidAt(t, 1) }, {}));
    blob(out, -2.1, Y0, -5.3);
  }

  if (id === 4) {
    const afterSlam = tLocal > sDur * 0.36;
    out.places.push(person(cam, greedy, -1.6, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: afterSlam ? "laugh" : "grin", facing: 1, prop: afterSlam ? "wideArms" : null, tilt: afterSlam ? Math.sin(t * 9) * 2.5 : 0, blink: lidAt(t, 1) }, {}));
    blob(out, -1.6, Y0, -5.4);

    if (tLocal > sDur * 0.34 && tLocal < sDur * 0.72) {
      for (let k = 0; k < 4; k++) {
        const u = q(((tLocal - sDur * 0.34) * 1.3 + k * 0.25) % 1, 20);
        out.fx.push({ key: `mdust|${u}|${k}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x: -7.2 + k * 2.3, y: 0.55 + u * 0.4, z: -4.7, w: 1.5, h: 1.5, soft: true });
      }
    }
  }

  if (id === 5) {
    const soldierExpr: Expr = tLocal < sDur * 0.45 ? "shock" : "stern";
    out.places.push(person(cam, greedy, -1.6, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "laugh", facing: 1, prop: "wideArms", tilt: Math.sin(t * 10) * 3, blink: lidAt(t, 1) }, {}));
    blob(out, -1.6, Y0, -5.4);
    out.places.push(person(cam, soldier, SKINNY_X - 0.1, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: soldierExpr, facing: -1, headTilt: soldierExpr === "stern" ? -3 : 3, blink: lidAt(t, 2) }, {}));
    blob(out, SKINNY_X - 0.1, Y0, -5.4);

    if (tLocal < 1.5) {
      const u = q(tLocal / 1.5, 24);
      out.fx.push({ key: `laugh|${u}`, cw: 420, ch: 420, draw: (p) => fxBurst(p, u, "#ffd84a"), x: -1.6, y: 2.35, z: -5.4, w: 1.35, h: 1.35 });
    }
  }

  if (id === 6) {
    const p = tLocal / sDur;
    const expr: Expr = p < 0.34 ? "neutral" : p < 0.67 ? "stern" : "grin";
    const headTilt = p < 0.34 ? 0 : p < 0.67 ? -4 : 5;
    out.places.push(person(cam, soldier, SKINNY_X - 0.1, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr, facing: 0, headTilt, blink: lidAt(t, 2) }, {}));
    blob(out, SKINNY_X - 0.1, Y0, -5.4);
    if (p >= 0.67) {
      const u = q(((p - 0.67) * 3) % 1, 20);
      out.fx.push({ key: `idea|${u}`, cw: 420, ch: 210, draw: (p2) => fxStars(p2, u), x: SKINNY_X + 0.35, y: 2.25, z: -5.4, w: 0.75, h: 0.38 });
    }
  }

  if (id === 7) {
    const bp = skinnyBuildAt(t, id);
    out.places.push(person(cam, soldier, SKINNY_X + 0.65, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "grin", facing: -1, headTilt: 4, blink: lidAt(t, 2) }, {}));
    blob(out, SKINNY_X + 0.65, Y0, -5.4);

    const greedyExpr: Expr = bp < 0.45 ? "nervous" : "shock";
    out.places.push(person(cam, greedy, -2.0, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: greedyExpr, facing: 1, tilt: -3, blink: lidAt(t, 1) }, {}));
    blob(out, -2.0, Y0, -5.4);

    const dropOff = ((t * 1.4) % 1) * 0.16;
    out.fx.push({ key: "sweat", cw: 160, ch: 200, draw: fxSweat, x: -1.48, y: 2.15 - dropOff, z: -5.4, w: 0.26, h: 0.32 });

    if (bp > 0.04) {
      const u = q((t * 1.6) % 1, 24);
      const topY = Math.min(12.2, bp * 12.4) + 0.3;
      out.fx.push({ key: `bspark|${u}`, cw: 420, ch: 210, draw: (p2) => fxStars(p2, u), x: SKINNY_X, y: topY, z: -4.1, w: 1.15, h: 0.58 });
      out.fx.push({ key: `bdust|${u}`, cw: 300, ch: 300, draw: (p2) => fxPuff(p2, u), x: SKINNY_X, y: Math.max(0.5, topY - 1.5), z: -4.2, w: 1.4, h: 1.4, soft: true });
    }
  }

  if (id === 8) {
    out.places.push(person(cam, greedy, -1.65, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "pained", facing: 1, tilt: -4, blink: lidAt(t, 1) }, {}));
    blob(out, -1.65, Y0, -5.4);

    out.places.push(person(cam, soldier, 0.95, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "smile_closed", facing: -1, prop: "coffee", headTilt: 5, blink: lidAt(t, 2) }, {}));
    blob(out, 0.95, Y0, -5.4);

    const cu = q((t * 1.8) % 1, 20);
    out.fx.push({ key: `creak8|${cu}`, cw: 300, ch: 300, draw: (p2) => fxCreak(p2, cu), x: -1.65, y: 2.38, z: -5.4, w: 0.8, h: 0.8 });
  }

  if (id === 9) {
    out.places.push(person(cam, soldier, SKINNY_X - 0.1, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "grin", facing: 0, prop: "coffee", headTilt: 4, blink: lidAt(t, 2) }, {}));
    blob(out, SKINNY_X - 0.1, Y0, -5.4);

    out.places.push(person(cam, greedy, -2.0, Y0, -5.4, { side: false, mirror: false },
      { mode: "stand", expr: "pained", facing: 1, blink: lidAt(t, 1) }, {}));
    blob(out, -2.0, Y0, -5.4);

    const u = q((t * 0.95) % 1, 24);
    out.fx.push({ key: `gspark|${u}`, cw: 420, ch: 210, draw: (p2) => fxStars(p2, u), x: SKINNY_X + 1.45, y: 2.15, z: -4.95, w: 1.05, h: 0.52 });
    for (let k = 0; k < 2; k++) {
      const cp = q(((t * 1.1) + k * 0.5) % 1, 24);
      const cx = SKINNY_X + (k === 0 ? 0.65 : 2.25);
      const cy = 2.05 + Math.sin(t * 4 + k * 2.5) * 0.16;
      out.fx.push({ key: `coin|${cp}`, cw: 180, ch: 180, draw: (p2) => fxCoin(p2, cp), x: cx, y: cy, z: -4.95, w: 0.42, h: 0.42 });
    }
  }

  return out;
};

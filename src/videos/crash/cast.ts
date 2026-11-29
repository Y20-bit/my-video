// Cast & 2D effect cards for the crash short (all placed on NOINK via Actor/Fx, lit by cardShade).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, LEO, EAGLEMAN, VOLUNTEER, OBSERVER,
  fxBurst, fxPuff, fxStars, fxCreak, fxCoffeeDrop, fxCoin, fxCoffeeMug, fxChrono, fxPulseRing,
  fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, SHOTS, SNAP, DROP_LAND, TEXAS, MIND, ALBUM, V3,
  carTau, carPoseAt, vanPoseAt, dropYAt, clamp01,
} from "./story";
import { LightName } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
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
    this.reqs.push(r);
    return r;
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
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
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
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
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

export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void;
  x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
};
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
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
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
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
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.16, 0.18, 0.34],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME !== "golden") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

const coffeePuddle = (p: Pen) => {
  p.ell(150, 75, 120, 48, "#6e3d20", 8);
  p.ell(115, 62, 42, 14, "#a86c42", 0);
};

/** Everything with a face or 2D effect card in shot `id` at time `t`. */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const leo: Who = { i: 1, o: LEO, okey: "leo" };
  const eag: Who = { i: 2, o: EAGLEMAN, okey: "eag" };
  const vol: Who = { i: 3, o: VOLUNTEER, okey: "vol" };
  const obs: Who = { i: 4, o: OBSERVER, okey: "obs" };

  if (s.zone === "town") {
    const tau = carTau(id, t);
    const cp = carPoseAt(tau);
    const vp = vanPoseAt(tau);
    const cosY = Math.cos(cp.yaw), sinY = Math.sin(cp.yaw);
    const toWorld = (lx: number, ly: number, lz: number): V3 => [
      cp.x + lx * cosY + lz * sinY,
      ly,
      cp.z - lx * sinY + lz * cosY,
    ];

    if (id <= 6) {
      // Leo seated inside the hatchback driver's seat
      const [lx, ly, lz] = toWorld(0.32, 0.34, -0.15);
      const expr: Expr = id === 2 ? "smile" : "shock";
      const prop = id === 2 ? "coffee" : null;
      out.places.push(person(cam, leo, lx, ly, lz, { side: false, mirror: false }, { mode: "sit", expr, prop, blink: lidAt(t, 1), tilt: id === 4 ? -6 : 0 }, {}, 0.78));

      // Floating coffee mug, droplets, and spinning coins during Hook (1) & Slow-Mo Stretch (4, 5)
      if (id === 1 || id === 4 || id === 5) {
        const lift = id === 1 ? 0.65 : id === 4 ? clamp01((t - 10.6) / 2.2) * 0.45 : 0.45 + 0.35 * clamp01((t - 13.17) / 4.2);
        const [mx, my, mz] = toWorld(0.15, 1.15 + lift * 0.35, 0.45 + lift * 0.25);
        out.fx.push({ key: "mug", cw: 240, ch: 240, draw: fxCoffeeMug, x: mx, y: my, z: mz, w: 0.28, h: 0.28, rot: -0.45 * lift });
        for (let k = 0; k < 10; k++) {
          const dx = -0.35 + hh(k, 1) * 0.75, dy = 1.2 + lift * (0.18 + hh(k, 2) * 0.42), dz = 0.25 + hh(k, 3) * 0.65;
          const [wx, wy, wz] = toWorld(dx, dy, dz);
          const sc = 0.08 + hh(k, 4) * 0.06;
          out.fx.push({ key: "drop", cw: 180, ch: 220, draw: fxCoffeeDrop, x: wx, y: wy, z: wz, w: sc, h: sc * 1.22, rot: (hh(k, 5) - 0.5) * 0.6 });
        }
        for (let k = 0; k < 5; k++) {
          const dx = -0.28 + hh(k, 8) * 0.62, dy = 1.15 + lift * (0.2 + hh(k, 9) * 0.38), dz = 0.1 + hh(k, 10) * 0.65;
          const [wx, wy, wz] = toWorld(dx, dy, dz);
          const ph = q((t * (id === 5 ? 0.45 : 0.15) + k * 0.23) % 1, 24);
          out.fx.push({ key: `coin|${ph}`, cw: 180, ch: 180, draw: (p) => fxCoin(p, ph), x: wx, y: wy, z: wz, w: 0.11, h: 0.11, rot: hh(k, 11) * 0.8 });
        }
      }

      // Tire dust puffs behind moving van (shot 3) & screeching car (shot 4)
      if (id === 3) {
        for (let k = 0; k < 3; k++) {
          const u = q(((t * 1.4 + k * 0.33) % 1), 20);
          out.fx.push({ key: `puff|${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x: vp.x - 1.9 - u * 1.5, y: 0.35 + u * 0.35, z: vp.z + (k % 2 ? 0.9 : -0.9), w: 1.1, h: 1.1, soft: true });
        }
      }
      if (id === 4) {
        for (let k = 0; k < 3; k++) {
          const u = q(((t * 1.1 + k * 0.3) % 1), 20);
          const [wx, wy, wz] = toWorld(k % 2 ? -0.85 : 0.85, 0.3 + u * 0.25, -1.1 - u * 1.2);
          out.fx.push({ key: `puff|${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x: wx, y: wy, z: wz, w: 0.95, h: 0.95, soft: true });
        }
      }

      // Crunch impact star burst at SNAP
      if (id === 6 && tau >= SNAP && tau < SNAP + 0.45) {
        const u = q((tau - SNAP) / 0.45, 30);
        out.fx.push({ key: `burst|${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u), x: 4.9, y: 1.15, z: 5.05, w: 1.6, h: 1.6 });
      }
    }

    if (id === 7) {
      // Leo standing on the sidewalk beside the unscathed lamppost, pointing at his watch
      const late = t > 21.4;
      const fo: FrontOpts = {
        mode: "stand", expr: late ? "nervous" : "relief", prop: late ? "watch" : null,
        facing: late ? 1 : -1, blink: lidAt(t, 1),
      };
      out.places.push(person(cam, leo, 6.35, 0.14, 4.4, { side: false, mirror: false }, fo, {}));
      blob(out, 6.35, 0.14, 4.4);
      if (late) {
        const u = q((t * 0.9) % 1, 24);
        out.fx.push({ key: `stars|${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x: 6.35, y: 2.25, z: 4.4, w: 0.72, h: 0.36 });
      }
    }

    if (id === 12) {
      // Callback twist: Leo sitting glumly on the curb while coffee puddle gleams beside the car
      out.places.push(person(cam, leo, 6.25, 0.14, 3.9, { side: false, mirror: false }, { mode: "sit", expr: "pained", blink: lidAt(t, 1), headTilt: -6 }, {}));
      blob(out, 6.25, 0.14, 3.9);
      out.fx.push({ key: "cpuddle", cw: 300, ch: 150, draw: coffeePuddle, x: 4.65, y: 0.03, z: 3.15, w: 1.15, h: 0.58, flat: true });
      out.fx.push({ key: "mug", cw: 240, ch: 240, draw: fxCoffeeMug, x: 4.85, y: 0.22, z: 3.35, w: 0.24, h: 0.24, rot: 1.9 });
    }
  }

  if (s.zone === "texas") {
    if (id === 8) {
      // Eagleman strapping wrist chronometer onto nervous volunteer in front of Texas SCAD tower
      out.places.push(person(cam, eag, TEXAS[0] - 0.65, 0, -9.2, { side: false, mirror: false }, { mode: "stand", expr: "smile", prop: "watch", facing: 1, blink: lidAt(t, 2) }, {}));
      blob(out, TEXAS[0] - 0.65, 0, -9.2);
      out.places.push(person(cam, vol, TEXAS[0] + 0.65, 0, -9.2, { side: false, mirror: false }, { mode: "stand", expr: "nervous", facing: -1, blink: lidAt(t, 3) }, {}));
      blob(out, TEXAS[0] + 0.65, 0, -9.2);
    }
    if (id === 9) {
      if (t < 34.17) {
        // Mid-air free fall from 28 m -> 2.6 m safety net
        const y = dropYAt(t);
        const landed = t >= DROP_LAND;
        out.places.push(person(cam, vol, TEXAS[0], y, 0, { side: false, mirror: false }, {
          mode: landed ? "sit" : "fall",
          expr: landed ? "dazed" : "shock",
          tilt: landed ? 0 : Math.sin(t * 9) * 10,
          blink: lidAt(t, 3),
        }, {}));
        // Close-up flickering wrist chronometer during the first drop key (860..940 f)
        if (t < 31.33) {
          const ph = q((t * 4.5) % 1, 20);
          out.fx.push({ key: `chrono|${ph}`, cw: 420, ch: 300, draw: (p) => fxChrono(p, ph), x: TEXAS[0] - 0.45, y: y + 1.15, z: -0.95, w: 0.68, h: 0.48, rot: -0.14 });
        }
        if (landed && t < DROP_LAND + 0.45) {
          const u = q((t - DROP_LAND) / 0.45, 24);
          out.fx.push({ key: `netburst|${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffe6a0"), x: TEXAS[0], y: 2.65, z: -0.4, w: 2.2, h: 2.2 });
        }
      } else {
        // Post-drop on grass: Volunteer exaggerates fall duration ("36% longer") while Observer checks watch
        out.places.push(person(cam, vol, TEXAS[0] - 0.55, 0, -10.2, { side: false, mirror: false }, { mode: "stand", expr: "dazed", prop: "wideArms", facing: 1, blink: lidAt(t, 3) }, {}));
        blob(out, TEXAS[0] - 0.55, 0, -10.2);
        const u = q((t * 0.85) % 1, 24);
        out.fx.push({ key: `vstars|${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x: TEXAS[0] - 0.55, y: 2.15, z: -10.2, w: 0.72, h: 0.36 });
        out.places.push(person(cam, obs, TEXAS[0] + 0.85, 0, -10.2, { side: false, mirror: false }, { mode: "stand", expr: "neutral", prop: "watch", facing: -1, blink: lidAt(t, 4) }, {}));
        blob(out, TEXAS[0] + 0.85, 0, -10.2);
      }
    }
  }

  if (s.zone === "brain") {
    // Amygdala ringing pulse waves + creak ticks around glowing core inside brain dome
    for (let k = 0; k < 3; k++) {
      const u = q(((t * 0.9 + k * 0.33) % 1), 24);
      out.fx.push({ key: `pring|${u}`, cw: 400, ch: 400, draw: (p) => fxPulseRing(p, u), x: MIND[0], y: 2.55, z: -0.25, w: 2.8, h: 2.8, soft: true });
    }
    const cu = q((t * 1.4) % 1, 24);
    out.fx.push({ key: `bcreak|${cu}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, cu), x: MIND[0] + 0.95, y: 3.35, z: -0.2, w: 0.9, h: 0.9, rot: 0.5 });
    out.places.push(person(cam, leo, MIND[0] - 2.35, 0, -1.5, { side: false, mirror: false }, { mode: "stand", expr: "shock", facing: 1, blink: lidAt(t, 1) }, {}));
    blob(out, MIND[0] - 2.35, 0, -1.5);
  }

  if (s.zone === "album") {
    // Mini-Leo flipping frantically beside the towering Polaroid memory stack
    const flip = clamp01((t - 53.5) / 4.5);
    const pose = q(0.5 + 0.5 * Math.sin(t * 10), 20);
    out.places.push(person(cam, leo, ALBUM[0] + 2.25, 0, ALBUM[2] - 0.1, { side: true, mirror: true }, {}, { mode: flip > 0 ? "push" : "stand", pose, expr: flip > 0 ? "dazed" : "shock", blink: lidAt(t, 1) }, 0.85));
    blob(out, ALBUM[0] + 2.25, 0, ALBUM[2] - 0.1, 0.85);
    if (flip > 0.2) {
      const u = q((t * 1.1) % 1, 24);
      out.fx.push({ key: `astars|${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x: ALBUM[0] + 2.25, y: 1.9, z: ALBUM[2] - 0.1, w: 0.65, h: 0.32 });
    }
  }

  return out;
};

export { FPS };

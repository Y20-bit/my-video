import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, OUTFITS, Role, CharacterPose, Expr, FrontOpts, SideOpts,
  fxSweatDrop, fxSweatSplat, fxBurst, fxSpookyEyes, fxSleepBreath, fxShadow, fxContact,
} from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { LightMode } from "./lights";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };

const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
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
    for (const r of this.reqs) {
      const l = want.get(r.key);
      if (l) l.push(r);
      else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 2;
  return new THREE.CanvasTexture(c);
})();

export const SU = 0.00192; // 1000 design units = 1.92 m (adult ~1.72 m tall)
const BODY = (() => {
  const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
  g.translate(0, (975 - 500) * SU, 0);
  return g;
})();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  dmat: THREE.MeshDepthMaterial;
  r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
    };
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ";
    this.mesh.renderOrder = 1;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() {
    const t = this.r?.tex;
    if (t) {
      this.mat.map = t;
      this.dmat.map = t;
    }
  }
}

export class Fx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  soft: THREE.MeshBasicMaterial;
  blob: THREE.MeshBasicMaterial;
  r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t;
      this.mesh.material = this.blob;
      this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t;
      this.soft.map = t;
      this.mesh.renderOrder = 2;
    }
  }
}

const hh = (i: number, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const q = (v: number, n = 60) => Math.round(v * n) / n;
const LID = [0.5, 1, 1, 0.5];

/** 4-frame shaped blinks every 0.7-2.2 s + on expression swaps (characters.md) */
export function lidAt(f: number, actorSeed: number, swaps: readonly number[] = []): number {
  for (const fs of swaps) {
    const k = f - (fs - 2) + 1;
    if (k >= 0 && k < 4) return LID[k];
  }
  let s = Math.round(-45 * hh(actorSeed, 9));
  for (let n = 0; s <= f && n < 200; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(21 + 45 * hh(actorSeed * 31 + n, 13));
  }
  return 0;
}

const tier = (d: number): [number, number, number] =>
  d < 3.0 ? [1200, 2000, 2.0] : d < 6.5 ? [720, 1200, 1.2] : [420, 700, 0.7];

const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

export interface ActorSpec {
  role: Role;
  x: number;
  y: number;
  z: number;
  side?: boolean;
  mirror?: boolean;
  yawOffset?: number;
  pitch?: number;
  roll?: number;
  scale?: number;
  pose: CharacterPose;
  expr: Expr;
  phase?: number;
  look?: number;
  lookY?: number;
  blink?: number;
  tilt?: number;
  headTilt?: number;
  armPose?: number;
  sweat?: boolean;
  phoneGlow?: boolean;
  splatHead?: boolean;
  contactShadow?: boolean;
  castShadow?: boolean;
}

export interface FxSpec {
  key: string;
  cw: number;
  ch: number;
  draw: (p: Pen) => void;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  flat?: boolean;
  rot?: number;
  soft?: boolean;
}

export function setCardPixelScale(height: number) {
  CARD_K.uPx.value = height / 1920;
}

const CONTACT_COL: Record<LightMode, string> = {
  night: "#2b325e",
  doom: "#36204a",
  day: "#4a4e73",
};

export function stageActors(
  pool: Pool,
  actors: Actor[],
  fxs: Fx[],
  specs: ActorSpec[],
  fxSpecs: FxSpec[],
  camPos: THREE.Vector3,
  camRight: THREE.Vector3,
  sunDir: THREE.Vector3,
  lightMode: LightMode
) {
  const tmp = new THREE.Vector3();
  const allFx: FxSpec[] = [...fxSpecs];

  const light2D = (mirror: boolean) => {
    const sx = sunDir.dot(camRight) * (mirror ? -1 : 1), sy = -sunDir.y;
    return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
  };

  for (let i = 0; i < actors.length; i++) {
    const a = actors[i];
    const sp = specs[i];
    if (!sp) {
      a.mesh.visible = false;
      continue;
    }
    const sc = sp.scale ?? 1;
    const d = camPos.distanceTo(tmp.set(sp.x, sp.y + 1.0, sp.z)) / sc;
    const [w, h, k] = tier(d);
    const outfit = OUTFITS[sp.role];
    const seed = sp.role === "hero" ? 3 : sp.role === "mom" ? 5 : 7;
    const mirror = !!sp.side && !!sp.mirror;
    const light = light2D(mirror);

    let key: string;
    let drawFn: (p: Pen) => void;
    if (sp.side) {
      const sidePose =
        sp.pose === "sprint" || sp.pose === "walk" || sp.pose === "carryBat" || sp.pose === "carryBox"
          ? sp.pose
          : "stand";
      const so: SideOpts = {
        pose: sidePose,
        phase: sp.phase ?? 0,
        expr: sp.expr,
        blink: sp.blink ?? 0,
        stomp: 1.15,
        stride: 1.0,
        light,
        seed,
        sweat: sp.sweat,
      };
      key = `S|${sp.role}|${fkey(so)}`;
      drawFn = (p) => bodySide(p, outfit, so);
    } else {
      const fo: FrontOpts = {
        pose: sp.pose,
        phase: sp.phase ?? 0,
        expr: sp.expr,
        look: sp.look ?? 0,
        lookY: sp.lookY ?? 0,
        blink: sp.blink ?? 0,
        tilt: sp.tilt ?? 0,
        headTilt: sp.headTilt ?? 0,
        armPose: sp.armPose ?? 0,
        light,
        facing: sp.role === "hero" ? 1 : sp.role === "mom" ? -1 : 0,
        seed,
        sweat: sp.sweat,
        phoneGlow: sp.phoneGlow,
        splatHead: sp.splatHead,
      };
      key = `F|${sp.role}|${fkey(fo)}`;
      drawFn = (p) => bodyFront(p, outfit, fo);
    }

    a.r = pool.req(key, w, h, k, drawFn);
    a.mesh.visible = true;
    a.mesh.position.set(sp.x, sp.y, sp.z);
    const yaw = Math.atan2(camPos.x - sp.x, camPos.z - sp.z) + (sp.yawOffset ?? 0);
    a.mesh.rotation.set(sp.pitch ?? 0, yaw, sp.roll ?? 0);
    a.mesh.scale.set((mirror ? -1 : 1) * sc, sc, sc);
    a.mesh.castShadow = sp.castShadow ?? true;

    if (sp.contactShadow !== false) {
      const cc = CONTACT_COL[lightMode];
      const hl = Math.hypot(sunDir.x, sunDir.z) || 1;
      const ox = -sunDir.x / hl, oz = -sunDir.z / hl;
      const rot = Math.atan2(-ox, -oz);
      allFx.push({
        key: `blob|contact|${cc}`,
        cw: 128, ch: 128,
        draw: (p) => fxContact(p, cc),
        x: sp.x + ox * 0.04, y: sp.y + 0.015, z: sp.z + oz * 0.04,
        w: 0.52 * sc, h: 0.40 * sc, flat: true, rot,
      });
      allFx.push({
        key: `blob|shadow|${cc}`,
        cw: 128, ch: 256,
        draw: (p) => fxShadow(p, cc),
        x: sp.x + ox * 0.35 * sc, y: sp.y + 0.012, z: sp.z + oz * 0.35 * sc,
        w: 0.65 * sc, h: 1.25 * sc, flat: true, rot,
      });
    }
  }

  for (let i = 0; i < fxs.length; i++) {
    const fx = fxs[i];
    const sp = allFx[i];
    if (!sp) {
      fx.mesh.visible = false;
      continue;
    }
    fx.r = pool.req(sp.key, sp.cw, sp.ch, 1, sp.draw);
    fx.use(!!sp.soft);
    fx.mesh.visible = true;
    fx.mesh.position.set(sp.x, sp.y, sp.z);
    fx.mesh.scale.set(sp.w, sp.h, 1);
    if (sp.flat) {
      fx.mesh.rotation.set(-Math.PI / 2, sp.rot ?? 0, 0);
      fx.mesh.rotation.order = "YXZ";
    } else {
      fx.mesh.rotation.set(0, Math.atan2(camPos.x - sp.x, camPos.z - sp.z), sp.rot ?? 0);
      fx.mesh.rotation.order = "YXZ";
    }
  }

  pool.flush();
  for (const a of actors) if (a.mesh.visible) a.bind();
  for (const fx of fxs) if (fx.mesh.visible) fx.bind();
}

export { fxSweatDrop, fxSweatSplat, fxBurst, fxSpookyEyes, fxSleepBreath };

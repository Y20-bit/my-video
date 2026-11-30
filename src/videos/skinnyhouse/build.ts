// SkinnyHouseShort – 1860s Boston street, picket-fenced yard, Greedy Mansion + 6 giant east windows,
// 6:1 razor-thin 4-story brick Skinny House + scaffolding, gas lamps, and $1,000,000+ SOLD sign.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MANSION_X, SKINNY_X } from "./story";
import {
  brick, beamHD, stoneHD, roofHD, facadeHD, grassHD, sidewalkHD, texasGroundHD, ctex, rng, rep,
} from "./paint";
import { twoTone } from "./shade";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(make())); mats.set(key, m); }
  return m;
};

const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};
export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};
const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};
export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z], [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

export type Ray = { o: THREE.Vector3; d: THREE.Vector3; len: number; core: boolean };
let sight: Ray[] = [];
const inTheWay = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, coreOnly = false) => {
  for (const { o, d, len, core } of sight) {
    if (coreOnly && !core) continue;
    let t0 = 0, t1 = len;
    for (const [oo, dd, a, b] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
      if (Math.abs(dd) < 1e-9) { if (oo < a || oo > b) t0 = Infinity; continue; }
      const ta = (a - oo) / dd, tb = (b - oo) / dd;
      t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
    }
    if (t0 <= t1) return true;
  }
  return false;
};

type VegKind = "round" | "fat" | "tall" | "cone" | "bush";
const LEAF = ["#5aa83c", "#4c9a37", "#69b545", "#55a243", "#3f8f3c"];
const leafTex = (i: number) => ctex("leafHD" + i, 256, 128, (g, r) => {
  const base = new THREE.Color(LEAF[i]), top = base.clone().offsetHSL(0.012, 0.03, 0.08), bot = base.clone().offsetHSL(-0.015, 0, -0.08);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#" + top.getHexString()); gr.addColorStop(0.42, "#" + base.getHexString()); gr.addColorStop(1, "#" + bot.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 40; k++) {
    const x = r() * 256, y = 10 + r() * 108, rad = 5 + r() * 9, light = y < 64 ? r() < 0.7 : r() < 0.25;
    for (const ox of [-256, 0, 256]) {
      g.strokeStyle = light ? "rgba(225,255,170,0.22)" : "rgba(20,70,30,0.2)"; g.lineWidth = 2.5; g.lineCap = "round";
      g.beginPath(); g.arc(x + ox, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
  }
});
const leafMat = (i: number) => lam("leafHD" + i, () => ({ map: leafTex(i) }));
const barkMat = () => lam("barkHD", () => ({ color: "#8f5d3b" }));
const lobeGeo = new THREE.SphereGeometry(1, 16, 12);
const trunkGeo = new THREE.CylinderGeometry(0.6, 1, 1, 10, 1, true).translate(0, 0.5, 0);
const yawQ = (a: number) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);

const addVeg = (b: Batch, k: VegKind, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7), U = (a: number, c: number) => a + (c - a) * r();
  const leaf = leafMat(k === "cone" ? 4 : Math.floor(r() * 4));
  const put = (px: number, py: number, pz: number, rad: number, sy = 0.9) =>
    b.add(lobeGeo, leaf, new THREE.Matrix4().compose(V(x + px, y + py, z + pz), yawQ(r() * 6.28), V(rad, rad * sy, rad)));
  const trunk = (th: number, tr: number) =>
    b.add(trunkGeo, barkMat(), new THREE.Matrix4().compose(V(x, y - 0.15, z), yawQ(r() * 6.28), V(tr, th + 0.15, tr)));
  const ring = (n: number, dist: number, r0: number, r1: number, cy: number, dy: number) => {
    const a0 = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * 6.28) / n + U(-0.35, 0.35), dd = dist * U(0.85, 1.12);
      put(Math.cos(a) * dd, cy + U(-dy, dy), Math.sin(a) * dd, U(r0, r1));
    }
  };
  if (k === "round" || k === "fat") {
    const f = k === "fat"; trunk((f ? 0.4 : 0.48) * h, 0.055 * h);
    const cy = (f ? 0.58 : 0.64) * h;
    put(0, cy, 0, (f ? 0.29 : 0.26) * h);
    ring(f ? 5 : 4, (f ? 0.22 : 0.18) * h, (f ? 0.19 : 0.17) * h, (f ? 0.23 : 0.21) * h, cy - 0.05 * h, 0.04 * h);
    put(U(-0.05, 0.05) * h, cy + (f ? 0.15 : 0.17) * h, U(-0.05, 0.05) * h, (f ? 0.19 : 0.17) * h);
  } else if (k === "tall") {
    trunk(0.34 * h, 0.045 * h);
    put(0, 0.47 * h, 0, 0.17 * h, 1.3); put(0, 0.65 * h, 0, 0.15 * h, 1.3); put(0, 0.82 * h, 0, 0.11 * h, 1.25);
    ring(3, 0.1 * h, 0.1 * h, 0.12 * h, 0.55 * h, 0.06 * h);
  } else if (k === "cone") {
    trunk(0.2 * h, 0.05 * h);
    put(0, 0.3 * h, 0, 0.26 * h, 0.62); put(0, 0.5 * h, 0, 0.2 * h, 0.66); put(0, 0.68 * h, 0, 0.14 * h, 0.75); put(0, 0.84 * h, 0, 0.08 * h, 1.0);
  } else {
    put(0, 0.46 * h, 0, 0.5 * h); ring(3, 0.42 * h, 0.32 * h, 0.38 * h, 0.32 * h, 0.04 * h);
  }
};

const treeProp = (b: Batch, k: VegKind, x: number, y: number, z: number, h: number, seed: number) => {
  const rad = k === "bush" ? 0.85 * h : 0.42 * h;
  if (inTheWay(x - rad, x + rad, y, y + h, z - rad, z + rad, true)) return;
  addVeg(b, k, x, y, z, h, seed);
};

export const makeForegroundProp = (kind: "tree" | "fence" | "bush", h: number): THREE.Object3D => {
  const grp = new THREE.Group();
  const b = new Batch();
  if (kind === "tree") {
    addVeg(b, "round", 0, 0, 0, h * 5.2, 721);
  } else if (kind === "fence") {
    const woodM = lam("fenceCream", () => ({ color: "#efe6d4" }));
    for (const ry of [0.55, 1.05]) b.add(boxGeo(V(-1.8, ry - 0.05, -0.06), V(1.8, ry + 0.05, 0.06)), woodM);
    for (let i = -4; i <= 4; i++) b.add(boxGeo(V(i * 0.42 - 0.06, 0, -0.05), V(i * 0.42 + 0.06, 1.35, 0.05)), woodM);
  } else {
    addVeg(b, "bush", 0, 0, 0, h, 421);
  }
  b.build(grp, false);
  grp.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = true; } });
  return grp;
};

type HouseStyle = { wall: string; shutter: string; roof: string; brick?: boolean };
const STYLES: HouseStyle[] = [
  { wall: "#ecdab2", shutter: "#2f6a43", roof: "#8f97a8", brick: true },
  { wall: "#d8a95f", shutter: "#2f5f6a", roof: "#b8644f" },
  { wall: "#c47a5c", shutter: "#3f6fb5", roof: "#8f97a8", brick: true },
  { wall: "#efdcb8", shutter: "#2f6a43", roof: "#c9775a" },
  { wall: "#ddbd78", shutter: "#5a3b2a", roof: "#8f97a8" },
  { wall: "#e3d2b8", shutter: "#8c3b4a", roof: "#b8644f", brick: true },
];
const roofMat = (col: string) => lam("roof" + col, () => ({ map: roofHD(col, col === "#8f97a8"), side: THREE.DoubleSide }));
const UB = new THREE.BoxGeometry(1, 1, 1);
const plinthM = () => lam("plinthHD", () => ({ map: stoneHD("copeHD") }));
const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));

const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0.14) => {
  const st = STYLES[si % STYLES.length];
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const front = lam(`hf${si}_${w}_${h}`, () => ({ map: facadeHD(`hf${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
  const side  = lam(`hs${si}_${h}`,    () => ({ map: facadeHD(`hs${si}_${h}`, 8, h, st) }));
  const wallM = lam("wall" + st.wall, () => ({ color: st.brick ? "#c8643f" : st.wall }));
  const hw = w / 2, hd = d / 2, rh = d * 0.4, o = 0.32;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wallM, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wallM, m);
  const ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4, rm = roofMat(st.roof);
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), rm, m);
  const cx = hw * 0.45 * (si % 2 ? 1 : -1);
  b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("chim", () => ({ map: rep(brick(), 1, 1) })), m);
  ub(b, plinthM(), m, -hw - 0.07, hw + 0.07, -0.05, 0.45, -hd - 0.07, hd + 0.07);
};

const addLamp = (b: Batch, x: number, z: number) => {
  const iron = lam("lampIron", () => ({ color: "#2d323e" }));
  const glow = lam("lampGlow", () => ({ color: "#ffe7a8" }));
  b.add(new THREE.CylinderGeometry(0.14, 0.2, 0.55, 8).translate(0, 0.275, 0), iron, new THREE.Matrix4().makeTranslation(x, 0.14, z));
  b.add(new THREE.CylinderGeometry(0.055, 0.085, 3.1, 8).translate(0, 1.55, 0), iron, new THREE.Matrix4().makeTranslation(x, 0.65, z));
  b.add(boxGeo(V(x - 0.22, 3.72, z - 0.22), V(x + 0.22, 4.28, z + 0.22)), glow);
  b.add(boxGeo(V(x - 0.28, 4.28, z - 0.28), V(x + 0.28, 4.42, z + 0.28)), iron);
  b.add(new THREE.ConeGeometry(0.3, 0.28, 4).translate(0, 0.14, 0), iron, new THREE.Matrix4().makeTranslation(x, 4.42, z));
};

const soldSignTex = () => ctex("soldSignV2", 512, 280, (g) => {
  g.fillStyle = "#faf3e3"; g.fillRect(0, 0, 512, 280);
  g.strokeStyle = "#241726"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 268);
  g.fillStyle = "#c42432"; g.fillRect(12, 12, 488, 76);
  g.fillStyle = "#263c5e"; g.fillRect(12, 212, 488, 56);
  g.fillStyle = "#fff8eb"; g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("SOLD!", 256, 52);
  g.fillStyle = "#241726"; g.font = "bold 62px sans-serif";
  g.fillText("$1,000,000+", 256, 152);
  g.fillStyle = "#f7df9c"; g.font = "bold 28px sans-serif";
  g.fillText("BOSTON SKINNY HOUSE", 256, 240);
});

const MANSION = { cx: MANSION_X, cz: 0, w: 8.0, d: 9.0, h: 10.6 };

export const buildMansion = (root: THREE.Object3D): THREE.Group => {
  const grp = new THREE.Group();
  const b = new Batch();
  const { cx, cz, w, d, h } = MANSION;
  const hw = w / 2, hd = d / 2;

  const frontM   = lam("mansionFrontV2", () => ({ map: facadeHD("mansionFrontV2", w, h, { wall: "#efe4cc", shutter: "#2b6140", door: true }) }));
  const sideM    = lam("mansionSideV2",  () => ({ map: facadeHD("mansionSideV2",  d, h, { wall: "#e5d8bc", shutter: "#2b6140" }) }));
  const trimMM   = lam("mansionTrimV2",  () => ({ color: "#f8f3e6" }));
  const shutterM = lam("mansionShutV2",  () => ({ color: "#2b6140" }));
  const roofM2   = roofMat("#8f97a8");
  const colM     = lam("mansionColV2",   () => ({ color: "#f5efe0" }));
  const bigGlass = lam("mansionBigWin2", () => ({ color: "#ffe596" }));
  const mullionM = lam("mansionMullion", () => ({ color: "#f7f1e3" }));

  b.add(quad(V(cx + hw, 0.14, cz - hd), V(cx - hw, 0.14, cz - hd), V(cx - hw, h, cz - hd), V(cx + hw, h, cz - hd)), frontM);
  b.add(quad(V(cx - hw, 0.14, cz + hd), V(cx + hw, 0.14, cz + hd), V(cx + hw, h, cz + hd), V(cx - hw, h, cz + hd)), sideM);
  b.add(quad(V(cx - hw, 0.14, cz - hd), V(cx - hw, 0.14, cz + hd), V(cx - hw, h, cz + hd), V(cx - hw, h, cz - hd)), sideM);
  b.add(quad(V(cx + hw, 0.14, cz + hd), V(cx + hw, 0.14, cz - hd), V(cx + hw, h, cz - hd), V(cx + hw, h, cz + hd)), sideM);

  for (const wz of [-2.45, 0, 2.45]) {
    for (const wy of [2.1, 6.0]) {
      b.add(boxGeo(V(cx + hw - 0.02, wy - 0.16, wz - 0.92), V(cx + hw + 0.08, wy + 2.55, wz + 0.92)), trimMM);
      b.add(boxGeo(V(cx + hw - 0.02, wy - 0.24, wz - 1.02), V(cx + hw + 0.16, wy - 0.06, wz + 1.02)), trimMM);
      b.add(boxGeo(V(cx + hw + 0.02, wy, wz - 0.78), V(cx + hw + 0.10, wy + 2.4, wz + 0.78)), bigGlass);
      b.add(boxGeo(V(cx + hw + 0.08, wy, wz - 0.04), V(cx + hw + 0.13, wy + 2.4, wz + 0.04)), mullionM);
      b.add(boxGeo(V(cx + hw + 0.08, wy + 1.16, wz - 0.78), V(cx + hw + 0.13, wy + 1.24, wz + 0.78)), mullionM);
      for (const sz of [-1.14, 1.14]) {
        b.add(boxGeo(V(cx + hw - 0.01, wy, wz + sz - 0.2), V(cx + hw + 0.09, wy + 2.4, wz + sz + 0.2)), shutterM);
      }
    }
  }

  const o = 0.48, rh = 3.5;
  b.add(quad(V(cx - hw - o, h - 0.25, cz + hd + o), V(cx + hw + o, h - 0.25, cz + hd + o), V(cx + hw, h + rh, cz), V(cx - hw, h + rh, cz), (w + 2 * o) / 4, Math.hypot(hd + o, rh) / 4), roofM2);
  b.add(quad(V(cx + hw + o, h - 0.25, cz - hd - o), V(cx - hw - o, h - 0.25, cz - hd - o), V(cx - hw, h + rh, cz), V(cx + hw, h + rh, cz), (w + 2 * o) / 4, Math.hypot(hd + o, rh) / 4), roofM2);
  b.add(quad(V(cx - hw - o, h - 0.25, cz - hd - o), V(cx - hw - o, h - 0.25, cz + hd + o), V(cx - hw, h + rh, cz), V(cx - hw, h + rh, cz), (d + 2 * o) / 4, Math.hypot(hw + o, rh) / 4), roofM2);
  b.add(quad(V(cx + hw + o, h - 0.25, cz + hd + o), V(cx + hw + o, h - 0.25, cz - hd - o), V(cx + hw, h + rh, cz), V(cx + hw, h + rh, cz), (d + 2 * o) / 4, Math.hypot(hw + o, rh) / 4), roofM2);

  b.add(boxGeo(V(cx - hw - 0.2, h - 0.55, cz - hd - 0.2), V(cx + hw + 0.2, h - 0.15, cz + hd + 0.2)), trimMM);
  b.add(boxGeo(V(cx - hw - 0.12, 0, cz - hd - 0.12), V(cx + hw + 0.12, 0.55, cz + hd + 0.12)), plinthM());
  b.add(boxGeo(V(cx - 2.0, 0.14, cz - hd - 0.85), V(cx + 2.0, 0.36, cz - hd - 0.12)), plinthM());
  b.add(boxGeo(V(cx - 1.7, 0.36, cz - hd - 0.55), V(cx + 1.7, 0.55, cz - hd - 0.12)), plinthM());

  const colH = 7.4, portZ = cz - hd - 0.42;
  for (const cx2 of [cx - 2.8, cx - 1.0, cx + 1.0, cx + 2.8]) {
    b.add(boxGeo(V(cx2 - 0.38, 0.5, portZ - 0.38), V(cx2 + 0.38, 0.8, portZ + 0.38)), trimMM);
    b.add(new THREE.CylinderGeometry(0.25, 0.31, colH, 12).translate(0, colH / 2, 0), colM, new THREE.Matrix4().makeTranslation(cx2, 0.8, portZ));
    b.add(boxGeo(V(cx2 - 0.36, 0.8 + colH, portZ - 0.36), V(cx2 + 0.36, 1.08 + colH, portZ + 0.36)), trimMM);
  }
  b.add(boxGeo(V(cx - 3.35, 1.08 + colH, portZ - 0.45), V(cx + 3.35, 1.48 + colH, cz - hd + 0.1)), trimMM);
  b.add(tri(V(cx + 3.45, 1.48 + colH, portZ - 0.45), V(cx - 3.45, 1.48 + colH, portZ - 0.45), V(cx, 2.85 + colH, portZ - 0.45)), trimMM);

  for (const sx of [-1, 1]) {
    b.add(boxGeo(V(cx + sx * 2.3 - 0.42, h + rh * 0.2, cz - hd * 0.25 - 0.42), V(cx + sx * 2.3 + 0.42, h + rh + 1.25, cz - hd * 0.25 + 0.42), 2), lam("chim2", () => ({ map: rep(brick(), 1, 1) })));
  }

  b.build(grp);
  root.add(grp);
  return grp;
};

export const SKINNY = { cx: SKINNY_X, cz: 0, w: 2.4, d: 7.6, floors: 4, floorH: 3.1 };

export type SkinnyRefs = { levels: THREE.Group[]; scaffolding: THREE.Group };
export const buildSkinnyHouse = (root: THREE.Object3D): SkinnyRefs => {
  const { cx, cz, w, d } = SKINNY;
  const hw = w / 2, hd = d / 2;

  const brickWallM = lam("skinnyBrickV2", () => ({ map: rep(brick(), 2, 1.5) }));
  const frontFacM  = lam("skinnyFrontV2", () => ({ map: facadeHD("skinnyFrontV2", w, SKINNY.floorH, { wall: "#c0583a", shutter: "#244d59", brick: true, door: true }) }));
  const upperFacM  = lam("skinnyUpperV2", () => ({ map: facadeHD("skinnyUpperV2", w, SKINNY.floorH, { wall: "#c0583a", shutter: "#244d59", brick: true }) }));
  const trimM2     = lam("skinnyTrimV2",  () => ({ color: "#f3ead4" }));
  const glassM     = lam("skinnyGlassV2", () => ({ color: "#7994c9" }));
  const roofM3     = roofMat("#c7694f");
  const levels: THREE.Group[] = [];

  for (let fl = 0; fl < SKINNY.floors; fl++) {
    const grp = new THREE.Group();
    const localY0 = fl === 0 ? 0.14 : 0;
    const localY1 = SKINNY.floorH;
    const b = new Batch();

    b.add(boxGeo(V(cx - hw, localY0, cz - hd), V(cx + hw, localY1, cz + hd)), brickWallM);
    b.add(quad(V(cx + hw, localY0, cz - hd - 0.015), V(cx - hw, localY0, cz - hd - 0.015), V(cx - hw, localY1, cz - hd - 0.015), V(cx + hw, localY1, cz - hd - 0.015)), fl === 0 ? frontFacM : upperFacM);
    if (fl === 0) b.add(boxGeo(V(cx - 0.72, 0.14, cz - hd - 0.45), V(cx + 0.72, 0.42, cz - hd)), plinthM());

    b.add(boxGeo(V(cx - hw - 0.09, localY1 - 0.14, cz - hd - 0.09), V(cx + hw + 0.09, localY1 + 0.06, cz + hd + 0.09)), trimM2);

    for (const wz of [-1.8, 1.8]) {
      const wy = localY0 + SKINNY.floorH * 0.34, wh = SKINNY.floorH * 0.46;
      b.add(boxGeo(V(cx + hw - 0.02, wy - 0.08, wz - 0.52), V(cx + hw + 0.06, wy + wh + 0.08, wz + 0.52)), trimM2);
      b.add(boxGeo(V(cx + hw + 0.02, wy, wz - 0.42), V(cx + hw + 0.08, wy + wh, wz + 0.42)), glassM);
    }

    if (fl === SKINNY.floors - 1) {
      const rh2 = 2.2;
      b.add(quad(V(cx - hw - 0.25, localY1 - 0.12, cz + hd + 0.25), V(cx + hw + 0.25, localY1 - 0.12, cz + hd + 0.25), V(cx + hw, localY1 + rh2, cz), V(cx - hw, localY1 + rh2, cz), 1, 1), roofM3);
      b.add(quad(V(cx + hw + 0.25, localY1 - 0.12, cz - hd - 0.25), V(cx - hw - 0.25, localY1 - 0.12, cz - hd - 0.25), V(cx - hw, localY1 + rh2, cz), V(cx + hw, localY1 + rh2, cz), 1, 1), roofM3);
      b.add(tri(V(cx - hw, localY1, cz - hd), V(cx - hw, localY1, cz + hd), V(cx - hw, localY1 + rh2, cz)), brickWallM);
      b.add(tri(V(cx + hw, localY1, cz + hd), V(cx + hw, localY1, cz - hd), V(cx + hw, localY1 + rh2, cz)), brickWallM);
      b.add(boxGeo(V(cx - 0.32, localY1 + rh2 * 0.45, cz - 0.32), V(cx + 0.32, localY1 + rh2 + 1.15, cz + 0.32), 2), brickWallM);
    }

    b.build(grp, true);
    grp.position.set(0, fl * SKINNY.floorH, 0);
    grp.visible = false;
    root.add(grp);
    levels.push(grp);
  }

  const scaffolding = new THREE.Group();
  const sb = new Batch();
  const woodM = lam("scaffWood", () => ({ map: beamHD() }));
  for (const px of [cx - hw - 0.22, cx + hw + 0.22]) {
    for (const pz of [cz - hd - 0.25, cz - 1.2, cz + 1.5]) {
      sb.add(boxGeo(V(px - 0.06, 0.14, pz - 0.06), V(px + 0.06, 12.6, pz + 0.06)), woodM);
    }
  }
  for (const py of [3.1, 6.2, 9.3, 12.2]) {
    sb.add(boxGeo(V(cx - hw - 0.35, py - 0.06, cz - hd - 0.42), V(cx + hw + 0.35, py + 0.06, cz - hd - 0.08)), woodM);
    sb.add(boxGeo(V(cx + hw + 0.08, py - 0.06, cz - hd - 0.3), V(cx + hw + 0.42, py + 0.06, cz + 1.7)), woodM);
  }
  sb.build(scaffolding, false);
  scaffolding.visible = false;
  root.add(scaffolding);

  return { levels, scaffolding };
};

export const buildSoldSign = (root: THREE.Object3D): THREE.Group => {
  const g = new THREE.Group();
  const signM = new THREE.MeshLambertMaterial({ map: soldSignTex(), side: THREE.DoubleSide });
  const postM = lam("signPostV2", () => ({ color: "#6b4428" }));
  const b = new Batch();
  const sx = SKINNY_X + 1.45, sz = -4.95;
  b.add(boxGeo(V(sx - 0.06, 0.14, sz - 0.06), V(sx + 0.06, 1.95, sz + 0.06)), postM);
  b.add(boxGeo(V(sx - 0.95, 1.85, sz - 0.05), V(sx + 0.95, 1.95, sz + 0.05)), postM);
  b.build(g);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.98), signM);
  sign.position.set(sx, 1.32, sz - 0.04);
  sign.rotation.y = Math.PI + 0.14;
  g.add(sign);
  g.visible = false;
  root.add(g);
  return g;
};

export const buildBoston = (root: THREE.Object3D, rays: Ray[] = []) => {
  const b = new Batch();
  sight = rays;

  const grass  = lam("grassHD", () => ({ map: grassHD() }));
  const cobble = lam("bostonCobble", () => ({ map: stoneHD("stoneHD"), color: "#9da4b3" }));
  const walk   = lam("sidewalkHD", () => ({ map: sidewalkHD() }));
  const dirt   = lam("dirtStrip", () => ({ map: texasGroundHD() }));
  const picket = lam("picketWhite", () => ({ color: "#f2ebdc" }));
  const curbM  = lam("curbStone", () => ({ map: stoneHD("copeHD") }));

  b.add(quadUp(-140, 140, -140, 140, 35, 35, -0.02), grass);
  b.add(quadUp(-48, 48, -120, -6.5, 24, 30, 0), cobble);
  b.add(boxGeo(V(-14.0, 0, -6.5), V(10.0, 0.14, -4.6), 4), walk);
  b.add(boxGeo(V(-14.0, 0, -6.65), V(10.0, 0.16, -6.48), 4), curbM);
  b.add(quadUp(0.05, 3.0, -4.55, 4.4, 2, 3, 0.015), dirt);

  for (const ry of [0.35, 0.78]) {
    b.add(boxGeo(V(-8.55, ry - 0.03, 4.6), V(3.05, ry + 0.03, 4.68)), picket);
    b.add(boxGeo(V(-8.58, ry - 0.03, -4.55), V(-8.5, ry + 0.03, 4.65)), picket);
    b.add(boxGeo(V(3.02, ry - 0.03, -4.55), V(3.1, ry + 0.03, 4.65)), picket);
  }
  for (let x = -8.5; x <= 3.05; x += 0.45) b.add(boxGeo(V(x - 0.04, 0, 4.58), V(x + 0.04, 1.0, 4.7)), picket);
  for (let z = -4.5; z <= 4.6; z += 0.45) {
    b.add(boxGeo(V(-8.6, 0, z - 0.04), V(-8.48, 1.0, z + 0.04)), picket);
    b.add(boxGeo(V(3.0, 0, z - 0.04), V(3.12, 1.0, z + 0.04)), picket);
  }

  addLamp(b, -9.4, -6.15);
  addLamp(b,  5.6, -6.15);

  const r = rng(42);
  const styles = [0, 1, 2, 3, 4, 5];
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  for (const sx of [-1, 1]) {
    for (const z of [-46, -34, -22, -12, 16, 28, 40, 52]) {
      const w = pick([7.5, 9, 8]), h = pick([7.4, 8.8, 10.2]);
      house(b, sx * 17.5, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, pick(styles));
    }
  }
  house(b, -15.5, 0.5, Math.PI, 8, 8, 9.2, 0);
  house(b,   9.6, 0.5, Math.PI, 8, 8, 8.6, 2);

  const kinds: VegKind[] = ["round", "fat", "tall", "cone"];
  for (const [tx, tz, th] of [[-11.2, 9.5, 7.2], [7.2, 10.2, 6.8], [-11.5, -14.5, 6.5], [10.8, -14.0, 7.0], [0.5, 14.5, 7.8]] as const) {
    treeProp(b, pick(kinds), tx, 0.14, tz, th, tx * 13 + tz * 7);
  }

  const hill = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" }))];
  for (const [x, z, sx, sy, sz, i] of [[-90, 110, 80, 28, 60, 0], [110, 95, 90, 32, 70, 1], [-95, -100, 85, 24, 65, 1], [100, -105, 75, 26, 60, 0]] as const)
    b.add(hill, hm[i], new THREE.Matrix4().compose(V(x, -1, z), new THREE.Quaternion(), V(sx, sy, sz)));

  b.build(root);
  sight = [];
};

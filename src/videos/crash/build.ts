// Static & dynamic 3D world geometry: town intersection, cars, lamppost, traffic light,
// Texas 2007 SCAD drop tower & safety net, night amygdala brain dome, and photo album Polaroid stacks.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TEXAS, MIND, ALBUM, LAMP_AT } from "./story";
import { brick, beamHD, rng, ctex, rep, facadeHD, roofHD, stoneHD, grassHD, asphaltHD, sidewalkHD, texasGroundHD, polaroidTex } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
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
export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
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
export const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};
const beamBetween = (a: THREE.Vector3, b: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(b), th);
  const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1));
  return g.applyMatrix4(m);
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

// ---------------- cartoon vegetation ----------------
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
    const f = k === "fat";
    trunk((f ? 0.4 : 0.48) * h, 0.055 * h);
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

/** Procedural foreground framing prop (bush, Texas saguaro cactus, or Polaroid card). */
export const makeForegroundProp = (kind: "bush" | "cactus" | "polaroid", h: number): THREE.Object3D => {
  const grp = new THREE.Group();
  const b = new Batch();
  if (kind === "bush") {
    addVeg(b, "bush", 0, 0, 0, h, 421);
  } else if (kind === "cactus") {
    const cm = lam("cactusM", () => ({ color: "#5e9c4a" }));
    b.add(new THREE.CylinderGeometry(0.16 * h, 0.18 * h, h, 10).translate(0, h / 2, 0), cm);
    b.add(new THREE.SphereGeometry(0.16 * h, 10, 8), cm, new THREE.Matrix4().makeTranslation(0, h, 0));
    b.add(new THREE.CylinderGeometry(0.11 * h, 0.12 * h, 0.42 * h, 8).rotateZ(Math.PI / 2), cm, new THREE.Matrix4().makeTranslation(0.22 * h, 0.56 * h, 0));
    b.add(new THREE.CylinderGeometry(0.11 * h, 0.11 * h, 0.34 * h, 8), cm, new THREE.Matrix4().makeTranslation(0.4 * h, 0.72 * h, 0));
    b.add(new THREE.CylinderGeometry(0.11 * h, 0.12 * h, 0.36 * h, 8).rotateZ(Math.PI / 2), cm, new THREE.Matrix4().makeTranslation(-0.18 * h, 0.44 * h, 0));
    b.add(new THREE.CylinderGeometry(0.11 * h, 0.11 * h, 0.32 * h, 8), cm, new THREE.Matrix4().makeTranslation(-0.34 * h, 0.6 * h, 0));
  } else {
    const pm = lam("fgPol", () => ({ map: polaroidTex("coffee"), side: THREE.DoubleSide }));
    b.add(new THREE.BoxGeometry(0.85 * h, h, 0.03 * h).translate(0, h / 2, 0), pm);
  }
  b.build(grp, false);
  grp.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = true; } });
  return grp;
};

// ---------------- houses ----------------
type Style = { wall: string; shutter: string; roof: string; timber?: boolean; brick?: boolean };
const STYLES: Style[] = [
  { wall: "#ecdab2", shutter: "#3f6fb5", roof: "#d27a62" },
  { wall: "#d8a95f", shutter: "#2f6a43", roof: "#b8644f" },
  { wall: "#c47a5c", shutter: "#2f5f6a", roof: "#8f97a8" },
  { wall: "#efdcb8", shutter: "#2f5f6a", roof: "#c9775a", timber: true },
  { wall: "#ddbd78", shutter: "#5a3b2a", roof: "#d27a62" },
  { wall: "#cc9a6c", shutter: "#3f6fb5", roof: "#8e7aa0" },
  { wall: "#e2c49a", shutter: "#8c3b4a", roof: "#c9775a" },
  { wall: "#e3d2b8", shutter: "#2f6a43", roof: "#8f97a8", brick: true },
];
const roofMat = (col: string) => lam("roof" + col, () => ({ map: roofHD(col, col === "#8f97a8"), side: THREE.DoubleSide }));
const UB = new THREE.BoxGeometry(1, 1, 1);
const trimM = () => lam("trimStone", () => ({ color: "#efe3c8" }));
const capM = () => lam("chimCap", () => ({ color: "#9a8778" }));
const plinthM = () => lam("plinthHD", () => ({ map: stoneHD("copeHD") }));
const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));

const houseDetail = (b: Batch, m: THREE.Matrix4, w: number, d: number, h: number, rh: number, chx: number) => {
  const hw = w / 2, hd = d / 2, tm = trimM(), floors = Math.max(1, Math.floor(h / 2.8));
  b.add(boxGeo(V(-hw - 0.07, -0.05, -hd - 0.07), V(hw + 0.07, 0.45, hd + 0.07), 2), plinthM(), m);
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, hd, hd + 0.17);
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, -hd - 0.17, -hd);
  for (const s of [-1, 1]) ub(b, tm, m, s < 0 ? -hw - 0.17 : hw, s < 0 ? -hw : hw + 0.17, h - 0.52, h - 0.25, -hd - 0.12, hd + 0.12);
  const wins = (len: number, door: boolean, at: (u: number) => [number, number], out: [number, number]) => {
    const n = Math.max(1, Math.floor(len / 2.2));
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
      const [px, pz] = at((i + 0.5) / n), yb = fl * 2.8 + 0.9;
      if (door && fl === 0 && i === Math.floor(n / 2)) {
        const along = (k: number) => [px + out[1] * k, pz - out[0] * k] as const;
        const [ax, az] = along(-0.82), [bx, bz] = along(0.82), [cx2, cz2] = along(-0.78), [dx2, dz2] = along(0.78);
        ub(b, plinthM(), m, Math.min(ax, bx, ax + out[0] * 0.5), Math.max(ax, bx, ax + out[0] * 0.5), 0, 0.2, Math.min(az, bz, az + out[1] * 0.5), Math.max(az, bz, az + out[1] * 0.5));
        ub(b, tm, m, Math.min(cx2, dx2, cx2 + out[0] * 0.34), Math.max(cx2, dx2, cx2 + out[0] * 0.34), 2.3, 2.44, Math.min(cz2, dz2, cz2 + out[1] * 0.34), Math.max(cz2, dz2, cz2 + out[1] * 0.34));
        continue;
      }
      for (const [y0, y1, dep, half] of [[yb - 0.2, yb - 0.08, 0.14, 0.6], [yb + 1.33, yb + 1.43, 0.08, 0.55]] as const) {
        const ax = px - out[1] * half, az = pz + out[0] * half, bx = px + out[1] * half, bz = pz - out[0] * half;
        ub(b, tm, m, Math.min(ax, bx, ax + out[0] * dep), Math.max(ax, bx, ax + out[0] * dep), y0, y1, Math.min(az, bz, az + out[1] * dep), Math.max(az, bz, az + out[1] * dep));
      }
    }
  };
  wins(w, true, (u) => [-hw + u * w, hd], [0, 1]);
  wins(8, false, (u) => [hw - u * w, -hd], [0, -1]);
  wins(8, false, (u) => [-hw, -hd + u * d], [-1, 0]);
  wins(8, false, (u) => [hw, hd - u * d], [1, 0]);
  const cz = -hd * 0.35, top = h + rh + 1.1;
  ub(b, capM(), m, chx - 0.52, chx + 0.52, top, top + 0.16, cz - 0.52, cz + 0.52);
  b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 10).translate(0, 0.21, 0), lam("chimPot", () => ({ color: "#b8684a" })), m.clone().multiply(new THREE.Matrix4().makeTranslation(chx, top + 0.16, cz)));
};

export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = 0.14) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (inTheWay(x - hx, x + hx, y, y + h + d * 0.42 + 1.2, z - hz, z + hz)) return;
  const st = STYLES[si % STYLES.length];
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const front = lam(`hf${si}_${w}_${h}`, () => ({ map: facadeHD(`hf${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
  const side = lam(`hs${si}_${h}`, () => ({ map: facadeHD(`hs${si}_${h}`, 8, h, st) }));
  const wall = lam("wall" + st.wall, () => ({ color: st.brick ? "#c8643f" : st.wall }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42, o = 0.35;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wall, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wall, m);
  const ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4, rm = roofMat(st.roof);
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), rm, m);
  const cx = hw * 0.45 * (si % 2 ? 1 : -1);
  b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("chim", () => ({ map: rep(brick(), 1, 1) })), m);
  houseDetail(b, m, w, d, h, rh, cx);
};

// ---------------- Zone 1: Town Intersection + Cars + Lamppost ----------------
export const buildTown = (root: THREE.Object3D, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(17);
  sight = rays;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const grass = lam("grassHD", () => ({ map: grassHD() }));
  const road = lam("asphaltHD", () => ({ map: asphaltHD() }));
  const walk = lam("sidewalkHD", () => ({ map: sidewalkHD() }));
  const stripe = lam("stripe", () => ({ color: "#efe9db" }));
  const yellow = lam("yellowLine", () => ({ color: "#e8b84a" }));
  const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 40 }), 0.15);

  // Ground lawn & intersecting asphalt streets
  b.add(quadUp(-140, 140, -140, 140, 35, 35, -0.02), grass);
  b.add(quadUp(-5.4, 5.4, -120, 120, 2.7, 60, 0), road);
  b.add(quadUp(-120, 120, -5.4, 5.4, 60, 2.7, 0.002), road);

  // Painted crosswalk bars & dashed yellow center lines
  for (const s of [-1, 1]) {
    for (let x = -4.2; x <= 4.2; x += 1.2) b.add(quadUp(x - 0.32, x + 0.32, s * 5.6, s * 8.2, 1, 1, 0.008), stripe);
    for (let z = -4.2; z <= 4.2; z += 1.2) b.add(quadUp(s * 5.6, s * 8.2, z - 0.32, z + 0.32, 1, 1, 0.008), stripe);
    for (let k = 10; k < 100; k += 5.5) {
      b.add(quadUp(-0.1, 0.1, s * k, s * (k + 2.6), 1, 1, 0.008), yellow);
      b.add(quadUp(s * k, s * (k + 2.6), -0.1, 0.1, 1, 1, 0.008), yellow);
    }
  }

  // Four corner raised sidewalks
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x0 = sx < 0 ? -90 : 5.4, x1 = sx < 0 ? -5.4 : 90, z0 = sz < 0 ? -90 : 5.4, z1 = sz < 0 ? -5.4 : 90;
    b.add(boxGeo(V(x0, 0, z0), V(x1, 0.14, z1), 4), walk);
  }

  // Houses framing both streets (sight-line culled)
  for (const sx of [-1, 1]) {
    for (const z of [-46, -34, -22, -13, 13, 23, 35, 47]) {
      const w = pick([7, 9]), h = pick([7, 8.4, 9.8]);
      house(b, sx * 12.2, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, Math.floor(r() * 8));
    }
    for (const x of [-42, -30, -18, 18, 30, 42]) {
      const w = pick([7, 9]), h = pick([7, 8.4, 9.8]);
      house(b, x, sx * 12.8, sx > 0 ? Math.PI : 0, w, 8, h, Math.floor(r() * 8));
    }
  }

  // Traffic signal at (-6.0, 0.14, -5.9) with glowing RED light facing -x (the van's lane)
  b.add(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 10).translate(0, 2.2, 0), iron, new THREE.Matrix4().makeTranslation(-6.0, 0.14, -5.9));
  b.add(boxGeo(V(-6.35, 3.3, -6.25), V(-5.65, 4.75, -5.55), 0, true), iron);
  const redGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.35, 0.25) });
  b.add(new THREE.SphereGeometry(0.17, 12, 10), redGlow, new THREE.Matrix4().makeTranslation(-6.36, 4.42, -5.9));
  const dimLens = lam("dimSig", () => ({ color: "#4e4b52" }));
  b.add(new THREE.SphereGeometry(0.14, 10, 8), dimLens, new THREE.Matrix4().makeTranslation(-6.36, 4.02, -5.9));
  b.add(new THREE.SphereGeometry(0.14, 10, 8), dimLens, new THREE.Matrix4().makeTranslation(-6.36, 3.62, -5.9));

  // Trees & rolling hills around town
  const kinds: VegKind[] = ["round", "fat", "tall", "cone"];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    treeProp(b, pick(kinds), sx * 8.2, 0.14, sz * 18.5, 6.8 + r() * 1.6, sx * 13 + sz * 7);
    treeProp(b, pick(kinds), sx * 19.5, 0.14, sz * 8.5, 6.5 + r() * 1.8, sx * 29 + sz * 11);
  }
  const hill = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" }))];
  for (const [x, z, sx, sy, sz, i] of [[-95, 110, 80, 28, 60, 0], [105, 95, 90, 32, 70, 1], [-100, -100, 85, 24, 65, 1], [95, -105, 75, 26, 60, 0]] as const)
    b.add(hill, hm[i], new THREE.Matrix4().compose(V(x, -1, z), new THREE.Quaternion(), V(sx, sy, sz)));

  b.build(root);
  sight = [];
};

/** Wooden lamppost at LAMP_AT with glowing glass lantern head (tilts on impact). */
export const buildLamppost = (parent: THREE.Object3D): THREE.Group => {
  const g = new THREE.Group();
  g.position.set(LAMP_AT[0], 0.14, LAMP_AT[2]);
  const b = new Batch();
  const wood = lam("lampWood", () => ({ map: beamHD() }));
  const iron = lam("lampIron", () => ({ color: "#3d414c" }));
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.5, 0.95) });
  b.add(new THREE.CylinderGeometry(0.14, 0.19, 0.45, 12).translate(0, 0.225, 0), iron);
  b.add(new THREE.CylinderGeometry(0.095, 0.125, 4.1, 12).translate(0, 2.25, 0), wood);
  b.add(boxGeo(V(-0.24, 4.28, -0.24), V(0.24, 4.4, 0.24), 0, true), iron);
  b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.42, 8).translate(0, 4.61, 0), bulb);
  b.add(new THREE.ConeGeometry(0.32, 0.28, 8).translate(0, 4.96, 0), iron);
  b.build(g);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.matrixAutoUpdate = true; });
  parent.add(g);
  return g;
};

/** Leo's boxy-cute terracotta-red hatchback with open side/windshield window frames so Leo is visible inside. */
export const buildHatchback = (parent: THREE.Object3D): { root: THREE.Group; bumper: THREE.Mesh; wheels: THREE.Mesh[] } => {
  const root = new THREE.Group();
  const bodyM = lam("carRed", () => ({ color: "#d85a42" }));
  const roofM = lam("carCream", () => ({ color: "#f3ead8" }));
  const trimM2 = lam("carTrim", () => ({ color: "#3a3e48" }));
  const seatM = lam("carSeat", () => ({ color: "#8c6b4d" }));
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.6, 1.0) });

  const b = new Batch();
  // Lower chassis + hood + trunk
  b.add(boxGeo(V(-0.92, 0.28, -1.75), V(0.92, 0.92, 1.55), 0, true), bodyM);
  // Corner cabin pillars + cream roof (leaving open clear windshield & side windows!)
  for (const sx of [-0.84, 0.84]) {
    b.add(boxGeo(V(sx - 0.06, 0.92, 0.56), V(sx + 0.06, 1.66, 0.72)), bodyM);
    b.add(boxGeo(V(sx - 0.06, 0.92, -0.95), V(sx + 0.06, 1.66, -0.78)), bodyM);
    b.add(boxGeo(V(sx - 0.06, 0.92, -1.55), V(sx + 0.06, 1.66, -1.35)), bodyM);
  }
  b.add(boxGeo(V(-0.88, 1.66, -1.55), V(0.88, 1.78, 0.72), 0, true), roofM);
  // Interior dash + seats
  b.add(boxGeo(V(-0.8, 0.85, 0.35), V(0.8, 1.05, 0.75)), trimM2);
  b.add(boxGeo(V(-0.72, 0.35, -0.65), V(0.72, 0.88, -0.15)), seatM);
  // Headlights
  for (const sx of [-0.62, 0.62]) b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12).rotateX(Math.PI / 2), glow, new THREE.Matrix4().makeTranslation(sx, 0.68, 1.56));
  b.build(root);

  const bumper = new THREE.Mesh(boxGeo(V(-0.95, 0.25, 1.54), V(0.95, 0.48, 1.74), 0, true), trimM2);
  bumper.castShadow = true; bumper.receiveShadow = true;
  root.add(bumper);

  const wheelG = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16).rotateZ(Math.PI / 2);
  const hubG = new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12).rotateZ(Math.PI / 2);
  const wheels: THREE.Mesh[] = [];
  for (const [wx, wz] of [[-0.9, 1.05], [0.9, 1.05], [-0.9, -1.1], [0.9, -1.1]] as const) {
    const w = new THREE.Mesh(wheelG, trimM2);
    w.add(new THREE.Mesh(hubG, roofM));
    w.position.set(wx, 0.32, wz); w.castShadow = true;
    root.add(w); wheels.push(w);
  }
  parent.add(root);
  return { root, bumper, wheels };
};

/** Delivery van (cream & crimson stripe) running the red light along +x. */
export const buildDeliveryVan = (parent: THREE.Object3D): THREE.Group => {
  const root = new THREE.Group();
  const bodyM = lam("vanCream", () => ({ color: "#ece0c8" }));
  const stripeM = lam("vanRed", () => ({ color: "#c94238" }));
  const glassM = lam("vanGlass", () => ({ color: "#6882b8" }));
  const trimM2 = lam("vanTrim", () => ({ color: "#3a3e48" }));
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.6, 1.0) });

  const b = new Batch();
  b.add(boxGeo(V(-2.1, 0.35, -1.05), V(1.4, 2.35, 1.05), 0, true), bodyM);
  b.add(boxGeo(V(1.4, 0.35, -1.02), V(2.45, 1.75, 1.02), 0, true), bodyM);
  b.add(boxGeo(V(-2.12, 0.9, -1.07), V(2.47, 1.15, 1.07)), stripeM);
  b.add(boxGeo(V(1.45, 1.18, -0.88), V(2.48, 1.66, 0.88)), glassM);
  for (const sz of [-0.72, 0.72]) b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12).rotateX(Math.PI / 2).rotateY(Math.PI / 2), glow, new THREE.Matrix4().makeTranslation(2.47, 0.68, sz));
  for (const [wx, wz] of [[-1.35, 1.0], [-1.35, -1.0], [1.65, 1.0], [1.65, -1.0]] as const)
    b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16).rotateX(Math.PI / 2), trimM2, new THREE.Matrix4().makeTranslation(wx, 0.38, wz));
  b.build(root);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.matrixAutoUpdate = true; });
  parent.add(root);
  return root;
};

// ---------------- Zone 2: Texas 2007 SCAD Tower & Safety Net ----------------
export const buildTexas = (root: THREE.Object3D, rays: Ray[] = []) => {
  const b = new Batch();
  sight = rays;
  const dirt = lam("texasDirt", () => ({ map: texasGroundHD() }));
  const redSteel = lam("scadRed", () => ({ color: "#c94a38" }));
  const creamSteel = lam("scadCream", () => ({ color: "#efe2c8" }));
  const netM = lam("netM", () => ({ color: "#586274" }));
  const mesaM = lam("mesaM", () => ({ color: "#b87f54" }));

  b.add(quadUp(TEXAS[0] - 140, TEXAS[0] + 140, -140, 140, 35, 35, -0.02), dirt);
  // Distant Texas mesas
  const hill = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [dx, dz, sx, sy, sz] of [[-80, 95, 70, 22, 45], [85, 105, 85, 28, 55], [0, 140, 110, 34, 65]] as const)
    b.add(hill, mesaM, new THREE.Matrix4().compose(V(TEXAS[0] + dx, -1, dz), new THREE.Quaternion(), V(sx, sy, sz)));

  // 31-meter red & cream steel lattice SCAD tower at (TEXAS[0], 0, 6)
  const tx = TEXAS[0], tz = 6.0, tw = 2.4, H = 31.0;
  for (const sx of [-tw, tw]) for (const sz of [-tw, tw])
    b.add(beamBetween(V(tx + sx, 0, tz + sz), V(tx + sx * 0.75, H, tz + sz * 0.75), 0.36), redSteel);
  for (let y = 3.5; y <= H; y += 3.5) {
    const k = 1 - 0.25 * (y / H), kn = 1 - 0.25 * ((y - 3.5) / H);
    const mat = Math.round(y / 3.5) % 2 ? creamSteel : redSteel;
    for (const sz of [-tw, tw]) {
      b.add(beamBetween(V(tx - tw * k, y, tz + sz * k), V(tx + tw * k, y, tz + sz * k), 0.22), mat);
      b.add(beamBetween(V(tx - tw * kn, y - 3.5, tz + sz * kn), V(tx + tw * k, y, tz + sz * k), 0.14), mat);
    }
    for (const sx of [-tw, tw]) {
      b.add(beamBetween(V(tx + sx * k, y, tz - tw * k), V(tx + sx * k, y, tz + tw * k), 0.22), mat);
      b.add(beamBetween(V(tx + sx * kn, y - 3.5, tz - tw * kn), V(tx + sx * k, y, tz + tw * k), 0.14), mat);
    }
  }
  // Top drop arm cantilever over z = 0 at y = 28.5 m
  b.add(boxGeo(V(tx - 1.2, 28.2, -0.8), V(tx + 1.2, 28.8, tz + 1.5), 0, true), creamSteel);

  // Taut 10x10 m safety net at y = 2.6 m centered at (TEXAS[0], 0, 0)
  for (const sx of [-5.2, 5.2]) for (const sz of [-5.2, 5.2])
    b.add(new THREE.CylinderGeometry(0.18, 0.22, 3.2, 10).translate(0, 1.6, 0), redSteel, new THREE.Matrix4().makeTranslation(tx + sx, 0, sz));
  for (let k = -4.8; k <= 4.8; k += 0.96) {
    b.add(beamBetween(V(tx - 5.2, 2.55, k), V(tx + 5.2, 2.55, k), 0.08), netM);
    b.add(beamBetween(V(tx + k, 2.55, -5.2), V(tx + k, 2.55, 5.2), 0.08), netM);
  }
  b.add(boxGeo(V(tx - 5.25, 2.48, -5.25), V(tx + 5.25, 2.68, -5.05)), redSteel);
  b.add(boxGeo(V(tx - 5.25, 2.48, 5.05), V(tx + 5.25, 2.68, 5.25)), redSteel);

  // Cactus & desert trees framing the park
  for (const [dx, dz, h] of [[-14, 16, 4.5], [16, 14, 5.2], [-22, -4, 4.0], [20, -8, 4.8]] as const)
    treeProp(b, "tall", tx + dx, 0, dz, h, dx * 17 + dz);

  b.build(root);
  sight = [];
};

// ---------------- Zone 3: Night Brain / Amygdala & Giant Photo Album ----------------
export type NightRefs = { bell: THREE.Group; polaroids: THREE.Mesh[] };
export const buildNightStage = (root: THREE.Object3D): NightRefs => {
  const b = new Batch();
  const floorM = lam("nightFloor", () => ({ color: "#2d3a64" }));
  const daisM = lam("daisStone", () => ({ color: "#586796" }));
  const woodM = lam("albumTable", () => ({ map: beamHD() }));
  const coverM = lam("albumCover", () => ({ color: "#8c3b4a" }));
  const pageM = lam("albumPage", () => ({ color: "#efe6d4" }));

  // Ground plane across MIND & ALBUM
  b.add(quadUp(MIND[0] - 120, MIND[0] + 120, -120, 120, 30, 30, -0.02), floorM);

  // ---- Brain / Amygdala Dome at MIND ----
  b.add(new THREE.CylinderGeometry(2.8, 3.2, 0.35, 24).translate(0, 0.175, 0), daisM, new THREE.Matrix4().makeTranslation(MIND[0], 0, 0));
  b.add(new THREE.CylinderGeometry(1.1, 1.4, 0.85, 18).translate(0, 0.77, 0), daisM, new THREE.Matrix4().makeTranslation(MIND[0], 0, 0));

  // ---- Photo Album Table & Left ("2 dull photos") Cover at ALBUM ----
  const ax = ALBUM[0], az = ALBUM[2];
  b.add(boxGeo(V(ax - 3.0, 0.82, az - 1.35), V(ax + 3.0, 0.96, az + 1.35), 2, true), woodM);
  for (const sx of [-2.6, 2.6]) for (const sz of [-1.05, 1.05])
    b.add(boxGeo(V(ax + sx - 0.14, 0, az + sz - 0.14), V(ax + sx + 0.14, 0.82, az + sz + 0.14)), woodM);
  // Left & Right album open covers + base pages
  for (const lx of [ax - 1.35, ax + 1.15]) {
    b.add(boxGeo(V(lx - 1.05, 0.96, az - 0.92), V(lx + 1.05, 1.03, az + 0.92)), coverM);
    b.add(boxGeo(V(lx - 0.96, 1.03, az - 0.84), V(lx + 0.96, 1.08, az + 0.84)), pageM);
  }
  // 2 thin dull snapshots sitting flat on the left album
  const dullM = lam("polDull", () => ({ map: polaroidTex("dull") }));
  b.add(new THREE.BoxGeometry(0.74, 0.015, 0.86), dullM, new THREE.Matrix4().makeRotationY(0.12).setPosition(ax - 1.55, 1.09, az - 0.08));
  b.add(new THREE.BoxGeometry(0.74, 0.015, 0.86), dullM, new THREE.Matrix4().makeRotationY(-0.18).setPosition(ax - 1.15, 1.105, az + 0.12));
  b.build(root);

  // Translucent sky-blue outer brain shell (NOINK so it stays dreamy & soft)
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 28, 20),
    new THREE.MeshLambertMaterial({ color: "#7ba7f5", transparent: true, opacity: 0.34, depthWrite: false }),
  );
  shell.position.set(MIND[0], 2.55, 0);
  shell.scale.set(1.12, 0.92, 1.02);
  shell.layers.set(NOINK);
  root.add(shell);

  // Glowing Amygdala Alarm Bell inside the brain dome (HDR emissive -> blooms softly)
  const bell = new THREE.Group();
  bell.position.set(MIND[0], 2.55, 0);
  const bellMat = new THREE.MeshLambertMaterial({ color: "#ffb84a", emissive: new THREE.Color(1.75, 0.75, 0.18), emissiveIntensity: 1.0 });
  const bellGeo = new THREE.CylinderGeometry(0.24, 0.48, 0.56, 18);
  const domeGeo = new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const bm = new THREE.Mesh(bellGeo, bellMat);
  const dm = new THREE.Mesh(domeGeo, bellMat); dm.position.y = 0.28;
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshLambertMaterial({ color: "#ff5c4a", emissive: new THREE.Color(1.8, 0.35, 0.22) }));
  clapper.position.y = -0.32;
  bell.add(bm, dm, clapper);
  root.add(bell);

  // 50 dynamic Polaroid cards for the towering right-side crash memory stack
  const kinds: ("car" | "coffee" | "van" | "coins" | "lamp")[] = ["car", "coffee", "van", "coins", "lamp"];
  const pmats = kinds.map((k) => lam("pol_" + k, () => ({ map: polaroidTex(k) })));
  const pgeo = new THREE.BoxGeometry(0.76, 0.022, 0.9);
  const polaroids: THREE.Mesh[] = [];
  for (let i = 0; i < 50; i++) {
    const m = new THREE.Mesh(pgeo, pmats[i % kinds.length]);
    m.castShadow = true; m.receiveShadow = true;
    m.visible = false;
    root.add(m);
    polaroids.push(m);
  }
  return { bell, polaroids };
};

import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import { Scroll2amAssets, cloneTexSet, spawnModel } from "./assets";
import {
  planksHD, wallpaperTex, rugTex, quiltTex, wainscotTex, curtainTex,
  doorPanelTex, clapboardTex, roofShinglesTex, grassHD,
  cardboardTex, saleSignTex, windowBackdropTex,
} from "./paint";

export const lam = (opts: THREE.MeshLambertMaterialParameters, liftK = 1) =>
  twoTone(new THREE.MeshLambertMaterial(opts), liftK);

export const phong = (opts: THREE.MeshPhongMaterialParameters, liftK = 1) =>
  twoTone(new THREE.MeshPhongMaterial(opts), liftK);

export function box(w: number, h: number, d: number, mat: THREE.Material, cast = true, recv = true): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = cast;
  m.receiveShadow = recv;
  return m;
}

export function cyl(rt: number, rb: number, h: number, seg: number, mat: THREE.Material, cast = true, recv = true): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = cast;
  m.receiveShadow = recv;
  return m;
}

/** Rounded beveled box using ExtrudeGeometry */
function rBox(w: number, h: number, d: number, r: number, bev: number, mat: THREE.Material, cast = true, recv = true): THREE.Mesh {
  const hw = w * 0.5 - r - bev, hh = h * 0.5 - r - bev;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh - r);
  s.lineTo(hw, -hh - r);
  s.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  s.lineTo(hw + r, hh);
  s.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  s.lineTo(-hw, hh + r);
  s.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  s.lineTo(-hw - r, -hh);
  s.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, d - 2 * bev),
    bevelEnabled: bev > 0,
    bevelThickness: bev,
    bevelSize: bev,
    bevelSegments: 2,
    curveSegments: 6,
  });
  g.center();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = cast;
  m.receiveShadow = recv;
  return m;
}

/** Sculpted wavy draped bed blanket geometry (hangs softly over mattress sides & footboard!) */
function sculptedBlanketGeo(w: number, d: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, 0.08, d, 24, 2, 24);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Drape edges cleanly downward at bed sides (|x| > 0.56) and foot (z > 0.54)
    const sideDrop = Math.max(0, (Math.abs(x) - 0.56) / 0.22);
    const footDrop = Math.max(0, (z - 0.52) / 0.24);
    const drape = -0.22 * (sideDrop * sideDrop + footDrop * footDrop);
    // Soft cloth wrinkle folds across top sheet
    const wave = 0.022 * Math.sin(x * 7.5 + z * 2.5) + 0.014 * Math.cos(z * 6.0);
    pos.setY(i, y + drape + (y > 0 ? wave : wave * 0.4));
  }
  g.computeVertexNormals();
  return g;
}

/** Sinusoidal pleated window drapery mesh */
function curtainMesh(w: number, h: number, mat: THREE.Material): THREE.Mesh {
  const g = new THREE.PlaneGeometry(w, h, 14, 16);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const vNorm = 0.5 - y / h;
    pos.setZ(i, 0.045 * Math.sin((x / w) * Math.PI * 6) * (0.4 + 0.6 * vNorm));
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Terracotta or glazed ceramic planter pot housing a single centered botanical fern clump */
function buildPottedFern(
  assets: Scroll2amAssets,
  potH: number,
  frondH: number,
  potCol = "#b85c3a"
): THREE.Group {
  const g = new THREE.Group();
  const rTop = potH * 0.72, rBot = potH * 0.48;
  const potMat = phong({ color: potCol, specular: "#f0d8c4", shininess: 20 });
  const potBody = cyl(rTop, rBot, potH, 16, potMat);
  potBody.position.y = potH * 0.5;
  const potRim = cyl(rTop * 1.08, rTop * 1.04, potH * 0.22, 16, potMat);
  potRim.position.y = potH * 0.90;
  const soil = cyl(rTop * 0.96, rTop * 0.96, 0.02, 14, lam({ color: "#3b291e" }), false, true);
  soil.position.y = potH * 0.96;
  const fronds = spawnModel(assets, "fern_02", frondH, { tint: "#7fc276" });
  fronds.position.y = potH * 0.92;
  g.add(potBody, potRim, soil, fronds);
  return g;
}

/** Smooth multi-lobe stylized organic tree */
function buildOrganicTree(tx: number, tz: number, sc: number, trunkMat: THREE.Material, leafMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  g.position.set(tx, -0.04, tz);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * sc, 0.25 * sc, 1.9 * sc, 10), trunkMat);
  trunk.position.y = 0.92 * sc;
  trunk.castShadow = true;
  g.add(trunk);
  const sph = new THREE.SphereGeometry(1, 14, 10);
  const lobes: [number, number, number, number][] = [
    [0, 2.55, 0, 1.05],
    [-0.68, 2.22, 0.28, 0.72],
    [0.72, 2.28, -0.22, 0.74],
    [0.12, 2.30, 0.68, 0.68],
    [-0.18, 2.98, -0.15, 0.66],
  ];
  for (const [lx, ly, lz, lr] of lobes) {
    const m = new THREE.Mesh(sph, leafMat);
    m.position.set(lx * sc, ly * sc, lz * sc);
    m.scale.set(lr * sc, lr * sc * 0.88, lr * sc);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

export interface BedroomRig {
  root: THREE.Group;
  doorPivot: THREE.Group;
  handlePivot: THREE.Group;
  fanPivot: THREE.Group;
  bedGroup: THREE.Group;
  standGroup: THREE.Group;
  pillowGroup: THREE.Group;
  blanketMesh: THREE.Mesh;
  blanketMat: THREE.MeshPhongMaterial;
  reactorDome: THREE.Mesh;
  reactorDomeMat: THREE.MeshBasicMaterial;
  phoneGroup: THREE.Group;
  winBgMat: THREE.MeshBasicMaterial;
  moonBeam: THREE.Mesh;
  lampBulbMat: THREE.MeshBasicMaterial;
}

export function buildBedroomUnit(offsetX: number, isNew: boolean, assets: Scroll2amAssets): BedroomRig {
  const root = new THREE.Group();
  root.position.set(offsetX, 0, 0);

  const FY = 0.06;
  const wf = cloneTexSet(assets.textures.wood_floor, 2.6, 3.6);
  const woodFloorM = phong({
    map: wf.diff ?? planksHD(2.6, 3.6),
    normalMap: wf.nor ?? null,
    normalScale: new THREE.Vector2(0.75, 0.75),
    color: "#dfbe95",
    specular: "#6b5540",
    shininess: 22,
  });

  const wp = cloneTexSet(assets.textures.painted_plaster_wall, 3.0, 1.5);
  const wallM = phong({
    map: wallpaperTex(isNew ? "new_v2" : "old_v2", isNew ? "#dbe4f2" : "#d0d9ec", isNew ? "#c9d4ea" : "#bfcae3", 3.5, 1),
    normalMap: wp.nor ?? null,
    normalScale: new THREE.Vector2(0.35, 0.35),
    shininess: 8,
  });
  const wainscotM = phong({
    map: wainscotTex(isNew ? "new" : "old", isNew ? "#ebe5d8" : "#dfd8c8", isNew ? "#d4ccb8" : "#c4bba8", 4, 1),
    normalMap: wp.nor ?? null,
    normalScale: new THREE.Vector2(0.25, 0.25),
    shininess: 14,
  });

  const fg = cloneTexSet(assets.textures.fine_grained_wood, 1.5, 1.5);
  const woodDark = phong({
    map: fg.diff ?? null,
    normalMap: fg.nor ?? null,
    normalScale: new THREE.Vector2(0.55, 0.55),
    color: "#a4744d",
    specular: "#5c422c",
    shininess: 26,
  });
  const woodMid = phong({
    map: fg.diff ?? null,
    normalMap: fg.nor ?? null,
    color: "#c89668",
    specular: "#705338",
    shininess: 28,
  });
  const trimM = lam({ color: "#f2efe6" });
  const brassM = phong({ color: "#e5b856", specular: "#fff4c8", shininess: 82 });

  const cp = cloneTexSet(assets.textures.clay_plaster, 3, 3);
  const ceilM = phong({
    map: cp.diff ?? null,
    normalMap: cp.nor ?? null,
    normalScale: new THREE.Vector2(0.30, 0.30),
    color: "#ebe6da",
    shininess: 6,
  });

  const lin = cloneTexSet(assets.textures.rough_linen, 2, 2);

  // Floor (X: -2.35 .. +1.65 -> width 4.00, center -0.35; Z: -3.75 .. +2.15 -> depth 5.90, center -0.80)
  const floor = box(4.00, 0.14, 5.90, woodFloorM, false, true);
  floor.position.set(-0.35, FY - 0.07, -0.80);
  root.add(floor);

  // Plush woven bedroom rug + fringe tassels
  const rugMat = phong({
    map: rugTex("bed_v2", "#476196", "#d67d58", "#efd194"),
    normalMap: lin.nor ?? null,
    normalScale: new THREE.Vector2(0.45, 0.45),
    shininess: 4,
  });
  const rug = rBox(2.58, 0.022, 2.55, 0.03, 0.005, rugMat, false, true);
  rug.position.set(-0.56, FY + 0.011, -2.18);
  root.add(rug);

  // Ceiling + Crown Cornice + Ceiling Lamp/Fan
  const ceil = box(4.00, 0.12, 5.90, ceilM, false, true);
  ceil.position.set(-0.35, 2.94, -0.80);
  root.add(ceil);

  // Ceiling Medallion + Modern Ceiling Lamp + Symmetric 4-Blade Fan (loops cleanly every 90 deg!)
  const fanPivot = new THREE.Group();
  fanPivot.position.set(-0.15, 2.88, -1.25);
  const ceilLamp = spawnModel(assets, "modern_ceiling_lamp_01", 0.24, { tint: "#f0e4cc", castShadow: false });
  ceilLamp.position.y = -0.24;
  fanPivot.add(ceilLamp);
  for (let i = 0; i < 4; i++) {
    const blade = rBox(0.56, 0.024, 0.15, 0.04, 0.006, woodMid, false, true);
    blade.position.set(Math.cos((i * Math.PI) / 2) * 0.34, -0.18, Math.sin((i * Math.PI) / 2) * 0.34);
    blade.rotation.y = -(i * Math.PI) / 2;
    fanPivot.add(blade);
  }
  root.add(fanPivot);

  // Back wall (Z = -3.75) with wainscoting dado + wallpaper + moldings
  const backW = box(4.00, 1.94, 0.14, wallM, false, true);
  backW.position.set(-0.35, 1.93, -3.82);
  const backDado = box(4.00, 0.90, 0.15, wainscotM, false, true);
  backDado.position.set(-0.35, FY + 0.45, -3.82);
  root.add(backW, backDado);
  for (const [my, mh] of [[FY + 0.07, 0.14], [0.97, 0.07], [2.82, 0.12]] as const) {
    const m = box(4.00, mh, 0.05, trimM, false, true);
    m.position.set(-0.35, my, -3.73);
    root.add(m);
  }

  // Real Poly Haven picture frames (painted star/mountain canvas — ZERO text!)
  for (const [fx, fy, fh] of [[-0.64, 1.88, 0.62], [0.16, 1.92, 0.52]] as const) {
    const pf = spawnModel(assets, "hanging_picture_frame_01", fh, { tint: "#d6b08a", rotY: 0 });
    pf.position.set(fx, fy - fh * 0.5, -3.72);
    root.add(pf);
  }

  // Real Poly Haven Bookshelf neatly clear of coat stand (x = 0.44, exact per-shelf gaps verified from GLTF planks)
  const shelf = spawnModel(assets, "wooden_bookshelf_worn", 1.44, { tint: "#e5c5a2" });
  shelf.position.set(0.44, FY, -3.48);
  root.add(shelf);
  // Colorful stacked books sitting flush atop each shelf plank without clipping wood!
  const bCols = ["#c94a4a", "#e6a442", "#4798c9", "#52a866", "#875eb0"];
  const shelfRows: [number, number][] = [
    [0.275, 0.138],
    [0.470, 0.145],
    [0.672, 0.155],
    [0.895, 0.182],
    [1.162, 0.192],
  ];
  for (let ri = 0; ri < shelfRows.length; ri++) {
    const [baseY, maxH] = shelfRows[ri];
    for (let bi = 0; bi < 4; bi++) {
      if (ri === 4 && bi === 3) continue;
      const bh = maxH * (0.82 + ((bi + ri) % 3) * 0.08);
      const bk = rBox(0.052, bh, 0.17, 0.008, 0.004, lam({ color: bCols[(bi + ri * 2) % 5] }));
      bk.position.set(0.24 + bi * 0.105, FY + baseY + bh * 0.5, -3.44);
      if (bi === 3 && ri % 2 === 0) bk.rotation.z = -0.12;
      root.add(bk);
    }
  }
  const brassGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), brassM);
  brassGlobe.position.set(0.62, FY + 1.162 + 0.085, -3.44);
  brassGlobe.castShadow = true;
  const globeStand = cyl(0.015, 0.042, 0.05, 10, brassM);
  globeStand.position.set(0.62, FY + 1.162 + 0.025, -3.44);
  root.add(brassGlobe, globeStand);

  // Sculpted Oak & Brass Coat Stand ("Monster" in corner at X = 1.26, Z = -3.22 — zero shelf overlap!)
  const rack = new THREE.Group();
  rack.position.set(1.26, FY, -3.22);
  const rackPole = cyl(0.032, 0.046, 1.72, 12, woodDark);
  rackPole.position.y = 0.86;
  const rackBase = cyl(0.08, 0.24, 0.12, 14, woodDark);
  rackBase.position.y = 0.06;
  for (let i = 0; i < 4; i++) {
    const foot = rBox(0.24, 0.06, 0.055, 0.015, 0.005, woodDark);
    foot.rotation.y = (i * Math.PI) / 2 + 0.4;
    foot.position.set(Math.cos(foot.rotation.y) * 0.14, 0.035, Math.sin(foot.rotation.y) * 0.14);
    rack.add(foot);
  }
  const coatMat = phong({ color: "#2d3552", normalMap: lin.nor ?? null, normalScale: new THREE.Vector2(0.5, 0.5), shininess: 6 });
  const coatBlob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.78, 14), coatMat);
  coatBlob.position.y = 1.16;
  coatBlob.castShadow = true;
  const shoulders = rBox(0.36, 0.14, 0.22, 0.06, 0.02, coatMat);
  shoulders.position.y = 1.48;
  const hatBrim = cyl(0.22, 0.22, 0.025, 16, lam({ color: "#3b2c44" }));
  hatBrim.position.y = 1.66;
  const hatCrown = cyl(0.12, 0.14, 0.14, 16, lam({ color: "#3b2c44" }));
  hatCrown.position.y = 1.73;
  rack.add(rackPole, rackBase, coatBlob, shoulders, hatBrim, hatCrown);
  root.add(rack);

  // Left wall with recessed window (X = -2.35)
  const lwBack = box(0.14, 2.90, 1.55, wallM, false, true); lwBack.position.set(-2.42, 1.45, -3.02);
  const lwFront = box(0.14, 2.90, 3.05, wallM, false, true); lwFront.position.set(-2.42, 1.45, 0.62);
  const lwUnder = box(0.14, 1.05, 1.32, wainscotM, false, true); lwUnder.position.set(-2.42, 0.525, -1.55);
  const lwOver = box(0.14, 0.58, 1.32, wallM, false, true); lwOver.position.set(-2.42, 2.60, -1.55);
  root.add(lwBack, lwFront, lwUnder, lwOver);

  // Window frame, slats, sculpted pleated curtains & starry sky outside
  const winSill = rBox(0.26, 0.06, 1.42, 0.015, 0.005, trimM); winSill.position.set(-2.30, 1.05, -1.55);
  const winTop = rBox(0.20, 0.07, 1.42, 0.015, 0.005, trimM); winTop.position.set(-2.32, 2.31, -1.55);
  const mullV = box(0.05, 1.24, 0.05, trimM); mullV.position.set(-2.34, 1.68, -1.55);
  const mullH = box(0.05, 0.05, 1.28, trimM); mullH.position.set(-2.34, 1.68, -1.55);
  root.add(winSill, winTop, mullV, mullH);

  // Half-drawn wooden venetian blinds at top of window
  for (let s = 0; s < 5; s++) {
    const slat = box(0.02, 0.04, 1.24, woodMid);
    slat.position.set(-2.31, 2.22 - s * 0.055, -1.55);
    slat.rotation.z = 0.35;
    root.add(slat);
  }

  const curtM = phong({
    map: curtainTex("#485c8f", "#3a4c7a"),
    normalMap: lin.nor ?? null,
    normalScale: new THREE.Vector2(0.55, 0.55),
    side: THREE.DoubleSide,
    shininess: 8,
  });
  for (const cz of [-2.16, -0.94]) {
    const cm = curtainMesh(0.34, 1.48, curtM);
    cm.rotation.y = Math.PI / 2;
    cm.position.set(-2.22, 1.62, cz);
    root.add(cm);
  }
  const rod = cyl(0.018, 0.018, 1.66, 10, brassM);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(-2.20, 2.38, -1.55);
  root.add(rod);
  for (const fz of [-2.40, -0.70]) {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), brassM);
    fin.position.set(-2.20, 2.38, fz);
    root.add(fin);
  }

  const winBgMat = new THREE.MeshBasicMaterial({ map: windowBackdropTex(true) });
  const winBg = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.48), winBgMat);
  winBg.position.set(-2.57, 1.68, -1.55);
  winBg.rotation.y = Math.PI / 2;
  winBg.layers.set(NOINK);
  root.add(winBg);

  const moonBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.18),
    new THREE.MeshBasicMaterial({ color: "#7aa4ff", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
  );
  moonBeam.position.set(-1.12, FY + 0.025, -1.55);
  moonBeam.rotation.x = -Math.PI / 2;
  moonBeam.layers.set(NOINK);
  root.add(moonBeam);

  // Poly Haven potted fern plant in front-left corner by window (rooted cleanly in terracotta planter!)
  const fernCorner = buildPottedFern(assets, 0.24, 0.34, "#ba6242");
  fernCorner.position.set(-1.92, FY, -0.25);
  root.add(fernCorner);

  // Right wall with Wide Doorway (X = 1.65, Z = -1.65 .. -0.35 -> 1.30m wide!)
  const rwBack = box(0.14, 2.90, 2.10, wallM, false, true); rwBack.position.set(1.72, 1.45, -2.70);
  const rwFront = box(0.14, 2.90, 2.50, wallM, false, true); rwFront.position.set(1.72, 1.45, 0.90);
  const rwTop = box(0.14, 0.54, 1.30, wallM, false, true); rwTop.position.set(1.72, 2.63, -1.00);
  root.add(rwBack, rwFront, rwTop);

  // Molded door architrave trim + electrical light switch beside door
  const dfL = rBox(0.18, 2.34, 0.09, 0.015, 0.005, trimM); dfL.position.set(1.69, FY + 1.17, -1.67);
  const dfR = rBox(0.18, 2.34, 0.09, 0.015, 0.005, trimM); dfR.position.set(1.69, FY + 1.17, -0.33);
  const dfT = rBox(0.18, 0.09, 1.44, 0.015, 0.005, trimM); dfT.position.set(1.69, FY + 2.34, -1.00);
  const switchPlate = box(0.018, 0.12, 0.08, trimM, false, true);
  switchPlate.position.set(1.64, 1.18, -0.14);
  root.add(dfL, dfR, dfT, switchPlate);

  if (!isNew) {
    const frontW = box(4.00, 2.90, 0.14, wallM, false, true);
    frontW.position.set(-0.35, 1.45, 2.22);
    root.add(frontW);
  } else {
    const foyerFloor = box(4.00, 0.14, 2.8, woodFloorM, false, true);
    foyerFloor.position.set(-0.35, FY - 0.07, 3.55);
    root.add(foyerFloor);
  }

  // ---- PANELED WOOD DOOR & BRASS LEVER ----
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.65, FY, -1.65);
  const bpTex = cloneTexSet(assets.textures.brown_planks_03, 1, 2);
  const doorMat = phong({
    map: doorPanelTex("#bd7f4c", "#7c4c26"),
    normalMap: bpTex.nor ?? null,
    normalScale: new THREE.Vector2(0.45, 0.45),
    shininess: 22,
  });
  const doorMesh = rBox(0.06, 2.28, 1.28, 0.01, 0.005, doorMat);
  doorMesh.position.set(0, 1.14, 0.64);
  doorPivot.add(doorMesh);

  for (const hy of [0.42, 1.14, 1.86]) {
    const hng = cyl(0.018, 0.018, 0.10, 10, brassM);
    hng.position.set(-0.03, hy, 0.02);
    doorPivot.add(hng);
  }
  const plate = rBox(0.08, 0.20, 0.065, 0.015, 0.005, brassM);
  plate.position.set(0, 1.00, 1.14);
  doorPivot.add(plate);

  const handlePivot = new THREE.Group();
  handlePivot.position.set(0, 1.02, 1.15);
  for (const sx of [-0.055, 0.055]) {
    const stem = cyl(0.014, 0.014, 0.05, 10, brassM);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(sx * 0.5, 0, 0);
    const lever = rBox(0.024, 0.028, 0.14, 0.008, 0.004, brassM);
    lever.position.set(sx, 0, -0.055);
    handlePivot.add(stem, lever);
  }
  doorPivot.add(handlePivot);
  root.add(doorPivot);

  // ---- SCULPTED BED WITH ARCHED HEADBOARD, THROW PILLOWS & DRAPED COMFORTER ----
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-0.62, FY, -2.38);

  const headPanel = rBox(1.38, 1.12, 0.09, 0.08, 0.015, woodDark);
  headPanel.position.set(0, 0.58, -1.06);
  const headInset = rBox(1.16, 0.72, 0.04, 0.05, 0.008, woodMid);
  headInset.position.set(0, 0.68, -1.01);
  for (const px of [-0.67, 0.67]) {
    const post = cyl(0.045, 0.045, 1.24, 12, woodDark);
    post.position.set(px, 0.62, -1.06);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), brassM);
    fin.position.set(px, 1.26, -1.06);
    bedGroup.add(post, fin);
  }
  const footB = rBox(1.38, 0.52, 0.08, 0.05, 0.012, woodDark);
  footB.position.set(0, 0.26, 1.02);
  const sideFrame = rBox(1.34, 0.22, 2.08, 0.03, 0.01, woodDark);
  sideFrame.position.set(0, 0.24, -0.02);
  const mattressMat = phong({ map: lin.diff ?? null, normalMap: lin.nor ?? null, color: "#f6f2e8", normalScale: new THREE.Vector2(0.5, 0.5), shininess: 6 });
  const mattress = rBox(1.26, 0.22, 1.98, 0.06, 0.02, mattressMat);
  mattress.position.set(0, 0.44, -0.02);
  bedGroup.add(headPanel, headInset, footB, sideFrame, mattress);

  // Poly Haven Throw Pillows tucked against headboard + Hero's reactive sculpted cushion pillow
  const throwP = spawnModel(assets, "throw_pillows_01", 0.26, { tint: "#c5d6ec", rotY: 0.12 });
  throwP.position.set(0.02, 0.54, -0.84);
  bedGroup.add(throwP);

  const pillowGroup = new THREE.Group();
  pillowGroup.position.set(0, 0.58, -0.68);
  const pillowMesh = rBox(0.76, 0.14, 0.42, 0.06, 0.035, phong({ normalMap: lin.nor ?? null, color: "#fbf9f2", shininess: 5 }));
  pillowGroup.add(pillowMesh);
  bedGroup.add(pillowGroup);

  // Draped undulating blanket mesh
  const blanketMat = phong({
    map: quiltTex("hero_v2", "#3b6eb5", "#e8eef8"),
    normalMap: lin.nor ?? null,
    normalScale: new THREE.Vector2(0.65, 0.65),
    shininess: 8,
  });
  const blanketMesh = new THREE.Mesh(sculptedBlanketGeo(1.44, 1.48), blanketMat);
  blanketMesh.position.set(0, 0.56, 0.30);
  blanketMesh.castShadow = true;
  blanketMesh.receiveShadow = true;
  bedGroup.add(blanketMesh);

  const reactorDomeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.45, 1.85, 0.72),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const reactorDome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 12), reactorDomeMat);
  reactorDome.scale.set(1.0, 0.45, 1.15);
  reactorDome.position.set(0, 0.60, 0.22);
  reactorDome.layers.set(NOINK);
  bedGroup.add(reactorDome);

  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0, 0.88, -0.34);
  const phoneBody = rBox(0.11, 0.20, 0.016, 0.012, 0.003, lam({ color: "#1a1d28" }));
  const phoneScr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.092, 0.175),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 1.65, 1.95) })
  );
  phoneScr.position.z = 0.010;
  phoneScr.layers.set(NOINK);
  phoneGroup.add(phoneBody, phoneScr);
  bedGroup.add(phoneGroup);
  root.add(bedGroup);

  // ---- POLY HAVEN NIGHTSTAND + 2:00 ANALOG CLOCK + DESK LAMP ----
  const standGroup = new THREE.Group();
  standGroup.position.set(-1.76, FY, -3.14);
  const standModel = spawnModel(assets, "ClassicNightstand_01", 0.70, { tint: "#ebd4bc" });
  standGroup.add(standModel);

  const clockModel = spawnModel(assets, "alarm_clock_01", 0.19, { tint: "#f6efe4", rotY: 0.28 });
  clockModel.position.set(0.14, 0.70, 0.10);
  standGroup.add(clockModel);

  const deskLamp = spawnModel(assets, "desk_lamp_arm_01", 0.36, { tint: "#e8d6be", rotY: 0.65 });
  deskLamp.position.set(-0.14, 0.70, -0.06);
  standGroup.add(deskLamp);

  const lampBulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.05, 0.65) });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), lampBulbMat);
  lampBulb.position.set(-0.08, 0.94, 0.02);
  lampBulb.layers.set(NOINK);
  standGroup.add(lampBulb);
  root.add(standGroup);

  return {
    root,
    doorPivot,
    handlePivot,
    fanPivot,
    bedGroup,
    standGroup,
    pillowGroup,
    blanketMesh,
    blanketMat,
    reactorDome,
    reactorDomeMat,
    phoneGroup,
    winBgMat,
    moonBeam,
    lampBulbMat,
  };
}

export function buildHallway(assets: Scroll2amAssets): THREE.Group {
  const g = new THREE.Group();
  const FY = 0.06;
  const wf = cloneTexSet(assets.textures.wood_floor, 6.0, 1.5);
  const wp = cloneTexSet(assets.textures.painted_plaster_wall, 6.0, 1.5);
  const lin = cloneTexSet(assets.textures.rough_linen, 4.0, 1.0);

  const floorM = phong({
    map: wf.diff ?? planksHD(6.0, 1.5),
    normalMap: wf.nor ?? null,
    normalScale: new THREE.Vector2(0.75, 0.75),
    color: "#dfbe95",
    shininess: 22,
  });
  const wallM = phong({
    map: wallpaperTex("hall_v3", "#b8a08e", "#a48c7a", 6, 1),
    normalMap: wp.nor ?? null,
    normalScale: new THREE.Vector2(0.35, 0.35),
    shininess: 8,
  });
  const wainscotM = phong({
    map: wainscotTex("hall_v2", "#cfc5b8", "#b3a593", 8, 1),
    normalMap: wp.nor ?? null,
    shininess: 14,
  });
  const trimM = lam({ color: "#e8e3d8" });

  // Spacious Hallway (X = 1.65 .. 13.4 -> width 11.75, center 7.52; Z = -2.15 .. +0.25 -> depth 2.40, center -0.95)
  const floor = box(11.75, 0.14, 2.40, floorM, false, true);
  floor.position.set(7.52, FY - 0.07, -0.95);
  const runnerM = phong({
    map: rugTex("hall_v3", "#853841", "#c69c52", "#eadbbf"),
    normalMap: lin.nor ?? null,
    normalScale: new THREE.Vector2(0.45, 0.45),
    shininess: 4,
  });
  const runner = rBox(10.8, 0.02, 1.25, 0.02, 0.005, runnerM, false, true);
  runner.position.set(7.45, FY + 0.01, -0.95);
  const ceil = box(11.75, 0.12, 2.40, lam({ color: "#78736d" }), false, true);
  ceil.position.set(7.52, 2.94, -0.95);
  g.add(floor, runner, ceil);

  const wN = box(11.75, 1.94, 0.14, wallM, false, true); wN.position.set(7.52, 1.93, -2.22);
  const wND = box(11.75, 0.90, 0.15, wainscotM, false, true); wND.position.set(7.52, FY + 0.45, -2.22);
  const wS = box(11.75, 1.94, 0.14, wallM, false, true); wS.position.set(7.52, 1.93, 0.32);
  const wSD = box(11.75, 0.90, 0.15, wainscotM, false, true); wSD.position.set(7.52, FY + 0.45, 0.32);
  const wEnd = box(0.14, 2.90, 2.50, wallM, false, true); wEnd.position.set(13.45, 1.45, -0.95);
  g.add(wN, wND, wS, wSD, wEnd);

  for (const z of [-2.13, 0.23]) {
    const base = box(11.6, 0.14, 0.05, trimM, false, true); base.position.set(7.52, FY + 0.07, z);
    const rail = box(11.6, 0.07, 0.05, trimM, false, true); rail.position.set(7.52, 0.97, z);
    const crown = box(11.6, 0.10, 0.05, trimM, false, true); crown.position.set(7.52, 2.83, z);
    g.add(base, rail, crown);
  }

  // Wall sconces + Poly Haven console table + brass vase + potted fern + gallery frames
  const brassM = phong({ color: "#e5b856", specular: "#fff4c8", shininess: 80 });
  for (const sx of [4.2, 7.6, 11.0]) {
    const bracket = cyl(0.03, 0.04, 0.16, 10, brassM);
    bracket.rotation.x = Math.PI / 2;
    bracket.position.set(sx, 2.06, -2.06);
    const shade = cyl(0.08, 0.14, 0.18, 14, lam({ color: "#fff0cb" }));
    shade.position.set(sx, 2.20, -1.98);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 1.85, 1.05) })
    );
    glow.position.set(sx, 2.15, -1.98);
    glow.layers.set(NOINK);
    g.add(bracket, shade, glow);

    const frame = spawnModel(assets, "hanging_picture_frame_01", 0.58, { tint: "#dfb892" });
    frame.position.set(sx + 1.5, 1.44, -2.12);
    g.add(frame);
  }

  const consoleTbl = spawnModel(assets, "ClassicConsole_01", 0.78, { tint: "#e5c5a2" });
  consoleTbl.position.set(6.0, FY, -1.85);
  const vase = spawnModel(assets, "brass_vase_01", 0.32, { tint: "#f5e2ba" });
  vase.position.set(5.82, FY + 0.78, -1.85);
  const fernHall = buildPottedFern(assets, 0.15, 0.22, "#c26c48");
  fernHall.position.set(6.18, FY + 0.78, -1.85);
  g.add(consoleTbl, vase, fernHall);

  return g;
}

export function buildSuburbanYardAndTruck(assets: Scroll2amAssets): { root: THREE.Group; truckGroup: THREE.Group } {
  const root = new THREE.Group();

  const grTex = cloneTexSet(assets.textures.grass_ground, 16, 12);
  const grassM = phong({
    map: grassHD(12, 10),
    normalMap: grTex.nor ?? null,
    normalScale: new THREE.Vector2(0.55, 0.55),
    shininess: 5,
  });
  const asp = cloneTexSet(assets.textures.asphalt_02, 12, 2);
  const roadM = phong({
    map: asp.diff ?? null,
    normalMap: asp.nor ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
    color: "#9ca4b4",
    shininess: 10,
  });
  const walkM = phong({ map: clapboardTex("#dcd6c8", 4, 4), color: "#dcd6c8", shininess: 12 });
  const trimM = lam({ color: "#f6f2ea" });

  const sid = cloneTexSet(assets.textures.weathered_plank_siding, 3, 2);
  const clapBlue = phong({
    map: clapboardTex("#9fd2e6", 3, 2),
    normalMap: sid.nor ?? null,
    normalScale: new THREE.Vector2(0.75, 0.75),
    shininess: 14,
  });
  const clapSage = phong({
    map: clapboardTex("#f0d4a4", 3, 2),
    normalMap: sid.nor ?? null,
    normalScale: new THREE.Vector2(0.75, 0.75),
    shininess: 14,
  });
  const rf = cloneTexSet(assets.textures.ceramic_roof_01, 4, 3);
  const roofTerra = phong({
    map: rf.diff ?? roofShinglesTex("#c2644e", 4, 2),
    normalMap: rf.nor ?? null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    color: "#d4755e",
    shininess: 18,
  });

  // Broad lawn & asphalt neighborhood street + curbs (zero co-planar Z-fighting overlap!)
  const lawn = box(58, 0.14, 38, grassM, false, true);
  lawn.position.set(34.0, -0.11, 5.0);
  const road = box(58, 0.04, 5.8, roadM, false, true);
  road.position.set(34.0, -0.025, 11.45);
  const curb = rBox(58, 0.10, 0.24, 0.02, 0.005, walkM, true, true);
  curb.position.set(34.0, 0.02, 8.45);
  const drive = rBox(9.2, 0.04, 8.55, 0.05, 0.005, walkM, false, true);
  drive.position.set(28.2, -0.015, 4.10);
  const pathFront = rBox(7.2, 0.04, 2.2, 0.04, 0.004, walkM, false, true);
  pathFront.position.set(19.8, -0.015, 2.85);
  root.add(lawn, road, curb, drive, pathFront);

  for (let sx = 12; sx <= 56; sx += 2.6) {
    const stripe = box(1.3, 0.012, 0.15, lam({ color: "#f5c742" }), false, false);
    stripe.position.set(sx, 0.006, 11.4);
    root.add(stripe);
  }

  // ---- OLD HOUSE EXTERIOR (X = 19.6, Z = -1.2) ----
  const oldH = new THREE.Group();
  oldH.position.set(19.6, 0, -1.2);
  const plinth = rBox(6.5, 0.42, 5.0, 0.02, 0.01, walkM); plinth.position.y = 0.21;
  const body = box(6.3, 4.0, 4.8, clapBlue); body.position.y = 2.20;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.85, 2.3, 4), roofTerra);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.30; // base 4.15 -> cleanly meets wall top 4.20 with overhang!
  roof.castShadow = true;
  const chimney = rBox(0.75, 1.8, 0.75, 0.02, 0.01, lam({ color: "#9e4d42" }));
  chimney.position.set(1.9, 5.1, -0.8);
  const porchBase = rBox(3.4, 0.22, 1.35, 0.03, 0.01, walkM);
  porchBase.position.set(0, 0.11, 2.95);
  for (const cx of [-1.45, 1.45]) {
    const col = cyl(0.08, 0.09, 2.65, 12, trimM);
    col.position.set(cx, 1.50, 3.45);
    oldH.add(col);
  }
  const porchRoof = rBox(3.6, 0.18, 1.55, 0.04, 0.01, roofTerra);
  porchRoof.position.set(0, 2.86, 3.05);
  const door = rBox(1.02, 2.15, 0.09, 0.02, 0.008, lam({ map: doorPanelTex("#cc4442", "#962a2a") }));
  door.position.set(0, 1.28, 2.42);
  for (const wx of [-1.95, 1.95]) {
    const frame = rBox(1.22, 1.42, 0.08, 0.02, 0.008, trimM); frame.position.set(wx, 1.95, 2.40);
    const win = box(1.06, 1.24, 0.09, lam({ map: windowBackdropTex(false) })); win.position.set(wx, 1.95, 2.42);
    const sill = rBox(1.30, 0.07, 0.14, 0.015, 0.005, trimM); sill.position.set(wx, 1.26, 2.45);
    oldH.add(frame, win, sill);
  }
  // Poly Haven glowing Lantern on porch
  const lanternOld = spawnModel(assets, "Lantern_01", 0.40, { emissiveGlass: "#ffd682" });
  lanternOld.position.set(0.88, 2.34, 2.55);
  oldH.add(plinth, body, roof, chimney, porchBase, porchRoof, door, lanternOld);
  root.add(oldH);

  // Chamfered Picket Fence along yard front
  for (let fx = 14.5; fx <= 23.2; fx += 0.36) {
    const picket = rBox(0.11, 0.72, 0.045, 0.02, 0.006, trimM);
    picket.position.set(fx, 0.36, 7.25);
    root.add(picket);
  }
  const rail = box(8.9, 0.06, 0.045, trimM); rail.position.set(18.85, 0.45, 7.22);
  root.add(rail);

  // Poly Haven Street Lamp, Parked Neighbor Covered Car & Smooth Stylized Trees + Potted Porch Ferns
  const streetLamp = spawnModel(assets, "street_lamp_01", 3.4, { tint: "#d6dbe6", emissiveGlass: "#ffe8aa" });
  streetLamp.position.set(22.8, -0.04, 7.75);
  root.add(streetLamp);

  const neighborCar = spawnModel(assets, "covered_car", 1.50, { tint: "#c8d0de", rotY: 0.08 });
  neighborCar.position.set(14.8, -0.02, 10.6);
  root.add(neighborCar);

  const treeTrunkM = lam({ color: "#7a4c2d" });
  const treeLeafM = lam({ color: "#589e3c" });
  for (const [tx, tz, sc] of [[14.2, 1.4, 1.15], [23.6, -2.0, 1.05], [40.2, 5.2, 1.15], [53.2, 1.5, 1.10]] as const) {
    root.add(buildOrganicTree(tx, tz, sc, treeTrunkM, treeLeafM));
  }
  for (const [fx, fy, fz] of [[17.85, 0.19, 2.18], [21.35, 0.19, 2.18], [44.9, 0.0, 1.85], [50.4, 0.0, 1.85]] as const) {
    const f = buildPottedFern(assets, 0.24, 0.32, "#ba6242");
    f.position.set(fx, fy, fz);
    root.add(f);
  }

  // Clean Yard Sign with House + Key Icon on planar UV-mapped faces (100% clear of left frame edge!)
  const sign = new THREE.Group();
  sign.position.set(17.78, -0.04, 5.15);
  sign.rotation.y = 0.16;
  const postV = rBox(0.09, 1.72, 0.09, 0.02, 0.005, trimM); postV.position.y = 0.86;
  const postH = rBox(1.06, 0.08, 0.08, 0.015, 0.005, trimM); postH.position.set(0.45, 1.66, 0);
  const board = rBox(0.96, 0.72, 0.05, 0.03, 0.008, trimM);
  board.position.set(0.50, 1.24, 0);
  const signFaceMat = lam({ map: saleSignTex() });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.68), signFaceMat);
  signFront.position.set(0.50, 1.24, 0.028);
  const signBack = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.68), signFaceMat);
  signBack.position.set(0.50, 1.24, -0.028);
  signBack.rotation.y = Math.PI;
  sign.add(postV, postH, board, signFront, signBack);
  root.add(sign);

  // ---- DETAILED MOVING BOX TRUCK (X = 28.2, Z = 2.8, open rear +X!) ----
  const truckGroup = new THREE.Group();
  truckGroup.position.set(28.2, 0, 2.8);

  const truckYellow = phong({ color: "#f5b038", specular: "#fff2c2", shininess: 48 });
  const cabRed = phong({ color: "#e35836", specular: "#ffcbb8", shininess: 56 });
  const metalM = phong({ color: "#9ba6b8", specular: "#eef4ff", shininess: 78 });
  const tireM = phong({ color: "#252936", shininess: 18 });
  const headlightM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.25) });
  const pl = cloneTexSet(assets.textures.brown_planks_03, 2, 1);
  const woodTrailerM = phong({ map: pl.diff ?? null, normalMap: pl.nor ?? null, color: "#9d7652", shininess: 14 });

  // Detailed beveled Cab + Hood + Grille + Bumper + Windshield + Mirrors + Headlights
  const cab = rBox(1.78, 1.92, 2.16, 0.14, 0.03, cabRed); cab.position.set(-2.35, 1.38, 0);
  const hood = rBox(0.92, 1.12, 2.04, 0.14, 0.03, cabRed); hood.position.set(-3.45, 0.96, 0);
  const windshield = rBox(0.08, 0.76, 1.84, 0.04, 0.01, phong({ color: "#9acdf7", specular: "#ffffff", shininess: 95 }));
  windshield.position.set(-3.24, 1.85, 0);
  const cabSideWin = rBox(0.86, 0.64, 2.20, 0.06, 0.01, phong({ color: "#588ec9", specular: "#ffffff", shininess: 95 }));
  cabSideWin.position.set(-2.36, 1.86, 0);
  const exhaustL = cyl(0.055, 0.055, 1.95, 10, metalM); exhaustL.position.set(-1.52, 2.15, -1.10);
  const exhaustR = cyl(0.055, 0.055, 1.95, 10, metalM); exhaustR.position.set(-1.52, 2.15, 1.10);
  const bumper = rBox(0.22, 0.22, 2.18, 0.04, 0.01, metalM); bumper.position.set(-3.92, 0.42, 0);
  const grille = rBox(0.06, 0.56, 1.18, 0.04, 0.01, metalM); grille.position.set(-3.91, 0.92, 0);
  truckGroup.add(cab, hood, windshield, cabSideWin, exhaustL, exhaustR, bumper, grille);
  for (const lz of [-0.76, 0.76]) {
    const hl = cyl(0.11, 0.11, 0.06, 12, headlightM);
    hl.rotation.z = Math.PI / 2;
    hl.position.set(-3.91, 0.84, lz);
    const mirror = rBox(0.08, 0.28, 0.12, 0.02, 0.006, tireM);
    mirror.position.set(-2.95, 1.72, Math.sign(lz) * 1.18);
    truckGroup.add(hl, mirror);
  }

  for (const [wx, wz] of [[-3.15, -1.06], [-3.15, 1.06], [1.85, -1.06], [1.85, 1.06]] as const) {
    const tire = cyl(0.43, 0.43, 0.28, 20, tireM);
    tire.rotation.x = Math.PI / 2; tire.position.set(wx, 0.43, wz);
    const hub = cyl(0.21, 0.21, 0.30, 14, metalM);
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.43, wz);
    const arch = rBox(1.06, 0.28, 0.34, 0.08, 0.01, tireM);
    arch.position.set(wx, 0.72, wz);
    truckGroup.add(tire, hub, arch);
  }

  // Corrugated Aluminum Cargo Box (interior floor Y=0.78, open rear +X!)
  const tFloor = box(4.65, 0.14, 2.34, woodTrailerM, true, true); tFloor.position.set(0.9, 0.71, 0);
  const tRoof = rBox(4.65, 0.14, 2.34, 0.06, 0.02, truckYellow, false, true); tRoof.position.set(0.9, 2.98, 0);
  const tFront = box(0.12, 2.28, 2.34, truckYellow, true, true); tFront.position.set(-1.35, 1.88, 0);
  const tSideN = box(4.65, 2.28, 0.12, truckYellow, false, true); tSideN.position.set(0.9, 1.88, -1.17);
  const tSideS = box(4.65, 2.28, 0.12, truckYellow, false, true); tSideS.position.set(0.9, 1.88, 1.17);
  truckGroup.add(tFloor, tRoof, tFront, tSideN, tSideS);

  // Exterior structural metal ribs + navy/crimson trim band along cargo trailer (zero text!)
  for (const sz of [-1.24, 1.24]) {
    const belt = box(4.65, 0.16, 0.03, phong({ color: "#2d4c7a", shininess: 40 }));
    belt.position.set(0.9, 1.56, sz);
    const accent = box(4.65, 0.07, 0.035, cabRed);
    accent.position.set(0.9, 1.70, sz);
    truckGroup.add(belt, accent);
  }
  for (const rx of [-0.8, 0.4, 1.6, 2.8]) {
    for (const sz of [-1.24, 1.24]) {
      const rib = box(0.08, 2.22, 0.04, metalM);
      rib.position.set(rx, 1.88, sz);
      truckGroup.add(rib);
    }
  }
  const rampM = phong({ color: "#4d5566", specular: "#98a4b8", shininess: 35 });
  const ramp = rBox(2.45, 0.08, 1.88, 0.02, 0.008, rampM);
  ramp.position.set(4.38, 0.39, 0);
  ramp.rotation.z = -0.34;
  truckGroup.add(ramp);

  // Real Poly Haven Hand Truck & Cleaned Cardboard Moving Boxes inside Trailer!
  const dolly = spawnModel(assets, "hand_truck", 1.12, { rotY: 0.4 });
  dolly.position.set(1.70, 0.78, -0.78);
  truckGroup.add(dolly);

  for (const [bx, bz, bh, rot] of [
    [-0.78, -0.62, 0.68, 0.12],
    [-0.75, 0.62, 0.72, -0.18],
    [0.95, -0.68, 0.60, 0.25],
    [1.08, 0.68, 0.58, -0.10],
  ] as const) {
    const cb = spawnModel(assets, "cardboard_box_01", bh, { tint: "#edd6b8", rotY: rot });
    cb.position.set(bx, 0.78, bz);
    truckGroup.add(cb);
  }

  // Hero's custom open-top cardboard hide box with neatly folded-down flaps & stacked cozy pillow
  const cbTex = cardboardTex();
  const boxM = lam({ map: cbTex });
  const heroBox = new THREE.Group();
  heroBox.position.set(-0.05, 0.78, 0.0); // world (28.15, 0.78, 2.8)
  const hbBack = box(0.06, 0.64, 0.86, boxM); hbBack.position.set(-0.42, 0.32, 0);
  const hbSideN = box(0.84, 0.64, 0.06, boxM); hbSideN.position.set(0, 0.32, -0.42);
  const hbSideS = box(0.84, 0.64, 0.06, boxM); hbSideS.position.set(0, 0.32, 0.42);
  const hbFront = box(0.06, 0.42, 0.86, boxM); hbFront.position.set(0.42, 0.21, 0);
  // Flaps folded neatly downward outside the box rims (never sticking up behind Hero!)
  const flapL = box(0.84, 0.04, 0.28, boxM); flapL.position.set(0, 0.52, -0.52); flapL.rotation.x = 1.48;
  const flapR = box(0.84, 0.04, 0.28, boxM); flapR.position.set(0, 0.52, 0.52); flapR.rotation.x = -1.48;
  // Crisp white packed quilt/pillows stacked neatly on rear cardboard box for bright sunlit specular contrast
  const packPillow = rBox(0.46, 0.24, 0.56, 0.08, 0.025, phong({ color: "#ffffff", specular: "#ffffff", shininess: 42 }));
  packPillow.position.set(-0.70, 0.82, -0.58);
  const packSheet = rBox(0.44, 0.16, 0.48, 0.06, 0.02, phong({ color: "#fdfdf9", shininess: 32 }));
  packSheet.position.set(-0.70, 1.00, -0.56);
  heroBox.add(hbBack, hbSideN, hbSideS, hbFront, flapL, flapR, packPillow, packSheet);
  truckGroup.add(heroBox);
  root.add(truckGroup);

  // ---- NEW HOUSE EXTERIOR (X = 48.0, sun filters naturally through open foyer & side light!) ----
  const NX = 48.0;
  const newPlinth = rBox(7.0, 0.24, 6.2, 0.02, 0.01, walkM); newPlinth.position.set(NX - 0.35, -0.07, -0.80);
  const newExtN = box(7.0, 4.0, 0.28, clapSage, false, true); newExtN.position.set(NX - 0.35, 2.20, -3.95);
  const newExtW = box(0.28, 4.0, 6.1, clapSage, false, true); newExtW.position.set(NX - 3.70, 2.20, -0.85);
  const newExtE = box(0.28, 4.0, 6.1, clapSage, false, true); newExtE.position.set(NX + 3.00, 2.20, -0.85);
  // Roof casts no opaque blocker onto sunlit move-in interior while keeping crisp silhouette
  const newExtRoof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.45, 4), roofTerra);
  newExtRoof.rotation.y = Math.PI / 4;
  newExtRoof.position.set(NX - 0.35, 5.20, -0.85);
  newExtRoof.castShadow = false;

  const archL = rBox(0.36, 3.3, 0.36, 0.03, 0.01, trimM, false, true); archL.position.set(NX - 2.38, 1.65, 2.18);
  const archR = rBox(0.36, 3.3, 0.36, 0.03, 0.01, trimM, false, true); archR.position.set(NX + 1.68, 1.65, 2.18);
  const archTop = rBox(4.8, 0.96, 0.42, 0.04, 0.015, trimM, false, true); archTop.position.set(NX - 0.35, 3.62, 2.18);
  const lanternNew = spawnModel(assets, "Lantern_01", 0.34, { emissiveGlass: "#ffd682" });
  lanternNew.position.set(NX + 1.38, 2.55, 2.38);
  root.add(newPlinth, newExtN, newExtW, newExtE, newExtRoof, archL, archR, archTop, lanternNew);

  return { root, truckGroup };
}

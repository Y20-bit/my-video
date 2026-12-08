import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import {
  planksHD, wallpaperTex, rugTex, quiltTex, posterArtTex, analogClockTex,
  phoneUiTex, doorPanelTex, clapboardTex, roofShinglesTex, grassHD,
  cardboardTex, saleSignTex, windowBackdropTex,
} from "./paint";

export const lam = (opts: THREE.MeshLambertMaterialParameters, liftK = 1) =>
  twoTone(new THREE.MeshLambertMaterial(opts), liftK);

export const phong = (opts: THREE.MeshPhongMaterialParameters, liftK = 1) =>
  twoTone(new THREE.MeshPhongMaterial(opts), liftK);

export function box(
  w: number, h: number, d: number,
  mat: THREE.Material,
  cast = true, recv = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = cast;
  m.receiveShadow = recv;
  return m;
}

export function cyl(
  rt: number, rb: number, h: number, seg: number,
  mat: THREE.Material,
  cast = true, recv = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = cast;
  m.receiveShadow = recv;
  return m;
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
  blanketMat: THREE.MeshLambertMaterial;
  reactorDome: THREE.Mesh;
  reactorDomeMat: THREE.MeshBasicMaterial;
  monsterEyes: THREE.Group;
  phoneGroup: THREE.Group;
  winBgMat: THREE.MeshBasicMaterial;
  moonBeam: THREE.Mesh;
  lampBulbMat: THREE.MeshBasicMaterial;
}

export function buildBedroomUnit(offsetX: number, isNew: boolean): BedroomRig {
  const root = new THREE.Group();
  root.position.set(offsetX, 0, 0);

  const FY = 0.06; // Raised above exterior terrain (top at -0.04) so grass never bleeds!
  const floorM = lam({ map: planksHD(2.2, 2.8) });
  const wallM = lam({ map: wallpaperTex(isNew ? "new" : "old", "#d9dff0", "#cbd3ea", 3, 1) });
  const trimM = lam({ color: "#f2efe6" });
  const woodDark = lam({ color: "#784c2e" });
  const woodMid = lam({ color: "#a66d40" });
  const brassM = phong({ color: "#e0b34c", specular: "#fff2c2", shininess: 70 });

  // Floor (X: -2.25 .. +1.65 -> width 3.90, center -0.30; Z: -3.70 .. +1.90 -> depth 5.60, center -0.90)
  const floor = box(3.90, 0.14, 5.60, floorM, false, true);
  floor.position.set(-0.30, FY - 0.07, -0.90);
  root.add(floor);

  // Woven area rug under bed
  const rug = box(2.45, 0.018, 2.45, lam({ map: rugTex("bed", "#4d679e", "#d9825b", "#f0d399") }), false, true);
  rug.position.set(-0.55, FY + 0.009, -2.12);
  root.add(rug);

  // Ceiling (Y = 2.88)
  const ceil = box(3.90, 0.12, 5.60, lam({ color: "#edeae2" }), false, true);
  ceil.position.set(-0.30, 2.94, -0.90);
  root.add(ceil);

  // Ceiling fan + frosted dome light
  const fanPivot = new THREE.Group();
  fanPivot.position.set(-0.15, 2.88, -1.25);
  const fanRod = cyl(0.035, 0.035, 0.22, 12, brassM);
  fanRod.position.y = -0.11;
  fanPivot.add(fanRod);
  const fanDome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), lam({ color: "#f6f2e2" }));
  fanDome.position.y = -0.24;
  fanPivot.add(fanDome);
  for (let i = 0; i < 4; i++) {
    const blade = box(0.58, 0.02, 0.14, woodMid);
    blade.position.set(Math.cos((i * Math.PI) / 2) * 0.34, -0.18, Math.sin((i * Math.PI) / 2) * 0.34);
    blade.rotation.y = -(i * Math.PI) / 2;
    fanPivot.add(blade);
  }
  root.add(fanPivot);

  // Back wall (Z = -3.70)
  const backW = box(3.90, 2.90, 0.14, wallM, false, true);
  backW.position.set(-0.30, 1.45, -3.77);
  root.add(backW);

  // Moldings along back wall
  for (const [my, mh] of [[FY + 0.07, 0.14], [0.98, 0.06], [2.82, 0.12]] as const) {
    const m = box(3.90, mh, 0.04, trimM, false, true);
    m.position.set(-0.30, my, -3.68);
    root.add(m);
  }

  // Framed posters on back wall (zero text)
  const makePoster = (kind: "saturn" | "mountain", x: number, y: number, w: number, h: number) => {
    const g = new THREE.Group();
    g.position.set(x, y, -3.67);
    const frame = box(w + 0.06, h + 0.06, 0.03, woodDark);
    const art = box(w, h, 0.035, lam({ map: posterArtTex(kind) }), false, true);
    g.add(frame, art);
    return g;
  };
  root.add(makePoster("saturn", -0.68, 1.78, 0.50, 0.64));
  root.add(makePoster("mountain", 0.18, 1.84, 0.44, 0.56));

  // Dark Corner Props (Bookshelf & coat-rack "monster" silhouette at X = +0.76..+1.30, Z = -3.38)
  const shelf = new THREE.Group();
  shelf.position.set(0.74, FY, -3.42);
  shelf.add(
    (() => { const m = box(0.76, 1.42, 0.32, woodDark); m.position.y = 0.71; return m; })()
  );
  for (let r = 0; r < 3; r++) {
    const pl = box(0.68, 0.03, 0.34, woodMid);
    pl.position.set(0, 0.36 + r * 0.40, 0.02);
    shelf.add(pl);
    const bCols = ["#d9534f", "#f0ad4e", "#5bc0de", "#5cb85c", "#8e64b8"];
    for (let b = 0; b < 4; b++) {
      const bk = box(0.06, 0.24 + (b % 3) * 0.03, 0.22, lam({ color: bCols[(b + r) % 5] }));
      bk.position.set(-0.22 + b * 0.13, 0.50 + r * 0.40, 0.04);
      if (b === 3) bk.rotation.z = -0.18;
      shelf.add(bk);
    }
  }
  root.add(shelf);

  // Coat rack in dark corner (spooky silhouette for "He's behind you.")
  const rack = new THREE.Group();
  rack.position.set(1.30, FY, -3.22);
  const rackPole = cyl(0.035, 0.05, 1.70, 10, woodDark);
  rackPole.position.y = 0.85;
  const rackBase = cyl(0.22, 0.26, 0.05, 12, woodDark);
  rackBase.position.y = 0.025;
  const coatBlob = cyl(0.14, 0.20, 0.68, 10, lam({ color: "#2d334d" }));
  coatBlob.position.y = 1.22;
  const hatTop = cyl(0.17, 0.17, 0.12, 12, lam({ color: "#3d2f45" }));
  hatTop.position.y = 1.74;
  rack.add(rackPole, rackBase, coatBlob, hatTop);

  // Eerie cartoon glowing eyes tucked under coat rack hat brim during pointCorner..momSprint
  const monsterEyes = new THREE.Group();
  monsterEyes.position.set(0, 1.62, 0.16);
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 0.45) });
  for (const ex of [-0.048, 0.048]) {
    const em = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), eyeMat);
    em.position.set(ex, 0, 0);
    em.layers.set(NOINK);
    monsterEyes.add(em);
  }
  monsterEyes.visible = false;
  rack.add(monsterEyes);
  root.add(rack);

  // Left wall with Moonlit Window (X = -2.25)
  const lwBack = box(0.14, 2.90, 1.55, wallM, false, true);
  lwBack.position.set(-2.32, 1.45, -2.97);
  const lwFront = box(0.14, 2.90, 2.85, wallM, false, true);
  lwFront.position.set(-2.32, 1.45, 0.48);
  const lwUnder = box(0.14, 1.05, 1.25, wallM, false, true);
  lwUnder.position.set(-2.32, 0.525, -1.57);
  const lwOver = box(0.14, 0.58, 1.25, wallM, false, true);
  lwOver.position.set(-2.32, 2.60, -1.57);
  root.add(lwBack, lwFront, lwUnder, lwOver);

  // Window frame, sill, muntins, curtains, night backdrop
  const winSill = box(0.24, 0.05, 1.32, trimM);
  winSill.position.set(-2.21, 1.05, -1.57);
  const winTop = box(0.18, 0.06, 1.32, trimM);
  winTop.position.set(-2.23, 2.30, -1.57);
  const mullionV = box(0.05, 1.24, 0.05, trimM);
  mullionV.position.set(-2.23, 1.68, -1.57);
  const mullionH = box(0.05, 0.05, 1.24, trimM);
  mullionH.position.set(-2.23, 1.68, -1.57);
  root.add(winSill, winTop, mullionV, mullionH);

  const curtainM = lam({ color: "#4e6194" });
  const cLeft = box(0.09, 1.42, 0.28, curtainM);
  cLeft.position.set(-2.17, 1.66, -2.13);
  const cRight = box(0.09, 1.42, 0.28, curtainM);
  cRight.position.set(-2.17, 1.66, -1.01);
  const rod = cyl(0.018, 0.018, 1.56, 10, brassM);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(-2.15, 2.38, -1.57);
  root.add(cLeft, cRight, rod);

  const winBgMat = new THREE.MeshBasicMaterial({ map: windowBackdropTex(true) });
  const winBg = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), winBgMat);
  winBg.position.set(-2.47, 1.68, -1.57);
  winBg.rotation.y = Math.PI / 2;
  winBg.layers.set(NOINK);
  root.add(winBg);

  const moonBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.15),
    new THREE.MeshBasicMaterial({ color: "#8cb4ff", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
  );
  moonBeam.position.set(-1.10, FY + 0.025, -1.57);
  moonBeam.rotation.x = -Math.PI / 2;
  moonBeam.layers.set(NOINK);
  root.add(moonBeam);

  // Right wall with Doorway at Z = -1.55 .. -0.35 (center Z = -0.95, X = +1.65)
  const rwBack = box(0.14, 2.90, 2.15, wallM, false, true);
  rwBack.position.set(1.72, 1.45, -2.625);
  const rwFront = box(0.14, 2.90, 2.25, wallM, false, true);
  rwFront.position.set(1.72, 1.45, 0.775);
  const rwTop = box(0.14, 0.58, 1.20, wallM, false, true);
  rwTop.position.set(1.72, 2.61, -0.95);
  root.add(rwBack, rwFront, rwTop);

  // Door frame trim on right wall
  const dfL = box(0.18, 2.26, 0.08, trimM); dfL.position.set(1.69, FY + 1.13, -1.57);
  const dfR = box(0.18, 2.26, 0.08, trimM); dfR.position.set(1.69, FY + 1.13, -0.33);
  const dfT = box(0.18, 0.08, 1.32, trimM); dfT.position.set(1.69, FY + 2.26, -0.95);
  root.add(dfL, dfR, dfT);

  // Front wall (only in Old Bedroom; New Bedroom keeps foyer open for single-take camera arrival!)
  if (!isNew) {
    const frontW = box(3.90, 2.90, 0.14, wallM, false, true);
    frontW.position.set(-0.30, 1.45, 1.97);
    root.add(frontW);
  } else {
    // Sunlit foyer extension floor (above grass!)
    const foyerFloor = box(3.90, 0.14, 2.8, floorM, false, true);
    foyerFloor.position.set(-0.30, FY - 0.07, 3.3);
    root.add(foyerFloor);
  }

  // ---- ANIMATED BEDROOM DOOR & BRASS LEVER HANDLE ----
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.65, FY, -1.55); // Hinge edge at Z = -1.55
  const doorMesh = box(0.06, 2.22, 1.18, lam({ map: doorPanelTex() }));
  doorMesh.position.set(0, 1.11, 0.59);
  doorPivot.add(doorMesh);

  // Brass hinges
  for (const hy of [0.42, 1.12, 1.82]) {
    const hng = cyl(0.018, 0.018, 0.10, 10, brassM);
    hng.position.set(-0.03, hy, 0.02);
    doorPivot.add(hng);
  }

  // Handle plate + rotating lever handle (both sides of door!)
  const plate = box(0.08, 0.18, 0.06, brassM);
  plate.position.set(0, 1.00, 1.04);
  doorPivot.add(plate);

  const handlePivot = new THREE.Group();
  handlePivot.position.set(0, 1.02, 1.05);
  for (const sx of [-0.055, 0.055]) {
    const stem = cyl(0.014, 0.014, 0.05, 10, brassM);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(sx * 0.5, 0, 0);
    const lever = box(0.022, 0.026, 0.13, brassM);
    lever.position.set(sx, 0, -0.05);
    handlePivot.add(stem, lever);
  }
  doorPivot.add(handlePivot);
  root.add(doorPivot);

  // ---- HERO BED GROUP ----
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-0.68, FY, -2.35);

  const headB = box(1.36, 1.10, 0.10, woodDark);
  headB.position.set(0, 0.55, -1.08);
  const footB = box(1.36, 0.52, 0.08, woodDark);
  footB.position.set(0, 0.26, 1.02);
  const sideFrame = box(1.32, 0.22, 2.08, woodDark);
  sideFrame.position.set(0, 0.25, -0.03);
  const mattress = box(1.24, 0.22, 1.98, lam({ color: "#f2efe6" }));
  mattress.position.set(0, 0.44, -0.03);
  bedGroup.add(headB, footB, sideFrame, mattress);

  // Plump pillow
  const pillowGroup = new THREE.Group();
  pillowGroup.position.set(0, 0.60, -0.76);
  const pillowMesh = box(0.76, 0.14, 0.42, lam({ color: "#fbf9f2" }));
  pillowGroup.add(pillowMesh);
  bedGroup.add(pillowGroup);

  // Reactive glowing blanket + nuclear reactor bulge dome
  const blanketMat = lam({ map: quiltTex("hero", "#3d70b8", "#65a0e8") });
  const blanketMesh = box(1.28, 0.18, 1.32, blanketMat);
  blanketMesh.position.set(0, 0.54, 0.30);
  bedGroup.add(blanketMesh);

  const reactorDomeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.45, 1.85, 0.72),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const reactorDome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 12), reactorDomeMat);
  reactorDome.scale.set(1.0, 0.45, 1.15);
  reactorDome.position.set(0, 0.60, 0.24);
  reactorDome.layers.set(NOINK);
  bedGroup.add(reactorDome);

  // Smartphone prop (shown during pillow tuck so it never doubles Hero's in-hand 2D phone!)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0, 0.88, -0.34);
  const phoneBody = box(0.11, 0.20, 0.016, lam({ color: "#1a1d28" }));
  const phoneScr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.092, 0.175),
    new THREE.MeshBasicMaterial({ map: phoneUiTex(), color: new THREE.Color(1.4, 1.65, 1.9) })
  );
  phoneScr.position.z = 0.010;
  phoneScr.layers.set(NOINK);
  phoneGroup.add(phoneBody, phoneScr);
  bedGroup.add(phoneGroup);
  root.add(bedGroup);

  // ---- NIGHTSTAND + 2:00 ANALOG CLOCK + BEDSIDE LAMP ----
  const standGroup = new THREE.Group();
  standGroup.position.set(-1.76, FY, -3.14);
  const standBody = box(0.54, 0.60, 0.48, woodDark);
  standBody.position.y = 0.32;
  const standTop = box(0.58, 0.04, 0.52, woodMid);
  standTop.position.y = 0.63;
  for (const dy of [0.22, 0.46]) {
    const drw = box(0.44, 0.18, 0.04, woodMid);
    drw.position.set(0, dy, 0.24);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), brassM);
    knob.position.set(0, dy, 0.27);
    standGroup.add(drw, knob);
  }
  standGroup.add(standBody, standTop);

  // Analog 2:00 alarm clock on nightstand
  const clockBody = cyl(0.095, 0.095, 0.06, 18, lam({ color: "#d64545" }));
  clockBody.rotation.x = Math.PI / 2;
  clockBody.position.set(0.13, 0.76, 0.05);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.082, 24),
    new THREE.MeshBasicMaterial({ map: analogClockTex() })
  );
  clockFace.position.set(0.13, 0.76, 0.084);
  clockFace.layers.set(NOINK);
  for (const bx of [-0.06, 0.06]) {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), brassM);
    bell.position.set(0.13 + bx, 0.86, 0.05);
    standGroup.add(bell);
  }
  standGroup.add(clockBody, clockFace);

  // Bedside lamp
  const lampBase = cyl(0.06, 0.085, 0.16, 14, lam({ color: "#4e8ca8" }));
  lampBase.position.set(-0.14, 0.73, -0.05);
  const lampShade = cyl(0.09, 0.15, 0.20, 16, lam({ color: "#f6ebd2" }));
  lampShade.position.set(-0.14, 0.90, -0.05);
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.0, 0.7) });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), lampBulbMat);
  lampBulb.position.set(-0.14, 0.85, -0.05);
  lampBulb.layers.set(NOINK);
  standGroup.add(lampBase, lampShade, lampBulb);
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
    monsterEyes,
    phoneGroup,
    winBgMat,
    moonBeam,
    lampBulbMat,
  };
}

export function buildHallway(): THREE.Group {
  const g = new THREE.Group();
  const FY = 0.06;
  const floorM = lam({ map: planksHD(5.0, 0.9) });
  const wallM = lam({ map: wallpaperTex("hall", "#d8c8b6", "#ccb7a1", 5, 1) });
  const trimM = lam({ color: "#f2efe6" });
  const woodDark = lam({ color: "#724628" });

  // Floor & Ceiling (X = +1.65 .. +11.65 -> width 10.0, center 6.65; Z = -1.85 .. -0.05 -> depth 1.80, center -0.95)
  const floor = box(10.0, 0.14, 1.8, floorM, false, true);
  floor.position.set(6.65, FY - 0.07, -0.95);
  const runner = box(9.4, 0.018, 1.05, lam({ map: rugTex("hall", "#a83e42", "#e2b254", "#f5e6c8") }), false, true);
  runner.position.set(6.65, FY + 0.009, -0.95);
  const ceil = box(10.0, 0.12, 1.8, lam({ color: "#eeeae0" }), false, true);
  ceil.position.set(6.65, 2.94, -0.95);
  g.add(floor, runner, ceil);

  // Side walls
  const wN = box(10.0, 2.90, 0.14, wallM, false, true);
  wN.position.set(6.65, 1.45, -1.92);
  const wS = box(10.0, 2.90, 0.14, wallM, false, true);
  wS.position.set(6.65, 1.45, 0.02);
  const wEnd = box(0.14, 2.90, 1.9, wallM, false, true);
  wEnd.position.set(11.72, 1.45, -0.95);
  g.add(wN, wS, wEnd);

  for (const z of [-1.83, -0.07]) {
    const base = box(9.9, 0.14, 0.04, trimM, false, true);
    base.position.set(6.65, FY + 0.07, z);
    const crown = box(9.9, 0.10, 0.04, trimM, false, true);
    crown.position.set(6.65, 2.83, z);
    g.add(base, crown);
  }

  // Wall sconces + framed pictures along hallway
  for (const sx of [3.8, 6.8, 9.8]) {
    const shade = cyl(0.08, 0.13, 0.18, 12, lam({ color: "#fff0cb" }));
    shade.position.set(sx, 2.15, -1.74);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.1) })
    );
    glow.position.set(sx, 2.12, -1.74);
    glow.layers.set(NOINK);
    g.add(shade, glow);

    const pic = box(0.46, 0.56, 0.03, woodDark);
    pic.position.set(sx + 1.2, 1.56, -1.82);
    const art = box(0.38, 0.48, 0.036, lam({ map: posterArtTex(sx > 6 ? "mountain" : "saturn") }), false, true);
    art.position.set(sx + 1.2, 1.56, -1.82);
    g.add(pic, art);
  }

  return g;
}

export function buildSuburbanYardAndTruck(): { root: THREE.Group; truckGroup: THREE.Group } {
  const root = new THREE.Group();

  const grassM = lam({ map: grassHD(12, 10) });
  const roadM = lam({ color: "#43495c" });
  const walkM = lam({ color: "#dad4c6" });
  const trimM = lam({ color: "#f6f2ea" });
  const clapBlue = lam({ map: clapboardTex("#88bcd0", 3, 2) });
  const clapCream = lam({ map: clapboardTex("#e8c896", 3, 2) });
  const roofTerra = lam({ map: roofShinglesTex("#c2644e", 4, 2) });

  // Broad lawn (top at Y = -0.04 so indoor +0.06 floors never z-fight!) + asphalt street
  const lawn = box(46, 0.14, 34, grassM, false, true);
  lawn.position.set(27.0, -0.11, 4.0);
  const road = box(46, 0.04, 5.4, roadM, false, true);
  road.position.set(27.0, -0.02, 11.2);
  const drive = box(8.5, 0.04, 9.0, walkM, false, true);
  drive.position.set(26.0, -0.02, 4.2);
  root.add(lawn, road, drive);

  // Dashed yellow street center stripes
  for (let sx = 12; sx <= 44; sx += 2.6) {
    const stripe = box(1.3, 0.01, 0.14, lam({ color: "#f5c742" }), false, false);
    stripe.position.set(sx, 0.005, 11.2);
    root.add(stripe);
  }

  // ---- OLD HOUSE EXTERIOR (X = +18.2, Z = -0.8) ----
  const oldH = new THREE.Group();
  oldH.position.set(18.2, 0, -0.8);
  const body = box(6.2, 4.2, 4.8, clapBlue);
  body.position.y = 2.1;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 4), roofTerra);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.4;
  roof.castShadow = true;
  const porch = box(3.2, 0.24, 1.4, walkM);
  porch.position.set(0, 0.12, 2.9);
  const door = box(1.0, 2.15, 0.08, lam({ color: "#d4423f" }));
  door.position.set(0, 1.25, 2.42);
  for (const wx of [-1.85, 1.85]) {
    const win = box(1.05, 1.25, 0.08, lam({ map: windowBackdropTex(false) }));
    win.position.set(wx, 1.95, 2.42);
    const frame = box(1.18, 1.38, 0.05, trimM);
    frame.position.set(wx, 1.95, 2.40);
    oldH.add(frame, win);
  }
  oldH.add(body, roof, porch, door);
  root.add(oldH);

  // White picket fence along front lawn
  for (let fx = 14.0; fx <= 22.0; fx += 0.36) {
    const picket = box(0.11, 0.72, 0.04, trimM);
    picket.position.set(fx, 0.36, 7.2);
    root.add(picket);
  }
  const rail = box(8.2, 0.06, 0.04, trimM);
  rail.position.set(18.0, 0.45, 7.18);
  root.add(rail);

  // Stylized Trees & Bushes
  for (const [tx, tz, sc] of [[14.4, 1.8, 1.15], [22.2, -1.6, 0.95], [34.5, 4.8, 1.1]] as const) {
    const trunk = cyl(0.16 * sc, 0.24 * sc, 1.8 * sc, 10, lam({ color: "#7a4c2d" }));
    trunk.position.set(tx, 0.9 * sc, tz);
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * sc, 1), lam({ color: "#589e3c" }));
    crown1.position.set(tx, 2.45 * sc, tz);
    crown1.castShadow = true;
    root.add(trunk, crown1);
  }

  // Iconographic FOR SALE Yard Sign (ZERO text! Clear on right lawn beside parents)
  const sign = new THREE.Group();
  sign.position.set(19.95, -0.04, 4.45);
  sign.rotation.y = -0.26;
  const postV = box(0.09, 1.55, 0.09, trimM);
  postV.position.y = 0.775;
  const postH = box(1.05, 0.08, 0.08, trimM);
  postH.position.set(0.45, 1.48, 0);
  const board = box(0.96, 0.72, 0.05, lam({ map: saleSignTex() }));
  board.position.set(0.50, 1.05, 0);
  sign.add(postV, postH, board);
  root.add(sign);

  // ---- MOVING TRUCK (X = 25.8, Z = 2.4, open rear facing +X) ----
  const truckGroup = new THREE.Group();
  truckGroup.position.set(25.8, 0, 2.4);

  const truckYellow = lam({ color: "#f5b038" });
  const cabRed = lam({ color: "#e35b38" });
  const metalM = phong({ color: "#8c96a8", specular: "#e0e8f5", shininess: 65 });
  const tireM = lam({ color: "#282c38" });
  const boxM = lam({ map: cardboardTex() });

  // Truck Cab (facing -X)
  const cab = box(1.75, 1.95, 2.15, cabRed);
  cab.position.set(-2.35, 1.38, 0);
  const hood = box(0.85, 1.15, 2.05, cabRed);
  hood.position.set(-3.45, 0.98, 0);
  const windshield = box(0.08, 0.78, 1.85, lam({ color: "#8fc2f2" }));
  windshield.position.set(-3.24, 1.85, 0);
  truckGroup.add(cab, hood, windshield);

  // Wheels
  for (const [wx, wz] of [[-3.15, -1.05], [-3.15, 1.05], [1.85, -1.05], [1.85, 1.05]] as const) {
    const tire = cyl(0.42, 0.42, 0.28, 18, tireM);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(wx, 0.42, wz);
    const hub = cyl(0.20, 0.20, 0.30, 12, metalM);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.42, wz);
    truckGroup.add(tire, hub);
  }

  // Hollow Cargo Box (X: -1.4 .. +3.2 -> length 4.6; Z: -1.15 .. +1.15 -> width 2.3; floor Y = 0.78, roof Y = 2.95; OPEN +X!)
  const tFloor = box(4.6, 0.14, 2.3, lam({ color: "#78583c" }), true, true);
  tFloor.position.set(0.9, 0.71, 0);
  const tRoof = box(4.6, 0.12, 2.3, truckYellow);
  tRoof.position.set(0.9, 2.96, 0);
  const tFront = box(0.12, 2.25, 2.3, truckYellow);
  tFront.position.set(-1.35, 1.88, 0);
  const tSideN = box(4.6, 2.25, 0.12, truckYellow);
  tSideN.position.set(0.9, 1.88, -1.15);
  const tSideS = box(4.6, 2.25, 0.12, truckYellow);
  tSideS.position.set(0.9, 1.88, 1.15);
  truckGroup.add(tFloor, tRoof, tFront, tSideN, tSideS);

  // Sloped Steel Rear Loading Ramp (from X = 3.2, Y = 0.78 down to X = 5.4, Y = 0.0)
  const ramp = box(2.35, 0.08, 1.85, metalM);
  ramp.position.set(4.30, 0.39, 0);
  ramp.rotation.z = -0.34;
  truckGroup.add(ramp);

  // Stacked moving boxes inside truck + Hero's open box at (0.0, 0.78, 0) -> world (25.8, 0.78, 2.4)!
  for (const [bx, by, bz, bw, bh, bd] of [
    [-0.85, 1.13, -0.58, 0.72, 0.70, 0.72],
    [-0.85, 1.78, -0.55, 0.58, 0.58, 0.58],
    [-0.75, 1.16, 0.58, 0.76, 0.76, 0.76],
    [0.95, 1.08, -0.68, 0.62, 0.60, 0.62],
    [1.15, 1.06, 0.68, 0.56, 0.56, 0.56],
  ] as const) {
    const b = box(bw, bh, bd, boxM);
    b.position.set(bx, by, bz);
    truckGroup.add(b);
  }

  // Hero's hiding box (half-open with flared cardboard flaps!)
  const heroBox = new THREE.Group();
  heroBox.position.set(-0.15, 0.78, 0.0);
  const hbBase = box(0.84, 0.66, 0.84, boxM);
  hbBase.position.y = 0.33;
  const flapL = box(0.84, 0.04, 0.38, boxM);
  flapL.position.set(0, 0.78, -0.54);
  flapL.rotation.x = 0.75;
  const flapR = box(0.84, 0.04, 0.38, boxM);
  flapR.position.set(0, 0.78, 0.54);
  flapR.rotation.x = -0.75;
  heroBox.add(hbBase, flapL, flapR);
  truckGroup.add(heroBox);
  root.add(truckGroup);

  // ---- NEW HOUSE EXTERIOR FACADE framing New Bedroom (X = 40.0) ----
  const newExtN = box(6.8, 4.2, 0.25, clapCream);
  newExtN.position.set(39.7, 2.1, -3.95);
  const newExtRoof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.4, 4), roofTerra);
  newExtRoof.rotation.y = Math.PI / 4;
  newExtRoof.position.set(39.7, 5.4, -1.1);
  newExtRoof.castShadow = true;
  // Open front archway columns welcoming camera into New Bedroom!
  const archL = box(0.32, 3.2, 0.32, trimM);
  archL.position.set(37.65, 1.6, 2.1);
  const archR = box(0.32, 3.2, 0.32, trimM);
  archR.position.set(41.75, 1.6, 2.1);
  const archTop = box(4.6, 0.45, 0.36, trimM);
  archTop.position.set(39.7, 3.1, 2.1);
  root.add(newExtN, newExtRoof, archL, archR, archTop);

  return { root, truckGroup };
}

import * as THREE from "three";
import { SuezTextures } from "./textures";
import { SuezState } from "./story";

export interface SuezWorld {
  root: THREE.Group;
  update: (st: SuezState) => void;
  dispose: () => void;
}

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildEverGiven(tex: SuezTextures, withContainers = true): THREE.Group {
  // True 1:10 scale: length = 40.0u (400m), beam = 5.9u (59m)
  const g = new THREE.Group();

  // Upper emerald hull with EVERGREEN branding
  const sideMat = new THREE.MeshStandardMaterial({
    map: tex.hullSide,
    roughness: 0.55,
    metalness: 0.15,
  });
  const hullGreen = new THREE.MeshStandardMaterial({ color: "#0D5A4B", roughness: 0.55, metalness: 0.15 });
  const hullRed = new THREE.MeshStandardMaterial({ color: "#B82924", roughness: 0.62, metalness: 0.12 });
  const deckMat = new THREE.MeshStandardMaterial({ color: "#364446", roughness: 0.85, metalness: 0.08 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#F4F6F8", roughness: 0.45, metalness: 0.08 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#1B4A68", roughness: 0.2, metalness: 0.6 });

  // Main midbody hull box (z from -13.5 to +17.5 -> 31u long)
  const midGeo = new THREE.BoxGeometry(5.9, 3.1, 31.0);
  const midMats = [sideMat, sideMat, deckMat, hullRed, hullGreen, hullGreen];
  const mid = new THREE.Mesh(midGeo, midMats);
  mid.position.set(0, 0.75, 2.0);
  mid.castShadow = true;
  mid.receiveShadow = true;
  g.add(mid);

  // Lower submerged red hull keel
  const keel = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 32.0), hullRed);
  keel.position.set(0, -1.25, 1.6);
  keel.castShadow = true;
  g.add(keel);

  // Tapered sculpted bow (z = -13.5 to -20.0 -> tip at z=-20.0!)
  const bowShape = new THREE.Shape();
  bowShape.moveTo(-2.95, 0);
  bowShape.lineTo(2.95, 0);
  bowShape.quadraticCurveTo(2.2, 4.0, 0.22, 6.5);
  bowShape.lineTo(-0.22, 6.5);
  bowShape.quadraticCurveTo(-2.2, 4.0, -2.95, 0);
  const bowGeo = new THREE.ExtrudeGeometry(bowShape, { depth: 3.1, bevelEnabled: false });
  bowGeo.rotateX(-Math.PI / 2);
  // rotateX(-PI/2) already maps shape +Y -> -Z (forward bow tip at z = -20.0) and depth -> +Y!
  const bow = new THREE.Mesh(bowGeo, hullGreen);
  bow.position.set(0, -0.8, -13.5);
  bow.castShadow = true;
  bow.receiveShadow = true;
  g.add(bow);

  // Iconic submerged red bulbous bow (visibly rams deep into bank cutaway!)
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 2.6, 6, 12), hullRed);
  bulb.rotation.x = Math.PI / 2;
  bulb.position.set(0, -1.15, -18.8);
  bulb.castShadow = true;
  g.add(bulb);

  // Bow waterline deck cap
  const bowDeck = new THREE.Mesh(bowGeo, deckMat);
  bowDeck.scale.set(0.96, 0.06, 0.96);
  bowDeck.position.set(0, 2.31, -13.5);
  g.add(bowDeck);

  // Flat transom stern (z = +17.5 to +20.0)
  const stern = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.1, 2.5), hullGreen);
  stern.position.set(0, 0.75, 18.75);
  stern.castShadow = true;
  g.add(stern);

  // Twin Deck Superstructure (Forward Bridge + Aft Engine/Funnel)
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.4, 2.6), whiteMat);
  bridge.position.set(0, 4.5, -2.0);
  bridge.castShadow = true;
  g.add(bridge);

  const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.9, 1.3), whiteMat);
  bridgeWings.position.set(0, 6.2, -2.1);
  bridgeWings.castShadow = true;
  g.add(bridgeWings);

  const winBand = new THREE.Mesh(new THREE.BoxGeometry(6.45, 0.48, 1.34), glassMat);
  winBand.position.set(0, 6.28, -2.1);
  g.add(winBand);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 2.8, 8), whiteMat);
  mast.position.set(0, 8.0, -2.0);
  g.add(mast);

  // Aft exhaust funnel (classic Evergreen dark emerald with white band)
  const aftHouse = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 2.8), whiteMat);
  aftHouse.position.set(0, 3.8, 14.5);
  aftHouse.castShadow = true;
  g.add(aftHouse);

  const funnel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 2.4), hullGreen);
  funnel.position.set(0, 6.2, 14.5);
  funnel.castShadow = true;
  g.add(funnel);

  const funnelStripe = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.35, 2.46), whiteMat);
  funnelStripe.position.set(0, 6.65, 14.5);
  g.add(funnelStripe);

  // Instanced Multicolored Corrugated Shipping Containers (350+ visual stacks!)
  if (withContainers) {
    const rng = seeded(40000);
    const palette = [
      "#0F6C56", "#D93B2B", "#E67E22", "#1B63B8",
      "#F0F2F5", "#2980B9", "#D4AC0D", "#2E7D32",
      "#C0392B", "#145A32", "#E6B800", "#5D6D7E",
    ];
    const cGeo = new THREE.BoxGeometry(0.76, 0.56, 1.95);
    const cMat = new THREE.MeshStandardMaterial({
      map: tex.containerSide,
      roughness: 0.62,
      metalness: 0.14,
    });
    const stacks: { x: number; y: number; z: number; col: string }[] = [];
    for (let rz = -12.4; rz <= 18.2; rz += 2.15) {
      // Leave room for bridge & aft funnel
      if (rz > -4.0 && rz < 0.0) continue;
      if (rz > 12.6 && rz < 16.4) continue;
      for (let rx = -2.35; rx <= 2.36; rx += 0.88) {
        const taper = rz < -9.5 ? Math.max(2, 5 - Math.floor((-9.5 - rz) * 0.9)) : 6;
        const maxH = 2 + Math.floor(rng() * (taper - 1)) + (Math.abs(rx) < 1.5 ? 1 : 0);
        for (let ry = 0; ry < Math.min(maxH, 6); ry++) {
          stacks.push({
            x: rx,
            y: 2.58 + ry * 0.58,
            z: rz,
            col: palette[Math.floor(rng() * palette.length)],
          });
        }
      }
    }
    const inst = new THREE.InstancedMesh(cGeo, cMat, stacks.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    stacks.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      color.set(s.col);
      inst.setColorAt(i, color);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    g.add(inst);
  }

  return g;
}

function buildEiffelTower(height = 33.0): THREE.Group {
  // Sculpted recognizable 4-leg curved Eiffel Tower lattice (true 330m = 33.0u scale!)
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: "#7A5B40",
    roughness: 0.55,
    metalness: 0.58,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: "#9A7754",
    roughness: 0.45,
    metalness: 0.65,
  });

  // 4 sweeping corner legs
  const legGeo = new THREE.CylinderGeometry(0.18, 0.72, 1.0, 6);
  const segs = 12;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [cx, cz] of corners) {
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const y0 = t0 * (height * 0.90);
      const y1 = t1 * (height * 0.90);
      const r0 = 5.4 * Math.pow(1 - t0, 1.65) + 0.55;
      const r1 = 5.4 * Math.pow(1 - t1, 1.65) + 0.55;
      const p0 = new THREE.Vector3(cx * r0, y0, cz * r0);
      const p1 = new THREE.Vector3(cx * r1, y1, cz * r1);
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      const dir = p1.clone().sub(p0);
      const len = dir.length();
      const leg = new THREE.Mesh(legGeo, ironMat);
      leg.position.copy(mid);
      leg.scale.set(1.0 - t0 * 0.62, len * 1.06, 1.0 - t0 * 0.62);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      leg.castShadow = true;
      g.add(leg);
    }
  }

  // 3 Observation Decks (57m, 115m, 276m proportional)
  const decks = [
    { y: height * 0.19, w: 6.2, h: 0.9 },
    { y: height * 0.37, w: 3.9, h: 0.75 },
    { y: height * 0.84, w: 1.7, h: 0.65 },
  ];
  decks.forEach((d) => {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(d.w, d.h, d.w), trimMat);
    plat.position.y = d.y;
    plat.castShadow = true;
    g.add(plat);
  });

  // Base arches (4 dark steel cross-arches)
  for (let i = 0; i < 4; i++) {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.28, 6, 18, Math.PI),
      ironMat
    );
    arch.position.set(
      i === 0 ? 0 : i === 1 ? 0 : i === 2 ? 3.8 : -3.8,
      2.6,
      i === 0 ? 3.8 : i === 1 ? -3.8 : 0
    );
    arch.rotation.y = i >= 2 ? Math.PI / 2 : 0;
    g.add(arch);
  }

  // Cross-bracing rings
  for (let y = 8; y < height * 0.83; y += 3.6) {
    const t = y / (height * 0.90);
    const w = (5.4 * Math.pow(1 - t, 1.65) + 0.55) * 2.05;
    const ring = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, w), ironMat);
    ring.position.y = y;
    g.add(ring);
  }

  // Spire + antenna reaching exact 33.0u (330m!)
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, height * 0.16, 8), trimMat);
  spire.position.y = height * 0.92;
  g.add(spire);
  return g;
}

function buildArrowStrip(colorHex: string, points: THREE.Vector3[], count = 6): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const coneGeo = new THREE.ConeGeometry(0.75, 1.75, 5);
  coneGeo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(coneGeo, mat);
    m.userData = { curve, idx: i, count };
    g.add(m);
  }
  return g;
}

function animateArrowStrip(g: THREE.Group, t: number, speed = 0.55) {
  g.children.forEach((child) => {
    const { curve, idx, count } = child.userData as {
      curve: THREE.CatmullRomCurve3;
      idx: number;
      count: number;
    };
    const u = ((t * speed) + idx / count) % 1.0;
    const pos = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    child.position.copy(pos);
    child.lookAt(pos.clone().add(tan));
    const pulse = Math.sin(u * Math.PI);
    child.scale.setScalar(0.55 + 0.65 * pulse);
  });
}

function buildTugboat(): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: "#C93529", roughness: 0.5, metalness: 0.15 });
  const deckMat = new THREE.MeshStandardMaterial({ color: "#2D363A", roughness: 0.8 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: "#F6F8F9", roughness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#F0C419", roughness: 0.5 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 2.5), hullMat);
  hull.position.y = 0.2;
  hull.castShadow = true;
  g.add(hull);
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.72, 8), deckMat);
  bow.position.set(0, 0.2, -1.15);
  g.add(bow);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.88, 1.05), cabinMat);
  cabin.position.set(0, 0.92, -0.15);
  cabin.castShadow = true;
  g.add(cabin);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.75, 8), trimMat);
  stack.position.set(0, 1.25, 0.62);
  g.add(stack);
  return g;
}

export function createSuezWorld(scene: THREE.Scene, tex: SuezTextures): SuezWorld {
  const root = new THREE.Group();
  scene.add(root);
  const rng = seeded(20210329);

  // --- Bright Daytime Suez Sky Dome (0% dark frames, vivid sky matching #1 Short!) ---
  const skyGeo = new THREE.SphereGeometry(280, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({ map: tex.skyDay, side: THREE.BackSide, fog: false });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  root.add(sky);

  // Soft Desert Haze Fog (shifts warm amber during sandstorm!)
  const fog = new THREE.FogExp2("#B8DAF2", 0.0046);
  scene.fog = fog;
  scene.background = new THREE.Color("#88CBF5");

  // --- Lighting (Crisp Bright Sun + Sky Fill, Matches #1 Short 0.52 luminance!) ---
  const hemi = new THREE.HemisphereLight("#C6E8FF", "#DFBA82", 1.15);
  root.add(hemi);

  const sun = new THREE.DirectionalLight("#FFF5DC", 2.15);
  sun.position.set(-55, 82, 48);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 230;
  sun.shadow.camera.left = -80;
  sun.shadow.camera.right = 80;
  sun.shadow.camera.top = 95;
  sun.shadow.camera.bottom = -95;
  sun.shadow.bias = -0.0006;
  root.add(sun);

  const rim = new THREE.DirectionalLight("#8AC9F8", 0.65);
  rim.position.set(60, 32, -50);
  root.add(rim);

  // --- Full Worm Moon (rises visibly during spring-tide climax!) ---
  const moonGroup = new THREE.Group();
  const moonMat = new THREE.MeshBasicMaterial({ color: "#FFF6D8", transparent: true, opacity: 0.0, fog: false });
  const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(7.2, 24, 24), moonMat);
  moonGroup.add(moonDisc);
  const moonHaloMat = new THREE.MeshBasicMaterial({
    color: "#FFEBA8",
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const moonHalo = new THREE.Mesh(new THREE.CircleGeometry(13.5, 24), moonHaloMat);
  moonGroup.add(moonHalo);
  moonGroup.position.set(-28, 36, -120);
  root.add(moonGroup);

  // --- Canal Water & Seabed ---
  const seabedMat = new THREE.MeshStandardMaterial({ color: "#083A4E", roughness: 0.95 });
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(36, 420), seabedMat);
  seabed.rotation.x = -Math.PI / 2;
  seabed.position.y = -3.8;
  root.add(seabed);

  const waterGeo = new THREE.PlaneGeometry(24.0, 420, 20, 80);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.waterAlbedo,
    bumpMap: tex.waterBump,
    bumpScale: 0.22,
    color: "#189EC8",
    roughness: 0.20,
    metalness: 0.28,
    transparent: true,
    opacity: 0.90,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.receiveShadow = true;
  root.add(water);

  // Rising Spring Tide Indicator Band (translucent bright cyan strip on canal walls!)
  const tideRingMat = new THREE.MeshBasicMaterial({
    color: "#22E8FF",
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const tideBandE = new THREE.Mesh(new THREE.PlaneGeometry(38, 0.22), tideRingMat);
  tideBandE.rotation.y = -Math.PI / 2;
  tideBandE.position.set(10.18, 0.55, -15.5);
  root.add(tideBandE);

  // --- East & West Desert Banks (1:10 exact canal width: water spans [-10.25, +10.25]) ---
  const sandMat = new THREE.MeshStandardMaterial({
    map: tex.sandAlbedo,
    bumpMap: tex.sandBump,
    bumpScale: 0.16,
    roughness: 0.92,
    metalness: 0.02,
  });
  const ripRapMat = new THREE.MeshStandardMaterial({ map: tex.ripRap, roughness: 0.88 });
  const strataMat = new THREE.MeshStandardMaterial({ map: tex.strataCut, roughness: 0.88 });

  // West Bank (full solid continuous desert plateau)
  const westBank = new THREE.Mesh(new THREE.BoxGeometry(160, 6.2, 420), sandMat);
  westBank.position.set(-90.25, -1.6, 0);
  westBank.receiveShadow = true;
  root.add(westBank);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.8, 420), ripRapMat);
  westWall.position.set(-10.8, -0.35, 0);
  westWall.rotation.z = -0.35;
  westWall.receiveShadow = true;
  root.add(westWall);

  // East Bank (split into solid far sections + cutaway geological strata slab around bow!)
  const eastNorth = new THREE.Mesh(new THREE.BoxGeometry(160, 6.2, 185), sandMat);
  eastNorth.position.set(90.25, -1.6, -120.0);
  eastNorth.receiveShadow = true;
  root.add(eastNorth);

  const eastSouth = new THREE.Mesh(new THREE.BoxGeometry(160, 6.2, 200), sandMat);
  eastSouth.position.set(90.25, -1.6, 102.0);
  eastSouth.receiveShadow = true;
  root.add(eastSouth);

  const eastFarRight = new THREE.Mesh(new THREE.BoxGeometry(144, 6.2, 34), sandMat);
  eastFarRight.position.set(98.25, -1.6, -16.0);
  eastFarRight.receiveShadow = true;
  root.add(eastFarRight);

  // Rear static geological strata wall sealing cutaway cavity cleanly (no void visible!)
  const strataBackWall = new THREE.Mesh(new THREE.BoxGeometry(16.2, 6.2, 0.8), strataMat);
  strataBackWall.position.set(18.25, -1.6, -27.4);
  root.add(strataBackWall);
  const strataOuterWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6.2, 29.8), strataMat);
  strataOuterWall.position.set(26.1, -1.6, -15.0);
  root.add(strataOuterWall);
  const strataFloor = new THREE.Mesh(new THREE.PlaneGeometry(16.2, 29.8), seabedMat);
  strataFloor.rotation.x = -Math.PI / 2;
  strataFloor.position.set(18.25, -3.75, -15.0);
  root.add(strataFloor);

  // Geological Cutaway Block (slides down smoothly during cutaway mode to reveal buried red bulbous bow!)
  const cutawaySlab = new THREE.Group();
  const strataBlock = new THREE.Mesh(new THREE.BoxGeometry(16.0, 6.0, 29.5), strataMat);
  strataBlock.position.set(18.25, -1.65, -15.0);
  strataBlock.receiveShadow = true;
  cutawaySlab.add(strataBlock);
  // Crisp sandstone top cap covering strata block
  const cap = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.55, 29.6), sandMat);
  cap.position.set(18.25, 1.38, -15.0);
  cap.receiveShadow = true;
  cutawaySlab.add(cap);
  // Rip-rap bank face sliding open with cutaway
  const eastCutWall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 29.5), ripRapMat);
  eastCutWall.position.set(10.6, -0.35, -15.0);
  eastCutWall.rotation.z = 0.35;
  cutawaySlab.add(eastCutWall);
  root.add(cutawaySlab);

  // Static East Rip-Rap Walls North & South of cutaway
  const eastWallN = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.8, 185), ripRapMat);
  eastWallN.position.set(10.8, -0.35, -120.0);
  eastWallN.rotation.z = 0.35;
  root.add(eastWallN);
  const eastWallS = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.8, 200), ripRapMat);
  eastWallS.position.set(10.8, -0.35, 102.0);
  eastWallS.rotation.z = 0.35;
  root.add(eastWallS);

  // Rolling Desert Dunes on distant horizon (adds depth & bright sunlit warmth)
  const duneGeo = new THREE.ConeGeometry(28, 12, 10);
  const duneMat = new THREE.MeshStandardMaterial({ color: "#E4C18B", roughness: 0.96 });
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const dune = new THREE.Mesh(duneGeo, duneMat);
    dune.position.set(side * (55 + rng() * 68), 3.8 + rng() * 2.5, -130 + rng() * 260);
    dune.scale.set(1.4 + rng() * 1.1, 0.55 + rng() * 0.7, 1.3 + rng() * 1.2);
    root.add(dune);
  }

  // --- Colorful Egyptian Canal Village Houses (mirrors #1 Short's colorful Nepali village!) ---
  const houseColors = ["#E9D5B8", "#D98A6C", "#78B7A6", "#E6B95E", "#C97268", "#F4ECE0", "#89A9C6"];
  const hGeo = new THREE.BoxGeometry(1, 1, 1);
  const hMat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0.02 });
  const hCount = 85;
  const houses = new THREE.InstancedMesh(hGeo, hMat, hCount);
  houses.castShadow = true;
  houses.receiveShadow = true;
  const dObj = new THREE.Object3D();
  const cObj = new THREE.Color();
  for (let i = 0; i < hCount; i++) {
    const west = i < 62;
    const x = west ? -(16 + rng() * 28) : (26 + rng() * 28);
    const z = west ? (26 + rng() * 68) : (18 + rng() * 72);
    const w = 2.6 + rng() * 2.8;
    const h = 1.6 + rng() * 2.9;
    const d = 2.4 + rng() * 2.6;
    dObj.position.set(x, 1.45 + h * 0.5, z);
    dObj.rotation.set(0, (rng() - 0.5) * 0.14, 0);
    dObj.scale.set(w, h, d);
    dObj.updateMatrix();
    houses.setMatrixAt(i, dObj.matrix);
    cObj.set(houseColors[Math.floor(rng() * houseColors.length)]);
    houses.setColorAt(i, cObj);
  }
  houses.instanceMatrix.needsUpdate = true;
  if (houses.instanceColor) houses.instanceColor.needsUpdate = true;
  root.add(houses);

  // Palm Trees along West Canal Road
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#7B5B3A", roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#3B7A43", roughness: 0.75 });
  for (let z = -30; z <= 88; z += 9) {
    const x = -13.6 - (rng() * 1.4);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 3.2, 6), trunkMat);
    tr.position.set(x, 3.0, z);
    tr.castShadow = true;
    root.add(tr);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), leafMat);
    crown.position.set(x, 4.75, z);
    crown.scale.set(1.3, 0.65, 1.3);
    crown.castShadow = true;
    root.add(crown);
  }

  // Subtle Port Road + White Stripes on West Bank
  const roadMat = new THREE.MeshStandardMaterial({ color: "#4E5154", roughness: 0.9 });
  const road = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 340), roadMat);
  road.position.set(-14.6, 1.54, 0);
  road.receiveShadow = true;
  root.add(road);

  // Hero Ever Given Ship
  const ship = buildEverGiven(tex, true);
  root.add(ship);

  // --- Stranded Traffic Queue (34+ Cargo Ships & Tankers Waiting Both Directions!) ---
  const queueGroup = new THREE.Group();
  const qShips: { mesh: THREE.Group; baseZ: number; dir: number }[] = [];
  const qColors = ["#2B4C7E", "#8B2635", "#355C4B", "#D96C2B", "#4A5568", "#1F6F8B"];
  for (let i = 0; i < 28; i++) {
    const north = i < 8;
    const lane = i % 2 === 0 ? -4.8 : 4.8;
    const baseZ = north
      ? -(36 + i * 16.5)
      : (34 + (i - 8) * 9.8);
    const qs = new THREE.Group();
    const len = 7.5 + rng() * 5.2;
    const beam = 1.9 + rng() * 0.9;
    const hCol = qColors[Math.floor(rng() * qColors.length)];
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(beam, 1.15, len),
      new THREE.MeshStandardMaterial({ color: hCol, roughness: 0.6 })
    );
    hull.position.y = 0.45;
    hull.castShadow = true;
    qs.add(hull);
    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(beam * 0.88, 0.85, len * 0.64),
      new THREE.MeshStandardMaterial({
        color: ["#D9483B", "#2C82C9", "#E6A23C", "#2E9C72", "#EDF2F7"][Math.floor(rng() * 5)],
        roughness: 0.65,
      })
    );
    cargo.position.set(0, 1.4, -0.3);
    qs.add(cargo);
    const br = new THREE.Mesh(
      new THREE.BoxGeometry(beam * 0.92, 1.4, 1.2),
      new THREE.MeshStandardMaterial({ color: "#F7FAFC", roughness: 0.45 })
    );
    br.position.set(0, 1.5, len * 0.36);
    qs.add(br);
    qs.position.set(lane + (rng() - 0.5) * 1.4, 0, baseZ);
    queueGroup.add(qs);
    qShips.push({ mesh: qs, baseZ, dir: -1 });
  }
  root.add(queueGroup);

  // --- Sandstorm Wind Ribbons & Swirling Dust Particles ---
  const stormGroup = new THREE.Group();
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: "#FFE3A6",
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ribbons: { mesh: THREE.Mesh; y: number; z: number; phase: number; speed: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(18 + rng() * 14, 0.45 + rng() * 0.35), ribbonMat);
    const y = 2.0 + rng() * 8.5;
    const z = -18 + rng() * 38;
    r.position.set(-20 + rng() * 40, y, z);
    r.rotation.y = 0.08 * (rng() - 0.5);
    stormGroup.add(r);
    ribbons.push({ mesh: r, y, z, phase: rng() * 10, speed: 18 + rng() * 14 });
  }
  // Dust particles
  const pCount = 260;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (rng() - 0.5) * 56;
    pPos[i * 3 + 1] = 0.5 + rng() * 13;
    pPos[i * 3 + 2] = -24 + rng() * 52;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: "#E8C384",
    size: 0.85,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  stormGroup.add(dust);
  root.add(stormGroup);

  // --- Glowing Green Flow Arrows (Bank Effect Stern Kick — mirrors #1 Short!) ---
  const sternArrows = buildArrowStrip("#18F070", [
    new THREE.Vector3(2.0, 2.2, 11.5),
    new THREE.Vector3(-2.5, 2.2, 13.5),
    new THREE.Vector3(-8.5, 2.2, 15.5),
    new THREE.Vector3(-11.5, 2.2, 16.5),
  ], 6);
  const bowArrows = buildArrowStrip("#18F070", [
    new THREE.Vector3(-2.0, 2.8, -11.0),
    new THREE.Vector3(3.5, 2.5, -13.5),
    new THREE.Vector3(9.5, 2.0, -15.8),
  ], 5);
  root.add(sternArrows, bowArrows);

  // --- 3D Translucent Data-Viz Prism ($400M/hr -> $9.6B/day, exact #1 Short water-cube style!) ---
  const cubeGroup = new THREE.Group();
  const cubeGeo = new THREE.BoxGeometry(10.5, 18.0, 10.5);
  cubeGeo.translate(0, 9.0, 0); // scale upward from water surface!
  const cubeMat = new THREE.MeshStandardMaterial({
    color: "#0F8EE8",
    emissive: "#0A4A9E",
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.78,
  });
  const cubeMesh = new THREE.Mesh(cubeGeo, cubeMat);
  cubeGroup.add(cubeMesh);
  const cubeWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(cubeGeo),
    new THREE.LineBasicMaterial({ color: "#80E8FF", transparent: true, opacity: 0.9 })
  );
  cubeGroup.add(cubeWire);
  const cubeBase = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.7, 11.4),
    new THREE.MeshStandardMaterial({ color: "#E6A23C", roughness: 0.35, metalness: 0.5 })
  );
  cubeBase.position.y = 0.25;
  cubeGroup.add(cubeBase);
  cubeGroup.position.set(0, 0.2, 28);
  root.add(cubeGroup);

  // --- 3D Eiffel Tower (33.0u = 330m) vs Vertical Ever Given (40.0u = 400m) Analogy! ---
  const eiffelGroup = new THREE.Group();
  const vertShip = buildEverGiven(tex, true);
  // Stand ship upright vertically on pad y=1.5: bow pointing straight UP to y=41.5u!
  vertShip.rotation.x = Math.PI / 2;
  vertShip.rotation.y = 0;
  vertShip.position.set(21, 21.5, 6);
  eiffelGroup.add(vertShip);

  const eiffel = buildEiffelTower(33.0);
  eiffel.position.set(36, 1.5, 6);
  eiffelGroup.add(eiffel);

  // Crisp glowing +70m comparison bar from Eiffel tip (34.5u) to Ship bow tip (41.5u)!
  const diffBarMat = new THREE.MeshBasicMaterial({ color: "#F8F808" });
  const diffBar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.0, 0.45), diffBarMat);
  diffBar.position.set(28.5, 38.0, 6);
  eiffelGroup.add(diffBar);
  const capTop = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.35, 0.35), diffBarMat);
  capTop.position.set(28.5, 41.5, 6);
  eiffelGroup.add(capTop);
  const capBot = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.35, 0.35), diffBarMat);
  capBot.position.set(28.5, 34.5, 6);
  eiffelGroup.add(capBot);

  // Ground pedestal pad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.8, 14),
    new THREE.MeshStandardMaterial({ color: "#2D3748", roughness: 0.7 })
  );
  pad.position.set(28.5, 1.6, 6);
  eiffelGroup.add(pad);
  root.add(eiffelGroup);

  // --- Rescue Operation: Excavator + Excavated Sand Mound + 14 Tugboats + Pull Arrows ---
  const rescueGroup = new THREE.Group();
  const exc = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: "#F2B705", roughness: 0.45, metalness: 0.25 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: "#23272A", roughness: 0.7, metalness: 0.5 });
  const tracks = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 2.2), darkMetal);
  exc.add(tracks);
  const excCab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.5), yellowMat);
  excCab.position.set(0, 0.82, 0.1);
  exc.add(excCab);
  const excArmPivot = new THREE.Group();
  excArmPivot.position.set(0, 1.1, -0.5);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 2.6), yellowMat);
  boom.position.set(0, 0.9, -0.9);
  boom.rotation.x = 0.58;
  excArmPivot.add(boom);
  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 2.0), yellowMat);
  stick.position.set(0, 1.1, -2.2);
  stick.rotation.x = -0.85;
  excArmPivot.add(stick);
  exc.add(excArmPivot);
  exc.position.set(12.8, 1.85, -17.6);
  exc.rotation.y = Math.PI / 2 - 0.35;
  rescueGroup.add(exc);

  // Growing excavated sand pile (30,000 m3 sand dug!)
  const sandPile = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 3.4, 12),
    new THREE.MeshStandardMaterial({ color: "#DFBA7C", roughness: 0.96 })
  );
  sandPile.position.set(16.2, 2.4, -14.8);
  rescueGroup.add(sandPile);
  root.add(rescueGroup);

  // 14 Tugboats pulling stern & pushing bow + green force arrows
  const tugGroup = new THREE.Group();
  const towMat = new THREE.MeshBasicMaterial({ color: "#18F070" });
  const tugs: THREE.Group[] = [];
  for (let i = 0; i < 14; i++) {
    const tug = buildTugboat();
    const isStern = i < 9;
    const tx = isStern ? -12.5 - (i % 3) * 2.2 : 6.0 + (i - 9) * 1.4;
    const tz = isStern ? 18.0 + Math.floor(i / 3) * 3.0 : -11.5 - (i - 9) * 1.8;
    tug.position.set(tx, 0.0, tz);
    tug.rotation.y = isStern ? -0.3 : 2.35;
    tugGroup.add(tug);
    tugs.push(tug);
    if (isStern && i < 3) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 6), towMat);
      cable.position.set((tx - 9.8) * 0.5, 0.9, (tz + 15.6) * 0.5);
      cable.rotation.z = Math.PI / 2;
      cable.rotation.y = 0.55;
      tugGroup.add(cable);
    }
  }
  const tugArrows = buildArrowStrip("#18F070", [
    new THREE.Vector3(-10.5, 2.0, 15.5),
    new THREE.Vector3(-14.5, 2.0, 21.0),
    new THREE.Vector3(-18.5, 2.0, 26.5),
  ], 5);
  tugGroup.add(tugArrows);
  root.add(tugGroup);

  // Wake Foam around Ever Given
  const wakeGroup = new THREE.Group();
  const wakeMat = new THREE.MeshBasicMaterial({
    map: tex.foam,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  for (let i = 0; i < 10; i++) {
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(5.5 + rng() * 3.0, 7.0 + rng() * 4.0), wakeMat);
    fp.rotation.x = -Math.PI / 2;
    fp.position.set((i % 2 === 0 ? -1 : 1) * 3.2, 0.09, -12 + i * 4.2);
    wakeGroup.add(fp);
  }
  root.add(wakeGroup);

  const update = (st: SuezState) => {
    const t = st.t;

    // Update Hero Ship
    ship.position.set(st.shipPos[0], st.shipPos[1], st.shipPos[2]);
    ship.rotation.set(0, st.shipYaw, st.shipRoll);

    // Update Wake following ship
    wakeGroup.position.set(st.shipPos[0], st.tideLevel * 0.55, st.shipPos[2]);
    wakeGroup.rotation.y = st.shipYaw;
    wakeMat.opacity = 0.42 + 0.35 * st.queueWake + 0.25 * st.tugPullAmt;

    // Animate water scrolling & spring tide rise (+46 cm visual elevation!)
    tex.waterAlbedo.offset.y = -t * 0.04;
    tex.waterBump.offset.x = t * 0.03;
    tex.waterBump.offset.y = -t * 0.05;
    water.position.y = st.tideLevel * 0.78;
    tideRingMat.opacity = st.tideLevel * 0.85;
    tideBandE.position.y = 0.22 + st.tideLevel * 0.78;

    // Atmospheric Shift: Bright Cerulean Day <-> Warm Amber Sandstorm <-> Worm Moon Tide Glow
    const stormFogCol = new THREE.Color("#C9A26B");
    const dayFogCol = new THREE.Color("#A8D4F2");
    const tideFogCol = new THREE.Color("#6DA8DB");
    const mixedFog = dayFogCol.clone().lerp(stormFogCol, st.stormAmt).lerp(tideFogCol, st.moonAmt * 0.65);
    fog.color.copy(mixedFog);
    fog.density = 0.0044 + st.stormAmt * 0.0095;
    scene.background = mixedFog;
    sun.intensity = 2.15 - st.stormAmt * 0.45 - st.moonAmt * 0.25;

    // Full Worm Moon reveal
    moonGroup.visible = st.moonAmt > 0.01;
    moonMat.opacity = st.moonAmt * 0.96;
    moonHaloMat.opacity = st.moonAmt * 0.32;

    // Cutaway geological reveal slides smooth cross-section open
    cutawaySlab.position.x = st.cutawayAmt * 10.5;
    cutawaySlab.position.y = -st.cutawayAmt * 0.45;

    // Sandstorm Wind Ribbons + Dust
    stormGroup.visible = st.stormAmt > 0.01;
    ribbonMat.opacity = st.stormAmt * 0.62;
    dustMat.opacity = st.stormAmt * 0.75;
    ribbons.forEach((r) => {
      r.mesh.position.x = ((t * r.speed + r.phase * 7) % 72) - 36;
      r.mesh.position.y = r.y + Math.sin(t * 2.5 + r.phase) * 0.7;
    });
    dust.rotation.y = Math.sin(t * 0.2) * 0.08;

    // Green flow arrows (bank effect)
    sternArrows.visible = st.greenArrowsAmt > 0.02;
    bowArrows.visible = st.greenArrowsAmt > 0.02;
    if (sternArrows.visible) {
      animateArrowStrip(sternArrows, t, 0.72);
      animateArrowStrip(bowArrows, t, 0.72);
    }

    // 3D Data-Viz Cube ($400M/hr -> $9.6B/day)
    cubeGroup.visible = st.cubeAmt > 0.01;
    cubeGroup.scale.set(
      Math.max(0.01, st.cubeAmt),
      Math.max(0.01, st.cubeScaleY),
      Math.max(0.01, st.cubeAmt)
    );
    cubeMat.color.set(st.cubeScaleY > 0.5 ? "#F2A900" : "#0F8EE8");
    cubeMat.emissive.set(st.cubeScaleY > 0.5 ? "#8F4800" : "#0A4A9E");

    // Eiffel Tower vs Vertical Ever Given scale analogy
    eiffelGroup.visible = st.eiffelAmt > 0.01;
    eiffelGroup.scale.set(1, Math.max(0.01, st.eiffelAmt), 1);

    // Rescue Excavator & Sand Mound
    rescueGroup.visible = st.excavateAmt > 0.01;
    excArmPivot.rotation.y = Math.sin(t * 2.1) * 0.45;
    excArmPivot.rotation.x = Math.sin(t * 4.2) * 0.14;
    const pScale = 0.25 + 0.85 * st.excavateAmt;
    sandPile.scale.set(pScale, pScale, pScale);

    // 14 Tugboats + Pull Force Arrows
    tugGroup.visible = st.tugPullAmt > 0.01;
    if (tugGroup.visible) {
      animateArrowStrip(tugArrows, t, 0.85);
      tugs.forEach((tg, i) => {
        tg.position.y = st.tideLevel * 0.72 + Math.sin(t * 3.1 + i) * 0.08;
      });
    }

    // Stranded Ships gently bobbing & resuming Northward journey on payoff!
    qShips.forEach((qs, i) => {
      qs.mesh.position.y = st.tideLevel * 0.70 + Math.sin(t * 1.4 + i) * 0.06;
      qs.mesh.position.z = qs.baseZ + st.queueWake * qs.dir * 26.0;
    });
  };

  const dispose = () => {
    scene.remove(root);
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
  };

  return { root, update, dispose };
}

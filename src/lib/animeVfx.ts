import React from "react";
import * as THREE from "three";

const NOINK_LAYER = 3;

function tagNoInk(obj: THREE.Object3D, layer = NOINK_LAYER): void {
  obj.traverse((o) => {
    o.userData.noInk = true;
    o.layers.set(layer);
  });
}

// ============================================================================
// 1. 2D Cross-Star Glint Sprite Texture (Goggle Gleam & Instant Transmission)
// ============================================================================
let cachedGlintTex: THREE.CanvasTexture | null = null;
function getGlintTexture(): THREE.CanvasTexture {
  if (cachedGlintTex) return cachedGlintTex;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 256);
  const rg = g.createRadialGradient(128, 128, 4, 128, 128, 118);
  rg.addColorStop(0, "rgba(255,255,240,1)");
  rg.addColorStop(0.20, "rgba(255,224,110,0.85)");
  rg.addColorStop(0.55, "rgba(255,180,50,0.20)");
  rg.addColorStop(1, "rgba(255,180,50,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#ffffff";
  for (const ang of [0, Math.PI * 0.5]) {
    g.save();
    g.translate(128, 128);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(-126, 0);
    g.quadraticCurveTo(0, -10, 126, 0);
    g.quadraticCurveTo(0, 10, -126, 0);
    g.fill();
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGlintTex = tex;
  return tex;
}

// ============================================================================
// 2. Super Saiyan / Goku Level-Up Aura (Spiky Ink-Rimmed Flames + Golden Hair + Cracks + Sparks!)
// ============================================================================
export interface AuraHandle {
  group: THREE.Group;
  light: THREE.PointLight;
  update: (phase: number, intensity: number, colorMode?: "gold" | "cyan") => void;
}

function makeSpikyAuraTexture(isGold = true): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 512);
  // Crisp sharp Dragon Ball flame spikes WITH bold black/dark-amber ink edge silhouettes!
  const count = 18;
  for (let i = 0; i < count; i++) {
    const cx = (i + 0.5) * (512 / count);
    const w = 22 + (i % 3) * 14;
    const h = 290 + ((i * 97) % 210);
    const lean = ((i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 6));
    g.beginPath();
    g.moveTo(cx - w, 512);
    g.quadraticCurveTo(cx - w * 0.55 + lean * 0.4, 512 - h * 0.58, cx + lean, 512 - h);
    g.quadraticCurveTo(cx + w * 0.55 + lean * 0.4, 512 - h * 0.52, cx + w, 512);
    g.closePath();

    const grad = g.createLinearGradient(cx, 512, cx, 512 - h);
    if (isGold) {
      grad.addColorStop(0.0, "rgba(255,255,230,0.95)");
      grad.addColorStop(0.32, "rgba(255,214,32,0.90)");
      grad.addColorStop(0.75, "rgba(255,124,10,0.72)");
      grad.addColorStop(1.0, "rgba(220,40,0,0.0)");
    } else {
      grad.addColorStop(0.0, "rgba(235,255,255,0.95)");
      grad.addColorStop(0.35, "rgba(38,220,255,0.90)");
      grad.addColorStop(0.78, "rgba(18,95,255,0.68)");
      grad.addColorStop(1.0, "rgba(130,20,255,0.0)");
    }
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = isGold ? "rgba(38,16,8,0.82)" : "rgba(12,8,34,0.85)";
    g.lineWidth = 4.5;
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Build dramatic tapered crescent ribbon mesh (razor-sharp tips at both ends!). */
function makeTaperedCrescentGeo(radius: number, arcRad: number, maxWidth: number, segs = 28): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const ang = (u - 0.5) * arcRad;
    // Taper sharply to 0 at both ends (true anime blade/smear silhouette!)
    const w = maxWidth * Math.sin(u * Math.PI) ** 0.72;
    const rIn = radius - w * 0.55;
    const rOut = radius + w * 0.45;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    pos.push(ca * rIn, sa * rIn, 0);
    pos.push(ca * rOut, sa * rOut, 0);
    uv.push(u, 0, u, 1);
    if (i < segs) {
      const a = i * 2;
      idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export function createSuperSaiyanAura(layer = NOINK_LAYER): AuraHandle {
  const group = new THREE.Group();
  group.visible = false;
  const texGold = makeSpikyAuraTexture(true);
  const texCyan = makeSpikyAuraTexture(false);

  // Back spiky flame curtain positioned strictly BEHIND Yogi (180° curved fan so flames NEVER veil Yogi's face or black outline!)
  const outerMat = new THREE.MeshBasicMaterial({
    map: texGold,
    color: new THREE.Color(1.45, 1.15, 0.72),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const outerGeo = new THREE.CylinderGeometry(0.95, 1.55, 3.25, 24, 1, true, Math.PI * 0.52, Math.PI * 0.96);
  const outerCone = new THREE.Mesh(outerGeo, outerMat);
  outerCone.position.set(0, 1.56, -0.32);
  group.add(outerCone);

  const innerMat = new THREE.MeshBasicMaterial({
    map: texGold,
    color: new THREE.Color(1.65, 1.52, 0.85),
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const innerGeo = new THREE.CylinderGeometry(0.68, 1.12, 2.65, 20, 1, true, Math.PI * 0.52, Math.PI * 0.96);
  const innerCone = new THREE.Mesh(innerGeo, innerMat);
  innerCone.position.set(0, 1.30, -0.26);
  group.add(innerCone);

  // Iconic spiky golden SSJ crown spikes hovering behind Yogi's brass goggles (with thick black ink outline!)
  const hairGroup = new THREE.Group();
  hairGroup.position.set(0, 1.72, -0.06);
  const hairMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.55, 0.25), toneMapped: false });
  const hairInkMat = new THREE.MeshBasicMaterial({ color: "#0b0710", side: THREE.BackSide });
  const spikeSpecs: [number, number, number, number, number][] = [
    [0.0, 0.22, 0.0, 0.14, 0.42],
    [-0.14, 0.18, 0.48, 0.12, 0.36],
    [0.14, 0.18, -0.48, 0.12, 0.38],
    [-0.26, 0.06, 0.85, 0.11, 0.32],
    [0.26, 0.06, -0.85, 0.11, 0.34],
    [-0.08, 0.24, 0.24, 0.11, 0.40],
    [0.10, 0.24, -0.22, 0.11, 0.39],
  ];
  for (const [sx, sy, rz, r, h] of spikeSpecs) {
    const cg = new THREE.ConeGeometry(r, h, 5);
    const sp = new THREE.Mesh(cg, hairMat);
    sp.position.set(sx, sy, 0);
    sp.rotation.z = rz;
    const ink = new THREE.Mesh(cg, hairInkMat);
    ink.scale.set(1.20, 1.12, 1.20);
    sp.add(ink);
    hairGroup.add(sp);
  }
  group.add(hairGroup);

  // Expanding dramatic ground shockwave ring + jagged black radial ground crack spikes!
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.85, 1.38, 0.32),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.68, 1.15, 32), ringMat);
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.04;
  group.add(ring);

  const crackMat = new THREE.MeshBasicMaterial({ color: "#0b0710", side: THREE.DoubleSide });
  const cracks: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const cg = new THREE.ConeGeometry(0.065, 1.15, 3);
    cg.rotateX(Math.PI * 0.5);
    const m = new THREE.Mesh(cg, crackMat);
    m.position.set(Math.cos(a) * 1.15, 0.03, Math.sin(a) * 1.15);
    m.rotation.y = Math.PI * 0.5 - a;
    cracks.push(m);
    group.add(m);
  }

  // Sharp crackling black-rimmed electric lightning bolts wrapping around Yogi!
  const boltMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.3, 2.2, 3.0),
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    toneMapped: false,
  });
  const boltInkMat = new THREE.MeshBasicMaterial({ color: "#090612", side: THREE.BackSide });
  const bolts: THREE.Mesh[] = [];
  for (let b = 0; b < 6; b++) {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 6; s++) {
      const ang = (b / 6) * Math.PI * 2 + (s % 2 === 0 ? -0.22 : 0.25);
      const rad = 0.72 + (s % 2) * 0.30;
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.16 + s * 0.36, Math.sin(ang) * rad));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.018, 5, false);
    const mesh = new THREE.Mesh(geo, boltMat);
    const bInk = new THREE.Mesh(geo, boltInkMat);
    bInk.scale.setScalar(1.32);
    mesh.add(bInk);
    bolts.push(mesh);
    group.add(mesh);
  }

  // Rising glowing energy ember sparks!
  const sparkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.75, 0.38), toneMapped: false });
  const sparks: THREE.Mesh[] = [];
  const sparkGeo = new THREE.OctahedronGeometry(0.042, 0);
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Mesh(sparkGeo, sparkMat);
    sparks.push(sp);
    group.add(sp);
  }

  const light = new THREE.PointLight("#ffbe32", 0, 12, 1.65);
  light.position.set(0, 1.4, -0.55);
  group.add(light);

  tagNoInk(group, layer);

  const update = (phase: number, intensity: number, colorMode: "gold" | "cyan" = "gold") => {
    group.visible = intensity > 0.02;
    if (!group.visible) {
      light.intensity = 0;
      return;
    }
    const k = Math.min(1.25, Math.max(0, intensity));
    const isGold = colorMode === "gold";
    outerMat.map = isGold ? texGold : texCyan;
    innerMat.map = isGold ? texGold : texCyan;
    outerMat.color.setRGB(isGold ? 1.38 * k : 0.55 * k, isGold ? 1.05 * k : 1.35 * k, isGold ? 0.55 * k : 1.75 * k);
    innerMat.color.setRGB(isGold ? 1.65 * k : 0.50 * k, isGold ? 1.48 * k : 1.65 * k, isGold ? 0.65 * k : 2.15 * k);
    ringMat.color.setRGB(isGold ? 1.75 * k : 0.45 * k, isGold ? 1.25 * k : 1.55 * k, isGold ? 0.25 * k : 2.05 * k);
    hairMat.color.setRGB(isGold ? 1.85 : 0.45, isGold ? 1.55 : 1.85, isGold ? 0.25 : 2.25);
    sparkMat.color.setRGB(isGold ? 2.1 : 0.55, isGold ? 1.75 : 2.0, isGold ? 0.38 : 2.4);
    light.color.set(isGold ? "#ffbf32" : "#38d8ff");

    const flick = 0.88 + 0.18 * Math.sin(phase * 28.0) + 0.10 * Math.cos(phase * 47.0);
    outerCone.scale.set(0.95 + 0.14 * flick, 0.96 + 0.15 * Math.sin(phase * 19.0), 0.95 + 0.14 * flick);
    outerCone.rotation.y = Math.sin(phase * 5.0) * 0.14;
    innerCone.scale.set(0.92 + 0.12 * flick, 0.94 + 0.14 * flick, 0.92 + 0.12 * flick);
    innerCone.rotation.y = -Math.sin(phase * 6.0) * 0.12;
    texGold.offset.x = (phase * 0.48) % 1;
    texCyan.offset.x = (phase * 0.48) % 1;

    hairGroup.visible = isGold;
    hairGroup.scale.setScalar(0.92 + 0.12 * flick);

    const rp = (phase * 2.2) % 1;
    ring.scale.setScalar(0.85 + rp * 1.65);
    ringMat.opacity = (1 - rp) * 0.68 * Math.min(1, k);
    cracks.forEach((cr, i) => {
      cr.scale.set(1.0, 1.0, 0.8 + 0.55 * Math.min(1, k) + Math.sin(i * 1.7) * 0.2);
    });

    const tick = Math.floor(phase * 15);
    bolts.forEach((b, idx) => {
      b.visible = ((tick + idx * 2) % 3) === 0;
      b.rotation.y = tick * 1.15 + idx * 1.05;
      b.scale.set(0.92 + ((tick + idx) % 3) * 0.12, 0.92 + ((idx * 3 + tick) % 2) * 0.16, 0.92 + ((tick + idx) % 3) * 0.12);
    });

    sparks.forEach((sp, i) => {
      const u = (phase * 1.15 + i / sparks.length) % 1;
      const a = i * 2.3 + phase * 1.4;
      const r = 0.72 + (i % 4) * 0.24;
      sp.position.set(Math.cos(a) * r, 0.18 + u * 2.65, Math.sin(a) * r);
      sp.scale.setScalar((1 - u * 0.55) * (0.7 + (i % 3) * 0.35));
      sp.rotation.set(phase * 5 + i, phase * 7, 0);
    });

    light.intensity = 11.5 * k * (0.9 + 0.12 * Math.sin(phase * 23));
  };

  return { group, light, update };
}

// ============================================================================
// 3. Levitating Debris Ring (floorboards & pebbles orbiting in aura)
// ============================================================================
export interface DebrisRingHandle {
  group: THREE.Group;
  update: (phase: number, liftAmt: number) => void;
}

export function createLevitatingDebris(count = 24): DebrisRingHandle {
  const group = new THREE.Group();
  group.visible = false;
  const woodMat = new THREE.MeshLambertMaterial({ color: "#7c5234" });
  const stoneMat = new THREE.MeshLambertMaterial({ color: "#5d6172" });
  const items: { mesh: THREE.Mesh; ang: number; rad: number; hBase: number; spd: number; spin: [number, number] }[] = [];

  for (let i = 0; i < count; i++) {
    const isPlank = i % 2 === 0;
    const geo = isPlank
      ? new THREE.BoxGeometry(0.18 + (i % 3) * 0.08, 0.035, 0.065 + (i % 2) * 0.04)
      : new THREE.DodecahedronGeometry(0.045 + (i % 4) * 0.02, 0);
    const mesh = new THREE.Mesh(geo, isPlank ? woodMat : stoneMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
    const rad = 0.72 + ((i * 37) % 100) / 100 * 1.15;
    const hBase = 0.25 + ((i * 53) % 100) / 100 * 1.55;
    const spd = 0.65 + (i % 5) * 0.24;
    items.push({ mesh, ang, rad, hBase, spd, spin: [0.8 + (i % 3) * 0.5, 1.1 + (i % 4) * 0.35] });
    group.add(mesh);
  }

  const update = (phase: number, liftAmt: number) => {
    group.visible = liftAmt > 0.02;
    if (!group.visible) return;
    const k = Math.min(1, liftAmt);
    for (const it of items) {
      const a = it.ang + phase * it.spd * 0.55;
      const bob = Math.sin(phase * 3.6 + it.ang * 2.0) * 0.14;
      const y = (it.hBase + bob) * k + 0.03;
      it.mesh.position.set(Math.cos(a) * it.rad, y, Math.sin(a) * it.rad);
      it.mesh.rotation.set(phase * it.spin[0] * k, phase * it.spin[1] * k, it.ang);
    }
  };

  return { group, update };
}

// ============================================================================
// 4. Instant Transmission Afterimage Clones + Cross-Star Glint Sprite
// ============================================================================
export function createGlintSprite(colorHex = "#ffe868", scale = 0.42, layer = NOINK_LAYER): THREE.Sprite {
  const mat = new THREE.SpriteMaterial({
    map: getGlintTexture(),
    color: new THREE.Color(colorHex).multiplyScalar(1.95),
    transparent: true,
    opacity: 0.90,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const spr = new THREE.Sprite(mat);
  spr.scale.setScalar(scale);
  spr.renderOrder = 20;
  spr.visible = false;
  tagNoInk(spr, layer);
  return spr;
}

export function createAfterimageClone(colorHex = "#4ce6ff", layer = NOINK_LAYER): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex).multiplyScalar(1.4),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), mat);
  head.scale.set(1.02, 0.94, 0.95);
  head.position.y = 1.48;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.34, 8, 14), mat);
  torso.position.y = 1.00;
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.54, 4, 8), mat);
  legL.position.set(-0.08, 0.38, 0);
  legL.rotation.x = 0.25;
  const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.54, 4, 8), mat);
  legR.position.set(0.08, 0.38, 0);
  legR.rotation.x = -0.35;
  g.add(head, torso, legL, legR);
  g.visible = false;
  tagNoInk(g, layer);
  return g;
}

// ============================================================================
// 5. Demon Slayer Sakuga Punch Barrage (Tengen vs Gyutaro cyan + crimson crescent tornado!)
// ============================================================================
export interface BarrageHandle {
  group: THREE.Group;
  update: (phase: number, activeAmt: number) => void;
}

function makeSlashArcTexture(cCore: string, cMid: string, cEdge: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 128);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0.0, cEdge);
  gr.addColorStop(0.26, cMid);
  gr.addColorStop(0.52, cCore);
  gr.addColorStop(0.76, cMid);
  gr.addColorStop(1.0, cEdge);
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 128);
  // Dark ink brush streaks running along the crescent like Demon Slayer sakuga!
  g.strokeStyle = "rgba(8, 5, 14, 0.85)";
  g.lineWidth = 4.5;
  for (let i = 0; i < 6; i++) {
    const y = 14 + i * 19;
    g.beginPath();
    g.moveTo(0, y);
    g.quadraticCurveTo(256, y + (i % 2 === 0 ? -12 : 12), 512, y);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPunchBarrageVfx(layer = NOINK_LAYER): BarrageHandle {
  const group = new THREE.Group();
  group.visible = false;

  const texCyan = makeSlashArcTexture("#f2ffff", "#22e2ff", "rgba(0, 95, 255, 0)");
  const texCrimson = makeSlashArcTexture("#fff0d8", "#ff2c18", "rgba(18, 4, 8, 0)");

  const cyanMat = new THREE.MeshBasicMaterial({
    map: texCyan,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const crimsonMat = new THREE.MeshBasicMaterial({
    map: texCrimson,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const blackStreakMat = new THREE.MeshBasicMaterial({ color: "#0b0610", side: THREE.DoubleSide });

  // Intertwining sweeping tapered Demon Slayer crescent ribbons framing the walnut coffee table!
  const ribbons: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const geo = makeTaperedCrescentGeo(1.22 + (i % 3) * 0.24, Math.PI * (0.64 + (i % 2) * 0.22), 0.28 + (i % 3) * 0.06, 28);
    const m = new THREE.Mesh(geo, i % 2 === 0 ? cyanMat : crimsonMat);
    ribbons.push(m);
    group.add(m);
  }

  // Razor-sharp black-ink jagged impact slash streaks shooting diagonally!
  const inkStreaks: THREE.Mesh[] = [];
  const streakGeo = new THREE.ConeGeometry(0.045, 1.35, 3);
  streakGeo.rotateZ(Math.PI * 0.5);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(streakGeo, i % 3 === 0 ? blackStreakMat : i % 3 === 1 ? crimsonMat : cyanMat);
    inkStreaks.push(m);
    group.add(m);
  }

  // Fiery ember diamond sparks whipping diagonally outward!
  const emberMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.25, 0.25), toneMapped: false });
  const embers: THREE.Mesh[] = [];
  const eGeo = new THREE.OctahedronGeometry(0.048, 0);
  for (let i = 0; i < 14; i++) {
    const em = new THREE.Mesh(eGeo, emberMat);
    embers.push(em);
    group.add(em);
  }

  tagNoInk(group, layer);

  const update = (phase: number, activeAmt: number) => {
    group.visible = activeAmt > 0.02;
    if (!group.visible) return;
    const tick = Math.floor(phase * 24);
    ribbons.forEach((r, i) => {
      const a = i * 0.72 + phase * (i % 2 === 0 ? 11.0 : -9.5);
      r.position.set(Math.sin(a * 0.5) * 0.14, 0.38 + (i % 4) * 0.16, Math.cos(a * 0.5) * 0.14);
      r.rotation.set(Math.sin(i * 1.9 + tick * 0.4) * 0.95, a, Math.cos(i * 1.2 + tick * 0.3) * 1.15);
      r.scale.setScalar(0.85 + Math.sin(phase * 18 + i) * 0.20);
    });
    inkStreaks.forEach((s, i) => {
      const ang = (i / inkStreaks.length) * Math.PI * 2 + tick * 0.85;
      s.position.set(Math.cos(ang) * 0.78, 0.42 + Math.sin(ang * 2) * 0.28, Math.sin(ang) * 0.65);
      s.rotation.set(0.3 * i, -ang, 0.65 + (i % 2) * 1.1);
    });
    embers.forEach((em, i) => {
      const u = (phase * 2.8 + i / embers.length) % 1;
      const a = i * 1.6 + tick * 0.25;
      em.position.set(Math.cos(a) * (0.45 + u * 1.85), 0.18 + u * 1.35, Math.sin(a) * (0.45 + u * 1.65));
      em.scale.set(0.4 + u * 0.8, 0.4 + u * 0.8, 2.2);
      em.rotation.z = a;
    });
  };

  return { group, update };
}

// ============================================================================
// 6. JJK Gojo vs Toji Anime House-Slicing Slash Arc (NO straight glowing bar!)
// ============================================================================
export interface AnimeSlashHandle {
  group: THREE.Group;
  update: (phase: number, splitAmt: number) => void;
}

export function createAnimeSlashBurst(layer = NOINK_LAYER): AnimeSlashHandle {
  const group = new THREE.Group();
  group.visible = false;

  const texSlashCrimson = makeSlashArcTexture("#fff6f4", "#ff1c3c", "rgba(18, 2, 10, 0)");
  const texSlashViolet = makeSlashArcTexture("#f8f0ff", "#a238ff", "rgba(10, 4, 24, 0)");
  const texSlashCyan = makeSlashArcTexture("#f6ffff", "#22e6ff", "rgba(4, 18, 40, 0)");

  const mCrimson = new THREE.MeshBasicMaterial({
    map: texSlashCrimson,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const mViolet = new THREE.MeshBasicMaterial({
    map: texSlashViolet,
    transparent: true,
    opacity: 0.90,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const mCyan = new THREE.MeshBasicMaterial({
    map: texSlashCyan,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const mBlackInk = new THREE.MeshBasicMaterial({ color: "#09040b", side: THREE.DoubleSide });
  const mWhiteCore = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.6), side: THREE.DoubleSide, toneMapped: false });

  // 1. GIANT sweeping diagonal/vertical crescent slash arc ripping right down through the house!
  const mainArc = new THREE.Mesh(makeTaperedCrescentGeo(5.6, Math.PI * 0.92, 1.05, 36), mCrimson);
  mainArc.position.set(1.8, 3.8, 2.5);
  mainArc.rotation.set(0.10, -0.06, Math.PI * 0.88);
  group.add(mainArc);

  const innerArc = new THREE.Mesh(makeTaperedCrescentGeo(5.62, Math.PI * 0.84, 0.36, 36), mWhiteCore);
  innerArc.position.set(1.8, 3.8, 2.56);
  innerArc.rotation.set(0.10, -0.06, Math.PI * 0.88);
  group.add(innerArc);

  // Secondary counter-swirl Hollow Purple / Cyan crescent ribbons wrapping the cut!
  const violetArc = new THREE.Mesh(makeTaperedCrescentGeo(4.8, Math.PI * 0.78, 0.72, 32), mViolet);
  violetArc.position.set(-1.3, 4.1, 2.2);
  violetArc.rotation.set(-0.08, 0.08, -Math.PI * 0.14);
  group.add(violetArc);

  const cyanArc = new THREE.Mesh(makeTaperedCrescentGeo(4.1, Math.PI * 0.72, 0.56, 32), mCyan);
  cyanArc.position.set(0.1, 3.6, 2.4);
  cyanArc.rotation.set(0.12, 0.05, Math.PI * 0.48);
  group.add(cyanArc);

  // 2. Iconic JJK Reversal Red radial dark-ink & crimson cross-slash fracture streaks bursting from center!
  const spokes: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const len = 5.4 + (i % 3) * 2.2;
    const w = 0.09 + (i % 2) * 0.08;
    const cg = new THREE.ConeGeometry(w, len, 3);
    cg.translate(0, len * 0.42, 0);
    const mat = i % 3 === 0 ? mBlackInk : i % 3 === 1 ? mCrimson : mWhiteCore;
    const sp = new THREE.Mesh(cg, mat);
    sp.position.set(0, 3.7, 2.65);
    sp.rotation.z = (i / 12) * Math.PI * 2 + 0.18;
    spokes.push(sp);
    group.add(sp);
  }

  // 3. Expanding crimson-white shockwave ring framing the house split!
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.15, 36), mCrimson);
  shockRing.position.set(0, 3.7, 2.55);
  group.add(shockRing);

  const shockRingInner = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.32, 36), mWhiteCore);
  shockRingInner.position.set(0, 3.7, 2.60);
  group.add(shockRingInner);

  // 4. Curved wind-streak arcs orbiting Yogi's overhead sword swing!
  const windArc = new THREE.Mesh(makeTaperedCrescentGeo(2.8, Math.PI * 0.85, 0.42, 24), mWhiteCore);
  windArc.position.set(0, 7.6, 1.8);
  windArc.rotation.set(0.35, 0.12, Math.PI * 0.72);
  group.add(windArc);

  tagNoInk(group, layer);

  const update = (phase: number, splitAmt: number) => {
    group.visible = splitAmt > 0.005;
    if (!group.visible) return;
    const s = Math.min(1.0, splitAmt);
    mainArc.scale.set(0.85 + s * 0.32, 0.90 + s * 0.25, 1);
    innerArc.scale.copy(mainArc.scale);
    violetArc.scale.set(0.80 + s * 0.38, 0.85 + s * 0.30, 1);
    violetArc.rotation.z = -Math.PI * 0.14 - s * 0.22;
    cyanArc.scale.set(0.75 + s * 0.42, 0.85 + s * 0.25, 1);
    cyanArc.rotation.z = Math.PI * 0.48 + phase * 0.45;
    shockRing.scale.setScalar(0.55 + s * 2.15);
    shockRingInner.scale.setScalar(0.55 + s * 2.40);
    mCrimson.opacity = Math.max(0.28, 0.98 - s * 0.35);
    mViolet.opacity = Math.max(0.22, 0.92 - s * 0.38);
    mCyan.opacity = Math.max(0.24, 0.92 - s * 0.36);
    spokes.forEach((sp, i) => {
      sp.scale.set(1.0 - s * 0.25, 0.65 + s * 0.85 + Math.sin(phase * 18 + i) * 0.08, 1);
    });
    windArc.rotation.z = Math.PI * 0.72 + s * 0.65;
  };

  return { group, update };
}

// ============================================================================
// 7. Colossal Dragon Ball Glowing Energy Sword (parented directly to hand bone!)
// ============================================================================
export interface EnergySwordHandle {
  group: THREE.Group;
  light: THREE.PointLight;
  update: (phase: number, chargeAmt: number) => void;
}

export function createEnergySword(layer = NOINK_LAYER): EnergySwordHandle {
  const group = new THREE.Group();
  group.visible = false;

  const hiltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 2.4, 3.2), toneMapped: false });
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.030, 0.40, 10), hiltMat);
  group.add(hilt);

  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.026, 8, 18), hiltMat);
  guard.rotation.x = Math.PI * 0.5;
  guard.position.y = 0.18;
  group.add(guard);

  const coreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(3.2, 3.5, 4.0),
    toneMapped: false,
    depthWrite: false,
  });
  const coreGeo = new THREE.ConeGeometry(0.11, 1.0, 6);
  coreGeo.scale(0.32, 1.0, 1.0);
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 0.18 + 2.4;
  group.add(core);

  const sheathMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.95, 0.25, 2.85), // violet-cyan energy sword aura!
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const sheathGeo = new THREE.ConeGeometry(0.26, 1.0, 8);
  sheathGeo.scale(0.38, 1.0, 1.0);
  const sheath = new THREE.Mesh(sheathGeo, sheathMat);
  sheath.position.y = 0.18 + 2.6;
  group.add(sheath);

  const light = new THREE.PointLight("#a848ff", 0, 18, 1.3);
  light.position.set(0, 2.2, 0.2);
  group.add(light);

  tagNoInk(group, layer);

  const update = (phase: number, chargeAmt: number) => {
    group.visible = chargeAmt > 0.02;
    if (!group.visible) {
      light.intensity = 0;
      return;
    }
    const len = 0.4 + 4.8 * Math.min(1.0, chargeAmt);
    const pulse = 1.0 + 0.12 * Math.sin(phase * 34.0);
    core.scale.set(0.32 * pulse, len, 1.0 * pulse);
    core.position.y = 0.18 + len * 0.5;
    sheath.scale.set(0.42 * (1.0 + 0.18 * Math.cos(phase * 27)), len * 1.07, 1.10 * pulse);
    sheath.position.y = 0.18 + len * 0.53;
    light.intensity = 28 * chargeAmt * (0.9 + 0.16 * Math.sin(phase * 28));
  };

  return { group, light, update };
}

// ============================================================================
// 8. React Full-Screen 2D Anime Overlays (ZERO text, synchronous from frame!)
// ============================================================================
export const SpeedLinesOverlay: React.FC<{ active: number; frame: number; color?: string }> = ({
  active,
  frame,
  color = "#ffffff",
}) => {
  if (active <= 0.02) return null;
  const lines = [];
  const count = 48;
  for (let i = 0; i < count; i++) {
    const seed = (i * 137.5 + frame * 23.3) % 360;
    const ang = (seed * Math.PI) / 180;
    const r0 = 280 + ((i * 53 + frame * 31) % 210);
    const r1 = 1280;
    const x0 = 540 + Math.cos(ang) * r0;
    const y0 = 960 + Math.sin(ang) * r0;
    const x1 = 540 + Math.cos(ang) * r1;
    const y1 = 960 + Math.sin(ang) * r1;
    const sw = 2.8 + ((i + frame) % 4) * 2.4;
    lines.push(
      React.createElement("line", {
        key: i,
        x1: x0.toFixed(1),
        y1: y0.toFixed(1),
        x2: x1.toFixed(1),
        y2: y1.toFixed(1),
        stroke: color,
        strokeWidth: sw,
        strokeLinecap: "round",
        opacity: (0.48 + ((i * 17) % 5) * 0.12) * Math.min(1, active),
      })
    );
  }
  return React.createElement(
    "svg",
    {
      viewBox: "0 0 1080 1920",
      style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" },
    },
    ...lines
  );
};

/** 2-frame inverted pure black-and-white Dragon Ball / JJK impact flash with jagged shock spikes! */
export const ImpactFrameOverlay: React.FC<{ mode: "off" | "white_on_black" | "black_on_white"; frame: number }> = ({
  mode,
  frame,
}) => {
  if (mode === "off") return null;
  const bg = mode === "white_on_black" ? "#050507" : "#f7f7f2";
  const fg = mode === "white_on_black" ? "#ffffff" : "#060608";
  const spikes = [];
  const count = 38;
  for (let i = 0; i < count; i++) {
    const a0 = ((i / count) * 360 + (frame % 2) * 5.0) * (Math.PI / 180);
    const a1 = a0 + 0.068;
    const a2 = a0 - 0.068;
    const innerR = 135 + ((i * 41 + frame * 13) % 185);
    const outerR = 1260;
    const pts = [
      `${(540 + Math.cos(a0) * innerR).toFixed(1)},${(960 + Math.sin(a0) * innerR).toFixed(1)}`,
      `${(540 + Math.cos(a1) * outerR).toFixed(1)},${(960 + Math.sin(a1) * outerR).toFixed(1)}`,
      `${(540 + Math.cos(a2) * outerR).toFixed(1)},${(960 + Math.sin(a2) * outerR).toFixed(1)}`,
    ].join(" ");
    spikes.push(React.createElement("polygon", { key: i, points: pts, fill: fg }));
  }
  return React.createElement(
    "svg",
    {
      viewBox: "0 0 1080 1920",
      style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" },
    },
    React.createElement("rect", { x: 0, y: 0, width: 1080, height: 1920, fill: bg }),
    ...spikes,
    React.createElement("polygon", { points: "0,1240 1080,580 1080,680 0,1360", fill: bg }),
    React.createElement("polygon", { points: "0,1265 1080,605 1080,655 0,1335", fill: fg })
  );
};

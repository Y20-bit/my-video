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
// 1. 2D Cross-Star Glint Sprite Texture (for Goggle Gleam & Instant Transmission)
// ============================================================================
let cachedGlintTex: THREE.CanvasTexture | null = null;
function getGlintTexture(): THREE.CanvasTexture {
  if (cachedGlintTex) return cachedGlintTex;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 256);

  // Soft radial halo
  const rg = g.createRadialGradient(128, 128, 4, 128, 128, 118);
  rg.addColorStop(0, "rgba(255,255,240,1)");
  rg.addColorStop(0.18, "rgba(255,232,140,0.85)");
  rg.addColorStop(0.55, "rgba(255,200,80,0.22)");
  rg.addColorStop(1, "rgba(255,200,80,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, 256, 256);

  // Crisp 4-point anime star spikes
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
  // Tiny diagonal glint spikes
  g.globalAlpha = 0.65;
  for (const ang of [Math.PI * 0.25, -Math.PI * 0.25]) {
    g.save();
    g.translate(128, 128);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(-64, 0);
    g.quadraticCurveTo(0, -6, 64, 0);
    g.quadraticCurveTo(0, 6, -64, 0);
    g.fill();
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGlintTex = tex;
  return tex;
}

// ============================================================================
// 2. Super Saiyan Aura (HDR Flame Cones + Jagged Lightning + Wind Ring + Light)
// ============================================================================
export interface AuraHandle {
  group: THREE.Group;
  light: THREE.PointLight;
  update: (phase: number, intensity: number, colorMode?: "gold" | "cyan") => void;
}

function makeAuraFlameTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 512);
  // Stylized upward flame tongues with sharp Dragon Ball silhouette tips
  for (let i = 0; i < 16; i++) {
    const cx = (i + 0.5) * (256 / 16);
    const w = 18 + (i % 3) * 10;
    const h = 300 + ((i * 73) % 190);
    const grad = g.createLinearGradient(cx, 512, cx, 512 - h);
    grad.addColorStop(0, "rgba(255,255,220,0.95)");
    grad.addColorStop(0.35, "rgba(255,215,50,0.88)");
    grad.addColorStop(0.75, "rgba(255,155,20,0.52)");
    grad.addColorStop(1, "rgba(255,130,10,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx - w, 512);
    g.quadraticCurveTo(cx - w * 0.45, 512 - h * 0.55, cx, 512 - h);
    g.quadraticCurveTo(cx + w * 0.45, 512 - h * 0.55, cx + w, 512);
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSuperSaiyanAura(layer = NOINK_LAYER): AuraHandle {
  const group = new THREE.Group();
  group.visible = false;
  const tex = makeAuraFlameTexture();

  const innerMat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(1.45, 1.18, 0.36),
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const outerMat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(1.35, 0.78, 0.14),
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  // Wide hollow Dragon Ball energy flame curtain framing Yogi's silhouette cleanly!
  const innerGeo = new THREE.CylinderGeometry(0.46, 0.96, 2.55, 20, 1, true);
  const innerCone = new THREE.Mesh(innerGeo, innerMat);
  innerCone.position.y = 1.25;
  group.add(innerCone);

  const outerGeo = new THREE.CylinderGeometry(0.66, 1.42, 2.95, 20, 1, true);
  const outerCone = new THREE.Mesh(outerGeo, outerMat);
  outerCone.position.y = 1.42;
  group.add(outerCone);

  // Swirling base ground wind ring
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.75, 1.28, 0.32),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1.24, 32), ringMat);
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.04;
  group.add(ring);

  // 6 sleek razor-sharp jagged lightning arcs snapping around Yogi
  const boltMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.15, 1.95, 2.85), // crisp electric cyan-white arcs (no bloom wash!)
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const bolts: THREE.Mesh[] = [];
  for (let b = 0; b < 6; b++) {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 6; s++) {
      const ang = (b / 6) * Math.PI * 2 + (s % 2 === 0 ? -0.22 : 0.24);
      const rad = 0.68 + (s % 2) * 0.26;
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.18 + s * 0.34, Math.sin(ang) * rad));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.013, 5, false);
    const mesh = new THREE.Mesh(geo, boltMat);
    bolts.push(mesh);
    group.add(mesh);
  }

  // Dynamic room illumination PointLight (warm golden glow without bleaching faces!)
  const light = new THREE.PointLight("#ffbe38", 0, 12, 1.65);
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
    if (colorMode === "gold") {
      innerMat.color.setRGB(1.55 * k, 1.22 * k, 0.32 * k);
      outerMat.color.setRGB(1.42 * k, 0.78 * k, 0.14 * k);
      ringMat.color.setRGB(1.65 * k, 1.22 * k, 0.28 * k);
      light.color.set("#ffbf38");
    } else {
      innerMat.color.setRGB(0.45 * k, 1.50 * k, 1.95 * k);
      outerMat.color.setRGB(0.18 * k, 0.95 * k, 1.65 * k);
      ringMat.color.setRGB(0.35 * k, 1.38 * k, 1.85 * k);
      light.color.set("#36d8ff");
    }
    const flick = 0.88 + 0.18 * Math.sin(phase * 28.0) + 0.10 * Math.cos(phase * 47.0);
    innerCone.scale.set(0.92 + 0.12 * flick, 0.94 + 0.15 * flick, 0.92 + 0.12 * flick);
    innerCone.rotation.y = phase * 3.8;
    outerCone.scale.set(0.98 + 0.16 * (1.2 - flick * 0.5), 0.96 + 0.16 * Math.sin(phase * 19.0), 0.98 + 0.16 * (1.2 - flick * 0.5));
    outerCone.rotation.y = -phase * 2.6;
    tex.offset.x = (phase * 0.55) % 1;
    innerMat.opacity = Math.min(0.42, 0.30 * k);
    outerMat.opacity = Math.min(0.32, 0.22 * k);

    const rp = (phase * 2.2) % 1;
    ring.scale.setScalar(0.85 + rp * 1.45);
    ringMat.opacity = (1 - rp) * 0.45 * Math.min(1, k);

    // Deterministic jagged lightning strobe (changes cleanly on discrete frames)
    const tick = Math.floor(phase * 15);
    bolts.forEach((b, idx) => {
      b.visible = ((tick + idx * 2) % 3) === 0;
      b.rotation.y = tick * 1.15 + idx * 1.05;
      b.scale.set(0.90 + ((tick + idx) % 3) * 0.14, 0.92 + ((idx * 3 + tick) % 2) * 0.18, 0.90 + ((tick + idx) % 3) * 0.14);
    });

    light.intensity = 10.5 * k * (0.9 + 0.12 * Math.sin(phase * 23));
  };

  return { group, light, update };
}

// ============================================================================
// 3. Levitating Debris Ring (floorboards & pebbles orbiting in Super Saiyan aura)
// ============================================================================
export interface DebrisRingHandle {
  group: THREE.Group;
  update: (phase: number, liftAmt: number) => void;
}

export function createLevitatingDebris(count = 22): DebrisRingHandle {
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
    const rad = 0.65 + ((i * 37) % 100) / 100 * 1.15;
    const hBase = 0.25 + ((i * 53) % 100) / 100 * 1.55;
    const spd = 0.55 + (i % 5) * 0.22;
    items.push({ mesh, ang, rad, hBase, spd, spin: [0.8 + (i % 3) * 0.5, 1.1 + (i % 4) * 0.35] });
    group.add(mesh);
  }

  const update = (phase: number, liftAmt: number) => {
    group.visible = liftAmt > 0.02;
    if (!group.visible) return;
    const k = Math.min(1, liftAmt);
    for (const it of items) {
      const a = it.ang + phase * it.spd * 0.45;
      const bob = Math.sin(phase * 3.2 + it.ang * 2.0) * 0.14;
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
    color: new THREE.Color(colorHex).multiplyScalar(1.95), // crisp bright cross-star without blowing out face!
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
    color: new THREE.Color(colorHex).multiplyScalar(1.8),
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  // Bean silhouette matching Yogi's proportions (head + bean torso + legs)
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
// 5. Punch Smear Arcs & Shockwave Rings (50 punches in 1 second!)
// ============================================================================
export interface BarrageHandle {
  group: THREE.Group;
  update: (phase: number, activeAmt: number) => void;
}

export function createPunchBarrageVfx(layer = NOINK_LAYER): BarrageHandle {
  const group = new THREE.Group();
  group.visible = false;

  const arcMatGold = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.75, 1.25, 0.22),
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const arcMatCyan = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.28, 1.48, 2.05),
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const arcs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const geo = new THREE.TorusGeometry(0.92 + (i % 3) * 0.26, 0.032, 6, 18, Math.PI * 0.48);
    const m = new THREE.Mesh(geo, i % 2 === 0 ? arcMatGold : arcMatCyan);
    arcs.push(m);
    group.add(m);
  }

  // Crisp fist strike streaks popping around the coffee table edges
  const fists: THREE.Mesh[] = [];
  const fistGeo = new THREE.ConeGeometry(0.052, 0.36, 6);
  fistGeo.rotateX(Math.PI * 0.5);
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(fistGeo, i % 2 === 0 ? arcMatGold : arcMatCyan);
    fists.push(m);
    group.add(m);
  }

  // Concentric expanding shockwave rings
  const rings: THREE.Mesh[] = [];
  const rGeo = new THREE.RingGeometry(0.68, 0.78, 28);
  for (let i = 0; i < 2; i++) {
    const rm = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.35, 1.55, 2.0),
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const m = new THREE.Mesh(rGeo, rm);
    rings.push(m);
    group.add(m);
  }

  tagNoInk(group, layer);

  const update = (phase: number, activeAmt: number) => {
    group.visible = activeAmt > 0.02;
    if (!group.visible) return;
    const tick = Math.floor(phase * 30);
    arcs.forEach((a, i) => {
      const ang = i * 0.65 + tick * 1.45;
      a.rotation.set(Math.sin(i * 1.9 + tick) * 1.1, ang, Math.cos(i * 1.3 + tick) * 0.9);
      const sc = 0.8 + ((tick + i) % 3) * 0.28;
      a.scale.setScalar(sc * Math.min(1.2, activeAmt + 0.25));
      a.position.y = 0.35 + ((i * 17 + tick) % 5) * 0.08;
    });
    fists.forEach((f, i) => {
      const ang = (i / fists.length) * Math.PI * 2 + tick * 0.9;
      const dist = 0.35 + ((tick * 3 + i) % 4) * 0.20;
      f.position.set(Math.cos(ang) * dist, 0.38 + Math.sin(ang * 2) * 0.24, Math.sin(ang) * dist);
      f.lookAt(0, 0.35, 0);
    });
    rings.forEach((r, i) => {
      const ph = (phase * 3.8 + i / rings.length) % 1;
      r.scale.setScalar(0.6 + ph * 4.5);
      r.rotation.set(-Math.PI * 0.5, 0, 0);
      r.position.y = 0.14 + i * 0.12;
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.82 * activeAmt;
    });
  };

  return { group, update };
}

// ============================================================================
// 6. Colossal Dragon Ball Glowing Energy Sword (parented directly to hand bone!)
// ============================================================================
export interface EnergySwordHandle {
  group: THREE.Group;
  light: THREE.PointLight;
  update: (phase: number, chargeAmt: number) => void;
}

export function createEnergySword(layer = NOINK_LAYER): EnergySwordHandle {
  const group = new THREE.Group();
  group.visible = false;

  // Hilt core (solid tiny brass/ink handle gripped inside Yogi's hand)
  const hiltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 2.5, 3.2), toneMapped: false });
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.36, 10), hiltMat);
  hilt.position.y = 0.0;
  group.add(hilt);

  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 8, 18), hiltMat);
  guard.rotation.x = Math.PI * 0.5;
  guard.position.y = 0.16;
  group.add(guard);

  // Blinding white core blade
  const coreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(3.6, 3.8, 4.0),
    toneMapped: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coreGeo = new THREE.ConeGeometry(0.11, 1.0, 6);
  coreGeo.scale(0.32, 1.0, 1.0);
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 0.16 + 2.4;
  group.add(core);

  // Electric cyan plasma sheath
  const sheathMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.35, 2.25, 3.8),
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const sheathGeo = new THREE.ConeGeometry(0.24, 1.0, 8);
  sheathGeo.scale(0.38, 1.0, 1.0);
  const sheath = new THREE.Mesh(sheathGeo, sheathMat);
  sheath.position.y = 0.16 + 2.6;
  group.add(sheath);

  // Gold aura outer halo blade
  const outerMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 2.05, 0.55),
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const outer = new THREE.Mesh(sheathGeo, outerMat);
  outer.scale.set(1.5, 1.08, 1.5);
  outer.position.y = 0.16 + 2.75;
  group.add(outer);

  const light = new THREE.PointLight("#48e5ff", 0, 18, 1.3);
  light.position.set(0, 2.2, 0.2);
  group.add(light);

  tagNoInk(group, layer);

  const update = (phase: number, chargeAmt: number) => {
    group.visible = chargeAmt > 0.02;
    if (!group.visible) {
      light.intensity = 0;
      return;
    }
    const len = 0.4 + 4.8 * Math.min(1.0, chargeAmt); // towers 5+ meters overhead!
    const pulse = 1.0 + 0.12 * Math.sin(phase * 34.0);
    core.scale.set(0.32 * pulse, len, 1.0 * pulse);
    core.position.y = 0.16 + len * 0.5;
    sheath.scale.set(0.38 * (1.0 + 0.18 * Math.cos(phase * 27)), len * 1.07, 1.05 * pulse);
    sheath.position.y = 0.16 + len * 0.53;
    outer.scale.set(0.55 * pulse, len * 1.12, 1.35 * pulse);
    outer.position.y = 0.16 + len * 0.56;
    light.intensity = 32 * chargeAmt * (0.9 + 0.16 * Math.sin(phase * 28));
  };

  return { group, light, update };
}

// ============================================================================
// 7. React Full-Screen 2D Anime Overlays (ZERO text, synchronous from frame!)
// ============================================================================
export const SpeedLinesOverlay: React.FC<{ active: number; frame: number; color?: string }> = ({
  active,
  frame,
  color = "#ffffff",
}) => {
  if (active <= 0.02) return null;
  const lines = [];
  const count = 44;
  for (let i = 0; i < count; i++) {
    const seed = (i * 137.5 + frame * 19.3) % 360;
    const ang = (seed * Math.PI) / 180;
    const r0 = 260 + ((i * 53 + frame * 29) % 210);
    const r1 = 1280;
    const x0 = 540 + Math.cos(ang) * r0;
    const y0 = 960 + Math.sin(ang) * r0;
    const x1 = 540 + Math.cos(ang) * r1;
    const y1 = 960 + Math.sin(ang) * r1;
    const sw = 2.5 + ((i + frame) % 4) * 2.2;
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
        opacity: (0.45 + ((i * 17) % 5) * 0.12) * Math.min(1, active),
      })
    );
  }
  return React.createElement(
    "svg",
    {
      viewBox: "0 0 1080 1920",
      style: {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      },
    },
    ...lines
  );
};

/** 2-frame inverted pure black-and-white Dragon Ball impact flash with jagged shock spikes! */
export const ImpactFrameOverlay: React.FC<{ mode: "off" | "white_on_black" | "black_on_white"; frame: number }> = ({
  mode,
  frame,
}) => {
  if (mode === "off") return null;
  const bg = mode === "white_on_black" ? "#050507" : "#f7f7f2";
  const fg = mode === "white_on_black" ? "#ffffff" : "#060608";
  const spikes = [];
  const count = 36;
  for (let i = 0; i < count; i++) {
    const a0 = ((i / count) * 360 + (frame % 2) * 5.0) * (Math.PI / 180);
    const a1 = a0 + 0.065;
    const a2 = a0 - 0.065;
    const innerR = 140 + ((i * 41 + frame * 13) % 180);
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
      style: {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      },
    },
    React.createElement("rect", { x: 0, y: 0, width: 1080, height: 1920, fill: bg }),
    // Dramatic diagonal slash line across frame center!
    ...spikes,
    React.createElement("polygon", {
      points: "0,1240 1080,580 1080,680 0,1360",
      fill: bg,
    }),
    React.createElement("polygon", {
      points: "0,1265 1080,605 1080,655 0,1335",
      fill: fg,
    })
  );
};

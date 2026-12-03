import * as THREE from "three";
import { NOINK } from "./ink";
import {
  bannerSignHD,
  beamHD,
  blueprintHD,
  cloudHD,
  cobbleHD,
  dirtPathHD,
  facadeHD,
  farmlandHD,
  flatRadialChuteHD,
  glassHighlightHD,
  glowSpriteTex,
  grassHD,
  mudHD,
  planksHD,
  roofHD,
  starFxTex,
  stoneHD,
  stripesHD,
  targetHD,
  waterFarHD,
  waterNearHD,
  windLineTex,
} from "./paint";
import { twoTone, unlitSign } from "./shade";

export function lam(
  col: string | THREE.Texture,
  liftK = 1,
  opts: Partial<THREE.MeshLambertMaterialParameters> = {}
): THREE.MeshLambertMaterial {
  const params: THREE.MeshLambertMaterialParameters =
    typeof col === "string" ? { color: col, ...opts } : { map: col, ...opts };
  return twoTone(new THREE.MeshLambertMaterial(params), liftK);
}

export function setNoInk(obj: THREE.Object3D): void {
  obj.layers.set(NOINK);
  obj.traverse((c) => {
    c.layers.set(NOINK);
  });
}

const UNTONE_GLSL = `
  vec3 untone(vec3 target) {
    vec3 a = target * target * (3.0 - 2.0 * target);
    vec3 lin = mix(target, a, 0.25);
    return max(lin, vec3(0.0));
  }
`;

export interface SkyDomeRig {
  mesh: THREE.Mesh;
  uniforms: {
    uZenith: { value: THREE.Color };
    uMid: { value: THREE.Color };
    uHor: { value: THREE.Color };
    uHaze: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunCol: { value: THREE.Color };
  };
}

export function buildSkyDome(): SkyDomeRig {
  const uniforms = {
    uZenith: { value: new THREE.Color("#2986df") },
    uMid: { value: new THREE.Color("#6bbbf2") },
    uHor: { value: new THREE.Color("#bce4fb") },
    uHaze: { value: new THREE.Color("#dff1fd") },
    uSunDir: { value: new THREE.Vector3(0.4, 0.55, 0.7).normalize() },
    uSunCol: { value: new THREE.Color("#fff5d8") },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHor;
      uniform vec3 uHaze;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      varying vec3 vDir;
      ${UNTONE_GLSL}
      void main() {
        float h = clamp(vDir.y, -0.35, 1.0);
        float up = clamp(h, 0.0, 1.0);
        vec3 col = mix(uHaze, uHor, smoothstep(-0.18, 0.04, h));
        col = mix(col, uMid, smoothstep(0.03, 0.34, up));
        col = mix(col, uZenith, pow(smoothstep(0.24, 0.92, up), 0.78));
        float sunDot = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
        col = mix(col, uSunCol, pow(sunDot, 22.0) * 0.28);
        gl_FragColor = vec4(untone(col), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(260, 48, 32), mat);
  setNoInk(mesh);
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

export interface CloudItem {
  mesh: THREE.Mesh;
  base: THREE.Vector3;
  speed: number;
  seed: number;
  mat: THREE.ShaderMaterial;
  scale: [number, number];
}

export function buildSkyClouds(parent: THREE.Object3D): CloudItem[] {
  const specs: Array<{ pos: [number, number, number]; w: number; h: number; spd: number; seed: number }> = [
    { pos: [-26, 22, -62], w: 22, h: 10, spd: 0.012, seed: 101 },
    { pos: [24, 26, -74], w: 26, h: 11.5, spd: -0.010, seed: 202 },
    { pos: [-6, 30, -82], w: 30, h: 13, spd: 0.008, seed: 303 },
    { pos: [42, 18, -56], w: 19, h: 8.5, spd: -0.014, seed: 404 },
    { pos: [-44, 19, -58], w: 20, h: 9, spd: 0.011, seed: 505 },
    { pos: [14, 15, -44], w: 15, h: 7, spd: 0.016, seed: 606 },
    { pos: [-16, 48, -32], w: 17, h: 7.5, spd: 0.022, seed: 707 },
    { pos: [19, 54, -36], w: 19, h: 8.5, spd: -0.020, seed: 808 },
    { pos: [-34, 62, -52], w: 24, h: 10.5, spd: 0.016, seed: 909 },
    { pos: [35, 42, -48], w: 21, h: 9.5, spd: -0.018, seed: 1010 },
    { pos: [4, 70, -58], w: 26, h: 11, spd: 0.014, seed: 1111 },
    { pos: [-22, 34, -28], w: 14, h: 6.5, spd: 0.026, seed: 1212 },
    { pos: [22, 29, -24], w: 13, h: 6, spd: -0.024, seed: 1313 },
  ];
  const initPal = { lit: "#ffffff", mid: "#f0f7ff", shade: "#bfd9f2" };
  return specs.map((s) => {
    const tex = cloudHD(s.seed, initPal);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: tex },
        uOpacity: { value: 0.96 },
      },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uOpacity;
        varying vec2 vUv;
        ${UNTONE_GLSL}
        void main() {
          vec4 tx = texture2D(uMap, vUv);
          if (tx.a < 0.02) discard;
          gl_FragColor = vec4(untone(tx.rgb), tx.a * uOpacity);
        }
      `,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
    mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
    setNoInk(mesh);
    mesh.renderOrder = -2;
    parent.add(mesh);
    return {
      mesh,
      base: new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]),
      speed: s.spd,
      seed: s.seed,
      mat,
      scale: [s.w, s.h],
    };
  });
}

export interface BalloonRig {
  group: THREE.Group;
  envelope: THREE.Group;
  basket: THREE.Group;
  riderAnchor: THREE.Group;
  flame: THREE.Mesh;
  flameHalo: THREE.Mesh;
}

export function buildBalloon(id: string, c1: string, c2: string, bandCol: string): BalloonRig {
  const group = new THREE.Group();
  const envelope = new THREE.Group();
  envelope.position.set(0, 4.15, 0);
  group.add(envelope);

  const pts: THREE.Vector2[] = [];
  const segs = 24;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = -2.2 + t * 4.5;
    let r = 0.34;
    if (t < 0.14) {
      r = 0.36 + (t / 0.14) * 0.48;
    } else if (t < 0.62) {
      const k = (t - 0.14) / 0.48;
      r = 0.84 + Math.sin(k * Math.PI * 0.52) * 1.48;
    } else {
      const k = (t - 0.62) / 0.38;
      r = 2.32 * Math.cos(k * Math.PI * 0.49);
    }
    pts.push(new THREE.Vector2(Math.max(0.05, r), y));
  }
  const envGeo = new THREE.LatheGeometry(pts, 28);
  const envTex = stripesHD(`bal_${id}`, c1, c2, 14);
  const envMesh = new THREE.Mesh(envGeo, lam(envTex, 0.9, { side: THREE.DoubleSide }));
  envMesh.castShadow = true;
  envMesh.receiveShadow = true;
  envelope.add(envMesh);

  const eqBand = new THREE.Mesh(
    new THREE.TorusGeometry(2.31, 0.11, 10, 32),
    lam(bandCol, 0.95)
  );
  eqBand.rotation.x = Math.PI / 2;
  eqBand.position.y = 0.56;
  envelope.add(eqBand);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 0.25, 16), lam(bandCol, 0.9));
  crown.position.y = 2.26;
  envelope.add(crown);

  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.52, 0.55, 16, 1, true),
    lam(bandCol, 0.95, { side: THREE.DoubleSide })
  );
  skirt.position.y = -2.0;
  envelope.add(skirt);

  const basket = new THREE.Group();
  basket.position.set(0, 0, 0);
  group.add(basket);

  // Basket rim stays around y=0.72 so rider chest & head stay unobstructed
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.18), lam(planksHD(`bf_${id}`, 2, 2, true), 0.95));
  floor.position.y = 0.07;
  floor.castShadow = true;
  floor.receiveShadow = true;
  basket.add(floor);

  const wickerTex = planksHD(`bw_${id}`, 3, 2, true);
  const wallH = 0.66;
  const wallConfigs: Array<[number, number, number, number]> = [
    [0, 0.44, 0.55, 0],
    [0, 0.44, -0.55, 0],
    [-0.55, 0.44, 0, Math.PI / 2],
    [0.55, 0.44, 0, Math.PI / 2],
  ];
  for (const [wx, wy, wz, ry] of wallConfigs) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.14, wallH, 0.09), lam(wickerTex, 0.95));
    wall.position.set(wx, wy, wz);
    wall.rotation.y = ry;
    wall.castShadow = true;
    wall.receiveShadow = true;
    basket.add(wall);
  }
  const railMat = lam("#5b3b24", 0.9);
  for (const [rx, rz, rw, rd] of [
    [0, 0.55, 1.24, 0.14],
    [0, -0.55, 1.24, 0.14],
    [-0.55, 0, 0.14, 1.24],
    [0.55, 0, 0.14, 1.24],
  ]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), railMat);
    rail.position.set(rx, 0.78, rz);
    basket.add(rail);
  }

  // Burner struts (2 at rear/sides, kept clear of front face sightline)
  const postMat = lam("#4f4654", 0.9);
  const sandMat = lam("#cdb086", 0.9);
  const ropeMat = lam("#d4ba8b", 0.9);
  for (const [px, pz] of [
    [-0.52, -0.52],
    [0.52, -0.52],
    [-0.52, 0.52],
    [0.52, 0.52],
  ]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.85, 8), postMat);
    strut.position.set(px * 0.92, 1.28, pz * 0.92);
    strut.lookAt(px * 0.58, 2.15, pz * 0.58);
    strut.rotateX(Math.PI / 2);
    basket.add(strut);

    // Cable up to skirt
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.95, 6), ropeMat);
    cable.position.set(px * 0.72, 1.95, pz * 0.72);
    cable.rotation.z = px > 0 ? -0.06 : 0.06;
    cable.rotation.x = pz > 0 ? 0.06 : -0.06;
    basket.add(cable);
  }

  // Hanging sandbags on outside rim
  for (const [sx, sz] of [
    [-0.64, -0.2],
    [0.64, -0.2],
    [-0.64, 0.25],
    [0.64, 0.25],
  ]) {
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), sandMat);
    bag.scale.set(0.85, 1.25, 0.85);
    bag.position.set(sx, 0.56, sz);
    basket.add(bag);
  }

  // Burner rig & HDR emissive flame at y=1.82 (cleanly above rider head!)
  const burnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 18), postMat);
  burnerRing.rotation.x = Math.PI / 2;
  burnerRing.position.set(0, 1.82, 0);
  basket.add(burnerRing);

  const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.45, 0.45), toneMapped: false });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 12), flameMat);
  flame.position.set(0, 2.22, 0);
  setNoInk(flame);
  basket.add(flame);

  const flameHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({
      map: glowSpriteTex(),
      color: "#ffb454",
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  flameHalo.position.set(0, 2.22, 0);
  setNoInk(flameHalo);
  basket.add(flameHalo);

  const riderAnchor = new THREE.Group();
  riderAnchor.position.set(0, 0.14, 0);
  basket.add(riderAnchor);

  return { group, envelope, basket, riderAnchor, flame, flameHalo };
}

export interface ParachuteRig {
  group: THREE.Group;
  canopy: THREE.Group;
  attach: THREE.Group;
  pack: THREE.Mesh;
  airRibbons: THREE.Group;
  holeGroup?: THREE.Group;
}

export function buildParachute(opts: {
  id: string;
  c1: string;
  c2: string;
  hasHole: boolean;
  ribbonCol: string;
}): ParachuteRig {
  const group = new THREE.Group();
  const canopy = new THREE.Group();
  group.add(canopy);

  // Scalloped 12-gore canopy dome, center apex at y=1.35, lower skirt at y=0
  const thetaStart = opts.hasHole ? 0.34 : 0.0;
  const radius = 1.92;
  const lathePts: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const th = thetaStart + (1.0 - frac) * (Math.PI * 0.48 - thetaStart);
    const rr = Math.sin(th) * radius;
    const yy = Math.cos(th) * 1.48;
    lathePts.push(new THREE.Vector2(rr, yy));
  }
  // Flip order from skirt upward so stripes map neatly
  lathePts.reverse();
  const domeGeo = new THREE.LatheGeometry(lathePts, 36);
  const posAttr = domeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const ang = Math.atan2(z, x);
    const gore = 1 + Math.abs(Math.sin(ang * 6)) * 0.036;
    const skirtSag = Math.exp(-y * 4.5) * 0.08 * Math.abs(Math.sin(ang * 6));
    posAttr.setXYZ(i, x * gore, y - skirtSag, z * gore);
  }
  domeGeo.computeVertexNormals();

  const canopyTex = stripesHD(`chute_${opts.id}`, opts.c1, opts.c2, 12);
  const dome = new THREE.Mesh(domeGeo, lam(canopyTex, 1.45, { side: THREE.DoubleSide }));
  dome.castShadow = true;
  dome.receiveShadow = true;
  canopy.add(dome);

  let holeGroup: THREE.Group | undefined;
  if (opts.hasHole) {
    holeGroup = new THREE.Group();
    const holeR = Math.sin(thetaStart) * radius;
    const holeY = Math.cos(thetaStart) * 1.48;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(holeR * 1.01, 0.042, 8, 28),
      lam("#5a352c", 0.95)
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = holeY;
    holeGroup.add(rim);

    // Subtle frayed fabric tabs at hole edge
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.14), lam(k % 2 === 0 ? opts.c1 : opts.c2, 0.9));
      tab.position.set(Math.cos(a) * (holeR + 0.02), holeY + 0.02, Math.sin(a) * (holeR + 0.02));
      tab.rotation.y = -a;
      tab.rotation.x = 0.25;
      holeGroup.add(tab);
    }
    canopy.add(holeGroup);
  }

  // IMPORTANT LAYOUT FIX:
  // attach y = -3.82 (soles at -3.82, character top / hat at ~ -1.88)
  // wooden hand spreader bar at y = -1.78 (cleanly above character head & at raised grip!)
  // yoke ring at y = -1.52 (cleanly ABOVE bar and head, never overlapping face!)
  const yokeY = -1.52;
  const barY = -1.78;
  const attachY = -3.82;

  const yokeRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 8, 18), lam("#e2b444", 0.95));
  yokeRing.rotation.x = Math.PI / 2;
  yokeRing.position.set(0, yokeY, 0);
  canopy.add(yokeRing);

  const spreaderBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.78, 10), lam("#8c5832", 0.92));
  spreaderBar.rotation.z = Math.PI / 2;
  spreaderBar.position.set(0, barY, 0);
  canopy.add(spreaderBar);

  // Twin risers from yoke down to spreader ends + behind-body harness straps to pack
  const riserMat = lam("#463842", 0.92);
  for (const sx of [-0.34, 0.34]) {
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), riserMat);
    riser.position.set(sx * 0.52, (yokeY + barY) * 0.5, 0);
    riser.rotation.z = sx > 0 ? 0.65 : -0.65;
    canopy.add(riser);

    // Back-side shoulder straps going neatly behind torso (z = -0.14) down to pack
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.85, 6), riserMat);
    strap.position.set(sx * 0.72, barY - 0.42, -0.12);
    strap.rotation.z = sx > 0 ? -0.16 : 0.16;
    canopy.add(strap);
  }

  // 12 shroud lines from canopy skirt edge converging neatly at yokeY (y = -1.52)
  const cordMat = lam("#f5ebd8", 0.95);
  const yokePt = new THREE.Vector3(0, yokeY, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const topPt = new THREE.Vector3(Math.cos(a) * radius * 0.98, 0.0, Math.sin(a) * radius * 0.98);
    const len = topPt.distanceTo(yokePt);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, len, 6), cordMat);
    cord.position.copy(topPt).add(yokePt).multiplyScalar(0.5);
    cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), topPt.clone().sub(yokePt).normalize());
    canopy.add(cord);
  }

  const attach = new THREE.Group();
  attach.position.set(0, attachY, 0);
  group.add(attach);

  // Backpack tucked behind torso
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.24), lam("#c4965a", 0.92));
  pack.position.set(0, 1.05, -0.22);
  attach.add(pack);

  // Smooth silky curved airflow streamers (TubeGeometry NOINK, zero ribbon twist pinching!)
  const airRibbons = new THREE.Group();
  setNoInk(airRibbons);
  const ribMat = new THREE.MeshBasicMaterial({
    color: opts.ribbonCol,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.35;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const perpX = -sa;
    const perpZ = ca;
    const curve = opts.hasHole
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(ca * 0.56, 0.20, sa * 0.56),
          new THREE.Vector3(ca * 0.32 + perpX * 0.14, 0.78, sa * 0.32 + perpZ * 0.14),
          new THREE.Vector3(ca * 0.16, 1.38, sa * 0.16),
          new THREE.Vector3(ca * 0.22 - perpX * 0.12, 1.98, sa * 0.22 - perpZ * 0.12),
          new THREE.Vector3(ca * 0.38, 2.48, sa * 0.38),
        ])
      : new THREE.CatmullRomCurve3([
          new THREE.Vector3(ca * 1.12, 0.24, sa * 1.12),
          new THREE.Vector3(ca * 1.95 + perpX * 0.25, -0.02, sa * 1.95 + perpZ * 0.25),
          new THREE.Vector3(ca * 2.38, 0.45, sa * 2.38),
          new THREE.Vector3(ca * 2.18 - perpX * 0.22, 1.18, sa * 2.18 - perpZ * 0.22),
        ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.044, 7, false);
    const rMesh = new THREE.Mesh(tubeGeo, ribMat);
    setNoInk(rMesh);
    airRibbons.add(rMesh);
  }
  canopy.add(airRibbons);

  return { group, canopy, attach, pack, airRibbons, holeGroup };
}

export function buildCurvedRibbon(
  curve: THREE.CatmullRomCurve3,
  halfWidth: number,
  mat: THREE.Material,
  steps = 22
): THREE.Mesh {
  const frames = curve.computeFrenetFrames(steps, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = curve.getPointAt(t);
    const binorm = frames.binormals[i];
    const norm = frames.normals[i];
    const w = halfWidth * Math.sin(t * Math.PI) * 1.1 + halfWidth * 0.2;
    const pL = p.clone().addScaledVector(binorm, -w);
    const pR = p.clone().addScaledVector(binorm, w);
    positions.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    normals.push(norm.x, norm.y, norm.z, norm.x, norm.y, norm.z);
    uvs.push(0, t, 1, t);
    if (i < steps) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const mesh = new THREE.Mesh(geo, mat);
  setNoInk(mesh);
  return mesh;
}

function buildToonTree(seedIdx: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.9, 9), lam("#784e32", 0.9));
  trunk.position.y = 0.95;
  trunk.castShadow = true;
  g.add(trunk);

  const greens = ["#59a845", "#4c963b", "#6ab84e"];
  const leafMat = lam(greens[seedIdx % greens.length], 0.85);
  const puffs: Array<[number, number, number, number]> = [
    [0, 2.35, 0, 1.05],
    [-0.65, 2.05, 0.35, 0.78],
    [0.68, 2.08, -0.22, 0.82],
    [0.12, 2.95, 0.14, 0.72],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), leafMat);
    sphere.position.set(px, py, pz);
    sphere.castShadow = true;
    g.add(sphere);
  }
  g.scale.setScalar(scale);
  return g;
}

function buildTownHouse(
  id: string,
  w: number,
  h: number,
  d: number,
  wallCol: string,
  shutterCol: string,
  roofCol: string,
  slate = false,
  brick = false
): THREE.Group {
  const g = new THREE.Group();
  const facTex = facadeHD(id, wallCol, shutterCol, brick);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(facTex, 0.88));
  body.position.y = h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Pitched gable roof prism
  const rh = h * 0.46;
  const hw = w * 0.56;
  const hd = d * 0.56;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(0, rh);
  shape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: hd * 2, bevelEnabled: false });
  roofGeo.translate(0, 0, -hd);
  const roof = new THREE.Mesh(roofGeo, lam(roofHD(roofCol, slate), 0.88));
  roof.position.y = h - 0.04;
  roof.castShadow = true;
  g.add(roof);

  // Timber gable fascia + brick chimney
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.55, rh * 0.85, 0.55), lam("#a6583e", 0.9));
  chim.position.set(hw * 0.45, h + rh * 0.58, -hd * 0.35);
  chim.castShadow = true;
  g.add(chim);

  // Porch doorstep
  const step = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, 0.16, 0.6), lam("#b7ac9e", 0.92));
  step.position.set(0, 0.08, d * 0.5 + 0.25);
  g.add(step);

  return g;
}

export interface AerialZoneRefs {
  group: THREE.Group;
  farmland: THREE.Mesh;
  windLines: THREE.Mesh[];
  skyRock: THREE.Mesh;
}

export function buildAerialZone(): AerialZoneRefs {
  const group = new THREE.Group();

  // Detailed farmland ground far below sky action
  const fTex = farmlandHD();
  fTex.repeat.set(6, 6);
  const farmland = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    lam(fTex, 0.95)
  );
  farmland.rotation.x = -Math.PI / 2;
  farmland.position.set(0, -18, -20);
  farmland.receiveShadow = false;
  group.add(farmland);

  // Winding bright river band across farmland
  const riverMat = lam("#46a8e8", 0.95);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(340, 12), riverMat);
  river.rotation.x = -Math.PI / 2;
  river.rotation.z = 0.22;
  river.position.set(0, -17.92, -32);
  setNoInk(river);
  group.add(river);

  // Distant miniature cottages & trees along farmland roads so high downward angles feel rich
  const roofCols = ["#d45b44", "#5c7ca4", "#d98e46", "#649c6e"];
  for (let i = 0; i < 16; i++) {
    const rx = ((i * 37) % 110) - 55;
    const rz = -55 + ((i * 29) % 75);
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(2.6 + (i % 3) * 0.9, 2.2, 2.4),
      lam("#f4e8d4", 0.9)
    );
    box.position.set(rx, -16.9, rz);
    group.add(box);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 1.5, 4),
      lam(roofCols[i % roofCols.length], 0.9)
    );
    cap.rotation.y = Math.PI / 4;
    cap.position.set(rx, -15.2, rz);
    group.add(cap);
  }

  // Upward-rushing speed wind lines (NOINK)
  const wTex = windLineTex();
  const windMat = new THREE.MeshBasicMaterial({
    map: wTex,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const windLines: THREE.Mesh[] = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6 + (i % 4) * 1.1), windMat);
    setNoInk(m);
    m.renderOrder = 3;
    group.add(m);
    windLines.push(m);
  }

  // Sculpted granite boulder for sky falling gag
  const rockGeo = new THREE.DodecahedronGeometry(0.42, 1);
  const rp = rockGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rp.count; i++) {
    const vx = rp.getX(i);
    const vy = rp.getY(i);
    const vz = rp.getZ(i);
    const wobble = 1 + 0.12 * Math.sin(vx * 7 + vy * 5 + vz * 9);
    rp.setXYZ(i, vx * wobble * 1.15, vy * wobble * 0.9, vz * wobble);
  }
  rockGeo.computeVertexNormals();
  const skyRock = new THREE.Mesh(rockGeo, lam(stoneHD("sky_rock", ["#8c8480", "#766e6c", "#9c9490"], "#464042", 2, 2), 0.9));
  skyRock.visible = false;
  group.add(skyRock);

  return { group, farmland, windLines, skyRock };
}

export interface FairgroundRefs {
  group: THREE.Group;
  heroAnchor: THREE.Group;
  rivalAnchor: THREE.Group;
  crowdAnchors: THREE.Group[];
  crowdBasePos: THREE.Vector3[];
  heroBalloon: BalloonRig;
  rivalBalloon: BalloonRig;
  trophyGroup: THREE.Group;
  coinGroup: THREE.Group;
  confetti: THREE.Mesh[];
  heroChuteProp: THREE.Mesh;
  rivalChuteProp: THREE.Mesh;
  rivalMudChute: THREE.Group;
  mudSplash: THREE.Group;
  mudDrops: THREE.Mesh[];
  mudSign: THREE.Group;
  ferrisWheel: THREE.Group;
  ferrisGondolas: THREE.Group[];
  blueprintStand: THREE.Group;
  targetMesh: THREE.Mesh;
}

export function buildFairgroundZone(): FairgroundRefs {
  const group = new THREE.Group();

  // Grass meadow floor
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), lam(grassHD(16), 0.94));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.02;
  grass.receiveShadow = true;
  group.add(grass);

  // Cobblestone fairground square
  const cobble = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 32), lam(cobbleHD(6, 9), 0.94));
  cobble.position.set(0, 0.0, -5);
  cobble.receiveShadow = true;
  group.add(cobble);

  // Stone plaza curbs
  const curbMat = lam(stoneHD("fg_curb", ["#d5cbbd", "#c6bcb0", "#ded5c8"], "#786e66", 4, 1), 0.94);
  for (const [cx, cz, cw, cd] of [
    [-11.15, -5, 0.4, 32.6],
    [11.15, -5, 0.4, 32.6],
    [0, 11.15, 22.7, 0.4],
    [0, -21.15, 22.7, 0.4],
  ]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.16, cd), curbMat);
    curb.position.set(cx, 0.06, cz);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // Dirt landing apron & crisp bullseye target at (0, 0.065, 0)
  const dirtApron = new THREE.Mesh(new THREE.CircleGeometry(6.2, 36), lam(dirtPathHD(2, 2), 0.94));
  dirtApron.rotation.x = -Math.PI / 2;
  dirtApron.position.set(0, 0.052, 0);
  dirtApron.receiveShadow = true;
  group.add(dirtApron);

  const targetMesh = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 48),
    lam(targetHD(), 0.96, { transparent: true })
  );
  targetMesh.rotation.x = -Math.PI / 2;
  targetMesh.position.set(0, 0.068, 0);
  targetMesh.receiveShadow = true;
  group.add(targetMesh);

  // Prize Archway at z = -7.8, wide enough for crowd & uncropped sign!
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -7.8);
  group.add(archGroup);
  const poleTex = stripesHD("fg_pole", "#e0463c", "#fcf2e0", 8);
  for (const px of [-2.95, 2.95]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.62), curbMat);
    plinth.position.set(px, 0.26, 0);
    archGroup.add(plinth);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 5.2, 12), lam(poleTex, 0.9));
    pole.position.set(px, 2.85, 0);
    pole.castShadow = true;
    archGroup.add(pole);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lam("#f6cb46", 0.95));
    finial.position.set(px, 5.55, 0);
    archGroup.add(finial);
  }

  // Banner: 4.8m x 1.2m (exact 4:1 ratio for 1024x256 bannerSignHD) cleanly centered inside pillars
  const banMat = unlitSign(bannerSignHD("fg_prize_ban", "PARACHUTE RACE", "GRAND PRIZE", "#b5262c", "#fff8e8"));
  const banner = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.28, 0.16), banMat);
  banner.position.set(0, 4.7, 0);
  setNoInk(banner);
  archGroup.add(banner);
  const banFrame = new THREE.Mesh(new THREE.BoxGeometry(5.32, 1.44, 0.10), lam("#583824", 0.9));
  banFrame.position.set(0, 4.7, -0.05);
  archGroup.add(banFrame);

  // Prize podium + velvet table + ornate trophy + gold coins at (0, 0, -4.8)
  const podium = new THREE.Group();
  podium.position.set(0, 0, -4.8);
  group.add(podium);

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.28, 24), lam("#e8dfd0", 0.94));
  dais.position.y = 0.14;
  dais.receiveShadow = true;
  podium.add(dais);

  const daisRim = new THREE.Mesh(new THREE.CylinderGeometry(1.80, 1.80, 0.06, 24), lam("#f0c23e", 0.95));
  daisRim.position.y = 0.28;
  podium.add(daisRim);

  const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.15), lam("#784e30", 0.92));
  tblTop.position.y = 1.06;
  tblTop.castShadow = true;
  podium.add(tblTop);

  const velvetCloth = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.78, 1.02), lam("#cc363c", 0.9));
  velvetCloth.position.y = 0.66;
  velvetCloth.castShadow = true;
  podium.add(velvetCloth);

  const trophyGroup = new THREE.Group();
  trophyGroup.position.set(0, 1.12, 0);
  podium.add(trophyGroup);

  const goldMat = lam("#ffd146", 0.96);
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.22, 16), lam("#442820", 0.9));
  tBase.position.y = 0.11;
  trophyGroup.add(tBase);
  const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.36, 14), goldMat);
  tStem.position.y = 0.40;
  trophyGroup.add(tStem);
  const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.14, 0.44, 18), goldMat);
  tCup.position.y = 0.74;
  trophyGroup.add(tCup);
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 20), goldMat);
  tRim.rotation.x = Math.PI / 2;
  tRim.position.y = 0.96;
  trophyGroup.add(tRim);
  for (const s of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 14, Math.PI * 1.25), goldMat);
    handle.position.set(s * 0.29, 0.75, 0);
    handle.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.6;
    trophyGroup.add(handle);
  }

  // Coin bags & gold coin piles beside trophy
  const coinGroup = new THREE.Group();
  coinGroup.position.set(0, 1.12, 0.12);
  podium.add(coinGroup);
  for (const [bx, bz] of [
    [-0.58, 0.04],
    [0.58, 0.04],
  ]) {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), lam("#d4af78", 0.92));
    sack.scale.set(1, 1.25, 0.9);
    sack.position.set(bx, 0.20, bz);
    coinGroup.add(sack);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.12, 10), lam("#d4af78", 0.92));
    neck.position.set(bx, 0.42, bz);
    coinGroup.add(neck);
  }
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 12), goldMat);
    c.position.set(-0.34 + (i % 7) * 0.11, 0.02 + Math.floor(i / 7) * 0.028, 0.22 + (i % 3) * 0.06);
    coinGroup.add(c);
  }

  // Sparkling star confetti above trophy (NOINK)
  const sTex = starFxTex();
  const sMat = new THREE.MeshBasicMaterial({ map: sTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const confetti: THREE.Mesh[] = [];
  for (let i = 0; i < 20; i++) {
    const star = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), sMat);
    setNoInk(star);
    star.renderOrder = 4;
    group.add(star);
    confetti.push(star);
  }

  // Rival's Stitch-For-Stitch Drafting Booth on right plaza (x=8.4, z=-4.5)
  const blueprintStand = new THREE.Group();
  blueprintStand.position.set(8.4, 0.04, -4.5);
  blueprintStand.rotation.y = -0.45;
  group.add(blueprintStand);

  const boothRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.3, 1.05, 4),
    lam(stripesHD("fg_riv_booth", "#6a3a9c", "#f4c542", 8), 0.9)
  );
  boothRoof.rotation.y = Math.PI / 4;
  boothRoof.position.y = 3.1;
  boothRoof.castShadow = true;
  blueprintStand.add(boothRoof);
  for (const [px, pz] of [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.7, 8), lam("#5a3925", 0.9));
    post.position.set(px, 1.35, pz);
    blueprintStand.add(post);
  }

  const draftTbl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.92, 1.25), lam(planksHD("fg_dtbl", 2, 1, true), 0.92));
  draftTbl.position.set(0, 0.46, 0.25);
  draftTbl.castShadow = true;
  blueprintStand.add(draftTbl);

  // Blueprint easel leaning cleanly toward front-left camera (face attached directly as child!)
  const easelBoard = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.52, 0.08), lam("#4c3222", 0.9));
  easelBoard.position.set(0.35, 1.56, -0.35);
  easelBoard.rotation.x = -0.20;
  blueprintStand.add(easelBoard);

  const bpFace = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.38), unlitSign(blueprintHD()));
  bpFace.position.set(0, 0, 0.046);
  setNoInk(bpFace);
  easelBoard.add(bpFace);

  // Purple-gold canopy swatch & spool on Rival's table
  const rivalChuteProp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.62, 0.10, 18),
    lam(stripesHD("fg_rswatch", "#6a3a9c", "#f4c542", 12), 0.9)
  );
  rivalChuteProp.position.set(-0.55, 0.97, 0.35);
  blueprintStand.add(rivalChuteProp);

  const heroChuteProp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.50, 0.14, 16),
    lam(stripesHD("fg_hswatch", "#e85648", "#faf3e3", 12), 0.9)
  );
  heroChuteProp.position.set(-6.5, 0.1, -3.2);
  heroChuteProp.visible = false;
  group.add(heroChuteProp);

  // Sunken Plank-Rimmed Mud Pit at (4.6, 0.04, 0.4)
  const mudGroup = new THREE.Group();
  mudGroup.position.set(4.6, 0.04, 0.4);
  group.add(mudGroup);

  const pitPlankMat = lam(planksHD("fg_pit", 2, 1, false), 0.9);
  for (const [px, pz, pw, pd] of [
    [0, -1.45, 3.6, 0.28],
    [0, 1.45, 3.6, 0.28],
    [-1.66, 0, 0.28, 3.1],
    [1.66, 0, 0.28, 3.1],
  ]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.22, pd), pitPlankMat);
    rim.position.set(px, 0.11, pz);
    rim.castShadow = true;
    mudGroup.add(rim);
  }
  const mudPool = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 2.75), lam(mudHD(), 0.92));
  mudPool.rotation.x = -Math.PI / 2;
  mudPool.position.y = 0.05;
  mudPool.receiveShadow = true;
  mudGroup.add(mudPool);

  const mudMat = lam("#a66e3d", 1.15);
  const mudSplash = new THREE.Group();
  mudGroup.add(mudSplash);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rad = 0.68 + (i % 3) * 0.20;
    const wave = new THREE.Mesh(new THREE.SphereGeometry(0.085 + (i % 2) * 0.025, 10, 8), mudMat);
    wave.scale.set(1.15, 1.75, 0.85);
    wave.position.set(Math.cos(a) * rad, 0.11 + (i % 2) * 0.06, Math.sin(a) * rad * 0.85);
    wave.rotation.z = -Math.cos(a) * 0.65;
    wave.rotation.x = Math.sin(a) * 0.65;
    mudSplash.add(wave);
  }
  const mudDrops: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), mudMat);
    drop.scale.set(0.85, 1.35, 0.85);
    mudGroup.add(drop);
    mudDrops.push(drop);
  }

  // Mud Sign cleanly planted to the right-back of the mud pit: post stops below board so "MUD PIT" is 100% readable!
  const mudSign = new THREE.Group();
  mudSign.position.set(5.95, 0.04, -0.85);
  mudSign.rotation.y = -0.20;
  group.add(mudSign);
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.70, 8), lam("#5b3a24", 0.9));
  signPost.position.y = 0.85;
  mudSign.add(signPost);
  const mudBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.48, 0.10),
    unlitSign(bannerSignHD("fg_mud_ban", "MUD PIT", "", "#5e361e", "#ffe69e"))
  );
  mudBoard.position.set(0, 1.92, 0.06);
  setNoInk(mudBoard);
  mudSign.add(mudBoard);

  // Collapsed Rival parachute cleanly BEHIND/RIGHT of the mud pit so Rival's face/body is 100% clear!
  const rivalMudChute = new THREE.Group();
  rivalMudChute.position.set(6.25, 0.08, -1.65);
  group.add(rivalMudChute);
  const collapsedCanopy = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    lam(stripesHD("fg_rmudc", "#6a3a9c", "#f4c542", 12), 0.9, { side: THREE.DoubleSide })
  );
  collapsedCanopy.scale.set(1.25, 0.36, 0.95);
  collapsedCanopy.rotation.z = -0.25;
  collapsedCanopy.position.y = 0.04;
  rivalMudChute.add(collapsedCanopy);

  // Town Houses & Carnival Stalls around plaza perimeter
  const houseSpecs: Array<[string, number, number, number, number, number, number, number, string, string, string, boolean, boolean]> = [
    ["h1", -13.5, -6.5, 0.25, 5.2, 4.4, 4.2, 0, "#f5e6cf", "#3a8c76", "#d95644", false, false],
    ["h2", -12.8, -14.5, 0.42, 4.8, 5.0, 4.0, 0, "#f2c8b0", "#4568a8", "#587196", true, true],
    ["h3", -6.2, -19.2, 0.05, 5.5, 4.8, 4.4, 0, "#e6ecf7", "#c44d42", "#d95644", false, false],
    ["h4", 6.2, -19.2, -0.05, 5.5, 5.1, 4.4, 0, "#faecc8", "#3a8c76", "#66789c", true, false],
    ["h5", 13.8, -13.5, -0.45, 5.0, 4.6, 4.2, 0, "#eed5d2", "#5c4a9c", "#cf5542", false, true],
    ["h6", 14.2, -3.5, -0.35, 4.8, 4.4, 4.0, 0, "#e4f2e2", "#d46a38", "#d95644", false, false],
  ];
  for (const [id, x, z, ry, w, h, d, _u, wall, shut, roof, slate, brick] of houseSpecs) {
    const house = buildTownHouse(id, w, h, d, wall, shut, roof, slate, brick);
    house.position.set(x, 0, z);
    house.rotation.y = ry;
    group.add(house);
  }

  // Animated Ferris Wheel behind fairground at (-9.5, 9.6, -26)
  const ferrisBase = new THREE.Group();
  ferrisBase.position.set(-9.5, 0, -26);
  group.add(ferrisBase);
  const legMat = lam("#4a4f66", 0.9);
  for (const [lx, lz, rotX] of [
    [-2.4, 0.8, 0.22],
    [2.4, 0.8, 0.22],
    [-2.4, -0.8, -0.22],
    [2.4, -0.8, -0.22],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 10.6, 8), legMat);
    leg.position.set(lx * 0.5, 4.9, lz * 2.2);
    leg.rotation.x = rotX;
    leg.rotation.z = lx > 0 ? 0.22 : -0.22;
    ferrisBase.add(leg);
  }
  const ferrisWheel = new THREE.Group();
  ferrisWheel.position.set(0, 9.6, 0);
  ferrisBase.add(ferrisWheel);

  const rimMat = lam("#e85648", 0.92);
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.16, 10, 36), rimMat);
  ferrisWheel.add(wheelRim);
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.11, 8, 28), lam("#f6cb46", 0.95));
  ferrisWheel.add(innerRim);

  const ferrisGondolas: THREE.Group[] = [];
  const gondCols = ["#3c8ee8", "#f4c542", "#e85648", "#4ab864", "#8a52c8", "#f08a34"];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 14.4, 6), legMat);
    spoke.rotation.z = a;
    if (i < 6) ferrisWheel.add(spoke);

    const gond = new THREE.Group();
    gond.position.set(Math.cos(a) * 7.2, Math.sin(a) * 7.2, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.85), lam(gondCols[i % gondCols.length], 0.9));
    cab.position.y = -0.65;
    gond.add(cab);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 6), legMat);
    rod.position.y = -0.32;
    gond.add(rod);
    ferrisWheel.add(gond);
    ferrisGondolas.push(gond);
  }

  // Festive Pennant Bunting across plaza left-to-arch-to-right
  const buntingColors = ["#e85648", "#f6cb46", "#3c8ee8", "#4ab864", "#fff4dc"];
  for (const [x0, z0, x1, z1] of [
    [-10.2, -5.5, -3.0, -7.8],
    [3.0, -7.8, 10.2, -5.5],
  ]) {
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const sag = Math.sin(t * Math.PI) * 0.65;
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.36, 3),
        lam(buntingColors[i % buntingColors.length], 0.95)
      );
      flag.rotation.x = Math.PI;
      flag.position.set(x0 + (x1 - x0) * t, 4.9 - sag, z0 + (z1 - z0) * t);
      group.add(flag);
    }
  }

  // Framing toon trees & crates on safe outer margins
  for (const [tx, tz, sc] of [
    [-8.6, 1.4, 1.05],
    [9.4, 2.2, 0.95],
    [-9.5, -10.5, 1.15],
    [10.8, -11.5, 1.1],
    [-1.2, -16.8, 1.25],
    [1.8, -17.2, 1.2],
  ]) {
    const tr = buildToonTree(Math.abs(Math.round(tx + tz)), sc);
    tr.position.set(tx, 0, tz);
    group.add(tr);
  }

  // Hero & Rival Balloon rigs standing on timber launch pads
  const heroBalloon = buildBalloon("fg_h", "#e85648", "#fcf3e4", "#f6cb46");
  heroBalloon.group.position.set(-3.1, 0.04, -3.4);
  group.add(heroBalloon.group);

  const rivalBalloon = buildBalloon("fg_r", "#6a3a9c", "#f4c542", "#e85648");
  rivalBalloon.group.position.set(3.2, 0.04, -3.4);
  group.add(rivalBalloon.group);

  // Foreground character anchors (sole y = 0.04 on plaza)
  const heroAnchor = new THREE.Group();
  heroAnchor.position.set(-1.35, 0.04, -1.6);
  group.add(heroAnchor);

  const rivalAnchor = new THREE.Group();
  rivalAnchor.position.set(1.45, 0.04, -2.5);
  group.add(rivalAnchor);

  // Cheering spectator crowd placed around plaza perimeter with zero z-clipping
  const crowdCoords: Array<[number, number, number]> = [
    [-4.8, 0.04, -5.8],
    [-3.7, 0.04, -6.2],
    [-5.4, 0.04, -4.1],
    [-4.9, 0.04, -2.0],
    [-3.9, 0.04, -0.4],
    [3.8, 0.04, -6.1],
    [5.0, 0.04, -5.5],
    [5.6, 0.04, -3.6],
    [4.4, 0.04, -2.2],
    [-2.7, 0.04, -6.6],
    [2.6, 0.04, -6.7],
    [-5.8, 0.04, -0.8],
  ];
  const crowdAnchors: THREE.Group[] = [];
  const crowdBasePos: THREE.Vector3[] = [];
  for (const [cx, cy, cz] of crowdCoords) {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    group.add(cg);
    crowdAnchors.push(cg);
    crowdBasePos.push(new THREE.Vector3(cx, cy, cz));
  }

  return {
    group,
    heroAnchor,
    rivalAnchor,
    crowdAnchors,
    crowdBasePos,
    heroBalloon,
    rivalBalloon,
    trophyGroup,
    coinGroup,
    confetti,
    heroChuteProp,
    rivalChuteProp,
    rivalMudChute,
    mudSplash,
    mudDrops,
    mudSign,
    ferrisWheel,
    ferrisGondolas,
    blueprintStand,
    targetMesh,
  };
}

export interface WorkshopRefs {
  group: THREE.Group;
  heroAnchor: THREE.Group;
  rivalAnchor: THREE.Group;
  shearsGroup: THREE.Group;
  bladeA: THREE.Group;
  bladeB: THREE.Group;
  cutoutDisc: THREE.Mesh;
  rock: THREE.Mesh;
  packGroup: THREE.Group;
  packFlap: THREE.Mesh;
  dustPuffs: THREE.Mesh[];
  zzzCards: THREE.Mesh[];
  lampHalo: THREE.Mesh;
}

export function buildWorkshopZone(): WorkshopRefs {
  const group = new THREE.Group();

  // Floor (dark oak planks)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 11.5),
    lam(planksHD("ws_floor", 5, 5, false), 0.92)
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Timber walls & rafters
  const wallMat = lam("#4a3b38", 0.92);
  const beamMat = lam(beamHD("ws_beam", 3, 1), 0.9);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.5, 5.2, 0.25), wallMat);
  backWall.position.set(0, 2.6, -3.85);
  backWall.receiveShadow = true;
  group.add(backWall);

  for (const wx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.2, 11.5), wallMat);
    sw.position.set(wx, 2.6, 0);
    sw.receiveShadow = true;
    group.add(sw);
  }
  for (const bx of [-3.2, 0, 3.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.2, 0.30), beamMat);
    col.position.set(bx, 2.6, -3.72);
    group.add(col);
  }
  const dadoRail = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 0.28), beamMat);
  dadoRail.position.set(0, 1.05, -3.72);
  group.add(dadoRail);

  // Moonlit mullioned window at back-left (-1.75, 2.35, -3.72)
  const winGroup = new THREE.Group();
  winGroup.position.set(-1.75, 2.35, -3.70);
  group.add(winGroup);

  const nightSky = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.95), unlitSign(ctexNightSky()));
  setNoInk(nightSky);
  winGroup.add(nightSky);

  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.55, 1.85), toneMapped: false })
  );
  moon.position.set(0.45, 0.42, 0.02);
  setNoInk(moon);
  winGroup.add(moon);

  const frameMat = lam("#5b4134", 0.9);
  for (const [fx, fy, fw, fd] of [
    [0, 0.98, 2.25, 0.14],
    [0, -0.98, 2.25, 0.14],
    [-1.06, 0, 0.14, 2.1],
    [1.06, 0, 0.14, 2.1],
    [0, 0, 0.08, 1.96],
    [0, 0, 2.04, 0.08],
  ]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(fw, fd, 0.12), frameMat);
    bar.position.set(fx, fy, 0.05);
    winGroup.add(bar);
  }
  // Curtains flanking window
  const curtMat = lam("#724258", 0.9);
  for (const sx of [-1.02, 1.02]) {
    const curt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.15, 10), curtMat);
    curt.scale.set(1.1, 1, 0.55);
    curt.position.set(sx, 0, 0.12);
    winGroup.add(curt);
  }
  // Soft cool moonlit patch on floor under window
  const moonPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.2),
    new THREE.MeshBasicMaterial({ color: "#7ba8ec", transparent: true, opacity: 0.16, depthWrite: false })
  );
  moonPatch.rotation.x = -Math.PI / 2;
  moonPatch.position.set(-1.75, 0.015, -2.0);
  setNoInk(moonPatch);
  group.add(moonPatch);

  // Cozy Armchair for Hero sleeping at (-1.58, 0, -0.95)
  const chair = new THREE.Group();
  chair.position.set(-1.58, 0, -0.95);
  chair.rotation.y = 0.42;
  group.add(chair);
  const plushMat = lam("#b44a42", 0.9);
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 1.05), plushMat);
  cSeat.position.y = 0.34;
  cSeat.castShadow = true;
  chair.add(cSeat);
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.08, 0.28), plushMat);
  cBack.position.set(0, 0.85, -0.42);
  cBack.rotation.x = -0.14;
  cBack.castShadow = true;
  chair.add(cBack);
  for (const ax of [-0.56, 0.56]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 1.02), plushMat);
    arm.position.set(ax, 0.58, 0);
    chair.add(arm);
  }

  // Hero anchor sitting snugly in armchair
  const heroAnchor = new THREE.Group();
  heroAnchor.position.set(-1.46, 0.18, -0.78);
  heroAnchor.rotation.y = 0.42;
  group.add(heroAnchor);

  const rivalAnchor = new THREE.Group();
  rivalAnchor.position.set(0.25, 0, -1.42);
  group.add(rivalAnchor);

  // Wall shelf + fabric rolls + thread spools on back-right wall
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.10, 0.46), beamMat);
  shelf.position.set(1.65, 2.2, -3.56);
  group.add(shelf);
  const boltCols = ["#e85648", "#f7ecd8", "#6a3a9c", "#3aa892", "#f4c542"];
  for (let i = 0; i < 5; i++) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), lam(boltCols[i], 0.9));
    bolt.position.set(0.65 + i * 0.44, 2.46, -3.56);
    group.add(bolt);
  }

  // Solid Oak Workbench at (0.85, 0, -0.65), top y = 0.92
  const benchGroup = new THREE.Group();
  benchGroup.position.set(0.85, 0, -0.65);
  group.add(benchGroup);

  const bTop = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.12, 1.72), lam(planksHD("ws_bench", 3, 2, true), 0.92));
  bTop.position.y = 0.88;
  bTop.castShadow = true;
  bTop.receiveShadow = true;
  benchGroup.add(bTop);

  for (const [lx, lz] of [
    [-1.55, -0.68],
    [1.55, -0.68],
    [-1.55, 0.68],
    [1.55, 0.68],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.86, 0.16), beamMat);
    leg.position.set(lx, 0.43, lz);
    benchGroup.add(leg);
  }

  // Flat laid radial chute with detachable center cutout!
  const flatTex = flatRadialChuteHD();
  const outerRingGeo = new THREE.RingGeometry(0.32, 0.96, 48, 2);
  // Remap planar UVs over [-0.96..0.96] so center aligns cleanly with texture center
  const oPos = outerRingGeo.attributes.position as THREE.BufferAttribute;
  const oUv = outerRingGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < oPos.count; i++) {
    const x = oPos.getX(i);
    const y = oPos.getY(i);
    oUv.setXY(i, x / 1.92 + 0.5, y / 1.92 + 0.5);
  }
  const outerChute = new THREE.Mesh(outerRingGeo, lam(flatTex, 0.92, { side: THREE.DoubleSide }));
  outerChute.rotation.x = -Math.PI / 2;
  outerChute.position.set(-0.32, 0.946, 0.04);
  outerChute.receiveShadow = true;
  benchGroup.add(outerChute);

  // Dark recess pad visible cleanly inside the snipped center
  const innerDarkPad = new THREE.Mesh(new THREE.CircleGeometry(0.322, 32), lam("#3c261c", 0.95));
  innerDarkPad.rotation.x = -Math.PI / 2;
  innerDarkPad.position.set(-0.32, 0.941, 0.04);
  benchGroup.add(innerDarkPad);

  // Snippable center cutout disc matching UVs cleanly
  const cutGeo = new THREE.CircleGeometry(0.325, 36);
  const cPos = cutGeo.attributes.position as THREE.BufferAttribute;
  const cUv = cutGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    cUv.setXY(i, x / 1.92 + 0.5, y / 1.92 + 0.5);
  }
  const cutoutDisc = new THREE.Mesh(cutGeo, lam(flatTex, 0.92, { side: THREE.DoubleSide }));
  cutoutDisc.rotation.x = -Math.PI / 2;
  cutoutDisc.position.set(-0.32, 0.947, 0.04);
  benchGroup.add(cutoutDisc);

  // Detailed Chute Backpack with straps & brass buckle on right side of workbench (local x=1.08, y=0.94)
  const packGroup = new THREE.Group();
  packGroup.position.set(1.08, 0.94, 0.06);
  benchGroup.add(packGroup);
  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.58), lam("#c49454", 0.92));
  packBody.position.y = 0.22;
  packBody.castShadow = true;
  packGroup.add(packBody);
  const packBeltMat = lam("#6e4326", 0.92);
  for (const sx of [-0.18, 0.18]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.61), packBeltMat);
    strap.position.set(sx, 0.225, 0);
    packGroup.add(strap);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.04), lam("#f2c444", 0.96));
    buckle.position.set(sx, 0.26, 0.305);
    packGroup.add(buckle);
  }
  const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.58), lam("#ab7c3f", 0.92));
  packFlap.position.set(0, 0.46, -0.26);
  packFlap.rotation.x = -1.2;
  packGroup.add(packFlap);

  // Sculpted Granite Boulder
  const rGeo = new THREE.DodecahedronGeometry(0.28, 1);
  const rp = rGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rp.count; i++) {
    const vx = rp.getX(i);
    const vy = rp.getY(i);
    const vz = rp.getZ(i);
    const k = 1 + 0.1 * Math.sin(vx * 8 + vy * 5);
    rp.setXYZ(i, vx * k * 1.15, vy * k * 0.92, vz * k);
  }
  rGeo.computeVertexNormals();
  const rock = new THREE.Mesh(
    rGeo,
    lam(stoneHD("ws_rock", ["#8c8482", "#746e6c", "#9e9692"], "#454042", 2, 2), 0.92)
  );
  rock.castShadow = true;
  group.add(rock);

  // Beveled Steel Tailor Shears
  const shearsGroup = new THREE.Group();
  group.add(shearsGroup);
  const steelMat = lam("#dce4ec", 0.96);
  const handleMat = lam("#c63834", 0.9);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.025);
  bladeShape.lineTo(0.46, -0.008);
  bladeShape.lineTo(0.48, 0.015);
  bladeShape.lineTo(0, 0.032);
  bladeShape.closePath();
  const bGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004 });

  const bladeA = new THREE.Group();
  const bMeshA = new THREE.Mesh(bGeo, steelMat);
  bladeA.add(bMeshA);
  const loopA = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16), handleMat);
  loopA.position.set(-0.14, 0.06, 0.007);
  bladeA.add(loopA);
  shearsGroup.add(bladeA);

  const bladeB = new THREE.Group();
  const bMeshB = new THREE.Mesh(bGeo, steelMat);
  bMeshB.scale.y = -1;
  bMeshB.position.z = -0.015;
  bladeB.add(bMeshB);
  const loopB = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16), handleMat);
  loopB.position.set(-0.14, -0.06, -0.007);
  bladeB.add(loopB);
  shearsGroup.add(bladeB);

  const pivotScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.045, 10), lam("#f4c542", 0.96));
  pivotScrew.rotation.x = Math.PI / 2;
  shearsGroup.add(pivotScrew);

  // Dust puffs for rock thud
  const dustMat = lam("#dfd3c0", 0.95);
  const dustPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const dp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), dustMat);
    dp.visible = false;
    group.add(dp);
    dustPuffs.push(dp);
  }

  // Zzz sleep cards (lazy imported mesh array)
  const zzzCards: THREE.Mesh[] = [];

  // Hanging Brass Practical Lamp centered above workbench at (0.85, 2.75, -0.35)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.85, 2.75, -0.35);
  group.add(lampGroup);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 6), lam("#382b24", 0.9));
  cord.position.y = 1.02;
  lampGroup.add(cord);
  const shadeCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 0.34, 18, 1, true),
    lam("#d99c38", 0.95, { side: THREE.DoubleSide })
  );
  shadeCone.position.y = 0.05;
  lampGroup.add(shadeCone);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.75, 0.85), toneMapped: false })
  );
  bulb.position.y = -0.08;
  setNoInk(bulb);
  lampGroup.add(bulb);

  const lampHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({
      map: glowSpriteTex(),
      color: "#ffd68a",
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  lampHalo.position.set(0, -0.15, 0);
  setNoInk(lampHalo);
  lampGroup.add(lampHalo);

  return {
    group,
    heroAnchor,
    rivalAnchor,
    shearsGroup,
    bladeA,
    bladeB,
    cutoutDisc,
    rock,
    packGroup,
    packFlap,
    dustPuffs,
    zzzCards,
    lampHalo,
  };
}

function ctexNightSky(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#192246");
  gr.addColorStop(1, "#2b3d6d");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#e8f2ff";
  const stars = [
    [40, 42, 3],
    [112, 28, 2.5],
    [198, 56, 3.2],
    [72, 105, 2],
    [160, 128, 2.5],
    [35, 168, 2.2],
    [220, 180, 2.8],
  ];
  for (const [x, y, r] of stars) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface DockRefs {
  group: THREE.Group;
  heroAnchor: THREE.Group;
  bowlGroup: THREE.Group;
  pushRod: THREE.Mesh;
  bubbles: THREE.Mesh[];
  airRibbons: THREE.Group;
  ventCap: THREE.Mesh;
  waterTop: THREE.Mesh;
  waterMat: THREE.ShaderMaterial;
}

export function buildDockWaterZone(): DockRefs {
  const group = new THREE.Group();

  // Animated bright turquoise lake behind quay (waterShader + untone!)
  const wNear = waterNearHD();
  const wFar = waterFarHD();
  const waterMat = new THREE.ShaderMaterial({
    uniforms: {
      tNear: { value: wNear },
      tFar: { value: wFar },
      uTime: { value: 0 },
      uBase: { value: new THREE.Color("#2a94d6") },
      uCrest: { value: new THREE.Color("#c8eeff") },
      uShade: { value: new THREE.Color("#1f74ae") },
      uGlint: { value: new THREE.Color("#ffffff") },
      uFog: { value: new THREE.Color("#cfe9f9") },
      uFogD: { value: 0.008 },
    },
    toneMapped: false,
    vertexShader: `
      varying vec3 vWPos;
      varying vec3 vViewPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vViewPos = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D tNear;
      uniform sampler2D tFar;
      uniform float uTime;
      uniform vec3 uBase;
      uniform vec3 uCrest;
      uniform vec3 uShade;
      uniform vec3 uGlint;
      uniform vec3 uFog;
      uniform float uFogD;
      varying vec3 vWPos;
      varying vec3 vViewPos;
      ${UNTONE_GLSL}
      void main() {
        vec2 uvN = vWPos.xz / 8.0 + vec2(uTime * 0.04, uTime * 0.02);
        vec2 uvF = vWPos.xz / 40.0 + vec2(-uTime * 0.015, uTime * 0.01);
        vec3 mN = texture2D(tNear, uvN).rgb;
        vec3 mF = texture2D(tFar, uvF).rgb;
        float d = length(vViewPos);
        vec3 m = mix(mN, mF, smoothstep(8.0, 26.0, d));
        vec3 col = mix(uBase, uShade, m.g * 0.72);
        col = mix(col, uCrest, m.r * 0.78);
        col = mix(col, uGlint, m.b * 0.65);
        float fogAmt = 1.0 - exp(-uFogD * uFogD * d * d);
        col = mix(col, uFog, clamp(fogAmt, 0.0, 1.0));
        gl_FragColor = vec4(untone(col), 1.0);
      }
    `,
  });
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(240, 160), waterMat);
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, -0.55, -82);
  setNoInk(lake);
  group.add(lake);

  // Sunlit cobblestone & granite quay platform in foreground (z: -2.2..6.5)
  const quay = new THREE.Mesh(new THREE.BoxGeometry(26, 0.85, 10.5), lam(cobbleHD(7, 3), 0.94));
  quay.position.set(0, -0.42, 2.8);
  quay.receiveShadow = true;
  group.add(quay);

  const quayCoping = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.24, 0.75),
    lam(stoneHD("dk_cop", ["#ddd2c4", "#cfc4b6", "#e6dcd0"], "#7d746d", 8, 1), 0.94)
  );
  quayCoping.position.set(0, 0.08, -2.15);
  quayCoping.receiveShadow = true;
  group.add(quayCoping);

  // Wooden dock pilings & coiled ropes on left & right edge
  const postMat = lam(planksHD("dk_piling", 1, 2, false), 0.92);
  for (const [px, pz] of [
    [-4.2, -2.3],
    [-2.4, -2.3],
    [2.4, -2.3],
    [4.2, -2.3],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.35, 10), postMat);
    post.position.set(px, 0.42, pz);
    post.castShadow = true;
    group.add(post);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 7, 14), lam("#d8bd8d", 0.92));
    coil.rotation.x = Math.PI / 2;
    coil.position.set(px, 0.62, pz);
    group.add(coil);
  }

  // Distant painted lakeside cottages & harbor hills across lake (z = -68)
  const farHill = new THREE.Mesh(new THREE.CylinderGeometry(35, 48, 8, 24), lam("#66a456", 0.9));
  farHill.scale.set(2.4, 1, 0.35);
  farHill.position.set(0, 1.8, -88);
  group.add(farHill);
  for (const [hx, hw, hh, rc] of [
    [-18, 4.5, 3.6, "#d95644"],
    [-9, 3.8, 3.2, "#587196"],
    [11, 4.2, 3.8, "#d98e46"],
    [21, 5.0, 4.0, "#649c6e"],
  ] as Array<[number, number, number, string]>) {
    const hb = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, 3.8), lam("#f2e4ce", 0.9));
    hb.position.set(hx, hh * 0.5, -56);
    group.add(hb);
    const hr = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.75, 2.2, 4), lam(rc, 0.9));
    hr.rotation.y = Math.PI / 4;
    hr.position.set(hx, hh + 1.0, -56);
    group.add(hr);
  }

  // Heavy oak demo table for glass water tank (x=0, z=0.45, top y=0.48)
  const demoTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.48, 1.25),
    lam(planksHD("dk_tbl", 2, 1, true), 0.92)
  );
  demoTable.position.set(0, 0.24, 0.45);
  demoTable.castShadow = true;
  demoTable.receiveShadow = true;
  group.add(demoTable);

  // Wooden step crate behind tank so Hero's eyes & "push" hands stay 100% ABOVE tank rim (y=1.38)!
  const stepCrate = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.68, 0.85),
    lam(planksHD("dk_step", 2, 1, true), 0.92)
  );
  stepCrate.position.set(0, 0.34, -0.82);
  stepCrate.castShadow = true;
  stepCrate.receiveShadow = true;
  group.add(stepCrate);

  // Hero stands atop 0.68 m crate (hands y ~ 1.83 m, eyes y ~ 2.38 m -> cleanly above 1.38 m tank rim!)
  const heroAnchor = new THREE.Group();
  heroAnchor.position.set(0, 0.68, -0.82);
  group.add(heroAnchor);

  // Glass water tank (width 1.16, height 0.88, depth 0.86, base y=0.50 -> top y=1.38)
  const tankGroup = new THREE.Group();
  tankGroup.position.set(0, 0.50, 0.45);
  group.add(tankGroup);

  const brassMat = lam("#4c4654", 0.92);
  const tankTray = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 0.96), brassMat);
  tankTray.position.y = 0.04;
  tankGroup.add(tankTray);
  for (const [cx, cz] of [
    [-0.58, -0.43],
    [0.58, -0.43],
    [-0.58, 0.43],
    [0.58, 0.43],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.88, 8), brassMat);
    col.position.set(cx, 0.48, cz);
    tankGroup.add(col);
  }
  for (const [rx, rz, rw, rd] of [
    [0, 0.43, 1.24, 0.08],
    [0, -0.43, 1.24, 0.08],
    [-0.58, 0, 0.08, 0.94],
    [0.58, 0, 0.08, 0.94],
  ]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.05, rd), brassMat);
    r.position.set(rx, 0.90, rz);
    tankGroup.add(r);
  }

  // Translucent blue water volume inside tank + animated top meniscus
  const tankWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.10, 0.74, 0.80),
    new THREE.MeshBasicMaterial({
      color: "#5ec8f4",
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
    })
  );
  tankWater.position.y = 0.45;
  setNoInk(tankWater);
  tankWater.renderOrder = 2;
  tankGroup.add(tankWater);

  const waterTop = new THREE.Mesh(
    new THREE.PlaneGeometry(1.10, 0.80),
    new THREE.MeshBasicMaterial({
      color: "#a4e6ff",
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  waterTop.rotation.x = -Math.PI / 2;
  waterTop.position.y = 0.82;
  setNoInk(waterTop);
  waterTop.renderOrder = 4;
  tankGroup.add(waterTop);

  // Glass highlights front & back (NOINK, depthWrite false)
  const gMat = new THREE.MeshBasicMaterial({
    map: glassHighlightHD(),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const [gx, gz, gw, ry] of [
    [0, 0.44, 1.14, 0],
    [0, -0.44, 1.14, 0],
    [-0.58, 0, 0.84, Math.PI / 2],
    [0.58, 0, 0.84, Math.PI / 2],
  ]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(gw, 0.82), gMat);
    pane.position.set(gx, 0.49, gz);
    pane.rotation.y = ry;
    setNoInk(pane);
    pane.renderOrder = 6;
    tankGroup.add(pane);
  }

  // Striped Coral Bowl submerged inside water tank
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(0, 0.46, 0);
  tankGroup.add(bowlGroup);

  const bowlTex = stripesHD("dk_bowl", "#e85648", "#fff5e2", 12);
  const bowlShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 24, 14, 0, Math.PI * 2, 0.18, Math.PI * 0.44),
    lam(bowlTex, 0.92, { side: THREE.DoubleSide })
  );
  bowlGroup.add(bowlShell);

  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.022, 8, 28), lam("#f6cb46", 0.95));
  bowlRim.rotation.x = Math.PI / 2;
  bowlRim.position.y = -0.02;
  bowlGroup.add(bowlRim);

  // Top center vent plug (removes cleanly when explaining center-hole steady bleed!)
  const ventCap = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.065, 0.036, 16), lam("#f6cb46", 0.95));
  ventCap.position.set(0, 0.27, 0);
  bowlGroup.add(ventCap);

  // Wooden push-dowel rising cleanly to Hero's hands above the water (top ~ y=1.80)
  const pushRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 10), lam("#966238", 0.92));
  pushRod.position.set(0, 0.62, -0.04);
  bowlGroup.add(pushRod);

  // Crisp glossy air bubbles inside water tank (NOINK)
  const bubMat = new THREE.MeshBasicMaterial({ color: "#e4f9ff", transparent: true, opacity: 0.72 });
  const bubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 28; i++) {
    const r = 0.016 + (i % 4) * 0.006;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bubMat);
    setNoInk(b);
    b.renderOrder = 5;
    tankGroup.add(b);
    bubbles.push(b);
  }

  // Curved orange air-escape ribbons around bowl bottom edge (NOINK)
  const airRibbons = new THREE.Group();
  const ribMat = new THREE.MeshBasicMaterial({
    color: "#ff9b38",
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 4; i++) {
    const s = i < 2 ? -1 : 1;
    const zOff = (i % 2 === 0 ? -1 : 1) * 0.14;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.16, 0.05, zOff),
      new THREE.Vector3(s * 0.34, -0.02, zOff * 1.1),
      new THREE.Vector3(s * 0.42, 0.18, zOff * 1.2),
      new THREE.Vector3(s * 0.36, 0.42, zOff),
    ]);
    airRibbons.add(buildCurvedRibbon(curve, 0.036, ribMat, 14));
  }
  setNoInk(airRibbons);
  bowlGroup.add(airRibbons);

  return {
    group,
    heroAnchor,
    bowlGroup,
    pushRod,
    bubbles,
    airRibbons,
    ventCap,
    waterTop,
    waterMat,
  };
}

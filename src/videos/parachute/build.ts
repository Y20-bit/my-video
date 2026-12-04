import * as THREE from "three";
import { NOINK } from "./ink";
import {
  bannerSignHD,
  beamHD,
  blueprintHD,
  braidedRugHD,
  cloudHD,
  cobbleHD,
  dirtPathHD,
  facadeHD,
  farmlandHD,
  flatRadialChuteHD,
  glowSpriteTex,
  grassHD,
  mudHD,
  planksHD,
  quiltHD,
  roofHD,
  starFxTex,
  stoneHD,
  stripesHD,
  targetHD,
  waterFarHD,
  waterNearHD,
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

/** Stylized two-tone specular material strictly for metals, glass rims, and lacquered props */
export function phong(
  col: string | THREE.Texture,
  liftK = 1,
  opts: Partial<THREE.MeshPhongMaterialParameters> = {}
): THREE.MeshPhongMaterial {
  const params: THREE.MeshPhongMaterialParameters =
    typeof col === "string"
      ? { color: col, shininess: 52, specular: new THREE.Color("#fff6de"), ...opts }
      : { map: col, shininess: 52, specular: new THREE.Color("#fff6de"), ...opts };
  return twoTone(new THREE.MeshPhongMaterial(params), liftK);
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

export function createFresnelGlassMat(baseHex: string, rimHex: string, alpha = 0.26): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uBase: { value: new THREE.Color(baseHex) },
      uRim: { value: new THREE.Color(rimHex) },
      uAlpha: { value: alpha },
    },
    vertexShader: `
      varying vec3 vN, vV;
      varying vec2 vP;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vP = position.xy;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uBase, uRim;
      uniform float uAlpha;
      varying vec3 vN, vV;
      varying vec2 vP;
      void main() {
        float ndv = abs(dot(normalize(vN), normalize(vV)));
        float fres = pow(1.0 - ndv, 2.0);
        float diag = vP.x * 0.85 + vP.y * 0.55;
        float sheen = smoothstep(0.06, 0.12, diag) * (1.0 - smoothstep(0.14, 0.22, diag)) * 0.45
                    + smoothstep(-0.28, -0.22, diag) * (1.0 - smoothstep(-0.20, -0.14, diag)) * 0.22;
        vec3 col = mix(uBase, uRim, fres * 0.88) + vec3(sheen);
        float a = clamp(uAlpha + fres * 0.48 + sheen * 0.35, 0.0, 0.88);
        gl_FragColor = vec4(col, a);
      }
    `,
  });
}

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
    { pos: [-26, 22, -62], w: 24, h: 11, spd: 0.012, seed: 101 },
    { pos: [24, 26, -74], w: 28, h: 12.5, spd: -0.010, seed: 202 },
    { pos: [-6, 30, -82], w: 32, h: 14, spd: 0.008, seed: 303 },
    { pos: [42, 18, -56], w: 20, h: 9, spd: -0.014, seed: 404 },
    { pos: [-44, 19, -58], w: 21, h: 9.5, spd: 0.011, seed: 505 },
    { pos: [14, 15, -44], w: 16, h: 7.5, spd: 0.016, seed: 606 },
    { pos: [-16, 48, -32], w: 18, h: 8, spd: 0.022, seed: 707 },
    { pos: [19, 54, -36], w: 20, h: 9, spd: -0.020, seed: 101 },
    { pos: [-34, 62, -52], w: 25, h: 11, spd: 0.016, seed: 202 },
    { pos: [35, 42, -48], w: 22, h: 10, spd: -0.018, seed: 303 },
    { pos: [4, 70, -58], w: 27, h: 12, spd: 0.014, seed: 404 },
    { pos: [-22, 34, -28], w: 15, h: 7, spd: 0.026, seed: 505 },
    { pos: [22, 29, -24], w: 14, h: 6.5, spd: -0.024, seed: 606 },
    { pos: [0, 38, -42], w: 19, h: 8.5, spd: 0.012, seed: 707 },
    { pos: [-10, 12, -26], w: 16, h: 7.2, spd: -0.016, seed: 101 },
  ];
  const initPal = { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" };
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

function buildFlowChevron(col: string, scale = 1): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(0, 0.22 * scale);
  s.lineTo(0.14 * scale, -0.06 * scale);
  s.lineTo(0.06 * scale, -0.06 * scale);
  s.lineTo(0.06 * scale, -0.18 * scale);
  s.lineTo(-0.06 * scale, -0.18 * scale);
  s.lineTo(-0.06 * scale, -0.06 * scale);
  s.lineTo(-0.14 * scale, -0.06 * scale);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.035 * scale, bevelEnabled: false });
  geo.translate(0, 0, -0.0175 * scale);
  const c = new THREE.Color(col);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(c.r * 1.45, c.g * 1.45, c.b * 1.45),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  setNoInk(mesh);
  mesh.renderOrder = 5;
  return mesh;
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
  envelope.position.set(0, 4.05, 0);
  group.add(envelope);

  const pts: THREE.Vector2[] = [];
  const segs = 26;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = -2.15 + t * 4.4;
    let r = 0.34;
    if (t < 0.14) {
      r = 0.36 + (t / 0.14) * 0.48;
    } else if (t < 0.62) {
      const k = (t - 0.14) / 0.48;
      r = 0.84 + Math.sin(k * Math.PI * 0.52) * 1.46;
    } else {
      const k = (t - 0.62) / 0.38;
      r = 2.30 * Math.cos(k * Math.PI * 0.49);
    }
    pts.push(new THREE.Vector2(Math.max(0.05, r), y));
  }
  const envGeo = new THREE.LatheGeometry(pts, 30);
  const envTex = stripesHD(`bal_${id}`, c1, c2, 14);
  const envMesh = new THREE.Mesh(envGeo, lam(envTex, 0.92, { side: THREE.DoubleSide }));
  envMesh.castShadow = true;
  envMesh.receiveShadow = true;
  envelope.add(envMesh);

  const eqBand = new THREE.Mesh(new THREE.TorusGeometry(2.29, 0.10, 10, 32), lam(bandCol, 0.96));
  eqBand.rotation.x = Math.PI / 2;
  eqBand.position.y = 0.54;
  envelope.add(eqBand);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.66, 0.24, 16), phong(bandCol, 0.95));
  crown.position.y = 2.22;
  envelope.add(crown);

  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.54, 0.54, 16, 1, true),
    lam(bandCol, 0.95, { side: THREE.DoubleSide })
  );
  skirt.position.y = -1.96;
  envelope.add(skirt);

  const basket = new THREE.Group();
  group.add(basket);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.14, 1.16), lam(planksHD(`bf_${id}`, 2, 2, true), 0.95));
  floor.position.y = 0.07;
  floor.castShadow = true;
  floor.receiveShadow = true;
  basket.add(floor);

  const wickerTex = planksHD(`bw_${id}`, 3, 2, true);
  const wallH = 0.62;
  for (const [wx, wy, wz, ry] of [
    [0, 0.42, 0.54, 0],
    [0, 0.42, -0.54, 0],
    [-0.54, 0.42, 0, Math.PI / 2],
    [0.54, 0.42, 0, Math.PI / 2],
  ]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.12, wallH, 0.09), lam(wickerTex, 0.95));
    wall.position.set(wx, wy, wz);
    wall.rotation.y = ry;
    wall.castShadow = true;
    wall.receiveShadow = true;
    basket.add(wall);
  }
  const railMat = lam("#5b3b24", 0.9);
  for (const [rx, rz, rw, rd] of [
    [0, 0.54, 1.22, 0.13],
    [0, -0.54, 1.22, 0.13],
    [-0.54, 0, 0.13, 1.22],
    [0.54, 0, 0.13, 1.22],
  ]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), railMat);
    rail.position.set(rx, 0.74, rz);
    basket.add(rail);
  }

  const metalMat = phong("#5c5666", 0.95);
  const sandMat = lam("#cdb086", 0.9);
  const ropeMat = lam("#d4ba8b", 0.9);
  for (const [px, pz] of [
    [-0.50, -0.50],
    [0.50, -0.50],
    [-0.50, 0.50],
    [0.50, 0.50],
  ]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.80, 8), metalMat);
    strut.position.set(px * 0.92, 1.24, pz * 0.92);
    strut.lookAt(px * 0.56, 2.08, pz * 0.56);
    strut.rotateX(Math.PI / 2);
    basket.add(strut);

    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.9, 6), ropeMat);
    cable.position.set(px * 0.72, 1.88, pz * 0.72);
    cable.rotation.z = px > 0 ? -0.06 : 0.06;
    cable.rotation.x = pz > 0 ? 0.06 : -0.06;
    basket.add(cable);
  }

  for (const [sx, sz] of [
    [-0.63, -0.2],
    [0.63, -0.2],
    [-0.63, 0.25],
    [0.63, 0.25],
  ]) {
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), sandMat);
    bag.scale.set(0.85, 1.25, 0.85);
    bag.position.set(sx, 0.54, sz);
    bag.castShadow = true;
    basket.add(bag);
  }

  const burnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 10, 20), phong("#d89c3a", 0.96));
  burnerRing.rotation.x = Math.PI / 2;
  burnerRing.position.set(0, 1.78, 0);
  basket.add(burnerRing);

  const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.45, 0.45), toneMapped: false });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 12), flameMat);
  flame.position.set(0, 2.18, 0);
  setNoInk(flame);
  basket.add(flame);

  const flameHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 1.65),
    new THREE.MeshBasicMaterial({
      map: glowSpriteTex(),
      color: "#ffb454",
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  flameHalo.position.set(0, 2.18, 0);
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
  airflowChevrons: THREE.Mesh[];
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

  const thetaStart = opts.hasHole ? 0.36 : 0.0;
  const radius = 1.78;
  const lathePts: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const th = thetaStart + (1.0 - frac) * (Math.PI * 0.48 - thetaStart);
    const rr = Math.sin(th) * radius;
    const yy = Math.cos(th) * 1.38;
    lathePts.push(new THREE.Vector2(rr, yy));
  }
  lathePts.reverse();
  const domeGeo = new THREE.LatheGeometry(lathePts, 36);
  const posAttr = domeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const ang = Math.atan2(z, x);
    const gore = 1 + Math.abs(Math.sin(ang * 6)) * 0.04;
    const skirtSag = Math.exp(-y * 4.5) * 0.085 * Math.abs(Math.sin(ang * 6));
    posAttr.setXYZ(i, x * gore, y - skirtSag, z * gore);
  }
  domeGeo.computeVertexNormals();

  const canopyTex = stripesHD(`chute_${opts.id}`, opts.c1, opts.c2, 12);
  const dome = new THREE.Mesh(domeGeo, lam(canopyTex, 1.38, { side: THREE.DoubleSide }));
  dome.castShadow = true;
  dome.receiveShadow = true;
  canopy.add(dome);

  let holeGroup: THREE.Group | undefined;
  if (opts.hasHole) {
    holeGroup = new THREE.Group();
    const holeR = Math.sin(thetaStart) * radius;
    const holeY = Math.cos(thetaStart) * 1.38;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(holeR * 1.01, 0.042, 8, 28), lam("#5a352c", 0.95));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = holeY;
    holeGroup.add(rim);

    // Metallic brass grommet studs along the vent rim
    const studMat = phong("#f0c248", 0.96);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.13), lam(k % 2 === 0 ? opts.c1 : opts.c2, 0.9));
      tab.position.set(Math.cos(a) * (holeR + 0.02), holeY + 0.02, Math.sin(a) * (holeR + 0.02));
      tab.rotation.y = -a;
      tab.rotation.x = 0.25;
      holeGroup.add(tab);

      const stud = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 10), studMat);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(Math.cos(a + 0.31) * (holeR - 0.04), holeY - 0.01, Math.sin(a + 0.31) * (holeR - 0.04));
      holeGroup.add(stud);
    }
    canopy.add(holeGroup);
  }

  // Tightly proportioned rig (total span 4.55 m so full canopy -> boots fit effortlessly inside 9:16 portrait!)
  const yokeY = -1.16;
  const barY = -1.40;
  const attachY = -3.16;

  const yokeRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 8, 18), phong("#f0c244", 0.96));
  yokeRing.rotation.x = Math.PI / 2;
  yokeRing.position.set(0, yokeY, 0);
  canopy.add(yokeRing);

  const spreaderBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.74, 10), lam("#8c5832", 0.92));
  spreaderBar.rotation.z = Math.PI / 2;
  spreaderBar.position.set(0, barY, 0);
  canopy.add(spreaderBar);

  const riserMat = lam("#463842", 0.92);
  for (const sx of [-0.32, 0.32]) {
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6), riserMat);
    riser.position.set(sx * 0.52, (yokeY + barY) * 0.5, 0);
    riser.rotation.z = sx > 0 ? 0.65 : -0.65;
    canopy.add(riser);

    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), riserMat);
    strap.position.set(sx * 0.72, barY - 0.36, -0.12);
    strap.rotation.z = sx > 0 ? -0.15 : 0.15;
    canopy.add(strap);
  }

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

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.54, 0.22), lam("#c4965a", 0.92));
  pack.position.set(0, 1.0, -0.22);
  attach.add(pack);

  const airRibbons = new THREE.Group();
  setNoInk(airRibbons);
  const ribMat = new THREE.MeshBasicMaterial({
    color: opts.ribbonCol,
    transparent: true,
    opacity: 0.74,
    depthWrite: false,
    toneMapped: false,
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.35;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const perpX = -sa;
    const perpZ = ca;
    const curve = opts.hasHole
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(ca * 0.52, 0.22, sa * 0.52),
          new THREE.Vector3(ca * 0.30 + perpX * 0.12, 0.76, sa * 0.30 + perpZ * 0.12),
          new THREE.Vector3(ca * 0.14, 1.36, sa * 0.14),
          new THREE.Vector3(ca * 0.20 - perpX * 0.10, 1.94, sa * 0.20 - perpZ * 0.10),
          new THREE.Vector3(ca * 0.32, 2.42, sa * 0.32),
        ])
      : new THREE.CatmullRomCurve3([
          new THREE.Vector3(ca * 1.08, 0.22, sa * 1.08),
          new THREE.Vector3(ca * 1.88 + perpX * 0.22, -0.04, sa * 1.88 + perpZ * 0.22),
          new THREE.Vector3(ca * 2.28, 0.42, sa * 2.28),
          new THREE.Vector3(ca * 2.08 - perpX * 0.20, 1.14, sa * 2.08 - perpZ * 0.20),
        ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.040, 7, false);
    const rMesh = new THREE.Mesh(tubeGeo, ribMat);
    setNoInk(rMesh);
    airRibbons.add(rMesh);
  }
  canopy.add(airRibbons);

  // 3D animated airflow chevron pulses attached to canopy
  const airflowChevrons: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const ch = buildFlowChevron(opts.hasHole ? "#4be3ff" : "#ff8c42", opts.hasHole ? 0.95 : 0.85);
    setNoInk(ch);
    canopy.add(ch);
    airflowChevrons.push(ch);
  }

  return { group, canopy, attach, pack, airRibbons, airflowChevrons, holeGroup };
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

  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.55, rh * 0.85, 0.55), lam("#a6583e", 0.9));
  chim.position.set(hw * 0.45, h + rh * 0.58, -hd * 0.35);
  chim.castShadow = true;
  g.add(chim);

  const step = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, 0.16, 0.6), lam("#b7ac9e", 0.92));
  step.position.set(0, 0.08, d * 0.5 + 0.25);
  g.add(step);

  return g;
}

export interface AerialZoneRefs {
  group: THREE.Group;
  farmland: THREE.Mesh;
  windRibbons: THREE.Mesh[];
  aerialBalloon: BalloonRig;
  windmillBlades: THREE.Group[];
  riverMat: THREE.ShaderMaterial;
}

export function buildAerialZone(): AerialZoneRefs {
  const group = new THREE.Group();

  // Rolling sculpted farmland hillside plane
  const fTex = farmlandHD();
  fTex.repeat.set(5, 5);
  const farGeo = new THREE.PlaneGeometry(360, 360, 48, 48);
  const fp = farGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) {
    const px = fp.getX(i);
    const py = fp.getY(i);
    const hill = Math.sin(px * 0.045) * Math.cos(py * 0.04) * 2.4 + Math.max(0, -py - 30) * 0.08;
    fp.setZ(i, hill);
  }
  farGeo.computeVertexNormals();
  const farmland = new THREE.Mesh(farGeo, lam(fTex, 0.94));
  farmland.rotation.x = -Math.PI / 2;
  farmland.position.set(0, -18, -20);
  farmland.receiveShadow = true;
  group.add(farmland);

  // Shimmering animated blue river below sky action
  const riverMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBase: { value: new THREE.Color("#2e9be2") },
      uHi: { value: new THREE.Color("#b6ecff") },
    },
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBase, uHi;
      varying vec2 vUv;
      ${UNTONE_GLSL}
      void main() {
        float w = sin(vUv.x * 48.0 - uTime * 2.5 + sin(vUv.y * 12.0) * 1.5);
        float rib = smoothstep(0.55, 0.92, w);
        vec3 col = mix(uBase, uHi, rib * 0.55);
        gl_FragColor = vec4(untone(col), 1.0);
      }
    `,
  });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(360, 14), riverMat);
  river.rotation.x = -Math.PI / 2;
  river.rotation.z = 0.22;
  river.position.set(0, -16.8, -32);
  setNoInk(river);
  group.add(river);

  // Countryside cottages, barns, tree groves & windmills below (4 shared facade materials!)
  const roofCols = ["#d45b44", "#5c7ca4", "#d98e46", "#649c6e"];
  const sharedFacMats = roofCols.map((rc, k) => lam(facadeHD(`aer_fac_${k}`, "#f5ead4", rc, k % 3 === 0), 0.92));
  const sharedRoofMats = roofCols.map((rc) => lam(rc, 0.9));
  const windmillBlades: THREE.Group[] = [];
  for (let i = 0; i < 20; i++) {
    const rx = ((i * 37) % 130) - 65;
    const rz = -70 + ((i * 29) % 90);
    const by = -16.2 + Math.sin(rx * 0.045) * Math.cos(rz * 0.04) * 2.0;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(2.8 + (i % 3) * 0.9, 2.4, 2.5),
      sharedFacMats[i % 4]
    );
    box.position.set(rx, by + 1.2, rz);
    group.add(box);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.6, 4), sharedRoofMats[i % 4]);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(rx, by + 3.1, rz);
    group.add(cap);

    const tree = buildToonTree(i, 1.35);
    tree.traverse((c) => {
      c.castShadow = false;
    });
    tree.position.set(rx + 4.2, by, rz + 2.5);
    group.add(tree);

    if (i % 6 === 0) {
      const mill = new THREE.Group();
      mill.position.set(rx - 5.5, by, rz - 4.0);
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.45, 5.2, 10), lam("#efe4ce", 0.92));
      tower.position.y = 2.6;
      mill.add(tower);
      const hub = new THREE.Group();
      hub.position.set(0, 4.7, 1.05);
      for (let b = 0; b < 4; b++) {
        const sail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.8, 0.08), lam("#f8ebd2", 0.95));
        sail.position.set(Math.sin((b * Math.PI) / 2) * 1.4, Math.cos((b * Math.PI) / 2) * 1.4, 0);
        sail.rotation.z = -(b * Math.PI) / 2;
        hub.add(sail);
      }
      mill.add(hub);
      windmillBlades.push(hub);
      group.add(mill);
    }
  }

  // Smooth translucent airflow speed ribbons in sky (NO rigid vertical fence posts!)
  const ribMat = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    toneMapped: false,
  });
  const windRibbons: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const len = 2.6 + (i % 3) * 0.9;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3((i % 2 === 0 ? 1 : -1) * 0.14, len * 0.35, 0.06),
      new THREE.Vector3((i % 2 === 0 ? -1 : 1) * 0.10, len * 0.72, -0.05),
      new THREE.Vector3(0, len, 0),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.032, 6, false), ribMat);
    setNoInk(tube);
    tube.renderOrder = 3;
    group.add(tube);
    windRibbons.push(tube);
  }

  // Hero's high-altitude Launch Balloon for the Hook opening jump!
  const aerialBalloon = buildBalloon("aer_launch", "#e85648", "#fcf3e4", "#f6cb46");
  aerialBalloon.group.position.set(0, 46.5, -1.6);
  group.add(aerialBalloon.group);

  return { group, farmland, windRibbons, aerialBalloon, windmillBlades, riverMat };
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
  chestCoins: THREE.Group;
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

  const grass = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), lam(grassHD(16), 0.94));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.02;
  grass.receiveShadow = true;
  group.add(grass);

  const cobble = new THREE.Mesh(new THREE.BoxGeometry(24, 0.08, 34), lam(cobbleHD(7, 10), 0.94));
  cobble.position.set(0, 0.0, -5.5);
  cobble.receiveShadow = true;
  group.add(cobble);

  const curbMat = lam(stoneHD("fg_curb", ["#d5cbbd", "#c6bcb0", "#ded5c8"], "#786e66", 4, 1), 0.94);
  for (const [cx, cz, cw, cd] of [
    [-12.15, -5.5, 0.45, 34.6],
    [12.15, -5.5, 0.45, 34.6],
    [0, 11.65, 24.7, 0.45],
    [0, -22.65, 24.7, 0.45],
  ]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.18, cd), curbMat);
    curb.position.set(cx, 0.07, cz);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // Painted flowerbeds & picket fences framing front plaza edges
  const fenceMat = lam("#f6efe2", 0.95);
  const shrubCols = ["#4ca64a", "#60b852", "#e86452", "#f6c944", "#8a52c8"];
  for (const side of [-1, 1]) {
    const fx = side * 8.2;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.34, 1.35), lam("#7a4d2c", 0.92));
    bed.position.set(fx, 0.17, -6.2);
    bed.castShadow = true;
    bed.receiveShadow = true;
    group.add(bed);
    for (let k = 0; k < 5; k++) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.40, 10, 8), lam(shrubCols[k % 2], 0.88));
      bush.position.set(fx - 1.5 + k * 0.75, 0.48, -6.2);
      bush.castShadow = true;
      group.add(bush);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lam(shrubCols[2 + (k % 3)], 0.96));
      bloom.position.set(fx - 1.5 + k * 0.75, 0.78, -6.05);
      group.add(bloom);
    }

    for (let p = 0; p < 5; p++) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.08), fenceMat);
      picket.position.set(side * (6.2 + p * 0.9), 0.36, -8.5);
      picket.castShadow = true;
      group.add(picket);
    }
    const fRail = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 0.07), fenceMat);
    fRail.position.set(side * 8.0, 0.52, -8.5);
    group.add(fRail);
  }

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

  // Ornate Festival Prize Archway at z = -7.8
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -7.8);
  group.add(archGroup);
  const poleTex = stripesHD("fg_pole", "#e0463c", "#fcf2e0", 8);
  for (const px of [-2.95, 2.95]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.54, 0.64), curbMat);
    plinth.position.set(px, 0.27, 0);
    plinth.castShadow = true;
    archGroup.add(plinth);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 5.2, 12), lam(poleTex, 0.9));
    pole.position.set(px, 2.85, 0);
    pole.castShadow = true;
    archGroup.add(pole);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 10), phong("#f6cb46", 0.96));
    finial.position.set(px, 5.56, 0);
    finial.castShadow = true;
    archGroup.add(finial);
  }

  const banMat = unlitSign(bannerSignHD("fg_prize_ban", "PARACHUTE RACE", "GRAND PRIZE", "#b5262c", "#fff8e8"));
  const banner = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.28, 0.16), banMat);
  banner.position.set(0, 4.7, 0);
  setNoInk(banner);
  archGroup.add(banner);
  const banFrame = new THREE.Mesh(new THREE.BoxGeometry(5.32, 1.44, 0.10), lam("#583824", 0.9));
  banFrame.position.set(0, 4.7, -0.05);
  banFrame.castShadow = true;
  archGroup.add(banFrame);

  // Prize Podium + Velvet Table + Gleaming Metallic Trophy + Open Treasure Chest at (0, 0, -4.8)
  const podium = new THREE.Group();
  podium.position.set(0, 0, -4.8);
  group.add(podium);

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.05, 0.30, 24), lam("#e8dfd0", 0.94));
  dais.position.y = 0.15;
  dais.receiveShadow = true;
  podium.add(dais);

  const daisRim = new THREE.Mesh(new THREE.CylinderGeometry(1.90, 1.90, 0.06, 24), phong("#f0c23e", 0.96));
  daisRim.position.y = 0.30;
  podium.add(daisRim);

  const tblTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.25), lam("#784e30", 0.92));
  tblTop.position.y = 1.06;
  tblTop.castShadow = true;
  tblTop.receiveShadow = true;
  podium.add(tblTop);

  const velvetCloth = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.78, 1.12), lam("#cc363c", 0.9));
  velvetCloth.position.y = 0.66;
  velvetCloth.castShadow = true;
  podium.add(velvetCloth);

  const trophyGroup = new THREE.Group();
  trophyGroup.position.set(-0.18, 1.12, 0.02);
  podium.add(trophyGroup);

  const goldMetal = phong("#ffd24a", 0.96);
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, 0.22, 16), lam("#442820", 0.9));
  tBase.position.y = 0.11;
  trophyGroup.add(tBase);
  const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.16, 0.38, 14), goldMetal);
  tStem.position.y = 0.41;
  trophyGroup.add(tStem);
  const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.14, 0.46, 18), goldMetal);
  tCup.position.y = 0.76;
  tCup.castShadow = true;
  trophyGroup.add(tCup);
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.042, 8, 22), goldMetal);
  tRim.rotation.x = Math.PI / 2;
  tRim.position.y = 0.98;
  trophyGroup.add(tRim);
  for (const s of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.034, 8, 14, Math.PI * 1.25), goldMetal);
    handle.position.set(s * 0.31, 0.77, 0);
    handle.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.6;
    trophyGroup.add(handle);
  }

  // Open Treasure Chest overflowing with metallic coins next to trophy
  const chestCoins = new THREE.Group();
  chestCoins.position.set(0.55, 1.12, 0.06);
  chestCoins.rotation.y = -0.22;
  podium.add(chestCoins);

  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.44), lam("#6d4022", 0.92));
  chestBody.position.y = 0.16;
  chestBody.castShadow = true;
  chestCoins.add(chestBody);
  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.06, 0.46), goldMetal);
  chestBand.position.y = 0.24;
  chestCoins.add(chestBand);
  const chestLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.64, 12, 1, false, 0, Math.PI),
    lam("#7a4a2a", 0.92)
  );
  chestLid.rotation.z = Math.PI / 2;
  chestLid.rotation.x = -0.85;
  chestLid.position.set(0, 0.36, -0.18);
  chestCoins.add(chestLid);
  for (let i = 0; i < 18; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.026, 12), goldMetal);
    c.position.set(
      -0.22 + (i % 6) * 0.088,
      0.30 + Math.floor(i / 6) * 0.032,
      -0.06 + (i % 3) * 0.08
    );
    c.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
    chestCoins.add(c);
  }

  // Sparkling star confetti above prize & finale (NOINK)
  const sTex = starFxTex();
  const sMat = new THREE.MeshBasicMaterial({ map: sTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const confetti: THREE.Mesh[] = [];
  for (let i = 0; i < 22; i++) {
    const star = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), sMat);
    setNoInk(star);
    star.renderOrder = 4;
    group.add(star);
    confetti.push(star);
  }

  // Rich Rival Copy-Stitch Drafting Booth (x=8.4, z=-4.5) with Brass Spyglass + Silk Swatch + Blueprint
  const blueprintStand = new THREE.Group();
  blueprintStand.position.set(8.4, 0.04, -4.5);
  blueprintStand.rotation.y = -0.45;
  group.add(blueprintStand);

  const boothRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.35, 1.08, 4),
    lam(stripesHD("fg_riv_booth", "#6a3a9c", "#f4c542", 8), 0.92)
  );
  boothRoof.rotation.y = Math.PI / 4;
  boothRoof.position.y = 3.12;
  boothRoof.castShadow = true;
  blueprintStand.add(boothRoof);
  for (const [px, pz] of [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 2.75, 8), lam("#5a3925", 0.9));
    post.position.set(px, 1.38, pz);
    post.castShadow = true;
    blueprintStand.add(post);
  }

  const draftTbl = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.92, 1.30), lam(planksHD("fg_dtbl", 2, 1, true), 0.92));
  draftTbl.position.set(0, 0.46, 0.25);
  draftTbl.castShadow = true;
  draftTbl.receiveShadow = true;
  blueprintStand.add(draftTbl);

  const easelBoard = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.56, 0.08), lam("#4c3222", 0.9));
  easelBoard.position.set(0.35, 1.62, -0.35);
  easelBoard.rotation.x = -0.18;
  easelBoard.castShadow = true;
  blueprintStand.add(easelBoard);

  const bpFace = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), unlitSign(blueprintHD()));
  bpFace.position.set(0, 0, 0.046);
  setNoInk(bpFace);
  easelBoard.add(bpFace);

  // Brass tripod spyglass aimed across plaza toward Hero's chute
  const spyTripod = new THREE.Group();
  spyTripod.position.set(-1.12, 0.92, 0.35);
  blueprintStand.add(spyTripod);
  const spyStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.38, 8), phong("#d8a436", 0.95));
  spyStem.position.y = 0.19;
  spyTripod.add(spyStem);
  const spyBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.56, 12), phong("#f0c652", 0.96));
  spyBarrel.rotation.z = Math.PI / 2 - 0.12;
  spyBarrel.position.set(-0.08, 0.40, 0);
  spyTripod.add(spyBarrel);

  // Purple-gold canopy swatch & colorful sewing thread spools on Rival's table
  const rivalChuteProp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.62, 0.10, 18),
    lam(stripesHD("fg_rswatch", "#6a3a9c", "#f4c542", 12), 0.9)
  );
  rivalChuteProp.position.set(-0.48, 0.97, 0.38);
  rivalChuteProp.castShadow = true;
  blueprintStand.add(rivalChuteProp);

  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 12), lam(["#e85648", "#f4c542", "#6a3a9c"][i], 0.95));
    sp.position.set(0.45 + i * 0.24, 1.03, 0.42);
    sp.castShadow = true;
    blueprintStand.add(sp);
  }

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
    rim.receiveShadow = true;
    mudGroup.add(rim);
  }
  const mudPool = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 2.75), lam(mudHD(), 0.92));
  mudPool.rotation.x = -Math.PI / 2;
  mudPool.position.y = 0.05;
  mudPool.receiveShadow = true;
  mudGroup.add(mudPool);

  const mudMat = lam("#7c4e2a", 1.0);
  const mudSplash = new THREE.Group();
  mudGroup.add(mudSplash);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rad = 0.68 + (i % 3) * 0.20;
    const wave = new THREE.Mesh(new THREE.SphereGeometry(0.075 + (i % 2) * 0.02, 10, 8), mudMat);
    wave.scale.set(1.2, 1.5, 0.8);
    wave.position.set(Math.cos(a) * rad, 0.09 + (i % 2) * 0.04, Math.sin(a) * rad * 0.85);
    wave.rotation.z = -Math.cos(a) * 0.72;
    wave.rotation.x = Math.sin(a) * 0.72;
    mudSplash.add(wave);
  }
  setNoInk(mudSplash);
  const mudDrops: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), mudMat);
    drop.scale.set(0.85, 1.35, 0.85);
    setNoInk(drop);
    mudGroup.add(drop);
    mudDrops.push(drop);
  }

  const mudSign = new THREE.Group();
  mudSign.position.set(4.35, 0.04, -1.35);
  mudSign.rotation.y = -0.18;
  group.add(mudSign);
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.70, 8), lam("#5b3a24", 0.9));
  signPost.position.y = 0.85;
  signPost.castShadow = true;
  mudSign.add(signPost);
  const mudBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.48, 0.10),
    unlitSign(bannerSignHD("fg_mud_ban", "MUD PIT", "", "#5e361e", "#ffe69e"))
  );
  mudBoard.position.set(0, 1.92, 0.06);
  setNoInk(mudBoard);
  mudSign.add(mudBoard);

  const rivalMudChute = new THREE.Group();
  rivalMudChute.position.set(4.85, 0.08, -1.75);
  group.add(rivalMudChute);
  const collapsedCanopy = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    lam(stripesHD("fg_rmudc", "#6a3a9c", "#f4c542", 12), 0.9, { side: THREE.DoubleSide })
  );
  collapsedCanopy.scale.set(1.25, 0.36, 0.95);
  collapsedCanopy.rotation.z = -0.25;
  collapsedCanopy.position.y = 0.04;
  collapsedCanopy.castShadow = true;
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

  // Striped Carnival Ticket Kiosk on left plaza (-8.4, 0.04, -3.5)
  const kiosk = new THREE.Group();
  kiosk.position.set(-8.6, 0.04, -3.4);
  kiosk.rotation.y = 0.42;
  group.add(kiosk);
  const kBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.05, 1.25), lam(planksHD("fg_kiosk", 2, 1, true), 0.92));
  kBase.position.y = 0.525;
  kBase.castShadow = true;
  kiosk.add(kBase);
  const kTop = new THREE.Mesh(
    new THREE.ConeGeometry(1.55, 0.88, 4),
    lam(stripesHD("fg_kiosk_top", "#e0483c", "#fcf2dc", 8), 0.92)
  );
  kTop.rotation.y = Math.PI / 4;
  kTop.position.y = 2.68;
  kTop.castShadow = true;
  kiosk.add(kTop);
  for (const [kx, kz] of [
    [-0.85, -0.55],
    [0.85, -0.55],
    [-0.85, 0.55],
    [0.85, 0.55],
  ]) {
    const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 2.25, 8), lam("#5b3a24", 0.9));
    kp.position.set(kx, 1.12, kz);
    kiosk.add(kp);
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

  const heroBalloon = buildBalloon("fg_h", "#e85648", "#fcf3e4", "#f6cb46");
  heroBalloon.group.position.set(-2.35, 0.04, -3.4);
  group.add(heroBalloon.group);

  const rivalBalloon = buildBalloon("fg_r", "#6a3a9c", "#f4c542", "#e85648");
  rivalBalloon.group.position.set(2.35, 0.04, -3.8);
  group.add(rivalBalloon.group);

  const heroAnchor = new THREE.Group();
  heroAnchor.position.set(-1.35, 0.04, -1.6);
  group.add(heroAnchor);

  const rivalAnchor = new THREE.Group();
  rivalAnchor.position.set(1.45, 0.04, -2.5);
  group.add(rivalAnchor);

  const crowdCoords: Array<[number, number, number]> = [
    [-5.5, 0.04, -4.8],
    [-3.7, 0.04, -6.2],
    [-5.4, 0.04, -4.1],
    [-4.9, 0.04, -2.0],
    [-3.9, 0.04, -0.4],
    [3.8, 0.04, -6.1],
    [5.0, 0.04, -5.5],
    [5.6, 0.04, -3.6],
    [3.05, 0.04, -3.4],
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
    chestCoins,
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
  packGroup: THREE.Group;
  packFlap: THREE.Mesh;
  thoughtBubble: THREE.Mesh;
  zzzCards: THREE.Mesh[];
  lampHalo: THREE.Mesh;
}

export function buildWorkshopZone(): WorkshopRefs {
  const group = new THREE.Group();

  // Floor (dark oak planks + braided cloth rug under cot)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), lam(planksHD("ws_floor", 5, 5, false), 0.92));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 36),
    lam(braidedRugHD(), 0.95, { transparent: true })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-1.72, 0.008, -0.82);
  rug.receiveShadow = true;
  group.add(rug);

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

  // Moonlit mullioned window + creamy moonlight gobo floor patch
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
  const curtMat = lam("#724258", 0.9);
  for (const sx of [-1.02, 1.02]) {
    const curt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.15, 10), curtMat);
    curt.scale.set(1.1, 1, 0.55);
    curt.position.set(sx, 0, 0.12);
    winGroup.add(curt);
  }
  const moonPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 2.1),
    new THREE.MeshBasicMaterial({
      map: ctexMoonWindowGobo(),
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    })
  );
  moonPatch.rotation.x = -Math.PI / 2;
  moonPatch.position.set(-1.75, 0.014, -2.05);
  setNoInk(moonPatch);
  group.add(moonPatch);

  // Carved Wooden Sleeping Cot + Patchwork Quilt Blanket (replaces plain armchair!)
  const bed = new THREE.Group();
  bed.position.set(-1.68, 0, -0.82);
  bed.rotation.y = 0.42;
  group.add(bed);

  const bedWood = lam(planksHD("ws_bed", 2, 1, true), 0.92);
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.72), bedWood);
  bedFrame.position.y = 0.28;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bed.add(bedFrame);

  for (const [px, pz, ph] of [
    [-0.55, -0.82, 0.95],
    [0.55, -0.82, 0.95],
    [-0.55, 0.82, 0.62],
    [0.55, 0.82, 0.62],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, ph, 10), bedWood);
    post.position.set(px, ph * 0.5, pz);
    post.castShadow = true;
    bed.add(post);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), phong("#e6ba48", 0.96));
    fin.position.set(px, ph + 0.04, pz);
    bed.add(fin);
  }
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.56, 0.10), bedWood);
  headboard.position.set(0, 0.66, -0.82);
  bed.add(headboard);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.20, 1.56), lam("#f6efe2", 0.94));
  mattress.position.y = 0.44;
  bed.add(mattress);

  const quilt = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.22, 0.96), lam(quiltHD(), 0.95));
  quilt.position.set(0, 0.48, 0.24);
  quilt.castShadow = true;
  bed.add(quilt);

  const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), lam("#fffaf2", 0.96));
  pillow.scale.set(1.45, 0.48, 0.85);
  pillow.position.set(0, 0.60, -0.52);
  bed.add(pillow);

  // Nightstand + brass alarm clock next to bed
  const nStand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 0.52), bedWood);
  nStand.position.set(-2.55, 0.29, -1.35);
  nStand.castShadow = true;
  group.add(nStand);
  const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 14), phong("#e6ba48", 0.96));
  clockBody.rotation.x = Math.PI / 2;
  clockBody.position.set(-2.52, 0.69, -1.30);
  group.add(clockBody);

  // Hero tucked comfortably sitting/dozing on bed edge + pillow
  const heroAnchor = new THREE.Group();
  heroAnchor.position.set(-1.60, 0.26, -0.72);
  heroAnchor.rotation.y = 0.42;
  group.add(heroAnchor);

  const rivalAnchor = new THREE.Group();
  rivalAnchor.position.set(0.25, 0, -1.42);
  group.add(rivalAnchor);

  // Wall shelf + colorful fabric bolts + pegboard hanging tools on back-right wall
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.10, 0.46), beamMat);
  shelf.position.set(1.65, 2.38, -3.56);
  group.add(shelf);
  const boltCols = ["#e85648", "#f7ecd8", "#6a3a9c", "#3aa892", "#f4c542"];
  for (let i = 0; i < 5; i++) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), lam(boltCols[i], 0.9));
    bolt.position.set(0.65 + i * 0.44, 2.64, -3.56);
    bolt.castShadow = true;
    group.add(bolt);
  }

  // Pegboard with hanging tailor tools (ruler, wrench/pliers, spool rack)
  const pegboard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.92, 0.06), lam("#8e6442", 0.92));
  pegboard.position.set(1.65, 1.72, -3.69);
  group.add(pegboard);
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.04), phong("#f0c652", 0.95));
  ruler.position.set(0.95, 1.72, -3.63);
  group.add(ruler);
  const oilCan = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 12), phong("#d85242", 0.94));
  oilCan.position.set(2.25, 1.54, -3.48);
  group.add(oilCan);

  // Solid Oak Workbench at (0.85, 0, -0.65), top y = 0.94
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
    leg.castShadow = true;
    benchGroup.add(leg);
  }

  // Brass Bench C-clamp & wood mallet props on bench corners
  const malletHead = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10), lam("#784e30", 0.92));
  malletHead.rotation.z = Math.PI / 2;
  malletHead.position.set(-1.38, 1.03, 0.56);
  benchGroup.add(malletHead);

  // Flat laid radial chute with detachable center cutout!
  const flatTex = flatRadialChuteHD();
  const outerRingGeo = new THREE.RingGeometry(0.32, 0.96, 48, 2);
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

  const innerDarkPad = new THREE.Mesh(new THREE.CircleGeometry(0.322, 32), lam("#3c261c", 0.95));
  innerDarkPad.rotation.x = -Math.PI / 2;
  innerDarkPad.position.set(-0.32, 0.941, 0.04);
  benchGroup.add(innerDarkPad);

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

  // Folded Canvas Chute Pack cleanly packed on right of workbench (NO literal boulder inside!)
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
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.04), phong("#f2c444", 0.96));
    buckle.position.set(sx, 0.26, 0.305);
    packGroup.add(buckle);
  }
  const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.58), lam("#ab7c3f", 0.92));
  packFlap.position.set(0, 0.46, -0.26);
  packFlap.rotation.x = -1.1;
  packGroup.add(packFlap);

  // Beveled Steel Tailor Shears (`phong()` chrome blades!)
  const shearsGroup = new THREE.Group();
  group.add(shearsGroup);
  const steelMat = phong("#e4ecf6", 0.96);
  const handleMat = phong("#c83834", 0.92);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.025);
  bladeShape.lineTo(0.46, -0.008);
  bladeShape.lineTo(0.48, 0.015);
  bladeShape.lineTo(0, 0.032);
  bladeShape.closePath();
  const bGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004 });

  const bladeA = new THREE.Group();
  bladeA.add(new THREE.Mesh(bGeo, steelMat));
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

  const pivotScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.045, 10), phong("#f4c542", 0.96));
  pivotScrew.rotation.x = Math.PI / 2;
  shearsGroup.add(pivotScrew);

  // Cartoon Thought-Bubble showing "drop like a rock" falling stone icon (replaces weird literal boulder)
  const thoughtBubble = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.92),
    new THREE.MeshBasicMaterial({ map: ctexRockThoughtBubble(), transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  setNoInk(thoughtBubble);
  thoughtBubble.renderOrder = 5;
  thoughtBubble.visible = false;
  group.add(thoughtBubble);

  const zzzCards: THREE.Mesh[] = [];

  // Hanging Brass Practical Lamp centered above workbench
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.85, 2.75, -0.35);
  group.add(lampGroup);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 6), lam("#382b24", 0.9));
  cord.position.y = 1.02;
  lampGroup.add(cord);
  const shadeCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 0.34, 18, 1, true),
    phong("#d99c38", 0.95, { side: THREE.DoubleSide })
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
    packGroup,
    packFlap,
    thoughtBubble,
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
  for (const [x, y, r] of [
    [40, 42, 3],
    [112, 28, 2.5],
    [198, 56, 3.2],
    [72, 105, 2],
    [160, 128, 2.5],
    [35, 168, 2.2],
    [220, 180, 2.8],
  ]) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ctexMoonWindowGobo(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "rgba(130, 185, 255, 0.9)";
  for (const [x, y] of [
    [24, 24],
    [136, 24],
    [24, 136],
    [136, 136],
  ]) {
    g.fillRect(x, y, 96, 96);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ctexRockThoughtBubble(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 384;
  cv.height = 300;
  const g = cv.getContext("2d")!;
  g.clearRect(0, 0, 384, 300);

  // Trailing thought dots bottom-left
  for (const [x, y, r] of [
    [54, 256, 12],
    [94, 224, 18],
  ]) {
    g.fillStyle = "#ffffff";
    g.strokeStyle = "#241726";
    g.lineWidth = 6;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }

  // Fluffy cloud outline
  g.fillStyle = "#ffffff";
  g.strokeStyle = "#241726";
  g.lineWidth = 8;
  g.beginPath();
  const puffs = [
    [140, 135, 58],
    [200, 92, 66],
    [270, 118, 58],
    [282, 174, 52],
    [215, 194, 62],
    [150, 180, 52],
  ];
  for (const [cx, cy, cr] of puffs) {
    g.moveTo(cx + cr, cy);
    g.arc(cx, cy, cr, 0, Math.PI * 2);
  }
  g.fill();
  g.stroke();
  g.fill();

  // Falling rock & downward swoosh inside cloud
  g.strokeStyle = "#e24838";
  g.lineWidth = 7;
  g.lineCap = "round";
  for (const x of [175, 210, 245]) {
    g.beginPath();
    g.moveTo(x, 82);
    g.lineTo(x, 122);
    g.stroke();
  }
  g.fillStyle = "#7a7270";
  g.strokeStyle = "#241726";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(175, 134);
  g.lineTo(228, 124);
  g.lineTo(252, 158);
  g.lineTo(234, 198);
  g.lineTo(182, 202);
  g.lineTo(162, 168);
  g.closePath();
  g.fill();
  g.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface DockRefs {
  group: THREE.Group;
  heroAnchor: THREE.Group;
  bowlGroup: THREE.Group;
  airPocket: THREE.Mesh;
  pushRod: THREE.Mesh;
  bubbles: THREE.Mesh[];
  chaosArrows: THREE.Mesh[];
  ventJetArrows: THREE.Mesh[];
  ventJetBeam: THREE.Mesh;
  ventCap: THREE.Mesh;
  waterTop: THREE.Mesh;
  waterTopGeo: THREE.PlaneGeometry;
  waterMat: THREE.ShaderMaterial;
  lakeBoat: THREE.Group;
}

export function buildDockWaterZone(): DockRefs {
  const group = new THREE.Group();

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

  // Gently bobbing striped wooden sailboat on lake background
  const lakeBoat = new THREE.Group();
  lakeBoat.position.set(-7.5, -0.45, -14.5);
  lakeBoat.rotation.y = 0.55;
  group.add(lakeBoat);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.72, 1.1), lam("#f2e4cc", 0.92));
  hull.position.y = 0.25;
  lakeBoat.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 8), lam("#784e30", 0.92));
  mast.position.y = 1.85;
  lakeBoat.add(mast);
  const sail = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.4, 3), lam("#ffffff", 0.96));
  sail.scale.set(1, 1, 0.06);
  sail.position.set(0.35, 1.95, 0);
  lakeBoat.add(sail);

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

  // Butcher-block demo bench (top y = 0.52)
  const demoTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.52, 1.35),
    lam(planksHD("dk_tbl", 2, 1, true), 0.92)
  );
  demoTable.position.set(0, 0.26, 0.45);
  demoTable.castShadow = true;
  demoTable.receiveShadow = true;
  group.add(demoTable);

  // Wooden step crate behind tank so Hero's hands, scarf & push rod sit clearly ABOVE tank rim (y=1.50)
  const stepCrate = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.86, 0.90),
    lam(planksHD("dk_step", 2, 1, true), 0.92)
  );
  stepCrate.position.set(-0.15, 0.43, -0.82);
  stepCrate.castShadow = true;
  stepCrate.receiveShadow = true;
  group.add(stepCrate);

  const heroAnchor = new THREE.Group();
  heroAnchor.position.set(-0.15, 0.86, -0.82);
  group.add(heroAnchor);

  // Large Studio Fresnel Glass Water Tank (1.42m x 0.96m x 0.92m, base y=0.52 -> rim y=1.48)
  const tankGroup = new THREE.Group();
  tankGroup.position.set(0, 0.52, 0.45);
  group.add(tankGroup);

  const metalFrameMat = phong("#585468", 0.95);
  const tankTray = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.02), metalFrameMat);
  tankTray.position.y = 0.04;
  tankTray.castShadow = true;
  tankGroup.add(tankTray);
  for (const [cx, cz] of [
    [-0.71, -0.46],
    [0.71, -0.46],
    [-0.71, 0.46],
    [0.71, 0.46],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.96, 10), metalFrameMat);
    col.position.set(cx, 0.52, cz);
    tankGroup.add(col);
  }
  for (const [rx, rz, rw, rd] of [
    [0, 0.46, 1.50, 0.075],
    [0, -0.46, 1.50, 0.075],
    [-0.71, 0, 0.075, 0.98],
    [0.71, 0, 0.075, 0.98],
  ]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.05, rd), metalFrameMat);
    r.position.set(rx, 0.98, rz);
    tankGroup.add(r);
  }

  const tankWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.78, 0.86),
    new THREE.MeshBasicMaterial({ color: "#4ac0f0", transparent: true, opacity: 0.28, depthWrite: false })
  );
  tankWater.position.y = 0.48;
  setNoInk(tankWater);
  tankWater.renderOrder = 2;
  tankGroup.add(tankWater);

  // Deformable top water surface meniscus
  const waterTopGeo = new THREE.PlaneGeometry(1.36, 0.86, 20, 12);
  waterTopGeo.rotateX(-Math.PI / 2);
  const waterTop = new THREE.Mesh(
    waterTopGeo,
    new THREE.MeshBasicMaterial({
      color: "#a8ecff",
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  waterTop.position.y = 0.86;
  setNoInk(waterTop);
  waterTop.renderOrder = 4;
  tankGroup.add(waterTop);

  // Glossy Fresnel Glass Tank Panes (NOINK)
  const fresnelMat = createFresnelGlassMat("#b8eeff", "#ffffff", 0.20);
  for (const [gx, gz, gw, ry] of [
    [0, 0.47, 1.40, 0],
    [0, -0.47, 1.40, 0],
    [-0.72, 0, 0.90, Math.PI / 2],
    [0.72, 0, 0.90, Math.PI / 2],
  ]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(gw, 0.90), fresnelMat);
    pane.position.set(gx, 0.52, gz);
    pane.rotation.y = ry;
    setNoInk(pane);
    pane.renderOrder = 6;
    tankGroup.add(pane);
  }

  // Large Striped Coral Bowl + Visible Trapped Air Pocket Volume Inside!
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(0, 0.50, 0);
  tankGroup.add(bowlGroup);

  const bowlTex = stripesHD("dk_bowl_v2", "#e85648", "#fff5e2", 12);
  const bowlShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 28, 16, 0, Math.PI * 2, 0.22, Math.PI * 0.42),
    lam(bowlTex, 0.94, { side: THREE.DoubleSide })
  );
  bowlGroup.add(bowlShell);

  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.025, 10, 30), phong("#f6cb46", 0.96));
  bowlRim.rotation.x = Math.PI / 2;
  bowlRim.position.y = -0.02;
  bowlGroup.add(bowlRim);

  // Trapped glowing cyan air pocket nestled inside upside-down bowl
  const airPocket = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshBasicMaterial({ color: "#e8fcff", transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false })
  );
  airPocket.position.y = 0.01;
  setNoInk(airPocket);
  airPocket.renderOrder = 3;
  bowlGroup.add(airPocket);

  // Metallic brass vent plug at top hole (pops off cleanly to release laminar jet!)
  const ventCap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.080, 0.044, 16), phong("#f6cb46", 0.96));
  ventCap.position.set(0, 0.33, 0);
  bowlGroup.add(ventCap);

  // T-handle push rod rising smoothly toward Hero's hands
  const pushRod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.78, 10), lam("#966238", 0.92));
  pushRod.position.set(-0.08, 0.68, -0.06);
  bowlGroup.add(pushRod);

  const bubMat = new THREE.MeshBasicMaterial({ color: "#ebfcff", transparent: true, opacity: 0.78, toneMapped: false });
  const bubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 32; i++) {
    const r = 0.018 + (i % 4) * 0.006;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bubMat);
    setNoInk(b);
    b.renderOrder = 5;
    tankGroup.add(b);
    bubbles.push(b);
  }

  // 3D Chaotic Escape Arrows (unvented) vs Vertical Steady Jet Arrows + Jet Column (vented)
  const chaosArrows: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = buildFlowChevron("#ff5e14", 0.78);
    setNoInk(a);
    tankGroup.add(a);
    chaosArrows.push(a);
  }

  const ventJetArrows: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const a = buildFlowChevron("#52e8ff", 0.85);
    setNoInk(a);
    tankGroup.add(a);
    ventJetArrows.push(a);
  }

  const ventJetBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.085, 0.62, 14),
    new THREE.MeshBasicMaterial({ color: "#7ff2ff", transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false })
  );
  setNoInk(ventJetBeam);
  ventJetBeam.renderOrder = 4;
  ventJetBeam.visible = false;
  tankGroup.add(ventJetBeam);

  return {
    group,
    heroAnchor,
    bowlGroup,
    airPocket,
    pushRod,
    bubbles,
    chaosArrows,
    ventJetArrows,
    ventJetBeam,
    ventCap,
    waterTop,
    waterTopGeo,
    waterMat,
    lakeBoat,
  };
}

import * as THREE from "three";
import { NOINK } from "./ink";
import {
  bannerSignHD,
  beachBallHD,
  blueprintHD,
  cloudHD,
  cobblePierHD,
  comicBookHD,
  crateWoodHD,
  drumSteelHD,
  gaugeFaceHD,
  glowSpriteTex,
  hullSteelHD,
  patentDocHD,
  planksHD,
  poolTileHD,
  quayStoneHD,
  sandBedHD,
  starFxTex,
  terracottaHD,
  warehouseHD,
  waterFarHD,
  waterNearHD,
  woodMahoganyHD,
} from "./paint";
import { twoTone, unlitSign } from "./shade";
import { OFFICE_ORIGIN, POOL_ORIGIN } from "./story";

export function lam(
  col: string | THREE.Texture,
  liftK = 1,
  opts: Partial<THREE.MeshLambertMaterialParameters> = {}
): THREE.MeshLambertMaterial {
  const params: THREE.MeshLambertMaterialParameters =
    typeof col === "string" ? { color: col, ...opts } : { map: col, ...opts };
  return twoTone(new THREE.MeshLambertMaterial(params), liftK);
}

export function phong(
  col: string | THREE.Texture,
  liftK = 1,
  shininess = 48,
  opts: Partial<THREE.MeshPhongMaterialParameters> = {}
): THREE.MeshPhongMaterial {
  const params: THREE.MeshPhongMaterialParameters =
    typeof col === "string"
      ? { color: col, specular: "#ffffff", shininess, ...opts }
      : { map: col, specular: "#ffffff", shininess, ...opts };
  return twoTone(new THREE.MeshPhongMaterial(params), liftK);
}

export function setNoInk(obj: THREE.Object3D): void {
  obj.layers.set(NOINK);
  obj.traverse((c) => c.layers.set(NOINK));
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true): void {
  obj.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = cast;
      m.receiveShadow = receive;
    }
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
    uZenith: { value: new THREE.Color("#2364b4") },
    uMid: { value: new THREE.Color("#5ea4e4") },
    uHor: { value: new THREE.Color("#b8d6f0") },
    uHaze: { value: new THREE.Color("#d9ecfa") },
    uSunDir: { value: new THREE.Vector3(0.4, 0.55, 0.7).normalize() },
    uSunCol: { value: new THREE.Color("#fff4e0") },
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
      uniform vec3 uZenith, uMid, uHor, uHaze, uSunDir, uSunCol;
      varying vec3 vDir;
      ${UNTONE_GLSL}
      void main() {
        float h = clamp(vDir.y, -0.35, 1.0);
        float up = clamp(h, 0.0, 1.0);
        vec3 col = mix(uHaze, uHor, smoothstep(-0.18, 0.04, h));
        col = mix(col, uMid, smoothstep(0.03, 0.34, up));
        col = mix(col, uZenith, pow(smoothstep(0.24, 0.92, up), 0.78));
        float sunDot = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
        col = mix(col, uSunCol, pow(sunDot, 22.0) * 0.32);
        gl_FragColor = vec4(untone(col), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(280, 48, 32), mat);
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
}

export function buildSkyClouds(parent: THREE.Object3D): CloudItem[] {
  const specs: Array<{ pos: [number, number, number]; w: number; h: number; spd: number; seed: number }> = [
    { pos: [-38, 22, -74], w: 26, h: 11, spd: 0.012, seed: 101 },
    { pos: [28, 26, -84], w: 30, h: 12.5, spd: -0.010, seed: 202 },
    { pos: [-8, 30, -94], w: 34, h: 14, spd: 0.008, seed: 303 },
    { pos: [54, 19, -66], w: 22, h: 9.5, spd: -0.014, seed: 404 },
    { pos: [-56, 20, -68], w: 22, h: 9.5, spd: 0.011, seed: 505 },
    { pos: [88, 20, -64], w: 24, h: 10, spd: 0.010, seed: 606 },
    { pos: [112, 23, -72], w: 26, h: 11, spd: -0.012, seed: 707 },
  ];
  const initPal = { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" };
  return specs.map((s) => {
    const tex = cloudHD(s.seed, initPal);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex }, uOpacity: { value: 0.96 } },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform sampler2D uMap; uniform float uOpacity; varying vec2 vUv;
        ${UNTONE_GLSL}
        void main(){
          vec4 tx=texture2D(uMap,vUv); if(tx.a<0.02) discard;
          gl_FragColor=vec4(untone(tx.rgb), tx.a*uOpacity);
        }
      `,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
    mesh.position.set(...s.pos);
    setNoInk(mesh);
    mesh.renderOrder = -2;
    parent.add(mesh);
    return { mesh, base: new THREE.Vector3(...s.pos), speed: s.spd, seed: s.seed, mat };
  });
}

export interface OceanRig {
  mesh: THREE.Mesh;
  baseY: Float32Array;
  uniforms: Record<string, THREE.IUniform>;
}

export function buildOceanSurface(parent: THREE.Object3D): OceanRig {
  const geo = new THREE.PlaneGeometry(360, 360, 84, 84);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const baseY = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) baseY[i] = pos.getY(i);

  const uniforms: Record<string, THREE.IUniform> = {
    uNearCol: { value: new THREE.Color("#0e6499") },
    uMidCol: { value: new THREE.Color("#1b89ba") },
    uFarCol: { value: new THREE.Color("#37add6") },
    uCrestCol: { value: new THREE.Color("#8de8f0") },
    uTroughCol: { value: new THREE.Color("#0a4c7a") },
    uGlintCol: { value: new THREE.Color("#ffffff") },
    uSunDir: { value: new THREE.Vector3(0.4, 0.55, 0.7).normalize() },
    uTexNear: { value: waterNearHD(12, 12) },
    uTexFar: { value: waterFarHD(20, 20) },
    uTime: { value: 0 },
    uOpacity: { value: 0.94 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uNearCol, uMidCol, uFarCol, uCrestCol, uTroughCol, uGlintCol, uSunDir;
      uniform sampler2D uTexNear, uTexFar;
      uniform float uTime, uOpacity;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      ${UNTONE_GLSL}
      void main() {
        float dist = length(vWorldPos.xz - cameraPosition.xz);
        float tMid = smoothstep(8.0, 56.0, dist);
        float tFar = smoothstep(42.0, 140.0, dist);
        vec3 base = mix(uNearCol, uMidCol, tMid);
        base = mix(base, uFarCol, tFar);

        vec2 uvN = vWorldPos.xz * 0.048 + vec2(uTime * 0.018, uTime * 0.012);
        vec2 uvF = vWorldPos.xz * 0.020 + vec2(-uTime * 0.010, uTime * 0.014);
        float crest = max(texture2D(uTexNear, uvN).r, texture2D(uTexFar, uvF).r * 0.72);
        float wave = 0.5 + 0.5 * sin(vWorldPos.x * 0.35 + uTime * 2.1) * cos(vWorldPos.z * 0.32 - uTime * 1.7);
        vec3 col = mix(uTroughCol, base, 0.45 + 0.55 * wave);
        col = mix(col, uCrestCol, crest * (0.42 - 0.18 * tFar));

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 H = normalize(V + normalize(uSunDir));
        float spec = pow(max(H.y, 0.0), 48.0);
        col += uGlintCol * spec * 0.55;

        // Subtle painted shoreline surf along the stone pier seawall (z ~ 3.2)
        float wallDist = abs(vWorldPos.z - 3.2);
        float shoreFoam = (1.0 - smoothstep(0.05, 0.52, wallDist)) * step(abs(vWorldPos.x), 29.0);
        col = mix(col, vec3(0.66, 0.86, 0.94), shoreFoam * (0.28 + 0.16 * sin(vWorldPos.x * 1.8 + uTime * 4.0)));

        gl_FragColor = vec4(untone(col), uOpacity);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0, -20);
  setNoInk(mesh);
  mesh.renderOrder = 0;
  parent.add(mesh);
  return { mesh, baseY, uniforms };
}

export interface CargoShipRig {
  group: THREE.Group;
  solidSidePanel: THREE.Mesh;
  cutawayPortholes: THREE.Group;
  cutawayGroup: THREE.Group;
  ceilingArrows: THREE.Group;
  portholeMats: THREE.MeshBasicMaterial[];
  propeller: THREE.Group;
  flagMesh: THREE.Mesh;
  splashRing: THREE.Mesh;
  splashPlumes: THREE.Group;
}

export function buildCargoShip(): CargoShipRig {
  const group = new THREE.Group();

  // Hull profile extruded along Y/Z then oriented along X (-10..+10)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-10.2, 0.0);
  hullShape.lineTo(-9.2, -2.55);
  hullShape.lineTo(8.0, -2.55);
  hullShape.quadraticCurveTo(9.8, -1.6, 10.6, 0.25);
  hullShape.lineTo(7.4, 0.25);
  hullShape.lineTo(-10.2, 0.0);

  const hullTex = hullSteelHD();
  const hullMat = phong(hullTex, 1.0, 26);

  // Build hull from multi-part sculpted sections so ocean-facing (-Z) cutaway opens cleanly!
  // 1) Solid starboard hull (+Z pier side) + lower keel
  const portGeo = new THREE.BoxGeometry(15.4, 2.75, 2.6);
  const portHull = new THREE.Mesh(portGeo, hullMat);
  portHull.position.set(-0.8, -1.15, 1.3);
  group.add(portHull);

  const keelGeo = new THREE.BoxGeometry(15.6, 0.75, 5.2);
  const keelHull = new THREE.Mesh(keelGeo, hullMat);
  keelHull.position.set(-0.8, -2.18, 0);
  group.add(keelHull);

  // Port (-Z open ocean side) bow & stern solid cheek walls (leaving center hold x in [-5.2..3.6] cutaway!)
  const stBowWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.75, 2.6), hullMat);
  stBowWall.position.set(5.1, -1.15, -1.3);
  group.add(stBowWall);
  const stSternWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.75, 2.6), hullMat);
  stSternWall.position.set(-7.0, -1.15, -1.3);
  group.add(stSternWall);

  // Port (-Z) solid center hull panel (hidden during hullCutaway so camera sees packed hold interior!)
  const solidSidePanel = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.75, 0.35), hullMat);
  solidSidePanel.position.set(-1.1, -1.15, -2.42);
  group.add(solidSidePanel);

  // Red boot-topping waterline trim belt around flanks
  const bootMat = lam("#b4382c", 0.94);
  const bootS = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.34, 0.10), bootMat);
  bootS.position.set(-0.8, -1.62, 2.61);
  const bootBowP = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.34, 0.10), bootMat);
  bootBowP.position.set(5.1, -1.62, -2.61);
  const bootSternP = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.34, 0.10), bootMat);
  bootSternP.position.set(-7.0, -1.62, -2.61);
  group.add(bootS, bootBowP, bootSternP);

  // Tapered sculpted bow wedge (+X)
  const bowGeo = new THREE.CylinderGeometry(0.18, 2.6, 4.4, 4);
  bowGeo.rotateY(Math.PI / 4);
  bowGeo.rotateZ(-Math.PI / 2);
  bowGeo.scale(1.0, 0.72, 1.0);
  const bowMesh = new THREE.Mesh(bowGeo, hullMat);
  bowMesh.position.set(8.7, -1.02, 0);
  group.add(bowMesh);

  // Forecastle raised bow deck (+X)
  const deckTex = planksHD("ship_deck", 6, 3, false);
  const deckMat = lam(deckTex, 0.95);
  const foreDeck = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.45, 5.0), lam("#385874", 0.95));
  foreDeck.position.set(6.5, 0.42, 0);
  group.add(foreDeck);

  // Main wooden cargo deck
  const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.24, 5.28), deckMat);
  mainDeck.position.set(-0.6, 0.28, 0);
  group.add(mainDeck);

  // Gunwale bulwark rail rim + bridge stanchions
  const railMat = lam("#f2eee4", 0.96);
  for (const rz of [-2.58, 2.58]) {
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.34, 0.14), railMat);
    gunwale.position.set(-0.6, 0.56, rz);
    group.add(gunwale);
    for (let sx = -7.6; sx <= 6.8; sx += 1.8) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), railMat);
      post.position.set(sx, 0.85, rz);
      group.add(post);
    }
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.05, 0.05), railMat);
    topBar.position.set(-0.4, 1.04, rz);
    group.add(topBar);
  }

  // Heavy anchor & hawsepipe on BOTH bow sides
  const ironMat = phong("#2e3440", 0.95, 58);
  for (const az of [2.18, -2.18]) {
    const sgn = Math.sign(az);
    const anchorRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16), ironMat);
    anchorRing.position.set(8.4, -0.35, az - sgn * 0.03);
    const anchorShank = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.95, 8), ironMat);
    anchorShank.position.set(8.4, -0.82, az);
    const anchorFluke = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.065, 8, 14, Math.PI), ironMat);
    anchorFluke.rotation.z = Math.PI;
    anchorFluke.position.set(8.4, -1.0, az);
    group.add(anchorRing, anchorShank, anchorFluke);
  }

  // Bronze 4-blade propeller & rudder at stern (-X)
  const bronzeMat = phong("#d4963e", 0.95, 72);
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.65, 0.18), lam("#8e2e28", 0.92));
  rudder.position.set(-9.1, -1.65, 0);
  group.add(rudder);
  const propeller = new THREE.Group();
  propeller.position.set(-8.65, -1.85, 0);
  const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.45, 12), bronzeMat);
  propHub.rotation.z = Math.PI / 2;
  propeller.add(propHub);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, 0.32), bronzeMat);
    blade.rotation.x = (b * Math.PI) / 2;
    blade.rotation.y = 0.28;
    propeller.add(blade);
  }
  group.add(propeller);

  // Glowing brass portholes along both flanks (mid ocean-side portholes hide cleanly during hull cutaway!)
  const portholeMats: THREE.MeshBasicMaterial[] = [];
  const cutawayPortholes = new THREE.Group();
  const brassMat = phong("#d4a442", 0.95, 65);
  for (const pz of [-2.62, 2.62]) {
    for (let i = 0; i < 6; i++) {
      const px = -6.8 + i * 2.25;
      const pHolder = pz < 0 && px >= -5.2 && px <= 3.6 ? cutawayPortholes : group;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 16), brassMat);
      rim.position.set(px, -0.35, pz);
      pHolder.add(rim);
      const pMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.15, 0.68), toneMapped: false });
      portholeMats.push(pMat);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.19, 14), pMat);
      glass.position.set(px, -0.35, pz + (pz > 0 ? 0.02 : -0.02));
      if (pz < 0) glass.rotation.y = Math.PI;
      setNoInk(glass);
      pHolder.add(glass);
    }
  }
  group.add(cutawayPortholes);

  // 3 Raised Cargo Hatch Coamings + Winches + Cargo Masts & Derrick Booms
  const hatchMat = lam("#4f5d6b", 0.92);
  const tarpMat = lam("#c89e5a", 0.95);
  for (const hx of [-2.4, 1.2, 4.4]) {
    const coaming = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.56, 2.75), hatchMat);
    coaming.position.set(hx, 0.66, 0);
    group.add(coaming);
    const tarp = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.16, 2.86), tarpMat);
    tarp.position.set(hx, 0.98, 0);
    group.add(tarp);
  }

  // Two Cargo Masts with Cross-Trees & Derricks
  const mastMat = lam("#e5b44c", 0.96);
  for (const mx of [-0.6, 3.0]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 5.4, 10), mastMat);
    mast.position.set(mx, 3.0, 0);
    group.add(mast);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.4), mastMat);
    cross.position.set(mx, 4.7, 0);
    group.add(cross);
    // Angled cargo derrick boom
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 3.6, 8), mastMat);
    boom.position.set(mx + 1.1, 2.3, 0.5);
    boom.rotation.z = -0.82;
    group.add(boom);
  }

  // 3-Tier Bridge Superstructure (aft x = -5.8)
  const whiteMat = lam("#f5efe2", 0.96);
  const trimBlue = lam("#264c72", 0.94);
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.55, 4.4), whiteMat);
  tier1.position.set(-5.8, 1.15, 0);
  group.add(tier1);
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.25, 3.6), whiteMat);
  tier2.position.set(-5.7, 2.52, 0);
  group.add(tier2);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.05, 4.1), whiteMat);
  bridge.position.set(-5.4, 3.65, 0);
  group.add(bridge);
  const bridgeTrim = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.16, 4.16), trimBlue);
  bridgeTrim.position.set(-5.38, 3.22, 0);
  group.add(bridgeTrim);

  // Dark glass bridge windows wrap
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.44, 4.16), phong("#26445e", 1.0, 75));
  bridgeGlass.position.set(-5.36, 3.74, 0);
  group.add(bridgeGlass);

  // Tall Smokestack / Funnel
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 2.3, 14), lam("#e2862e", 0.95));
  funnel.position.set(-6.35, 4.75, 0);
  funnel.rotation.z = 0.14;
  group.add(funnel);
  const funnelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.45, 14), lam("#26222c", 0.92));
  funnelTop.position.set(-6.48, 5.75, 0);
  funnelTop.rotation.z = 0.14;
  group.add(funnelTop);

  // Twin Lifeboats on Davits
  for (const lz of [-2.28, 2.28]) {
    const boat = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.25, 6, 10), lam("#ef6a3b", 0.95));
    boat.rotation.z = Math.PI / 2;
    boat.position.set(-5.6, 2.25, lz);
    group.add(boat);
  }

  // Nameboard on BOTH ship flanks ("AL KUWAIT")
  const nameTex = bannerSignHD("al_kuwait", "AL KUWAIT", "5,000 TONS", "#243b56", "#f4ca46");
  const nameBoardS = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.72), unlitSign(nameTex, 0.96));
  nameBoardS.position.set(1.6, -0.02, 2.64);
  setNoInk(nameBoardS);
  const nameBoardP = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.64), unlitSign(nameTex, 0.96));
  nameBoardP.position.set(5.1, -0.04, -2.64);
  nameBoardP.rotation.y = Math.PI;
  setNoInk(nameBoardP);
  group.add(nameBoardS, nameBoardP);

  // Bridge Radar Mast & Winches
  const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.8, 8), ironMat);
  radarMast.position.set(-5.2, 5.05, 0);
  const radarBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.35), railMat);
  radarBar.position.set(-5.2, 5.85, 0);
  group.add(radarMast, radarBar);
  for (const wx of [-3.9, 2.8]) {
    const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.95, 10), ironMat);
    winch.rotation.x = Math.PI / 2;
    winch.position.set(wx, 0.65, 0);
    group.add(winch);
  }

  // Stern Flag
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 6), brassMat);
  flagPole.position.set(-8.3, 1.35, 0);
  group.add(flagPole);
  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.66, 8, 4), lam("#1d8a5a", 0.95, { side: THREE.DoubleSide }));
  flagMesh.position.set(-8.85, 1.9, 0);
  group.add(flagMesh);

  // Cutaway Interior Cargo Hold (open on -Z ocean side during hullPackCut!)
  const cutawayGroup = new THREE.Group();
  cutawayGroup.visible = false;
  const holdFloor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.22, 4.5), lam("#506072", 0.95));
  holdFloor.position.set(-1.1, -1.78, 0);
  cutawayGroup.add(holdFloor);
  // Steel deckhead ceiling & glowing interior steel framing ribs on +Z bulkhead
  const holdCeiling = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.24, 4.5), lam("#7890a8", 1.0));
  holdCeiling.position.set(-1.1, 0.14, 0);
  cutawayGroup.add(holdCeiling);
  const backBulkhead = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.88, 0.16), lam("#455b72", 0.98));
  backBulkhead.position.set(-1.1, -0.82, 2.12);
  cutawayGroup.add(backBulkhead);
  for (let rx = -4.6; rx <= 2.4; rx += 1.4) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.88, 0.24), lam("#324252", 0.96));
    rib.position.set(rx, -0.82, 1.98);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 4.4), lam("#556c84", 0.98));
    beam.position.set(rx, 0.02, 0);
    cutawayGroup.add(rib, beam);
  }
  group.add(cutawayGroup);

  // Glowing Upward Buoyant Force Arrows inside Cutaway Hold (facing -Z open cutaway!)
  const ceilingArrows = new THREE.Group();
  ceilingArrows.visible = false;
  const arrowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.85, 2.2), toneMapped: false });
  for (let i = 0; i < 6; i++) {
    const ax = -4.2 + i * 1.25;
    const ar = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.95, 8), arrowMat);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.44, 10), arrowMat);
    head.position.y = 0.62;
    ar.add(shaft, head);
    ar.position.set(ax, -0.78, -1.65);
    setNoInk(ar);
    ceilingArrows.add(ar);
  }
  group.add(ceilingArrows);

  // Water Breach Splash Ring & Foam Plumes (active during shipBreach, crisp surf rim without hiding hull)
  const splashRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.24, 10, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 1.25, 1.38), transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false })
  );
  splashRing.rotation.x = Math.PI / 2;
  splashRing.scale.set(1.5, 0.65, 1.0);
  splashRing.visible = false;
  setNoInk(splashRing);
  group.add(splashRing);

  const splashPlumes = new THREE.Group();
  splashPlumes.visible = false;
  const plumeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.96, 1.15, 1.30), transparent: true, opacity: 0.52, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i % 3) * 0.06, 10, 8), plumeMat);
    sp.position.set(Math.cos(a) * 8.4, -0.98, Math.sin(a) * 3.15);
    setNoInk(sp);
    splashPlumes.add(sp);
  }
  group.add(splashPlumes);

  enableShadows(group, true, true);
  return { group, solidSidePanel, cutawayPortholes, cutawayGroup, ceilingArrows, portholeMats, propeller, flagMesh, splashRing, splashPlumes };
}

export interface HarborRig {
  group: THREE.Group;
  craneHouse: THREE.Group;
  craneBoom: THREE.Group;
  craneHook: THREE.Group;
  upperCables: THREE.Group;
  lowerCables: THREE.Group;
  snapSparks: THREE.Group;
  wheelbarrow: THREE.Group;
  wheelbarrowWheel: THREE.Object3D;
  blowerGroup: THREE.Group;
  blowerFlywheel: THREE.Mesh;
  blowerNeedle: THREE.Mesh;
  hoseGroup: THREE.Group;
  hoseRings: THREE.Mesh[];
  palmCrowns: THREE.Group[];
  dhowShips: THREE.Group[];
  waitingShips: THREE.Group[];
  lampHalos: THREE.Mesh[];
}

function makePalmTree(scale = 1): { root: THREE.Group; crown: THREE.Group } {
  const root = new THREE.Group();
  const trunkMat = lam("#8c5e3c", 0.95);
  const segs = 6;
  let y = 0;
  let x = 0;
  for (let i = 0; i < segs; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.16 - i * 0.015, 0.20 - i * 0.015, 0.92, 8), trunkMat);
    seg.position.set(x, y + 0.44, 0);
    seg.rotation.z = -0.06 - i * 0.02;
    root.add(seg);
    y += 0.85;
    x += 0.08 + i * 0.025;
  }
  const crown = new THREE.Group();
  crown.position.set(x, y, 0);
  const frondMat = lam("#49a342", 0.95, { side: THREE.DoubleSide });
  for (let k = 0; k < 8; k++) {
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.35, 5), frondMat);
    frond.scale.set(1.0, 1.0, 0.14);
    const a = (k / 8) * Math.PI * 2;
    frond.position.set(Math.cos(a) * 0.95, -0.1, Math.sin(a) * 0.95);
    frond.rotation.y = -a;
    frond.rotation.z = -1.15;
    crown.add(frond);
  }
  root.add(crown);
  root.scale.setScalar(scale);
  return { root, crown };
}

function makeDhowBoat(colHull = "#8c5230", sailCol = "#faf2df"): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.8, 6), lam(colHull, 0.95));
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(0.65, 1.0, 1.0);
  g.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.2, 6), lam("#5e361c", 0.95));
  mast.position.set(0.2, 2.1, 0);
  g.add(mast);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(2.4, 1.1);
  sailShape.lineTo(-1.2, 3.6);
  sailShape.closePath();
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), lam(sailCol, 0.96, { side: THREE.DoubleSide }));
  sail.position.set(-0.2, 0.85, 0);
  g.add(sail);
  return g;
}

export function buildKuwaitHarbor(): HarborRig {
  const group = new THREE.Group();

  // 1. Stone Seawall & Cobble Quay Pier (z in [3.2 .. 22.0], top deck y = 1.65)
  const wallTex = quayStoneHD(8, 1);
  const pierWall = new THREE.Mesh(new THREE.BoxGeometry(58, 9.0, 18.8), lam(wallTex, 0.95));
  pierWall.position.set(0, -2.85, 12.6);
  group.add(pierWall);

  const cobbleTex = cobblePierHD(10, 4);
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(58, 0.28, 18.8), lam(cobbleTex, 0.98));
  pierDeck.position.set(0, 1.65, 12.6);
  group.add(pierDeck);

  // Heavy Timber Fender Beam + Pilings along seawall (z = 3.1)
  const timberMat = lam(planksHD("pier_timber", 6, 1, false), 0.95);
  const fenderBeam = new THREE.Mesh(new THREE.BoxGeometry(58, 0.36, 0.42), timberMat);
  fenderBeam.position.set(0, 1.62, 3.12);
  group.add(fenderBeam);
  for (let px = -24; px <= 24; px += 3.2) {
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 8.8, 10), timberMat);
    pile.position.set(px, -2.55, 2.98);
    group.add(pile);
  }

  // Iron Mooring Bollards + Coiled Hemp Ropes
  const ironMat = phong("#2e3440", 0.95, 52);
  const ropeMat = lam("#d4b47c", 0.95);
  for (let bx = -18; bx <= 18; bx += 6) {
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.14, 10), ironMat);
    bBase.position.set(bx, 1.84, 3.65);
    const bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.46, 10), ironMat);
    bPost.position.set(bx, 2.08, 3.65);
    const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.10, 10), ironMat);
    bCap.position.set(bx, 2.34, 3.65);
    group.add(bBase, bPost, bCap);
    for (let r = 0; r < 2; r++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.22 + r * 0.08, 0.04, 7, 16), ropeMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(bx + 0.45, 1.82 + r * 0.06, 3.85);
      group.add(coil);
    }
  }

  // Harbor Cargo Crates & Ribbed Fuel Drums (flanked neatly away from central action lane!)
  const crateMatA = lam(crateWoodHD("KUWAIT"), 0.95);
  const crateMatB = lam(crateWoodHD("CARGO 64"), 0.95);
  const crateSpecs: Array<[number, number, number, number, number]> = [
    [-11.8, 2.25, 6.2, 1.0, 0.2],
    [-10.6, 2.15, 6.7, 0.8, -0.3],
    [-11.3, 3.15, 6.4, 0.75, 0.4],
    [9.4, 2.25, 6.6, 1.05, 0.15],
    [10.5, 2.15, 7.2, 0.85, -0.25],
    [-14.5, 2.25, 7.2, 1.1, 0.1],
  ];
  crateSpecs.forEach(([x, y, z, s, ry], idx) => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), idx % 2 === 0 ? crateMatA : crateMatB);
    c.position.set(x, y, z);
    c.rotation.y = ry;
    group.add(c);
  });

  const drumMatA = phong(drumSteelHD("#d95838", "#f6d24c", "DIESEL"), 0.95, 42);
  const drumMatB = phong(drumSteelHD("#2e7aa6", "#f4efe4", "AIR"), 0.95, 42);
  for (const [dx, dz, idx] of [[-9.6, 6.4, 0], [-10.3, 7.0, 1], [8.6, 6.8, 0], [9.2, 7.4, 1]] as const) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.96, 16), idx === 0 ? drumMatA : drumMatB);
    drum.position.set(dx, 2.27, dz);
    drum.rotation.y = Math.PI;
    group.add(drum);
  }

  // 4 Port Warehouses along Pier Backdrop (pushed back to z = 16.5..17.6 with lower eaves so zero foreground overlap!)
  const whConfigs: Array<[number, number, string, string, string, string]> = [
    [-16.0, 16.6, "wh1", "#e5d1b2", "#265a70", "SHUWAIKH PORT"],
    [-4.6, 17.2, "wh2", "#ead8be", "#a84432", "BERTH 4 · 1964"],
    [7.2, 17.0, "wh3", "#dec9aa", "#2b6c5a", "CUSTOMS CARGO"],
    [19.0, 16.6, "wh4", "#e7d4b6", "#354b6e", "HARBOR MASTER"],
  ];
  for (const [wx, wz, tag, col, trim, sign] of whConfigs) {
    const whGroup = new THREE.Group();
    const wTex = warehouseHD(tag, col, trim, sign);
    const body = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.4, 5.8), lam(wTex, 0.96));
    body.position.set(0, 2.2, 0);
    whGroup.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.0, 1.55, 4), lam("#b85842", 0.94));
    roof.position.set(0, 5.15, 0);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.0, 1.0, 0.66);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 1.15), lam(trim, 0.94));
    awning.position.set(0, 2.95, -3.25);
    awning.rotation.x = 0.16;
    whGroup.add(roof, awning);
    whGroup.position.set(wx, 1.79, wz);
    group.add(whGroup);
  }

  // Vintage 1964 Harbor Flatbed Truck parked near Warehouse
  const truck = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 1.7), phong("#d8523c", 0.95, 44));
  cab.position.set(1.2, 0.95, 0);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.8), lam("#4d3c2e", 0.94));
  bed.position.set(-0.9, 0.68, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 1.45), phong("#7ec4e8", 1.0, 80));
  glass.position.set(1.98, 1.15, 0);
  truck.add(cab, bed, glass);
  for (const [wx, wz] of [[-1.5, -0.85], [-1.5, 0.85], [1.2, -0.85], [1.2, 0.85]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12), lam("#242028", 0.92));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.42, wz);
    truck.add(wheel);
  }
  truck.position.set(11.6, 1.79, 8.8);
  truck.rotation.y = -0.35;
  group.add(truck);

  // Lamp Posts + Halos pushed cleanly back toward Warehouse Promenade (z = 11.4 -> zero camera occlusion!)
  const lampHalos: THREE.Mesh[] = [];
  const haloTex = glowSpriteTex();
  for (const lx of [-14, -5, 4, 13]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), ironMat);
    pole.position.set(lx, 3.55, 11.4);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.65), ironMat);
    arm.position.set(lx, 5.28, 11.12);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.15, 0.72), toneMapped: false })
    );
    bulb.position.set(lx, 5.14, 10.85);
    setNoInk(bulb);
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.2),
      new THREE.MeshBasicMaterial({
        map: haloTex,
        color: "#ffd690",
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.position.copy(bulb.position);
    setNoInk(halo);
    lampHalos.push(halo);
    group.add(pole, arm, bulb, halo);
  }

  // Date Palm Trees (swaying gently in sea breeze)
  const palmCrowns: THREE.Group[] = [];
  for (const [tx, tz, sc] of [
    [-19.5, 9.6, 1.15],
    [-10.2, 10.6, 0.95],
    [1.8, 11.2, 1.05],
    [14.8, 10.8, 1.10],
    [22.5, 9.4, 1.2],
  ] as const) {
    const p = makePalmTree(sc);
    p.root.position.set(tx, 1.78, tz);
    palmCrowns.push(p.crown);
    group.add(p.root);
  }

  // Distant Kuwait Breakwater, Lighthouse & Coastal Skyline (z = -38 .. -75 -> ZERO empty horizon!)
  const jetty = new THREE.Mesh(new THREE.BoxGeometry(92, 1.6, 4.2), lam("#cfc0a6", 0.94));
  jetty.position.set(0, 0.4, -38);
  group.add(jetty);

  const lighthouse = new THREE.Group();
  const lhTower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 10.5, 12), lam("#faf4e8", 0.95));
  lhTower.position.y = 5.2;
  const lhBand = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.26, 2.2, 12), lam("#d84c38", 0.95));
  lhBand.position.y = 6.2;
  const lhLantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 1.2, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.25, 0.65), toneMapped: false })
  );
  lhLantern.position.y = 10.9;
  setNoInk(lhLantern);
  const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.2, 12), lam("#2a425e", 0.95));
  lhRoof.position.y = 12.1;
  lighthouse.add(lhTower, lhBand, lhLantern, lhRoof);
  lighthouse.position.set(-28, 0.5, -38);
  group.add(lighthouse);

  // Distant coastal city skyline silhouettes & sandstone headlands
  const hillCols = ["#d8c2a0", "#c9b392", "#e2ceb0"];
  for (let i = 0; i < 11; i++) {
    const hx = -58 + i * 11.5;
    const hw = 10 + (i % 3) * 4;
    const hh = 5 + ((i * 7) % 7);
    const block = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, 8), lam(hillCols[i % hillCols.length], 0.92));
    block.position.set(hx, hh * 0.45, -62 - (i % 3) * 6);
    group.add(block);
  }

  // Traditional Arabian Dhow Sailboats + Waiting Blocked Freighters
  const dhowShips: THREE.Group[] = [];
  for (const [dx, dz, ry] of [[-17, -24, 0.3], [19, -27, -0.45]] as const) {
    const dhow = makeDhowBoat();
    dhow.position.set(dx, 0.25, dz);
    dhow.rotation.y = ry;
    dhowShips.push(dhow);
    group.add(dhow);
  }

  const waitingShips: THREE.Group[] = [];
  for (const [wx, wz, ry] of [[24, -19, 2.75], [-25, -18, 0.42]] as const) {
    const ws = new THREE.Group();
    const hullTexS = hullSteelHD();
    const h = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.65, 2.5), lam(hullTexS, 0.94));
    h.position.y = 0.42;
    const wBow = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1.25, 2.3, 4), lam("#2a4a68", 0.94));
    wBow.rotation.y = Math.PI / 4;
    wBow.rotation.z = -Math.PI / 2;
    wBow.scale.set(1.0, 0.72, 1.0);
    wBow.position.set(4.8, 0.44, 0);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.24, 2.56), lam("#b4382c", 0.94));
    trim.position.y = -0.02;
    const fDeck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 2.4), lam("#385874", 0.94));
    fDeck.position.set(3.2, 1.38, 0);
    const hatch = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.35, 1.45), lam("#c89e5a", 0.94));
    hatch.position.set(0.8, 1.38, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 2.0), lam("#f5efe2", 0.96));
    cabin.position.set(-1.9, 1.85, 0);
    const br = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 2.15), lam("#f5efe2", 0.96));
    br.position.set(-1.7, 2.85, 0);
    const brGlass = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.28, 2.2), phong("#26445e", 1.0, 75));
    brGlass.position.set(-1.68, 2.92, 0);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.15, 10), lam("#d8563c", 0.95));
    stack.position.set(-2.3, 3.65, 0);
    const mastW = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), lam("#e5b44c", 0.95));
    mastW.position.set(1.8, 2.75, 0);
    const crossW = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.4), lam("#e5b44c", 0.95));
    crossW.position.set(1.8, 3.85, 0);
    ws.add(h, wBow, trim, fDeck, hatch, cabin, br, brGlass, stack, mastW, crossW);
    ws.position.set(wx, 0, wz);
    ws.rotation.y = ry;
    waitingShips.push(ws);
    group.add(ws);
  }

  // Channel Buoys floating in harbor bay
  for (const [bx, bz, col] of [[12.5, -9.5, "#d84c38"], [-13.0, -10.5, "#2b8a5a"]] as const) {
    const buoy = new THREE.Group();
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.38, 12), lam(col, 0.95));
    const bCage = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.32, 0.75, 8), lam("#f2eee4", 0.95));
    bCage.position.y = 0.52;
    const bLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffe474", toneMapped: false }));
    bLight.position.y = 0.95;
    setNoInk(bLight);
    buoy.add(bBase, bCage, bLight);
    buoy.position.set(bx, 0.05, bz);
    group.add(buoy);
  }

  // 2. Heavy Harbor Salvage Crane cleanly at [-5.2, 1.79, 4.2] (clear of pier action, reaching right over ship!)
  const craneBase = new THREE.Group();
  craneBase.position.set(-5.2, 1.79, 4.2);
  const bogie = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.65, 3.0), lam("#3b4450", 0.95));
  bogie.position.y = 0.38;
  craneBase.add(bogie);
  for (const [wx, wz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.24, 12), ironMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.28, wz);
    craneBase.add(wheel);
  }

  const craneHouse = new THREE.Group();
  craneHouse.position.set(0, 0.70, 0);
  craneHouse.rotation.y = -0.38;
  const craneYellow = phong("#f0b832", 0.96, 48);
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.0, 2.9), craneYellow);
  cabBody.position.set(0, 1.0, 0);
  const cabRoofBand = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.22, 2.96), lam("#d84c38", 0.95));
  cabRoofBand.position.set(0, 1.98, 0);
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 0.72), phong("#6abde6", 1.0, 82));
  cabGlass.position.set(0.68, 1.28, -1.18);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.22, 8), new THREE.MeshBasicMaterial({ color: "#ff7238", toneMapped: false }));
  beacon.position.set(0.55, 2.20, -0.75);
  setNoInk(beacon);
  const counterweight = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.15, 1.05), lam("#363d48", 0.94));
  counterweight.position.set(0, 0.78, 1.75);
  // Open Structural Steel A-Frame Gantry Truss on roof (4 angled steel legs + crosshead pulley)
  const gantry = new THREE.Group();
  for (const gx of [-0.62, 0.62]) {
    const frontLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.25, 6), ironMat);
    frontLeg.position.set(gx * 0.65, 2.95, 0.25);
    frontLeg.rotation.set(0.28, 0, gx > 0 ? 0.24 : -0.24);
    const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.35, 6), ironMat);
    backLeg.position.set(gx * 0.65, 2.95, 0.92);
    backLeg.rotation.set(-0.34, 0, gx > 0 ? 0.24 : -0.24);
    gantry.add(frontLeg, backLeg);
  }
  const gantryTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.16, 0.24), craneYellow);
  gantryTop.position.set(0, 3.92, 0.56);
  gantry.add(gantryTop);
  craneHouse.add(cabBody, cabRoofBand, cabGlass, beacon, counterweight, gantry);

  // Tall Lattice Jib Boom angling forward over the sunken ship!
  const craneBoom = new THREE.Group();
  craneBoom.position.set(0, 1.85, -1.05);
  const boomLen = 10.6;
  const boomMat = lam("#e0a626", 0.95);
  for (const bx of [-0.32, 0.32]) {
    for (const by of [-0.25, 0.25]) {
      const chord = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, boomLen, 6), boomMat);
      chord.position.set(bx, boomLen * 0.5, by);
      craneBoom.add(chord);
    }
  }
  for (let s = 0.8; s < boomLen - 0.5; s += 1.05) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.58), boomMat);
    brace.position.set(0, s, 0);
    craneBoom.add(brace);
  }
  const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14), ironMat);
  sheave.rotation.z = Math.PI / 2;
  sheave.position.set(0, boomLen, 0);
  craneBoom.add(sheave);
  craneBoom.rotation.x = -0.68;
  craneHouse.add(craneBoom);
  craneBase.add(craneHouse);
  group.add(craneBase);

  // Crane Hook & Snapping Twin Steel Cables (world space inside harbor group)
  const cableMat = lam("#464e5a", 0.92);
  const upperCables = new THREE.Group();
  const lowerCables = new THREE.Group();
  for (const ox of [-0.14, 0.14]) {
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.0, 6), cableMat);
    cu.position.x = ox;
    upperCables.add(cu);
    const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.0, 6), cableMat);
    cl.position.x = ox;
    lowerCables.add(cl);
  }
  const craneHook = new THREE.Group();
  const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.42), craneYellow);
  const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 14, Math.PI * 1.4), ironMat);
  hookCurve.position.y = -0.45;
  craneHook.add(hookBlock, hookCurve);
  group.add(upperCables, lowerCables, craneHook);

  // Larger Comic Snap Spark Starburst (dramatic 407 break impact!)
  const snapSparks = new THREE.Group();
  snapSparks.visible = false;
  const sparkMat = new THREE.MeshBasicMaterial({ map: starFxTex("#ffcf44"), transparent: true, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 10; i++) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), sparkMat);
    setNoInk(sp);
    snapSparks.add(sp);
  }
  group.add(snapSparks);

  // 3. Karl's Detailed Flared-Pan Wheelbarrow (heaped with 72 smooth crisp white foam spheres!)
  const wheelbarrow = new THREE.Group();
  const tubMat = phong("#2d6c8e", 0.95, 36);
  const wbTub = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.36, 0.44, 4), tubMat);
  wbTub.rotation.y = Math.PI / 4;
  wbTub.scale.set(1.22, 1.0, 0.92);
  wbTub.position.set(0.08, 0.60, 0);
  wbTub.rotation.z = -0.10;
  const wbRim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.72), lam("#e5b44c", 0.95));
  wbRim.position.set(0.08, 0.80, 0);
  wbRim.rotation.z = -0.10;
  const wbMat = lam("#754828", 0.94);
  const gripMat = lam("#d93c2c", 0.95);
  for (const wz of [-0.26, 0.26]) {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.50, 8), wbMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.20, 0.54, wz);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 8), gripMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(-0.88, 0.54, wz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.50, 6), ironMat);
    leg.position.set(-0.42, 0.25, wz);
    wheelbarrow.add(handle, grip, leg);
  }
  const wheelbarrowWheel = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.065, 10, 18), lam("#242028", 0.92));
  const rimHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.10, 12), lam("#d8523c", 0.95));
  rimHub.rotation.x = Math.PI / 2;
  wheelbarrowWheel.add(tire, rimHub);
  wheelbarrowWheel.position.set(0.65, 0.25, 0);
  wheelbarrow.add(wbTub, wbRim, wheelbarrowWheel);

  // Mound of 72 smooth white foam spheres heaped inside wheelbarrow
  const sphereGeo = new THREE.SphereGeometry(0.082, 12, 10);
  const sphereMat = phong("#ffffff", 1.12, 22);
  for (let i = 0; i < 72; i++) {
    const s = new THREE.Mesh(sphereGeo, sphereMat);
    const rx = ((i % 6) - 2.5) * 0.145;
    const rz = (Math.floor(i / 6) % 4 - 1.5) * 0.135;
    const tier = Math.floor(i / 24);
    const crown = Math.max(0, 1 - Math.hypot(rx * 1.4, rz * 1.8));
    const ry = 0.80 + tier * 0.095 + crown * 0.16;
    s.position.set(0.08 + rx, ry, rz);
    wheelbarrow.add(s);
  }
  wheelbarrow.position.set(-3.2, 1.79, 4.9);
  group.add(wheelbarrow);

  // 4. Detailed Industrial Diesel Air-Blower & Hopper Skid at [2.0, 1.79, 4.4]
  const blowerGroup = new THREE.Group();
  blowerGroup.position.set(2.0, 1.79, 4.4);
  const skidBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.25), ironMat);
  skidBase.position.y = 0.08;
  const engineBox = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.92, 0.98), lam("#28748c", 0.96));
  engineBox.position.set(0, 0.62, 0);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.72), ironMat);
  grille.position.set(-0.74, 0.62, 0);
  const airTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.05, 14), lam("#d8523c", 0.95));
  airTank.rotation.z = Math.PI / 2;
  airTank.position.set(0.15, 0.48, -0.62);
  const hopper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.34, 0.82, 18),
    lam("#e8b236", 0.96, { side: THREE.DoubleSide })
  );
  hopper.position.set(-0.22, 1.42, 0);
  const hopperBand = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 8, 20), ironMat);
  hopperBand.rotation.x = Math.PI / 2;
  hopperBand.position.set(-0.22, 1.82, 0);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.95, 10), ironMat);
  exhaust.position.set(0.46, 1.48, -0.28);
  const blowerFlywheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 18), lam("#d8523c", 0.95));
  blowerFlywheel.rotation.x = Math.PI / 2;
  blowerFlywheel.position.set(-0.02, 0.58, 0.56);
  const fwRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 18), craneYellow);
  fwRim.position.copy(blowerFlywheel.position);
  // Analog PSI gauge mounted cleanly on front-left facing camera
  const gRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16), ironMat);
  gRim.rotation.x = Math.PI / 2;
  gRim.position.set(-0.34, 1.24, 0.48);
  const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.21, 18), unlitSign(gaugeFaceHD("PSI"), 0.98));
  gFace.position.set(-0.34, 1.24, 0.53);
  setNoInk(gFace);
  const blowerNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.15, 0.02), lam("#d92a2a", 1.0));
  blowerNeedle.position.set(-0.34, 1.24, 0.54);
  blowerGroup.add(skidBase, engineBox, grille, airTank, hopper, hopperBand, exhaust, blowerFlywheel, fwRim, gRim, gFace, blowerNeedle);
  // Heap white balls mounded inside & pouring into hopper
  for (let i = 0; i < 36; i++) {
    const s = new THREE.Mesh(sphereGeo, sphereMat);
    const a = (i / 14) * Math.PI * 2;
    const rad = i < 16 ? 0.50 : i < 28 ? 0.30 : 0.14;
    const layer = i < 16 ? 1.82 : i < 28 ? 1.94 : 2.05;
    s.position.set(-0.22 + Math.cos(a) * rad, layer, Math.sin(a) * rad);
    blowerGroup.add(s);
  }
  group.add(blowerGroup);

  // Twin Giant Industrial Ribbed Flex-Hoses arching cleanly over pier seawall down beneath sunken Al Kuwait!
  const hoseGroup = new THREE.Group();
  const hoseRings: THREE.Mesh[] = [];
  const hoseMat = phong("#ebb434", 0.96, 36);
  const ringMat = lam("#2a2630", 0.92);
  const curveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.0, 2.45, 3.9),
    new THREE.Vector3(1.8, 2.38, 2.6),
    new THREE.Vector3(1.4, 0.4, 0.6),
    new THREE.Vector3(0.8, -2.6, -1.6),
    new THREE.Vector3(0.2, -3.7, -2.5),
  ]);
  const curveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.6, 2.45, 3.9),
    new THREE.Vector3(0.8, 2.30, 2.4),
    new THREE.Vector3(-0.3, 0.2, 0.4),
    new THREE.Vector3(-1.1, -2.7, -1.7),
    new THREE.Vector3(-1.6, -3.7, -2.6),
  ]);
  for (const cv of [curveA, curveB]) {
    const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 38, 0.19, 12, false), hoseMat);
    hoseGroup.add(tube);
    for (let t = 0.07; t <= 0.95; t += 0.085) {
      const pt = cv.getPointAt(t);
      const tan = cv.getTangentAt(t);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 6, 14), ringMat);
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      hoseGroup.add(ring);
      hoseRings.push(ring);
    }
  }
  hoseGroup.visible = false;
  group.add(hoseGroup);

  enableShadows(group, true, true);
  return {
    group,
    craneHouse,
    craneBoom,
    craneHook,
    upperCables,
    lowerCables,
    snapSparks,
    wheelbarrow,
    wheelbarrowWheel,
    blowerGroup,
    blowerFlywheel,
    blowerNeedle,
    hoseGroup,
    hoseRings,
    palmCrowns,
    dhowShips,
    waitingShips,
    lampHalos,
  };
}

export interface UnderwaterRig {
  group: THREE.Group;
  kelpList: THREE.Mesh[];
  godRays: THREE.Mesh[];
  heroBall: THREE.Mesh;
  spheresMesh: THREE.InstancedMesh;
  sphereSeeds: Array<{
    angle: number;
    radius: number;
    heightFrac: number;
    speed: number;
    size: number;
    hoseIdx: number;
    phase: number;
  }>;
  bubblesMesh: THREE.InstancedMesh;
  bubbleSeeds: Array<{ x: number; y: number; z: number; speed: number; size: number }>;
}

export function buildUnderwaterZone(): UnderwaterRig {
  const group = new THREE.Group();

  // Rippled seabed ocean floor at y = -7.2
  const sandGeo = new THREE.PlaneGeometry(180, 180, 40, 40);
  sandGeo.rotateX(-Math.PI / 2);
  const pos = sandGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, Math.sin(x * 0.28) * 0.22 + Math.cos(z * 0.34) * 0.18);
  }
  sandGeo.computeVertexNormals();
  const seabed = new THREE.Mesh(sandGeo, lam(sandBedHD(10), 0.95));
  seabed.position.set(0, -7.2, -12);
  group.add(seabed);

  // Sunken rocky coral outcrops, colorful reef clusters, crates & chain links on seabed
  const rockMat = lam("#3d6878", 0.92);
  for (const [rx, rz, rs] of [[-10, -5, 1.4], [11, -7, 1.7], [-5, 1.2, 0.9], [7, 0.8, 1.1], [-14, -14, 2.2], [16, -15, 2.0], [-4.5, -8.5, 1.3], [5.5, -9.2, 1.5]] as const) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), rockMat);
    rk.scale.set(1.4, 0.65, 1.2);
    rk.position.set(rx, -6.9, rz);
    group.add(rk);
  }
  const coralCols = ["#e86c58", "#f0a43c", "#c868a8", "#3cb68c"];
  for (let i = 0; i < 14; i++) {
    const cx = -9.5 + ((i * 2.7) % 19);
    const cz = -9.5 + ((i * 3.9) % 8.5);
    const cMat = lam(coralCols[i % coralCols.length], 0.96);
    const colG = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 0.72, 7), cMat);
    stalk.position.y = 0.36;
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.52, 6), cMat);
    armL.position.set(-0.18, 0.58, 0);
    armL.rotation.z = 0.55;
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.48, 6), cMat);
    armR.position.set(0.18, 0.52, 0.08);
    armR.rotation.z = -0.52;
    colG.add(stalk, armL, armR);
    colG.position.set(cx, -7.1, cz);
    colG.rotation.y = i * 0.9;
    group.add(colG);
  }
  const sunkenCrate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 1.1), lam(crateWoodHD("1964"), 0.88));
  sunkenCrate.position.set(6.2, -6.7, -5.8);
  sunkenCrate.rotation.set(0.18, 0.45, -0.12);
  group.add(sunkenCrate);

  // Swaying dense underwater kelp ribbons framing the edges cleanly (never blocking hero AL KUWAIT hull!)
  const kelpList: THREE.Mesh[] = [];
  const kelpMat = lam("#2a9872", 0.96, { side: THREE.DoubleSide });
  for (let i = 0; i < 24; i++) {
    const sideSign = i % 2 === 0 ? 1 : -1;
    const kx = sideSign * (3.6 + ((i * 1.9) % 10.5));
    const kz = -11.5 + ((i * 2.9) % 10.0);
    const kh = 1.45 + (i % 3) * 0.42;
    const k = new THREE.Mesh(new THREE.PlaneGeometry(0.34, kh, 1, 6), kelpMat);
    k.position.set(kx, -7.1 + kh * 0.5, kz);
    k.rotation.y = (i % 5) * 0.45;
    kelpList.push(k);
    group.add(k);
  }

  // Hero closeup single ball for Shot 10 Mystery Contrast (1 Tiny Ball vs 5,000 Tons Steel)
  const heroBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), phong("#ffffff", 1.16, 28));
  heroBall.visible = false;
  setNoInk(heroBall);
  group.add(heroBall);

  // Soft radial-feathered Sun God-Ray Shafts filtering down into the sea (zero sharp quad borders!)
  const godRays: THREE.Mesh[] = [];
  const rayMat = new THREE.MeshBasicMaterial({
    map: glowSpriteTex(),
    color: new THREE.Color(0.62, 0.94, 1.0),
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < 6; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(4.2 + (i % 2) * 1.4, 13.0), rayMat);
    ray.position.set(-8 + i * 3.6, -1.5, -5.2 - (i % 3) * 2.2);
    ray.rotation.z = -0.22;
    setNoInk(ray);
    godRays.push(ray);
    group.add(ray);
  }

  // 2,400 Instanced White Polystyrene Spheres (NOINK so sphere field stays clean, crisp white!)
  const COUNT = 2400;
  const sphereGeo = new THREE.SphereGeometry(0.135, 8, 6);
  const sphereMat = phong("#ffffff", 1.12, 24);
  const spheresMesh = new THREE.InstancedMesh(sphereGeo, sphereMat, COUNT);
  setNoInk(spheresMesh);
  spheresMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const sphereSeeds = Array.from({ length: COUNT }, (_, i) => ({
    angle: ((i * 137.5) % 360) * (Math.PI / 180),
    radius: 0.35 + ((i * 0.618) % 1) * 3.8,
    heightFrac: ((i * 0.381) % 1),
    speed: 0.6 + ((i * 0.713) % 0.8),
    size: 0.78 + ((i * 0.293) % 0.45),
    hoseIdx: i % 2,
    phase: (i / COUNT) * Math.PI * 2,
  }));
  group.add(spheresMesh);

  // Underwater rising air bubbles
  const BCOUNT = 160;
  const bubblesMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.065, 6, 6),
    new THREE.MeshBasicMaterial({ color: "#dcfaff", transparent: true, opacity: 0.72 }),
    BCOUNT
  );
  setNoInk(bubblesMesh);
  const bubbleSeeds = Array.from({ length: BCOUNT }, (_, i) => ({
    x: -9 + ((i * 2.3) % 18),
    y: -6.8 + ((i * 0.9) % 6.2),
    z: -7 + ((i * 1.7) % 10),
    speed: 0.8 + (i % 5) * 0.35,
    size: 0.6 + (i % 4) * 0.35,
  }));
  group.add(bubblesMesh);

  enableShadows(group, false, true);
  return { group, kelpList, godRays, heroBall, spheresMesh, sphereSeeds, bubblesMesh, bubbleSeeds };
}

export interface PoolRig {
  group: THREE.Group;
  beachBall: THREE.Mesh;
  pushHand: THREE.Group;
  waterBlock: THREE.Mesh;
  forceArrows: THREE.Group;
  bubbleRing: THREE.Group;
}

export function buildPoolDiorama(): PoolRig {
  const group = new THREE.Group();
  group.position.set(...POOL_ORIGIN);

  // Sunlit terracotta patio deck surrounding the cutaway pool
  const patioMat = lam(terracottaHD(6, 6), 0.96);
  const patioBack = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 10), patioMat);
  patioBack.position.set(0, -0.2, -7.2);
  const patioLeft = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 14), patioMat);
  patioLeft.position.set(-7.0, -0.2, 0);
  const patioRight = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 14), patioMat);
  patioRight.position.set(7.0, -0.2, 0);
  group.add(patioBack, patioLeft, patioRight);

  // Warm courtyard plaster wall + palms + striped umbrella + lounge chair (rich patio life!)
  const wall = new THREE.Mesh(new THREE.BoxGeometry(22, 2.8, 0.5), lam("#f2e3cd", 0.96));
  wall.position.set(0, 1.4, -7.5);
  group.add(wall);
  for (const [px, pz, sc] of [[-5.6, -5.8, 0.9], [5.8, -5.6, 0.95]] as const) {
    const p = makePalmTree(sc);
    p.root.position.set(px, 0, pz);
    group.add(p.root);
  }
  // Striped Beach Umbrella, Deck Lounger Chair & Courtyard Lifebuoy
  const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 8), lam("#f2eadc", 0.95));
  umbPole.position.set(-4.2, 1.35, -3.8);
  const umbTop = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.65, 12), lam("#e85242", 0.95));
  umbTop.position.set(-4.2, 2.65, -3.8);
  const loungerBed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.78), lam("#f4efe4", 0.96));
  loungerBed.position.set(-4.0, 0.36, -3.4);
  const loungerBack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.76), lam("#2a98d4", 0.96));
  loungerBack.position.set(-4.65, 0.66, -3.4);
  loungerBack.rotation.z = -0.65;
  const lifebuoy = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.10, 10, 18), lam("#e84838", 0.96));
  lifebuoy.position.set(1.6, 1.55, -7.18);
  group.add(umbPole, umbTop, loungerBed, loungerBack, lifebuoy);

  // Cutaway Pool Basin (5.8 x 4.2 x 2.3 m)
  const tileMat = lam(poolTileHD(4, 2), 0.96);
  const poolFloor = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.24, 4.4), tileMat);
  poolFloor.position.set(0, -2.05, 0);
  const poolBack = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.15, 0.25), tileMat);
  poolBack.position.set(0, -1.0, -2.1);
  const poolSideL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.15, 4.4), tileMat);
  poolSideL.position.set(-2.9, -1.0, 0);
  const poolSideR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.15, 4.4), tileMat);
  poolSideR.position.set(2.9, -1.0, 0);
  group.add(poolFloor, poolBack, poolSideL, poolSideR);

  // Pool Coping Rim
  const copingMat = lam("#f5efe4", 0.96);
  const copeBack = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 0.48), copingMat);
  copeBack.position.set(0, 0.08, -2.18);
  const copeL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 4.5), copingMat);
  copeL.position.set(-3.0, 0.08, 0);
  const copeR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 4.5), copingMat);
  copeR.position.set(3.0, 0.08, 0);
  group.add(copeBack, copeL, copeR);

  // Chrome Pool Ladder
  const chrome = phong("#dde6f0", 1.0, 80);
  for (const lx of [1.85, 2.35]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.85, 8), chrome);
    rail.position.set(lx, -0.35, -1.85);
    group.add(rail);
  }

  // Translucent Sparkling Pool Water Volume (front cutaway cross-section visible!)
  const waterBlock = new THREE.Mesh(
    new THREE.BoxGeometry(5.55, 1.75, 4.0),
    new THREE.MeshPhongMaterial({
      color: "#2ac5f0",
      emissive: "#0d5b82",
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      shininess: 85,
      specular: "#ffffff",
    })
  );
  waterBlock.position.set(0, -1.05, 0.05);
  waterBlock.renderOrder = 2;
  setNoInk(waterBlock);
  group.add(waterBlock);

  // Front glass cutaway frame
  const frontGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.05),
    new THREE.MeshBasicMaterial({ color: "#9eeeff", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
  );
  frontGlass.position.set(0, -0.98, 2.08);
  frontGlass.renderOrder = 3;
  setNoInk(frontGlass);
  group.add(frontGlass);

  // Striped Beach Ball (r = 0.44 m)
  const beachBall = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), phong(beachBallHD(), 1.04, 60));
  beachBall.position.set(0, 0.3, 0);
  group.add(beachBall);

  // Articulated Cartoon Pushing Arm + Cuff + Gloved Multi-Finger Hand pressing Beach Ball
  const pushHand = new THREE.Group();
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 2.1, 12), lam("#2c7c94", 0.96));
  arm.position.set(0, 1.48, 0);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.14, 12), lam("#f4efe4", 0.98));
  cuff.position.set(0, 0.66, 0);
  const gloveMat = lam("#ffffff", 1.0);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), gloveMat);
  palm.scale.set(1.25, 0.55, 1.15);
  palm.position.set(0, 0.48, 0);
  pushHand.add(arm, cuff, palm);
  for (let fIdx = 0; fIdx < 4; fIdx++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 4, 8), gloveMat);
    finger.position.set(-0.12 + fIdx * 0.08, 0.39, 0.14);
    finger.rotation.x = 0.65;
    pushHand.add(finger);
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.13, 4, 8), gloveMat);
  thumb.position.set(-0.18, 0.42, 0.02);
  thumb.rotation.z = -0.55;
  pushHand.add(thumb);
  pushHand.position.set(0, 0.3, 0);
  group.add(pushHand);

  // Upward Archimedes Buoyancy Force Arrows under Beach Ball
  const forceArrows = new THREE.Group();
  const fMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.9, 2.2), toneMapped: false });
  for (const [ax, az] of [[-0.55, 0], [0, 0.45], [0.55, 0]] as const) {
    const ar = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.55, 8), fMat);
    const hd = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 10), fMat);
    hd.position.y = 0.38;
    ar.add(sh, hd);
    ar.position.set(ax, -0.82, az);
    setNoInk(ar);
    forceArrows.add(ar);
  }
  group.add(forceArrows);

  // Displaced bubble ring around beach ball
  const bubbleRing = new THREE.Group();
  const bMat = new THREE.MeshBasicMaterial({ color: "#e4fcff", transparent: true, opacity: 0.78 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.02, 8, 6), bMat);
    b.position.set(Math.cos(a) * 0.55, (i % 3) * 0.14, Math.sin(a) * 0.55);
    setNoInk(b);
    bubbleRing.add(b);
  }
  group.add(bubbleRing);

  enableShadows(group, true, true);
  return { group, beachBall, pushHand, waterBlock, forceArrows, bubbleRing };
}

export interface OfficeRig {
  group: THREE.Group;
  stampGroup: THREE.Group;
  patentPaper: THREE.Mesh;
  patentCleanTex: THREE.CanvasTexture;
  patentRejectedTex: THREE.CanvasTexture;
  comicBook: THREE.Group;
  inkSplash: THREE.Mesh;
}

export function buildPatentOffice(): OfficeRig {
  const group = new THREE.Group();
  group.position.set(...OFFICE_ORIGIN);

  // Warm wood-paneled room walls & floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9, 0.2, 8), lam(planksHD("office_floor", 4, 4, false), 0.94));
  floor.position.set(0, -0.1, 0);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9, 4.6, 0.3), lam("#54434c", 0.94));
  backWall.position.set(0, 2.2, -3.2);
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(9, 1.3, 0.36), lam("#4a2d24", 0.94));
  wainscot.position.set(0, 0.65, -3.18);
  group.add(floor, backWall, wainscot);

  // Framed Blueprint on Back Wall + Filing Cabinets
  const bpFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.25, 0.08), lam("#3c241b", 0.95));
  bpFrame.position.set(-1.7, 2.2, -3.0);
  const bpArt = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.12), unlitSign(blueprintHD(), 0.92));
  bpArt.position.set(-1.7, 2.2, -2.95);
  setNoInk(bpArt);
  group.add(bpFrame, bpArt);

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.75), lam("#646f7c", 0.92));
  cabinet.position.set(2.1, 0.92, -2.5);
  group.add(cabinet);

  // Wall Patent Bookshelf with Colored Legal Volumes
  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.34), lam("#4a2d24", 0.94));
  shelfFrame.position.set(0.25, 2.0, -2.98);
  group.add(shelfFrame);
  const bookCols = ["#c84434", "#285886", "#2a7c58", "#d6a03c", "#6c487c"];
  for (let b = 0; b < 9; b++) {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34 + (b % 3) * 0.04, 0.24), lam(bookCols[b % bookCols.length], 0.95));
    bk.position.set(-0.34 + b * 0.13, 1.68, -2.86);
    group.add(bk);
  }

  // Mahogany Executive Desk
  const deskMat = phong(woodMahoganyHD(), 0.96, 42);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.25), deskMat);
  deskTop.position.set(0, 0.84, 0.1);
  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.82, 1.05), deskMat);
  deskBody.position.set(0, 0.41, 0.1);
  group.add(deskTop, deskBody);

  // Vintage Rotary Desk Telephone on Right Rear Corner
  const phoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.24), phong("#242028", 0.95, 65));
  phoneBase.position.set(0.88, 0.96, -0.22);
  const phoneHandset = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 8), phong("#242028", 0.95, 65));
  phoneHandset.rotation.z = Math.PI / 2;
  phoneHandset.position.set(0.88, 1.06, -0.22);
  group.add(phoneBase, phoneHandset);

  // Brass "PATENT OFFICE" nameplate mounted flush on front mahogany apron (below desktop view!)
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.16),
    unlitSign(bannerSignHD("patent_plaque", "PATENT OFFICE", "", "#2a201e", "#f0c652"), 0.95)
  );
  plaque.position.set(0, 0.66, 0.635);
  setNoInk(plaque);
  group.add(plaque);

  // Green Banker's Lamp on Desk (casting real warm light pool!)
  const brass = phong("#e0b248", 0.96, 75);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.08, 12), brass);
  lampBase.position.set(-0.92, 0.94, -0.25);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.56, 8), brass);
  lampStem.position.set(-0.92, 1.22, -0.25);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.36, 12), lam("#259258", 1.0));
  lampShade.rotation.z = Math.PI / 2;
  lampShade.position.set(-0.88, 1.48, -0.25);
  const lampGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.45, 0.72), toneMapped: false })
  );
  lampGlow.position.set(-0.88, 1.44, -0.25);
  setNoInk(lampGlow);
  group.add(lampBase, lampStem, lampShade, lampGlow);

  // Rolled Blueprint Cylinder + Ink Pad
  const bpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.52, 12), lam(blueprintHD(), 0.95));
  bpRoll.rotation.z = Math.PI / 2;
  bpRoll.rotation.y = 0.32;
  bpRoll.position.set(-0.62, 0.96, 0.25);
  const inkPad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.16), lam("#b82424", 0.95));
  inkPad.position.set(-0.48, 0.93, -0.1);
  group.add(bpRoll, inkPad);

  // Patent Application Document (swaps texture cleanly on impact!)
  const patentCleanTex = patentDocHD(false);
  const patentRejectedTex = patentDocHD(true);
  const patentPaper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.62),
    new THREE.MeshLambertMaterial({ map: patentCleanTex })
  );
  patentPaper.rotation.x = -Math.PI / 2;
  patentPaper.rotation.z = 0.06;
  patentPaper.position.set(-0.14, 0.908, 0.16);
  group.add(patentPaper);

  // Wooden "REJECTED" Rubber Stamp
  const stampGroup = new THREE.Group();
  const stampBlock = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.12), lam("#a65a34", 0.95));
  const stampPad = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.025, 0.11), lam("#c82626", 0.95));
  stampPad.position.y = -0.045;
  const stampHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.025, 0.20, 10), lam("#8e4826", 0.95));
  stampHandle.position.y = 0.12;
  const stampKnob = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), lam("#8e4826", 0.95));
  stampKnob.position.y = 0.22;
  stampGroup.add(stampBlock, stampPad, stampHandle, stampKnob);
  stampGroup.position.set(-0.14, 1.38, 0.16);
  stampGroup.rotation.y = -0.18;
  group.add(stampGroup);

  const inkSplash = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.55),
    new THREE.MeshBasicMaterial({ map: starFxTex("#e63232"), transparent: true, opacity: 0.9, depthWrite: false })
  );
  inkSplash.rotation.x = -Math.PI / 2;
  inkSplash.position.set(-0.14, 0.92, 0.16);
  inkSplash.visible = false;
  setNoInk(inkSplash);
  group.add(inkSplash);

  // Open 1949 Vintage Comic Book Spread propped gently on mahogany stand so artwork faces camera crisply!
  const comicBook = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.025, 0.54), lam("#c83e2b", 0.95));
  const pages = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.50),
    new THREE.MeshBasicMaterial({ map: comicBookHD(), side: THREE.DoubleSide })
  );
  pages.rotation.x = -Math.PI / 2;
  pages.position.y = 0.018;
  setNoInk(pages);
  comicBook.add(cover, pages);
  comicBook.position.set(0.42, 0.97, 0.14);
  comicBook.rotation.set(0.28, -0.10, 0);
  group.add(comicBook);

  enableShadows(group, true, true);
  return { group, stampGroup, patentPaper, patentCleanTex, patentRejectedTex, comicBook, inkSplash };
}

import * as THREE from "three";
import { NOINK } from "./ink";
import {
  asphaltStreetHD,
  barberPoleHD,
  barberTileHD,
  barberWallHD,
  brickShopHD,
  cashBillHD,
  clockFaceHD,
  cloudHD,
  glowSpriteTex,
  grassLawnHD,
  leatherTuftHD,
  magazineHD,
  marbleCounterHD,
  oakWoodHD,
  posterRazorHD,
  posterScissorsHD,
  sidewalkHD,
  starFxTex,
  stripedAwningHD,
} from "./paint";
import { twoTone, unlitSign } from "./shade";

const TAU = Math.PI * 2;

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
  shininess = 42,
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
    uZenith: { value: new THREE.Color("#174b94") },
    uMid: { value: new THREE.Color("#3b88d6") },
    uHor: { value: new THREE.Color("#a6d2f5") },
    uHaze: { value: new THREE.Color("#cfe4f7") },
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
        col = mix(col, uSunCol, pow(sunDot, 22.0) * 0.28);
        gl_FragColor = vec4(untone(col), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(240, 48, 32), mat);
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
    { pos: [-24, 17, 52], w: 22, h: 9.5, spd: 0.0, seed: 101 },
    { pos: [14, 21, 58], w: 26, h: 11, spd: 0.0, seed: 202 },
    { pos: [44, 18, 42], w: 24, h: 10, spd: 0.0, seed: 303 },
    { pos: [-40, 20, 34], w: 24, h: 10, spd: 0.0, seed: 404 },
    { pos: [0, 19, -58], w: 24, h: 10, spd: 0.0, seed: 505 },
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

function makePottedPlant(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * scale, 0.14 * scale, 0.30 * scale, 14), lam("#c8683e"));
  pot.position.y = 0.15 * scale;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21 * scale, 0.20 * scale, 0.06 * scale, 14), lam("#d8784c"));
  rim.position.y = 0.29 * scale;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * scale, 0.17 * scale, 0.02 * scale, 12), lam("#593a24"));
  soil.position.y = 0.31 * scale;
  g.add(pot, rim, soil);

  const leafMat = lam("#4ca848");
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * scale, 0.018 * scale, 0.36 * scale, 8), lam("#3d8236"));
    stem.position.set(Math.cos(a) * 0.07 * scale, 0.44 * scale, Math.sin(a) * 0.07 * scale);
    stem.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 10, 8), leafMat);
    leaf.scale.set(1.25, 0.18, 0.78);
    leaf.position.set(Math.cos(a) * 0.19 * scale, 0.56 * scale + (i % 2) * 0.07 * scale, Math.sin(a) * 0.19 * scale);
    leaf.rotation.set(0.25, -a, 0.15);
    g.add(stem, leaf);
  }
  return g;
}

function makeStylizedTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 2.2 * scale, 10), lam("#784828"));
  trunk.position.y = 1.1 * scale;
  g.add(trunk);

  const cols = ["#6cb33a", "#7bc444", "#589c30"];
  const puffs: Array<[number, number, number, number]> = [
    [0, 2.75, 0, 1.35],
    [-0.82, 2.35, 0.45, 0.95],
    [0.82, 2.40, -0.35, 0.98],
    [0.2, 2.55, 0.78, 0.88],
    [-0.22, 3.35, -0.22, 0.92],
  ];
  puffs.forEach(([px, py, pz, r], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 14, 12), lam(cols[i % cols.length]));
    m.position.set(px * scale, py * scale, pz * scale);
    g.add(m);
  });
  enableShadows(g, true, true);
  return g;
}

function makeBarberChair(): { root: THREE.Group; seatPivot: THREE.Group; pedal: THREE.Mesh } {
  const root = new THREE.Group();
  const chrome = phong("#dce4ee", 1.0, 68);
  const darkMetal = phong("#363d4c", 1.0, 42);
  const leather = phong(leatherTuftHD(), 1.0, 30);

  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.04, 24), chrome);
  basePlate.position.y = 0.02;
  const rubberRing = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.39, 0.015, 24), darkMetal);
  rubberRing.position.y = 0.008;
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.40, 16), chrome);
  column.position.y = 0.22;

  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.28), chrome);
  pedal.position.set(0.24, 0.15, 0.12);
  pedal.rotation.x = 0.2;
  root.add(basePlate, rubberRing, column, pedal);

  const seatPivot = new THREE.Group();
  seatPivot.position.set(0, 0.35, 0);

  // Sleek shallower cushion pushed back (+0.08 local Z -> front edge -0.08) so seated character sits IN the chair without leg clipping!
  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.32), leather);
  seatCushion.position.set(0, 0.055, 0.08);
  const seatPan = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.035, 0.34), chrome);
  seatPan.position.set(0, 0.01, 0.08);

  // Compact tufted backrest & low headrest (strictly behind seated shoulders/neck!)
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.40, 0.10), leather);
  backRest.position.set(0, 0.28, 0.26);
  backRest.rotation.x = -0.10;
  const backChrome = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.03), chrome);
  backChrome.position.set(0, 0.28, 0.31);
  backChrome.rotation.x = -0.10;

  const hrPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 8), chrome);
  hrPost.position.set(0, 0.51, 0.28);
  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.08), leather);
  headrest.position.set(0, 0.57, 0.28);

  // Set-back armrests (wide & tucked behind front knees/legs)
  for (const sx of [-0.35, 0.35]) {
    const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.19, 10), chrome);
    postF.position.set(sx, 0.11, -0.04);
    const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.19, 10), chrome);
    postB.position.set(sx, 0.11, 0.18);
    const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.048, 0.24), leather);
    armPad.position.set(sx, 0.21, 0.08);
    seatPivot.add(postF, postB, armPad);
  }

  // Footrest tucked neatly beneath hanging shoes without piercing card plane!
  const footArmL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.032), chrome);
  footArmL.position.set(-0.18, -0.12, -0.14);
  footArmL.rotation.x = 0.24;
  const footArmR = footArmL.clone();
  footArmR.position.x = 0.18;
  const footPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.028, 0.14), chrome);
  footPlate.position.set(0, -0.22, -0.19);

  seatPivot.add(seatCushion, seatPan, backRest, backChrome, hrPost, headrest, footArmL, footArmR, footPlate);
  root.add(seatPivot);
  enableShadows(root, true, true);
  return { root, seatPivot, pedal };
}

function makeVanityStation(includeInteractiveClippers: boolean): {
  group: THREE.Group;
  dockClippers: THREE.Group | null;
} {
  const g = new THREE.Group();
  const woodMat = lam(oakWoodHD(2, 1));
  const marbleMat = phong(marbleCounterHD(), 1.0, 48);
  const chromeMat = phong("#dfe5ee", 1.0, 72);
  const brassMat = phong("#dfb44c", 1.0, 62);

  // Slimmer counter body & 6 paneled drawers tucked tightly against mirror wall
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.84, 0.48), woodMat);
  cabinet.position.set(0, 0.42, 0);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.06, 0.52), marbleMat);
  counterTop.position.set(0, 0.87, 0.02);
  g.add(cabinet, counterTop);

  for (const dx of [-0.92, 0, 0.92]) {
    for (const dy of [0.64, 0.34]) {
      const dr = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.04), lam("#8e5226"));
      dr.position.set(dx, dy, 0.25);
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.04), brassMat);
      pull.position.set(0, 0, 0.025);
      dr.add(pull);
      g.add(dr);
    }
  }

  // Left: Blue Barbicide glass jar with floating comb + colorful pomade/tonic bottles
  const jarGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.070, 0.070, 0.22, 16),
    phong("#36a6e6", 1.0, 72, { transparent: true, opacity: 0.78 })
  );
  jarGlass.position.set(-1.18, 1.01, 0.05);
  setNoInk(jarGlass);
  const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 16), chromeMat);
  jarLid.position.set(-1.18, 1.13, 0.05);
  const combStick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 0.01), lam("#2c3444"));
  combStick.position.set(-1.18, 1.04, 0.05);
  combStick.rotation.z = 0.22;
  g.add(jarGlass, jarLid, combStick);

  const bottleSpecs: Array<[number, string, number]> = [
    [-0.98, "#e24844", 0.22],
    [-0.84, "#42a86e", 0.18],
    [-0.70, "#e6a43c", 0.15],
  ];
  for (const [bx, col, bh] of bottleSpecs) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.050, bh, 12), phong(col, 1.0, 56));
    b.position.set(bx, 0.90 + bh * 0.5, -0.06);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.04, 10), brassMat);
    cap.position.set(bx, 0.90 + bh + 0.02, -0.06);
    g.add(b, cap);
  }

  // Spray bottle & talcum brush
  const sprayBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.18, 12), phong("#3894c8", 1.0, 48));
  sprayBody.position.set(-0.54, 0.99, 0.08);
  const sprayNoz = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.04, 0.04), lam("#faf6ea"));
  sprayNoz.position.set(-0.52, 1.11, 0.08);
  g.add(sprayBody, sprayNoz);

  // Right: Hot towel warmer & stacked rolled towels
  const warmer = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.26), chromeMat);
  warmer.position.set(1.08, 1.03, -0.04);
  const wDoor = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.17, 0.04), lam("#2a3444"));
  wDoor.position.set(1.08, 1.03, 0.08);
  g.add(warmer, wDoor);
  for (let i = 0; i < 3; i++) {
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.20, 12), lam("#fbf7ee"));
    tw.rotation.x = Math.PI / 2;
    tw.position.set(1.00 + (i % 2) * 0.10, 1.20 + (i === 2 ? 0.065 : 0), -0.02);
    g.add(tw);
  }

  // Clipper charging dock + LED
  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.15), lam("#2e3442"));
  dock.position.set(0.72, 0.93, 0.08);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), new THREE.MeshBasicMaterial({ color: "#4dff6a" }));
  led.position.set(0.72, 0.96, 0.14);
  g.add(dock, led);

  let dockClippers: THREE.Group | null = null;
  if (includeInteractiveClippers) {
    dockClippers = make3DClippers();
    dockClippers.position.set(0.72, 0.99, 0.08);
    dockClippers.rotation.set(-0.35, -0.2, 0);
    g.add(dockClippers);
  }

  enableShadows(g, true, true);
  return { group: g, dockClippers };
}

export function make3DClippers(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.20, 0.052), phong("#d83e38", 1.0, 56));
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.09, 0.055), lam("#2c3342"));
  grip.position.y = -0.03;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.045, 0.025), phong("#dce4f0", 1.0, 76));
  blade.position.set(0, 0.115, 0.01);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: "#4eff72" }));
  led.position.set(0, 0.04, 0.028);
  g.add(body, grip, blade, led);
  return g;
}

function makeParkedCar(paintCol: string): THREE.Group {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.62, 1.74), phong(paintCol, 1.0, 48));
  body.position.y = 0.56;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.56, 1.48), phong("#fbf4e4", 1.0, 38));
  cabin.position.set(-0.1, 1.12, 0);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.42, 1.50),
    new THREE.MeshBasicMaterial({ color: "#9fd4ee", transparent: true, opacity: 0.45 })
  );
  glass.position.set(-0.1, 1.12, 0);
  setNoInk(glass);
  car.add(body, cabin, glass);
  for (const [wx, wz] of [[-1.15, 0.86], [1.15, 0.86], [-1.15, -0.86], [1.15, -0.86]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), lam("#384052"));
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.32, wz);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12), phong("#e0e6f0", 1.0, 64));
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.32, wz);
    car.add(w, hub);
  }
  enableShadows(car, true, true);
  return car;
}

export interface GlassShardSpec {
  mesh: THREE.Mesh;
  x0: number;
  y0: number;
  z0: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
}

export interface HairTuftSpec {
  mesh: THREE.Mesh;
  seed: number;
  dx: number;
  dy: number;
  dz: number;
}

export interface TearDropSpec {
  mesh: THREE.Mesh;
  side: -1 | 1;
  phase: number;
}

export interface BarberWorldRig {
  group: THREE.Group;
  chairBase: THREE.Group;
  chairPivot: THREE.Group;
  chairPedal: THREE.Mesh;
  mirrorChairBase: THREE.Group;
  mirrorChairPivot: THREE.Group;
  dockClippers: THREE.Group | null;
  wallApron: THREE.Group;
  shopDoorPivot: THREE.Group;
  shopBellPivot: THREE.Group;
  barberPoleTex: THREE.CanvasTexture;
  awningPivot: THREE.Group;
  windowGlassIntact: THREE.Mesh;
  windowJaggedRim: THREE.Group;
  glassShards: GlassShardSpec[];
  hairTufts: HairTuftSpec[];
  tearDrops: TearDropSpec[];
  heldClippers: THREE.Group;
  handMirror: THREE.Group;
  cashBill: THREE.Mesh;
  walletGroup: THREE.Group;
  godCrown: THREE.Group;
  godSunburst: THREE.Mesh;
  clockHour: THREE.Mesh;
  clockMin: THREE.Mesh;
  sconceHalos: THREE.Mesh[];
  sunbeams: THREE.Mesh[];
}

export function buildBarberWorld(): BarberWorldRig {
  const group = new THREE.Group();

  // ==================== 1. MAIN BARBERSHOP INTERIOR (X: -4.8..+4.8, Z: -4.0..+5.2, H=4.4) ====================
  const sw = 9.6;
  const sd = 9.2;
  const sh = 4.4;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), phong(barberTileHD(5, 5), 1.0, 28));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.6);
  floor.receiveShadow = true;
  group.add(floor);

  // Slate-blue anti-fatigue barber chair mat
  const chairMat = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.14, 0.014, 32), lam("#4c5464"));
  chairMat.position.set(0, 0.007, -2.15);
  chairMat.receiveShadow = true;
  group.add(chairMat);

  // Ceiling (castShadow = false so sunlight pours unobstructed through storefront windows)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), lam("#f6dfaa"));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, sh, 0.6);
  ceil.castShadow = false;
  group.add(ceil);

  const ceilingBeams: THREE.Mesh[] = [];
  for (const bz of [-2.2, 0.6, 3.2]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.18, 0.24), lam("#6e3e22"));
    beam.position.set(0, sh - 0.09, bz);
    beam.castShadow = false;
    ceilingBeams.push(beam);
    group.add(beam);
  }

  // Hanging brass & milk-glass pendant lamps
  const sconceHalos: THREE.Mesh[] = [];
  for (const [lx, lz] of [[0, -2.15], [-2.8, -1.8], [0, 1.6], [1.8, 3.5]] as const) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 8), phong("#dfb44c", 1.0, 64));
    rod.position.set(lx, sh - 0.36, lz);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.20, 16, 1, true), phong("#306874", 1.0, 42, { side: THREE.DoubleSide }));
    shade.position.set(lx, sh - 0.74, lz);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshBasicMaterial({ color: "#fff6cc" }));
    bulb.position.set(lx, sh - 0.80, lz);
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({ map: glowSpriteTex("255,232,160"), transparent: true, depthWrite: false, opacity: 0.45 })
    );
    setNoInk(halo);
    halo.position.set(lx, sh - 0.80, lz);
    sconceHalos.push(halo);
    group.add(rod, shade, bulb, halo);
  }

  // Side walls (X = -4.8 and X = +4.8)
  const sideWallL = new THREE.Mesh(new THREE.BoxGeometry(0.24, sh, sd), lam(barberWallHD(3, 1)));
  sideWallL.position.set(-4.92, sh * 0.5, 0.6);
  sideWallL.receiveShadow = true;
  const sideWallR = new THREE.Mesh(new THREE.BoxGeometry(0.24, sh, sd), lam(barberWallHD(3, 1)));
  sideWallR.position.set(+4.92, sh * 0.5, 0.6);
  sideWallR.receiveShadow = true;
  group.add(sideWallL, sideWallR);

  // ==================== 2. MIRROR WALL (Z = -4.0) + LIVE VIRTUAL MIRROR CHAMBER (Z < -4.0) ====================
  // Opening aperture: X in [-1.55..+1.55], Y in [0.92..3.10]
  const mwL = new THREE.Mesh(new THREE.BoxGeometry(3.25, sh, 0.24), lam(barberWallHD(1, 1)));
  mwL.position.set(-3.175, sh * 0.5, -4.12);
  const mwR = new THREE.Mesh(new THREE.BoxGeometry(3.25, sh, 0.24), lam(barberWallHD(1, 1)));
  mwR.position.set(+3.175, sh * 0.5, -4.12);
  const mwBot = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.94, 0.24), lam("#6e3e22"));
  mwBot.position.set(0, 0.47, -4.12);
  const mwTop = new THREE.Mesh(new THREE.BoxGeometry(3.14, sh - 3.10, 0.24), lam(barberWallHD(1, 1)));
  mwTop.position.set(0, 3.10 + (sh - 3.10) * 0.5, -4.12);
  group.add(mwL, mwR, mwBot, mwTop);

  // Ornate Walnut & Brass Mirror Frame around Z = -4.0
  const mFrameMat = lam("#6a381c");
  const mBrassMat = phong("#e6bd56", 1.0, 66);
  const mfTop = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.16, 0.16), mFrameMat);
  mfTop.position.set(0, 3.12, -4.00);
  const mfBot = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.12, 0.16), mFrameMat);
  mfBot.position.set(0, 0.92, -4.00);
  const mfL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.30, 0.16), mFrameMat);
  mfL.position.set(-1.58, 2.02, -4.00);
  const mfR = mfL.clone();
  mfR.position.x = +1.58;
  const mbTop = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.05, 0.18), mBrassMat);
  mbTop.position.set(0, 3.04, -3.99);
  const mbBot = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.05, 0.18), mBrassMat);
  mbBot.position.set(0, 0.98, -3.99);
  group.add(mfTop, mfBot, mfL, mfR, mbTop, mbBot);

  // Subtle mirror glass reflection sheen across aperture (NOINK, transparent, zero occlusion)
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.06, 2.08),
    new THREE.MeshBasicMaterial({ color: "#d8f2ff", transparent: true, opacity: 0.06, depthWrite: false })
  );
  mirrorGlass.position.set(0, 2.01, -3.98);
  setNoInk(mirrorGlass);
  group.add(mirrorGlass);

  // Diagonal subtle specular mirror reflection glint bars
  for (const gx of [-1.05, -0.82, 0.95]) {
    const glint = new THREE.Mesh(
      new THREE.PlaneGeometry(gx === -0.82 ? 0.05 : 0.12, 1.90),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.075, depthWrite: false })
    );
    glint.position.set(gx, 2.01, -3.975);
    glint.rotation.z = -0.32;
    setNoInk(glint);
    group.add(glint);
  }

  // Brass wall sconces flanking mirror
  for (const sx of [-2.02, +2.02]) {
    const scBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), mBrassMat);
    scBase.rotation.x = Math.PI / 2;
    scBase.position.set(sx, 2.15, -3.96);
    const scGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), new THREE.MeshBasicMaterial({ color: "#fff6d2" }));
    scGlobe.position.set(sx, 2.24, -3.86);
    const scHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.65),
      new THREE.MeshBasicMaterial({ map: glowSpriteTex("255,228,150"), transparent: true, depthWrite: false, opacity: 0.42 })
    );
    setNoInk(scHalo);
    scHalo.position.set(sx, 2.24, -3.85);
    sconceHalos.push(scHalo);
    group.add(scBase, scGlobe, scHalo);
  }

  // Real Vanity Counter tucked tightly against mirror wall at Z = -3.76
  const realStation = makeVanityStation(true);
  realStation.group.position.set(0, 0, -3.76);
  group.add(realStation.group);

  // Hanging Barber Apron on right wall hook (visible until Hero puts it on in Step 3!)
  const wallApron = new THREE.Group();
  wallApron.position.set(2.25, 1.48, -3.92);
  const hookPeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), mBrassMat);
  hookPeg.rotation.x = Math.PI / 2;
  hookPeg.position.set(0, 0.34, 0.02);
  const apronBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.03), lam(stripedAwningHD(2, "#5ab4c4", "#fbf7ee")));
  apronBody.position.set(0, 0, 0.04);
  const apronPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.04), lam("#fbf7ee"));
  apronPocket.position.set(0, -0.10, 0.05);
  wallApron.add(hookPeg, apronBody, apronPocket);
  group.add(wallApron);

  // VIRTUAL MIRROR CHAMBER (Z = -4.24 .. -13.2, exact Z reflection of the shop: z' = -8.0 - z)
  const mirrorRoom = new THREE.Group();
  const mFloor = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), phong(barberTileHD(5, 5), 1.0, 24));
  mFloor.rotation.x = -Math.PI / 2;
  mFloor.position.set(0, 0, -8.6);
  mFloor.receiveShadow = true;
  const mCeil = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), lam("#efe4cc"));
  mCeil.rotation.x = Math.PI / 2;
  mCeil.position.set(0, sh, -8.6);
  const mWallL = new THREE.Mesh(new THREE.BoxGeometry(0.24, sh, sd), lam(barberWallHD(3, 1)));
  mWallL.position.set(-4.92, sh * 0.5, -8.6);
  const mWallR = new THREE.Mesh(new THREE.BoxGeometry(0.24, sh, sd), lam(barberWallHD(3, 1)));
  mWallR.position.set(+4.92, sh * 0.5, -8.6);
  // Mirrored counter at z' = -8.0 - (-3.76) = -4.24 (rotated PI so drawers face -Z into mirror room, counter top aligns!)
  const mirrorStation = makeVanityStation(false);
  mirrorStation.group.position.set(0, 0, -4.24);
  mirrorStation.group.rotation.y = Math.PI;
  // Mirrored back storefront wall & sunny sky glow at z' = -8.0 - 5.2 = -13.2
  const mBackWallL = new THREE.Mesh(new THREE.BoxGeometry(2.7, sh, 0.24), lam(barberWallHD(1, 1)));
  mBackWallL.position.set(-3.45, sh * 0.5, -13.2);
  const mBackWallR = new THREE.Mesh(new THREE.BoxGeometry(2.7, sh, 0.24), lam(barberWallHD(1, 1)));
  mBackWallR.position.set(+3.45, sh * 0.5, -13.2);
  const mBackKnee = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.80, 0.24), lam("#6e3e22"));
  mBackKnee.position.set(0, 0.40, -13.2);
  const mBackHead = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.05, 0.24), lam(barberWallHD(2, 1)));
  mBackHead.position.set(0, 3.88, -13.2);
  // Richer sunlit neighborhood + layered clouds backdrop behind mirrored storefront window!
  const mSkyFill = new THREE.Mesh(
    new THREE.PlaneGeometry(8.4, 4.8),
    new THREE.MeshBasicMaterial({ color: "#62b2f2" })
  );
  mSkyFill.position.set(0, 2.35, -14.8);
  setNoInk(mSkyFill);
  const mSkyGreen = new THREE.Mesh(
    new THREE.PlaneGeometry(8.4, 1.4),
    new THREE.MeshBasicMaterial({ color: "#7ec468" })
  );
  mSkyGreen.position.set(0, 0.85, -14.7);
  setNoInk(mSkyGreen);
  const mCloud1 = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 2.2),
    new THREE.MeshBasicMaterial({
      map: cloudHD(888, { lit: "#ffffff", mid: "#e4f2ff", shade: "#c2e0fa" }),
      transparent: true,
      depthWrite: false,
    })
  );
  mCloud1.position.set(-1.35, 2.65, -14.5);
  setNoInk(mCloud1);
  const mCloud2 = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.0),
    new THREE.MeshBasicMaterial({
      map: cloudHD(991, { lit: "#ffffff", mid: "#e4f2ff", shade: "#c2e0fa" }),
      transparent: true,
      depthWrite: false,
    })
  );
  mCloud2.position.set(+1.55, 2.35, -14.3);
  setNoInk(mCloud2);
  const mCloud3 = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.6),
    new THREE.MeshBasicMaterial({
      map: cloudHD(773, { lit: "#ffffff", mid: "#e4f2ff", shade: "#c2e0fa" }),
      transparent: true,
      depthWrite: false,
    })
  );
  mCloud3.position.set(0.10, 2.95, -14.1);
  setNoInk(mCloud3);

  // Distant pastel neighborhood buildings & trees visible through the mirrored street window
  const mDistantGroup = new THREE.Group();
  const mDistCols = ["#e89c74", "#86bed4", "#ecc874", "#9ac490"];
  for (let i = 0; i < 4; i++) {
    const dbx = -2.4 + i * 1.65;
    const dbh = 1.6 + (i % 2) * 0.55;
    const db = new THREE.Mesh(new THREE.BoxGeometry(1.42, dbh, 0.6), lam(mDistCols[i]));
    db.position.set(dbx, 0.72 + dbh * 0.5, -14.05);
    const droof = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.14, 0.68), lam("#8a4b38"));
    droof.position.set(dbx, 0.72 + dbh + 0.07, -14.05);
    const dwin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.04), lam("#a6d6ee"));
    dwin.position.set(dbx, 0.72 + dbh * 0.55, -13.74);
    mDistantGroup.add(db, droof, dwin);
  }
  const mDistTreeL = makeStylizedTree(0.45);
  mDistTreeL.position.set(-1.55, 0.70, -13.65);
  const mDistTreeR = makeStylizedTree(0.42);
  mDistTreeR.position.set(+1.75, 0.70, -13.68);
  mDistantGroup.add(mDistTreeL, mDistTreeR);

  // Mirrored barber chair at (0, 0, -8.0 - (-2.15) = -5.85)
  const mirrorChairRig = makeBarberChair();
  mirrorChairRig.root.position.set(0, 0, -5.85);
  mirrorChairRig.seatPivot.rotation.y = Math.PI; // mirrored orientation!
  mirrorRoom.add(
    mFloor, mCeil, mWallL, mWallR, mirrorStation.group,
    mBackWallL, mBackWallR, mBackKnee, mBackHead,
    mSkyFill, mSkyGreen, mCloud1, mCloud2, mCloud3, mDistantGroup,
    mirrorChairRig.root
  );
  enableShadows(mirrorRoom, false, true); // never cast false shadows from mirror chamber!
  group.add(mirrorRoom);

  // ==================== 3. MAIN HYDRAULIC BARBER CHAIR & SIDE STAND ====================
  const chairRig = makeBarberChair();
  chairRig.root.position.set(0, 0, -2.15);
  group.add(chairRig.root);

  // Chrome rolling tool caddy placed cleanly on left shop aisle (never intruding under right-side lenses!)
  const caddy = new THREE.Group();
  caddy.position.set(-1.85, 0, -3.15);
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.04, 14), phong("#dce4ee", 1.0, 64));
  cBase.position.y = 0.02;
  const cPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 10), phong("#dce4ee", 1.0, 64));
  cPost.position.y = 0.41;
  const cTray = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.28), lam("#343c4c"));
  cTray.position.y = 0.80;
  const cScissors = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.05), phong("#e4ebf4", 1.0, 72));
  cScissors.position.set(-0.06, 0.83, 0.02);
  cScissors.rotation.y = 0.4;
  const cComb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.035), lam("#e24c44"));
  cComb.position.set(0.08, 0.83, -0.04);
  cComb.rotation.y = -0.2;
  caddy.add(cBase, cPost, cTray, cScissors, cComb);
  group.add(caddy);

  // ==================== 4. LEFT & RIGHT WALL FURNITURE, CLOCK & ART POSTERS ====================
  const makePoster = (tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number, ry: number) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), lam("#5c3218"));
    fr.position.set(x, y, z);
    fr.rotation.y = ry;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), unlitSign(tex, 0.94));
    face.position.set(0, 0, 0.035);
    fr.add(face);
    group.add(fr);
  };
  // Mirror wall flanking posters
  makePoster(posterScissorsHD(), -3.30, 2.15, -3.96, 1.05, 1.32, 0);
  makePoster(posterRazorHD(), +3.35, 2.15, -3.96, 1.05, 1.32, 0);
  // Left & Right side wall posters
  makePoster(posterRazorHD(), -4.76, 2.12, -1.60, 1.05, 1.32, Math.PI / 2);
  makePoster(posterScissorsHD(), -4.76, 2.12, +1.80, 1.05, 1.32, Math.PI / 2);
  makePoster(posterScissorsHD(), +4.76, 2.12, -1.60, 1.05, 1.32, -Math.PI / 2);

  // Analog Wall Clock on Left Wall (ZERO digits!)
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), phong("#c99842", 1.0, 56));
  clockRim.rotation.z = Math.PI / 2;
  clockRim.position.set(-4.76, 2.95, 0.10);
  const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), unlitSign(clockFaceHD(), 0.96));
  clockDial.rotation.y = Math.PI / 2;
  clockDial.position.set(-4.71, 2.95, 0.10);
  const clockHour = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.025), lam("#241726"));
  clockHour.position.set(-4.70, 2.95, 0.10);
  const clockMin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.018), lam("#e23a3a"));
  clockMin.position.set(-4.695, 2.95, 0.10);
  group.add(clockRim, clockDial, clockHour, clockMin);

  // Waiting Area Tufted Leather Bench (Left Wall: X = -4.22, Z = 0.8..3.2)
  const bench = new THREE.Group();
  bench.position.set(-4.22, 0, 1.85);
  const bSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 2.15), phong(leatherTuftHD(), 1.0, 28));
  bSeat.position.y = 0.42;
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 2.15), phong(leatherTuftHD(), 1.0, 28));
  bBack.position.set(-0.28, 0.72, 0);
  bench.add(bSeat, bBack);
  for (const bz of [-0.92, 0.92]) {
    for (const bx of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.38, 8), phong("#dce4ee", 1.0, 56));
      leg.position.set(bx, 0.19, bz);
      bench.add(leg);
    }
  }
  group.add(bench);

  // Waiting side table + magazines + potted plant
  const sTable = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.50, 0.56), lam("#8e5226"));
  sTable.position.set(-4.25, 0.25, 0.25);
  const mag1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.30), unlitSign(magazineHD("#e8644c"), 0.95));
  mag1.position.set(-4.24, 0.515, 0.26);
  mag1.rotation.y = 0.22;
  const mag2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.30), unlitSign(magazineHD("#3b84d6"), 0.95));
  mag2.position.set(-4.26, 0.540, 0.24);
  mag2.rotation.y = -0.15;
  const cornerPlantL = makePottedPlant(1.1);
  cornerPlantL.position.set(-4.10, 0, -3.45);
  const cornerPlantR = makePottedPlant(1.0);
  cornerPlantR.position.set(4.15, 0, -3.45);
  group.add(sTable, mag1, mag2, cornerPlantL, cornerPlantR);

  // Right Wall Supply Shelf & Coat Rack
  const rShelf = new THREE.Group();
  rShelf.position.set(4.42, 0, 0.65);
  const rsBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.0, 1.7), lam("#784422"));
  rsBody.position.y = 1.0;
  rShelf.add(rsBody);
  for (let i = 0; i < 4; i++) {
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.34), lam(i % 2 === 0 ? "#fbf7ee" : "#3a8490"));
    tw.position.set(-0.14, 1.35 + (i % 2) * 0.11, -0.42 + Math.floor(i / 2) * 0.45);
    rShelf.add(tw);
  }
  const rPlant = makePottedPlant(0.95);
  rPlant.position.set(4.25, 0, 2.45);
  group.add(rShelf, rPlant);

  // ==================== 5. STOREFRONT WINDOW & SHOP DOOR (Z = +5.2) ====================
  // Storefront Plate-Glass Window Opening: X in [-2.10..+2.10], Y in [0.78..3.35]
  // Entrance Door Opening: X in [+2.55..+3.95], Y in [0..2.72]
  const sfKnee = new THREE.Mesh(new THREE.BoxGeometry(4.40, 0.78, 0.28), lam("#6e3e22"));
  sfKnee.position.set(0, 0.39, 5.20);
  const sfHead = new THREE.Mesh(new THREE.BoxGeometry(4.40, sh - 3.35, 0.28), lam(barberWallHD(2, 1)));
  sfHead.position.set(0, 3.35 + (sh - 3.35) * 0.5, 5.20);
  const sfWallL = new THREE.Mesh(new THREE.BoxGeometry(2.70, sh, 0.28), lam(barberWallHD(1, 1)));
  sfWallL.position.set(-3.45, sh * 0.5, 5.20);
  const sfPierMid = new THREE.Mesh(new THREE.BoxGeometry(0.45, sh, 0.28), lam("#6e3e22"));
  sfPierMid.position.set(+2.325, sh * 0.5, 5.20);
  const sfDoorHead = new THREE.Mesh(new THREE.BoxGeometry(1.40, sh - 2.72, 0.28), lam(barberWallHD(1, 1)));
  sfDoorHead.position.set(+3.25, 2.72 + (sh - 2.72) * 0.5, 5.20);
  const sfWallR = new THREE.Mesh(new THREE.BoxGeometry(0.85, sh, 0.28), lam(barberWallHD(1, 1)));
  sfWallR.position.set(+4.375, sh * 0.5, 5.20);
  // Decorative colorful barbershop poster above left storefront wainscot (adds rich color!)
  const frontPoster = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.32, 0.04), unlitSign(posterScissorsHD(), 0.95));
  frontPoster.position.set(+1.35, 2.35, 5.04); // actually mounts on wall next to door? wait opening is X=-2.1..2.1! Place at X=-3.2!
  frontPoster.position.set(-3.25, 2.18, 5.04);
  const frontPosterFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.42, 0.03), lam("#4d2a16"));
  frontPosterFrame.position.set(-3.25, 2.18, 5.05);
  // Decorative colorful barbershop posters near storefront door + corner plant (visible during customer arrival!)
  const rSidePoster = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.44, 1.12), unlitSign(posterRazorHD(), 0.96));
  rSidePoster.position.set(4.65, 2.25, 3.65);
  const rSideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.56, 1.24), lam("#5a321a"));
  rSideFrame.position.set(4.67, 2.25, 3.65);
  const doorHeaderArt = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.92, 0.04), unlitSign(posterScissorsHD(), 0.96));
  doorHeaderArt.position.set(3.25, 3.55, 5.04);
  const doorHeaderFrame = new THREE.Mesh(new THREE.BoxGeometry(1.30, 1.04, 0.03), lam("#5a321a"));
  doorHeaderFrame.position.set(3.25, 3.55, 5.05);
  const doorPlant = makePottedPlant(0.95);
  doorPlant.position.set(2.35, 0, 4.70);
  group.add(
    sfKnee, sfHead, sfWallL, sfPierMid, sfDoorHead, sfWallR,
    frontPosterFrame, frontPoster, rSideFrame, rSidePoster,
    doorHeaderFrame, doorHeaderArt, doorPlant
  );

  // Mahogany window frame + wood mullions (cast shadows onto checkered floor!)
  const wfMat = lam("#5a321a");
  const wfSill = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.08, 0.36), wfMat);
  wfSill.position.set(0, 0.80, 5.20);
  const wfTop = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.08, 0.34), wfMat);
  wfTop.position.set(0, 3.33, 5.20);
  const wfMullL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.32), wfMat);
  wfMullL.position.set(-2.08, 2.06, 5.20);
  const wfMullR = wfMullL.clone();
  wfMullR.position.x = +2.08;
  const wfCrossH = new THREE.Mesh(new THREE.BoxGeometry(4.20, 0.06, 0.14), wfMat);
  wfCrossH.position.set(0, 2.68, 5.20);
  group.add(wfSill, wfTop, wfMullL, wfMullR, wfCrossH);

  // Intact Plate Glass Pane (hidden at windowCrash!)
  const windowGlassIntact = new THREE.Mesh(
    new THREE.PlaneGeometry(4.12, 2.48),
    new THREE.MeshBasicMaterial({ color: "#cbeeff", transparent: true, opacity: 0.19, side: THREE.DoubleSide })
  );
  windowGlassIntact.position.set(0, 2.06, 5.20);
  setNoInk(windowGlassIntact);
  group.add(windowGlassIntact);

  // Jagged broken glass shards along inner window frame (shown AFTER windowCrash!)
  const windowJaggedRim = new THREE.Group();
  windowJaggedRim.position.set(0, 2.06, 5.20);
  const shardMat = phong("#bfe8ff", 1.0, 84);
  const rimPts: Array<[number, number, number, number]> = [
    [-1.85, 0.95, 0.32, -0.4], [-1.55, 1.08, 0.28, 0.3], [+1.75, 0.98, 0.30, 0.5],
    [-1.88, -0.95, 0.35, 0.4], [+1.82, -0.92, 0.34, -0.3], [0.2, -1.06, 0.25, 0.2],
  ];
  for (const [sx, sy, sz, rot] of rimPts) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(sz * 0.55, sz * 1.4, 3), shardMat);
    spike.position.set(sx, sy, 0);
    spike.rotation.z = rot + (sy > 0 ? Math.PI : 0);
    windowJaggedRim.add(spike);
  }
  windowJaggedRim.visible = false;
  group.add(windowJaggedRim);

  // 14 Dynamic Shattering 3D Glass Shards (crisp stylized shards!)
  const glassShards: GlassShardSpec[] = [];
  for (let i = 0; i < 14; i++) {
    const w = 0.16 + (i % 4) * 0.045;
    const h = 0.21 + ((i * 3) % 4) * 0.055;
    const shMesh = new THREE.Mesh(new THREE.ConeGeometry(w, h, 3), shardMat);
    shMesh.scale.set(0.95, 0.95, 0.18);
    shMesh.visible = false;
    group.add(shMesh);
    const angle = (i / 14) * TAU + (i % 3) * 0.3;
    const rad = 0.85 + (i % 5) * 0.32;
    glassShards.push({
      mesh: shMesh,
      x0: Math.cos(angle) * rad,
      y0: 1.62 + Math.sin(angle) * rad * 0.55,
      z0: 5.20,
      vx: Math.cos(angle) * (1.2 + (i % 4) * 0.35),
      vy: Math.sin(angle) * 1.1 + 1.1,
      vz: 1.1 + (i % 4) * 0.35,
      rx: ((i % 4) + 1) * 5.2,
      ry: (((i + 2) % 4) + 1) * 4.8,
      rz: ((i % 3) + 1) * 6.0,
    });
  }

  // Shop Entrance Door (hinged at X = 3.95, Z = 5.20) + Brass Shop Bell
  const shopDoorPivot = new THREE.Group();
  shopDoorPivot.position.set(3.95, 0, 5.20);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.68, 0.08), lam("#8c4824"));
  doorPanel.position.set(-0.68, 1.34, 0);
  const doorWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.35, 0.10),
    new THREE.MeshBasicMaterial({ color: "#cbeeff", transparent: true, opacity: 0.42 })
  );
  doorWin.position.set(-0.68, 1.82, 0);
  setNoInk(doorWin);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), mBrassMat);
  doorKnob.position.set(-1.24, 1.08, 0.06);
  shopDoorPivot.add(doorPanel, doorWin, doorKnob);
  group.add(shopDoorPivot);

  const shopBellPivot = new THREE.Group();
  shopBellPivot.position.set(3.25, 2.68, 5.02);
  const bellArm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), mBrassMat);
  bellArm.position.y = -0.08;
  const bellCone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.11, 14), mBrassMat);
  bellCone.position.y = -0.18;
  shopBellPivot.add(bellArm, bellCone);
  group.add(shopBellPivot);

  // Warm sunlight beams streaming through storefront window
  const sunbeams: THREE.Mesh[] = [];
  for (const bx of [-0.95, 0.95]) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 1.35, 4.8, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: "#fff4c8", transparent: true, opacity: 0.03, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.position.set(bx, 1.55, 2.8);
    beam.rotation.x = 0.86;
    setNoInk(beam);
    beam.renderOrder = 2;
    group.add(beam);
    sunbeams.push(beam);
  }

  // ==================== 6. EXTERIOR FACADE, SPINNING BARBER POLE, AWNING & SUNNY CITY STREET ====================
  const extWallL = new THREE.Mesh(new THREE.BoxGeometry(10.0, 6.2, 0.26), lam(brickShopHD(4, 2)));
  extWallL.position.set(-9.8, 3.1, 5.20);
  const extWallR = new THREE.Mesh(new THREE.BoxGeometry(10.0, 6.2, 0.26), lam(brickShopHD(4, 2)));
  extWallR.position.set(+9.8, 3.1, 5.20);
  const extUpper = new THREE.Mesh(new THREE.BoxGeometry(10.0, 2.1, 0.26), lam(brickShopHD(4, 1)));
  extUpper.position.set(0, 5.35, 5.20);
  group.add(extWallL, extWallR, extUpper);

  // Rotating Red-White-Blue 3D Barber Pole mounted outside pier at (-2.55, 2.05, 5.52)
  const barberPoleTex = barberPoleHD();
  const poleGroup = new THREE.Group();
  poleGroup.position.set(-2.55, 2.05, 5.52);
  const poleMount = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.52, 0.16), phong("#363d4c", 1.0, 42));
  poleMount.position.set(0, 0, -0.14);
  const poleCore = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.18, 24), phong(barberPoleTex, 1.0, 62));
  const poleCapT = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), phong("#e4ebf4", 1.0, 74));
  poleCapT.position.y = 0.64;
  const poleCapB = poleCapT.clone();
  poleCapB.position.y = -0.64;
  poleGroup.add(poleMount, poleCore, poleCapT, poleCapB);
  group.add(poleGroup);

  // Striped Cloth Awning above storefront window
  const awningPivot = new THREE.Group();
  awningPivot.position.set(0, 3.55, 5.34);
  const awningSlope = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 1.35), lam(stripedAwningHD(6, "#dc443c", "#fbf5e6")));
  awningSlope.position.set(0, -0.18, 0.62);
  awningSlope.rotation.x = 0.32;
  const awningValance = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 0.05), lam(stripedAwningHD(6, "#dc443c", "#fbf5e6")));
  awningValance.position.set(0, -0.46, 1.24);
  awningPivot.add(awningSlope, awningValance);
  group.add(awningPivot);

  // Concrete Sidewalk, Curb & Asphalt Street
  const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(52, 3.6), lam(sidewalkHD(12, 1)));
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set(0, -0.01, 7.0);
  sidewalk.receiveShadow = true;

  const curb = new THREE.Mesh(new THREE.BoxGeometry(52, 0.16, 0.28), lam("#d4cab4"));
  curb.position.set(0, 0.04, 8.85);

  const street = new THREE.Mesh(new THREE.PlaneGeometry(58, 9.2), lam(asphaltStreetHD(12, 3)));
  street.rotation.x = -Math.PI / 2;
  street.position.set(0, -0.06, 13.4);
  street.receiveShadow = true;

  // Yellow dashed road stripes
  for (let rx = -22; rx <= 22; rx += 3.6) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.015, 0.16), lam("#f6c944"));
    dash.position.set(rx, -0.05, 13.4);
    group.add(dash);
  }
  group.add(sidewalk, curb, street);

  // Red Fire Hydrant + Cast-Iron Streetlamp + Planter Box on Sidewalk
  const hydrant = new THREE.Group();
  hydrant.position.set(-3.35, 0, 8.20);
  const hBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.62, 12), phong("#e23b34", 1.0, 52));
  hBody.position.y = 0.31;
  const hDome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), phong("#e23b34", 1.0, 52));
  hDome.position.y = 0.62;
  const hNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 10), phong("#dce2ea", 1.0, 62));
  hNoz.rotation.z = Math.PI / 2;
  hNoz.position.y = 0.44;
  hydrant.add(hBody, hDome, hNoz);
  group.add(hydrant);

  const streetLamp = new THREE.Group();
  streetLamp.position.set(+4.45, 0, 8.25);
  const slPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 3.9, 12), lam("#2e3846"));
  slPole.position.y = 1.95;
  const slGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), new THREE.MeshBasicMaterial({ color: "#fff8d2" }));
  slGlobe.position.y = 4.05;
  streetLamp.add(slPole, slGlobe);
  group.add(streetLamp);

  const planterOut = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.44, 0.56), lam("#b67a44"));
  planterOut.position.set(-1.35, 0.22, 5.65);
  const bushOut = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), lam("#50aa48"));
  bushOut.scale.set(1.4, 0.85, 0.8);
  bushOut.position.set(-1.35, 0.58, 5.65);
  group.add(planterOut, bushOut);

  // Parked Retro Cars along curb
  const tealCar = makeParkedCar("#3888b8");
  tealCar.position.set(+5.8, -0.05, 9.95);
  const yellowCab = makeParkedCar("#f2ba36");
  yellowCab.position.set(-6.4, -0.05, 9.95);
  group.add(tealCar, yellowCab);

  // Across-the-street far sidewalk, colorful storefronts, trees & pastel skyline
  const farSidewalk = new THREE.Mesh(new THREE.PlaneGeometry(58, 4.0), lam(sidewalkHD(12, 1)));
  farSidewalk.rotation.x = -Math.PI / 2;
  farSidewalk.position.set(0, -0.01, 20.0);
  const farLawn = new THREE.Mesh(new THREE.PlaneGeometry(80, 48), lam(grassLawnHD(14, 10)));
  farLawn.rotation.x = -Math.PI / 2;
  farLawn.position.set(0, -0.04, 42.0);
  group.add(farSidewalk, farLawn);

  const shopCols = ["#e8986c", "#74b6cc", "#f0cc68", "#d86b66", "#88bc84", "#9884c4"];
  for (let i = 0; i < 6; i++) {
    const bx = -16.5 + i * 6.6;
    const bh = 4.8 + (i % 3) * 0.9;
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(5.6, bh, 4.5), lam(shopCols[i % shopCols.length]));
    bldg.position.set(bx, bh * 0.5, 22.8);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.74, 0.42, 4.64), lam("#9c9282"));
    plinth.position.set(bx, 0.21, 22.8);
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.82, 0.24, 4.72), lam("#efe5d0"));
    cornice.position.set(bx, bh - 0.12, 22.8);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.45, 4.85), lam("#8a4b38"));
    roof.position.set(bx, bh + 0.22, 22.8);
    const awn = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.38, 1.1), lam(stripedAwningHD(3, i % 2 === 0 ? "#3878b8" : "#44a25e", "#fbf6eb")));
    awn.position.set(bx, 3.05, 20.1);
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.65, 0.14), lam("#f6efe0"));
    winFrame.position.set(bx - 0.72, 1.68, 20.54);
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.28, 1.38, 0.16), lam("#92cbe6"));
    win.position.set(bx - 0.72, 1.70, 20.55);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.12, 0.26), lam("#efe5d0"));
    sill.position.set(bx - 0.72, 0.86, 20.52);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.28, 0.14), lam("#f6efe0"));
    doorFrame.position.set(bx + 1.48, 1.30, 20.54);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.12, 0.16), lam("#6c3a1e"));
    door.position.set(bx + 1.48, 1.26, 20.55);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.82, 0.18), lam("#a6daf2"));
    doorGlass.position.set(bx + 1.48, 1.72, 20.55);
    const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mBrassMat);
    doorKnob.position.set(bx + 1.10, 1.18, 20.46);
    group.add(bldg, plinth, cornice, roof, awn, winFrame, win, sill, doorFrame, door, doorGlass, doorKnob);
  }
  for (const [tx, tz, sc] of [[-8.5, 19.2, 1.25], [2.5, 19.2, 1.15], [13.5, 19.2, 1.3], [-14.0, 8.2, 1.2], [14.0, 8.2, 1.25]] as const) {
    const tr = makeStylizedTree(sc);
    tr.position.set(tx, -0.02, tz);
    group.add(tr);
  }

  // ==================== 7. DYNAMIC ANIMATED PROPS (CLIPPERS, HAIR TUFTS, HAND MIRROR, CASH, WALLET, CROWN, TEARS) ====================
  const heldClippers = make3DClippers();
  heldClippers.visible = false;
  group.add(heldClippers);

  // Hand Mirror (held by Barber or Hero)
  const handMirror = new THREE.Group();
  const hmRim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.025, 18), phong("#dfb44c", 1.0, 64));
  hmRim.rotation.x = Math.PI / 2;
  const hmFace = new THREE.Mesh(new THREE.CircleGeometry(0.115, 18), new THREE.MeshBasicMaterial({ color: "#dcf4ff" }));
  hmFace.position.z = 0.016;
  const hmHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.16, 10), lam("#5c3218"));
  hmHandle.position.y = -0.20;
  handMirror.add(hmRim, hmFace, hmHandle);
  handMirror.visible = false;
  group.add(handMirror);

  // Green paper cash bill (ZERO $ or numbers!)
  const cashBill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.008), unlitSign(cashBillHD(), 0.96));
  cashBill.visible = false;
  group.add(cashBill);

  // Brown leather wallet + sticking-out green bill
  const walletGroup = new THREE.Group();
  const wBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.055), lam("#784220"));
  const wCash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.012), unlitSign(cashBillHD(), 0.96));
  wCash.position.set(0.02, 0.07, 0);
  wCash.rotation.z = -0.18;
  walletGroup.add(wBody, wCash);
  walletGroup.visible = false;
  group.add(walletGroup);

  // Golden God-Complex Crown + Rotating Sunburst Rays
  const godCrown = new THREE.Group();
  const cBand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.12, 16), phong("#ffd642", 1.0, 74));
  godCrown.add(cBand);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const pt = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 6), phong("#ffd642", 1.0, 74));
    pt.position.set(Math.cos(a) * 0.14, 0.11, Math.sin(a) * 0.14);
    godCrown.add(pt);
  }
  godCrown.visible = false;
  group.add(godCrown);

  const godSunburst = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 1.35),
    new THREE.MeshBasicMaterial({ map: starFxTex(), transparent: true, depthWrite: false, opacity: 0.78 })
  );
  setNoInk(godSunburst);
  godSunburst.visible = false;
  group.add(godSunburst);

  // 24 Flying Hair Tufts (crisp small curls shaved off Barber & Victim!)
  const hairTufts: HairTuftSpec[] = [];
  const tuftMat = lam("#7a4626");
  for (let i = 0; i < 24; i++) {
    const tm = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.006, 8, 6), tuftMat);
    tm.scale.set(1.4, 0.72, 0.9);
    tm.visible = false;
    group.add(tm);
    hairTufts.push({
      mesh: tm,
      seed: i + 1,
      dx: ((i % 7) - 3) * 0.14,
      dy: 0.24 + (i % 4) * 0.14,
      dz: (((i * 3) % 5) - 2) * 0.08,
    });
  }

  // 10 Animated Fountain Tear Droplets for "and he's crying too"
  const tearDrops: TearDropSpec[] = [];
  const tearMat = phong("#6cd6ff", 1.0, 68);
  for (let i = 0; i < 10; i++) {
    const td = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), tearMat);
    td.scale.set(0.85, 1.45, 0.85);
    td.visible = false;
    group.add(td);
    tearDrops.push({ mesh: td, side: i % 2 === 0 ? -1 : 1, phase: (i % 5) / 5 });
  }

  enableShadows(group, true, true);
  // Don't shadow-cast mirror room, ceiling, beams, halos, glass, or enclosing shell walls so interior sunlight casts crisp actor/furniture shadows onto the floor!
  enableShadows(mirrorRoom, false, true);
  ceil.castShadow = false;
  for (const b of ceilingBeams) b.castShadow = false;
  sideWallL.castShadow = false;
  sideWallR.castShadow = false;
  mwL.castShadow = false;
  mwR.castShadow = false;
  mwBot.castShadow = false;
  mwTop.castShadow = false;
  extWallL.castShadow = false;
  extWallR.castShadow = false;
  extUpper.castShadow = false;
  sfHead.castShadow = false;
  sfWallL.castShadow = false;
  sfWallR.castShadow = false;
  sfDoorHead.castShadow = false;
  sfKnee.castShadow = false;
  for (const b of sunbeams) b.castShadow = false;
  for (const h of sconceHalos) h.castShadow = false;
  windowGlassIntact.castShadow = false;
  mirrorGlass.castShadow = false;
  godSunburst.castShadow = false;

  return {
    group,
    chairBase: chairRig.root,
    chairPivot: chairRig.seatPivot,
    chairPedal: chairRig.pedal,
    mirrorChairBase: mirrorChairRig.root,
    mirrorChairPivot: mirrorChairRig.seatPivot,
    dockClippers: realStation.dockClippers,
    wallApron,
    shopDoorPivot,
    shopBellPivot,
    barberPoleTex,
    awningPivot,
    windowGlassIntact,
    windowJaggedRim,
    glassShards,
    hairTufts,
    tearDrops,
    heldClippers,
    handMirror,
    cashBill,
    walletGroup,
    godCrown,
    godSunburst,
    clockHour,
    clockMin,
    sconceHalos,
    sunbeams,
  };
}

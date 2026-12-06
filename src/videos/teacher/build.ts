import * as THREE from "three";
import { NOINK } from "./ink";
import {
  asphaltLotHD,
  brickSchoolHD,
  chalkboardHD,
  classroomWallHD,
  clockFaceHD,
  cloudHD,
  glowSpriteTex,
  grassLawnHD,
  hallTileHD,
  lockerMetalHD,
  notebookOpenHD,
  oakFloorHD,
  paperGradedHD,
  posterGlobeHD,
  posterSolarHD,
  sidewalkHD,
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
  shininess = 36,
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
    uMid: { value: new THREE.Color("#5ea4e4") },
    uHor: { value: new THREE.Color("#8ec2ee") },
    uHaze: { value: new THREE.Color("#b8d6f0") },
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
        col = mix(col, uSunCol, pow(sunDot, 22.0) * 0.30);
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
}

export function buildSkyClouds(parent: THREE.Object3D): CloudItem[] {
  const specs: Array<{ pos: [number, number, number]; w: number; h: number; spd: number; seed: number }> = [
    { pos: [-26, 18, -56], w: 22, h: 9.5, spd: 0.010, seed: 101 },
    { pos: [18, 22, -64], w: 26, h: 11, spd: -0.008, seed: 202 },
    { pos: [58, 19, -48], w: 24, h: 10, spd: 0.012, seed: 303 },
    { pos: [62, 22, 16], w: 28, h: 12, spd: -0.009, seed: 404 },
    { pos: [44, 24, 52], w: 30, h: 12.5, spd: 0.011, seed: 505 },
    { pos: [-40, 20, 44], w: 24, h: 10, spd: -0.010, seed: 606 },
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

function makeBookStack(cols: string[]): THREE.Group {
  const g = new THREE.Group();
  let y = 0;
  cols.forEach((c, idx) => {
    const w = 0.24 - idx * 0.015;
    const h = 0.044;
    const d = 0.19 - idx * 0.01;
    const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c));
    cover.position.set((idx % 2 === 0 ? 1 : -1) * 0.01, y + h * 0.5, 0);
    cover.rotation.y = (idx - 1) * 0.08;
    const pages = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 0.72, d * 0.94), lam("#faf4e6"));
    pages.position.set(0.012, 0, 0);
    cover.add(pages);
    g.add(cover);
    y += h;
  });
  return g;
}

function makePottedPlant(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.13 * scale, 0.28 * scale, 14), lam("#c8683e"));
  pot.position.y = 0.14 * scale;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * scale, 0.19 * scale, 0.06 * scale, 14), lam("#d67448"));
  rim.position.y = 0.27 * scale;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.02 * scale, 12), lam("#593a24"));
  soil.position.y = 0.29 * scale;
  g.add(pot, rim, soil);

  const leafMat = lam("#4fa848");
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * scale, 0.018 * scale, 0.34 * scale, 8), lam("#3d8236"));
    stem.position.set(Math.cos(a) * 0.07 * scale, 0.42 * scale, Math.sin(a) * 0.07 * scale);
    stem.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 10, 8), leafMat);
    leaf.scale.set(1.25, 0.18, 0.75);
    leaf.position.set(Math.cos(a) * 0.18 * scale, 0.54 * scale + (i % 2) * 0.06 * scale, Math.sin(a) * 0.18 * scale);
    leaf.rotation.set(0.25, -a, 0.15);
    g.add(stem, leaf);
  }
  return g;
}

function makeStudentDesk(idx: number, includeProps = true): THREE.Group {
  const g = new THREE.Group();
  const frameMat = phong("#3d4558", 1.0, 28);
  const topMat = lam("#e8ba78");
  const seatMat = lam("#44789c");

  // Desk shifted forward (z = -0.28) & compact cartoon height (y = 0.58) so seated actors (at z = 0) are completely visible!
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.045, 0.50), topMat);
  top.position.set(0, 0.58, -0.28);
  g.add(top);

  // Under-desk book shelf box
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.42), lam("#cf9b5a"));
  tray.position.set(0, 0.50, -0.28);
  g.add(tray);

  // 4 tubular desk legs
  for (const [lx, lz] of [[-0.35, -0.48], [0.35, -0.48], [-0.35, -0.08], [0.35, -0.08]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), frameMat);
    leg.position.set(lx, 0.28, lz);
    g.add(leg);
  }

  // Chair behind actor (seat z = +0.18, low backrest z = +0.38)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.042, 0.38), seatMat);
  seat.position.set(0, 0.36, 0.18);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.042), seatMat);
  back.position.set(0, 0.56, 0.38);
  g.add(seat, back);
  for (const [lx, lz] of [[-0.18, 0.02], [0.18, 0.02], [-0.18, 0.35], [0.18, 0.35]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 8), frameMat);
    leg.position.set(lx, 0.175, lz);
    g.add(leg);
  }
  for (const lx of [-0.18, 0.18]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 8), frameMat);
    post.position.set(lx, 0.46, 0.38);
    g.add(post);
  }

  // Hanging colorful backpack on low back of chair
  const packCols = ["#e85648", "#3a84d6", "#58b86a", "#f2a438", "#8b5cc4", "#e06694", "#3ba4a8", "#d44b4b", "#5c78c8"];
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.30, 0.12), lam(packCols[idx % packCols.length]));
  pack.position.set(0, 0.45, 0.46);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.045), lam("#f6edd8"));
  pocket.position.set(0, -0.04, 0.06);
  pack.add(pocket);
  g.add(pack);

  if (includeProps) {
    const nb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.24), unlitSign(notebookOpenHD(), 0.94));
    nb.position.set(-0.08, 0.612, -0.26);
    nb.rotation.y = ((idx % 3) - 1) * 0.06;
    g.add(nb);

    const book = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.036, 0.24), lam(packCols[(idx + 2) % packCols.length]));
    book.position.set(0.23, 0.62, -0.32);
    book.rotation.y = 0.14;
    g.add(book);

    const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.18, 6), lam("#f4c83c"));
    pencil.rotation.z = Math.PI / 2;
    pencil.rotation.y = 0.25;
    pencil.position.set(0.14, 0.612, -0.14);
    g.add(pencil);
  }

  enableShadows(g, true, true);
  return g;
}

function makeStylizedTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.34 * scale, 2.2 * scale, 10), lam("#784828"));
  trunk.position.y = 1.1 * scale;
  g.add(trunk);

  const cols = ["#6cb33a", "#7bc444", "#589c30"];
  const puffs: Array<[number, number, number, number]> = [
    [0, 2.75, 0, 1.35],
    [-0.85, 2.35, 0.45, 0.95],
    [0.85, 2.40, -0.35, 0.98],
    [0.2, 2.55, 0.78, 0.88],
    [-0.25, 3.35, -0.25, 0.92],
  ];
  puffs.forEach(([px, py, pz, r], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 14, 12), lam(cols[i % cols.length]));
    m.position.set(px * scale, py * scale, pz * scale);
    g.add(m);
  });
  enableShadows(g, true, true);
  return g;
}

export interface SchoolWorldRig {
  group: THREE.Group;
  doorPivot: THREE.Group;
  exitDoorL: THREE.Group;
  exitDoorR: THREE.Group;
  teacherChair: THREE.Group;
  coffeeMug: THREE.Group;
  steamSprites: THREE.Mesh[];
  deskKeys: THREE.Group;
  chalkA: THREE.Mesh;
  chalkB: THREE.Mesh;
  clockHour: THREE.Mesh;
  clockMin: THREE.Mesh;
  sunbeams: THREE.Mesh[];
  lampHalo: THREE.Mesh;
  carGroup: THREE.Group;
  carDoorPivot: THREE.Group;
  wheels: THREE.Group[];
  headlightGlows: THREE.Mesh[];
  tireSmoke: THREE.Mesh[];
  studentDeskAnchors: THREE.Vector3[];
}

export function buildSchoolWorld(): SchoolWorldRig {
  const group = new THREE.Group();

  // ==================== 1. CLASSROOM (x: -7.2..+7.2, z: -6.0..+6.4, H=4.3) ====================
  const cw = 14.4, cd = 12.4, ch = 4.3;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(cw, cd), phong(oakFloorHD(5, 4), 1.0, 24));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.2);
  floor.receiveShadow = true;
  group.add(floor);

  // Classroom Ceiling + acoustic crossbeams + 4 glowing ceiling lights
  const ceilMat = lam("#cbb896");
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(cw, cd), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, ch, 0.2);
  group.add(ceil);

  for (const lz of [-2.4, 2.0]) {
    for (const lx of [-2.8, 2.2]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.10, 0.55), lam("#d8d2c4"));
      box.position.set(lx, ch - 0.05, lz);
      const lens = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.04, 0.44),
        new THREE.MeshBasicMaterial({ color: "#fff8de" })
      );
      lens.position.set(0, -0.05, 0);
      box.add(lens);
      group.add(box);
    }
  }

  const wallTex = classroomWallHD(4, 1);
  const wallMat = lam(wallTex);

  // Front wall (z = -6.0)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.24), wallMat);
  frontWall.position.set(0, ch * 0.5, -6.12);
  frontWall.receiveShadow = true;
  group.add(frontWall);

  // Back wall (z = +6.4)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.24), lam(classroomWallHD(4, 1)));
  backWall.position.set(0, ch * 0.5, 6.52);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left Window Wall (x = -7.2) with 3 sunlit window openings!
  const leftWallLower = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.22, cd), lam("#649e8b"));
  leftWallLower.position.set(-7.32, 0.61, 0.2);
  const leftWallUpper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, cd), lam("#f7eed8"));
  leftWallUpper.position.set(-7.32, ch - 0.525, 0.2);
  group.add(leftWallLower, leftWallUpper);
  for (const pz of [-5.2, -3.55, -0.65, +2.35, +5.45]) {
    const pw = Math.abs(pz) > 4.5 ? 1.8 : 0.95;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.15, pw), lam("#f7eed8"));
    pillar.position.set(-7.32, 2.24, pz);
    group.add(pillar);
  }
  for (const wz of [-2.1, 0.85, 3.85]) {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 2.15), lam("#c88d52"));
    sill.position.set(-7.22, 1.24, wz);
    const blinds = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 2.0), lam("#efe5d0"));
    blinds.position.set(-7.24, 3.08, wz);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.0, 2.02),
      new THREE.MeshBasicMaterial({ color: "#cfeaff", transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    glass.rotation.y = Math.PI / 2;
    glass.position.set(-7.30, 2.24, wz);
    setNoInk(glass);
    const plant = makePottedPlant(0.55);
    plant.position.set(-7.14, 1.28, wz + 0.5);
    group.add(sill, blinds, glass, plant);
  }

  // Right Wall (x = +7.2) built cleanly around open doorway (z: -3.15..-1.25, y: 0..2.70)
  const rwFront = new THREE.Mesh(new THREE.BoxGeometry(0.24, ch, 2.85), lam(classroomWallHD(1, 1)));
  rwFront.position.set(7.32, ch * 0.5, -4.575);
  const rwBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, ch, 7.65), lam(classroomWallHD(2, 1)));
  rwBack.position.set(7.32, ch * 0.5, 2.575);
  const rwHeader = new THREE.Mesh(new THREE.BoxGeometry(0.24, ch - 2.70, 1.90), lam("#f7eed8"));
  rwHeader.position.set(7.32, 2.70 + (ch - 2.70) * 0.5, -2.20);
  // Crisp wood doorframe
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.74, 0.10), lam("#784824"));
  frameL.position.set(7.32, 1.37, -3.18);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.74, 0.10), lam("#784824"));
  frameR.position.set(7.32, 1.37, -1.22);
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 2.06), lam("#784824"));
  frameTop.position.set(7.32, 2.72, -2.20);
  group.add(rwFront, rwBack, rwHeader, frameL, frameR, frameTop);

  // Hinged Classroom Oak Door (hinged at z = -3.15, swings outward into hallway!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(7.32, 0, -3.15);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.66, 1.85), lam("#b6753c"));
  doorPanel.position.set(0, 1.33, 0.925);
  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.72, 0.52),
    new THREE.MeshBasicMaterial({ color: "#b6dcf2", transparent: true, opacity: 0.45 })
  );
  doorGlass.position.set(0, 1.90, 1.25);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.16), phong("#e8c456", 1.0, 56));
  handle.position.set(0, 1.06, 1.65);
  const kickplate = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 1.80), phong("#b8c0cc", 1.0, 40));
  kickplate.position.set(0, 0.14, 0.925);
  doorPivot.add(doorPanel, doorGlass, handle, kickplate);
  group.add(doorPivot);

  // ==================== 2. FRONT WALL PROPS & CHALKBOARD ====================
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.02, 0.12), lam("#8b5228"));
  boardFrame.position.set(0, 2.15, -5.94);
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(5.26, 1.78), unlitSign(chalkboardHD(), 0.94));
  boardFace.position.set(0, 0, 0.068);
  const boardTray = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.09, 0.18), lam("#8b5228"));
  boardTray.position.set(0, -0.98, 0.10);
  const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.09), lam("#384052"));
  eraser.position.set(-1.4, -0.91, 0.12);
  boardFrame.add(boardFace, boardTray, eraser);
  group.add(boardFrame);

  // Animated snapping chalk pieces
  const chalkA = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 8), lam("#fafaf4"));
  const chalkB = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 8), lam("#fafaf4"));
  chalkA.visible = false;
  chalkB.visible = false;
  group.add(chalkA, chalkB);

  // Wall Analog Clock
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), phong("#384256", 1.0, 36));
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(-3.75, 3.10, -5.94);
  const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), unlitSign(clockFaceHD(), 0.96));
  clockDial.position.set(-3.75, 3.10, -5.89);
  const clockHour = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.15, 0.02), lam("#241726"));
  clockHour.position.set(-3.75, 3.10, -5.88);
  const clockMin = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.23, 0.02), lam("#e23a3a"));
  clockMin.position.set(-3.75, 3.10, -5.875);
  group.add(clockRim, clockDial, clockHour, clockMin);

  // Framed Educational Posters + Colorful Bunting (ZERO text!)
  const makePoster = (tex: THREE.Texture, x: number, y: number, w: number, h: number, z = -5.96, ry = 0) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), lam("#5e361a"));
    fr.position.set(x, y, z);
    fr.rotation.y = ry;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), unlitSign(tex, 0.94));
    face.position.set(0, 0, 0.036);
    fr.add(face);
    group.add(fr);
  };
  makePoster(posterSolarHD(), -4.25, 2.02, 1.25, 1.54);
  makePoster(posterGlobeHD(), +4.15, 2.05, 1.25, 1.54);

  // Colorful Triangular Classroom Pennant Bunting across front chalkboard wall & back wall
  const flagCols = ["#e85648", "#f4c83c", "#3b84d6", "#4eb26a", "#e87838", "#945cc8"];
  for (const [bz, dir] of [[-5.88, 1], [6.28, -1]] as const) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 11.4, 8), lam("#3c4050"));
    cord.rotation.z = Math.PI / 2;
    cord.position.set(0, 3.55, bz);
    group.add(cord);
    for (let i = 0; i < 18; i++) {
      const fx = -5.1 + i * 0.60;
      const dip = -Math.sin((i / 17) * Math.PI) * 0.18;
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 3), lam(flagCols[i % flagCols.length]));
      flag.rotation.x = Math.PI;
      flag.rotation.y = dir > 0 ? 0 : Math.PI;
      flag.position.set(fx, 3.38 + dip, bz);
      group.add(flag);
    }
  }

  // Teacher's Oak Bookcase (-5.9, 0, -5.55)
  const shelf = new THREE.Group();
  shelf.position.set(-5.95, 0, -5.52);
  const sBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.06), lam("#784824"));
  sBack.position.set(0, 1.1, -0.18);
  const sL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.42), lam("#965e32"));
  sL.position.set(-0.71, 1.1, 0);
  const sR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.42), lam("#965e32"));
  sR.position.set(0.71, 1.1, 0);
  shelf.add(sBack, sL, sR);
  for (const sy of [0.1, 0.72, 1.38, 2.04]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.42), lam("#a66b3c"));
    plank.position.set(0, sy, 0);
    shelf.add(plank);
  }
  const bCols = ["#e85648", "#3b84d6", "#f2b838", "#4eb26a", "#8a5cc4", "#df763e"];
  for (const sy of [0.14, 0.76, 1.42]) {
    for (let k = 0; k < 8; k++) {
      const bh = 0.24 + ((k * 7) % 4) * 0.03;
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.075, bh, 0.26), lam(bCols[(k + Math.round(sy * 3)) % bCols.length]));
      bk.position.set(-0.48 + k * 0.11, sy + bh * 0.5, 0);
      shelf.add(bk);
    }
  }
  // Desk globe on top shelf
  const glStand = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.06, 12), phong("#d8a438", 1.0, 48));
  glStand.position.set(-0.35, 2.10, 0);
  const glBall = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), lam("#429ae0"));
  glBall.position.set(-0.35, 2.34, 0);
  const glCont = new THREE.Mesh(new THREE.SphereGeometry(0.194, 12, 10), lam("#62be58"));
  glCont.scale.set(0.65, 0.75, 0.5);
  glCont.position.set(-0.32, 2.36, 0.04);
  // Gold trophy
  const trCup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.22, 14), phong("#ffd448", 1.0, 64));
  trCup.position.set(0.32, 2.22, 0);
  shelf.add(glStand, glBall, glCont, trCup);
  group.add(shelf);

  // Potted monstera plant on right front corner
  const frontPlant = makePottedPlant(1.15);
  frontPlant.position.set(5.6, 0, -5.25);
  group.add(frontPlant);

  // Back wall cubbies, colorful storage bins, posters & trophy bookcase
  const backCubby = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 0.52), lam("#9c6438"));
  backCubby.position.set(-1.3, 0.575, 6.12);
  group.add(backCubby);
  const binCols = ["#e85648", "#3b84d6", "#f4c83c", "#4eb26a", "#e87838"];
  for (let b = 0; b < 5; b++) {
    const bin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.48), lam(binCols[b]));
    bin.position.set(-3.7 + b * 1.2, 0.32, 6.08);
    group.add(bin);
  }
  const backBooks = makeBookStack(["#e85648", "#3b84d6", "#f2b838"]);
  backBooks.position.set(-2.4, 1.15, 6.12);
  const backPlant = makePottedPlant(0.95);
  backPlant.position.set(-0.2, 1.15, 6.12);
  group.add(backBooks, backPlant);

  // Back wall colorful geometric art posters & bright teal/coral bulletin pinboard (ZERO text! Clear of Bully silhouette)
  makePoster(posterSolarHD(), -3.85, 2.32, 1.28, 1.56, 6.36, Math.PI);
  makePoster(posterGlobeHD(), +4.25, 2.32, 1.28, 1.56, 6.36, Math.PI);
  const pinFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.48, 0.08), lam("#784824"));
  pinFrame.position.set(0.0, 2.28, 6.36);
  const pinCork = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.28, 0.09), lam("#d69a5c"));
  pinCork.position.set(0, 0, -0.01);
  pinFrame.add(pinCork);
  const cardCols = ["#e85648", "#3b84d6", "#f4c83c", "#4eb26a", "#945cc8", "#f48842"];
  for (let c = 0; c < 6; c++) {
    const px = -0.82 + (c % 3) * 0.82;
    const py = c < 3 ? 0.28 : -0.28;
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.02), lam(cardCols[c]));
    card.rotation.z = ((c % 3) - 1) * 0.06;
    card.position.set(px, py, -0.055);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), lam("#ffffff"));
    pin.position.set(0, 0.14, -0.02);
    card.add(pin);
    pinFrame.add(card);
  }
  group.add(pinFrame);

  // Back-right Trophy & Colorful Toy/Supply Bookcase (+4.85, 0, 6.06 - clear of Bully silhouette)
  const bShelf = new THREE.Group();
  bShelf.position.set(4.85, 0, 6.06);
  const bsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.2, 0.44), lam("#8c5428"));
  bsFrame.position.y = 1.1;
  bShelf.add(bsFrame);
  for (let i = 0; i < 4; i++) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.05, 0.26, 12), phong(flagCols[i], 1.0, 56));
    tr.position.set(-0.42 + i * 0.28, 2.34, 0);
    bShelf.add(tr);
  }
  group.add(bShelf);

  // ==================== 3. TEACHER'S DESK & SWIVEL CHAIR ====================
  const tDesk = new THREE.Group();
  tDesk.position.set(0, 0, -3.55);
  const tdTop = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.07, 1.04), lam("#b9763d"));
  tdTop.position.set(0, 0.78, 0);
  const tdBody = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.72, 0.88), lam("#965b2b"));
  tdBody.position.set(0, 0.39, 0);
  // Modesty cutout & drawer fronts
  for (const sx of [-0.70, 0.70]) {
    for (const dy of [0.56, 0.28]) {
      const dr = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.04), lam("#ad6b36"));
      dr.position.set(sx, dy, -0.45);
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), phong("#f0c858", 1.0, 48));
      pull.position.set(0, 0, -0.025);
      dr.add(pull);
      tDesk.add(dr);
    }
  }
  // Leather blotter pad
  const blotter = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.012, 0.58), lam("#2d4e44"));
  blotter.position.set(0.0, 0.822, 0.04);
  // Graded paper stack
  const papers = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.38), unlitSign(paperGradedHD(), 0.94));
  papers.position.set(-0.56, 0.84, 0.06);
  papers.rotation.y = 0.08;
  // Pencil cup + pencils
  const pCup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.14, 12), lam("#d94c44"));
  pCup.position.set(-0.88, 0.88, -0.18);
  for (let k = 0; k < 3; k++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.19, 6), lam(k === 0 ? "#f4c83c" : k === 1 ? "#3b84d6" : "#4eb26a"));
    p.position.set(-0.88 + (k - 1) * 0.02, 0.95, -0.18 + (k % 2) * 0.01);
    p.rotation.z = (k - 1) * 0.15;
    tDesk.add(p);
  }
  // Shiny red apple
  const apple = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), phong("#e63832", 1.0, 56));
  apple.position.set(-0.28, 0.87, 0.24);
  const aStem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.035, 6), lam("#5a381e"));
  aStem.position.set(-0.28, 0.93, 0.24);
  // Book stack on left of teacher desk
  const tdBooks = makeBookStack(["#2b7c94", "#d94e42", "#f2b838"]);
  tdBooks.position.set(-0.76, 0.82, 0.22);
  // Banker's brass desk lamp tucked cleanly on far-left corner clear of both Hero & Teacher heads
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.04, 14), phong("#e4b848", 1.0, 56));
  lBase.position.set(-0.98, 0.84, -0.32);
  const lNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.34, 8), phong("#e4b848", 1.0, 56));
  lNeck.position.set(-0.98, 1.01, -0.32);
  const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.11, 12), lam("#2d864e"));
  lShade.rotation.z = Math.PI / 2;
  lShade.position.set(-0.92, 1.18, -0.28);
  const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: "#fff8cc" }));
  lBulb.position.set(-0.92, 1.14, -0.28);
  const lampHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: glowSpriteTex("255,232,165"), transparent: true, depthWrite: false, opacity: 0.42 })
  );
  setNoInk(lampHalo);
  lampHalo.position.set(-0.92, 1.14, -0.28);

  tDesk.add(tdTop, tdBody, blotter, papers, pCup, apple, aStem, tdBooks, lBase, lNeck, lShade, lBulb, lampHalo);
  group.add(tDesk);

  // Coffee Mug (separate animated group so Hero picks it up and sips!)
  const coffeeMug = new THREE.Group();
  coffeeMug.position.set(0.38, 0.82, -3.28);
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.060, 0.135, 16), phong("#faf4e8", 1.0, 44));
  mugBody.position.y = 0.068;
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.040, 0.012, 8, 14, Math.PI), lam("#faf4e8"));
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.065, 0.068, 0);
  const mugCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.058, 14), lam("#422212"));
  mugCoffee.rotation.x = -Math.PI / 2;
  mugCoffee.position.y = 0.132;
  coffeeMug.add(mugBody, mugHandle, mugCoffee);

  const steamSprites: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const st = new THREE.Mesh(
      new THREE.PlaneGeometry(0.12, 0.12),
      new THREE.MeshBasicMaterial({ map: glowSpriteTex("255,252,248"), transparent: true, depthWrite: false, opacity: 0.45 })
    );
    setNoInk(st);
    st.position.set((i - 1) * 0.025, 0.20 + i * 0.07, 0);
    coffeeMug.add(st);
    steamSprites.push(st);
  }
  group.add(coffeeMug);

  // Desk Car Keys + Red Leather Fob (resting at front-right corner of desk!)
  const deskKeys = new THREE.Group();
  deskKeys.position.set(0.74, 0.825, -3.20);
  const kTray = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.016, 0.14), phong("#d8a642", 1.0, 48));
  const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 16), phong("#ffd646", 1.0, 64));
  kRing.rotation.x = Math.PI / 2;
  kRing.position.set(0, 0.022, 0);
  const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.012, 0.024), phong("#f0c848", 1.0, 64));
  kBlade.position.set(0.055, 0.022, 0.01);
  kBlade.rotation.y = 0.25;
  const kFob = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.018, 0.042), lam("#d93c3c"));
  kFob.position.set(-0.045, 0.022, -0.01);
  kTray.position.y = 0.008;
  deskKeys.add(kTray, kRing, kBlade, kFob);
  group.add(deskKeys);

  // Teacher's Rolling Swivel Chair (at z = -4.42 facing +Z)
  const teacherChair = new THREE.Group();
  teacherChair.position.set(0, 0, -4.42);
  const chCol = lam("#2a7c8c");
  const chMetal = phong("#3a4052", 1.0, 48);
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.36, 10), chMetal);
  cStem.position.y = 0.24;
  teacherChair.add(cStem);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.035, 0.04), chMetal);
    arm.position.set(Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15);
    arm.rotation.y = -a;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 10), lam("#222634"));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.cos(a) * 0.28, 0.032, Math.sin(a) * 0.28);
    teacherChair.add(arm, wheel);
  }
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.54), chCol);
  cSeat.position.y = 0.45;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.08), chCol);
  cBack.position.set(0, 0.80, -0.25);
  teacherChair.add(cSeat, cBack);
  group.add(teacherChair);

  // ==================== 4. STUDENT DESKS (8 Desks Packed Cleanly for 9:16 + Open Aisle) ====================
  const deskCoords: Array<[number, number]> = [
    [-2.25, -0.7], // Classmate 0
    [-0.55, -0.7], // HERO DESK (index 1)
    [+1.95, -0.7], // Classmate 1
    [-2.25, 1.7], // Classmate 2
    [-0.55, 1.7], // Classmate 3
    [+1.95, 1.7], // Classmate 4
    [-2.25, 4.1], // Classmate 5
    [+1.95, 4.1], // BULLY DESK (index 7)
  ];
  const studentDeskAnchors: THREE.Vector3[] = [];
  deskCoords.forEach(([dx, dz], i) => {
    const d = makeStudentDesk(i, true);
    d.position.set(dx, 0, dz);
    group.add(d);
    studentDeskAnchors.push(new THREE.Vector3(dx, 0, dz));
  });

  // Warm diagonal sunbeam cones streaming from left windows
  const sunbeams: THREE.Mesh[] = [];
  for (const wz of [-2.1, 0.85, 3.85]) {
    const beamGeo = new THREE.CylinderGeometry(0.65, 1.45, 5.8, 14, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: "#fff4c8",
      transparent: true,
      opacity: 0.09,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(-4.6, 1.45, wz);
    beam.rotation.z = 0.92;
    setNoInk(beam);
    beam.renderOrder = 2;
    group.add(beam);
    sunbeams.push(beam);
  }

  // ==================== 5. LOCKER HALLWAY (x: +7.2..+14.2, z: -4.2..-0.2, H=3.6) ====================
  const hwFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.2), phong(hallTileHD(3, 2), 1.0, 22));
  hwFloor.rotation.x = -Math.PI / 2;
  hwFloor.position.set(10.8, 0.002, -2.2);
  hwFloor.receiveShadow = true;
  const hwCeil = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.2), lam("#efe8d8"));
  hwCeil.rotation.x = Math.PI / 2;
  hwCeil.position.set(10.8, 3.6, -2.2);
  // Hallway side walls (z = -4.2 and z = -0.2)
  const hwWallN = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 0.2), lam("#e8dec8"));
  hwWallN.position.set(10.8, 1.8, -4.3);
  const hwWallS = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 0.2), lam("#e8dec8"));
  hwWallS.position.set(10.8, 1.8, -0.1);
  // Teal metal school lockers along hallway walls
  const lockersN = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.05, 0.44), phong(lockerMetalHD(6, 1), 1.0, 32));
  lockersN.position.set(10.8, 1.025, -3.96);
  const lockersS = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.05, 0.44), phong(lockerMetalHD(5, 1), 1.0, 32));
  lockersS.position.set(11.4, 1.025, -0.44);
  // Red fire alarm pull box on wall
  const alarmBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.12), lam("#d83834"));
  alarmBox.position.set(8.2, 1.45, -0.28);
  // Overhead hallway light fixtures
  for (const hx of [9.0, 12.2]) {
    const hLight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.38), new THREE.MeshBasicMaterial({ color: "#fff8e0" }));
    hLight.position.set(hx, 3.55, -2.2);
    group.add(hLight);
  }
  group.add(hwFloor, hwCeil, hwWallN, hwWallS, lockersN, lockersS, alarmBox);

  // Exterior wall at x = +14.2 around double exit doors (z: -3.4..-1.0, y: 0..2.75)
  const exWallN = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.8, 20.0), lam(brickSchoolHD(6, 2)));
  exWallN.position.set(14.36, 2.4, -13.4);
  const exWallS = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.8, 22.0), lam(brickSchoolHD(6, 2)));
  exWallS.position.set(14.36, 2.4, +10.0);
  const exHeader = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.05, 2.42), lam(brickSchoolHD(1, 1)));
  exHeader.position.set(14.36, 2.75 + 1.025, -2.2);
  // Stone portico roof canopy outside exit doors
  const portico = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 3.4), lam("#dad0bc"));
  portico.position.set(15.3, 3.05, -2.2);
  for (const pz of [-3.65, -0.75]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.95, 12), lam("#e4dac6"));
    col.position.set(16.05, 1.48, pz);
    group.add(col);
  }
  group.add(exWallN, exWallS, exHeader, portico);

  // Twin Exterior Glass & Steel Exit Doors (hinged outward at z = -3.4 and z = -1.0)
  const makeGlassExitDoor = (zHinge: number, span: number) => {
    const piv = new THREE.Group();
    piv.position.set(14.36, 0, zHinge);
    const dir = span > 0 ? 1 : -1;
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, Math.abs(span)), lam("#3c4658"));
    frameTop.position.set(0, 2.66, span * 0.5);
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, Math.abs(span)), lam("#3c4658"));
    frameBot.position.set(0, 0.17, span * 0.5);
    const stileA = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.72, 0.10), lam("#3c4658"));
    stileA.position.set(0, 1.36, dir * 0.05);
    const stileB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.72, 0.10), lam("#3c4658"));
    stileB.position.set(0, 1.36, span - dir * 0.05);
    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, Math.abs(span) * 0.72), phong("#d8e0e8", 1.0, 48));
    pushBar.position.set(-0.04, 1.06, span * 0.5);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.abs(span) - 0.18, 2.15),
      new THREE.MeshBasicMaterial({ color: "#b6e2ff", transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    glass.rotation.y = Math.PI / 2;
    glass.position.set(0, 1.44, span * 0.5);
    setNoInk(glass);
    piv.add(frameTop, frameBot, stileA, stileB, pushBar, glass);
    return piv;
  };
  const exitDoorL = makeGlassExitDoor(-3.4, +1.18);
  const exitDoorR = makeGlassExitDoor(-1.0, -1.18);
  group.add(exitDoorL, exitDoorR);

  // ==================== 6. EXTERIOR SCHOOL GROUNDS & PARKING LOT ====================
  const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 48), lam(sidewalkHD(2, 12)));
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set(16.5, -0.01, 0);
  sidewalk.receiveShadow = true;

  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 48), lam("#cec3ae"));
  curb.position.set(18.7, 0.06, 0);

  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(46, 56), lam(asphaltLotHD(10, 12)));
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(41.5, -0.02, 0);
  asphalt.receiveShadow = true;

  // Yellow painted parking bay lines
  const stripeMat = lam("#f5c640");
  for (let sz = -10.5; sz <= 14.5; sz += 3.6) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.01, 0.14), stripeMat);
    line.position.set(21.8, -0.005, sz);
    group.add(line);
  }

  // Green lawns & lush trees outside classroom left windows + around school courtyard
  const grassLeft = new THREE.Mesh(new THREE.PlaneGeometry(45, 70), lam(grassLawnHD(10, 14)));
  grassLeft.rotation.x = -Math.PI / 2;
  grassLeft.position.set(-29.8, -0.03, 0);
  const grassNorth = new THREE.Mesh(new THREE.PlaneGeometry(55, 28), lam(grassLawnHD(12, 6)));
  grassNorth.rotation.x = -Math.PI / 2;
  grassNorth.position.set(36, -0.025, -24);

  for (const [tx, tz, sc] of [
    [-12.5, -3.5, 1.2],
    [-14.2, +2.8, 1.35],
    [-11.8, +8.5, 1.1],
    [17.5, -9.2, 1.15],
    [28.5, -13.5, 1.4],
    [36.0, +14.0, 1.3],
  ] as const) {
    const tr = makeStylizedTree(sc);
    tr.position.set(tx, -0.02, tz);
    group.add(tr);
  }

  // Distant colorful neighborhood houses along far parking lot horizon
  const houseCols = ["#f2d8b4", "#e88a68", "#88b8d8", "#e8c468"];
  for (let i = 0; i < 6; i++) {
    const hx = 48 + (i % 2) * 5;
    const hz = -18 + i * 7.5;
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.6, 4.2), lam(houseCols[i % houseCols.length]));
    hBody.position.set(hx, 1.8, hz);
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.0, 4), lam("#c85a3c"));
    hRoof.rotation.y = Math.PI / 4;
    hRoof.position.set(hx, 4.6, hz);
    group.add(hBody, hRoof);
  }
  // Exterior colorful courtyard planter beds flanking portico + background parked cars in neighboring bays
  for (const pz of [-5.4, +1.0]) {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 1.4), lam("#b87c4a"));
    planter.position.set(15.6, 0.21, pz);
    const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), lam("#4aa854"));
    shrub.position.set(15.6, 0.68, pz);
    group.add(planter, shrub);
  }
  const parkCols = ["#3b84d6", "#f2b838"];
  for (const [pz, col] of [[-9.6, parkCols[0]], [-6.0, parkCols[1]]] as const) {
    const pCar = new THREE.Group();
    pCar.position.set(22.0, 0, pz);
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.56, 3.65), phong(col, 1.0, 44));
    pBody.position.y = 0.54;
    const pRoof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 1.82), phong("#f7efe0", 1.0, 36));
    pRoof.position.set(0, 1.06, -0.1);
    pCar.add(pBody, pRoof);
    for (const [wx, wz] of [[-0.84, 1.12], [0.84, 1.12], [-0.84, -1.12], [0.84, -1.12]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), lam("#424a5e"));
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.32, wz);
      pCar.add(w);
    }
    group.add(pCar);
  }
  group.add(sidewalk, curb, asphalt, grassLeft, grassNorth);

  // ==================== 7. TEACHER'S RED COMPACT CAR ====================
  const carGroup = new THREE.Group();
  carGroup.position.set(22.0, 0, -2.2);

  const carPaint = phong("#e2423a", 1.0, 54);
  const roofPaint = phong("#faf2e4", 1.0, 40);
  const chromeMat = phong("#dfe5ee", 1.0, 72);
  const glassMat = new THREE.MeshBasicMaterial({ color: "#a4d8f2", transparent: true, opacity: 0.42, side: THREE.DoubleSide });

  // Lower sculpted body + hood + trunk
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.56, 3.85), carPaint);
  chassis.position.set(0, 0.56, 0);
  // Cabin pillars + cream roof
  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.95), roofPaint);
  cabinRoof.position.set(0, 1.44, -0.18);
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.58, 0.24), carPaint);
  rearBody.position.set(0, 1.12, -1.04);
  // A-pillars & B-pillars
  for (const px of [-0.71, 0.71]) {
    const pilA = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), carPaint);
    pilA.position.set(px, 1.13, 0.72);
    pilA.rotation.x = -0.28;
    const pilB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.08), carPaint);
    pilB.position.set(px, 1.13, -0.18);
    carGroup.add(pilA, pilB);
  }
  // Windshield & rear/side glass
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.60), glassMat);
  windshield.position.set(0, 1.13, 0.76);
  windshield.rotation.x = -0.28;
  setNoInk(windshield);
  // Interior steering wheel + seats so Hero is visible driving inside!
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 0.34), lam("#383e4e"));
  dash.position.set(0, 0.90, 0.56);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 8, 16), lam("#222632"));
  steerWheel.position.set(-0.34, 0.98, 0.36);
  steerWheel.rotation.x = 0.35;
  const drvSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.14), lam("#c8a878"));
  drvSeat.position.set(-0.34, 0.96, -0.35);

  // Chrome bumpers & grille
  const bumpF = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.14), chromeMat);
  bumpF.position.set(0, 0.34, 1.94);
  const bumpR = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.14), chromeMat);
  bumpR.position.set(0, 0.34, -1.94);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.06), chromeMat);
  grille.position.set(0, 0.56, 1.94);

  // Headlights + glow sprites + Taillights
  const headlightGlows: THREE.Mesh[] = [];
  for (const hx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14), new THREE.MeshBasicMaterial({ color: "#fff8c8" }));
    hl.rotation.x = Math.PI / 2;
    hl.position.set(hx, 0.62, 1.93);
    const hGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.56),
      new THREE.MeshBasicMaterial({ map: glowSpriteTex("255,244,185"), transparent: true, depthWrite: false, opacity: 0.72 })
    );
    setNoInk(hGlow);
    hGlow.position.set(hx, 0.62, 1.98);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.06), new THREE.MeshBasicMaterial({ color: "#ff3b3b" }));
    tl.position.set(hx, 0.64, -1.93);
    carGroup.add(hl, hGlow, tl);
    headlightGlows.push(hGlow);
  }

  // Opening Driver-Side Door (-X side facing school!)
  const carDoorPivot = new THREE.Group();
  carDoorPivot.position.set(-0.90, 0.56, 0.52);
  const doorSkin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.96), carPaint);
  doorSkin.position.set(0, 0, -0.48);
  const doorMirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.12), chromeMat);
  doorMirror.position.set(-0.08, 0.28, -0.06);
  carDoorPivot.add(doorSkin, doorMirror);

  // 4 Rotating Wheels with tires & chrome hubcaps
  const wheels: THREE.Group[] = [];
  for (const [wx, wz] of [
    [-0.86, 1.18],
    [0.86, 1.18],
    [-0.86, -1.18],
    [0.86, -1.18],
  ]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.34, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18), lam("#424a5e"));
    tire.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12), chromeMat);
    hub.rotation.z = Math.PI / 2;
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.26, 0.06), lam("#4c5568"));
    wg.add(tire, hub, lug);
    carGroup.add(wg);
    wheels.push(wg);
  }

  // Tire smoke / exhaust puffs pool
  const tireSmoke: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const sm = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({ map: glowSpriteTex("238,242,248"), transparent: true, depthWrite: false, opacity: 0.0 })
    );
    setNoInk(sm);
    sm.visible = false;
    group.add(sm);
    tireSmoke.push(sm);
  }

  carGroup.add(chassis, cabinRoof, rearBody, windshield, dash, steerWheel, drvSeat, bumpF, bumpR, grille, carDoorPivot);
  group.add(carGroup);

  enableShadows(group, true, true);
  // Don't shadow-cast sky/beams/smoke/glass
  for (const b of sunbeams) b.castShadow = false;
  for (const s of steamSprites) s.castShadow = false;
  for (const hg of headlightGlows) hg.castShadow = false;
  for (const ts of tireSmoke) ts.castShadow = false;
  lampHalo.castShadow = false;

  return {
    group,
    doorPivot,
    exitDoorL,
    exitDoorR,
    teacherChair,
    coffeeMug,
    steamSprites,
    deskKeys,
    chalkA,
    chalkB,
    clockHour,
    clockMin,
    sunbeams,
    lampHalo,
    carGroup,
    carDoorPivot,
    wheels,
    headlightGlows,
    tireSmoke,
    studentDeskAnchors,
  };
}

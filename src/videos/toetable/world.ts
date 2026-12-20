import * as THREE from "three";
import { ActorRig, createActor3D, createYellowMug } from "../../lib/actor3d";
import {
  AuraHandle,
  BarrageHandle,
  createAfterimageClone,
  createEnergySword,
  createGlintSprite,
  createLevitatingDebris,
  createPunchBarrageVfx,
  createSuperSaiyanAura,
  DebrisRingHandle,
  EnergySwordHandle,
} from "../../lib/animeVfx";
import { GlbLibrary, spawnGlb } from "./assets";
import { NOINK, tagNoInk } from "./ink";
import {
  makeAnalogClock2AMTexture,
  makeBrickTexture,
  makeCraterTexture,
  makeLawnTexture,
  makePaintingTexture,
  makeRoadTexture,
  makeRugTexture,
  makeWainscotTexture,
  makeWallpaperTexture,
  makeWoodFloorTexture,
} from "./paint";
import { twoTone } from "./shade";

export interface WorldHandles {
  zoneLiving: THREE.Group;
  zoneStreet: THREE.Group;
  zoneCrater: THREE.Group;
  yogi: ActorRig;
  mug: { group: THREE.Group; updateSteam: (phase: number) => void };
  aura: AuraHandle;
  sword: EnergySwordHandle;
  goggleGlint: THREE.Sprite;
  afterimages: THREE.Group[];
  barrage: BarrageHandle;
  floorDebris: DebrisRingHandle;
  smokePuffs: THREE.Group;
  craterSmoke: THREE.Group;
  throwPillows: THREE.Mesh[];
  heroTableLiving: THREE.Group;
  heroTableCrater: THREE.Group;
  mugCraterPedestal: THREE.Vector3;
  mugSideTablePos: THREE.Vector3;
  houseIntact: THREE.Group;
  houseSplitGroup: THREE.Group;
  houseHalfL: THREE.Group;
  houseHalfR: THREE.Group;
  splitGlowCore: THREE.Mesh;
  windowShards: THREE.Group;
  toeImpactStars: THREE.Sprite;
  // Lighting rig
  skyMat: THREE.ShaderMaterial;
  moonMesh: THREE.Mesh;
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  lampWarmLight: THREE.PointLight;
  clockRedLight: THREE.PointLight;
  fireEmberLight: THREE.PointLight;
  streetLightL: THREE.PointLight;
  streetLightR: THREE.PointLight;
  craterSpotLight: THREE.PointLight;
  fireEmbers: THREE.Group;
}

function makeSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      cTop: { value: new THREE.Color("#07102c") },
      cMid: { value: new THREE.Color("#142556") },
      cHor: { value: new THREE.Color("#2a427c") },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 cTop;
      uniform vec3 cMid;
      uniform vec3 cHor;
      varying vec3 vWorldDir;
      void main() {
        float h = clamp(vWorldDir.y, 0.0, 1.0);
        vec3 col = h < 0.25 ? mix(cHor, cMid, h / 0.25) : mix(cMid, cTop, pow((h - 0.25) / 0.75, 0.75));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function makeStarfield(count = 260): THREE.Points {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const phi = ((i * 137.508) % 360) * (Math.PI / 180);
    const cosT = 0.14 + (((i * 73) % 100) / 100) * 0.85;
    const sinT = Math.sqrt(Math.max(0, 1 - cosT * cosT));
    const r = 74;
    pos[i * 3] = r * sinT * Math.cos(phi);
    pos[i * 3 + 1] = r * cosT;
    pos[i * 3 + 2] = r * sinT * Math.sin(phi);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: new THREE.Color(1.4, 1.5, 1.8),
    size: 0.42,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    toneMapped: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.noInk = true;
  pts.layers.set(NOINK);
  return pts;
}

interface ClipVert {
  p: THREE.Vector3;
  n: THREE.Vector3;
  uv: THREE.Vector2;
}

function lerpVert(a: ClipVert, b: ClipVert, t: number): ClipVert {
  return {
    p: new THREE.Vector3().lerpVectors(a.p, b.p, t),
    n: new THREE.Vector3().lerpVectors(a.n, b.n, t).normalize(),
    uv: new THREE.Vector2().lerpVectors(a.uv, b.uv, t),
  };
}

/**
 * Exact Sutherland-Hodgman polygon clipper against plane x = 0.
 * keepSign = -1 keeps x <= 0 (left half); keepSign = +1 keeps x >= 0 (right half).
 */
function clipTriByX0(
  v0: ClipVert,
  v1: ClipVert,
  v2: ClipVert,
  keepSign: -1 | 1,
  cutPts?: THREE.Vector3[]
): ClipVert[] {
  const input = [v0, v1, v2];
  const inside = (v: ClipVert) => (keepSign < 0 ? v.p.x <= 1e-6 : v.p.x >= -1e-6);
  const out: ClipVert[] = [];
  for (let i = 0; i < input.length; i++) {
    const cur = input[i];
    const nxt = input[(i + 1) % input.length];
    const curIn = inside(cur);
    const nxtIn = inside(nxt);
    if (curIn) {
      out.push(cur);
      if (!nxtIn) {
        const dx = nxt.p.x - cur.p.x;
        const t = Math.abs(dx) > 1e-8 ? -cur.p.x / dx : 0;
        const ip = lerpVert(cur, nxt, Math.max(0, Math.min(1, t)));
        ip.p.x = 0;
        out.push(ip);
        if (cutPts) cutPts.push(ip.p.clone());
      }
    } else if (nxtIn) {
      const dx = nxt.p.x - cur.p.x;
      const t = Math.abs(dx) > 1e-8 ? -cur.p.x / dx : 0;
      const ip = lerpVert(cur, nxt, Math.max(0, Math.min(1, t)));
      ip.p.x = 0;
      out.push(ip);
      if (cutPts) cutPts.push(ip.p.clone());
    }
  }
  return out;
}

/** Build a silhouette-fitted glowing interior wall on x = 0 directly from the real cut vertices! */
function buildSilhouetteCutCap(
  allCutPts: THREE.Vector3[],
  side: -1 | 1,
  glowMat: THREE.Material,
  charMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  if (allCutPts.length < 4) return g;

  let zMin = Infinity;
  let zMax = -Infinity;
  for (const p of allCutPts) {
    if (p.z < zMin) zMin = p.z;
    if (p.z > zMax) zMax = p.z;
  }
  const bins = 24;
  const dz = (zMax - zMin) / bins;
  if (dz <= 1e-4) return g;

  const yLo = new Float32Array(bins).fill(Infinity);
  const yHi = new Float32Array(bins).fill(-Infinity);
  for (const p of allCutPts) {
    const b = Math.min(bins - 1, Math.max(0, Math.floor((p.z - zMin) / dz)));
    if (p.y < yLo[b]) yLo[b] = p.y;
    if (p.y > yHi[b]) yHi[b] = p.y;
  }

  // Build clean glowing cut strip matching the exact House1.glb gable roof + porch silhouette!
  const pos: number[] = [];
  const xOff = side * 0.015;
  for (let i = 0; i < bins; i++) {
    if (!Number.isFinite(yHi[i]) || yHi[i] - yLo[i] < 0.08) continue;
    const za = zMin + i * dz;
    const zb = za + dz;
    const b0 = Math.max(0, yLo[i]);
    const t0 = yHi[i];
    // Two triangles per z bin on x = xOff plane
    pos.push(xOff, b0, za, xOff, b0, zb, xOff, t0, zb);
    pos.push(xOff, b0, za, xOff, t0, zb, xOff, t0, za);
  }
  if (pos.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const cap = new THREE.Mesh(geo, glowMat);
    cap.userData.noInk = true;
    cap.layers.set(NOINK);
    g.add(cap);
  }

  // Crisp dark charred edge strip strictly along the cut silhouette segments (paired per triangle)
  const rimPos: number[] = [];
  const rimT = 0.075;
  for (let i = 0; i + 1 < allCutPts.length; i += 2) {
    const a = allCutPts[i];
    const b = allCutPts[i + 1];
    const len = a.distanceTo(b);
    if (len < 0.04) continue;
    const rx = side * 0.022;
    const seg = new THREE.Vector3().subVectors(b, a).normalize();
    // Tiny perpendicular ribbon in YZ plane (normal along X)
    const perp = new THREE.Vector3(0, -seg.z, seg.y).multiplyScalar(rimT * 0.5);
    const a0 = new THREE.Vector3(rx, a.y + perp.y, a.z + perp.z);
    const a1 = new THREE.Vector3(rx, a.y - perp.y, a.z - perp.z);
    const b0 = new THREE.Vector3(rx, b.y + perp.y, b.z + perp.z);
    const b1 = new THREE.Vector3(rx, b.y - perp.y, b.z - perp.z);
    rimPos.push(a0.x, a0.y, a0.z, b0.x, b0.y, b0.z, b1.x, b1.y, b1.z);
    rimPos.push(a0.x, a0.y, a0.z, b1.x, b1.y, b1.z, a1.x, a1.y, a1.z);
  }
  if (rimPos.length > 0) {
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute("position", new THREE.Float32BufferAttribute(rimPos, 3));
    rGeo.computeVertexNormals();
    const rim = new THREE.Mesh(rGeo, charMat);
    rim.userData.noInk = true;
    rim.layers.set(NOINK);
    g.add(rim);
  }

  return g;
}

/**
 * Slice the EXACT normalized House1.glb group cleanly down x = 0 into two matching halves!
 * Preserves 100% of original porch, awning, columns, windows, door, shingles, colors, and UVs.
 */
function sliceHouseAtX0(source: THREE.Group): { left: THREE.Group; right: THREE.Group } {
  source.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(source.matrixWorld).invert();

  const left = new THREE.Group();
  const right = new THREE.Group();
  const cutPtsShared: THREE.Vector3[] = [];

  const glowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.05, 2.05, 2.65),
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const charMat = new THREE.MeshBasicMaterial({
    color: "#141016",
    side: THREE.DoubleSide,
  });

  const tmpM = new THREE.Matrix4();
  const tmpN = new THREE.Matrix3();

  source.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const geom = mesh.geometry;
    const posAttr = geom.attributes.position;
    if (!posAttr) return;
    const normAttr = geom.attributes.normal;
    const uvAttr = geom.attributes.uv;
    const index = geom.index;

    tmpM.multiplyMatrices(invRoot, mesh.matrixWorld);
    tmpN.getNormalMatrix(tmpM);

    const readV = (idx: number): ClipVert => {
      const p = new THREE.Vector3(posAttr.getX(idx), posAttr.getY(idx), posAttr.getZ(idx)).applyMatrix4(tmpM);
      const n = normAttr
        ? new THREE.Vector3(normAttr.getX(idx), normAttr.getY(idx), normAttr.getZ(idx)).applyMatrix3(tmpN).normalize()
        : new THREE.Vector3(0, 1, 0);
      const uv = uvAttr ? new THREE.Vector2(uvAttr.getX(idx), uvAttr.getY(idx)) : new THREE.Vector2(0, 0);
      return { p, n, uv };
    };

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const groups =
      geom.groups && geom.groups.length > 0
        ? geom.groups
        : [{ start: 0, count: index ? index.count : posAttr.count, materialIndex: 0 }];

    for (const grp of groups) {
      const matIdx = grp.materialIndex ?? 0;
      const baseMat = mats[matIdx] ?? mats[0];
      if (!baseMat) continue;
      // DoubleSide ensures glimpsing inside the hollow sliced house never back-face culls a wall!
      const halfMat = baseMat.clone();
      halfMat.side = THREE.DoubleSide;

      const makeBuilder = () => ({ pos: [] as number[], norm: [] as number[], uv: [] as number[] });
      const bL = makeBuilder();
      const bR = makeBuilder();

      const pushPoly = (b: ReturnType<typeof makeBuilder>, poly: ClipVert[]) => {
        for (let k = 1; k + 1 < poly.length; k++) {
          for (const v of [poly[0], poly[k], poly[k + 1]]) {
            b.pos.push(v.p.x, v.p.y, v.p.z);
            b.norm.push(v.n.x, v.n.y, v.n.z);
            b.uv.push(v.uv.x, v.uv.y);
          }
        }
      };

      const end = grp.start + grp.count;
      for (let i = grp.start; i + 2 < end; i += 3) {
        const i0 = index ? index.getX(i) : i;
        const i1 = index ? index.getX(i + 1) : i + 1;
        const i2 = index ? index.getX(i + 2) : i + 2;
        const v0 = readV(i0);
        const v1 = readV(i1);
        const v2 = readV(i2);

        const segBefore = cutPtsShared.length;
        const polyL = clipTriByX0(v0, v1, v2, -1, cutPtsShared);
        // Only keep exact pair segments (2 intersections per crossing triangle!)
        if (cutPtsShared.length - segBefore !== 2) {
          cutPtsShared.length = segBefore;
        }
        const polyR = clipTriByX0(v0, v1, v2, +1);

        if (polyL.length >= 3) pushPoly(bL, polyL);
        if (polyR.length >= 3) pushPoly(bR, polyR);
      }

      const finalize = (b: ReturnType<typeof makeBuilder>, parent: THREE.Group) => {
        if (b.pos.length === 0) return;
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(b.norm, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
        const m = new THREE.Mesh(g, halfMat);
        m.castShadow = true;
        m.receiveShadow = true;
        m.layers.set(0);
        parent.add(m);
      };
      finalize(bL, left);
      finalize(bR, right);
    }
  });

  // Add exact silhouette-fitted glowing cut cap + charred trim along the real sliced seam!
  left.add(buildSilhouetteCutCap(cutPtsShared, -1, glowMat, charMat));
  right.add(buildSilhouetteCutCap(cutPtsShared, +1, glowMat, charMat));

  return { left, right };
}

/** Shared neighbor block layout used identically by BOTH zoneStreet and zoneCrater! */
function populateSuburbanNeighbors(parent: THREE.Group, lib: GlbLibrary): THREE.Group {
  const lawnTex = makeLawnTexture();
  const roadTex = makeRoadTexture();

  // Wide lush midnight ground extending far into horizon fog (zero floating edge!)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    twoTone(new THREE.MeshLambertMaterial({ map: lawnTex, color: "#42704e" }))
  );
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  parent.add(ground);

  // Suburban asphalt street in front of the houses
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 7.6),
    twoTone(new THREE.MeshLambertMaterial({ map: roadTex, color: "#687088" }))
  );
  road.rotation.x = -Math.PI * 0.5;
  road.position.set(0, 0.01, 7.4);
  road.receiveShadow = true;
  parent.add(road);

  // Concrete sidewalks & curbs
  const curbMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8d92a2" }));
  const walkFront = new THREE.Mesh(new THREE.BoxGeometry(120, 0.14, 1.6), curbMat);
  walkFront.position.set(0, 0.05, 3.0);
  walkFront.receiveShadow = true;
  parent.add(walkFront);
  const walkFar = new THREE.Mesh(new THREE.BoxGeometry(120, 0.14, 1.6), curbMat);
  walkFar.position.set(0, 0.05, 11.8);
  walkFar.receiveShadow = true;
  parent.add(walkFar);

  // Neighbor enclosed houses flanking left, right, and across the street!
  const placements: { key: keyof GlbLibrary; h: number; x: number; z: number; ry: number }[] = [
    { key: "house2", h: 7.4, x: -11.5, z: -2.6, ry: 0.04 },
    { key: "neighborGable", h: 7.8, x: 11.8, z: -2.2, ry: -0.05 },
    { key: "neighborCottage", h: 5.8, x: -22.5, z: -2.5, ry: 0.02 },
    { key: "house2", h: 7.0, x: 22.8, z: -2.4, ry: -0.08 },
    // Across the street & background skyline (pushed safely back to z=25.5 so exterior cameras never clip roofs!)
    { key: "neighborGable", h: 7.2, x: -9.5, z: 25.5, ry: Math.PI },
    { key: "neighborCottage", h: 6.0, x: 3.8, z: 26.2, ry: Math.PI + 0.04 },
    { key: "house1", h: 7.5, x: 15.0, z: 25.5, ry: Math.PI - 0.04 },
    { key: "neighborCottage", h: 6.2, x: -8.0, z: -18.5, ry: 0.15 },
    { key: "neighborGable", h: 8.2, x: 8.5, z: -19.5, ry: -0.1 },
  ];
  for (const p of placements) {
    const h = spawnGlb(lib, p.key, p.h);
    h.position.set(p.x, 0, p.z);
    h.rotation.y = p.ry;
    parent.add(h);
  }

  // Lush rounded NON-SNOW deciduous trees & leafy bushes (ZERO cone trees!)
  const treeSpots: { key: "tree1" | "tree2" | "birch1"; h: number; x: number; z: number; ry: number }[] = [
    { key: "tree1", h: 6.8, x: -6.2, z: -0.4, ry: 0.4 },
    { key: "tree2", h: 6.2, x: 6.4, z: -0.8, ry: 1.5 },
    { key: "birch1", h: 6.4, x: -16.8, z: -1.4, ry: 0.9 },
    { key: "tree1", h: 7.2, x: 17.2, z: -1.0, ry: 2.3 },
    { key: "tree2", h: 6.6, x: -1.5, z: -12.5, ry: 0.2 },
    { key: "birch1", h: 6.8, x: 12.2, z: -13.0, ry: 1.8 },
    { key: "tree1", h: 5.8, x: -12.0, z: -13.5, ry: 2.7 },
    { key: "tree2", h: 6.4, x: -17.5, z: 13.8, ry: 0.7 },
    { key: "birch1", h: 6.0, x: 9.2, z: 14.0, ry: 1.1 },
  ];
  for (const t of treeSpots) {
    const tree = spawnGlb(lib, t.key, t.h);
    tree.position.set(t.x, 0, t.z);
    tree.rotation.y = t.ry;
    parent.add(tree);
  }
  const bushSpots: [number, number, number][] = [
    [-4.8, 1.5, 0.9], [4.9, 1.4, 0.95], [-9.2, 1.8, 1.05], [9.4, 1.6, 0.85], [-14.2, 1.7, 1.0],
  ];
  bushSpots.forEach(([bx, bz, bh], i) => {
    const bush = spawnGlb(lib, i % 2 === 0 ? "bush1" : "bush2", bh);
    bush.position.set(bx, 0, bz);
    parent.add(bush);
  });

  // Glowing suburban streetlights along sidewalk
  for (const sx of [-7.8, 7.8, -20.5, 20.5]) {
    const lamp = spawnGlb(lib, "streetlight", 4.8);
    lamp.position.set(sx, 0.08, 3.4);
    parent.add(lamp);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.1, 1.1), toneMapped: false })
    );
    bulb.position.set(sx, 4.45, 3.8);
    bulb.userData.noInk = true;
    bulb.layers.set(NOINK);
    parent.add(bulb);
  }

  return parent;
}

export function buildToeTableWorld(scene: THREE.Scene, lib: GlbLibrary): WorldHandles {
  // =========================================================================
  // SKY & MOON (shared across zones, NOINK layer)
  // =========================================================================
  const skyMat = makeSkyMaterial();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(85, 32, 24), skyMat);
  sky.userData.noInk = true;
  sky.layers.set(NOINK);
  scene.add(sky);

  scene.add(makeStarfield(280));

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 24, 20),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.3, 2.8), toneMapped: false })
  );
  moonMesh.position.set(-14, 22, -46);
  moonMesh.userData.noInk = true;
  moonMesh.layers.set(NOINK);
  scene.add(moonMesh);

  // =========================================================================
  // LIGHTING RIG (Cozy Midnight Diorama <-> Blazing Anime Energy!)
  // =========================================================================
  const keyLight = new THREE.DirectionalLight("#a8c8ff", 1.85);
  keyLight.position.set(-6.5, 9.5, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -14;
  keyLight.shadow.camera.right = 14;
  keyLight.shadow.camera.top = 14;
  keyLight.shadow.camera.bottom = -14;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight("#4e6eb0", "#221e36", 0.72);
  scene.add(hemiLight);

  const lampWarmLight = new THREE.PointLight("#ffab52", 16, 10, 1.6);
  lampWarmLight.position.set(-2.35, 1.45, -1.75);
  scene.add(lampWarmLight);

  const clockRedLight = new THREE.PointLight("#ff3628", 5.5, 5.5, 1.8);
  clockRedLight.position.set(1.9, 2.35, -3.55);
  scene.add(clockRedLight);

  const fireEmberLight = new THREE.PointLight("#ff6e24", 11, 7.5, 1.6);
  fireEmberLight.position.set(-4.35, 0.55, 0.1);
  scene.add(fireEmberLight);

  const streetLightL = new THREE.PointLight("#ffbe62", 0, 14, 1.4);
  streetLightL.position.set(-7.8, 4.3, 4.0);
  scene.add(streetLightL);

  const streetLightR = new THREE.PointLight("#ffbe62", 0, 14, 1.4);
  streetLightR.position.set(7.8, 4.3, 4.0);
  scene.add(streetLightR);

  const craterSpotLight = new THREE.PointLight("#cbe0ff", 0, 16, 1.2);
  craterSpotLight.position.set(0, 5.5, 1.6);
  scene.add(craterSpotLight);

  // =========================================================================
  // ZONE 1: COZY MIDNIGHT LIVING ROOM DIORAMA
  // =========================================================================
  const zoneLiving = new THREE.Group();
  scene.add(zoneLiving);

  const woodFloorTex = makeWoodFloorTexture();
  const wallpaperTex = makeWallpaperTexture();
  const wainscotTex = makeWainscotTexture();
  const rugTex = makeRugTexture();
  const brickTex = makeBrickTexture();

  const RW = 10.4;
  const RD = 8.4;
  const RH = 4.0;

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    twoTone(new THREE.MeshPhongMaterial({ map: woodFloorTex, color: "#c49c74", specular: "#4e3422", shininess: 22 }))
  );
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  zoneLiving.add(floor);

  // Ceiling (full 4-wall enclosed box so camera never glimpses void!)
  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    twoTone(new THREE.MeshLambertMaterial({ color: "#26304c" }))
  );
  ceil.rotation.x = Math.PI * 0.5;
  ceil.position.y = RH;
  zoneLiving.add(ceil);

  // 4 Enclosed Walls (upper muted blue-sage wallpaper + lower cream wainscoting + molding trim!)
  const wallUpperMat = twoTone(new THREE.MeshLambertMaterial({ map: wallpaperTex, color: "#b6c2dc" }));
  const wallLowerMat = twoTone(new THREE.MeshLambertMaterial({ map: wainscotTex, color: "#b8b0a8" }));
  const trimMat = twoTone(new THREE.MeshLambertMaterial({ color: "#dfd7ca" }));

  const addWall = (w: number, x: number, z: number, ry: number) => {
    const wg = new THREE.Group();
    const low = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, 0.16), wallLowerMat);
    low.position.y = 0.575;
    low.receiveShadow = true;
    const up = new THREE.Mesh(new THREE.BoxGeometry(w, RH - 1.15, 0.16), wallUpperMat);
    up.position.y = 1.15 + (RH - 1.15) * 0.5;
    up.receiveShadow = true;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.09, 0.22), trimMat);
    rail.position.y = 1.15;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.14, 0.22), trimMat);
    base.position.y = 0.07;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.16, 0.24), trimMat);
    crown.position.y = RH - 0.08;
    wg.add(low, up, rail, base, crown);
    wg.position.set(x, 0, z);
    wg.rotation.y = ry;
    zoneLiving.add(wg);
  };
  addWall(RW, 0, -RD * 0.5, 0);               // Back wall (-Z)
  addWall(RW, 0, RD * 0.5, Math.PI);          // Front wall (+Z behind camera)
  addWall(RD, -RW * 0.5, 0, Math.PI * 0.5);   // Left wall (-X fireplace)
  addWall(RD, RW * 0.5, 0, -Math.PI * 0.5);   // Right wall (+X bookcase)

  // Glowing midnight moonlit window on back wall + curtains!
  const winGlowBack = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 1.72),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.32, 0.52, 0.96), toneMapped: false })
  );
  winGlowBack.position.set(-0.6, 2.25, -RD * 0.5 + 0.10);
  winGlowBack.userData.noInk = true;
  winGlowBack.layers.set(NOINK);
  zoneLiving.add(winGlowBack);
  // Subtle moon circle visible through window
  const winMoon = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.3, 2.8), toneMapped: false })
  );
  winMoon.position.set(-1.1, 2.65, -RD * 0.5 + 0.11);
  winMoon.userData.noInk = true;
  winMoon.layers.set(NOINK);
  zoneLiving.add(winMoon);

  const windowObj = spawnGlb(lib, "windowLarge", 1.85);
  windowObj.position.set(-0.6, 1.32, -RD * 0.5 + 0.18);
  zoneLiving.add(windowObj);

  const curtains = spawnGlb(lib, "curtains", 2.45);
  curtains.position.set(-0.6, 0.98, -RD * 0.5 + 0.34);
  zoneLiving.add(curtains);

  // Brick fireplace hearth on left wall + dying 2 AM embers!
  const chimneyBreast = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, RH, 2.2),
    twoTone(new THREE.MeshLambertMaterial({ map: brickTex, color: "#c49682" }))
  );
  chimneyBreast.position.set(-RW * 0.5 + 0.32, RH * 0.5, 0.1);
  chimneyBreast.receiveShadow = true;
  chimneyBreast.castShadow = true;
  zoneLiving.add(chimneyBreast);

  const fp = spawnGlb(lib, "fireplace", 1.38);
  fp.rotation.y = Math.PI * 0.5;
  fp.position.set(-RW * 0.5 + 0.65, 0, 0.1);
  zoneLiving.add(fp);

  const fireEmbers = new THREE.Group();
  const emberMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.95, 0.25), toneMapped: false });
  for (let i = 0; i < 4; i++) {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18 + (i % 2) * 0.08, 6), emberMat);
    fl.position.set(-RW * 0.5 + 0.62, 0.26, -0.15 + i * 0.15);
    fl.userData.noInk = true;
    fl.layers.set(NOINK);
    fireEmbers.add(fl);
  }
  zoneLiving.add(fireEmbers);

  // Framed midnight mountain art over fireplace
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.0, 1.32), twoTone(new THREE.MeshLambertMaterial({ color: "#3b2820" })));
  artFrame.position.set(-RW * 0.5 + 0.60, 2.35, 0.1);
  zoneLiving.add(artFrame);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.84),
    new THREE.MeshBasicMaterial({ map: makePaintingTexture() })
  );
  artCanvas.rotation.y = Math.PI * 0.5;
  artCanvas.position.set(-RW * 0.5 + 0.66, 2.35, 0.1);
  zoneLiving.add(artCanvas);

  // Round glowing red-hands 2:00 AM analog wall clock (ZERO digits / ZERO text!)
  const clockFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.036, 12, 32),
    twoTone(new THREE.MeshPhongMaterial({ color: "#c4943a", specular: "#fff2c2", shininess: 85 }))
  );
  clockFrame.position.set(1.9, 2.48, -RD * 0.5 + 0.16);
  zoneLiving.add(clockFrame);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.30, 32),
    new THREE.MeshBasicMaterial({
      map: makeAnalogClock2AMTexture(),
      color: new THREE.Color(1.45, 1.05, 1.05),
      toneMapped: false,
    })
  );
  clockFace.position.set(1.9, 2.48, -RD * 0.5 + 0.17);
  clockFace.userData.noInk = true;
  clockFace.layers.set(NOINK);
  zoneLiving.add(clockFace);

  // Center burgundy woven rug
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 2.8),
    twoTone(new THREE.MeshLambertMaterial({ map: rugTex, color: "#ccbec8" }))
  );
  rug.rotation.x = -Math.PI * 0.5;
  rug.position.set(0, 0.014, 0.35);
  rug.receiveShadow = true;
  zoneLiving.add(rug);

  // HERO WOODEN COFFEE TABLE (rich warm dark walnut tint so it pops unmistakably as wood!)
  const heroTableLiving = spawnGlb(lib, "coffeeTable", 0.48, { tintHex: "#6f3f1e" });
  heroTableLiving.position.set(0.0, 0, 0.35);
  heroTableLiving.rotation.y = 0.0;
  zoneLiving.add(heroTableLiving);

  // Sofa behind coffee table (rich cozy muted midnight-slate tint — NO bubblegum pink!)
  const sofa = spawnGlb(lib, "sofa", 0.92, { tintHex: "#3c5472" });
  sofa.position.set(0.0, 0, -1.65);
  zoneLiving.add(sofa);

  const throwPillows: THREE.Mesh[] = [];
  const pillowColors = ["#c85a4a", "#e2ad42", "#4e79a8"];
  const pillowSpots: [number, number, number][] = [
    [-0.78, 0.62, -1.55],
    [0.05, 0.60, -1.60],
    [0.82, 0.62, -1.52],
  ];
  pillowSpots.forEach(([px, py, pz], i) => {
    const pil = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.34, 0.14),
      twoTone(new THREE.MeshLambertMaterial({ color: pillowColors[i] }))
    );
    pil.position.set(px, py, pz);
    pil.rotation.set(-0.22, (i - 1) * 0.25, (i - 1) * 0.16);
    pil.castShadow = true;
    pil.userData.basePos = pil.position.clone();
    pil.userData.baseRot = pil.rotation.clone();
    throwPillows.push(pil);
    zoneLiving.add(pil);
  });

  // Side table beside sofa + warm glowing table lamp + coaster spot for Yogi's yellow mug!
  const sideTable = spawnGlb(lib, "sideTable", 0.64);
  sideTable.position.set(-1.95, 0, -1.65);
  zoneLiving.add(sideTable);

  const lampTable = spawnGlb(lib, "lampTable", 0.56);
  lampTable.position.set(-2.12, 0.64, -1.72);
  zoneLiving.add(lampTable);
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 0.9), toneMapped: false })
  );
  lampBulb.position.set(-2.12, 1.02, -1.72);
  lampBulb.userData.noInk = true;
  lampBulb.layers.set(NOINK);
  zoneLiving.add(lampBulb);

  const mugSideTablePos = new THREE.Vector3(-1.72, 0.64, -1.48);

  // Relaxed armchair angled inward + floor lamp + foreground leafy houseplant
  const armchair = spawnGlb(lib, "armchair", 0.90, { tintHex: "#445f6e" });
  armchair.position.set(2.45, 0, -0.55);
  armchair.rotation.y = -Math.PI * 0.68;
  zoneLiving.add(armchair);

  const floorLamp = spawnGlb(lib, "lampFloor", 1.65);
  floorLamp.position.set(2.65, 0, -2.55);
  zoneLiving.add(floorLamp);

  const bookcase = spawnGlb(lib, "bookcase", 2.05);
  bookcase.position.set(RW * 0.5 - 0.55, 0, -1.4);
  bookcase.rotation.y = -Math.PI * 0.5;
  zoneLiving.add(bookcase);

  const books = spawnGlb(lib, "books", 0.34);
  books.position.set(RW * 0.5 - 0.52, 1.12, -1.4);
  books.rotation.y = -Math.PI * 0.5;
  zoneLiving.add(books);

  // Foreground plants (also provides rich blurred bokeh foreground framing on CU/MS!)
  const plantA = spawnGlb(lib, "houseplant1", 0.95);
  plantA.position.set(-2.55, 0, 2.25);
  zoneLiving.add(plantA);

  const plantB = spawnGlb(lib, "houseplant3", 1.25);
  plantB.position.set(3.25, 0, -2.85);
  zoneLiving.add(plantB);

  const chandelier = spawnGlb(lib, "chandelier", 0.85);
  chandelier.position.set(0, RH - 0.85, 0.2);
  zoneLiving.add(chandelier);

  const tvStand = spawnGlb(lib, "tvStand", 0.60, { tintHex: "#6e462c" });
  tvStand.position.set(3.15, 0, 2.35);
  tvStand.rotation.y = -Math.PI * 0.72;
  zoneLiving.add(tvStand);
  const tv = spawnGlb(lib, "tv", 0.72);
  tv.position.set(3.15, 0.60, 2.35);
  tv.rotation.y = -Math.PI * 0.72;
  zoneLiving.add(tv);

  // Levitating floorboards & pebble debris ring (activates on floorShattered!)
  const floorDebris = createLevitatingDebris(26);
  floorDebris.group.position.set(0, 0, -0.5);
  zoneLiving.add(floorDebris.group);

  // Smooth cartoon smoke puffs around coffee table after 50-punch barrage
  const smokePuffs = new THREE.Group();
  smokePuffs.visible = false;
  smokePuffs.position.set(0, 0.4, 0.35);
  for (let i = 0; i < 12; i++) {
    const sm = new THREE.Mesh(
      new THREE.SphereGeometry(0.32 + (i % 3) * 0.14, 12, 10),
      new THREE.MeshBasicMaterial({
        color: "#b8bcd0",
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    const a = (i / 12) * Math.PI * 2;
    sm.position.set(Math.cos(a) * 0.75, 0.18 + (i % 3) * 0.28, Math.sin(a) * 0.55);
    sm.userData.noInk = true;
    sm.layers.set(NOINK);
    smokePuffs.add(sm);
  }
  zoneLiving.add(smokePuffs);

  // =========================================================================
  // ZONE 2: ENCLOSED MIDNIGHT SUBURBAN STREET & SLICEABLE HERO HOUSE
  // =========================================================================
  const zoneStreet = new THREE.Group();
  zoneStreet.visible = false;
  scene.add(zoneStreet);
  populateSuburbanNeighbors(zoneStreet, lib);

  // Intact hero house (sliced directly from its own real House1.glb triangles at x = 0!)
  const houseIntact = spawnGlb(lib, "house1", 7.4);
  houseIntact.position.set(0, 0, -2.0);
  zoneStreet.add(houseIntact);

  // Exact sliced left/right halves of House1.glb (100% identical porch, roof, windows, colors!)
  const { left: houseHalfL, right: houseHalfR } = sliceHouseAtX0(houseIntact);
  const houseSplitGroup = new THREE.Group();
  houseSplitGroup.visible = false;
  houseSplitGroup.position.set(0, 0, -2.0);
  const splitGlowCore = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 6.2),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.0, 2.35, 3.1),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
  );
  // Tucked cleanly inside the split height below Yogi (y = 7.65) so Yogi + sword stay crisp!
  splitGlowCore.position.set(0, 3.15, 0.4);
  splitGlowCore.userData.noInk = true;
  splitGlowCore.layers.set(NOINK);
  houseSplitGroup.add(houseHalfL, houseHalfR, splitGlowCore);
  zoneStreet.add(houseSplitGroup);

  // Exploding window glass shard bursts along the block!
  const windowShards = new THREE.Group();
  windowShards.visible = false;
  const shardMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.15, 2.15, 2.85),
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const flashMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 1.55, 0.45),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const shardOrigins: [number, number, number][] = [
    [-1.4, 2.1, 1.2],
    [1.4, 2.1, 1.2],
    [-10.8, 2.5, 0.8],
    [11.0, 2.6, 1.0],
    [0.0, 4.2, 1.2],
  ];
  shardOrigins.forEach(([ox, oy, oz], oi) => {
    // Subtle compact interior blast flash popping right out of each window (no giant flat yellow discs!)
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), flashMat);
    fl.userData.origin = new THREE.Vector3(ox, oy, oz - 0.12);
    fl.userData.vel = new THREE.Vector3(0, 0.18, 0.45);
    fl.userData.isFlash = true;
    fl.userData.noInk = true;
    fl.layers.set(NOINK);
    windowShards.add(fl);
    for (let k = 0; k < 12; k++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.56, 3), shardMat);
      m.userData.origin = new THREE.Vector3(ox, oy, oz);
      const a = (k / 12) * Math.PI * 2 + oi * 0.5;
      m.userData.vel = new THREE.Vector3(Math.cos(a) * 5.2, 2.4 + (k % 4) * 1.5, 4.2 + (k % 3) * 2.0);
      m.userData.noInk = true;
      m.layers.set(NOINK);
      windowShards.add(m);
    }
  });
  zoneStreet.add(windowShards);

  // =========================================================================
  // ZONE 3: SMOKING SUBURBAN CRATER AFTERMATH
  // =========================================================================
  const zoneCrater = new THREE.Group();
  zoneCrater.visible = false;
  scene.add(zoneCrater);
  populateSuburbanNeighbors(zoneCrater, lib);

  // Sculpted scorched dark-earth terraced blast crater where the hero house used to be!
  const craterBowl = new THREE.Mesh(
    new THREE.CircleGeometry(5.6, 36),
    twoTone(new THREE.MeshLambertMaterial({ map: makeCraterTexture(), color: "#b6a69c" }))
  );
  craterBowl.rotation.x = -Math.PI * 0.5;
  craterBowl.position.set(0, 0.03, -0.6);
  craterBowl.receiveShadow = true;
  zoneCrater.add(craterBowl);

  // Sculpted dark scorched earth rim mounds + splintered wooden planks surrounding the crater
  const rimMat = twoTone(new THREE.MeshLambertMaterial({ color: "#2d211b" }));
  const charPlankMat = twoTone(new THREE.MeshLambertMaterial({ color: "#4e3322" }));
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.22, 1), rimMat);
    mound.scale.set(1.35, 0.42, 1.1);
    mound.position.set(Math.cos(a) * 3.85, 0.14, -0.4 + Math.sin(a) * 3.4);
    mound.castShadow = true;
    mound.receiveShadow = true;
    zoneCrater.add(mound);
    if (i % 2 === 0) {
      const spl = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.20), charPlankMat);
      spl.position.set(Math.cos(a) * 2.5, 0.12, -0.2 + Math.sin(a) * 2.1);
      spl.rotation.set((i % 3) * 0.25, a + 0.4, 0.18);
      spl.castShadow = true;
      zoneCrater.add(spl);
    }
  }

  // Surviving charred wood stump pedestal positioned cleanly left-front in crater framing!
  const stump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.30, 0.62, 10),
    twoTone(new THREE.MeshLambertMaterial({ color: "#5c3820" }))
  );
  stump.position.set(-1.12, 0.31, 0.92);
  stump.castShadow = true;
  stump.receiveShadow = true;
  zoneCrater.add(stump);
  const mugCraterPedestal = new THREE.Vector3(-1.12, 0.62, 0.92);

  // Dead-center COMPLETELY UNTOUCHED gleaming walnut coffee table in the crater!
  const heroTableCrater = spawnGlb(lib, "coffeeTable", 0.48, { tintHex: "#6f3f1e" });
  heroTableCrater.position.set(0, 0.03, 0.25);
  zoneCrater.add(heroTableCrater);

  // Wispy gentle smoke curls along BACK crater rim ONLY (never blocks Yogi, yellow mug, or table!)
  const craterSmoke = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.28 + (i % 3) * 0.12, 10, 8),
      new THREE.MeshBasicMaterial({
        color: "#8f98b2",
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    const a = Math.PI + ((i + 0.5) / 8) * Math.PI; // back semicircle strictly z < -0.6!
    p.userData.baseX = Math.cos(a) * 3.1;
    p.userData.baseZ = -1.2 + Math.sin(a) * 2.1;
    p.userData.noInk = true;
    p.layers.set(NOINK);
    craterSmoke.add(p);
  }
  zoneCrater.add(craterSmoke);

  // =========================================================================
  // HERO MASCOT "YOGI" + SIGNATURE PROPS + ANIME VFX
  // =========================================================================
  const yogi = createActor3D({ role: "yogi", seed: 42, noInkLayer: NOINK });
  scene.add(yogi.root);

  const mug = createYellowMug(1.08, 0);
  scene.add(mug.group);

  const aura = createSuperSaiyanAura(NOINK);
  scene.add(aura.group);

  const sword = createEnergySword(NOINK);
  // Parent directly to Yogi's right hand bone (ZERO floating sword!)
  sword.group.position.set(0, -0.02, 0.05);
  sword.group.rotation.set(Math.PI * 0.48, 0, -0.15);
  yogi.rightHand.add(sword.group);

  const goggleGlint = createGlintSprite("#ffe85c", 0.38, NOINK);
  if (yogi.goggleGlintAnchor) {
    yogi.goggleGlintAnchor.add(goggleGlint);
  } else {
    scene.add(goggleGlint);
  }

  const afterimages = [
    createAfterimageClone("#4ce6ff", NOINK),
    createAfterimageClone("#ffd84d", NOINK),
    createAfterimageClone("#4ce6ff", NOINK),
  ];
  afterimages.forEach((cl) => scene.add(cl));

  const barrage = createPunchBarrageVfx(NOINK);
  barrage.group.position.set(0, 0, 0.35);
  zoneLiving.add(barrage.group);

  const toeImpactStars = createGlintSprite("#fff078", 0.72, NOINK);
  scene.add(toeImpactStars);

  // Ensure every non-world mesh (lights, sprites, particles, overlays) stays cleanly off InkPass!
  tagNoInk(scene);

  return {
    zoneLiving,
    zoneStreet,
    zoneCrater,
    yogi,
    mug,
    aura,
    sword,
    goggleGlint,
    afterimages,
    barrage,
    floorDebris,
    smokePuffs,
    craterSmoke,
    throwPillows,
    heroTableLiving,
    heroTableCrater,
    mugCraterPedestal,
    mugSideTablePos,
    houseIntact,
    houseSplitGroup,
    houseHalfL,
    houseHalfR,
    splitGlowCore,
    windowShards,
    toeImpactStars,
    skyMat,
    moonMesh,
    keyLight,
    hemiLight,
    lampWarmLight,
    clockRedLight,
    fireEmberLight,
    streetLightL,
    streetLightR,
    craterSpotLight,
    fireEmbers,
  };
}

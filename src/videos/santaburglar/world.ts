import * as THREE from "three";
import { GlbLibrary, spawnGlb } from "./assets";
import {
  brickHD,
  giftWrap,
  paintingArt,
  planksFloorHD,
  rugHD,
  snowGroundHD,
  wallpaperHD,
  wetRoadHD,
} from "./paint";
import {
  buildAlarmBox,
  buildCrowbar,
  buildJetSleigh,
  buildPowerCord,
  buildRingSparkle,
  buildSneaker,
  decorateChristmasTree,
} from "./props";
import { stylizeMaterial, twoTone } from "./shade";
import { NOINK } from "./ink";
import { ActorRig, createActor3D } from "../../lib/actor3d";

export interface WorldHandles {
  root: THREE.Group;
  zoneExterior: THREE.Group;
  zoneLiving: THREE.Group;
  zoneFlight: THREE.Group;
  // Shared lights (configured per shot!)
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  warmLampLight: THREE.PointLight;
  fireLight: THREE.PointLight;
  alarmLightExt: THREE.PointLight;
  alarmLightInt: THREE.PointLight;
  moonGlow: THREE.PointLight;
  // Dynamic props
  tvHero: THREE.Group;
  tvStandPos: THREE.Vector3;
  tvScreenMat: THREE.MeshBasicMaterial;
  tvCableMesh: THREE.Mesh | null;
  plug: THREE.Mesh;
  outletPos: THREE.Vector3;
  sparks: THREE.Group;
  alarmExt: ReturnType<typeof buildAlarmBox>;
  alarmInt: ReturnType<typeof buildAlarmBox>;
  crowbar: THREE.Group;
  sneakerL: THREE.Group;
  sneakerR: THREE.Group;
  ringSparkle: THREE.Group;
  sleighRig: ReturnType<typeof buildJetSleigh>;
  snowExt: THREE.Points;
  snowFlight: THREE.Points;
  clouds: THREE.Object3D[];
  treeOrnaments: THREE.Group;
  fireFlames: THREE.Group;
  skyMesh: THREE.Mesh;
  skyMat: THREE.ShaderMaterial;
  // Cast (all True 3D stylized actors!)
  actors: {
    burglar: ActorRig;
    santa: ActorRig;
    kid: ActorRig;
    mom: ActorRig;
    dad: ActorRig;
  };
  actorsFlight: {
    burglar: ActorRig;
    santa: ActorRig;
  };
  // Foreground framing props (toggled cleanly for depth)
  fgChair: THREE.Group;
}

function makeSkyDome(): { mesh: THREE.Mesh; mat: THREE.ShaderMaterial } {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      cTop: { value: new THREE.Color("#0e1d4c") },
      cMid: { value: new THREE.Color("#243d7d") },
      cHor: { value: new THREE.Color("#4e6aa8") },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 cTop, cMid, cHor; varying vec3 vP;
      void main(){
        float h = clamp(vP.y, 0.0, 1.0);
        vec3 col = mix(cHor, cMid, smoothstep(0.0, 0.25, h));
        col = mix(col, cTop, smoothstep(0.22, 0.72, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(140, 28, 18), mat);
  mesh.userData.noInk = true;
  mesh.layers.set(NOINK);
  return { mesh, mat };
}

let cachedDotTex: THREE.CanvasTexture | null = null;
function makeStarTex(): THREE.CanvasTexture {
  if (cachedDotTex) return cachedDotTex;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.38, "rgba(235,244,255,0.88)");
  gr.addColorStop(1, "rgba(200,220,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cachedDotTex = t;
  return t;
}

function makeSnowPoints(count: number, span: number, height: number, seed: number): THREE.Points {
  const pos = new Float32Array(count * 3);
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rnd() - 0.5) * span;
    pos[i * 3 + 1] = rnd() * height;
    pos[i * 3 + 2] = (rnd() - 0.5) * span;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: makeStarTex(),
    color: new THREE.Color(1.3, 1.4, 1.65),
    size: 0.24,
    transparent: true,
    alphaTest: 0.03,
    opacity: 0.90,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.noInk = true;
  pts.layers.set(NOINK);
  return pts;
}

function makeStarPoints(count: number, radius: number): THREE.Points {
  const pos = new Float32Array(count * 3);
  let s = 9001;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(rnd() * 0.85);
    pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = radius * Math.cos(phi) - 6;
    pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: makeStarTex(),
    color: new THREE.Color(1.6, 1.75, 2.1),
    size: 0.95,
    transparent: true,
    alphaTest: 0.03,
    fog: false,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.noInk = true;
  pts.layers.set(NOINK);
  return pts;
}

/** Stylized 3D cauliflower cloud cluster (guaranteed visible moonlit crown + lavender underside!). */
function make3DCloud(seed: number): THREE.Group {
  const g = new THREE.Group();
  const topMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f6eef8" }));
  const botMat = twoTone(new THREE.MeshLambertMaterial({ color: "#a4a8dc" }));
  const puffs: [number, number, number, number][] = [
    [-1.4, -0.05, 0, 0.85],
    [-0.55, 0.35, 0.08, 1.05],
    [0.45, 0.45, -0.05, 1.15],
    [1.45, 0.08, 0.04, 0.88],
    [0.0, -0.18, 0.12, 0.95],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [x, y, z, r] = puffs[i];
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(r * (0.9 + ((seed + i) % 3) * 0.08), 16, 12),
      y < 0 ? botMat : topMat
    );
    m.scale.set(1.25, 0.72, 0.82);
    m.position.set(x, y, z);
    g.add(m);
  }
  return g;
}

export function buildSantaBurglarWorld(lib: GlbLibrary): WorldHandles {
  const root = new THREE.Group();
  const { mesh: skyMesh, mat: skyMat } = makeSkyDome();
  root.add(skyMesh);

  // Shared lights (retuned dynamically per zone/beat!)
  const keyLight = new THREE.DirectionalLight("#ffe4bc", 2.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 48;
  keyLight.shadow.camera.left = -12;
  keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  root.add(keyLight);
  root.add(keyLight.target);

  const hemiLight = new THREE.HemisphereLight("#8cb0f0", "#4c3858", 0.95);
  root.add(hemiLight);

  const warmLampLight = new THREE.PointLight("#ffbe6e", 18, 12, 1.4);
  warmLampLight.position.set(-2.2, 2.35, -1.8);
  root.add(warmLampLight);

  const fireLight = new THREE.PointLight("#ff8030", 22, 10, 1.5);
  fireLight.position.set(-1.55, 0.72, -3.15);
  root.add(fireLight);

  const alarmLightExt = new THREE.PointLight("#ff2626", 0, 16, 1.2);
  alarmLightExt.position.set(1.9, 2.75, 1.0);
  root.add(alarmLightExt);

  const alarmLightInt = new THREE.PointLight("#ff2626", 0, 11, 1.3);
  alarmLightInt.position.set(2.3, 2.2, -3.3);
  root.add(alarmLightInt);

  const moonGlow = new THREE.PointLight("#c0dcff", 0, 40, 1.0);
  moonGlow.position.set(6, 12, -16);
  root.add(moonGlow);

  // =========================================================================
  // ZONE 1: EXTERIOR SUBURBAN CHRISTMAS EVE HOUSE (FULLY ENCLOSED 360°)
  // =========================================================================
  const zoneExterior = new THREE.Group();
  root.add(zoneExterior);

  // Wide snowy ground plane (blends smoothly into horizon fog)
  const snowGround = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    twoTone(new THREE.MeshLambertMaterial({ map: snowGroundHD(14, 14), color: "#eef4ff" }))
  );
  snowGround.rotation.x = -Math.PI * 0.5;
  snowGround.receiveShadow = true;
  zoneExterior.add(snowGround);

  // Glossy wet winter street + driveway (Phong specular highlights!)
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 5.2),
    twoTone(
      new THREE.MeshPhongMaterial({
        map: wetRoadHD(),
        specular: "#9cb8ec",
        shininess: 72,
      })
    )
  );
  road.rotation.x = -Math.PI * 0.5;
  road.position.set(0, 0.02, 8.6);
  road.receiveShadow = true;
  zoneExterior.add(road);

  const driveway = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 7.6),
    twoTone(
      new THREE.MeshPhongMaterial({
        map: wetRoadHD(),
        specular: "#8daee6",
        shininess: 60,
      })
    )
  );
  driveway.rotation.x = -Math.PI * 0.5;
  driveway.position.set(0, 0.025, 3.2);
  driveway.receiveShadow = true;
  zoneExterior.add(driveway);

  // Hero fully-enclosed 2-story house GLB — illuminate REAL recessed window glass warm HDR amber!
  const heroHouse = spawnGlb(lib, "house1", 7.4);
  heroHouse.position.set(0, 0, -2.5);
  heroHouse.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach((mat) => {
      const n = (mat.name || "").toLowerCase();
      if (n.includes("window") || n.includes("glass")) {
        const gm = mat as THREE.MeshLambertMaterial;
        if (gm.emissive) {
          gm.emissive.setRGB(1.85, 1.15, 0.42);
          gm.emissiveIntensity = 1.0;
        }
      }
    });
  });
  zoneExterior.add(heroHouse);

  // Surrounding neighbor houses (no floating edges or empty void!)
  const n1 = spawnGlb(lib, "house2", 6.8, { tintHex: "#e6d8e8" });
  n1.position.set(-12.2, 0, -4.2);
  n1.rotation.y = 0.08;
  zoneExterior.add(n1);

  const n2 = spawnGlb(lib, "house1", 7.0, { tintHex: "#d6e2f4" });
  n2.position.set(12.5, 0, -4.8);
  n2.rotation.y = -0.10;
  zoneExterior.add(n2);

  // Distant suburban silhouette row melting cleanly into horizon fog
  for (const [hx, hz, rot, key, h] of [
    [-20, -18, 0.2, "house2", 7.2],
    [-8, -22, -0.05, "house1", 6.8],
    [6, -24, 0.12, "house2", 7.4],
    [18, -20, -0.15, "house1", 6.9],
  ] as const) {
    const dh = spawnGlb(lib, key, h);
    dh.position.set(hx, 0, hz);
    dh.rotation.y = rot;
    zoneExterior.add(dh);
  }

  // Real snowy pine & birch trees (ZERO cone trees!)
  const treeSpots: [number, number, number, "pineSnow1" | "pineSnow2" | "birchSnow"][] = [
    [-5.8, 0.5, 5.4, "pineSnow1"],
    [-6.6, -5.2, 6.2, "pineSnow2"],
    [5.8, 0.8, 5.2, "pineSnow2"],
    [7.2, -5.4, 6.5, "pineSnow1"],
    [-4.2, -10.5, 7.0, "birchSnow"],
    [4.4, -10.8, 6.6, "birchSnow"],
    [-10.5, 4.2, 4.8, "pineSnow1"],
    [10.2, 3.8, 5.0, "pineSnow2"],
  ];
  for (const [tx, tz, th, tk] of treeSpots) {
    const t = spawnGlb(lib, tk, th);
    t.position.set(tx, 0, tz);
    t.rotation.y = tx * 1.1;
    zoneExterior.add(t);
  }

  // Foreground snow bushes for framing depth
  for (const [bx, bz, bh] of [[-2.9, 4.4, 0.85], [3.0, 4.2, 0.92], [-4.5, 1.8, 0.78]]) {
    const b = spawnGlb(lib, "bushSnow", bh);
    b.position.set(bx, 0, bz);
    zoneExterior.add(b);
  }

  // Streetlights with warm HDR bulbs
  for (const sx of [-4.6, 4.8]) {
    const sl = spawnGlb(lib, "streetlight", 4.9);
    sl.position.set(sx, 0, 6.2);
    sl.rotation.y = sx < 0 ? 0.5 : -0.5;
    zoneExterior.add(sl);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 2.4, 1.1) })
    );
    bulb.position.set(sx + (sx < 0 ? 0.65 : -0.65), 4.45, 6.2);
    bulb.userData.noInk = true;
    bulb.layers.set(NOINK);
    zoneExterior.add(bulb);
  }

  // Exterior flashing house alarm box mounted cleanly on front right siding beside porch
  const alarmExt = buildAlarmBox();
  alarmExt.group.scale.setScalar(1.45);
  alarmExt.group.position.set(2.38, 1.85, 0.35);
  zoneExterior.add(alarmExt.group);

  // Exterior moon + stars + falling snow (tucked cleanly inside frame away from left edge)
  const extMoon = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 24, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.2) })
  );
  extMoon.position.set(10.5, 22, -46);
  extMoon.userData.noInk = true;
  extMoon.layers.set(NOINK);
  zoneExterior.add(extMoon);
  zoneExterior.add(makeStarPoints(260, 88));
  const snowExt = makeSnowPoints(320, 26, 14, 42);
  zoneExterior.add(snowExt);

  // =========================================================================
  // ZONE 2: COZY FULLY ENCLOSED LIVING ROOM (4 WALLS + CEILING + FLOOR)
  // =========================================================================
  const zoneLiving = new THREE.Group();
  root.add(zoneLiving);

  const RW = 9.0, RD = 8.4, RH = 3.9;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    twoTone(new THREE.MeshLambertMaterial({ map: planksFloorHD(4, 4) }))
  );
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  zoneLiving.add(floor);

  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    twoTone(new THREE.MeshLambertMaterial({ color: "#eee6d8" }))
  );
  ceil.rotation.x = Math.PI * 0.5;
  ceil.position.y = RH;
  zoneLiving.add(ceil);

  const wallMat = twoTone(new THREE.MeshLambertMaterial({ map: wallpaperHD(3, 1) }));
  const wallBack = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), wallMat);
  wallBack.position.set(0, RH * 0.5, -RD * 0.5);
  wallBack.receiveShadow = true;
  const wallFront = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), wallMat);
  wallFront.rotation.y = Math.PI;
  wallFront.position.set(0, RH * 0.5, RD * 0.5);
  const wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(RD, RH), wallMat);
  wallLeft.rotation.y = Math.PI * 0.5;
  wallLeft.position.set(-RW * 0.5, RH * 0.5, 0);
  wallLeft.receiveShadow = true;
  const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(RD, RH), wallMat);
  wallRight.rotation.y = -Math.PI * 0.5;
  wallRight.position.set(RW * 0.5, RH * 0.5, 0);
  wallRight.receiveShadow = true;
  zoneLiving.add(wallBack, wallFront, wallLeft, wallRight);

  // Crisp baseboard + crown molding trim along walls
  const trimMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f6f0e6" }));
  for (const [x, y, z, sx, sy, sz] of [
    [0, 0.08, -RD * 0.5 + 0.04, RW, 0.16, 0.08],
    [0, RH - 0.08, -RD * 0.5 + 0.04, RW, 0.16, 0.08],
    [-RW * 0.5 + 0.04, 0.08, 0, 0.08, 0.16, RD],
    [RW * 0.5 - 0.04, 0.08, 0, 0.08, 0.16, RD],
  ]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), trimMat);
    t.position.set(x, y, z);
    zoneLiving.add(t);
  }

  // Woven holiday plaid rug flush on floor
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 3.6),
    twoTone(new THREE.MeshLambertMaterial({ map: rugHD() }))
  );
  rug.rotation.x = -Math.PI * 0.5;
  rug.position.set(0.15, 0.01, -0.45);
  rug.receiveShadow = true;
  zoneLiving.add(rug);

  // Fireplace GLB + brick hearth backdrop + animated glowing HDR flames!
  const hearth = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 3.9, 0.42),
    twoTone(new THREE.MeshLambertMaterial({ map: brickHD(1, 2) }))
  );
  hearth.position.set(-1.35, 1.95, -4.02);
  hearth.castShadow = true;
  hearth.receiveShadow = true;
  zoneLiving.add(hearth);

  const fireplace = spawnGlb(lib, "fireplace", 1.38);
  fireplace.position.set(-1.35, 0, -3.56);
  zoneLiving.add(fireplace);

  const fireFlames = new THREE.Group();
  fireFlames.position.set(-1.35, 0.25, -3.45);
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.11 + (i % 2) * 0.04, 0.42 + (i % 3) * 0.12, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? new THREE.Color(3.2, 1.4, 0.25) : new THREE.Color(3.8, 2.3, 0.5),
      })
    );
    f.position.set((i - 2) * 0.12, 0.22, (i % 2) * 0.04);
    f.userData.noInk = true;
    f.layers.set(NOINK);
    fireFlames.add(f);
  }
  zoneLiving.add(fireFlames);

  // Framed winter landscape painting (ZERO text!) above fireplace
  const frameMat = twoTone(new THREE.MeshPhongMaterial({ color: "#b8903c", specular: "#ffeaa0", shininess: 65 }));
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.08, 0.08), frameMat);
  artFrame.position.set(-1.35, 2.36, -3.79);
  const artFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.30, 0.90),
    new THREE.MeshBasicMaterial({ map: paintingArt() })
  );
  artFace.position.set(-1.35, 2.36, -3.74);
  artFace.userData.noInk = true;
  artFace.layers.set(NOINK);
  zoneLiving.add(artFrame, artFace);

  // Window + curtains on back wall showing moonlit snowy sky outside!
  const winBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.7),
    new THREE.MeshBasicMaterial({ color: "#1c346e" })
  );
  winBackdrop.position.set(1.55, 2.1, -4.16);
  winBackdrop.userData.noInk = true;
  winBackdrop.layers.set(NOINK);
  zoneLiving.add(winBackdrop);
  const winMoon = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.5, 2.3) })
  );
  winMoon.position.set(1.88, 2.48, -4.14);
  winMoon.userData.noInk = true;
  winMoon.layers.set(NOINK);
  zoneLiving.add(winMoon);

  const winFrame = spawnGlb(lib, "windowLarge", 1.85);
  winFrame.position.set(1.55, 1.2, -4.08);
  zoneLiving.add(winFrame);

  const curtains = spawnGlb(lib, "curtains", 2.25);
  curtains.position.set(1.55, 0.92, -3.96);
  zoneLiving.add(curtains);

  // Chandelier overhead (tucked cleanly higher so bottom edge never clips close-ups)
  const chand = spawnGlb(lib, "chandelier", 0.62);
  chand.position.set(0.0, 3.30, -0.45);
  zoneLiving.add(chand);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const cb = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.3, 1.2) })
    );
    cb.position.set(Math.cos(a) * 0.30, 3.55, -0.45 + Math.sin(a) * 0.30);
    cb.userData.noInk = true;
    cb.layers.set(NOINK);
    zoneLiving.add(cb);
  }

  // Real CC0 GLB furniture layout (generous clear center floor for actors!)
  const sofa = spawnGlb(lib, "sofa", 0.92);
  sofa.position.set(1.25, 0, -2.55);
  zoneLiving.add(sofa);

  const coffee = spawnGlb(lib, "coffeeTable", 0.48);
  coffee.position.set(1.25, 0, -1.45);
  zoneLiving.add(coffee);

  const booksProp = spawnGlb(lib, "books", 0.14);
  booksProp.position.set(1.42, 0.48, -1.42);
  booksProp.rotation.y = 0.25;
  zoneLiving.add(booksProp);

  // Armchair placed near front-left to double as gorgeous blurred foreground framing prop!
  const fgChair = spawnGlb(lib, "armchair", 0.96);
  fgChair.position.set(-2.95, 0, 1.45);
  fgChair.rotation.y = 0.95;
  zoneLiving.add(fgChair);

  const bookshelf = spawnGlb(lib, "bookcase", 1.95);
  bookshelf.position.set(-3.95, 0, -2.7);
  bookshelf.rotation.y = Math.PI * 0.5;
  zoneLiving.add(bookshelf);

  const floorLamp = spawnGlb(lib, "lampFloor", 1.72);
  floorLamp.position.set(-3.35, 0, -2.65);
  zoneLiving.add(floorLamp);
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.3, 1.1) })
  );
  lampBulb.position.set(-3.35, 1.56, -2.65);
  lampBulb.userData.noInk = true;
  lampBulb.layers.set(NOINK);
  zoneLiving.add(lampBulb);

  const sideTable = spawnGlb(lib, "sideTable", 0.65);
  sideTable.position.set(-0.2, 0, -3.55);
  zoneLiving.add(sideTable);

  const tableLamp = spawnGlb(lib, "lampTable", 0.46);
  tableLamp.position.set(-0.2, 0.65, -3.55);
  zoneLiving.add(tableLamp);

  // Stairs + doorway on the right side where Kid & Parents enter!
  const stairs = spawnGlb(lib, "stairs", 2.4);
  stairs.position.set(3.45, 0, -0.35);
  stairs.rotation.y = -Math.PI * 0.5;
  zoneLiving.add(stairs);

  const entryDoor = spawnGlb(lib, "doorway", 2.38);
  entryDoor.position.set(4.18, 0, 1.45);
  entryDoor.rotation.y = -Math.PI * 0.5;
  zoneLiving.add(entryDoor);

  // Decorated real PineTree_1 GLB Christmas Tree + wrapped gifts underneath!
  const xmasTree = spawnGlb(lib, "pineTree", 2.75);
  xmasTree.position.set(3.15, 0, -2.95);
  const treeOrnaments = decorateChristmasTree(xmasTree);
  zoneLiving.add(xmasTree);

  const giftSpecs: [number, number, number, string, string, number][] = [
    [2.65, 0, -2.35, "#d63242", "#f6d464", 0.36],
    [3.12, 0, -2.18, "#2b8a62", "#f0e8da", 0.30],
    [2.82, 0.34, -2.32, "#3868b8", "#f6a0c0", 0.24],
    [3.52, 0, -2.42, "#e08e32", "#f6f2e8", 0.34],
  ];
  giftSpecs.forEach(([gx, gy, gz, bg, rib, h], idx) => {
    const gift = new THREE.Mesh(
      new THREE.BoxGeometry(h * 1.15, h, h * 1.15),
      twoTone(new THREE.MeshLambertMaterial({ map: giftWrap(String(idx), bg, rib) }))
    );
    gift.position.set(gx, gy + h * 0.5, gz);
    gift.rotation.y = idx * 0.55;
    gift.castShadow = true;
    gift.receiveShadow = true;
    zoneLiving.add(gift);
  });

  // Hero TV stand + removable TV + glowing screen + animated power cord!
  const tvStandPos = new THREE.Vector3(-2.65, 0.58, -1.75);
  const tvStand = spawnGlb(lib, "tvStand", 0.58);
  tvStand.position.set(-2.65, 0, -1.75);
  tvStand.rotation.y = 0.52;
  zoneLiving.add(tvStand);

  const tvHero = new THREE.Group();
  const tvGlb = spawnGlb(lib, "tv", 0.72);
  tvHero.add(tvGlb);
  // Subtle colored screen insert (glows blue-gold until unplugged!)
  const tvScreenMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.05, 1.65) });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.56), tvScreenMat);
  tvScreen.position.set(0, 0.40, 0.06);
  tvScreen.userData.noInk = true;
  tvScreen.layers.set(NOINK);
  tvHero.add(tvScreen);
  tvHero.position.copy(tvStandPos);
  tvHero.rotation.y = 0.52;
  zoneLiving.add(tvHero);

  const { cordGroup, outletPos, plug, sparks } = buildPowerCord();
  // Live curved rubber power cord connecting the back of the TV to the wall plug!
  const tvCableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.65, 0.72, -1.85),
        new THREE.Vector3(-2.62, 0.42, -2.85),
        outletPos.clone(),
      ]),
      14,
      0.014,
      6,
      false
    ),
    twoTone(new THREE.MeshLambertMaterial({ color: "#1c1f29" }))
  );
  tvCableMesh.castShadow = true;
  cordGroup.add(tvCableMesh);
  zoneLiving.add(cordGroup);

  // Interior wall alarm box (blinks red quietly -> blazes at finale!)
  const alarmInt = buildAlarmBox();
  alarmInt.group.position.set(2.55, 2.25, -4.12);
  zoneLiving.add(alarmInt.group);

  // Hero bone-attached props
  const crowbar = buildCrowbar();
  const sneakerL = buildSneaker();
  const sneakerR = buildSneaker();
  const ringSparkle = buildRingSparkle();
  ringSparkle.visible = false;
  zoneLiving.add(ringSparkle);

  // Living-room Cast (True 3D stylized actors!)
  const actors = {
    burglar: createActor3D({ role: "burglar", seed: 1, materialAdapter: stylizeMaterial }),
    santa: createActor3D({ role: "santa", seed: 2, materialAdapter: stylizeMaterial }),
    kid: createActor3D({ role: "kid", seed: 3, materialAdapter: stylizeMaterial }),
    mom: createActor3D({ role: "mom", seed: 4, materialAdapter: stylizeMaterial }),
    dad: createActor3D({ role: "dad", seed: 5, materialAdapter: stylizeMaterial }),
  };
  Object.values(actors).forEach((a) => root.add(a.root));

  // Attach crowbar to burglar right hand by default (can re-parent to kid!)
  crowbar.position.set(0, -0.02, 0.08);
  crowbar.rotation.set(0.35, 0, -0.2);
  actors.burglar.rightHand.add(crowbar);

  // =========================================================================
  // ZONE 3: HONEYMOON JET-SLEIGH FLIGHT (MOON, STARS, DRIFTING CLOUDS)
  // =========================================================================
  const zoneFlight = new THREE.Group();
  root.add(zoneFlight);

  // Flight Moon (positioned squarely inside the upper sky cone of our camera!)
  const flightMoon = new THREE.Mesh(
    new THREE.SphereGeometry(4.6, 28, 20),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.45, 2.1) })
  );
  flightMoon.position.set(-4.5, 4.6, -24);
  flightMoon.userData.noInk = true;
  flightMoon.layers.set(NOINK);
  zoneFlight.add(flightMoon);

  zoneFlight.add(makeStarPoints(420, 75));

  // Layered 3D puffy moonlit clouds drifting across lower sky & behind jet-sleigh!
  const clouds: THREE.Object3D[] = [];
  const cloudSpots: [number, number, number, number][] = [
    [-3.6, -1.6, -2.5, 1.35],
    [0.8, -2.4, -1.2, 1.6],
    [4.4, -1.4, -3.5, 1.4],
    [-6.2, -0.4, -6.5, 1.75],
    [-1.2, -0.9, -7.8, 1.65],
    [3.5, -1.8, -6.0, 1.5],
    [-4.8, -3.1, -1.0, 1.85],
    [1.8, -3.6, -2.2, 2.05],
    [6.5, -2.8, -5.2, 1.8],
    [-8.0, 1.6, -11.0, 1.55],
    [6.2, 2.2, -12.5, 1.45],
    [0.2, 3.8, -16.0, 1.35],
  ];
  cloudSpots.forEach(([cx, cy, cz, sc], idx) => {
    const cg = make3DCloud(idx);
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(sc);
    zoneFlight.add(cg);
    clouds.push(cg);
  });

  const sleighRig = buildJetSleigh();
  zoneFlight.add(sleighRig.group);

  const actorsFlight = {
    santa: createActor3D({ role: "santa", seed: 12, materialAdapter: stylizeMaterial }),
    burglar: createActor3D({ role: "burglar", seed: 11, materialAdapter: stylizeMaterial }),
  };
  // Place actors cleanly inside the sleigh bench facing +X!
  actorsFlight.santa.root.position.set(-0.22, 0.42, -0.32);
  actorsFlight.burglar.root.position.set(-0.22, 0.42, 0.32);
  actorsFlight.santa.root.rotation.y = Math.PI * 0.5;
  actorsFlight.burglar.root.rotation.y = Math.PI * 0.5;
  sleighRig.group.add(actorsFlight.santa.root, actorsFlight.burglar.root);

  const snowFlight = makeSnowPoints(240, 24, 16, 108);
  zoneFlight.add(snowFlight);

  // Initial state: hide inactive zones
  zoneLiving.visible = false;
  zoneFlight.visible = false;

  return {
    root,
    zoneExterior,
    zoneLiving,
    zoneFlight,
    keyLight,
    hemiLight,
    warmLampLight,
    fireLight,
    alarmLightExt,
    alarmLightInt,
    moonGlow,
    tvHero,
    tvStandPos,
    tvScreenMat,
    tvCableMesh,
    plug,
    outletPos,
    sparks,
    alarmExt,
    alarmInt,
    crowbar,
    sneakerL,
    sneakerR,
    ringSparkle,
    sleighRig,
    snowExt,
    snowFlight,
    clouds,
    treeOrnaments,
    fireFlames,
    skyMesh,
    skyMat,
    actors,
    actorsFlight,
    fgChair,
  };
}

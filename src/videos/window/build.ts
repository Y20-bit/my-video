import * as THREE from "three";
import { NOINK } from "./ink";
import { twoTone } from "./shade";
import { BEATS, BOUNCER_STAGE, WIN, glide, shotAt, type StageMode } from "./story";

const lam = (opts: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(opts));
const phong = (opts: THREE.MeshPhongMaterialParameters) => twoTone(new THREE.MeshPhongMaterial(opts));

function seededRng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function makeTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 1) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g, seededRng(seed));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** Warm cream-sand cabin wall panels (never pale purple/grey) */
const makeCabinWallTex = () =>
  makeTex(1024, 1024, (g, r) => {
    g.fillStyle = "#f2e8d6";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16; i++) {
      const x = r() * 1024, y = r() * 1024, rad = 90 + r() * 180;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.5 ? "rgba(255,252,244,0.16)" : "rgba(175,152,124,0.09)");
      gr.addColorStop(1, "rgba(242,232,214,0)");
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (const x of [256, 512, 768]) {
      g.fillStyle = "rgba(130,118,104,0.32)"; g.fillRect(x - 2, 0, 4, 1024);
      g.fillStyle = "rgba(255,253,246,0.45)"; g.fillRect(x + 2, 0, 2, 1024);
    }
    g.fillStyle = "#dfd4c2"; g.fillRect(0, 740, 1024, 284);
    g.fillStyle = "rgba(115,104,92,0.36)"; g.fillRect(0, 740, 1024, 4);
  }, 11);

const makeCarpetTex = () =>
  makeTex(1024, 1024, (g, r) => {
    g.fillStyle = "#344970";
    g.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 1024; y += 24) {
      g.fillStyle = y % 48 === 0 ? "rgba(150,180,226,0.16)" : "rgba(28,38,64,0.2)";
      g.fillRect(0, y, 1024, 8);
    }
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(198,218,246,0.1)" : "rgba(24,34,58,0.12)";
      g.fillRect(r() * 1024, r() * 1024, 6, 4);
    }
  }, 22);

/** Rich warm crimson tufted VIP velvet wall (brightened so shadows never go muddy purple) */
const makeVelvetWallTex = () =>
  makeTex(1024, 1024, (g) => {
    g.fillStyle = "#a63042";
    g.fillRect(0, 0, 1024, 1024);
    const step = 96;
    g.strokeStyle = "rgba(72,18,28,0.46)";
    g.lineWidth = 4;
    for (let y = 0; y <= 1024 + step; y += step) {
      for (let x = 0; x <= 1024 + step; x += step) {
        const cx = x + ((Math.round(y / step) % 2) * step) / 2;
        g.beginPath();
        g.moveTo(cx, y - step / 2); g.lineTo(cx + step / 2, y);
        g.lineTo(cx, y + step / 2); g.lineTo(cx - step / 2, y);
        g.closePath(); g.stroke();
        g.fillStyle = "#621826";
        g.beginPath(); g.arc(cx, y, 7, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,205,196,0.34)";
        g.beginPath(); g.arc(cx - 2, y - 2, 2.8, 0, Math.PI * 2); g.fill();
      }
    }
  }, 33);

const makeCloudTex = (variant: number, golden: boolean) =>
  makeTex(1024, 512, (g, r) => {
    g.clearRect(0, 0, 1024, 512);
    const puffs = 11 + (variant % 4);
    const baseFill = golden ? "#ffe2b6" : "#ffffff";
    const shadeFill = golden ? "#e295a8" : "#a8cff8";
    const circles: Array<[number, number, number]> = [];
    for (let i = 0; i < puffs; i++) {
      const u = i / (puffs - 1);
      const cx = 170 + u * 680 + (r() - 0.5) * 70;
      const arch = Math.sin(u * Math.PI);
      const cy = 310 - arch * 125 + (r() - 0.5) * 45;
      circles.push([cx, cy, 75 + arch * 78 + r() * 32]);
    }
    g.fillStyle = shadeFill;
    for (const [cx, cy, rad] of circles) { g.beginPath(); g.arc(cx, cy + 26, rad * 0.98, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = baseFill;
    for (const [cx, cy, rad] of circles) { g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); }
  }, 100 + variant * 19 + (golden ? 500 : 0));

const makeFrostTex = () =>
  makeTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.translate(128, 128);
    g.strokeStyle = "#eef9ff";
    g.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate((i * Math.PI) / 3);
      g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -90); g.stroke();
      g.lineWidth = 6;
      for (const y of [-40, -66]) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(-22, y - 18); g.moveTo(0, y); g.lineTo(22, y - 18); g.stroke();
      }
      g.restore();
    }
  }, 44);

/** Multi-part 3D airline seat; locally faces -Z, so rotate Y by +Math.PI/2 to face forward (-X) */
function createAirlineSeat(
  fabricMat: THREE.Material,
  clothMat: THREE.Material,
  plasticMat: THREE.Material,
  metalMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  for (const x of [-0.21, 0.21]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.34), metalMat);
    leg.position.set(x, 0.22, 0.02);
    g.add(leg);
  }
  const pan = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.13, 0.52), fabricMat);
  pan.position.set(0, 0.48, 0); pan.castShadow = true; pan.receiveShadow = true;
  const frontLip = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.56, 12), fabricMat);
  frontLip.rotation.z = Math.PI / 2; frontLip.position.set(0, 0.48, -0.25);
  g.add(pan, frontLip);

  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.52, 0.22);
  backGroup.rotation.x = -0.1;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.86, 0.11), fabricMat);
  back.position.set(0, 0.43, 0); back.castShadow = true; back.receiveShadow = true;
  backGroup.add(back);
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.13), fabricMat);
    wing.position.set(s * 0.25, 0.7, -0.04); wing.rotation.y = s * 0.32;
    backGroup.add(wing);
  }
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 0.125), clothMat);
  cloth.position.set(0, 0.7, -0.005);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.022), plasticMat);
  tray.position.set(0, 0.35, 0.064);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.028), metalMat);
  latch.position.set(0, 0.5, 0.068);
  backGroup.add(cloth, tray, latch);
  g.add(backGroup);

  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.46), metalMat);
    arm.position.set(s * 0.29, 0.68, -0.02);
    g.add(arm);
  }
  return g;
}

export class WindowWorldSets {
  readonly group = new THREE.Group();

  private cabinGroup = new THREE.Group();
  private fgSeatback = new THREE.Group();
  private pressureAuraGroup = new THREE.Group();
  private cabinLampLight: THREE.PointLight;

  private exteriorGroup = new THREE.Group();
  private turbineFan!: THREE.Group;
  private cloudSprites: Array<{ mesh: THREE.Mesh; baseX: number; speed: number; idx: number }> = [];
  private cloudDayTex: THREE.CanvasTexture[] = [];
  private cloudGoldTex: THREE.CanvasTexture[] = [];
  private frostGroup = new THREE.Group();
  private frostCards: Array<{ mesh: THREE.Mesh; basePos: THREE.Vector3; speed: number }> = [];

  private cutawayBackdrop: THREE.Mesh;

  private bouncerGroup = new THREE.Group();
  private clubDoor!: THREE.Mesh;
  private clubDoorBase!: Float32Array;
  private clubSpotLight: THREE.PointLight;

  private disposables: Array<{ dispose(): void }> = [];

  constructor() {
    this.cabinLampLight = new THREE.PointLight("#ffe6be", 2.8, 5.5, 1.4);
    this.clubSpotLight = new THREE.PointLight("#ffe0b2", 5.2, 9.0, 1.2);

    this.buildCabin();
    this.buildExterior();
    this.cutawayBackdrop = this.buildCutawayBackdrop();
    this.buildBouncerStage();

    this.group.add(this.cabinGroup, this.exteriorGroup, this.cutawayBackdrop, this.bouncerGroup);
  }

  private buildCabin() {
    const wallTex = makeCabinWallTex();
    const carpTex = makeCarpetTex();
    const wallMat = lam({ map: wallTex });
    const floorMat = lam({ map: carpTex });
    const seatBlue = lam({ color: "#3264a8" });
    const seatCloth = lam({ color: "#faf4e8" });
    const trimPlastic = phong({ color: "#e6dfd2", specular: "#ffffff", shininess: 48 });
    const darkMetal = phong({ color: "#505c72", specular: "#c8d4e4", shininess: 68 });

    // Cabin floor + glowing aisle strip
    const floor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 4.4), floorMat);
    floor.position.set(0.3, -0.06, 2.1); floor.receiveShadow = true;
    this.cabinGroup.add(floor);

    const aisleGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 0.045),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.45, 1.05), toneMapped: false }),
    );
    aisleGlow.rotation.x = -Math.PI / 2;
    aisleGlow.position.set(0.3, 0.008, 1.55);
    aisleGlow.layers.set(NOINK);
    this.cabinGroup.add(aisleGlow);

    // Cabin walls flanking the window cutaway opening (window spans X in [-0.48, 0.48], Y in [0.83, 1.87])
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.7, 0.14), wallMat);
    leftWall.position.set(-1.68, 1.35, 0.05);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 0.14), wallMat);
    rightWall.position.set(2.08, 1.35, 0.05);
    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.84, 0.14), wallMat);
    lowerWall.position.set(0, 0.42, 0.05);
    const upperWall = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.82, 0.14), wallMat);
    upperWall.position.set(0, 2.28, 0.05);
    for (const rx of [-0.54, 0.54, 1.48]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.065, 2.65, 0.09), trimPlastic);
      rib.position.set(rx, 1.32, 0.11);
      this.cabinGroup.add(rib);
    }
    this.cabinGroup.add(leftWall, rightWall, lowerWall, upperWall);

    // Overhead bin + glowing warm reading lamp + glowing red seatbelt sign
    const bin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.52, 0.92), trimPlastic);
    bin.position.set(0.4, 2.48, 0.52); bin.rotation.x = 0.2;
    const binLatch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.04), darkMetal);
    binLatch.position.set(0.24, 2.27, 0.96);
    this.cabinGroup.add(bin, binLatch);

    const lampLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.4, 1.7), toneMapped: false }),
    );
    lampLens.position.set(0.24, 2.18, 0.58); lampLens.layers.set(NOINK);
    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.05, 0.02),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.45, 0.35), toneMapped: false }),
    );
    signBox.position.set(-0.08, 2.18, 0.58); signBox.layers.set(NOINK);
    this.cabinGroup.add(lampLens, signBox);

    this.cabinLampLight.position.set(0.2, 2.02, 0.88);
    this.cabinGroup.add(this.cabinLampLight);

    // FORWARD-FACING AIRLINE SEATS (rotation.y = Math.PI/2 -> backrest sits behind passenger at +X, NEVER blocking camera!)
    const heroSeat = createAirlineSeat(seatBlue, seatCloth, trimPlastic, darkMetal);
    heroSeat.rotation.y = Math.PI / 2;
    heroSeat.position.set(0.28, 0, 0.56);
    this.cabinGroup.add(heroSeat);

    // Aft background cabin row behind the passenger for authentic depth
    const backRowWin = createAirlineSeat(seatBlue, seatCloth, trimPlastic, darkMetal);
    backRowWin.rotation.y = Math.PI / 2;
    backRowWin.position.set(1.22, 0, 0.56);
    const backRowAisle = createAirlineSeat(seatBlue, seatCloth, trimPlastic, darkMetal);
    backRowAisle.rotation.y = Math.PI / 2;
    backRowAisle.position.set(1.22, 0, 1.24);
    this.cabinGroup.add(backRowWin, backRowAisle);

    // Softly blurred foreground framing seatback on the far left (row in front, x = -0.82, never blocks window/passenger)
    const fgSeat = createAirlineSeat(seatBlue, seatCloth, trimPlastic, darkMetal);
    fgSeat.rotation.y = Math.PI / 2;
    fgSeat.position.set(-0.92, 0, 0.54);
    this.fgSeatback.add(fgSeat);
    this.cabinGroup.add(this.fgSeatback);

    // Shot 4 pressurized soda-can rings pulsing inside cabin (NOINK + HDR)
    const auraMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.1, 1.25, 0.35), transparent: true, opacity: 0.72, side: THREE.DoubleSide, toneMapped: false,
    });
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.22 + i * 0.13, 0.246 + i * 0.13, 36), auraMat);
      ring.position.set(WIN[0], WIN[1], 0.14 + i * 0.07);
      ring.layers.set(NOINK);
      this.pressureAuraGroup.add(ring);
    }
    this.pressureAuraGroup.visible = false;
    this.cabinGroup.add(this.pressureAuraGroup);

    this.disposables.push(wallTex, carpTex, wallMat, floorMat, seatBlue, seatCloth, trimPlastic, darkMetal, auraMat);
  }

  private buildExterior() {
    const hullMat = phong({ color: "#f2f6fa", specular: "#ffffff", shininess: 85 });
    const stripeRed = lam({ color: "#e05543" });
    const stripeNavy = lam({ color: "#2d528a" });
    const wingMat = phong({ color: "#dce4ee", specular: "#ffffff", shininess: 70 });
    const engineMat = phong({ color: "#365f96", specular: "#d4e4f7", shininess: 82 });
    const bladeMat = phong({ color: "#4d586b", specular: "#e2ebf6", shininess: 92 });

    // SPLIT EXTERIOR FUSELAGE HULL: fore section (x < -0.48) + aft section (x > +0.48) + crown/belly strips
    // Leaves a 100% REAL OPEN CUTOUT around the hero oval window (x in [-0.48, 0.48], y in [0.83, 1.87])!
    const hullGeoSide = new THREE.CylinderGeometry(1.85, 1.85, 8.0, 32, 1, true, Math.PI * 0.15, Math.PI * 1.7);
    const hullFore = new THREE.Mesh(hullGeoSide, hullMat);
    hullFore.rotation.z = Math.PI / 2; hullFore.position.set(-4.48, 1.35, 1.78);
    const hullAft = new THREE.Mesh(hullGeoSide, hullMat);
    hullAft.rotation.z = Math.PI / 2; hullAft.position.set(4.48, 1.35, 1.78);
    // Upper crown & lower belly bridging the 0.96m hero window bay
    const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.35, 0.16), hullMat);
    bridgeTop.position.set(0, 2.54, -0.02);
    const bridgeBot = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.35, 0.16), hullMat);
    bridgeBot.position.set(0, 0.16, -0.02);
    this.exteriorGroup.add(hullFore, hullAft, bridgeTop, bridgeBot);

    // Airline livery cheatlines cleanly beneath the window line (y = 0.88 & 0.78)
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(16, 0.11, 0.05), stripeRed);
    stripe1.position.set(0.0, 0.89, -0.08);
    const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(16, 0.055, 0.05), stripeNavy);
    stripe2.position.set(0.0, 0.79, -0.08);
    this.exteriorGroup.add(stripe1, stripe2);

    // Neighbor exterior oval windows along fore & aft hull
    const extWinMat = phong({ color: "#4e76a6", specular: "#ffffff", shininess: 105 });
    for (const wx of [-2.12, -1.45, -0.78, 0.78, 1.45, 2.12]) {
      const ov = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.03, 20), extWinMat);
      ov.rotation.x = Math.PI / 2; ov.scale.set(0.82, 1, 1.15);
      ov.position.set(wx, 1.35, -0.075);
      this.exteriorGroup.add(ov);
    }

    // Swept jet wing + blended winglet + flap fairings (clearly visible through cabin window & exterior shots)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0); wingShape.lineTo(2.5, -0.4);
    wingShape.lineTo(1.2, -5.8); wingShape.lineTo(-0.35, -5.8);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
    wingGeo.rotateX(Math.PI / 2);
    const wing = new THREE.Mesh(wingGeo, wingMat);
    wing.position.set(-0.7, 0.72, -0.22);
    this.exteriorGroup.add(wing);

    const winglet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.09), stripeNavy);
    winglet.position.set(0.45, 1.05, -6.12); winglet.rotation.x = -0.35;
    this.exteriorGroup.add(winglet);

    for (const fz of [-1.4, -3.2, -4.6]) {
      const fairing = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.9, 10), wingMat);
      fairing.rotation.z = -Math.PI / 2; fairing.position.set(1.2, 0.56, fz);
      this.exteriorGroup.add(fairing);
    }

    // Turbine engine nacelle + intake chrome lip + spinning blades
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.36, 1.55, 24), engineMat);
    nacelle.rotation.z = Math.PI / 2; nacelle.position.set(-0.35, 0.24, -2.35);
    const intakeLip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 12, 24), wingMat);
    intakeLip.rotation.y = Math.PI / 2; intakeLip.position.set(-1.12, 0.24, -2.35);
    this.exteriorGroup.add(nacelle, intakeLip);

    this.turbineFan = new THREE.Group();
    this.turbineFan.position.set(-1.05, 0.24, -2.35);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), stripeRed);
    spinner.rotation.z = Math.PI / 2;
    this.turbineFan.add(spinner);
    for (let b = 0; b < 10; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.08), bladeMat);
      const a = (b / 10) * Math.PI * 2;
      blade.position.set(0, Math.cos(a) * 0.19, Math.sin(a) * 0.19); blade.rotation.x = a;
      this.turbineFan.add(blade);
    }
    this.exteriorGroup.add(this.turbineFan);

    // HDR contrail ribbon
    const contrailMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.45, 1.52, 1.66), transparent: true, opacity: 0.68, toneMapped: false, side: THREE.DoubleSide,
    });
    const contrail = new THREE.Mesh(new THREE.PlaneGeometry(20, 0.42), contrailMat);
    contrail.position.set(10.2, 0.24, -2.35); contrail.layers.set(NOINK);
    this.exteriorGroup.add(contrail);

    // Painterly rolling clouds (positioned at horizon height so they show clearly through the window too!)
    for (let i = 0; i < 4; i++) {
      this.cloudDayTex.push(makeCloudTex(i, false));
      this.cloudGoldTex.push(makeCloudTex(i, true));
    }
    const cloudGeo = new THREE.PlaneGeometry(1, 0.5);
    for (let i = 0; i < 20; i++) {
      const idx = i % 4;
      const mat = new THREE.MeshBasicMaterial({ map: this.cloudDayTex[idx], transparent: true, depthWrite: false });
      const m = new THREE.Mesh(cloudGeo, mat);
      const scale = 14 + (i % 5) * 5;
      const baseX = -46 + i * 5.8;
      m.scale.set(scale, scale, 1);
      m.position.set(baseX, -1.2 + (i % 4) * 1.4, -18 - (i % 6) * 10);
      m.layers.set(NOINK);
      this.exteriorGroup.add(m);
      this.cloudSprites.push({ mesh: m, baseX, speed: 0.15 + (i % 4) * 0.04, idx });
      this.disposables.push(mat);
    }

    // Crisp frost crystals hovering around the exterior window rim in Shot 3
    const fTex = makeFrostTex();
    const fMat = new THREE.MeshBasicMaterial({ map: fTex, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide });
    const fGeo = new THREE.PlaneGeometry(0.18, 0.18);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const m = new THREE.Mesh(fGeo, fMat);
      const basePos = new THREE.Vector3(Math.cos(a) * 0.34, 1.35 + Math.sin(a) * 0.38, -0.32 - (i % 3) * 0.18);
      m.position.copy(basePos);
      m.layers.set(NOINK);
      this.frostGroup.add(m);
      this.frostCards.push({ mesh: m, basePos, speed: 0.08 + i * 0.015 });
    }
    this.frostGroup.visible = false;
    this.exteriorGroup.add(this.frostGroup);

    this.disposables.push(hullGeoSide, hullMat, stripeRed, stripeNavy, wingMat, engineMat, bladeMat, extWinMat, contrailMat, cloudGeo, fTex, fMat, fGeo);
  }

  private buildCutawayBackdrop(): THREE.Mesh {
    const geo = new THREE.SphereGeometry(28, 24, 16);
    const mat = new THREE.MeshBasicMaterial({ color: "#192646", side: THREE.BackSide });
    const m = new THREE.Mesh(geo, mat);
    m.layers.set(NOINK); m.visible = false;
    this.disposables.push(geo, mat);
    return m;
  }

  private buildBouncerStage() {
    this.bouncerGroup.position.set(BOUNCER_STAGE[0], BOUNCER_STAGE[1], BOUNCER_STAGE[2]);
    const wallTex = makeVelvetWallTex();
    const wallMat = lam({ map: wallTex });
    const floorMat = lam({ color: "#543a46" });
    const wainscotMat = lam({ color: "#66372c" });
    const doorMat = lam({ color: "#b83546" });
    const frameMat = lam({ color: "#4a2a24" });
    const brassMat = phong({ color: "#f0c866", specular: "#fff8e0", shininess: 95 });
    const ropeMat = lam({ color: "#d62e44" });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.1, 5.6), floorMat);
    floor.position.set(0, -0.05, 0.6); floor.receiveShadow = true;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.0, 0.16), wallMat);
    backWall.position.set(0, 2.0, -1.1);
    const dado = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 0.2), wainscotMat);
    dado.position.set(0, 0.45, -1.06);
    this.bouncerGroup.add(floor, backWall, dado);

    // Bulging red club door framed cleanly on screen-left (x = -0.88 relative to BOUNCER_STAGE)
    const doorGeo = new THREE.BoxGeometry(0.14, 2.25, 1.15, 2, 12, 8);
    const pos = doorGeo.attributes.position as THREE.BufferAttribute;
    this.clubDoorBase = new Float32Array(pos.array.length);
    this.clubDoorBase.set(pos.array as Float32Array);
    this.clubDoor = new THREE.Mesh(doorGeo, doorMat);
    this.clubDoor.position.set(-0.88, 1.14, 0.05);
    this.clubDoor.castShadow = true;
    this.bouncerGroup.add(this.clubDoor);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 1.4), frameMat);
    lintel.position.set(-0.88, 2.36, 0.05);
    this.bouncerGroup.add(lintel);

    // Warm golden wall sconces + HDR neon VIP accent bar so club looks vibrant and cinematic
    const sconceGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 1.0), toneMapped: false });
    for (const sx of [-0.15, 0.72]) {
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 12), sconceGlow);
      shade.position.set(sx, 2.15, -0.94); shade.layers.set(NOINK);
      this.bouncerGroup.add(shade);
    }
    const neonBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.14, 0.8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 0.55, 1.5), toneMapped: false }),
    );
    neonBar.position.set(-0.78, 2.58, 0.05); neonBar.layers.set(NOINK);
    this.bouncerGroup.add(neonBar);

    this.clubSpotLight.position.set(0.15, 2.6, 1.4);
    this.bouncerGroup.add(this.clubSpotLight);

    // Brass stanchions + VIP rope on screen-right foreground
    for (const z of [-0.45, 0.65]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.94, 12), brassMat);
      post.position.set(0.92, 0.47, z);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), brassMat);
      knob.position.set(0.92, 0.96, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 14), brassMat);
      base.position.set(0.92, 0.025, z);
      this.bouncerGroup.add(post, knob, base);
    }
    const ropeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.92, 0.88, -0.45),
      new THREE.Vector3(0.92, 0.64, 0.1),
      new THREE.Vector3(0.92, 0.88, 0.65),
    ]);
    this.bouncerGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 18, 0.026, 8, false), ropeMat));

    this.disposables.push(wallTex, wallMat, floorMat, wainscotMat, doorMat, frameMat, brassMat, ropeMat, doorGeo, sconceGlow);
  }

  update(f: number, camPos: THREE.Vector3) {
    const sh = shotAt(f);
    const mode: StageMode = sh.mode;

    this.cabinGroup.visible = mode === "cabin";
    this.exteriorGroup.visible = mode === "exterior" || mode === "cabin";
    this.cutawayBackdrop.visible = mode === "cutaway";
    this.bouncerGroup.visible = mode === "bouncer";

    this.cabinLampLight.visible = mode === "cabin";
    this.clubSpotLight.visible = mode === "bouncer";

    const showFgSeat =
      mode === "cabin" &&
      ((f >= BEATS.hookFlash && f < BEATS.spotHole) || (f >= BEATS.napkinShot && f < BEATS.cutawayStart));
    this.fgSeatback.visible = showFgSeat;

    const sodaOn = f >= BEATS.sodaCanCut && f < BEATS.napkinShot;
    this.pressureAuraGroup.visible = sodaOn;
    if (sodaOn) {
      const s = 1 + 0.08 * Math.sin((f - BEATS.sodaCanCut) * 0.45);
      this.pressureAuraGroup.scale.set(s, s, 1);
    }

    if (this.exteriorGroup.visible) {
      this.turbineFan.rotation.x = f * 0.42;
      const isGold = sh.light === "golden";
      for (const c of this.cloudSprites) {
        const span = 116;
        c.mesh.position.x = ((((c.baseX + f * c.speed + 58) % span) + span) % span) - 58;
        const mat = c.mesh.material as THREE.MeshBasicMaterial;
        const target = isGold ? this.cloudGoldTex[c.idx] : this.cloudDayTex[c.idx];
        if (mat.map !== target) { mat.map = target; mat.needsUpdate = true; }
      }
    }

    const frostOn = f >= BEATS.frostCut && f < BEATS.sodaCanCut;
    this.frostGroup.visible = frostOn;
    if (frostOn) {
      const pop = glide((f - BEATS.frostCut) / 14);
      for (const fc of this.frostCards) {
        fc.mesh.position.set(
          fc.basePos.x + Math.sin(f * fc.speed) * 0.03,
          fc.basePos.y + Math.cos(f * fc.speed * 1.3) * 0.03,
          fc.basePos.z,
        );
        fc.mesh.scale.setScalar(pop * (0.85 + 0.15 * Math.sin(f * 0.25)));
        fc.mesh.lookAt(camPos);
      }
    }

    if (mode === "bouncer") {
      const slamCycle = ((f - BEATS.bouncerCut) % 18 + 18) % 18;
      const bulge = slamCycle < 6 ? Math.sin((slamCycle / 6) * Math.PI) : 0;
      const pos = this.clubDoor.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      const base = this.clubDoorBase;
      for (let i = 0; i < arr.length; i += 3) {
        const y = base[i + 1], z = base[i + 2];
        const dome = Math.max(0, 1 - (y / 1.125) ** 2) * Math.max(0, 1 - (z / 0.575) ** 2);
        arr[i] = base[i] + dome * bulge * 0.24;
        arr[i + 1] = y; arr[i + 2] = z;
      }
      pos.needsUpdate = true;
    }
  }

  dispose() {
    for (const d of this.disposables) d.dispose();
  }
}

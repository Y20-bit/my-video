// Blender-grade 3D World:
// - Hollow LatheGeometry turbofan cowls with 18 pitched metallic spinning blades, spiral spinner & wing pylon
// - Sculpted pillowed foil pretzel bag + 3D knotted pretzels on napkin + front-lit printed soda can w/ pull-tab
// - 3D frost-encrusted thermometer with hanging 3D icicles framed cleanly in golden stratosphere
// - Clouds hidden during cutaway (replaced by glowing blueprint studio floor grid)
// - Ornate paneled VIP club door with brass handle & glowing marquee
import * as THREE from "three";
import { NOINK } from "./ink";
import { twoTone } from "./shade";
import { BEATS, BOUNCER_STAGE, TRAY_CAN, shotAt, type StageMode } from "./story";

const lam = (opts: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(opts));
const phong = (opts: THREE.MeshPhongMaterialParameters) => twoTone(new THREE.MeshPhongMaterial(opts));

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function makeTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 1) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g, rng(seed));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

const makeAirlinerSkinTex = () =>
  makeTex(1024, 1024, (g, r) => {
    g.fillStyle = "#f4f7fc"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 14; i++) {
      const x = r() * 1024, y = r() * 1024, rad = 90 + r() * 160;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, "rgba(182,198,224,0.14)"); gr.addColorStop(1, "rgba(244,247,252,0)");
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.strokeStyle = "rgba(110,128,156,0.34)"; g.lineWidth = 2;
    for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
    for (let y = 0; y < 1024; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.fillStyle = "rgba(110,128,156,0.44)";
    for (let x = 6; x < 1024; x += 128) for (let y = 12; y < 1024; y += 24) {
      g.beginPath(); g.arc(x, y, 1.8, 0, Math.PI * 2); g.fill();
    }
  }, 5);

const makeCabinWallTex = () =>
  makeTex(1024, 1024, (g, r) => {
    g.fillStyle = "#f4ebdc"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16; i++) {
      const x = r() * 1024, y = r() * 1024, rad = 110 + r() * 170;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.5 ? "rgba(255,253,246,0.18)" : "rgba(170,150,124,0.09)");
      gr.addColorStop(1, "rgba(244,235,220,0)");
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (const x of [256, 512, 768]) {
      g.fillStyle = "rgba(128,116,102,0.26)"; g.fillRect(x - 2, 0, 4, 1024);
      g.fillStyle = "rgba(255,253,246,0.48)"; g.fillRect(x + 2, 0, 2, 1024);
    }
  }, 11);

const makeSeatFabricTex = () =>
  makeTex(512, 512, (g, r) => {
    g.fillStyle = "#3160a0"; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(22,44,82,0.28)"; g.lineWidth = 3;
    for (let i = -512; i < 1024; i += 14) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.stroke(); }
    for (let i = 0; i < 650; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(148,188,242,0.14)" : "rgba(20,38,72,0.16)";
      g.fillRect(r() * 512, r() * 512, 5, 3);
    }
    g.strokeStyle = "rgba(218,236,255,0.24)"; g.setLineDash([8, 6]); g.lineWidth = 2.5;
    for (const y of [128, 256, 384]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  }, 17);

/** Bright high-contrast printed Soda Can label (bold white/gold swoop + condensation droplets) */
const makeSodaLabelTex = () =>
  makeTex(512, 512, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#eb2f28"); gr.addColorStop(0.5, "#ff3f30"); gr.addColorStop(1, "#c72026");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    // Bold sweeping white & gold diagonal wave repeated around circumference with crisp dark-red border
    g.beginPath(); g.moveTo(0, 195);
    g.bezierCurveTo(128, 125, 256, 280, 384, 210);
    g.bezierCurveTo(448, 175, 480, 185, 512, 195);
    g.lineTo(512, 275);
    g.bezierCurveTo(480, 265, 448, 255, 384, 290);
    g.bezierCurveTo(256, 360, 128, 205, 0, 275);
    g.closePath();
    g.fillStyle = "#fffcf5"; g.fill();
    g.strokeStyle = "#8c0f14"; g.lineWidth = 7; g.stroke();
    g.strokeStyle = "#ffd147"; g.lineWidth = 10;
    g.beginPath(); g.moveTo(0, 188); g.bezierCurveTo(128, 118, 256, 273, 384, 203); g.bezierCurveTo(448, 168, 480, 178, 512, 188); g.stroke();
    // Stylized red badge circle + sparkle stars
    for (const cx of [128, 384]) {
      g.fillStyle = "#ffd147"; g.beginPath(); g.arc(cx, 232, 34, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e02b24"; g.beginPath(); g.arc(cx, 232, 24, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(cx - 6, 226, 7, 0, Math.PI * 2); g.fill();
    }
    // Crisp glossy water condensation beads
    for (let i = 0; i < 80; i++) {
      const x = r() * 512, y = 32 + r() * 448, rad = 2.2 + r() * 4.2;
      g.fillStyle = "rgba(80,10,12,0.32)"; g.beginPath(); g.arc(x + 1.5, y + 2.2, rad, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,252,250,0.58)"; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - rad * 0.35, y - rad * 0.35, rad * 0.34, 0, Math.PI * 2); g.fill();
    }
  }, 61);

/** Printed Airline Foil Pretzel Pouch Artwork (golden pretzel emblem + crisp stripes) */
const makePretzelBagTex = () =>
  makeTex(512, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 512, 512);
    gr.addColorStop(0, "#2f74c4"); gr.addColorStop(0.5, "#428de0"); gr.addColorStop(1, "#255da3");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    // Warm golden diagonal snack banner
    g.fillStyle = "#f7c948";
    g.beginPath(); g.moveTo(0, 140); g.lineTo(512, 100); g.lineTo(512, 340); g.lineTo(0, 380); g.closePath(); g.fill();
    g.fillStyle = "#fff6db";
    g.beginPath(); g.arc(256, 240, 108, 0, Math.PI * 2); g.fill();
    // Stylized pretzel icon in center of pouch
    g.strokeStyle = "#b8641d"; g.lineWidth = 26; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath();
    g.moveTo(205, 290); g.bezierCurveTo(155, 230, 185, 165, 256, 178);
    g.bezierCurveTo(327, 165, 357, 230, 307, 290);
    g.bezierCurveTo(275, 255, 237, 255, 205, 290); g.stroke();
    g.strokeStyle = "#e38c36"; g.lineWidth = 10; g.stroke();
    // Foil crimp ribs at top and bottom
    g.fillStyle = "rgba(255,255,255,0.28)";
    for (let x = 0; x < 512; x += 16) { g.fillRect(x, 0, 6, 36); g.fillRect(x, 476, 6, 36); }
  }, 67);

/** Painted Thermometer Scale Texture (icy blue -55° zone + red warm zone + crisp tick marks) */
const makeThermoScaleTex = () =>
  makeTex(256, 512, (g) => {
    g.fillStyle = "#f4f8fc"; g.fillRect(0, 0, 256, 512);
    // Icy cyan freezing lower half
    const gr = g.createLinearGradient(0, 120, 0, 480);
    gr.addColorStop(0, "#ffe4d4"); gr.addColorStop(0.42, "#d8f0ff"); gr.addColorStop(1, "#72cfff");
    g.fillStyle = gr; g.fillRect(16, 24, 224, 464);
    g.strokeStyle = "#20304a"; g.lineCap = "round";
    for (let i = 0; i <= 14; i++) {
      const y = 60 + i * 28;
      const major = i % 2 === 0;
      g.lineWidth = major ? 6 : 3.5;
      g.beginPath(); g.moveTo(24, y); g.lineTo(major ? 78 : 56, y); g.stroke();
      g.beginPath(); g.moveTo(232, y); g.lineTo(major ? 178 : 200, y); g.stroke();
    }
  }, 71);

const makeCarpetTex = () =>
  makeTex(1024, 1024, (g, r) => {
    g.fillStyle = "#344970"; g.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 1024; y += 24) {
      g.fillStyle = y % 48 === 0 ? "rgba(150,180,226,0.16)" : "rgba(28,38,64,0.2)";
      g.fillRect(0, y, 1024, 8);
    }
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(198,218,246,0.1)" : "rgba(24,34,58,0.12)";
      g.fillRect(r() * 1024, r() * 1024, 6, 4);
    }
  }, 22);

const makeWoodFloorTex = () =>
  makeTex(1024, 1024, (g, r) => {
    const cols = ["#7c5033", "#70452c", "#885a3b", "#754b2f"];
    for (let row = 0; row < 8; row++) {
      const y = row * 128, off = (row % 2) * 256;
      for (let i = -1; i < 3; i++) {
        const x = i * 512 + off;
        g.fillStyle = cols[(row * 3 + i + 4) % cols.length]; g.fillRect(x, y, 512, 128);
        g.strokeStyle = "rgba(42,22,12,0.25)"; g.lineWidth = 2;
        for (let k = 0; k < 6; k++) {
          const gy = y + 12 + k * 20;
          g.beginPath(); g.moveTo(x, gy); g.bezierCurveTo(x + 170, gy + (r() - 0.5) * 14, x + 340, gy + (r() - 0.5) * 14, x + 512, gy); g.stroke();
        }
        g.strokeStyle = "rgba(38,18,10,0.48)"; g.lineWidth = 4; g.strokeRect(x + 1, y + 1, 510, 126);
      }
    }
  }, 73);

const makeVelvetWallTex = () =>
  makeTex(1024, 1024, (g) => {
    g.fillStyle = "#b03245"; g.fillRect(0, 0, 1024, 1024);
    const step = 96; g.strokeStyle = "rgba(68,15,26,0.48)"; g.lineWidth = 4;
    for (let y = 0; y <= 1024 + step; y += step) {
      for (let x = 0; x <= 1024 + step; x += step) {
        const cx = x + ((Math.round(y / step) % 2) * step) / 2;
        g.beginPath(); g.moveTo(cx, y - step / 2); g.lineTo(cx + step / 2, y); g.lineTo(cx, y + step / 2); g.lineTo(cx - step / 2, y); g.closePath(); g.stroke();
        g.fillStyle = "#621826"; g.beginPath(); g.arc(cx, y, 7, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,212,202,0.38)"; g.beginPath(); g.arc(cx - 2, y - 2, 2.8, 0, Math.PI * 2); g.fill();
      }
    }
  }, 33);

const makeCloudTex = (variant: number, golden: boolean) =>
  makeTex(1024, 512, (g, r) => {
    g.clearRect(0, 0, 1024, 512);
    const puffs = 12 + (variant % 4);
    const baseFill = golden ? "#ffe2b6" : "#ffffff";
    const shadeFill = golden ? "#e295a8" : "#9ec8f5";
    const circles: Array<[number, number, number]> = [];
    for (let i = 0; i < puffs; i++) {
      const u = i / (puffs - 1);
      const cx = 160 + u * 700 + (r() - 0.5) * 70;
      const arch = Math.sin(u * Math.PI);
      const cy = 310 - arch * 130 + (r() - 0.5) * 45;
      circles.push([cx, cy, 78 + arch * 82 + r() * 32]);
    }
    g.fillStyle = shadeFill;
    for (const [cx, cy, rad] of circles) { g.beginPath(); g.arc(cx, cy + 28, rad * 0.98, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = baseFill;
    for (const [cx, cy, rad] of circles) { g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); }
  }, 100 + variant * 19 + (golden ? 500 : 0));

function ovalPath(cx: number, cy: number, rx: number, ry: number, segs = 52): THREE.Path {
  const p = new THREE.Path();
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const x = cx + Math.sign(ca) * Math.pow(Math.abs(ca), 0.84) * rx;
    const y = cy + Math.sign(sa) * Math.pow(Math.abs(sa), 0.84) * ry;
    if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
  }
  return p;
}

/** Builds a real HOLLOW Blender-style jet turbofan engine with 18 twisted spinning titanium blades! */
function createHollowTurbofan(
  cowlMat: THREE.Material,
  chromeMat: THREE.Material,
  ductMat: THREE.Material,
  bladeMat: THREE.Material,
  spinnerMat: THREE.Material,
  pylonMat: THREE.Material,
): { engineGroup: THREE.Group; fan: THREE.Group } {
  const engineGroup = new THREE.Group();

  // 1. Hollow aerodynamic cowl via LatheGeometry (open front & rear — NEVER blocks the spinning fan!)
  const cowlPts = [
    new THREE.Vector2(0.36, -0.78), // inner intake lip
    new THREE.Vector2(0.41, -0.82), // rounded chrome front lip
    new THREE.Vector2(0.47, -0.68), // outer nose curve
    new THREE.Vector2(0.50, -0.10), // widest mid-cowl
    new THREE.Vector2(0.44, 0.55),  // bypass taper
    new THREE.Vector2(0.38, 0.82),  // rear exhaust outer
    new THREE.Vector2(0.34, 0.82),  // rear exhaust inner
    new THREE.Vector2(0.36, 0.25),  // inner bypass wall
    new THREE.Vector2(0.36, -0.78), // close loop cleanly
  ];
  const cowlGeo = new THREE.LatheGeometry(cowlPts, 32);
  cowlGeo.rotateZ(Math.PI / 2); // intake faces -X (plane nose), exhaust faces +X!
  const cowl = new THREE.Mesh(cowlGeo, cowlMat);
  cowl.castShadow = true;
  engineGroup.add(cowl);

  // Gleaming polished aluminum intake nose ring
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.044, 14, 32), chromeMat);
  lip.rotation.y = Math.PI / 2; lip.position.x = -0.80;
  engineGroup.add(lip);

  // Dark inner compressor backing disc recessed behind the blades so the hollow duct has deep contrast
  const backDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 24), ductMat);
  backDisc.rotation.z = Math.PI / 2; backDisc.position.x = -0.22;
  // Core exhaust nozzle sticking out rear
  const coreNozzle = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 20), ductMat);
  coreNozzle.rotation.z = -Math.PI / 2; coreNozzle.position.x = 0.98;
  // Aerodynamic wing pylon strut connecting engine to wing underside
  const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.16), pylonMat);
  pylon.position.set(0.12, 0.46, 0);
  engineGroup.add(backDisc, coreNozzle, pylon);

  // 2. SPINNING 18-BLADE TITANIUM FAN + WHITE-TIPPED SPIRAL SPINNER CONE (sits right inside intake at x = -0.58!)
  const fan = new THREE.Group();
  fan.position.x = -0.58;
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.28, 18), spinnerMat);
  spinner.rotation.z = Math.PI / 2; spinner.position.x = -0.10;
  const spinnerTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 14), chromeMat);
  spinnerTip.rotation.z = Math.PI / 2; spinnerTip.position.x = -0.20;
  fan.add(spinner, spinnerTip);

  const bladeGeo = new THREE.BoxGeometry(0.018, 0.34, 0.068);
  for (let b = 0; b < 18; b++) {
    const a = (b / 18) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.x = a;
    const bl = new THREE.Mesh(bladeGeo, bladeMat);
    bl.position.set(0, 0.20, 0);
    bl.rotation.y = 0.48; // realistic aerodynamic airfoil pitch so blades catch sunlight!
    holder.add(bl);
    fan.add(holder);
  }
  engineGroup.add(fan);
  return { engineGroup, fan };
}

function createAirlineSeat(
  fabricMat: THREE.Material, clothMat: THREE.Material, plasticMat: THREE.Material, metalMat: THREE.Material, trayOpen = false,
) {
  const g = new THREE.Group();
  for (const x of [-0.2, 0.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 0.34), metalMat);
    leg.position.set(x, 0.22, 0.02); g.add(leg);
  }
  const pan = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.13, 0.5), fabricMat);
  pan.position.set(0, 0.48, 0); pan.castShadow = true; pan.receiveShadow = true;
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.54, 14), fabricMat);
  lip.rotation.z = Math.PI / 2; lip.position.set(0, 0.48, -0.24);
  g.add(pan, lip);

  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.52, 0.21); backGroup.rotation.x = -0.1;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.86, 0.11), fabricMat);
  back.position.set(0, 0.43, 0); back.castShadow = true; back.receiveShadow = true;
  backGroup.add(back);
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.26, 0.13), fabricMat);
    wing.position.set(s * 0.24, 0.7, -0.04); wing.rotation.y = s * 0.32;
    backGroup.add(wing);
  }
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.125), clothMat);
  cloth.position.set(0, 0.7, -0.005);
  backGroup.add(cloth);

  if (trayOpen) {
    // Detailed molded tray table with raised bevelled rim + cup-holder recess + metal struts
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.024, 0.34), plasticMat);
    table.position.set(0, 0.32, 0.24); table.rotation.x = 0.1;
    const rimF = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.012, 0.014), plasticMat);
    rimF.position.set(0, 0.312, 0.405);
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.34), plasticMat);
    rimL.position.set(-0.245, 0.33, 0.24); rimL.rotation.x = 0.1;
    const cup = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.005, 8, 20), metalMat);
    cup.rotation.x = Math.PI / 2 + 0.1; cup.position.set(-0.14, 0.334, 0.25);
    for (const sx of [-0.18, 0.18]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.02), metalMat);
      strut.position.set(sx, 0.24, 0.14); strut.rotation.x = 0.65;
      backGroup.add(strut);
    }
    backGroup.add(table, rimF, rimL, cup);
  } else {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.022), plasticMat);
    tray.position.set(0, 0.35, 0.064);
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.024, 0.028), metalMat);
    latch.position.set(0, 0.50, 0.068);
    backGroup.add(tray, latch);
  }
  g.add(backGroup);

  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.072, 0.44), metalMat);
    arm.position.set(s * 0.28, 0.68, -0.02); g.add(arm);
  }
  return g;
}

export class WindowWorldSets {
  readonly group = new THREE.Group();

  private exteriorJetGroup = new THREE.Group();
  private jetRoot = new THREE.Group();
  private fanL!: THREE.Group;
  private fanR!: THREE.Group;
  private windLines!: THREE.InstancedMesh;
  private windSeeds: Array<{ x: number; y: number; z: number; spd: number }>;
  private frostThermoGroup = new THREE.Group();
  private frostCrystals!: THREE.InstancedMesh;
  private frostSeeds: Array<{ x: number; y: number; z: number; spd: number; phase: number; s: number }>;

  private cabinGroup = new THREE.Group();
  private sodaCanGroup = new THREE.Group();
  private sodaFizzMesh!: THREE.InstancedMesh;
  private cabinLampLight: THREE.PointLight;
  private traySpotLight: THREE.PointLight;

  private cloudGroup = new THREE.Group();
  private cloudSprites: Array<{ mesh: THREE.Mesh; baseX: number; speed: number; idx: number; isExt?: boolean }> = [];
  private cloudDayTex: THREE.CanvasTexture[] = [];
  private cloudGoldTex: THREE.CanvasTexture[] = [];

  private bouncerGroup = new THREE.Group();
  private clubDoor!: THREE.Mesh;
  private clubDoorBase!: Float32Array;
  private doorWaveRing!: THREE.Mesh;
  private clubSpotLight: THREE.PointLight;

  private dummy = new THREE.Object3D();
  private disposables: Array<{ dispose(): void }> = [];

  constructor() {
    this.cabinLampLight = new THREE.PointLight("#ffe8c2", 3.0, 6.0, 1.3);
    this.traySpotLight = new THREE.PointLight("#fff5e6", 1.15, 2.4, 1.4);
    this.clubSpotLight = new THREE.PointLight("#ffe2b5", 5.4, 9.5, 1.2);
    this.windSeeds = Array.from({ length: 34 }, (_, i) => ({
      x: -7 + (i * 0.45) % 14,
      y: -1.8 + ((i * 29) % 100) * 0.036,
      z: -3.4 - ((i * 19) % 100) * 0.036,
      spd: 0.30 + (i % 5) * 0.06,
    }));
    this.frostSeeds = Array.from({ length: 42 }, (_, i) => ({
      x: -4.5 + ((i * 37) % 100) * 0.06,
      y: -0.6 + ((i * 53) % 100) * 0.024,
      z: -4.2 + ((i * 29) % 100) * 0.026,
      spd: 0.14 + (i % 5) * 0.035,
      phase: i * 0.47,
      s: 0.65 + (i % 4) * 0.25,
    }));

    this.buildClouds();
    this.buildExteriorJet();
    this.buildCabin();
    this.buildBouncerStage();

    this.group.add(this.cloudGroup, this.exteriorJetGroup, this.cabinGroup, this.bouncerGroup);
  }

  private buildClouds() {
    for (let i = 0; i < 4; i++) {
      this.cloudDayTex.push(makeCloudTex(i, false));
      this.cloudGoldTex.push(makeCloudTex(i, true));
    }
    const cloudGeo = new THREE.PlaneGeometry(1, 0.5);
    // 14 clouds in -Z (seen cleanly through cabin windows)
    for (let i = 0; i < 14; i++) {
      const idx = i % 4;
      const mat = new THREE.MeshBasicMaterial({ map: this.cloudDayTex[idx], transparent: true, depthWrite: false });
      const m = new THREE.Mesh(cloudGeo, mat);
      const scale = 16 + (i % 5) * 6;
      const baseX = -46 + i * 7.2;
      m.scale.set(scale, scale, 1);
      m.position.set(baseX, -2.8 + (i % 5) * 1.15, -18 - (i % 5) * 10);
      m.layers.set(NOINK);
      this.cloudGroup.add(m);
      this.cloudSprites.push({ mesh: m, baseX, speed: 0.16 + (i % 4) * 0.04, idx });
      this.disposables.push(mat);
    }
    // 24 big sunlit clouds in +Z behind exterior airliner (facing -Z) so Shots 1 & 3 soar above a lush cloud sea
    for (let i = 0; i < 24; i++) {
      const idx = i % 4;
      const mat = new THREE.MeshBasicMaterial({ map: this.cloudDayTex[idx], transparent: true, depthWrite: false });
      const m = new THREE.Mesh(cloudGeo, mat);
      const scale = 18 + (i % 5) * 7;
      const baseX = -20 + i * 5.2;
      m.scale.set(scale, scale, 1);
      m.position.set(baseX, -6.2 + (i % 4) * 1.45, 16 + (i % 6) * 10);
      m.rotation.y = Math.PI;
      m.layers.set(NOINK);
      this.cloudGroup.add(m);
      this.cloudSprites.push({ mesh: m, baseX, speed: 0.16 + (i % 4) * 0.04, idx, isExt: true });
      this.disposables.push(mat);
    }
    this.disposables.push(cloudGeo);
  }

  private buildExteriorJet() {
    const skinTex = makeAirlinerSkinTex();
    skinTex.repeat.set(3, 2);
    const hullMat = phong({ map: skinTex, specular: "#ffffff", shininess: 92 });
    const chromeMat = phong({ color: "#e6eef8", specular: "#ffffff", shininess: 140 });
    const ductMat = phong({ color: "#252b38", specular: "#66748c", shininess: 40 });
    const redLivery = lam({ color: "#e04f3d" });
    const navyLivery = lam({ color: "#284c85" });
    const glassMat = phong({ color: "#21395c", specular: "#ffffff", shininess: 140 });
    const wingMat = phong({ map: skinTex, color: "#e5ecf5", specular: "#ffffff", shininess: 78 });
    const bladeMat = phong({ color: "#9eb0c8", specular: "#ffffff", shininess: 130 });

    const pts = [
      new THREE.Vector2(0.01, -5.6), new THREE.Vector2(0.42, -5.2), new THREE.Vector2(0.86, -4.4),
      new THREE.Vector2(1.06, -3.4), new THREE.Vector2(1.08, 3.2), new THREE.Vector2(0.84, 4.6),
      new THREE.Vector2(0.42, 5.8), new THREE.Vector2(0.04, 6.4),
    ];
    const fuseGeo = new THREE.LatheGeometry(pts, 40);
    fuseGeo.rotateZ(-Math.PI / 2);
    const fuselage = new THREE.Mesh(fuseGeo, hullMat);
    fuselage.castShadow = true;
    this.jetRoot.add(fuselage);

    // Multi-pane cockpit windshield with white center pillar
    const cockpit = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 0.44, 24, 1, true, Math.PI * 0.68, Math.PI * 0.64), glassMat);
    cockpit.rotation.z = Math.PI / 2; cockpit.position.set(-4.38, 0.34, 0);
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.08), hullMat);
    pillar.position.set(-4.42, 0.66, 0); pillar.rotation.z = 0.55;
    this.jetRoot.add(cockpit, pillar);

    const winGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.85, 2.2), toneMapped: false });
    const winRimMat = lam({ color: "#3b485e" });
    for (const side of [-1, 1]) {
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 0.06), redLivery);
      s1.position.set(-0.2, -0.05, side * 1.06);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.07, 0.06), navyLivery);
      s2.position.set(-0.2, -0.17, side * 1.05);
      // Forward cabin passenger door outline
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.88, 0.04), chromeMat);
      door.position.set(-3.45, 0.16, side * 1.04);
      this.jetRoot.add(s1, s2, door);

      for (let i = 0; i < 12; i++) {
        const wx = -2.8 + i * 0.52;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 16), winRimMat);
        rim.rotation.x = Math.PI / 2; rim.scale.set(0.82, 1, 1.18); rim.position.set(wx, 0.32, side * 1.04);
        const pane = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 16), winGlowMat);
        pane.rotation.x = Math.PI / 2; pane.scale.set(0.82, 1, 1.18); pane.position.set(wx, 0.32, side * 1.045);
        pane.layers.set(NOINK);
        this.jetRoot.add(rim, pane);
      }
    }

    const buildWing = (side: -1 | 1) => {
      const g = new THREE.Group();
      const ws = new THREE.Shape();
      ws.moveTo(-1.1, 0); ws.lineTo(1.2, 0); ws.lineTo(2.4, 5.4); ws.lineTo(1.2, 5.4); ws.closePath();
      const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
      wg.rotateX(side > 0 ? Math.PI / 2 : -Math.PI / 2);
      const mesh = new THREE.Mesh(wg, wingMat); mesh.position.set(0.1, -0.25, side * 0.8);
      g.add(mesh);

      const winglet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.98, 0.09), navyLivery);
      winglet.position.set(1.85, 0.15, side * 6.25); winglet.rotation.x = side * 0.32;
      const strobe = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 10, 10),
        new THREE.MeshBasicMaterial({ color: side < 0 ? new THREE.Color(2.9, 0.4, 0.3) : new THREE.Color(0.4, 2.9, 0.6), toneMapped: false }),
      );
      strobe.position.set(1.35, -0.22, side * 6.28); strobe.layers.set(NOINK);
      g.add(winglet, strobe);

      // REAL HOLLOW TURBOFAN ENGINE WITH 18 SPINNING BLADES + PYLON!
      const { engineGroup, fan } = createHollowTurbofan(navyLivery, chromeMat, ductMat, bladeMat, redLivery, wingMat);
      engineGroup.position.set(-0.35, -0.72, side * 2.38);
      g.add(engineGroup);

      const contrail = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 0.42),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.55, 1.7), transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide }),
      );
      contrail.position.set(10.6, -0.72, side * 2.38); contrail.layers.set(NOINK);
      g.add(contrail);

      this.jetRoot.add(g);
      return fan;
    };

    this.fanL = buildWing(-1);
    this.fanR = buildWing(1);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0); tailShape.lineTo(1.8, 0); tailShape.lineTo(2.4, 2.35); tailShape.lineTo(1.3, 2.35); tailShape.closePath();
    const vTail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), navyLivery);
    vTail.position.set(4.1, 0.45, -0.07);
    const tailAccent = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.22), redLivery);
    tailAccent.position.set(5.45, 1.75, 0); tailAccent.rotation.z = 0.28;
    const hTail = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 3.8), wingMat);
    hTail.position.set(5.4, 0.38, 0);
    this.jetRoot.add(vTail, tailAccent, hTail);
    this.exteriorJetGroup.add(this.jetRoot);

    const lineGeo = new THREE.BoxGeometry(1.5, 0.02, 0.02);
    const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.85, 2.3), transparent: true, opacity: 0.55, toneMapped: false });
    this.windLines = new THREE.InstancedMesh(lineGeo, lineMat, this.windSeeds.length);
    this.windLines.layers.set(NOINK);
    this.exteriorJetGroup.add(this.windLines);

    // Shot 3 Chunky Blender-style 3D Freezing Thermometer (-55°C) with tick scale & hanging 3D icicles in open sky!
    const thermoTex = makeThermoScaleTex();
    const tBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 1.28, 0.12),
      phong({ color: "#eaf4ff", specular: "#ffffff", shininess: 90 }),
    );
    const tFace = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 1.16), new THREE.MeshBasicMaterial({ map: thermoTex }));
    tFace.position.z = 0.065; tFace.layers.set(NOINK);
    const glassTube = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.84, 8, 16),
      phong({ color: "#d6f3ff", specular: "#ffffff", shininess: 130, transparent: true, opacity: 0.52 }),
    );
    glassTube.position.set(0, 0.04, 0.11);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 18, 18),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.95, 3.0), toneMapped: false }),
    );
    bulb.position.set(0, -0.44, 0.12); bulb.layers.set(NOINK);
    const barGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.72, 14);
    barGeo.translate(0, 0.36, 0);
    const frostBar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 2.2, 3.0), toneMapped: false }));
    frostBar.position.set(0, -0.40, 0.12); frostBar.layers.set(NOINK);
    // Hanging 3D crystalline icicles off bottom edge of thermometer
    const iceMat = phong({ color: "#b8ecff", specular: "#ffffff", shininess: 140 });
    for (const [ix, ilen] of [[-0.16, 0.24], [-0.06, 0.34], [0.08, 0.28], [0.17, 0.20]] as const) {
      const icicle = new THREE.Mesh(new THREE.ConeGeometry(0.036, ilen, 6), iceMat);
      icicle.rotation.x = Math.PI; icicle.position.set(ix, -0.64 - ilen * 0.45, 0.02);
      this.frostThermoGroup.add(icicle);
    }
    this.frostThermoGroup.add(tBody, tFace, glassTube, bulb, frostBar);
    this.frostThermoGroup.position.set(-2.5, 2.18, -2.45);
    this.frostThermoGroup.rotation.y = -1.85;
    this.frostThermoGroup.visible = false;
    this.exteriorJetGroup.add(this.frostThermoGroup);

    // 42 delicate sparkling HDR ice/frost crystals drifting past the wing in Shot 3
    const crystalGeo = new THREE.OctahedronGeometry(0.032, 0);
    const crystalMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 2.2, 2.9), transparent: true, opacity: 0.9, toneMapped: false });
    this.frostCrystals = new THREE.InstancedMesh(crystalGeo, crystalMat, 42);
    this.frostCrystals.layers.set(NOINK);
    this.frostCrystals.visible = false;
    this.exteriorJetGroup.add(this.frostCrystals);

    this.disposables.push(skinTex, hullMat, chromeMat, ductMat, redLivery, navyLivery, glassMat, wingMat, bladeMat, winGlowMat, winRimMat, fuseGeo, lineGeo, lineMat, thermoTex, barGeo, iceMat, crystalGeo, crystalMat);
  }

  private buildCabin() {
    const wallTex = makeCabinWallTex(); wallTex.repeat.set(0.45, 0.45);
    const carpTex = makeCarpetTex();
    const fabricTex = makeSeatFabricTex();
    const sodaTex = makeSodaLabelTex();
    const bagTex = makePretzelBagTex();

    const wallMat = lam({ map: wallTex });
    const floorMat = lam({ map: carpTex });
    const seatBlue = lam({ map: fabricTex });
    const seatCloth = lam({ color: "#faf4e8" });
    const trimPlastic = phong({ color: "#ede6d8", specular: "#ffffff", shininess: 52 });
    const darkMetal = phong({ color: "#505c72", specular: "#d0dceb", shininess: 78 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 3.8), floorMat);
    floor.position.set(0.4, -0.06, 1.8); floor.receiveShadow = true;
    const aisleGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 0.05),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 1.48, 1.05), toneMapped: false }),
    );
    aisleGlow.rotation.x = -Math.PI / 2; aisleGlow.position.set(0.4, 0.008, 1.08); aisleGlow.layers.set(NOINK);
    this.cabinGroup.add(floor, aisleGlow);

    // SINGLE SOLID ExtrudeGeometry CABIN SIDEWALL WITH 4 TRUE OVAL WINDOW CUTOUTS
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-2.2, 0); wallShape.lineTo(3.0, 0);
    wallShape.lineTo(3.0, 2.58); wallShape.lineTo(-2.2, 2.58);
    wallShape.closePath();
    const winXs = [-0.96, 0.0, 0.96, 1.92];
    for (const wx of winXs) wallShape.holes.push(ovalPath(wx, 1.35, 0.155, 0.205, 52));
    const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.11, bevelEnabled: false });
    wallGeo.translate(0, 0, -0.045);
    const cabinWall = new THREE.Mesh(wallGeo, wallMat); cabinWall.receiveShadow = true;
    this.cabinGroup.add(cabinWall);

    const dado = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.06, 0.14), trimPlastic);
    dado.position.set(0.4, 0.78, 0.04);
    this.cabinGroup.add(dado);

    const nBezelShape = new THREE.Shape();
    const outerLoop = ovalPath(0, 0, 0.198, 0.248, 48).getPoints();
    nBezelShape.moveTo(outerLoop[0].x, outerLoop[0].y);
    for (let i = 1; i < outerLoop.length; i++) nBezelShape.lineTo(outerLoop[i].x, outerLoop[i].y);
    nBezelShape.holes.push(ovalPath(0, 0, 0.152, 0.202, 48));
    const nBezelGeo = new THREE.ExtrudeGeometry(nBezelShape, { depth: 0.042, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 });

    const shaftMat = new THREE.MeshBasicMaterial({
      color: "#fff3d6", transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const shaftGeo = new THREE.ConeGeometry(0.28, 1.45, 16, 1, true);

    for (const wx of winXs) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.55, 0.06), trimPlastic);
      rib.position.set(wx + 0.48, 1.28, 0.075);
      this.cabinGroup.add(rib);
      if (wx !== 0.0) {
        const bz = new THREE.Mesh(nBezelGeo, trimPlastic); bz.position.set(wx, 1.35, 0.045); this.cabinGroup.add(bz);
      }
      const shaft = new THREE.Mesh(shaftGeo, shaftMat);
      shaft.position.set(wx, 1.18, 0.52); shaft.rotation.x = 1.02; shaft.layers.set(NOINK);
      this.cabinGroup.add(shaft);
    }

    const bin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.52, 0.88), trimPlastic);
    bin.position.set(0.5, 2.42, 0.52); bin.rotation.x = 0.24;
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 3.6), trimPlastic);
    ceiling.position.set(0.5, 2.66, 1.65);
    this.cabinGroup.add(bin, ceiling);

    for (const lx of [-0.9, 0.08, 1.04]) {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 2.3, 1.6), toneMapped: false }));
      lamp.position.set(lx, 2.15, 0.54); lamp.layers.set(NOINK);
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.036, 0.03), darkMetal);
      latch.position.set(lx, 2.26, 0.94);
      this.cabinGroup.add(lamp, latch);
    }
    const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.42, 0.32), toneMapped: false }));
    signBox.position.set(-0.22, 2.15, 0.54); signBox.layers.set(NOINK);
    this.cabinGroup.add(signBox);

    this.cabinLampLight.position.set(0.0, 2.02, 0.95);
    this.traySpotLight.position.set(-0.22, 1.32, 0.92); // warm fill light dedicated to tray soda can & pretzels!
    this.cabinGroup.add(this.cabinLampLight, this.traySpotLight);

    // 4 Forward-facing textured cabin rows — HERO SEAT AT X = 0.27 (backrest at x = 0.48 -> ZERO clipping with PASS_POS x = 0.02!)
    for (const [rx, open] of [[-0.84, true], [0.27, false], [1.24, false], [2.20, false]] as const) {
      const seat = createAirlineSeat(seatBlue, seatCloth, trimPlastic, darkMetal, open);
      seat.rotation.y = Math.PI / 2; seat.position.set(rx, 0, 0.54);
      this.cabinGroup.add(seat);
    }

    // SCULPTED PILLOWED FOIL PRETZEL POUCH (repositioned back-left, slightly smaller)
    const pouchGroup = new THREE.Group();
    const pouchMat = phong({ map: bagTex, specular: "#ffffff", shininess: 110 });
    const pouchBody = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 14), pouchMat);
    pouchBody.scale.set(0.88, 1.18, 0.36);
    const crimpMat = phong({ color: "#2d6bb8", specular: "#e2f2ff", shininess: 100 });
    const crimpTop = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.016, 0.008), crimpMat);
    crimpTop.position.y = 0.078;
    const crimpBot = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.016, 0.008), crimpMat);
    crimpBot.position.y = -0.078;
    pouchGroup.add(pouchBody, crimpTop, crimpBot);
    pouchGroup.scale.setScalar(0.78);
    pouchGroup.position.set(-0.47, 0.915, 0.69);
    pouchGroup.rotation.set(-0.22, 0.72, 0.16);
    this.cabinGroup.add(pouchGroup);

    // Dark slate-navy non-slip tray mat on top of fold-down tray (top surface y ≈ 0.8744; oriented 0.28 in X x 0.42 in Z for 90°-rotated seat tray)
    const trayMatGeo = new THREE.BoxGeometry(0.28, 0.004, 0.42);
    const trayMatMat = lam({ color: "#283954" });
    const trayMatMesh = new THREE.Mesh(trayMatGeo, trayMatMat);
    trayMatMesh.position.set(-0.42, 0.8765, 0.56);
    trayMatMesh.receiveShadow = true;
    this.cabinGroup.add(trayMatMesh);

    // Crisp white folded cocktail napkin + 2 neat small 3D pretzels separated from can and pouch
    const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.004, 0.11), lam({ color: "#f7f4ec" }));
    napkin.position.set(-0.35, 0.8805, 0.62); napkin.rotation.y = 0.25;
    this.cabinGroup.add(napkin);
    const pretzelMat = phong({ color: "#c97424", specular: "#ffdfaa", shininess: 55 });
    for (const [px, pz, rz] of [[-0.365, 0.605, 0.45], [-0.335, 0.635, 2.05]] as const) {
      const pr = new THREE.Mesh(new THREE.TorusKnotGeometry(0.015, 0.0046, 28, 7, 2, 3), pretzelMat);
      pr.scale.set(1, 1, 0.48); pr.rotation.set(Math.PI / 2, 0, rz); pr.position.set(px, 0.888, pz);
      this.cabinGroup.add(pr);
    }

    // HERO CONTOURED 3D SODA CAN (chrome aluminum body/neck/rim + seamless cylindrical barrel label)
    const canProfile = [
      new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.032, 0.0), new THREE.Vector2(0.039, 0.012),
      new THREE.Vector2(0.039, 0.118), new THREE.Vector2(0.033, 0.132), new THREE.Vector2(0.035, 0.138),
      new THREE.Vector2(0.031, 0.138), new THREE.Vector2(0.031, 0.132),
    ];
    const canGeo = new THREE.LatheGeometry(canProfile, 36);
    const lidMat = phong({ color: "#e4ecf5", specular: "#ffffff", shininess: 150 });
    const canMesh = new THREE.Mesh(canGeo, lidMat);
    canMesh.castShadow = true;
    sodaTex.repeat.set(1, 1);
    sodaTex.anisotropy = 16;
    const labelGeo = new THREE.CylinderGeometry(0.0394, 0.0394, 0.106, 36, 1, true);
    const canMat = phong({ map: sodaTex, specular: "#ffffff", shininess: 130 });
    const labelMesh = new THREE.Mesh(labelGeo, canMat);
    labelMesh.position.y = 0.065;
    labelMesh.rotation.y = 0.65;
    const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.004, 24), lidMat);
    lidDisc.position.y = 0.134;
    const pullTab = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0026, 8, 18), lidMat);
    pullTab.rotation.x = Math.PI / 2 - 0.42; pullTab.position.set(0.008, 0.144, 0.0);
    this.sodaCanGroup.add(canMesh, labelMesh, lidDisc, pullTab);
    this.sodaCanGroup.position.set(TRAY_CAN[0], 0.8785, TRAY_CAN[2]);
    this.cabinGroup.add(this.sodaCanGroup);

    const fizzGeo = new THREE.SphereGeometry(0.0068, 8, 8);
    const fizzMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.05, 1.1), toneMapped: false });
    this.sodaFizzMesh = new THREE.InstancedMesh(fizzGeo, fizzMat, 30);
    this.sodaFizzMesh.layers.set(NOINK); this.sodaFizzMesh.visible = false;
    this.cabinGroup.add(this.sodaFizzMesh);

    const outWing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 5.4), phong({ color: "#e0e7f0", specular: "#ffffff", shininess: 74 }));
    outWing.position.set(0.8, 0.72, -3.3); outWing.rotation.y = -0.22;
    const outWinglet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.09), lam({ color: "#284c85" }));
    outWinglet.position.set(1.35, 1.08, -5.9);
    this.cabinGroup.add(outWing, outWinglet);

    this.disposables.push(wallTex, carpTex, fabricTex, sodaTex, bagTex, wallMat, floorMat, seatBlue, seatCloth, trimPlastic, darkMetal, wallGeo, nBezelGeo, shaftMat, shaftGeo, pouchMat, crimpMat, trayMatGeo, trayMatMat, pretzelMat, canGeo, labelGeo, canMat, lidMat, fizzGeo, fizzMat);
  }

  private buildBouncerStage() {
    this.bouncerGroup.position.set(BOUNCER_STAGE[0], BOUNCER_STAGE[1], BOUNCER_STAGE[2]);
    const wallTex = makeVelvetWallTex();
    const woodTex = makeWoodFloorTex(); woodTex.repeat.set(3, 3);
    const wallMat = lam({ map: wallTex });
    const floorMat = phong({ map: woodTex, specular: "#ffebd0", shininess: 35 });
    const wainscotMat = lam({ color: "#6a392d" });
    const doorMat = lam({ color: "#bd3345" });
    const doorPanelMat = lam({ color: "#9c2435" });
    const frameMat = lam({ color: "#4a2a24" });
    const brassMat = phong({ color: "#f2ca68", specular: "#fff8e0", shininess: 105 });
    const ropeMat = lam({ color: "#d62e44" });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.1, 6.0), floorMat);
    floor.position.set(0, -0.05, 0.6); floor.receiveShadow = true;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 0.16), wallMat);
    backWall.position.set(0, 2.1, -1.1);
    const dado = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.9, 0.2), wainscotMat);
    dado.position.set(0, 0.45, -1.06);
    this.bouncerGroup.add(floor, backWall, dado);

    const doorGeo = new THREE.BoxGeometry(0.14, 2.28, 1.18, 2, 12, 8);
    const pos = doorGeo.attributes.position as THREE.BufferAttribute;
    this.clubDoorBase = new Float32Array(pos.array.length);
    this.clubDoorBase.set(pos.array as Float32Array);
    this.clubDoor = new THREE.Mesh(doorGeo, doorMat);
    this.clubDoor.position.set(-0.88, 1.14, 0.05); this.clubDoor.castShadow = true;
    this.bouncerGroup.add(this.clubDoor);

    // Ornate raised door panels, brass push-handle, kickplate & glowing VIP marquee
    for (const py of [0.76, 1.68]) {
      const pnl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.78), doorPanelMat);
      pnl.position.set(-0.80, py, 0.05);
      this.bouncerGroup.add(pnl);
    }
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 12), brassMat);
    handle.position.set(-0.75, 1.12, 0.44);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 1.44), frameMat);
    lintel.position.set(-0.88, 2.38, 0.05);
    const kickplate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 1.06), brassMat);
    kickplate.position.set(-0.88, 0.16, 0.05);
    this.bouncerGroup.add(handle, lintel, kickplate);

    this.doorWaveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.28, 32),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.65, 0.85), transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false }),
    );
    this.doorWaveRing.rotation.y = Math.PI / 2;
    this.doorWaveRing.position.set(-0.74, 1.24, 0.05); this.doorWaveRing.layers.set(NOINK);
    this.bouncerGroup.add(this.doorWaveRing);

    const sconceGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 1.0), toneMapped: false });
    const sconceCone = new THREE.MeshBasicMaterial({ color: "#ffdfa8", transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    for (const sx of [-0.22, 0.66]) {
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 12), sconceGlow);
      shade.position.set(sx, 2.15, -0.94); shade.layers.set(NOINK);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.15, 14, 1, true), sconceCone);
      cone.position.set(sx, 1.58, -0.94); cone.layers.set(NOINK);
      this.bouncerGroup.add(shade, cone);
    }

    const neonBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.82), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 0.55, 1.5), toneMapped: false }));
    neonBar.position.set(-0.78, 2.6, 0.05); neonBar.layers.set(NOINK);
    this.bouncerGroup.add(neonBar);

    this.clubSpotLight.position.set(0.05, 2.6, 1.5);
    this.bouncerGroup.add(this.clubSpotLight);

    for (const z of [-0.45, 0.65]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.94, 12), brassMat);
      post.position.set(0.84, 0.47, z);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), brassMat);
      knob.position.set(0.84, 0.96, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 14), brassMat);
      base.position.set(0.84, 0.025, z);
      this.bouncerGroup.add(post, knob, base);
    }
    const ropeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.84, 0.88, -0.45), new THREE.Vector3(0.84, 0.64, 0.1), new THREE.Vector3(0.84, 0.88, 0.65),
    ]);
    this.bouncerGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 18, 0.026, 8, false), ropeMat));
    this.disposables.push(wallTex, woodTex, wallMat, floorMat, wainscotMat, doorMat, doorPanelMat, frameMat, brassMat, ropeMat, doorGeo, sconceGlow, sconceCone);
  }

  update(f: number) {
    const sh = shotAt(f);
    const mode: StageMode = sh.mode;

    this.exteriorJetGroup.visible = mode === "exterior";
    this.cabinGroup.visible = mode === "cabin";
    this.bouncerGroup.visible = mode === "bouncer";
    // HIDE clouds in cutaway so ZERO white clouds ever clip across the 3-pane studio cutaway!
    this.cloudGroup.visible = mode === "exterior" || mode === "cabin";

    this.cabinLampLight.visible = mode === "cabin";
    this.traySpotLight.visible = mode === "cabin";
    this.clubSpotLight.visible = mode === "bouncer";

    if (this.cloudGroup.visible) {
      const isGold = sh.light === "golden";
      for (const c of this.cloudSprites) {
        const span = 136;
        const off = c.isExt ? 20 : 68;
        c.mesh.position.x = ((((c.baseX + f * c.speed + off) % span) + span) % span) - off;
        const mat = c.mesh.material as THREE.MeshBasicMaterial;
        const target = isGold ? this.cloudGoldTex[c.idx] : this.cloudDayTex[c.idx];
        if (mat.map !== target) { mat.map = target; mat.needsUpdate = true; }
      }
    }

    if (mode === "exterior") {
      this.jetRoot.rotation.set(Math.sin(f * 0.04) * 0.05, 0.12, -0.04);
      this.jetRoot.position.y = Math.sin(f * 0.06) * 0.08;
      this.fanL.rotation.x = f * 0.62;
      this.fanR.rotation.x = f * 0.62;
      for (let i = 0; i < this.windSeeds.length; i++) {
        const w = this.windSeeds[i];
        const x = ((((w.x + f * w.spd + 7) % 14) + 14) % 14) - 7;
        this.dummy.position.set(x, w.y, w.z);
        this.dummy.rotation.set(0, 0, 0); this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.windLines.setMatrixAt(i, this.dummy.matrix);
      }
      this.windLines.instanceMatrix.needsUpdate = true;

      const isFrost = f >= BEATS.frostCut && f < BEATS.sodaCanCut;
      this.frostThermoGroup.visible = false;
      this.frostCrystals.visible = isFrost;
      if (isFrost) {
        for (let i = 0; i < this.frostSeeds.length; i++) {
          const c = this.frostSeeds[i];
          const x = -4.5 + ((((c.x + 4.5 + f * c.spd) % 6.0) + 6.0) % 6.0);
          this.dummy.position.set(x, c.y + Math.sin(f * 0.14 + c.phase) * 0.08, c.z);
          this.dummy.rotation.set(f * 0.08 + i, f * 0.11 + c.phase, f * 0.05);
          this.dummy.scale.setScalar(c.s * (0.8 + 0.25 * Math.sin(f * 0.22 + i)));
          this.dummy.updateMatrix();
          this.frostCrystals.setMatrixAt(i, this.dummy.matrix);
        }
        this.frostCrystals.instanceMatrix.needsUpdate = true;
      }
    }

    if (mode === "cabin") {
      const sodaOn = f >= BEATS.sodaCanCut && f < BEATS.napkinShot;
      const baseY = 0.8785;
      if (sodaOn) {
        const dt = f - BEATS.sodaCanCut;
        const shake = Math.sin(dt * 2.1);
        const swell = 1.0 + 0.14 * Math.abs(Math.sin(dt * 0.55));
        this.sodaCanGroup.position.set(
          TRAY_CAN[0] + shake * 0.012,
          baseY + Math.abs(Math.cos(dt * 1.8)) * 0.012,
          TRAY_CAN[2] + Math.cos(dt * 2.5) * 0.009,
        );
        this.sodaCanGroup.rotation.z = shake * 0.14;
        this.sodaCanGroup.scale.set(swell, 1.0 + (swell - 1) * 0.25, swell);
        this.sodaFizzMesh.visible = true;
        for (let i = 0; i < 30; i++) {
          const u = (dt * 0.045 + i * 0.15) % 1, a = i * 2.39996;
          this.dummy.position.set(
            TRAY_CAN[0] + Math.cos(a) * u * 0.16,
            baseY + 0.14 + u * 0.24 - u * u * 0.12,
            TRAY_CAN[2] + Math.sin(a) * u * 0.16,
          );
          this.dummy.scale.setScalar(Math.max(0.01, (1 - u) * 1.15));
          this.dummy.updateMatrix();
          this.sodaFizzMesh.setMatrixAt(i, this.dummy.matrix);
        }
        this.sodaFizzMesh.instanceMatrix.needsUpdate = true;
      } else {
        this.sodaCanGroup.position.set(TRAY_CAN[0], baseY, TRAY_CAN[2]);
        this.sodaCanGroup.rotation.set(0, 0, 0);
        this.sodaCanGroup.scale.set(1, 1, 1);
        this.sodaFizzMesh.visible = false;
      }
    }

    if (mode === "bouncer") {
      const slam = ((f - BEATS.bouncerCut) % 18 + 18) % 18;
      const bulge = slam < 6 ? Math.sin((slam / 6) * Math.PI) : 0;
      const pos = this.clubDoor.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      const base = this.clubDoorBase;
      for (let i = 0; i < arr.length; i += 3) {
        const y = base[i + 1], z = base[i + 2];
        const dome = Math.max(0, 1 - (y / 1.14) ** 2) * Math.max(0, 1 - (z / 0.59) ** 2);
        arr[i] = base[i] + dome * bulge * 0.26;
        arr[i + 1] = y; arr[i + 2] = z;
      }
      pos.needsUpdate = true;

      const waveU = slam / 10;
      const wm = this.doorWaveRing.material as THREE.MeshBasicMaterial;
      if (waveU < 1) { wm.opacity = (1 - waveU) * 0.85; this.doorWaveRing.scale.setScalar(0.6 + waveU * 2.4); }
      else wm.opacity = 0;
    }
  }

  dispose() {
    for (const d of this.disposables) d.dispose();
  }
}

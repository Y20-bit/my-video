// Glossy Blender-style Fresnel 3-Pane Glass Cutaway + Camera-Facing Analog 8-PSI Pressure Dial
// (NEVER shows its grey back!), Glowing Blueprint Grid Floor, 60 Cyan 3D Airflow Arrows, & 36 Shatter Shards.
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import { WIN, shotAt, type V3, type WindowState } from "./story";

function ovalShape(rx: number, ry: number, segs = 64): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const x = Math.sign(ca) * Math.pow(Math.abs(ca), 0.84) * rx;
    const y = Math.sign(sa) * Math.pow(Math.abs(sa), 0.84) * ry;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  return s;
}

function createFresnelGlassMat(baseHex: string, rimHex: string) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      uBase: { value: new THREE.Color(baseHex) },
      uRim: { value: new THREE.Color(rimHex) },
      uStressCol: { value: new THREE.Color(1.0, 0.55, 0.15) },
      uStress: { value: 0.0 },
      uAlpha: { value: 0.34 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN, vV; varying vec2 vP;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position.xy;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase, uRim, uStressCol; uniform float uStress, uAlpha;
      varying vec3 vN, vV; varying vec2 vP;
      void main() {
        float ndv = abs(dot(normalize(vN), normalize(vV)));
        float fres = pow(1.0 - ndv, 2.2);
        float diag = vP.x * 0.85 + vP.y * 0.52;
        float sheen = smoothstep(0.03, 0.08, diag) * (1.0 - smoothstep(0.09, 0.14, diag)) * 0.54
                    + smoothstep(-0.12, -0.09, diag) * (1.0 - smoothstep(-0.08, -0.05, diag)) * 0.26;
        vec3 col = mix(uBase, uRim, fres * 0.85) + vec3(sheen);
        col = mix(col, uStressCol * 1.35, uStress * (0.30 + fres * 0.65));
        float a = clamp(uAlpha + fres * 0.52 + sheen * 0.4 + uStress * 0.2, 0.0, 0.94);
        gl_FragColor = vec4(col, a);
      }`,
  });
}

function makeCrackTexture(): THREE.CanvasTexture {
  const S = 512, c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d")!;
  const cx = S * 0.48, cy = S * 0.46, rays = 14;
  g.lineCap = "round"; g.lineJoin = "round";
  const gr = g.createRadialGradient(cx, cy, 4, cx, cy, 94);
  gr.addColorStop(0, "rgba(255,255,255,0.92)");
  gr.addColorStop(0.35, "rgba(200,235,255,0.38)");
  gr.addColorStop(1, "rgba(200,235,255,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 94, 0, Math.PI * 2); g.fill();
  for (const pass of [{ col: "rgba(255,254,248,0.95)", w: 6.5, ox: 2, oy: 2 }, { col: "#14101a", w: 3.4, ox: 0, oy: 0 }]) {
    g.strokeStyle = pass.col; g.lineWidth = pass.w;
    for (let i = 0; i < rays; i++) {
      const baseA = (i / rays) * Math.PI * 2 + Math.sin(i * 3.1) * 0.18;
      const len = 132 + ((i * 53) % 108);
      g.beginPath(); g.moveTo(cx + pass.ox, cy + pass.oy);
      for (let step = 1; step <= 4; step++) {
        const r = (len * step) / 4, j = Math.sin(i * 7.3 + step * 2.9) * 0.14;
        g.lineTo(cx + Math.cos(baseA + j) * r + pass.ox, cy + Math.sin(baseA + j) * r + pass.oy);
      }
      g.stroke();
    }
    for (const r of [34, 78, 126]) {
      g.beginPath();
      for (let i = 0; i <= rays; i++) {
        const a = (i / rays) * Math.PI * 2 + Math.sin(i * 3.1) * 0.18, rr = r + Math.sin(i * 4.7) * 9;
        const x = cx + Math.cos(a) * rr + pass.ox, y = cy + Math.sin(a) * rr + pass.oy;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.closePath(); g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGaugeFaceTex(): THREE.CanvasTexture {
  const S = 256, c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f7f4ec"; g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
  g.lineWidth = 18;
  g.strokeStyle = "#3ec28f"; g.beginPath(); g.arc(128, 128, 92, Math.PI * 0.75, Math.PI * 1.65); g.stroke();
  g.strokeStyle = "#f26b3a"; g.beginPath(); g.arc(128, 128, 92, Math.PI * 1.65, Math.PI * 2.25); g.stroke();
  g.strokeStyle = "#241726";
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    g.lineWidth = i % 2 === 0 ? 6 : 3.5;
    const r0 = i % 2 === 0 ? 74 : 84;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAcrylicPane(rx: number, ry: number, depth: number, baseHex: string, rimHex: string, hole?: { x: number; y: number; r: number }) {
  const shape = ovalShape(rx, ry, 64);
  if (hole) {
    const h = new THREE.Path(); h.absarc(hole.x, hole.y, hole.r, 0, Math.PI * 2, true); shape.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 48 });
  geo.translate(0, 0, -depth * 0.5);
  const mat = createFresnelGlassMat(baseHex, rimHex);
  const mesh = new THREE.Mesh(geo, mat);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const basePos = new Float32Array(posAttr.array.length); basePos.set(posAttr.array as Float32Array);
  return { mesh, mat, basePos };
}

export class WindowCutaway {
  readonly group = new THREE.Group();
  private cabinBezelGroup = new THREE.Group();
  private cutawayRigGroup = new THREE.Group();
  private outerPane: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; basePos: Float32Array };
  private middlePane: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; basePos: Float32Array };
  private innerPane: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; basePos: Float32Array };
  private outerGlowMat: THREE.MeshBasicMaterial;
  private middleGlowMat: THREE.MeshBasicMaterial;
  private crackPlane: THREE.Mesh;
  private crackMat: THREE.MeshBasicMaterial;
  private flowCurves: THREE.CatmullRomCurve3[] = [];
  private arrowMesh: THREE.InstancedMesh;
  private frostMesh: THREE.InstancedMesh;
  private frostSeeds: Array<{ x: number; y: number; z: number; phase: number; s: number }>;
  private pressureArrows: THREE.Group;
  private gaugeGroup = new THREE.Group();
  private gaugeNeedle!: THREE.Mesh;
  private hailstone!: THREE.Mesh;
  private shardMesh: THREE.InstancedMesh;
  private shardSeeds: Array<{ x: number; y: number; vx: number; vy: number; vz: number; rx: number; ry: number; s: number }>;
  private dummy = new THREE.Object3D();
  private upVec = new THREE.Vector3(0, 1, 0);
  private disposables: Array<{ dispose(): void }> = [];

  constructor() {
    this.group.position.set(WIN[0], WIN[1], WIN[2]);

    // 1. Molded cabin oval reveal (cabin shots only)
    const bezelShape = ovalShape(0.205, 0.255, 64);
    bezelShape.holes.push(ovalShape(0.15, 0.2, 64));
    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, { depth: 0.052, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 4 });
    bezelGeo.translate(0, 0, -0.015);
    const bezelMat = twoTone(new THREE.MeshPhongMaterial({ color: "#f6efe2", specular: "#ffffff", shininess: 48 }));
    const shadeLip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.018), twoTone(new THREE.MeshLambertMaterial({ color: "#ddd4c5" })));
    shadeLip.position.set(0, 0.186, 0.044);
    this.cabinBezelGroup.add(new THREE.Mesh(bezelGeo, bezelMat), shadeLip);
    this.group.add(this.cabinBezelGroup);

    // Slim machined seal ring around middle pane
    const ringShape = ovalShape(0.168, 0.218, 64);
    ringShape.holes.push(ovalShape(0.149, 0.199, 64));
    const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 0.028, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 64 });
    ringGeo.translate(0, 0, -0.014);
    const ringMat = twoTone(new THREE.MeshPhongMaterial({ color: "#687894", specular: "#e8f2ff", shininess: 88 }));
    this.group.add(new THREE.Mesh(ringGeo, ringMat));

    // 2. Cutaway studio rig: glowing guide rails + turntable rings + blueprint grid + camera-facing 8-PSI dial!
    const railGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.72, 10);
    railGeo.rotateX(Math.PI / 2);
    const railMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.5, 2.2), transparent: true, opacity: 0.55, toneMapped: false });
    for (const [rx, ry] of [[-0.16, 0.175], [0.16, 0.175], [-0.16, -0.175], [0.16, -0.175]]) {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(rx, ry, -0.02); rail.layers.set(NOINK);
      this.cutawayRigGroup.add(rail);
    }

    const baseRingMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 1.3, 2.1), transparent: true, opacity: 0.4, side: THREE.DoubleSide, toneMapped: false });
    for (const [r0, r1] of [[0.34, 0.352], [0.50, 0.51], [0.68, 0.692]]) {
      const rg = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64), baseRingMat);
      rg.rotation.x = -Math.PI / 2; rg.position.set(0, -0.34, -0.04); rg.layers.set(NOINK);
      this.cutawayRigGroup.add(rg);
    }
    // Subtle blueprint studio grid beneath cutaway so background feels rich & engineered
    const grid = new THREE.GridHelper(4.4, 22, "#38689e", "#1e375c");
    grid.position.set(0, -0.35, -0.04);
    grid.layers.set(NOINK);
    this.cutawayRigGroup.add(grid);

    // 3D Analog Pressure Gauge + chrome mount stem connecting down to the middle frame (never floats ungrounded!)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 12), ringMat);
    stem.position.set(0, 0.27, -0.04);
    this.cutawayRigGroup.add(stem);

    const gaugeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.038, 32), twoTone(new THREE.MeshPhongMaterial({ color: "#586884", specular: "#ffffff", shininess: 95 })));
    gaugeBody.rotation.x = Math.PI / 2;
    const faceTex = makeGaugeFaceTex();
    const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.096, 32), new THREE.MeshBasicMaterial({ map: faceTex }));
    gaugeFace.position.z = 0.021; gaugeFace.layers.set(NOINK);
    const needleGeo = new THREE.BoxGeometry(0.01, 0.078, 0.006); needleGeo.translate(0, 0.03, 0);
    this.gaugeNeedle = new THREE.Mesh(needleGeo, new THREE.MeshBasicMaterial({ color: "#d9342b" }));
    this.gaugeNeedle.position.set(0, 0, 0.027); this.gaugeNeedle.layers.set(NOINK);
    const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 16), ringMat);
    centerCap.rotation.x = Math.PI / 2; centerCap.position.z = 0.027;
    this.gaugeGroup.add(gaugeBody, gaugeFace, this.gaugeNeedle, centerCap);
    this.gaugeGroup.position.set(0.0, 0.36, -0.04);
    this.cutawayRigGroup.add(this.gaugeGroup);
    this.group.add(this.cutawayRigGroup);

    // 3. Three Fresnel-glass acrylic panes
    this.outerPane = createAcrylicPane(0.15, 0.2, 0.016, "#7acbff", "#e8f8ff");
    this.middlePane = createAcrylicPane(0.15, 0.2, 0.013, "#9ad8ff", "#ffffff", { x: 0, y: -0.14, r: 0.023 });
    this.innerPane = createAcrylicPane(0.146, 0.196, 0.006, "#c2e9ff", "#ffffff");
    this.group.add(this.outerPane.mesh, this.middlePane.mesh, this.innerPane.mesh);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.0235, 0.0036, 14, 36), twoTone(new THREE.MeshPhongMaterial({ color: "#99c8ee", specular: "#ffffff", shininess: 100 })));
    collar.position.set(0, -0.14, 0);
    this.middlePane.mesh.add(collar);

    // 4. HDR glowing rim halos
    const rimShape = ovalShape(0.158, 0.208, 64); rimShape.holes.push(ovalShape(0.144, 0.194, 64));
    const rimGeo = new THREE.ShapeGeometry(rimShape);
    this.outerGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.35, 0.28), transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false });
    const outerRing = new THREE.Mesh(rimGeo, this.outerGlowMat); outerRing.layers.set(NOINK); this.outerPane.mesh.add(outerRing);
    this.middleGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 2.05, 2.8), transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false });
    const middleRing = new THREE.Mesh(rimGeo, this.middleGlowMat); middleRing.layers.set(NOINK); this.middlePane.mesh.add(middleRing);

    // 5. Bold Outward 3D Amber 8-PSI Pressure Arrows
    this.pressureArrows = new THREE.Group();
    const pMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.3, 0.3), toneMapped: false });
    const pCone = new THREE.ConeGeometry(0.019, 0.048, 10);
    const pShaft = new THREE.CylinderGeometry(0.0065, 0.0065, 0.068, 8);
    for (const [ax, ay] of [[-0.07, 0.07], [0.07, 0.07], [0, 0], [-0.07, -0.07], [0.07, -0.07]]) {
      const ag = new THREE.Group();
      const head = new THREE.Mesh(pCone, pMat); head.rotation.x = -Math.PI / 2; head.position.z = -0.046; head.layers.set(NOINK);
      const body = new THREE.Mesh(pShaft, pMat); body.rotation.x = -Math.PI / 2; body.position.z = 0; body.layers.set(NOINK);
      ag.add(head, body); ag.position.set(ax, ay, -0.21);
      this.pressureArrows.add(ag);
    }
    this.pressureArrows.visible = false;
    this.group.add(this.pressureArrows);

    // 6. 60 Animated 3D cyan chevron airflow arrows streaming through the bleed hole
    const paths: V3[][] = [
      [[0.07, -0.10, 0.34], [0.02, -0.135, 0.12], [0, -0.14, 0], [-0.05, -0.08, -0.16], [-0.09, 0.06, -0.29], [-0.02, 0.15, -0.32]],
      [[-0.07, -0.15, 0.34], [-0.02, -0.145, 0.11], [0, -0.14, 0], [0.05, -0.10, -0.16], [0.08, 0.05, -0.29], [0.02, 0.15, -0.31]],
      [[0.0, -0.22, 0.32], [0.0, -0.16, 0.10], [0, -0.14, 0], [0.0, -0.04, -0.18], [0.0, 0.11, -0.31]],
      [[0.03, -0.04, 0.33], [0.01, -0.12, 0.12], [0, -0.14, 0], [-0.02, -0.12, -0.17], [0.04, 0.01, -0.26], [-0.05, 0.13, -0.30]],
    ];
    this.flowCurves = paths.map((pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))));
    const arrowGeo = new THREE.ConeGeometry(0.009, 0.030, 8);
    const arrowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 2.35, 3.0), toneMapped: false });
    this.arrowMesh = new THREE.InstancedMesh(arrowGeo, arrowMat, 60);
    this.arrowMesh.layers.set(NOINK);
    this.group.add(this.arrowMesh);

    // 7. Dissolving frost droplets inside cavity
    const frostGeo = new THREE.OctahedronGeometry(0.006, 0);
    const frostMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 2.1, 2.55), transparent: true, opacity: 0.88, toneMapped: false });
    this.frostMesh = new THREE.InstancedMesh(frostGeo, frostMat, 36);
    this.frostMesh.layers.set(NOINK);
    this.frostSeeds = Array.from({ length: 36 }, (_, i) => {
      const a = i * 2.39996, r = 0.02 + ((i * 23) % 100) * 0.0011;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 1.25, z: -0.12 - ((i * 31) % 100) * 0.0019, phase: (i * 0.27) % 1, s: 0.65 + (i % 5) * 0.18 };
    });
    this.group.add(this.frostMesh);

    // 8. Spiderweb crack overlay + hailstone + 36 tumbling 3D shatter shards
    const crackTex = makeCrackTexture();
    this.crackMat = new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    this.crackPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), this.crackMat);
    this.crackPlane.position.set(0, 0, -0.016); this.crackPlane.layers.set(NOINK);
    this.outerPane.mesh.add(this.crackPlane);

    this.hailstone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.032, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.6, 3.0), toneMapped: false }));
    this.hailstone.layers.set(NOINK); this.hailstone.visible = false;
    this.group.add(this.hailstone);

    const shardGeo = new THREE.TetrahedronGeometry(0.016, 0);
    const shardMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 2.15, 2.75), transparent: true, opacity: 0.92, toneMapped: false });
    this.shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, 36);
    this.shardMesh.layers.set(NOINK); this.shardMesh.visible = false;
    this.shardSeeds = Array.from({ length: 36 }, (_, i) => {
      const a = i * 2.39996, spd = 0.35 + ((i * 17) % 10) * 0.08;
      return { x: Math.cos(a) * 0.03, y: Math.sin(a) * 0.03, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd + 0.22, vz: -0.35 - ((i * 13) % 7) * 0.09, rx: 4 + (i % 6) * 2.5, ry: 3 + ((i * 3) % 5) * 2.5, s: 0.55 + (i % 4) * 0.32 };
    });
    this.group.add(this.shardMesh);

    this.disposables.push(
      bezelGeo, bezelMat, ringGeo, ringMat, railGeo, railMat, baseRingMat, faceTex, needleGeo,
      rimGeo, this.outerGlowMat, this.middleGlowMat, pMat, pCone, pShaft, arrowGeo, arrowMat,
      frostGeo, frostMat, crackTex, this.crackMat, shardGeo, shardMat,
      this.outerPane.mesh.geometry, this.outerPane.mat,
      this.middlePane.mesh.geometry, this.middlePane.mat,
      this.innerPane.mesh.geometry, this.innerPane.mat,
    );
  }

  private applyBow(pane: { mesh: THREE.Mesh; basePos: Float32Array }, bow: number) {
    const pos = pane.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array, base = pane.basePos;
    for (let i = 0; i < arr.length; i += 3) {
      const x = base[i], y = base[i + 1];
      const dome = Math.max(0, 1 - ((x / 0.15) ** 2 + (y / 0.2) ** 2));
      arr[i] = x; arr[i + 1] = y; arr[i + 2] = base[i + 2] - dome * bow * 0.028;
    }
    pos.needsUpdate = true;
  }

  update(s: WindowState, f: number, camPos?: THREE.Vector3) {
    const mode = shotAt(f).mode;
    this.group.visible = mode === "cabin" || mode === "cutaway";
    if (!this.group.visible) return;
    const isCut = mode === "cutaway";
    this.cabinBezelGroup.visible = mode === "cabin";
    this.cutawayRigGroup.visible = isCut;

    this.outerPane.mesh.position.z = THREE.MathUtils.lerp(-0.026, -0.34, s.explode);
    this.middlePane.mesh.position.z = 0;
    this.innerPane.mesh.position.z = THREE.MathUtils.lerp(0.026, 0.28, s.explode) + s.innerWobble * 0.018;
    this.innerPane.mesh.rotation.y = s.innerWobble * 0.09;

    this.applyBow(this.outerPane, s.outerBow);
    this.applyBow(this.middlePane, s.middleBow);
    this.outerPane.mat.uniforms.uStress.value = s.outerLoadGlow;
    this.outerPane.mat.uniforms.uStressCol.value.setRGB(1.0, 0.55, 0.16);
    this.middlePane.mat.uniforms.uStress.value = s.middleLoadGlow;
    this.middlePane.mat.uniforms.uStressCol.value.setRGB(0.25, 0.85, 1.0);

    const pulse = 0.86 + 0.14 * Math.sin(f * 0.28);
    this.outerGlowMat.opacity = s.outerLoadGlow * 0.92 * pulse;
    this.middleGlowMat.opacity = s.middleLoadGlow * 0.95 * pulse;

    this.pressureArrows.visible = isCut && s.outerLoadGlow > 0.08;
    if (this.pressureArrows.visible) this.pressureArrows.position.z = -0.03 * Math.sin(f * 0.35);

    // ALWAYS face the 3D analog pressure gauge directly toward the camera (never shows its grey back!)
    if (isCut) {
      if (camPos) this.gaugeGroup.lookAt(camPos);
      const frac = Math.min(1, Math.max(0, s.gaugePsi / 10));
      this.gaugeNeedle.rotation.z = THREE.MathUtils.degToRad(135 - frac * 270);
    }

    this.arrowMesh.visible = isCut && s.airflowVis > 0.02;
    if (this.arrowMesh.visible) {
      const perCurve = 15; let idx = 0;
      for (let c = 0; c < this.flowCurves.length; c++) {
        const curve = this.flowCurves[c];
        for (let k = 0; k < perCurve; k++) {
          const u = ((k / perCurve) + f * 0.016 + c * 0.13) % 1;
          this.dummy.position.copy(curve.getPointAt(u));
          this.dummy.quaternion.setFromUnitVectors(this.upVec, curve.getTangentAt(u).normalize());
          this.dummy.scale.setScalar(s.airflowVis * (0.48 + 0.62 * Math.sin(u * Math.PI)));
          this.dummy.updateMatrix();
          this.arrowMesh.setMatrixAt(idx++, this.dummy.matrix);
        }
      }
      this.arrowMesh.instanceMatrix.needsUpdate = true;
    }

    this.frostMesh.visible = isCut && s.airflowVis > 0.02;
    if (this.frostMesh.visible) {
      for (let i = 0; i < this.frostSeeds.length; i++) {
        const d = this.frostSeeds[i], pull = Math.min(1, s.mistClear * 1.35), t = (d.phase + f * 0.014) % 1;
        this.dummy.position.set(THREE.MathUtils.lerp(d.x, 0, pull * t), THREE.MathUtils.lerp(d.y, -0.14, pull * t), THREE.MathUtils.lerp(d.z, 0.06, pull * t));
        this.dummy.rotation.set(f * 0.05 + i, f * 0.04, 0);
        this.dummy.scale.setScalar(Math.max(0.001, d.s * (1 - s.mistClear * 0.85)));
        this.dummy.updateMatrix();
        this.frostMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.frostMesh.instanceMatrix.needsUpdate = true;
    }

    this.crackMat.opacity = s.outerCrack;
    this.crackPlane.scale.setScalar(0.35 + 0.65 * s.outerCrack);

    this.hailstone.visible = isCut && s.hailProgress > 0.01 && s.hailProgress < 0.99;
    if (this.hailstone.visible) {
      this.hailstone.position.set(THREE.MathUtils.lerp(-0.45, 0, s.hailProgress), THREE.MathUtils.lerp(0.28, 0, s.hailProgress), THREE.MathUtils.lerp(-2.2, -0.35, s.hailProgress));
      this.hailstone.rotation.set(f * 0.4, f * 0.3, 0);
    }

    this.shardMesh.visible = isCut && s.shardTime >= 0 && s.shardTime < 2.2;
    if (this.shardMesh.visible) {
      const t = s.shardTime;
      for (let i = 0; i < this.shardSeeds.length; i++) {
        const sh = this.shardSeeds[i];
        this.dummy.position.set(sh.x + sh.vx * t, sh.y + sh.vy * t - 0.55 * t * t, -0.35 + sh.vz * t);
        this.dummy.rotation.set(sh.rx * t, sh.ry * t, sh.rx * 0.5 * t);
        this.dummy.scale.setScalar(sh.s * Math.max(0.001, 1 - t / 2.2));
        this.dummy.updateMatrix();
        this.shardMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.shardMesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose() {
    for (const d of this.disposables) d.dispose();
  }
}

import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import { WIN, type V3, type WindowState } from "./story";

function ovalShape(rx: number, ry: number, segs = 56): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const x = Math.sign(ca) * Math.pow(Math.abs(ca), 0.84) * rx;
    const y = Math.sign(sa) * Math.pow(Math.abs(sa), 0.84) * ry;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  return s;
}

function makeCrackTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d")!;
  const cx = S * 0.46, cy = S * 0.44, rays = 13;
  g.lineCap = "round"; g.lineJoin = "round";
  // Impact starburst halo + bright highlight + crisp dark fracture lines
  const gr = g.createRadialGradient(cx, cy, 4, cx, cy, 95);
  gr.addColorStop(0, "rgba(255,255,255,0.85)");
  gr.addColorStop(0.35, "rgba(210,235,255,0.35)");
  gr.addColorStop(1, "rgba(210,235,255,0)");
  g.fillStyle = gr;
  g.beginPath(); g.arc(cx, cy, 95, 0, Math.PI * 2); g.fill();

  for (const pass of [
    { col: "rgba(255,254,248,0.95)", w: 7.0, ox: 2, oy: 2 },
    { col: "#14101a", w: 3.8, ox: 0, oy: 0 },
  ]) {
    g.strokeStyle = pass.col; g.lineWidth = pass.w;
    for (let i = 0; i < rays; i++) {
      const baseA = (i / rays) * Math.PI * 2 + Math.sin(i * 3.1) * 0.18;
      const len = 130 + ((i * 53) % 115);
      g.beginPath(); g.moveTo(cx + pass.ox, cy + pass.oy);
      for (let step = 1; step <= 4; step++) {
        const r = (len * step) / 4;
        const j = Math.sin(i * 7.3 + step * 2.9) * 0.14;
        g.lineTo(cx + Math.cos(baseA + j) * r + pass.ox, cy + Math.sin(baseA + j) * r + pass.oy);
      }
      g.stroke();
    }
    for (const r of [36, 78, 128]) {
      g.beginPath();
      for (let i = 0; i <= rays; i++) {
        const a = (i / rays) * Math.PI * 2 + Math.sin(i * 3.1) * 0.18;
        const rr = r + Math.sin(i * 4.7) * 9;
        const x = cx + Math.cos(a) * rr + pass.ox, y = cy + Math.sin(a) * rr + pass.oy;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.closePath(); g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAcrylicPane(rx: number, ry: number, depth: number, tint: string, hole?: { x: number; y: number; r: number }) {
  const shape = ovalShape(rx, ry, 56);
  if (hole) {
    const h = new THREE.Path();
    h.absarc(hole.x, hole.y, hole.r, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 36,
  });
  geo.translate(0, 0, -depth * 0.5);
  const mat = new THREE.MeshPhongMaterial({
    color: new THREE.Color(tint),
    specular: new THREE.Color("#ffffff"),
    shininess: 115,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const basePos = new Float32Array(posAttr.array.length);
  basePos.set(posAttr.array as Float32Array);
  return { mesh, basePos };
}

export class WindowCutaway {
  readonly group = new THREE.Group();
  private wallPlateGroup = new THREE.Group(); // hidden during exploded cutaway so nothing blocks 3/4 views
  private outerPane: { mesh: THREE.Mesh; basePos: Float32Array };
  private middlePane: { mesh: THREE.Mesh; basePos: Float32Array };
  private innerPane: { mesh: THREE.Mesh; basePos: Float32Array };
  private outerGlowMat: THREE.MeshBasicMaterial;
  private middleGlowMat: THREE.MeshBasicMaterial;
  private crackPlane: THREE.Mesh;
  private crackMat: THREE.MeshBasicMaterial;
  private airflowGroup = new THREE.Group();
  private airflowMats: THREE.MeshBasicMaterial[] = [];
  private mistMesh: THREE.InstancedMesh;
  private mistSeeds: Array<{ x: number; y: number; z: number; phase: number; speed: number }>;
  private dummy = new THREE.Object3D();
  private disposables: Array<{ dispose(): void }> = [];

  constructor() {
    this.group.position.set(WIN[0], WIN[1], WIN[2]);

    // 1. Cabin/fuselage wall plate around the window (automatically hidden in cutaway shots)
    const wallOuter = new THREE.Shape();
    wallOuter.moveTo(-0.48, -0.52); wallOuter.lineTo(0.48, -0.52);
    wallOuter.lineTo(0.48, 0.52); wallOuter.lineTo(-0.48, 0.52);
    wallOuter.closePath();
    wallOuter.holes.push(ovalShape(0.16, 0.21, 52));

    const fuselageGeo = new THREE.ExtrudeGeometry(wallOuter, {
      depth: 0.085, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3,
    });
    fuselageGeo.translate(0, 0, -0.0425);
    const fuselageMat = twoTone(new THREE.MeshPhongMaterial({ color: "#f0e7d8", specular: "#ffffff", shininess: 46 }));
    const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
    fuselage.castShadow = true; fuselage.receiveShadow = true;
    this.wallPlateGroup.add(fuselage);

    // Molded cabin trim bezel (+Z side) + shade lip
    const bezelShape = ovalShape(0.198, 0.248, 52);
    bezelShape.holes.push(ovalShape(0.152, 0.202, 52));
    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.036, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3,
    });
    const bezelMat = twoTone(new THREE.MeshPhongMaterial({ color: "#f6efe2", specular: "#ffffff", shininess: 42 }));
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = 0.038;
    const shadeLip = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.022, 0.016),
      twoTone(new THREE.MeshLambertMaterial({ color: "#dfd6c7" })),
    );
    shadeLip.position.set(0, 0.186, 0.056);
    this.wallPlateGroup.add(bezel, shadeLip);
    this.group.add(this.wallPlateGroup);

    // Sleek oval rubber gasket & retainer ring (ALWAYS visible—frames the 3 panes cleanly during cutaway!)
    const gasketShape = ovalShape(0.174, 0.224, 52);
    gasketShape.holes.push(ovalShape(0.148, 0.198, 52));
    const gasketGeo = new THREE.ExtrudeGeometry(gasketShape, {
      depth: 0.092, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2,
    });
    gasketGeo.translate(0, 0, -0.046);
    const gasketMat = twoTone(new THREE.MeshPhongMaterial({ color: "#4c566b", specular: "#c5d2e4", shininess: 55 }));
    this.group.add(new THREE.Mesh(gasketGeo, gasketMat));

    // 2. Three stretched acrylic panes (distinct subtle tints so layers read cleanly in cutaway)
    this.outerPane = createAcrylicPane(0.15, 0.2, 0.014, "#b8e4ff");
    this.middlePane = createAcrylicPane(0.15, 0.2, 0.012, "#cceeff", { x: 0, y: -0.14, r: 0.022 });
    this.innerPane = createAcrylicPane(0.146, 0.196, 0.005, "#e0f4ff");
    this.group.add(this.outerPane.mesh, this.middlePane.mesh, this.innerPane.mesh);

    // Crisp bleed-hole chamfer collar on middle pane
    const collarGeo = new THREE.TorusGeometry(0.0225, 0.003, 12, 32);
    const collarMat = twoTone(new THREE.MeshPhongMaterial({ color: "#8fc2eb", specular: "#ffffff", shininess: 95 }));
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.set(0, -0.14, 0);
    this.middlePane.mesh.add(collar);

    // 3. HDR pressure load rims (NOINK -> selective BloomEffect glow)
    const rimShape = ovalShape(0.157, 0.207, 48);
    rimShape.holes.push(ovalShape(0.143, 0.193, 48));
    const rimGeo = new THREE.ShapeGeometry(rimShape);

    this.outerGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.5, 1.35, 0.32), transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false,
    });
    const outerRing = new THREE.Mesh(rimGeo, this.outerGlowMat);
    outerRing.layers.set(NOINK);
    this.outerPane.mesh.add(outerRing);

    this.middleGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.5, 1.95, 2.7), transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false,
    });
    const middleRing = new THREE.Mesh(rimGeo, this.middleGlowMat);
    middleRing.layers.set(NOINK);
    this.middlePane.mesh.add(middleRing);

    // 4. Spiderweb crack card on outer pane (NOINK)
    const crackTex = makeCrackTexture();
    this.crackMat = new THREE.MeshBasicMaterial({
      map: crackTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
    });
    this.crackPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), this.crackMat);
    this.crackPlane.position.set(0, 0, -0.015);
    this.crackPlane.layers.set(NOINK);
    this.outerPane.mesh.add(this.crackPlane);

    // 5. Sleek thin HDR cyan airflow ribbons curving cleanly through bleed hole (never oversized)
    const paths: V3[][] = [
      [[-0.03, -0.11, 0.26], [-0.01, -0.135, 0.1], [0, -0.14, 0], [-0.04, -0.09, -0.17], [-0.08, 0.05, -0.28], [-0.01, 0.14, -0.3]],
      [[-0.06, -0.15, 0.24], [-0.02, -0.145, 0.09], [0, -0.14, 0], [0.02, -0.11, -0.16], [0.04, 0.02, -0.28], [-0.02, 0.11, -0.26]],
      [[-0.01, -0.18, 0.25], [-0.005, -0.155, 0.09], [0, -0.14, 0], [-0.015, -0.04, -0.19], [-0.03, 0.1, -0.31]],
    ];
    for (const pts of paths) {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.0022, 8, false);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.45, 2.2, 2.9), transparent: true, opacity: 0, toneMapped: false,
      });
      const tube = new THREE.Mesh(tubeGeo, mat);
      tube.layers.set(NOINK);
      this.airflowGroup.add(tube);
      this.airflowMats.push(mat);
      this.disposables.push(tubeGeo, mat);
    }
    this.group.add(this.airflowGroup);

    // 6. Fine sparkling moisture droplets swept smoothly out of the cavity (smooth spheres, radius 0.0028)
    const mistCount = 28;
    const dropGeo = new THREE.SphereGeometry(0.0028, 10, 8);
    const dropMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.5, 2.0, 2.45), transparent: true, opacity: 0.85, toneMapped: false,
    });
    this.mistMesh = new THREE.InstancedMesh(dropGeo, dropMat, mistCount);
    this.mistMesh.layers.set(NOINK);
    this.mistSeeds = Array.from({ length: mistCount }, (_, i) => {
      const a = i * 2.39996;
      const r = 0.025 + ((i * 19) % 100) * 0.00095;
      return {
        x: Math.cos(a) * r - 0.015,
        y: Math.sin(a) * r * 1.15,
        z: -0.14 - ((i * 37) % 100) * 0.0018,
        phase: (i * 0.31) % 1,
        speed: 0.011 + ((i * 13) % 7) * 0.002,
      };
    });
    this.group.add(this.mistMesh);

    this.disposables.push(
      fuselageGeo, fuselageMat, bezelGeo, bezelMat, gasketGeo, gasketMat, collarGeo, collarMat,
      rimGeo, this.outerGlowMat, this.middleGlowMat, crackTex, this.crackMat, dropGeo, dropMat,
      this.outerPane.mesh.geometry, this.outerPane.mesh.material as THREE.Material,
      this.middlePane.mesh.geometry, this.middlePane.mesh.material as THREE.Material,
      this.innerPane.mesh.geometry, this.innerPane.mesh.material as THREE.Material,
    );
  }

  private applyBow(pane: { mesh: THREE.Mesh; basePos: Float32Array }, bow: number) {
    const pos = pane.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const base = pane.basePos;
    for (let i = 0; i < arr.length; i += 3) {
      const x = base[i], y = base[i + 1];
      const dome = Math.max(0, 1 - ((x / 0.15) ** 2 + (y / 0.2) ** 2));
      arr[i] = x; arr[i + 1] = y; arr[i + 2] = base[i + 2] - dome * bow * 0.026;
    }
    pos.needsUpdate = true;
  }

  update(s: WindowState, f: number) {
    // Hide flat cabin wall slab during cutaway so 3/4 views of all 3 panes & outer crack are 100% unobstructed
    this.wallPlateGroup.visible = s.explode < 0.05;

    this.outerPane.mesh.position.z = THREE.MathUtils.lerp(-0.026, -0.36, s.explode);
    this.middlePane.mesh.position.z = 0;
    this.innerPane.mesh.position.z = THREE.MathUtils.lerp(0.026, 0.32, s.explode) + s.innerWobble * 0.016;
    this.innerPane.mesh.rotation.y = s.innerWobble * 0.08;

    this.applyBow(this.outerPane, s.outerBow);
    this.applyBow(this.middlePane, s.middleBow);
    const pulse = 0.85 + 0.15 * Math.sin(f * 0.25);
    this.outerGlowMat.opacity = s.outerLoadGlow * 0.9 * pulse;
    this.middleGlowMat.opacity = s.middleLoadGlow * 0.9 * pulse;

    this.crackMat.opacity = s.outerCrack;
    this.crackPlane.scale.setScalar(0.35 + 0.65 * s.outerCrack);

    this.airflowGroup.visible = s.airflowVis > 0.01;
    this.airflowMats.forEach((mat, idx) => {
      mat.opacity = s.airflowVis * 0.85 * (0.65 + 0.35 * Math.sin(f * 0.32 - idx * 1.4));
    });

    this.mistMesh.visible = s.airflowVis > 0.01;
    if (this.mistMesh.visible) {
      for (let i = 0; i < this.mistSeeds.length; i++) {
        const d = this.mistSeeds[i];
        const t = (d.phase + f * d.speed) % 1;
        const pull = Math.min(1, s.mistVent * 1.25);
        this.dummy.position.set(
          THREE.MathUtils.lerp(d.x, 0, pull * t),
          THREE.MathUtils.lerp(d.y, -0.14, pull * t),
          THREE.MathUtils.lerp(d.z, 0.05, pull * t),
        );
        this.dummy.scale.setScalar(Math.max(0.001, (1 - s.mistVent * 0.8) * (0.75 + 0.25 * Math.sin(f * 0.2 + i))));
        this.dummy.updateMatrix();
        this.mistMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.mistMesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose() {
    for (const d of this.disposables) d.dispose();
  }
}

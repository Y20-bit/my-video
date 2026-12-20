import * as THREE from "three";

export type FaceExpr =
  | "neutral"
  | "shock"
  | "panic"
  | "smirk"
  | "anger"
  | "jealous"
  | "happy"
  | "cry"
  | "whisper"
  | "yell"
  | "love"
  | "squint"
  | "grit"
  | "goggleRage";

export type ActorRole = "burglar" | "santa" | "kid" | "mom" | "dad" | "yogi";

export type ActorOptions = {
  role: ActorRole;
  seed?: number;
  materialAdapter?: (m: THREE.Material) => THREE.Material;
  noInkLayer?: number;
};

export interface LimbRig {
  hipOrShoulder: THREE.Group;
  upper: THREE.Mesh;
  joint: THREE.Mesh;
  elbowOrKnee: THREE.Group;
  lower: THREE.Mesh;
  end: THREE.Group; // hand or foot anchor
}

export interface ActorRig {
  role: ActorRole;
  root: THREE.Group;
  body: THREE.Group; // bobs & leans & squashes
  torso: THREE.Mesh;
  headGroup: THREE.Group;
  headMesh: THREE.Mesh;
  faceMesh: THREE.Mesh;
  faceCanvas: HTMLCanvasElement;
  faceTex: THREE.CanvasTexture;
  leftArm: LimbRig;
  rightArm: LimbRig;
  leftLeg: LimbRig;
  rightLeg: LimbRig;
  leftHand: THREE.Group;
  rightHand: THREE.Group;
  blob: THREE.Mesh;
  // Role-specific toggles / anchors
  skiMask?: THREE.Group;
  santaHat?: THREE.Group;
  beard?: THREE.Group;
  goggles?: THREE.Group;
  goggleLensMats?: THREE.MeshStandardMaterial[];
  goggleGlintAnchor?: THREE.Object3D;
  leftShoe?: THREE.Mesh;
  rightShoe?: THREE.Mesh;
  leftSock?: THREE.Mesh;
  rightSock?: THREE.Mesh;
  tearLeft?: THREE.Group;
  tearRight?: THREE.Group;
  sweatGroup?: THREE.Group;
  headSeed?: number;
  headBaseY?: number;
  // Internal caches
  lastFaceKey: string;
  torsoY: number;
  hipY: number;
  headY: number;
  thighLen: number;
  shinLen: number;
  upperArmLen: number;
  foreArmLen: number;
  baseScale: number;
}

const INK = "#241726";
const HEAD_COL = "#f8f1ef"; // Absorbs warm/cool scene light cleanly (never muddy flat peach)
const MOUTH_IN = "#5a1e28";
const TONGUE = "#e86e78";
const SWEAT = "#8fd4ff";

function makeFaceCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  return c;
}

/** Paint crisp Ricks Clips style face decals (zero blush, zero eye catchlights, lidded deadpan default). */
export function drawFaceCanvas(
  c: HTMLCanvasElement,
  expr: FaceExpr,
  blink: number, // 0 open, 0.5 half, 1 shut
  lookX = 0, // -1..1
  lookY = 0, // -1..1
  opts?: { dominoMask?: boolean; glasses?: boolean; skiMask?: boolean; whiteMask?: boolean; shiftX?: number }
): void {
  const g = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  g.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.52;
  const u = W / 100;

  // If Santa pulled on the black knit ski mask, draw knit mask opening around eyes & mouth
  if (opts?.skiMask) {
    g.fillStyle = "#1f202a";
    g.fillRect(0, 0, W, H);
    // Subtle knit rib texture
    g.strokeStyle = "rgba(70,76,98,0.28)";
    g.lineWidth = 2.2;
    for (let x = 0; x < W; x += 14) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    // Eye holes revealing bright face skin behind mask
    for (const s of [-1, 1]) {
      g.fillStyle = HEAD_COL;
      g.beginPath();
      g.ellipse(cx + s * 13 * u, cy - 2 * u, 11.5 * u, 8.2 * u, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#0e0e14";
      g.lineWidth = 3.2 * u;
      g.stroke();
    }
    // Mouth hole
    g.fillStyle = HEAD_COL;
    g.beginPath();
    g.ellipse(cx, cy + 20 * u, 13 * u, 7.5 * u, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#0e0e14";
    g.lineWidth = 3.2 * u;
    g.stroke();
  } else if (opts?.dominoMask) {
    // Stylized burglar bandit mask hugging eye area
    g.fillStyle = "#1e202c";
    g.beginPath();
    g.roundRect(cx - 33 * u, cy - 11.5 * u, 66 * u, 21 * u, 10 * u);
    g.fill();
    g.strokeStyle = "#0b0a0c";
    g.lineWidth = 2.5 * u;
    g.stroke();
    for (const s of [-1, 1]) {
      g.fillStyle = HEAD_COL;
      g.beginPath();
      g.ellipse(cx + s * 13 * u, cy - 1 * u, 10.5 * u, 7.5 * u, 0, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Eye placement: 0.26 W apart (measured reference ratio), shifted +0.07 W toward facing side on Yogi
  const isShock = expr === "shock" || expr === "panic";
  const faceShift = opts?.shiftX ?? 0;
  const exOff = (isShock ? 11.2 : 13.0) * u;
  const ey = cy - 1 * u;
  const lx = lookX * 3.0 * u;
  const ly = lookY * 2.0 * u;
  const fcx = cx + faceShift * u;

  const drawBrow = (side: number, dI: number, dO: number, extraY = 0) => {
    const x0 = fcx + side * exOff - side * 8.6 * u;
    const x1 = fcx + side * exOff + side * 8.6 * u;
    const by = ey - 19.5 * u + extraY * u;
    // Tapered reference brow (thick inner -> thinner outer)
    g.strokeStyle = INK;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x0, by + dI * u);
    g.lineTo(x1, by + dO * u);
    g.lineWidth = 4.9 * u;
    g.stroke();
  };

  for (const side of [-1, 1]) {
    const x = fcx + side * exOff;

    if (blink >= 0.85) {
      g.strokeStyle = INK;
      g.lineWidth = 4.0 * u;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x - 8.5 * u, ey);
      g.lineTo(x + 8.5 * u, ey);
      g.stroke();
    } else if (blink >= 0.35) {
      // Half-lid blink transition frame
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(x + lx, ey + 1.5 * u, 7.0 * u, 3.2 * u, 0, 0, Math.PI);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 4.0 * u;
      g.beginPath();
      g.moveTo(x - 9 * u, ey + 1 * u);
      g.lineTo(x + 9 * u, ey + 1 * u);
      g.stroke();
    } else if (expr === "goggleRage") {
      // Blazing fierce gold/white slit eyes behind goggles (no catchlights, pure fury)
      g.fillStyle = "#fff5b0";
      g.beginPath();
      g.moveTo(x - 8.5 * u, ey + (side > 0 ? -3.0 : 2.0) * u);
      g.lineTo(x + 8.5 * u, ey + (side > 0 ? 2.0 : -3.0) * u);
      g.lineTo(x + 7.2 * u, ey + 5.5 * u);
      g.lineTo(x - 7.2 * u, ey + 5.5 * u);
      g.closePath();
      g.fill();
    } else if (expr === "squint") {
      // Narrow annoyed deadpan squint (classic Yogi staring at furniture)
      g.strokeStyle = INK;
      g.lineWidth = 4.2 * u;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x - 9.0 * u, ey + 0.5 * u);
      g.lineTo(x + 9.0 * u, ey + 0.5 * u);
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(x + lx, ey + 2.2 * u, 5.2 * u, 2.2 * u, 0, 0, Math.PI);
      g.fill();
    } else if (expr === "shock" || expr === "panic") {
      // Giant nearly-touching sclera circles, tiny pupils, zero catchlights
      const rad = expr === "shock" ? 10.6 * u : 9.4 * u;
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 3.0 * u;
      g.beginPath();
      g.arc(x, ey, rad, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x + lx * 0.8 - side * 0.8 * u, ey + ly * 0.8 + 0.8 * u, 3.0 * u, 0, Math.PI * 2);
      g.fill();
    } else if (expr === "happy" || expr === "love" || expr === "cry") {
      g.strokeStyle = INK;
      g.lineWidth = 4.0 * u;
      g.lineCap = "round";
      g.beginPath();
      if (expr === "cry") {
        // Squeezed happy-tear arcs
        g.moveTo(x + 6 * u * side, ey - 4.5 * u);
        g.lineTo(x - 5 * u * side, ey);
        g.lineTo(x + 6 * u * side, ey + 4.5 * u);
      } else {
        g.ellipse(x, ey + 3.5 * u, 8.2 * u, 6.2 * u, 0, Math.PI * 1.1, Math.PI * 1.9);
      }
      g.stroke();
    } else if (expr === "yell") {
      // Squeezed shut/wild yelling eyes
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 2.8 * u;
      g.beginPath();
      g.ellipse(x, ey, 8.8 * u, 8.2 * u, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x + lx * 0.6, ey + ly * 0.6, 3.1 * u, 0, Math.PI * 2);
      g.fill();
    } else {
      // Measured deadpan lidded half-disc default (neutral, smirk, anger, jealous, whisper, grit)
      const drop = expr === "anger" || expr === "jealous" || expr === "grit" ? 1.8 * u : 0;
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(x + lx, ey - 0.5 * u + drop, 7.2 * u, 6.0 * u, 0, 0, Math.PI);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 4.0 * u;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x - 9.2 * u, ey - 0.5 * u + drop);
      g.lineTo(x + 9.2 * u, ey - 0.5 * u + drop);
      g.stroke();
    }

    // Brows
    if (expr === "shock") drawBrow(side, -5.5, -4.5, -3.5);
    else if (expr === "panic") drawBrow(side, -5.0, 2.5, -1.5);
    else if (expr === "anger" || expr === "jealous" || expr === "grit" || expr === "goggleRage") drawBrow(side, 6.2, -3.4, 2.0);
    else if (expr === "squint") drawBrow(side, 3.2, -1.6, 2.5);
    else if (expr === "smirk") drawBrow(side, side > 0 ? -4.5 : 1.0, side > 0 ? -5.0 : -0.5, 0);
    else if (expr === "happy" || expr === "love") drawBrow(side, -2.5, -2.5, 0);
    else if (expr === "cry") drawBrow(side, -4.0, 2.5, 0);
    else if (expr === "yell") drawBrow(side, -4.0, -5.5, -2.0);
    else if (expr === "whisper") drawBrow(side, -1.5, -3.0, 0);
    else drawBrow(side, 0.2, -1.0, 0);
  }

  // Optional Dad spectacles (clean thin round-rect rims clear of squeezed cry eyes)
  if (opts?.glasses) {
    g.strokeStyle = "#2b2220";
    g.lineWidth = 2.0 * u;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.roundRect(cx + s * exOff - 10.5 * u, ey - 9.0 * u, 21 * u, 17 * u, 5 * u);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(cx - exOff + 10.5 * u, ey - 0.5 * u);
    g.lineTo(cx + exOff - 10.5 * u, ey - 0.5 * u);
    g.stroke();
  }

  // Mouths (y + 20u, shifted toward facing side!)
  const mx = fcx + lookX * 3.0 * u;
  const my = cy + 20.5 * u;
  g.lineCap = "round";
  g.lineJoin = "round";

  const drawOpenD = (rx: number, ry: number, teeth = true, tongue = true) => {
    g.save();
    g.beginPath();
    g.ellipse(mx, my - 2 * u, rx, ry, 0, 0, Math.PI);
    g.closePath();
    g.fillStyle = MOUTH_IN;
    g.fill();
    g.clip();
    if (teeth) {
      g.fillStyle = "#ffffff";
      g.fillRect(mx - rx, my - 2 * u, rx * 2, 4.2 * u);
    }
    if (tongue) {
      g.fillStyle = TONGUE;
      g.beginPath();
      g.ellipse(mx + 1.5 * u, my + ry * 0.65, rx * 0.48, ry * 0.36, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * u;
    g.beginPath();
    g.ellipse(mx, my - 2 * u, rx, ry, 0, 0, Math.PI);
    g.closePath();
    g.stroke();
  };

  switch (expr) {
    case "neutral":
      g.strokeStyle = INK;
      g.lineWidth = 4.0 * u;
      g.beginPath();
      g.moveTo(mx - 6.0 * u, my);
      g.lineTo(mx + 6.0 * u, my - 0.8 * u);
      g.stroke();
      break;
    case "smirk":
      g.strokeStyle = INK;
      g.lineWidth = 4.0 * u;
      g.beginPath();
      g.ellipse(mx + 1.5 * u, my - 4 * u, 9 * u, 5 * u, -0.15, 0.1 * Math.PI, 0.88 * Math.PI);
      g.stroke();
      break;
    case "happy":
    case "love":
      drawOpenD(11.5 * u, 7.5 * u, true, expr === "happy");
      break;
    case "cry":
      drawOpenD(14 * u, 11 * u, true, true);
      break;
    case "yell":
      drawOpenD(15.5 * u, 12.5 * u, true, true);
      break;
    case "shock":
      g.fillStyle = MOUTH_IN;
      g.strokeStyle = INK;
      g.lineWidth = 3.2 * u;
      g.beginPath();
      g.ellipse(mx, my + 1.5 * u, 8.2 * u, 10.5 * u, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      break;
    case "panic":
      g.strokeStyle = INK;
      g.lineWidth = 3.4 * u;
      g.beginPath();
      for (let i = 0; i <= 12; i++) {
        const px = mx - 10 * u + (i / 12) * 20 * u;
        const py = my + Math.sin(i * 1.45) * 2.2 * u;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
      break;
    case "whisper":
      g.fillStyle = MOUTH_IN;
      g.strokeStyle = INK;
      g.lineWidth = 3.0 * u;
      g.beginPath();
      g.ellipse(mx + 3.5 * u, my + 0.5 * u, 3.8 * u, 4.4 * u, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      break;
    case "anger":
    case "jealous":
    case "grit":
    case "goggleRage":
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 3.2 * u;
      g.beginPath();
      g.roundRect(mx - 11.8 * u, my - 3.6 * u, 23.6 * u, 8.6 * u, 2.5 * u);
      g.fill();
      g.stroke();
      for (const k of [-6, 0, 6]) {
        g.beginPath();
        g.moveTo(mx + k * u, my - 3.6 * u);
        g.lineTo(mx + k * u, my + 5.0 * u);
        g.stroke();
      }
      break;
    case "squint":
      g.strokeStyle = INK;
      g.lineWidth = 3.8 * u;
      g.beginPath();
      g.moveTo(mx - 7.0 * u, my + 0.5 * u);
      g.lineTo(mx + 6.5 * u, my - 0.8 * u);
      g.stroke();
      break;
  }

  // Nervous sweat drop on panic/jealous
  if (expr === "panic") {
    const sx = cx + 31 * u;
    const sy = cy - 18 * u;
    g.fillStyle = SWEAT;
    g.strokeStyle = INK;
    g.lineWidth = 2.4 * u;
    g.beginPath();
    g.moveTo(sx, sy - 9 * u);
    g.quadraticCurveTo(sx + 6 * u, sy + 2 * u, sx, sy + 6 * u);
    g.quadraticCurveTo(sx - 6 * u, sy + 2 * u, sx, sy - 9 * u);
    g.fill();
    g.stroke();
  }
}

function makeTorsoTexture(role: ActorRole): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;

  if (role === "burglar") {
    g.fillStyle = "#262b3d";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#ece9e2";
    for (let y = 0; y < 512; y += 72) {
      g.fillRect(0, y, 512, 30);
    }
    // Subtle fabric shading
    const gr = g.createLinearGradient(0, 0, 512, 0);
    gr.addColorStop(0, "rgba(0,0,0,0.16)");
    gr.addColorStop(0.5, "rgba(255,255,255,0.06)");
    gr.addColorStop(1, "rgba(0,0,0,0.18)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
  } else if (role === "santa") {
    g.fillStyle = "#d42b38";
    g.fillRect(0, 0, 512, 512);
    // White plush trim along bottom hem (wraps cleanly 360°)
    g.fillStyle = "#f4efe6";
    g.fillRect(0, 412, 512, 100);
    // Wide dark plum belt (actual 3D buckle sits on front +Z!)
    g.fillStyle = "#241b26";
    g.fillRect(0, 290, 512, 58);
  } else if (role === "kid") {
    g.fillStyle = "#3c76b8";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#f2b846";
    for (let y = 40; y < 512; y += 92) {
      g.fillRect(0, y, 512, 26);
    }
    g.fillStyle = "#eef4fc";
    g.beginPath();
    g.arc(256, 130, 14, 0, Math.PI * 2);
    g.arc(256, 210, 14, 0, Math.PI * 2);
    g.arc(256, 290, 14, 0, Math.PI * 2);
    g.fill();
  } else if (role === "mom") {
    g.fillStyle = "#914d9e"; // Plum cozy bathrobe
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#f2e8f6";
    g.fillRect(236, 0, 40, 512);
    g.fillStyle = "#6c3078";
    g.fillRect(0, 295, 512, 42);
  } else if (role === "yogi") {
    // Minimal iconic white-bean lounge silhouette with crisp subtle midnight belt trim
    g.fillStyle = "#f2eef2";
    g.fillRect(0, 0, 512, 512);
    // Subtle dark slate shorts/lounge bottom band + tiny plum collar trim
    g.fillStyle = "#2d354d";
    g.fillRect(0, 365, 512, 147);
    g.fillStyle = "#241726";
    g.fillRect(0, 355, 512, 14);
    // Softer clean white-bean torso shading + dark plum waist band (crisp white belly!)
    const gr = g.createLinearGradient(0, 0, 512, 0);
    gr.addColorStop(0, "rgba(232,226,242,0.22)");
    gr.addColorStop(0.55, "rgba(255,255,255,0)");
    gr.addColorStop(1, "rgba(218,210,234,0.18)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 355);
  } else {
    g.fillStyle = "#356e54"; // Forest-green cozy cardigan
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#f0e8da";
    g.fillRect(230, 0, 52, 512);
    g.fillStyle = "#244736";
    for (const y of [130, 220, 310, 400]) {
      g.beginPath();
      g.arc(256, y, 12, 0, Math.PI * 2);
      g.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeBlobTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 14, 64, 64, 58);
  gr.addColorStop(0, "rgba(70,62,92,0.58)");
  gr.addColorStop(0.6, "rgba(85,78,108,0.28)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.beginPath();
  g.arc(64, 64, 60, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedBlobTex: THREE.CanvasTexture | null = null;

function createLimb(
  rUpper: number,
  lUpper: number,
  rLower: number,
  lLower: number,
  matUpper: THREE.Material,
  matLower: THREE.Material,
  matJoint: THREE.Material
): LimbRig {
  const hipOrShoulder = new THREE.Group();
  const upperGeo = new THREE.CapsuleGeometry(rUpper, Math.max(0.02, lUpper - 2 * rUpper), 6, 12);
  const upper = new THREE.Mesh(upperGeo, matUpper);
  upper.position.y = -lUpper * 0.5;
  upper.castShadow = true;
  upper.receiveShadow = true;
  hipOrShoulder.add(upper);

  const joint = new THREE.Mesh(new THREE.SphereGeometry(rUpper * 1.06, 10, 10), matJoint);
  joint.position.y = -lUpper;
  joint.castShadow = true;
  hipOrShoulder.add(joint);

  const elbowOrKnee = new THREE.Group();
  elbowOrKnee.position.y = -lUpper;
  hipOrShoulder.add(elbowOrKnee);

  const lowerGeo = new THREE.CapsuleGeometry(rLower, Math.max(0.02, lLower - 2 * rLower), 6, 12);
  const lower = new THREE.Mesh(lowerGeo, matLower);
  lower.position.y = -lLower * 0.5;
  lower.castShadow = true;
  lower.receiveShadow = true;
  elbowOrKnee.add(lower);

  const end = new THREE.Group();
  end.position.y = -lLower;
  elbowOrKnee.add(end);

  return { hipOrShoulder, upper, joint, elbowOrKnee, lower, end };
}

/** Deterministic seeded pseudo-random helper in [-1, 1]. */
function hashSigned(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return (s - Math.floor(s)) * 2.0 - 1.0;
}

/**
 * Deform a unit-ish sphere continuously using measured `characters.md` superellipse bean contour:
 *   H/W ≈ 0.94, nTop ≈ 1.75 (slightly pointed crown), nBot ≈ 2.30 (fuller jaw),
 *   egg ≈ -0.12 (narrower chin), asym ≈ +0.08 (facing cheek bulge), subtle ±3° tilt + seed wobble.
 */
function makeSuperellipseBeanGeometry(
  rx: number,
  seed = 1,
  facing = 1,
  thetaStart = 0,
  thetaLength = Math.PI
): THREE.SphereGeometry {
  const geo = new THREE.SphereGeometry(1.0, 48, 36, 0, Math.PI * 2, thetaStart, thetaLength);
  const bRatio = 0.94 + hashSigned(seed + 1) * 0.03;
  const egg = -0.12 + hashSigned(seed + 2) * 0.02;
  const nTop = 1.75 + hashSigned(seed + 3) * 0.12;
  const nBot = 2.30 + hashSigned(seed + 4) * 0.12;
  const asym = (0.08 + Math.abs(hashSigned(seed + 5)) * 0.02) * (facing >= 0 ? 1 : -1);
  const rotZ = hashSigned(seed + 6) * (3.0 * Math.PI / 180);
  const cosR = Math.cos(rotZ);
  const sinR = Math.sin(rotZ);
  const p2 = hashSigned(seed + 7) * Math.PI;
  const p3 = hashSigned(seed + 8) * Math.PI;

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);
    // Superellipse exponent blending smoothly across equator
    const n = uy >= 0 ? nTop : nBot;
    const p = 2.0 / n;
    const rHoriz = Math.hypot(ux, uz);
    const sx = rHoriz > 1e-5 ? Math.pow(rHoriz, p) / rHoriz : 1.0;
    let x = ux * sx;
    let z = uz * sx;
    let y = Math.sign(uy) * Math.pow(Math.abs(uy), p);

    // Egg chin taper (narrower at bottom y=-1 when egg < 0 -> scale by 1 - egg*y? Wait: in canvas y+ is down!
    // In 3D Y+ is UP: negative chin at y=-1 means multiply by (1 + (-egg)*y) = (1 + 0.12*y)!)
    const taper = 1.0 + (-egg) * y * 0.88;
    x *= taper;
    z *= taper;

    // Facing cheek bulge (+X side when facing > 0)
    const bulge = 1.0 + asym * (x > 0 ? Math.min(1, x) : 0.25 * x);
    x *= bulge;

    // Subtle organic 0.8% contour wobble
    const ang = Math.atan2(y, x);
    const wob = 1.0 + 0.008 * (Math.sin(ang * 2 + p2) * 0.6 + Math.sin(ang * 3 + p3) * 0.4);
    x *= wob * rx;
    y *= wob * rx * bRatio;
    z *= wob * rx * 0.94;

    // Apply subtle ±3° head tilt
    const rxOut = x * cosR - y * sinR;
    const ryOut = x * sinR + y * cosR;
    pos.setXYZ(i, rxOut, ryOut, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Smooth variable-width crisp black-plum `#0d0912` backface outline weighted 3:1 toward bottom/shadow side! */
function makePlumOutlineMaterial(baseWidth: number, colorHex = "#0d0912"): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: true,
    uniforms: {
      uWidth: { value: baseWidth },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: /* glsl */ `
      uniform float uWidth;
      void main() {
        vec3 n = normalize(normal);
        // 3:1 thick/thin ratio weighted toward bottom-right shadow side (matching characters.md 64 deg!)
        float bias = clamp(dot(n, normalize(vec3(0.38, -0.88, -0.26))), -1.0, 1.0);
        float w = uWidth * mix(0.50, 1.50, bias * 0.5 + 0.5);
        vec3 extruded = position + n * w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  });
}

/** Sculpted bright white crescent-shaded head material (soft lavender shadow [0.92, 0.90, 0.96], zero mud). */
function makeYogiHeadMaterial(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: HEAD_COL });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <lights_fragment_end>",
      /* glsl */ `
      #include <lights_fragment_end>
      {
        vec3 shTint = vec3(0.92, 0.90, 0.96);
        float upDot = dot(normalize(geometryNormal), normalize(vec3(-0.35, 0.65, 0.65)));
        float crescent = smoothstep(-0.35, 0.48, upDot);
        vec3 base = diffuseColor.rgb * mix(shTint * 0.92, vec3(1.04), crescent);
        // Blend cleanly with scene lights (captures blazing gold aura & cool moonlight without turning grey!)
        vec3 sceneTint = clamp(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(0.58, 0.62, 0.78), vec3(1.65, 1.52, 1.38));
        reflectedLight.directDiffuse = base * mix(vec3(0.88, 0.87, 0.96), sceneTint, 0.52);
        reflectedLight.indirectDiffuse = vec3(0.0);
      }
      `
    );
  };
  m.customProgramCacheKey = () => "yogi_crescent_head_v1";
  return m;
}

/** Yogi's indestructible bright yellow ceramic coffee mug (with dark coffee + animated white steam wisps!). */
export function createYellowMug(scale = 1.0, layer = 0): { group: THREE.Group; updateSteam: (phase: number) => void } {
  const group = new THREE.Group();
  const yellowMat = new THREE.MeshPhongMaterial({
    color: "#ffd11a",
    specular: "#fffbe0",
    shininess: 95,
  });
  const innerMat = new THREE.MeshPhongMaterial({
    color: "#f4edd4",
    specular: "#ffffff",
    shininess: 65,
    side: THREE.DoubleSide,
  });
  const coffeeMat = new THREE.MeshPhongMaterial({
    color: "#2b160c",
    specular: "#bfa48c",
    shininess: 110,
  });

  // Outer mug lathe profile (bottom flush at y=0)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.074, 0.012),
    new THREE.Vector2(0.076, 0.145),
    new THREE.Vector2(0.072, 0.158),
    new THREE.Vector2(0.062, 0.158),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), yellowMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Subtle cream rim inner wall
  const rimWall = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.061, 0.036, 20, 1, true), innerMat);
  rimWall.position.y = 0.14;
  group.add(rimWall);

  // Glossy hot coffee disc (stays perfectly flat & unspilled!)
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.062, 20), coffeeMat);
  coffee.rotation.x = -Math.PI * 0.5;
  coffee.position.y = 0.132;
  group.add(coffee);

  // Classic yellow curved C-handle
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.011, 8, 18, Math.PI * 1.15), yellowMat);
  handle.position.set(0.073, 0.082, 0);
  handle.rotation.z = -Math.PI * 0.58;
  handle.castShadow = true;
  group.add(handle);

  // Cute bold ink stripe band near base for instant silhouette recognition
  const bandMat = new THREE.MeshBasicMaterial({ color: "#241726" });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.0745, 0.0045, 6, 24), bandMat);
  band.rotation.x = Math.PI * 0.5;
  band.position.y = 0.025;
  band.userData.noInk = true;
  band.layers.set(3);
  group.add(band);

  // 3 gentle animated white steam wisps (on NOINK layer!)
  const steamGroup = new THREE.Group();
  const steamMat = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const wisps: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), steamMat.clone());
    w.userData.noInk = true;
    w.layers.set(3);
    wisps.push(w);
    steamGroup.add(w);
  }
  group.add(steamGroup);

  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !o.userData.noInk) {
      o.layers.set(layer);
    }
  });
  group.scale.setScalar(scale);

  const updateSteam = (phase: number) => {
    wisps.forEach((w, i) => {
      const u = (phase * 0.65 + i / wisps.length) % 1;
      w.position.set(
        Math.sin(phase * 2.4 + i * 2.1) * 0.018 * (0.5 + u),
        0.165 + u * 0.16,
        Math.cos(phase * 1.9 + i * 1.7) * 0.012
      );
      w.scale.setScalar(0.55 + u * 0.95);
      (w.material as THREE.MeshBasicMaterial).opacity = Math.sin(u * Math.PI) * 0.42;
    });
  };
  return { group, updateSteam };
}

/** Build sculpted slightly egg-tapered 3D bean head (or cap slice sharing exact deformation!). */
function makeBeanHeadGeometry(
  radius: number,
  thetaStart = 0,
  thetaLength = Math.PI
): THREE.SphereGeometry {
  const geo = new THREE.SphereGeometry(radius, 32, 24, 0, Math.PI * 2, thetaStart, thetaLength);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = y / radius; // -1..1
    const egg = 1.0 - 0.11 * Math.max(-1, Math.min(1, -yn)); // slightly narrower chin, fuller crown
    x *= egg * 1.05;
    z *= egg * 0.96;
    pos.setXYZ(i, x, y * 0.94, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Build plump rounded-bottom vertical bean torso (NO pointy tip, wide hips for seamless leg join!). */
function makeBeanTorsoGeometry(radW: number, height: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 bottom .. 1 top
    const angle = (t - 0.5) * Math.PI;
    const base = Math.max(0.0, Math.cos(angle));
    // Full plush capsule/bean bottom & gentle narrow shoulders under head
    const fullness = t < 0.5 ? 0.50 : 0.68;
    const belly = 0.92 + 0.16 * Math.sin((1 - t) * Math.PI * 0.9);
    const r = i === 0 || i === steps ? 0.002 : Math.max(0.01, radW * Math.pow(base, fullness) * belly);
    const y = (t - 0.5) * height;
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

export function createActor3D(opts: ActorOptions): ActorRig {
  const { role, materialAdapter, noInkLayer = 3, seed = 7 } = opts;
  const isYogi = role === "yogi";
  const wrap = (m: THREE.Material) => (materialAdapter ? materialAdapter(m) : m);

  const isKid = role === "kid";
  const isSanta = role === "santa";
  const baseScale = isKid ? 0.76 : isSanta ? 1.08 : role === "mom" ? 0.96 : 1.0;

  const headR = isKid ? 0.255 : isYogi ? 0.268 : 0.248;
  const torsoH = isKid ? 0.48 : isSanta ? 0.68 : isYogi ? 0.58 : 0.62;
  const torsoR = isKid ? 0.205 : isSanta ? 0.29 : isYogi ? 0.215 : 0.225;
  const thighLen = isKid ? 0.22 : isYogi ? 0.35 : 0.34;
  const shinLen = isKid ? 0.21 : isYogi ? 0.35 : 0.34;
  const upperArmLen = isKid ? 0.20 : 0.27;
  const foreArmLen = isKid ? 0.19 : 0.26;
  const hipY = thighLen + shinLen + 0.04;
  const torsoY = hipY + torsoH * 0.46;
  const headY = torsoY + torsoH * 0.46 + headR * 0.78;

  const root = new THREE.Group();
  root.scale.setScalar(baseScale);
  const body = new THREE.Group();
  root.add(body);

  // Materials
  const headMat = isYogi ? makeYogiHeadMaterial() : wrap(new THREE.MeshLambertMaterial({ color: HEAD_COL }));
  const torsoTex = makeTorsoTexture(role);
  const torsoMat = isYogi
    ? (() => {
        const m = makeYogiHeadMaterial();
        m.map = torsoTex;
        m.color.set("#ffffff");
        return m;
      })()
    : wrap(new THREE.MeshLambertMaterial({ map: torsoTex, color: "#ffffff" }));

  const limbCol =
    role === "burglar"
      ? "#212536"
      : role === "santa"
        ? "#b62430"
        : role === "kid"
          ? "#34649c"
          : role === "mom"
            ? "#703c7a"
            : role === "yogi"
              ? "#241726"
              : "#2e5946";
  const pantsCol =
    role === "burglar"
      ? "#1d202d"
      : role === "santa"
        ? "#b2222c"
        : role === "kid"
          ? "#2c4c7c"
          : role === "mom"
            ? "#5a3266"
            : role === "yogi"
              ? "#241726"
              : "#363c48";
  const handCol = role === "santa" ? "#261d24" : INK;
  const armMat = isYogi
    ? new THREE.MeshLambertMaterial({ color: limbCol })
    : wrap(new THREE.MeshLambertMaterial({ color: limbCol }));
  const legMat = isYogi
    ? new THREE.MeshLambertMaterial({ color: pantsCol })
    : wrap(new THREE.MeshLambertMaterial({ color: pantsCol }));
  const handMat = isYogi
    ? new THREE.MeshLambertMaterial({ color: handCol })
    : wrap(new THREE.MeshLambertMaterial({ color: handCol }));

  // Torso (rotated so texture seam stays at back -Z)
  const torsoGeo = makeBeanTorsoGeometry(torsoR, torsoH);
  const torso = new THREE.Mesh(torsoGeo, torsoMat);
  torso.position.y = torsoY;
  torso.rotation.y = Math.PI * 0.5;
  torso.castShadow = true;
  torso.receiveShadow = true;
  if (isYogi) {
    torso.userData.noInk = true;
    torso.layers.set(noInkLayer);
    const torsoOut = new THREE.Mesh(torsoGeo, makePlumOutlineMaterial(0.030));
    torsoOut.userData.noInk = true;
    torsoOut.layers.set(noInkLayer);
    torso.add(torsoOut);
  }
  body.add(torso);

  // Real 3D brass belt buckle & subtle flush fur collar on Santa (+Z front!)
  if (role === "santa") {
    const brassMat = wrap(
      new THREE.MeshPhongMaterial({ color: "#f0c248", specular: "#fff8d6", shininess: 85 })
    );
    const blackMat = wrap(new THREE.MeshLambertMaterial({ color: "#221b26" }));
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.095, 0.044), brassMat);
    buckle.position.set(0, torsoY - torsoH * 0.11, torsoR * 0.99);
    const buckleIn = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.052, 0.052), blackMat);
    buckleIn.position.copy(buckle.position);
    body.add(buckle, buckleIn);
  }

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, headY, 0);
  body.add(headGroup);

  const headGeo = isYogi
    ? makeSuperellipseBeanGeometry(headR, seed, 1)
    : makeBeanHeadGeometry(headR);
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  if (isYogi) {
    headMesh.userData.noInk = true;
    headMesh.layers.set(noInkLayer);
    // Single bold variable-width black-plum backface outline (~6.4% W, 3:1 bottom/shadow weighted!)
    const headOutline = new THREE.Mesh(headGeo, makePlumOutlineMaterial(headR * 2.0 * 0.064));
    headOutline.userData.noInk = true;
    headOutline.layers.set(noInkLayer);
    headGroup.add(headOutline);
  }
  headGroup.add(headMesh);

  // Front curved Canvas2D face decal shell (slightly proud of front hemisphere, zero clipping)
  const faceCanvas = makeFaceCanvas();
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 4;
  drawFaceCanvas(faceCanvas, "neutral", 0, 0, 0, {
    dominoMask: role === "burglar",
    glasses: role === "dad",
    shiftX: isYogi ? 7.0 : 0,
  });
  faceTex.needsUpdate = true;

  let faceGeo: THREE.SphereGeometry;
  if (isYogi) {
    // Share EXACT superellipse deformation shifted cleanly outward by +0.008 so zero clipping!
    faceGeo = makeSuperellipseBeanGeometry(headR + 0.009, seed, 1);
    // Subset front-facing UV window cleanly by building a patch directly with matching vertex formula
    const patch = new THREE.SphereGeometry(
      1.0,
      28,
      22,
      Math.PI * 0.5 - Math.PI * 0.34,
      Math.PI * 0.68,
      Math.PI * 0.16,
      Math.PI * 0.68
    );
    const fullRef = makeSuperellipseBeanGeometry(headR + 0.0095, seed, 1);
    // Copy superellipse math onto patch vertices
    const bRatio = 0.94 + hashSigned(seed + 1) * 0.03;
    const egg = -0.12 + hashSigned(seed + 2) * 0.02;
    const nTop = 1.75 + hashSigned(seed + 3) * 0.12;
    const nBot = 2.30 + hashSigned(seed + 4) * 0.12;
    const asym = 0.08 + Math.abs(hashSigned(seed + 5)) * 0.02;
    const rotZ = hashSigned(seed + 6) * (3.0 * Math.PI / 180);
    const cosR = Math.cos(rotZ);
    const sinR = Math.sin(rotZ);
    const p2 = hashSigned(seed + 7) * Math.PI;
    const p3 = hashSigned(seed + 8) * Math.PI;
    const fpos = patch.attributes.position;
    for (let i = 0; i < fpos.count; i++) {
      const ux = fpos.getX(i);
      const uy = fpos.getY(i);
      const uz = fpos.getZ(i);
      const n = uy >= 0 ? nTop : nBot;
      const p = 2.0 / n;
      const rH = Math.hypot(ux, uz);
      const sx = rH > 1e-5 ? Math.pow(rH, p) / rH : 1.0;
      let x = ux * sx;
      let z = uz * sx;
      let y = Math.sign(uy) * Math.pow(Math.abs(uy), p);
      const taper = 1.0 + (-egg) * y * 0.88;
      x *= taper;
      z *= taper;
      const bulge = 1.0 + asym * (x > 0 ? Math.min(1, x) : 0.25 * x);
      x *= bulge;
      const ang = Math.atan2(y, x);
      const wob = 1.0 + 0.008 * (Math.sin(ang * 2 + p2) * 0.6 + Math.sin(ang * 3 + p3) * 0.4);
      const rOut = headR + 0.011;
      x *= wob * rOut;
      y *= wob * rOut * bRatio;
      z *= wob * rOut * 0.94;
      fpos.setXYZ(i, x * cosR - y * sinR, x * sinR + y * cosR, z);
    }
    patch.computeVertexNormals();
    fullRef.dispose();
    faceGeo.dispose();
    faceGeo = patch;
  } else {
    faceGeo = new THREE.SphereGeometry(headR + 0.008, 28, 20, -Math.PI * 0.34 + Math.PI * 0.5, Math.PI * 0.68, Math.PI * 0.14, Math.PI * 0.72);
    const fpos = faceGeo.attributes.position;
    for (let i = 0; i < fpos.count; i++) {
      const x = fpos.getX(i);
      const y = fpos.getY(i);
      const z = fpos.getZ(i);
      const yn = y / (headR + 0.008);
      const egg = 1.0 - 0.11 * Math.max(-1, Math.min(1, -yn));
      fpos.setXYZ(i, x * egg * 1.05, y * 0.94, z * egg * 0.96);
    }
    faceGeo.computeVertexNormals();
  }

  const faceMat = new THREE.MeshLambertMaterial({
    map: faceTex,
    transparent: true,
    alphaTest: 0.08,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.userData.noInk = true;
  faceMesh.layers.set(noInkLayer);
  headGroup.add(faceMesh);

  // Arms (tucked slightly inward so shoulders blend seamlessly into rounded bean torso)
  const shY = torsoY + torsoH * 0.25;
  const shX = torsoR * 0.76;
  const limbR = isKid ? 0.036 : isYogi ? 0.025 : 0.038; // slender reference stick-bean arms on Yogi
  const leftArm = createLimb(limbR, upperArmLen, limbR * 0.92, foreArmLen, armMat, armMat, armMat);
  leftArm.hipOrShoulder.position.set(-shX, shY, 0);
  body.add(leftArm.hipOrShoulder);

  const rightArm = createLimb(limbR, upperArmLen, limbR * 0.92, foreArmLen, armMat, armMat, armMat);
  rightArm.hipOrShoulder.position.set(shX, shY, 0);
  body.add(rightArm.hipOrShoulder);

  // Ink-dot rounded hands (bone anchors for props!)
  const handR = isKid ? 0.052 : isYogi ? 0.044 : 0.056;
  const lhMesh = new THREE.Mesh(new THREE.SphereGeometry(handR, 14, 12), handMat);
  lhMesh.castShadow = true;
  leftArm.end.add(lhMesh);
  const leftHand = new THREE.Group();
  leftArm.end.add(leftHand);

  const rhMesh = new THREE.Mesh(new THREE.SphereGeometry(handR, 14, 12), handMat);
  rhMesh.castShadow = true;
  rightArm.end.add(rhMesh);
  const rightHand = new THREE.Group();
  rightArm.end.add(rightHand);

  // Legs (embedded cleanly into plump bottom of bean torso — zero gap!)
  const hipX = torsoR * 0.34;
  const legR = isKid ? 0.039 : isYogi ? 0.028 : 0.042;
  const leftLeg = createLimb(legR, thighLen, legR * 0.94, shinLen, legMat, legMat, legMat);
  leftLeg.hipOrShoulder.position.set(-hipX, hipY + 0.08, 0);
  body.add(leftLeg.hipOrShoulder);

  const rightLeg = createLimb(legR, thighLen, legR * 0.94, shinLen, legMat, legMat, legMat);
  rightLeg.hipOrShoulder.position.set(hipX, hipY + 0.08, 0);
  body.add(rightLeg.hipOrShoulder);

  if (isYogi) {
    // Exclude Yogi limbs from world InkPass so zero double borders!
    for (const grp of [leftArm.hipOrShoulder, rightArm.hipOrShoulder, leftLeg.hipOrShoulder, rightLeg.hipOrShoulder]) {
      grp.traverse((o) => {
        o.userData.noInk = true;
        o.layers.set(noInkLayer);
      });
    }
  }

  // Feet / Shoes
  const shoeMat = wrap(
    new THREE.MeshLambertMaterial({
      color: role === "kid" ? "#e0353c" : role === "mom" ? "#c27ca8" : role === "dad" ? "#5a3c2a" : "#201a24",
    })
  );
  const shoeGeo = new THREE.CapsuleGeometry(0.048, 0.11, 6, 12);
  shoeGeo.rotateX(Math.PI * 0.5);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, 0.0, 0.055);
  leftShoe.castShadow = true;
  leftLeg.end.add(leftShoe);

  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, 0.0, 0.055);
  rightShoe.castShadow = true;
  rightLeg.end.add(rightShoe);

  // Role-specific accessories
  let skiMask: THREE.Group | undefined;
  let santaHat: THREE.Group | undefined;
  let beard: THREE.Group | undefined;
  let goggles: THREE.Group | undefined;
  let goggleLensMats: THREE.MeshStandardMaterial[] | undefined;
  let goggleGlintAnchor: THREE.Object3D | undefined;
  let leftSock: THREE.Mesh | undefined;
  let rightSock: THREE.Mesh | undefined;
  let tearLeft: THREE.Group | undefined;
  let tearRight: THREE.Group | undefined;
  let sweatGroup: THREE.Group | undefined;

  if (isYogi) {
    // Feet on NOINK too so zero double outline
    leftShoe.userData.noInk = true;
    leftShoe.layers.set(noInkLayer);
    rightShoe.userData.noInk = true;
    rightShoe.layers.set(noInkLayer);

    // SIGNATURE YOGI BRASS GOGGLES (leather strap + dual brass bezels + bridge + rivets + HDR flare lenses!)
    goggles = new THREE.Group();
    const leatherMat = new THREE.MeshLambertMaterial({ color: "#4d2f22" });
    const brassMat = new THREE.MeshPhongMaterial({
      color: "#d9a23c",
      specular: "#fff0b0",
      shininess: 110,
    });
    const lensLMat = new THREE.MeshStandardMaterial({
      color: "#223446",
      roughness: 0.14,
      metalness: 0.72,
      emissive: new THREE.Color("#ffd447"),
      emissiveIntensity: 0.0,
      toneMapped: false,
    });
    const lensRMat = lensLMat.clone();
    goggleLensMats = [lensLMat, lensRMat];

    // Leather headband hugging head circumference
    const strap = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.99, 0.022, 10, 36), leatherMat);
    strap.rotation.x = Math.PI * 0.5;
    strap.scale.set(1.03, 0.95, 1.0);
    goggles.add(strap);

    // Dual sculpted brass eye bezels + lenses positioned forward on +Z (shifted slight facing +X!)
    for (const [side, lMat] of [[-1, lensLMat], [1, lensRMat]] as const) {
      const pod = new THREE.Group();
      pod.position.set(0.018 + side * 0.095, 0.0, headR * 0.89);
      pod.rotation.y = side * 0.24;

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 12, 24), brassMat);
      rim.castShadow = true;
      pod.add(rim);

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.055, 22, 1, true), brassMat);
      cup.rotation.x = Math.PI * 0.5;
      cup.position.z = -0.02;
      pod.add(cup);

      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.066, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), lMat);
      lens.rotation.x = Math.PI * 0.5;
      lens.position.z = -0.015;
      pod.add(lens);

      goggles.add(pod);
    }

    // Center brass bridge bar
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.065, 10), brassMat);
    bridge.rotation.z = Math.PI * 0.5;
    bridge.position.set(0.018, 0.0, headR * 0.94);
    goggles.add(bridge);

    // Glint anchor right on the left-center lens for blinding cross-star flare!
    goggleGlintAnchor = new THREE.Object3D();
    goggleGlintAnchor.position.set(0.018 + 0.095, 0.01, headR * 0.99);
    goggles.add(goggleGlintAnchor);

    // Default calm forehead resting angle
    goggles.position.set(0, headR * 0.50, 0.01);
    goggles.rotation.x = -0.44;
    goggles.traverse((o) => {
      o.userData.noInk = true;
      o.layers.set(noInkLayer);
    });
    headGroup.add(goggles);
  }

  if (role === "burglar") {
    // Knit bandit beanie (shares EXACT bean head contour — zero clipping!)
    const beanieMat = wrap(new THREE.MeshLambertMaterial({ color: "#1c1f2b" }));
    const beanie = new THREE.Mesh(
      makeBeanHeadGeometry(headR * 1.045, 0, Math.PI * 0.36),
      beanieMat
    );
    beanie.position.y = 0.012;
    beanie.castShadow = true;
    headGroup.add(beanie);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.96, 0.042, 10, 26), beanieMat);
    cuff.rotation.x = Math.PI * 0.5;
    cuff.scale.set(1.04, 0.96, 1);
    cuff.position.y = headR * 0.38;
    cuff.castShadow = true;
    headGroup.add(cuff);
  }

  if (role === "santa") {
    // Plush Santa hat
    santaHat = new THREE.Group();
    const hatRed = wrap(new THREE.MeshLambertMaterial({ color: "#d42b38" }));
    const fur = wrap(new THREE.MeshLambertMaterial({ color: "#f6f2ea" }));
    const brim = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.96, 0.052, 10, 28), fur);
    brim.rotation.x = Math.PI * 0.5;
    brim.scale.set(1.05, 0.96, 1);
    brim.position.y = headR * 0.42;
    brim.castShadow = true;
    santaHat.add(brim);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(headR * 0.88, 0.38, 18), hatRed);
    cone.position.set(0.06, headR * 0.98, -0.05);
    cone.rotation.z = -0.35;
    cone.rotation.x = -0.18;
    cone.castShadow = true;
    santaHat.add(cone);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), fur);
    pom.position.set(0.20, headR * 1.48, -0.12);
    pom.castShadow = true;
    santaHat.add(pom);
    headGroup.add(santaHat);

    // Sculpted fluffy beard positioned neatly below mouth so expressions stay readable!
    beard = new THREE.Group();
    const puffPos: [number, number, number, number][] = [
      [0, -headR * 0.72, headR * 0.62, 0.11],
      [-0.10, -headR * 0.62, headR * 0.56, 0.092],
      [0.10, -headR * 0.62, headR * 0.56, 0.092],
      [-0.16, -headR * 0.40, headR * 0.45, 0.075],
      [0.16, -headR * 0.40, headR * 0.45, 0.075],
      [0, -headR * 0.92, headR * 0.48, 0.088],
    ];
    for (const [bx, by, bz, br] of puffPos) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(br, 12, 10), fur);
      p.position.set(bx, by, bz);
      p.castShadow = true;
      beard.add(p);
    }
    headGroup.add(beard);

    // Removable black knit ski-mask shell (uses EXACT bean head geometry — ZERO white cheek clipping!)
    skiMask = new THREE.Group();
    skiMask.visible = false;
    const maskMat = wrap(new THREE.MeshLambertMaterial({ color: "#1d1e28" }));
    const maskShell = new THREE.Mesh(
      makeBeanHeadGeometry(headR * 1.028, 0, Math.PI),
      maskMat
    );
    skiMask.add(maskShell);
    headGroup.add(skiMask);
  }

  if (role === "kid") {
    // Cozy messy hair cap (shares EXACT bean head contour — silky smooth hairline!)
    const hairMat = wrap(new THREE.MeshLambertMaterial({ color: "#5e3824" }));
    const cap = new THREE.Mesh(
      makeBeanHeadGeometry(headR * 1.045, 0, Math.PI * 0.36),
      hairMat
    );
    cap.position.y = 0.012;
    cap.castShadow = true;
    headGroup.add(cap);
    for (const [tx, ty, tz, rx] of [
      [-0.08, headR * 0.84, 0.10, -0.4],
      [0.04, headR * 0.88, 0.11, -0.3],
      [0.14, headR * 0.80, 0.05, 0.2],
    ]) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), hairMat);
      tuft.scale.set(1.25, 0.78, 0.92);
      tuft.position.set(tx, ty, tz);
      tuft.rotation.x = rx;
      headGroup.add(tuft);
    }

    // White socks underneath removable red sneakers!
    const sockMat = wrap(new THREE.MeshLambertMaterial({ color: "#f6f8fc" }));
    const sockGeo = new THREE.CapsuleGeometry(0.040, 0.075, 6, 10);
    sockGeo.rotateX(Math.PI * 0.5);
    leftSock = new THREE.Mesh(sockGeo, sockMat);
    leftSock.position.set(0, 0, 0.038);
    leftSock.visible = false;
    leftLeg.end.add(leftSock);

    rightSock = new THREE.Mesh(sockGeo, sockMat);
    rightSock.position.set(0, 0, 0.038);
    rightSock.visible = false;
    rightLeg.end.add(rightSock);
  }

  if (role === "mom" || role === "dad") {
    const hairCol = role === "mom" ? "#4e2d24" : "#3a2a24";
    const hMat = wrap(new THREE.MeshLambertMaterial({ color: hairCol }));
    const dome = new THREE.Mesh(
      makeBeanHeadGeometry(headR * 1.045, 0, Math.PI * 0.36),
      hMat
    );
    dome.position.y = 0.012;
    dome.castShadow = true;
    headGroup.add(dome);
    if (role === "mom") {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), hMat);
      bun.position.set(0, headR * 0.86, -headR * 0.52);
      bun.castShadow = true;
      headGroup.add(bun);
    }

    // Animated comic happy tear drops!
    const tearMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.92, 1.45) });
    tearLeft = new THREE.Group();
    tearRight = new THREE.Group();
    tearLeft.visible = false;
    tearRight.visible = false;
    for (let i = 0; i < 4; i++) {
      const dL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), tearMat);
      const dR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), tearMat);
      dL.userData.noInk = true;
      dR.userData.noInk = true;
      dL.layers.set(noInkLayer);
      dR.layers.set(noInkLayer);
      tearLeft.add(dL);
      tearRight.add(dR);
    }
    headGroup.add(tearLeft, tearRight);
  }

  // Ballistic panic sweat droplets
  sweatGroup = new THREE.Group();
  sweatGroup.visible = false;
  const swMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.88, 1.35) });
  for (let i = 0; i < 3; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), swMat);
    drop.userData.noInk = true;
    drop.layers.set(noInkLayer);
    sweatGroup.add(drop);
  }
  headGroup.add(sweatGroup);

  // Soft multiply contact blob shadow under feet
  if (!cachedBlobTex) cachedBlobTex = makeBlobTexture();
  const blobMat = new THREE.MeshBasicMaterial({
    map: cachedBlobTex,
    transparent: false,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.SrcColorFactor,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.DoubleSide,
  });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), blobMat);
  blob.rotation.x = -Math.PI * 0.5;
  blob.position.y = 0.012;
  blob.renderOrder = 0.5;
  blob.userData.noInk = true;
  blob.layers.set(noInkLayer);
  root.add(blob);

  return {
    role,
    root,
    body,
    torso,
    headGroup,
    headMesh,
    faceMesh,
    faceCanvas,
    faceTex,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftHand,
    rightHand,
    blob,
    skiMask,
    santaHat,
    beard,
    goggles,
    goggleLensMats,
    goggleGlintAnchor,
    leftShoe,
    rightShoe,
    leftSock,
    rightSock,
    tearLeft,
    tearRight,
    sweatGroup,
    headSeed: seed,
    headBaseY: headY,
    lastFaceKey: "neutral_0_0_0_0",
    torsoY,
    hipY,
    headY,
    thighLen,
    shinLen,
    upperArmLen,
    foreArmLen,
    baseScale,
  };
}

/** Deterministic 4-frame blink (half / shut / shut / half) every 0.5-2.3 s + across expression swaps. */
export function blinkAt(frame: number, seed: number, swapFrames: number[] = []): number {
  const LID = [0.5, 1.0, 1.0, 0.5];
  for (const sf of swapFrames) {
    const k = frame - (sf - 1);
    if (k >= 0 && k < 4) return LID[k];
  }
  const hh = (n: number) => {
    const x = Math.sin((n + seed * 37.3) * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  let t = 14 + Math.floor(hh(0) * 28);
  for (let i = 1; i < 60 && t <= frame; i++) {
    const k = frame - t;
    if (k >= 0 && k < 4) return LID[k];
    t += 18 + Math.floor(hh(i) * 50); // 0.6s to 2.27s @ 30fps
  }
  return 0;
}

export interface ActorPose {
  pos: [number, number, number];
  rotY: number;
  expr: FaceExpr;
  blink?: number;
  lookX?: number;
  lookY?: number;
  walkPhase?: number; // 0..1 when walking
  walkAmp?: number; // 0 standing .. 1 full walk
  bodyLeanX?: number; // forward/back lean rad
  bodyLeanZ?: number; // tilt rad
  squashY?: number; // 1 = normal
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  // Limb overrides (radians: [pitchX, rollZ, elbowOrKneeBendX])
  lArm?: [number, number, number];
  rArm?: [number, number, number];
  lLeg?: [number, number, number];
  rLeg?: [number, number, number];
  skiMaskOn?: boolean;
  shoesOff?: boolean;
  gogglesDown?: number; // 0 = forehead calm, 1 = pulled down over eyes!
  gogglesFlare?: number; // 0 = tinted dark glass, 1 = blinding HDR gold (emissiveIntensity 4.0)
  gogglesColor?: "gold" | "cyan";
  cryPhase?: number; // >= 0 triggers cascading tears
  sweatPhase?: number; // >= 0 triggers ballistic sweat droplets
  visible?: boolean;
}

export function poseActor(rig: ActorRig, p: ActorPose): void {
  rig.root.visible = p.visible ?? true;
  if (!rig.root.visible) return;

  rig.root.position.set(...p.pos);
  rig.root.rotation.set(0, p.rotY, 0);

  const wAmp = p.walkAmp ?? 0;
  const wp = (p.walkPhase ?? 0) * Math.PI * 2;
  // Measured Ricks Clips bob (3-7% of height) and forward lean (2-7 deg)
  const bob = wAmp * (0.048 * Math.abs(Math.sin(wp)) - 0.015);
  const walkLean = wAmp * (0.055 + 0.045 * Math.cos(wp * 2));
  const sq = p.squashY ?? 1.0;
  const xz = 1.0 / Math.sqrt(Math.max(0.65, sq));

  rig.body.position.set(0, bob, 0);
  rig.body.scale.set(xz, sq, xz);
  rig.body.rotation.set((p.bodyLeanX ?? 0) + walkLean, 0, p.bodyLeanZ ?? 0);

  rig.headGroup.rotation.set(p.headPitch ?? 0, p.headYaw ?? 0, p.headRoll ?? 0);

  // Legs
  const legStride = 0.56 * wAmp;
  const lLegP = p.lLeg ? p.lLeg[0] : -Math.sin(wp) * legStride;
  const lLegR = p.lLeg ? p.lLeg[1] : 0.03;
  const lKnee = p.lLeg ? p.lLeg[2] : Math.max(0, Math.sin(wp)) * 0.65 * wAmp;
  rig.leftLeg.hipOrShoulder.rotation.set(lLegP, 0, lLegR);
  rig.leftLeg.elbowOrKnee.rotation.set(lKnee, 0, 0);

  const rLegP = p.rLeg ? p.rLeg[0] : Math.sin(wp) * legStride;
  const rLegR = p.rLeg ? p.rLeg[1] : -0.03;
  const rKnee = p.rLeg ? p.rLeg[2] : Math.max(0, -Math.sin(wp)) * 0.65 * wAmp;
  rig.rightLeg.hipOrShoulder.rotation.set(rLegP, 0, rLegR);
  rig.rightLeg.elbowOrKnee.rotation.set(rKnee, 0, 0);

  // Arms
  const armSwing = 0.45 * wAmp;
  rig.leftArm.hipOrShoulder.rotation.set(
    p.lArm ? p.lArm[0] : Math.sin(wp) * armSwing,
    0,
    p.lArm ? p.lArm[1] : -0.16
  );
  rig.leftArm.elbowOrKnee.rotation.set(p.lArm ? p.lArm[2] : -0.25 - wAmp * 0.2, 0, 0);

  rig.rightArm.hipOrShoulder.rotation.set(
    p.rArm ? p.rArm[0] : -Math.sin(wp) * armSwing,
    0,
    p.rArm ? p.rArm[1] : 0.16
  );
  rig.rightArm.elbowOrKnee.rotation.set(p.rArm ? p.rArm[2] : -0.25 - wAmp * 0.2, 0, 0);

  // Toggles
  const skiOn = !!(p.skiMaskOn && rig.skiMask);
  if (rig.skiMask) rig.skiMask.visible = skiOn;
  if (rig.santaHat) rig.santaHat.visible = !skiOn;
  if (rig.leftShoe && rig.leftSock) {
    rig.leftShoe.visible = !p.shoesOff;
    rig.leftSock.visible = !!p.shoesOff;
  }
  if (rig.rightShoe && rig.rightSock) {
    rig.rightShoe.visible = !p.shoesOff;
    rig.rightSock.visible = !!p.shoesOff;
  }

  // Yogi signature brass goggles drop + blinding HDR flare!
  if (rig.goggles && rig.goggleLensMats) {
    const down = Math.max(0, Math.min(1, p.gogglesDown ?? 0));
    const headR = 0.268;
    // Slide cleanly from forehead down onto eyes
    rig.goggles.position.set(0, headR * 0.50 * (1 - down) + (-0.015) * down, 0.01 + 0.018 * down);
    rig.goggles.rotation.x = -0.44 * (1 - down);

    const flare = Math.max(0, Math.min(1, p.gogglesFlare ?? 0));
    const isCyan = p.gogglesColor === "cyan";
    for (const mat of rig.goggleLensMats) {
      mat.emissive.set(isCyan ? "#3ce8ff" : "#ffd238");
      mat.emissiveIntensity = flare * 4.2; // triggers crisp bloom only on lenses!
      mat.color.set(flare > 0.25 ? (isCyan ? "#aef8ff" : "#fff2a8") : "#223446");
    }
  }

  // Animated happy tears
  if (rig.tearLeft && rig.tearRight) {
    const active = p.cryPhase !== undefined && p.cryPhase >= 0;
    rig.tearLeft.visible = active;
    rig.tearRight.visible = active;
    if (active) {
      const ph = p.cryPhase!;
      for (const [grp, sx] of [[rig.tearLeft, -1], [rig.tearRight, 1]] as const) {
        grp.children.forEach((child, idx) => {
          const u = (ph * 1.8 + idx * 0.25) % 1;
          child.position.set(sx * (0.095 + u * 0.14), 0.0 - u * u * 0.28 + u * 0.06, 0.22 + u * 0.08);
          child.scale.setScalar(0.65 + (1 - u) * 0.65);
        });
      }
    }
  }

  // Ballistic panic sweat drops
  if (rig.sweatGroup) {
    const active = p.sweatPhase !== undefined && p.sweatPhase >= 0;
    rig.sweatGroup.visible = active;
    if (active) {
      const ph = p.sweatPhase!;
      rig.sweatGroup.children.forEach((child, idx) => {
        const u = (ph * 1.6 + idx * 0.33) % 1;
        const side = idx % 2 === 0 ? 1 : -1;
        child.position.set(side * (0.20 + u * 0.16), 0.16 + Math.sin(u * Math.PI) * 0.12 - u * 0.14, 0.16);
        child.scale.setScalar(0.55 + (1 - u) * 0.8);
      });
    }
  }

  // Update Canvas2D face texture only when state changes (fast!)
  const blinkQ = Math.round((p.blink ?? 0) * 2) / 2;
  const lxQ = Math.round((p.lookX ?? 0) * 4) / 4;
  const lyQ = Math.round((p.lookY ?? 0) * 4) / 4;
  const key = `${p.expr}_${blinkQ}_${lxQ}_${lyQ}_${skiOn ? 1 : 0}`;
  if (key !== rig.lastFaceKey) {
    rig.lastFaceKey = key;
    drawFaceCanvas(rig.faceCanvas, p.expr, blinkQ, lxQ, lyQ, {
      dominoMask: rig.role === "burglar",
      glasses: rig.role === "dad",
      skiMask: skiOn,
      shiftX: rig.role === "yogi" ? 7.0 : 0,
    });
    rig.faceTex.needsUpdate = true;
  }
}

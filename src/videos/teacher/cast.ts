import * as THREE from "three";
import { NOINK } from "./ink";
import { CARD_K, cardShade } from "./shade";
import {
  BlinkState,
  DESIGN_H,
  DESIGN_W,
  drawCharacter,
  Expr,
  INK,
  Outfit,
  Pose,
  SOLE_Y,
  WHITE_HEAD,
} from "./toon";

export type { Expr, Pose, Outfit, BlinkState };

export const HERO_OUTFIT: Outfit = {
  id: "hero",
  seed: 14,
  build: "kid",
  role: "hero",
  headCol: WHITE_HEAD,
  shirt: "#faf4e8",
  vest: "#eeb132",
  pants: "#4c6496",
  accent: "#d94545",
  hairColor: "#b87242",
  hairStyle: "tousled",
};

export const TEACHER_OUTFIT: Outfit = {
  id: "teacher",
  seed: 29,
  build: "adult",
  role: "teacher",
  headCol: WHITE_HEAD,
  shirt: "#fbf5ea",
  vest: "#2b8693",
  pants: "#4a608e",
  accent: "#f2c242",
  hairColor: "#d06848",
  hairStyle: "bun",
  glasses: true,
  skirt: true,
};

export const BULLY_OUTFIT: Outfit = {
  id: "bully",
  seed: 43,
  build: "stout",
  role: "bully",
  headCol: WHITE_HEAD,
  shirt: "#f6eee0",
  vest: "#c43844",
  pants: "#485678",
  accent: "#f4c542",
  hairColor: "#6e5a7c",
  hairStyle: "flattop",
  varsity: true,
};

export function makeStudentOutfit(idx: number): Outfit {
  const vests = ["#3b84d6", "#4eb26a", "#d9566e", "#7f5bc4", "#e0843c", "#3aa89e"];
  const hairs = ["#a8683a", "#c8863c", "#6c5884", "#c26c42", "#5878a4", "#986448"];
  const styles: Outfit["hairStyle"][] = ["parted", "pigtails", "beanie", "parted", "pigtails", "tousled"];
  return {
    id: `student_${idx}`,
    seed: 90 + idx * 23,
    build: "kid",
    role: "student",
    headCol: WHITE_HEAD,
    shirt: "#faf4e8",
    vest: vests[idx % vests.length],
    pants: "#4a5f8c",
    accent: "#f4c542",
    hairColor: hairs[idx % hairs.length],
    hairStyle: styles[idx % styles.length],
    glasses: idx === 3,
  };
}

export function blinkAt(frame: number, seed: number, transitionFrames: readonly number[] = [], disableBlink = false): BlinkState {
  if (disableBlink) return 0;
  for (let i = 0; i < transitionFrames.length; i++) {
    const d = frame - transitionFrames[i];
    if (d === -1 || d === 2) return 1;
    if (d === 0 || d === 1) return 2;
  }
  const period = 36 + ((seed * 19) % 28);
  const m = (frame + seed * 17) % period;
  if (m === 0 || m === 3) return 1;
  if (m === 1 || m === 2) return 2;
  return 0;
}

export function setCardPixelScale(renderHeightPx: number) {
  CARD_K.uPx.value = Math.max(0.35, renderHeightPx / 1920);
}

export class CartoonActor {
  readonly mesh: THREE.Mesh;
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly tex: THREE.CanvasTexture;
  readonly mat: THREE.MeshLambertMaterial;
  readonly depthMat: THREE.MeshDepthMaterial;
  readonly outfit: Outfit;
  readonly canvasScale: number;
  private lastKey = "";

  constructor(outfit: Outfit, heightM = 1.72, canvasScale = 1.2) {
    this.outfit = outfit;
    this.canvasScale = canvasScale;
    this.canvas = document.createElement("canvas");
    this.canvas.width = Math.round(DESIGN_W * canvasScale);
    this.canvas.height = Math.round(DESIGN_H * canvasScale);
    this.ctx = this.canvas.getContext("2d")!;

    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;

    this.mat = cardShade(
      new THREE.MeshLambertMaterial({
        map: this.tex,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
      })
    );
    this.mat.alphaToCoverage = true;

    this.depthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.tex,
      alphaTest: 0.5,
    });

    const widthM = heightM * (DESIGN_W / DESIGN_H);
    const geo = new THREE.PlaneGeometry(widthM, heightM);
    const soleOffset = heightM * (0.5 - (DESIGN_H - SOLE_Y) / DESIGN_H);
    geo.translate(0, soleOffset, 0);

    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.depthMat;
    this.mesh.layers.set(NOINK);
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = true;
    this.mesh.renderOrder = 1;

    this.update("neutral", "stand", 0, 0, 0);
  }

  update(
    expr: Expr,
    pose: Pose,
    facing: -1 | 0 | 1,
    blink: BlinkState,
    phase: number,
    opts?: { look?: number; speakAmp?: number; tiltDeg?: number; headTiltDeg?: number; lightRad?: number }
  ) {
    const qPhase = Math.round(phase * 120) / 120;
    const qLook = Math.round((opts?.look ?? 0) * 20) / 20;
    const qSpeak = Math.round((opts?.speakAmp ?? 0) * 16) / 16;
    const qTilt = Math.round((opts?.tiltDeg ?? 0) * 2) / 2;
    const qHead = Math.round((opts?.headTiltDeg ?? 0) * 2) / 2;
    const key = `${expr}|${pose}|${facing}|${blink}|${qPhase}|${qLook}|${qSpeak}|${qTilt}|${qHead}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    this.ctx.save();
    this.ctx.setTransform(this.canvasScale, 0, 0, this.canvasScale, 0, 0);
    drawCharacter(this.ctx, this.outfit, {
      expr,
      pose,
      facing,
      blink,
      phase: qPhase,
      look: qLook,
      speakAmp: qSpeak,
      tiltDeg: opts?.tiltDeg,
      headTiltDeg: opts?.headTiltDeg,
      lightRad: opts?.lightRad,
    });
    this.ctx.restore();
    this.tex.needsUpdate = true;
  }
}

/** Pure icon comic FX card (ZERO text/letters/numbers!) */
export type ComicIconKind =
  | "brokenHeart"
  | "secretBaby"
  | "twinEqual"
  | "divorceRing"
  | "dizzySwirl"
  | "sweatDrops"
  | "shushFinger"
  | "lightbulb";

export function makeIconFxCard(kind: ComicIconKind): THREE.Mesh {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  g.lineCap = "round";
  g.lineJoin = "round";

  const drawCloud = (fill = "#ffffff") => {
    g.fillStyle = fill;
    g.strokeStyle = INK;
    g.lineWidth = 8;
    const puffs = [
      [128, 124, 62],
      [78, 134, 42],
      [178, 134, 42],
      [100, 92, 42],
      [156, 92, 42],
    ];
    g.beginPath();
    for (const [px, py, pr] of puffs) {
      g.moveTo(px + pr, py);
      g.arc(px, py, pr, 0, Math.PI * 2);
    }
    g.fill();
    g.beginPath();
    g.ellipse(128, 122, 84, 56, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };

  if (kind === "brokenHeart") {
    g.fillStyle = "#ff4d6d";
    g.strokeStyle = INK;
    g.lineWidth = 9;
    // Left half tilted
    g.save();
    g.translate(122, 128);
    g.rotate(-0.18);
    g.beginPath();
    g.moveTo(0, -24);
    g.bezierCurveTo(-18, -58, -74, -44, -68, 6);
    g.bezierCurveTo(-62, 44, -18, 68, -4, 82);
    g.lineTo(-10, 44);
    g.lineTo(4, 16);
    g.lineTo(-8, -4);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    // Right half tilted
    g.save();
    g.translate(136, 128);
    g.rotate(0.18);
    g.beginPath();
    g.moveTo(0, -24);
    g.bezierCurveTo(18, -58, 74, -44, 68, 6);
    g.bezierCurveTo(62, 44, 18, 68, 4, 82);
    g.lineTo(0, 44);
    g.lineTo(14, 16);
    g.lineTo(0, -4);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  } else if (kind === "secretBaby") {
    drawCloud("#fffdf7");
    // Tiny cute swaddled baby head + pacifier icon inside cloud (ZERO text!)
    g.fillStyle = "#9bd6ff";
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.beginPath();
    g.ellipse(128, 146, 26, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#ffe5cc";
    g.beginPath();
    g.arc(128, 108, 24, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Baby curl + eyes + pacifier
    g.fillStyle = INK;
    g.beginPath();
    g.arc(120, 104, 3.2, 0, Math.PI * 2);
    g.arc(136, 104, 3.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ff789a";
    g.beginPath();
    g.arc(128, 116, 6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else if (kind === "twinEqual") {
    drawCloud("#fffdf7");
    // Two stick-head icons linked with a bright heart/link symbol (no letters!)
    for (const [hx, col] of [[92, "#eeb132"], [164, "#b8323e"]] as const) {
      g.fillStyle = col;
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.roundRect(hx - 14, 134, 28, 22, 8);
      g.fill();
      g.stroke();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(hx, 114, 18, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    // Red double-headed arrow connecting them
    g.strokeStyle = "#e64646";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(116, 114);
    g.lineTo(140, 114);
    g.stroke();
  } else if (kind === "divorceRing") {
    // Cracked gold wedding ring with comic lightning split
    g.strokeStyle = "#241726";
    g.lineWidth = 14;
    g.beginPath();
    g.arc(116, 134, 48, 0.7, Math.PI * 1.42);
    g.stroke();
    g.beginPath();
    g.arc(140, 134, 48, -Math.PI * 0.42, 0.65);
    g.stroke();
    g.strokeStyle = "#ffd646";
    g.lineWidth = 8;
    g.beginPath();
    g.arc(116, 134, 48, 0.7, Math.PI * 1.42);
    g.stroke();
    g.beginPath();
    g.arc(140, 134, 48, -Math.PI * 0.42, 0.65);
    g.stroke();
    // Diamond sparkle top
    g.fillStyle = "#92eeff";
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(128, 48);
    g.lineTo(146, 68);
    g.lineTo(128, 88);
    g.lineTo(110, 68);
    g.closePath();
    g.fill();
    g.stroke();
    // Crack lightning bolt down center
    g.strokeStyle = "#ff4a5a";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(128, 96);
    g.lineTo(118, 126);
    g.lineTo(138, 146);
    g.lineTo(124, 186);
    g.stroke();
  } else if (kind === "dizzySwirl") {
    g.strokeStyle = "#ffd846";
    g.lineWidth = 10;
    g.beginPath();
    for (let i = 0; i < 60; i++) {
      const a = i * 0.25;
      const r = i * 1.5;
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  } else if (kind === "sweatDrops") {
    g.fillStyle = "#7fe0ff";
    g.strokeStyle = INK;
    g.lineWidth = 6;
    for (const [x, y, sc] of [[96, 112, 1.0], [156, 90, 0.8], [142, 152, 0.75]]) {
      g.beginPath();
      g.moveTo(x, y - 28 * sc);
      g.quadraticCurveTo(x + 22 * sc, y + 10 * sc, x, y + 22 * sc);
      g.quadraticCurveTo(x - 22 * sc, y + 10 * sc, x, y - 28 * sc);
      g.fill();
      g.stroke();
    }
  } else if (kind === "shushFinger") {
    drawCloud("#fffdf7");
    // Padlock icon (pure graphic, secret!)
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(128, 108, 22, Math.PI, 0);
    g.stroke();
    g.fillStyle = "#f4c542";
    g.fillRect(98, 110, 60, 46);
    g.strokeRect(98, 110, 60, 46);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(128, 130, 6, 0, Math.PI * 2);
    g.fill();
  } else {
    // Lightbulb idea graphic
    g.fillStyle = "#ffe554";
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.beginPath();
    g.arc(128, 112, 42, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#b8c4d4";
    g.fillRect(110, 152, 36, 22);
    g.strokeRect(110, 152, 36, 22);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), mat);
  mesh.layers.set(NOINK);
  mesh.renderOrder = 3;
  return mesh;
}

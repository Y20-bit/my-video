import * as THREE from "three";
import { NOINK } from "./ink";
import { CARD_K, cardShade } from "./shade";
import {
  BlinkState,
  DESIGN_H,
  DESIGN_W,
  drawCharacter,
  Expr,
  HairState,
  INK,
  Outfit,
  Pose,
  SOLE_Y,
  WHITE_HEAD,
} from "./toon";

export type { Expr, Pose, Outfit, BlinkState, HairState };

export const HERO_OUTFIT: Outfit = {
  id: "hero",
  seed: 17,
  build: "adult",
  role: "hero",
  headCol: WHITE_HEAD,
  shirt: "#faf4e8",
  vest: "#eeb132",
  pants: "#445f94",
  accent: "#d94545",
  hairColor: "#8c542e",
  defaultHair: "ruined",
};

export const BARBER_OUTFIT: Outfit = {
  id: "barber",
  seed: 31,
  build: "stout",
  role: "barber",
  headCol: WHITE_HEAD,
  shirt: "#fbf5ea",
  vest: "#4ca6c2",
  pants: "#5c7094",
  accent: "#e24a4a",
  hairColor: "#9c5c32",
  defaultHair: "pompadour",
  hasMustache: true,
};

export const VICTIM_OUTFIT: Outfit = {
  id: "victim",
  seed: 53,
  build: "adult",
  role: "victim",
  headCol: WHITE_HEAD,
  shirt: "#faf4e8",
  vest: "#d85648",
  pants: "#485b7c",
  accent: "#f4c442",
  hairColor: "#b86832",
  defaultHair: "neat",
};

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

  constructor(outfit: Outfit, heightM = 1.98, canvasScale = 1.25) {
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
    opts?: {
      look?: number;
      speakAmp?: number;
      tiltDeg?: number;
      headTiltDeg?: number;
      lightRad?: number;
      hairState?: HairState;
      hasCape?: boolean;
      hasApron?: boolean;
      shavePct?: number;
    }
  ) {
    const qPhase = Math.round(phase * 120) / 120;
    const qLook = Math.round((opts?.look ?? 0) * 20) / 20;
    const qSpeak = Math.round((opts?.speakAmp ?? 0) * 16) / 16;
    const qTilt = Math.round((opts?.tiltDeg ?? 0) * 2) / 2;
    const qHead = Math.round((opts?.headTiltDeg ?? 0) * 2) / 2;
    const hState = opts?.hairState ?? this.outfit.defaultHair;
    const cape = opts?.hasCape ? 1 : 0;
    const apron = opts?.hasApron ? 1 : 0;
    const qShave = Math.round((opts?.shavePct ?? 0) * 20) / 20;

    const key = `${expr}|${pose}|${facing}|${blink}|${qPhase}|${qLook}|${qSpeak}|${qTilt}|${qHead}|${hState}|${cape}|${apron}|${qShave}`;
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
      hairState: hState,
      hasCape: opts?.hasCape,
      hasApron: opts?.hasApron,
      shavePct: qShave,
    });
    this.ctx.restore();
    this.tex.needsUpdate = true;
  }
}

/** Pure icon comic FX card (ZERO text/letters/numbers!) */
export type ComicIconKind = "brokenScissors" | "twinEqual" | "dizzySwirl" | "electricSpark";

export function makeIconFxCard(kind: ComicIconKind): THREE.Mesh {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  g.lineCap = "round";
  g.lineJoin = "round";

  const drawCloud = (fill = "#fffdf7") => {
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

  if (kind === "brokenScissors") {
    // Red warning circle + snapped scissors icon (ZERO text!)
    g.fillStyle = "#ff4d5a";
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(128, 128, 86, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(86, 86);
    g.lineTo(170, 170);
    g.moveTo(170, 86);
    g.lineTo(86, 170);
    g.stroke();
  } else if (kind === "twinEqual") {
    drawCloud("#fffdf7");
    // Two identical botched-hair heads linked by double-headed lightning arrow!
    for (const [hx, col] of [[92, "#eeb132"], [164, "#2b6f86"]] as const) {
      g.fillStyle = col;
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.roundRect(hx - 14, 136, 28, 22, 8);
      g.fill();
      g.stroke();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(hx, 114, 18, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      // Tiny matching lopsided hair tuft on right of each head!
      g.fillStyle = "#7a4626";
      g.beginPath();
      g.moveTo(hx + 4, 96);
      g.lineTo(hx + 18, 92);
      g.lineTo(hx + 16, 106);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = "#e64646";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(116, 114);
    g.lineTo(140, 114);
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
  } else {
    // Electric lightning bolt burst
    g.fillStyle = "#ffe448";
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(144, 42);
    g.lineTo(84, 134);
    g.lineTo(126, 134);
    g.lineTo(108, 214);
    g.lineTo(176, 118);
    g.lineTo(132, 118);
    g.closePath();
    g.fill();
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), mat);
  mesh.layers.set(NOINK);
  mesh.renderOrder = 3;
  return mesh;
}

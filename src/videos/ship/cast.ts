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

export const KARL_OUTFIT: Outfit = {
  id: "karl",
  seed: 17,
  build: "adult",
  role: "karl",
  headCol: WHITE_HEAD,
  shirt: "#faf2e4",
  vest: "#2c7c94",
  pants: "#28314d",
  accent: "#f4ca46",
  hairColor: "#b88248",
  hat: "none",
  glasses: true,
};

export const BOSS_OUTFIT: Outfit = {
  id: "boss",
  seed: 31,
  build: "stout",
  role: "boss",
  headCol: WHITE_HEAD,
  shirt: "#faf6ee",
  vest: "#243b66",
  pants: "#1f263c",
  accent: "#f4c542",
  hairColor: "#5c4a3f",
  hat: "harborCap",
  mustache: true,
};

export const CLERK_OUTFIT: Outfit = {
  id: "clerk",
  seed: 47,
  build: "adult",
  role: "clerk",
  headCol: WHITE_HEAD,
  shirt: "#f4efe4",
  vest: "#565a6e",
  pants: "#2a2c3d",
  accent: "#d94545",
  hairColor: "#483c40",
  hat: "visor",
  glasses: true,
};

export function makePortOutfit(idx: number): Outfit {
  const isOfficial = idx % 3 === 0;
  const shirts = ["#f4efe4", "#3b84d6", "#e0843c", "#4eb26a", "#d9506a", "#7f5bc4"];
  const hats: Outfit["hat"][] = ["ghutra", "cap", "ghutra", "boater", "cap", "none"];
  const hairs = ["#362820", "#221a28", "#684028", "#8d5830"];
  return {
    id: `port_${idx}`,
    seed: 120 + idx * 17,
    build: idx % 7 === 0 ? "stout" : "adult",
    role: isOfficial ? "official" : "crowd",
    headCol: WHITE_HEAD,
    shirt: shirts[idx % shirts.length],
    vest: isOfficial ? "#34496e" : shirts[idx % shirts.length],
    pants: "#262c48",
    accent: "#f4c542",
    hairColor: hairs[idx % hairs.length],
    hat: hats[idx % hats.length],
    mustache: idx % 4 === 1,
  };
}

export function blinkAt(frame: number, seed: number, transitionFrames: readonly number[] = []): BlinkState {
  for (let i = 0; i < transitionFrames.length; i++) {
    const d = frame - transitionFrames[i];
    if (d === -1 || d === 2) return 1;
    if (d === 0 || d === 1) return 2;
  }
  const period = 36 + ((seed * 19) % 30);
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

  constructor(outfit: Outfit, heightM = 1.92, canvasScale = 1.2) {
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
    // Real sun shadow casting enabled by default!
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
    headTiltDeg = 0
  ) {
    const qPhase = Math.round(phase * 24);
    const qTilt = Math.round(headTiltDeg * 2);
    const key = `${expr}|${pose}|${facing}|${blink}|${qPhase}|${qTilt}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    this.ctx.save();
    this.ctx.setTransform(this.canvasScale, 0, 0, this.canvasScale, 0, 0);
    drawCharacter(this.ctx, this.outfit, {
      expr,
      pose,
      facing,
      blink,
      phase: qPhase / 24,
      headTiltDeg: qTilt / 2,
    });
    this.ctx.restore();
    this.tex.needsUpdate = true;
  }
}

export function makeSpeechCard(text: string, fillCol = "#ffffff", textCol = INK): THREE.Mesh {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 192;
  const g = cv.getContext("2d")!;
  g.fillStyle = fillCol;
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.beginPath();
  g.roundRect(18, 18, 220, 128, 32);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(96, 144);
  g.lineTo(74, 178);
  g.lineTo(132, 144);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = textCol;
  g.font = "900 72px Arial Black, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 128, 84);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.51), mat);
  m.layers.set(NOINK);
  m.renderOrder = 4;
  return m;
}

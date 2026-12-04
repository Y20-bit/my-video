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
  seed: 11,
  build: "adult",
  role: "hero",
  headCol: WHITE_HEAD,
  shirt: "#2ec2a2",
  vest: "#e0483c",
  pants: "#262c51",
  accent: "#f7ca44",
  hairColor: "#8a5230",
};

export const RIVAL_OUTFIT: Outfit = {
  id: "rival",
  seed: 29,
  build: "stout",
  role: "rival",
  headCol: WHITE_HEAD,
  shirt: "#f7f1e6",
  vest: "#6a3a9c",
  pants: "#2e2439",
  accent: "#f4c542",
  hairColor: "#251c29",
  hat: "tophat",
};

export function makeTownOutfit(idx: number): Outfit {
  const shirts = ["#3c8ee8", "#4ab864", "#f08a34", "#d94f78", "#7d58c8", "#e8c238"];
  const hairs = ["#4a2c1c", "#26202e", "#8c5228", "#b47c38"];
  const hats: Outfit["hat"][] = ["none", "cap", "boater", "bonnet", "tophat", "none"];
  return {
    id: `town_${idx}`,
    seed: 100 + idx * 13,
    build: idx % 5 === 0 ? "kid" : "adult",
    role: "town",
    headCol: WHITE_HEAD,
    shirt: shirts[idx % shirts.length],
    vest: shirts[idx % shirts.length],
    pants: "#262c51",
    accent: "#ffffff",
    hairColor: hairs[idx % hairs.length],
    hat: idx % 5 === 0 ? "cap" : hats[idx % hats.length],
    dress: idx % 4 === 3,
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

  constructor(outfit: Outfit, heightM = 1.92, canvasScale = 1) {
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
    this.mesh.renderOrder = 1;
    this.mesh.castShadow = false;

    this.update("neutral", "stand", 0, 0, 0);
  }

  update(
    expr: Expr,
    pose: Pose,
    facing: -1 | 0 | 1,
    blink: BlinkState,
    phase: number,
    headTiltDeg = 0,
    look = 0,
    lookY = 0
  ) {
    const qPhase = Math.round(phase * 24);
    const qTilt = Math.round(headTiltDeg * 2);
    const qLook = Math.round(look * 10);
    const qLookY = Math.round(lookY * 10);
    const key = `${expr}|${pose}|${facing}|${blink}|${qPhase}|${qTilt}|${qLook}|${qLookY}`;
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
      look: qLook / 10,
      lookY: qLookY / 10,
    });
    this.ctx.restore();
    this.tex.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mat.dispose();
    this.depthMat.dispose();
    this.tex.dispose();
  }
}

export function makeSpeechCard(text: string, fg = "#a8e6ff"): THREE.Mesh {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 128;
  const g = cv.getContext("2d")!;
  g.clearRect(0, 0, 256, 128);
  g.font = "900 72px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = 12;
  g.strokeStyle = INK;
  g.strokeText(text, 128, 66);
  g.fillStyle = fg;
  g.fillText(text, 128, 66);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.44), mat);
  m.layers.set(NOINK);
  m.renderOrder = 2;
  return m;
}

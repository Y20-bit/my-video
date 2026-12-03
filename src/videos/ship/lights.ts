export type LightMode = "day" | "golden" | "underwater" | "pool" | "office";
export type C3 = [number, number, number];
export type V3 = [number, number, number];

export interface LightPreset {
  az: number;
  el: number;
  lit: C3;
  shade: C3;
  lift: C3;
  lambert: number;
  sideK: number;
  term: number;
  charTint: C3;
  charShade: number;
  charGrad: number;
  bodyGrad: number;
  sideTint: C3;
  blob: C3;
  actorShadow: boolean;
  fog: string;
  fogNear: number;
  fogFar: number;
  sunDisc: string;
  sunCol: string;
  sunI: number;
  sky: string;
  ground: string;
  hemiI: number;
  bias: number;
  normalBias: number;
  lampStrength: number;
  lampCol: C3;
  lampRad: number;
}

export const LIGHTS: Record<LightMode, LightPreset> = {
  day: {
    az: 68,
    el: 48,
    lit: [1.56, 1.48, 1.32],
    shade: [0.34, 0.34, 0.44],
    lift: [0.06, 0.07, 0.12],
    lambert: 0.35,
    sideK: 0.85,
    term: 0.2,
    charTint: [1.0, 0.96, 0.94],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.21,
    sideTint: [0.92, 0.90, 0.98],
    blob: [0.58, 0.56, 0.62],
    actorShadow: true,
    fog: "#b8d6f0",
    fogNear: 34,
    fogFar: 320,
    sunDisc: "#000000",
    sunCol: "#fff4e2",
    sunI: 2.65,
    sky: "#dcecff",
    ground: "#b89f7d",
    hemiI: 0.78,
    bias: -0.00035,
    normalBias: 0.018,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  golden: {
    az: 18,
    el: 20,
    lit: [1.38, 0.96, 0.58],
    shade: [0.35, 0.32, 0.52],
    lift: [0.06, 0.06, 0.14],
    lambert: 0.35,
    sideK: 0.82,
    term: 0.12,
    charTint: [1.0, 0.86, 0.70],
    charShade: 0.88,
    charGrad: 0.11,
    bodyGrad: 0.25,
    sideTint: [0.85, 0.80, 0.96],
    blob: [0.68, 0.64, 0.86],
    actorShadow: true,
    fog: "#efb486",
    fogNear: 48,
    fogFar: 340,
    sunDisc: "#ffd29e",
    sunCol: "#ffb46c",
    sunI: 3.75,
    sky: "#e2b8b6",
    ground: "#8c6b74",
    hemiI: 0.76,
    bias: -0.00045,
    normalBias: 0.022,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  underwater: {
    az: 38,
    el: 66,
    lit: [1.18, 1.54, 1.66],
    shade: [0.24, 0.42, 0.62],
    lift: [0.06, 0.16, 0.24],
    lambert: 0.40,
    sideK: 0.84,
    term: 0.22,
    charTint: [0.88, 0.96, 1.02],
    charShade: 0.84,
    charGrad: 0.08,
    bodyGrad: 0.20,
    sideTint: [0.78, 0.90, 1.0],
    blob: [0.36, 0.52, 0.68],
    actorShadow: false,
    fog: "#1a78a8",
    fogNear: 18,
    fogFar: 112,
    sunDisc: "#c2f6ff",
    sunCol: "#9cecff",
    sunI: 2.55,
    sky: "#4cc2e6",
    ground: "#165076",
    hemiI: 0.92,
    bias: -0.00035,
    normalBias: 0.018,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  pool: {
    az: 62,
    el: 54,
    lit: [1.58, 1.52, 1.40],
    shade: [0.32, 0.38, 0.52],
    lift: [0.05, 0.09, 0.15],
    lambert: 0.36,
    sideK: 0.86,
    term: 0.18,
    charTint: [1.0, 0.96, 0.94],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.20,
    sideTint: [0.90, 0.92, 1.0],
    blob: [0.50, 0.56, 0.68],
    actorShadow: true,
    fog: "#a4daf5",
    fogNear: 38,
    fogFar: 260,
    sunDisc: "#000000",
    sunCol: "#fff6e6",
    sunI: 2.75,
    sky: "#dcf0ff",
    ground: "#8bc8d8",
    hemiI: 0.82,
    bias: -0.00032,
    normalBias: 0.016,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  office: {
    az: -38,
    el: 48,
    lit: [1.46, 1.30, 1.08],
    shade: [0.36, 0.34, 0.48],
    lift: [0.10, 0.09, 0.15],
    lambert: 0.36,
    sideK: 0.86,
    term: 0.22,
    charTint: [1.0, 0.96, 0.92],
    charShade: 0.86,
    charGrad: 0.10,
    bodyGrad: 0.22,
    sideTint: [0.84, 0.84, 0.96],
    blob: [0.48, 0.44, 0.56],
    actorShadow: false,
    fog: "#54424e",
    fogNear: 24,
    fogFar: 98,
    sunDisc: "#000000",
    sunCol: "#ffe6bd",
    sunI: 2.25,
    sky: "#8e7c86",
    ground: "#5c483e",
    hemiI: 0.88,
    bias: -0.00018,
    normalBias: 0.012,
    lampStrength: 1.55,
    lampCol: [1.85, 1.36, 0.72],
    lampRad: 4.8,
  },
};

export interface WorldLook {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
}

export const LOOK: Record<LightMode, WorldLook> = {
  day: {
    sky: { c: ["#8ec2ee", "#5ea4e4", "#3680cf", "#2364b4", "#174b94"], e: [0, 3, 8, 16, 40] },
    water: { near: "#0e6499", mid: "#1b89ba", far: "#37add6", crest: "#8de8f0", trough: "#0a4c7a", glint: "#ffffff", shade: [0.48, 0.56, 0.74] },
    cloud: { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" },
    bounce: [0.05, 0.07, 0.09],
    sat: 1.04,
  },
  golden: {
    sky: { c: ["#ec9c62", "#da805c", "#bc6862", "#945b74", "#634c6e"], e: [0, 4, 10, 20, 40] },
    water: { near: "#213f73", mid: "#3b689e", far: "#d8a284", crest: "#f2ba96", trough: "#162a50", glint: "#ffe4b5", shade: [0.42, 0.45, 0.70] },
    cloud: { lit: "#ffd4ab", mid: "#f29d8b", shade: "#a78bc0" },
    bounce: [0.14, 0.08, 0.04],
    sat: 1.06,
  },
  underwater: {
    sky: { c: ["#185d8a", "#1f78ab", "#2ca0c9", "#4ac4dc", "#92ecf6"], e: [0, 4, 12, 22, 42] },
    water: { near: "#106592", mid: "#1c87b5", far: "#3bb5d6", crest: "#b4f4fa", trough: "#0a456a", glint: "#d8fbff", shade: [0.38, 0.56, 0.74] },
    cloud: { lit: "#bff4ff", mid: "#79cce6", shade: "#3b8bb4" },
    bounce: [0.08, 0.16, 0.22],
    sat: 1.06,
  },
  pool: {
    sky: { c: ["#9cd0f5", "#6ab4eb", "#3b8bd9", "#246bbd", "#184f9c"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22b8e8", mid: "#3ad2f5", far: "#78e8fc", crest: "#d4fcff", trough: "#148ec4", glint: "#ffffff", shade: [0.50, 0.72, 0.85] },
    cloud: { lit: "#ffffff", mid: "#e4eef9", shade: "#c6d7ee" },
    bounce: [0.08, 0.14, 0.16],
    sat: 1.06,
  },
  office: {
    sky: { c: ["#4d3d4a", "#3d3140", "#302838", "#241e2e", "#191522"], e: [0, 3, 8, 16, 40] },
    water: { near: "#223448", mid: "#2e4660", far: "#3a5674", crest: "#6884a0", trough: "#182436", glint: "#ffdca8", shade: [0.35, 0.35, 0.50] },
    cloud: { lit: "#746278", mid: "#5c4d66", shade: "#423750" },
    bounce: [0.10, 0.07, 0.04],
    sat: 1.02,
  },
};

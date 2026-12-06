export type LightMode = "classroom" | "doom" | "day";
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
  classroom: {
    az: -54,
    el: 44,
    lit: [1.22, 1.16, 1.02],
    shade: [0.34, 0.34, 0.48],
    lift: [0.075, 0.07, 0.125],
    lambert: 0.36,
    sideK: 0.86,
    term: 0.18,
    charTint: [1.0, 0.96, 0.92],
    charShade: 0.90,
    charGrad: 0.08,
    bodyGrad: 0.18,
    sideTint: [0.90, 0.90, 0.98],
    blob: [0.46, 0.44, 0.56],
    actorShadow: true,
    fog: "#cfe2f5",
    fogNear: 28,
    fogFar: 220,
    sunDisc: "#000000",
    sunCol: "#fff4de",
    sunI: 2.45,
    sky: "#e4efff",
    ground: "#b99a74",
    hemiI: 0.90,
    bias: -0.00025,
    normalBias: 0.014,
    lampStrength: 0.95,
    lampCol: [1.62, 1.35, 0.88],
    lampRad: 8.5,
  },
  doom: {
    az: -30,
    el: 68,
    lit: [1.06, 1.08, 1.38],
    shade: [0.28, 0.30, 0.48],
    lift: [0.08, 0.09, 0.18],
    lambert: 0.40,
    sideK: 0.78,
    term: 0.24,
    charTint: [0.92, 0.94, 1.06],
    charShade: 0.82,
    charGrad: 0.12,
    bodyGrad: 0.22,
    sideTint: [0.78, 0.82, 0.98],
    blob: [0.36, 0.38, 0.54],
    actorShadow: true,
    fog: "#3a446e",
    fogNear: 12,
    fogFar: 95,
    sunDisc: "#000000",
    sunCol: "#b8ccff",
    sunI: 1.65,
    sky: "#7084c4",
    ground: "#3b405c",
    hemiI: 0.70,
    bias: -0.00025,
    normalBias: 0.014,
    lampStrength: 1.85,
    lampCol: [1.65, 1.75, 2.08],
    lampRad: 3.6,
  },
  day: {
    az: 56,
    el: 46,
    lit: [1.56, 1.48, 1.34],
    shade: [0.36, 0.36, 0.48],
    lift: [0.06, 0.07, 0.12],
    lambert: 0.35,
    sideK: 0.85,
    term: 0.20,
    charTint: [1.0, 0.97, 0.94],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.21,
    sideTint: [0.90, 0.90, 0.98],
    blob: [0.54, 0.52, 0.62],
    actorShadow: true,
    fog: "#b8d6f0",
    fogNear: 34,
    fogFar: 320,
    sunDisc: "#fff6dc",
    sunCol: "#fff4e2",
    sunI: 2.72,
    sky: "#dcecff",
    ground: "#b89f7d",
    hemiI: 0.82,
    bias: -0.00032,
    normalBias: 0.018,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
};

export interface WorldLook {
  sky: { c: string[]; e: number[] };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
}

export const LOOK: Record<LightMode, WorldLook> = {
  classroom: {
    sky: { c: ["#a6d2f5", "#6eb2eb", "#3b88d6", "#2364b4", "#174b94"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" },
    bounce: [0.10, 0.08, 0.05],
    sat: 1.14,
  },
  doom: {
    sky: { c: ["#485078", "#353c60", "#262c4a", "#1c2038", "#121526"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#7e86ac", mid: "#5c648a", shade: "#3c4260" },
    bounce: [0.04, 0.05, 0.10],
    sat: 0.94,
  },
  day: {
    sky: { c: ["#8ec2ee", "#5ea4e4", "#3680cf", "#2364b4", "#174b94"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" },
    bounce: [0.06, 0.07, 0.08],
    sat: 1.05,
  },
};

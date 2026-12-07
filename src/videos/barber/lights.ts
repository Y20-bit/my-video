export type LightMode = "shop" | "doom" | "day";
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
  shop: {
    az: -42,
    el: 42,
    lit: [1.18, 1.09, 0.94],
    shade: [0.38, 0.37, 0.52],
    lift: [0.105, 0.100, 0.145],
    lambert: 0.36,
    sideK: 0.87,
    term: 0.18,
    charTint: [1.0, 0.96, 0.92],
    charShade: 0.90,
    charGrad: 0.08,
    bodyGrad: 0.19,
    sideTint: [0.90, 0.90, 0.98],
    blob: [0.46, 0.44, 0.58],
    actorShadow: true,
    fog: "#cfe4f7",
    fogNear: 28,
    fogFar: 240,
    sunDisc: "#000000",
    sunCol: "#fff4de",
    sunI: 2.55,
    sky: "#e6f1ff",
    ground: "#c6a278",
    hemiI: 0.92,
    bias: -0.00024,
    normalBias: 0.014,
    lampStrength: 0.92,
    lampCol: [1.68, 1.36, 0.86],
    lampRad: 7.5,
  },
  doom: {
    az: -24,
    el: 68,
    lit: [1.18, 1.22, 1.48],
    shade: [0.48, 0.50, 0.68],
    lift: [0.195, 0.205, 0.295],
    lambert: 0.40,
    sideK: 0.78,
    term: 0.24,
    charTint: [1.02, 1.02, 1.08],
    charShade: 0.94,
    charGrad: 0.12,
    bodyGrad: 0.20,
    sideTint: [0.90, 0.92, 1.04],
    blob: [0.48, 0.50, 0.68],
    actorShadow: true,
    fog: "#566498",
    fogNear: 14,
    fogFar: 96,
    sunDisc: "#000000",
    sunCol: "#d4e2ff",
    sunI: 2.05,
    sky: "#869ad4",
    ground: "#576084",
    hemiI: 0.95,
    bias: -0.00024,
    normalBias: 0.014,
    lampStrength: 1.90,
    lampCol: [1.68, 1.80, 2.15],
    lampRad: 6.0,
  },
  day: {
    az: 54,
    el: 46,
    lit: [1.66, 1.58, 1.44],
    shade: [0.46, 0.46, 0.60],
    lift: [0.105, 0.115, 0.165],
    lambert: 0.35,
    sideK: 0.86,
    term: 0.20,
    charTint: [1.0, 0.97, 0.94],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.20,
    sideTint: [0.90, 0.90, 0.98],
    blob: [0.54, 0.52, 0.62],
    actorShadow: true,
    fog: "#bcdaf2",
    fogNear: 30,
    fogFar: 280,
    sunDisc: "#fff6dc",
    sunCol: "#fff4e2",
    sunI: 2.72,
    sky: "#dcecff",
    ground: "#bfa682",
    hemiI: 0.86,
    bias: -0.00028,
    normalBias: 0.016,
    lampStrength: 0.25,
    lampCol: [1.45, 1.25, 0.90],
    lampRad: 6.0,
  },
};

export interface WorldLook {
  sky: { c: string[]; e: number[] };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
}

export const LOOK: Record<LightMode, WorldLook> = {
  shop: {
    sky: { c: ["#a6d2f5", "#6eb2eb", "#3b88d6", "#2364b4", "#174b94"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" },
    bounce: [0.11, 0.09, 0.05],
    sat: 1.24,
  },
  doom: {
    sky: { c: ["#485078", "#353c60", "#262c4a", "#1c2038", "#121526"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#7e86ac", mid: "#5c648a", shade: "#3c4260" },
    bounce: [0.04, 0.05, 0.10],
    sat: 0.95,
  },
  day: {
    sky: { c: ["#8ec2ee", "#5ea4e4", "#3680cf", "#2364b4", "#174b94"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" },
    bounce: [0.07, 0.08, 0.09],
    sat: 1.24,
  },
};

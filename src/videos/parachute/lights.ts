export type LightMode = "day" | "golden" | "workshop";
export type C3 = [number, number, number];
export type V3 = [number, number, number];

export interface LightPreset {
  /** Sun azimuth deg relative to shot opening forward axis (0 = backlight, +75 = right-back key) */
  az: number;
  /** Sun elevation deg above horizon */
  el: number;
  /** Two-tone lit/shade/lift linear multipliers */
  lit: C3;
  shade: C3;
  lift: C3;
  lambert: number;
  sideK: number;
  term: number;
  /** Character card tint, shadow floor, gradients, shadow-side tint */
  charTint: C3;
  charShade: number;
  charGrad: number;
  bodyGrad: number;
  sideTint: C3;
  /** Contact shadow multiply blob color & whether cards cast real sun shadows */
  blob: C3;
  actorShadow: boolean;
  /** Fog & sun disc */
  fog: string;
  fogNear: number;
  fogFar: number;
  sunDisc: string;
  /** Three.js directional + hemi parameters */
  sunCol: string;
  sunI: number;
  sky: string;
  ground: string;
  hemiI: number;
  bias: number;
  normalBias: number;
  /** Practical overhead lamp pool (active in moonlit workshop) */
  lampStrength: number;
  lampCol: C3;
  lampRad: number;
}

export const LIGHTS: Record<LightMode, LightPreset> = {
  day: {
    az: 75,
    el: 48,
    lit: [1.56, 1.48, 1.32],
    shade: [0.31, 0.30, 0.38],
    lift: [0.05, 0.06, 0.11],
    lambert: 0.35,
    sideK: 0.84,
    term: 0.2,
    charTint: [1.0, 0.95, 0.93],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.21,
    sideTint: [0.92, 0.90, 0.97],
    blob: [0.62, 0.58, 0.60],
    actorShadow: false,
    fog: "#b8d0ec",
    fogNear: 28,
    fogFar: 320,
    sunDisc: "#000000",
    sunCol: "#fff4e2",
    sunI: 2.6,
    sky: "#dcecff",
    ground: "#b49a78",
    hemiI: 0.75,
    bias: -0.00025,
    normalBias: 0.015,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  golden: {
    az: 18,
    el: 22,
    lit: [1.36, 0.94, 0.56],
    shade: [0.34, 0.31, 0.50],
    lift: [0.06, 0.06, 0.14],
    lambert: 0.35,
    sideK: 0.82,
    term: 0.12,
    charTint: [1.0, 0.85, 0.68],
    charShade: 0.88,
    charGrad: 0.11,
    bodyGrad: 0.25,
    sideTint: [0.85, 0.80, 0.96],
    blob: [0.74, 0.72, 0.9],
    actorShadow: true,
    fog: "#eeb488",
    fogNear: 52,
    fogFar: 360,
    sunDisc: "#ffcf9e",
    sunCol: "#ffb46c",
    sunI: 3.85,
    sky: "#e2b8b6",
    ground: "#8c6b74",
    hemiI: 0.76,
    bias: -0.00055,
    normalBias: 0.025,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  workshop: {
    az: -48,
    el: 36,
    lit: [0.56, 0.66, 1.12],
    shade: [0.14, 0.17, 0.36],
    lift: [0.035, 0.04, 0.10],
    lambert: 0.32,
    sideK: 0.80,
    term: 0.2,
    charTint: [0.96, 0.94, 0.98],
    charShade: 0.76,
    charGrad: 0.11,
    bodyGrad: 0.26,
    sideTint: [0.70, 0.75, 1.02],
    blob: [0.46, 0.44, 0.62],
    actorShadow: false,
    fog: "#182046",
    fogNear: 24,
    fogFar: 130,
    sunDisc: "#000000",
    sunCol: "#9ab6ff",
    sunI: 1.35,
    sky: "#3b4c8e",
    ground: "#241d34",
    hemiI: 0.55,
    bias: -0.00025,
    normalBias: 0.015,
    lampStrength: 1.35,
    lampCol: [1.75, 1.24, 0.62],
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
    sky: { c: ["#8bb6df", "#689fd8", "#4280cb", "#2e69b8", "#1e519e"], e: [0, 3, 8, 16, 40] },
    water: { near: "#0c5a8c", mid: "#1679ad", far: "#2a9cc8", crest: "#7ddfe8", trough: "#0a4774", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 0.98,
  },
  golden: {
    sky: { c: ["#e29c64", "#d6845e", "#bc6d64", "#966074", "#665070"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.06, 0.04, 0.02],
    sat: 1.02,
  },
  workshop: {
    sky: { c: ["#2e396e", "#202b5c", "#161e44", "#0f1533", "#0a0e24"], e: [0, 4, 10, 20, 40] },
    water: { near: "#14224a", mid: "#1b2e5e", far: "#2c3d72", crest: "#728ec4", trough: "#0d1634", glint: "#cddcff", shade: [0.35, 0.38, 0.62] },
    cloud: { lit: "#7e8cc0", mid: "#4d5a92", shade: "#2c3462" },
    bounce: [0.02, 0.01, 0.0],
    sat: 1.04,
  },
};

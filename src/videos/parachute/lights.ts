export type LightMode = "day" | "golden" | "workshop";
export type C3 = [number, number, number];
export type V3 = [number, number, number];

export interface LightPreset {
  /** Sun azimuth deg relative to shot opening forward axis (0 = backlight, +68 = right-back key) */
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
    az: 66,
    el: 48,
    lit: [1.56, 1.48, 1.32],
    shade: [0.35, 0.34, 0.44],
    lift: [0.06, 0.07, 0.12],
    lambert: 0.36,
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
    fogNear: 30,
    fogFar: 320,
    sunDisc: "#000000",
    sunCol: "#fff4e2",
    sunI: 2.65,
    sky: "#dcecff",
    ground: "#b89f7d",
    hemiI: 0.78,
    bias: -0.00032,
    normalBias: 0.016,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  golden: {
    az: 16,
    el: 14,
    lit: [1.48, 0.98, 0.58],
    shade: [0.28, 0.27, 0.52],
    lift: [0.055, 0.05, 0.13],
    lambert: 0.35,
    sideK: 0.82,
    term: 0.10,
    charTint: [1.0, 0.84, 0.66],
    charShade: 0.88,
    charGrad: 0.11,
    bodyGrad: 0.25,
    sideTint: [0.84, 0.78, 0.96],
    blob: [0.68, 0.64, 0.86],
    actorShadow: true,
    fog: "#f2b282",
    fogNear: 42,
    fogFar: 340,
    sunDisc: "#ffd49e",
    sunCol: "#ffb266",
    sunI: 4.5,
    sky: "#dcb2bc",
    ground: "#826074",
    hemiI: 0.74,
    bias: -0.00048,
    normalBias: 0.022,
    lampStrength: 0,
    lampCol: [0, 0, 0],
    lampRad: 1,
  },
  workshop: {
    az: -46,
    el: 38,
    lit: [0.58, 0.68, 1.16],
    shade: [0.16, 0.18, 0.38],
    lift: [0.04, 0.045, 0.11],
    lambert: 0.34,
    sideK: 0.82,
    term: 0.2,
    charTint: [0.96, 0.95, 1.0],
    charShade: 0.78,
    charGrad: 0.11,
    bodyGrad: 0.26,
    sideTint: [0.72, 0.77, 1.04],
    blob: [0.46, 0.44, 0.64],
    actorShadow: true,
    fog: "#182046",
    fogNear: 24,
    fogFar: 130,
    sunDisc: "#000000",
    sunCol: "#9cb8ff",
    sunI: 1.45,
    sky: "#3b4c8e",
    ground: "#241d34",
    hemiI: 0.58,
    bias: -0.00022,
    normalBias: 0.014,
    lampStrength: 1.55,
    lampCol: [1.92, 1.36, 0.66],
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
    sky: { c: ["#8ebfeb", "#549ce8", "#3078d4", "#1b58b4", "#123f8f"], e: [0, 3, 8, 16, 40] },
    water: { near: "#0e6499", mid: "#1c89bc", far: "#37add6", crest: "#8ce9f2", trough: "#0a4c7a", glint: "#ffffff", shade: [0.48, 0.56, 0.74] },
    cloud: { lit: "#fbf8f2", mid: "#e0e7f5", shade: "#c0cce9" },
    bounce: [0.05, 0.07, 0.09],
    sat: 1.04,
  },
  golden: {
    sky: { c: ["#f0ba76", "#ec8e6a", "#c85b74", "#8a4e7c", "#4b386c"], e: [0, 4, 10, 20, 40] },
    water: { near: "#213f73", mid: "#3b689e", far: "#d8a284", crest: "#f2ba96", trough: "#162a50", glint: "#ffe4b5", shade: [0.42, 0.45, 0.70] },
    cloud: { lit: "#ffe0ba", mid: "#f2a692", shade: "#a78bc0" },
    bounce: [0.14, 0.08, 0.04],
    sat: 1.06,
  },
  workshop: {
    sky: { c: ["#2e3a72", "#202b5c", "#161e44", "#0f1533", "#0a0e24"], e: [0, 4, 10, 20, 40] },
    water: { near: "#14224a", mid: "#1b2e5e", far: "#2c3d72", crest: "#728ec4", trough: "#0d1634", glint: "#cddcff", shade: [0.35, 0.38, 0.62] },
    cloud: { lit: "#7e8cc0", mid: "#4d5a92", shade: "#2c3462" },
    bounce: [0.03, 0.02, 0.01],
    sat: 1.04,
  },
};

export type LightMode = "night" | "doom" | "day";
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

/**
 * Calibrated directly against our measured reference MP4s & night/day reports:
 * - night: deep rich 2 AM indigo shadows (non_ink_p5 ~ 0.09-0.15, y_p50 ~ 0.24-0.38),
 *   strong contrast against warm amber bedside/hallway lamps & cyan/green phone/blanket pools!
 * - doom: intense crimson-violet comedy punchline spotlight.
 * - day: crisp suburban late-afternoon sunlight for yard/truck/move-in sequence.
 */
export const LIGHTS: Record<LightMode, LightPreset> = {
  night: {
    az: -58,
    el: 44,
    lit: [0.46, 0.56, 0.92],
    shade: [0.125, 0.15, 0.31],
    lift: [0.042, 0.056, 0.128],
    lambert: 0.42,
    sideK: 0.80,
    term: 0.22,
    charTint: [0.88, 0.92, 1.08],
    charShade: 0.84,
    charGrad: 0.10,
    bodyGrad: 0.22,
    sideTint: [0.76, 0.82, 1.04],
    blob: [0.28, 0.30, 0.52],
    actorShadow: true,
    fog: "#131938",
    fogNear: 12,
    fogFar: 90,
    sunDisc: "#e6eef7",
    sunCol: "#9cbaff",
    sunI: 1.05,
    sky: "#243062",
    ground: "#121734",
    hemiI: 0.44,
    bias: -0.00022,
    normalBias: 0.012,
    lampStrength: 0.78,
    lampCol: [1.42, 0.98, 0.46],
    lampRad: 5.2,
  },
  doom: {
    az: -28,
    el: 58,
    lit: [0.98, 0.64, 0.95],
    shade: [0.17, 0.12, 0.31],
    lift: [0.08, 0.045, 0.14],
    lambert: 0.42,
    sideK: 0.78,
    term: 0.20,
    charTint: [1.08, 0.90, 0.98],
    charShade: 0.84,
    charGrad: 0.12,
    bodyGrad: 0.24,
    sideTint: [0.85, 0.78, 1.02],
    blob: [0.36, 0.26, 0.50],
    actorShadow: true,
    fog: "#1e1336",
    fogNear: 10,
    fogFar: 70,
    sunDisc: "#000000",
    sunCol: "#ff9cc0",
    sunI: 2.15,
    sky: "#4b296b",
    ground: "#1c1230",
    hemiI: 0.74,
    bias: -0.00022,
    normalBias: 0.012,
    lampStrength: 0.95,
    lampCol: [1.95, 0.92, 1.35],
    lampRad: 5.2,
  },
  day: {
    az: 68,
    el: 48,
    lit: [1.64, 1.56, 1.40],
    shade: [0.38, 0.39, 0.56],
    lift: [0.075, 0.085, 0.145],
    lambert: 0.36,
    sideK: 0.85,
    term: 0.19,
    charTint: [1.0, 0.96, 0.94],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.20,
    sideTint: [0.92, 0.90, 0.96],
    blob: [0.50, 0.48, 0.62],
    actorShadow: true,
    fog: "#b8d0ec",
    fogNear: 26,
    fogFar: 260,
    sunDisc: "#fff4d8",
    sunCol: "#fff6e5",
    sunI: 2.88,
    sky: "#dcecff",
    ground: "#bfa682",
    hemiI: 0.72,
    bias: -0.00025,
    normalBias: 0.015,
    lampStrength: 0.68,
    lampCol: [1.65, 1.38, 0.88],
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
  night: {
    sky: { c: ["#25356a", "#1c2856", "#141e42", "#0f1634", "#0a0e24"], e: [0, 4, 10, 20, 40] },
    cloud: { lit: "#6678ae", mid: "#475686", shade: "#2d385f" },
    bounce: [0.025, 0.032, 0.068],
    sat: 1.12,
  },
  doom: {
    sky: { c: ["#341f50", "#26163c", "#1a0e2c", "#120920", "#0b0514"], e: [0, 4, 10, 20, 40] },
    cloud: { lit: "#78588f", mid: "#583d6e", shade: "#3b264e" },
    bounce: [0.04, 0.018, 0.06],
    sat: 1.06,
  },
  day: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.07, 0.06, 0.035],
    sat: 1.04,
  },
};

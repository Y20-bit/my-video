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
 * Calibrated from E:\claude-animated-shorts-main\references\reports\{lighting,depth,grade}.md:
 * - night: deep indigo-blue shadows (no crushed pure blacks: non-ink p5 ~0.12-0.18), moonlight key,
 *   warm hallway spill + reactive phone/reactor glow.
 * - doom: high-contrast crimson-violet spotlight for punchlines ("That's a mistake.", "He's behind you.").
 * - day: saturated suburban sunlight with blue-violet shade and pale horizon sky.
 */
export const LIGHTS: Record<LightMode, LightPreset> = {
  night: {
    az: -58,
    el: 44,
    lit: [0.68, 0.80, 1.22],
    shade: [0.22, 0.25, 0.48],
    lift: [0.06, 0.08, 0.17],
    lambert: 0.40,
    sideK: 0.82,
    term: 0.22,
    charTint: [0.88, 0.92, 1.08],
    charShade: 0.86,
    charGrad: 0.10,
    bodyGrad: 0.22,
    sideTint: [0.78, 0.84, 1.04],
    blob: [0.34, 0.36, 0.58],
    actorShadow: true,
    fog: "#182044",
    fogNear: 12,
    fogFar: 90,
    sunDisc: "#e6eef7",
    sunCol: "#9cbaff",
    sunI: 1.18,
    sky: "#2d3c72",
    ground: "#181e3e",
    hemiI: 0.48,
    bias: -0.00022,
    normalBias: 0.012,
    lampStrength: 1.35,
    lampCol: [1.95, 1.28, 0.55],
    lampRad: 7.4,
  },
  doom: {
    az: -28,
    el: 58,
    lit: [1.18, 0.78, 1.12],
    shade: [0.28, 0.22, 0.46],
    lift: [0.14, 0.08, 0.22],
    lambert: 0.40,
    sideK: 0.78,
    term: 0.20,
    charTint: [1.06, 0.88, 0.98],
    charShade: 0.86,
    charGrad: 0.12,
    bodyGrad: 0.24,
    sideTint: [0.85, 0.78, 1.02],
    blob: [0.42, 0.34, 0.58],
    actorShadow: true,
    fog: "#2a1e46",
    fogNear: 10,
    fogFar: 70,
    sunDisc: "#000000",
    sunCol: "#ff90b8",
    sunI: 2.1,
    sky: "#4c2e66",
    ground: "#241936",
    hemiI: 0.8,
    bias: -0.00022,
    normalBias: 0.012,
    lampStrength: 1.25,
    lampCol: [1.75, 0.72, 1.15],
    lampRad: 5.5,
  },
  day: {
    az: 68,
    el: 48,
    lit: [1.60, 1.52, 1.36],
    shade: [0.40, 0.41, 0.58],
    lift: [0.09, 0.10, 0.16],
    lambert: 0.35,
    sideK: 0.85,
    term: 0.19,
    charTint: [1.0, 0.96, 0.94],
    charShade: 0.88,
    charGrad: 0.07,
    bodyGrad: 0.20,
    sideTint: [0.92, 0.90, 0.96],
    blob: [0.52, 0.50, 0.62],
    actorShadow: true,
    fog: "#b8d0ec",
    fogNear: 26,
    fogFar: 260,
    sunDisc: "#fff4d8",
    sunCol: "#fff3e0",
    sunI: 2.75,
    sky: "#dcecff",
    ground: "#bfa682",
    hemiI: 0.72,
    bias: -0.00025,
    normalBias: 0.015,
    lampStrength: 0.35,
    lampCol: [1.55, 1.32, 0.88],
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
    sky: { c: ["#2e3f78", "#233164", "#19244d", "#131b3c", "#0c1229"], e: [0, 4, 10, 20, 40] },
    cloud: { lit: "#7082b8", mid: "#516194", shade: "#36426d" },
    bounce: [0.03, 0.04, 0.08],
    sat: 1.06,
  },
  doom: {
    sky: { c: ["#3c2658", "#2d1c44", "#211434", "#180e28", "#10081c"], e: [0, 4, 10, 20, 40] },
    cloud: { lit: "#78588f", mid: "#583d6e", shade: "#3b264e" },
    bounce: [0.05, 0.02, 0.07],
    sat: 1.02,
  },
  day: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.08, 0.07, 0.04],
    sat: 1.14,
  },
};

import type { LightPreset as LightKey } from "./story";

export type LightName = "day" | "golden";
export type C3 = [number, number, number];

export type LightConfig = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};

export const LIGHTS: Record<LightKey, LightConfig> = {
  day: {
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.34, 0.33, 0.42], lift: [0.05, 0.06, 0.11],
    lambert: 0.35, sideK: 0.82, term: 0.2,
    charTint: [1.0, 0.96, 0.94], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.9, 0.88, 0.97],
    blob: [0.62, 0.58, 0.62], actorShadow: false,
    fog: "#b8d0ec", fogNear: 28, fogFar: 310, sunDisc: "#000000",
    sunCol: "#fff4e2", sunI: 2.4, sky: "#dcecff", ground: "#b49a78", hemiI: 0.9,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 12, el: 9,
    lit: [1.46, 0.82, 0.48], shade: [0.22, 0.24, 0.66], lift: [0.04, 0.035, 0.085],
    lambert: 0.35, sideK: 0.82, term: 0.08,
    charTint: [1.0, 0.82, 0.64], charShade: 0.88, charGrad: 0.11, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.96],
    blob: [0.74, 0.72, 0.9], actorShadow: true,
    fog: "#f4c68c", fogNear: 50, fogFar: 360, sunDisc: "#ffcf9e",
    sunCol: "#ffb36b", sunI: 5.2, sky: "#b9a4e0", ground: "#7a5a6a", hemiI: 0.55,
    bias: -0.0005, normalBias: 0.025,
  },
  cutaway: {
    az: 52, el: 38,
    lit: [1.4, 1.46, 1.54], shade: [0.24, 0.31, 0.5], lift: [0.04, 0.07, 0.14],
    lambert: 0.32, sideK: 0.84, term: 0.16,
    charTint: [0.96, 0.98, 1.0], charShade: 0.9, charGrad: 0.06, bodyGrad: 0.16, sideTint: [0.86, 0.9, 1.0],
    blob: [0.58, 0.62, 0.78], actorShadow: false,
    fog: "#1b2644", fogNear: 120, fogFar: 600, sunDisc: "#000000",
    sunCol: "#e6f2ff", sunI: 2.2, sky: "#9cc2f0", ground: "#24345c", hemiI: 0.75,
    bias: -0.0002, normalBias: 0.012,
  },
};

export const SKY: Record<LightKey, { c: [string, string, string, string]; e: [number, number, number] }> = {
  day: { c: ["#d8ecf7", "#8ccbf8", "#4aa3f2", "#2a7fe6"], e: [3, 12, 30] },
  golden: { c: ["#ffd08a", "#ffad7e", "#e9849a", "#8c78c4"], e: [4, 14, 32] },
  cutaway: { c: ["#18223d", "#1b2848", "#131c34", "#0d1426"], e: [5, 18, 40] },
};

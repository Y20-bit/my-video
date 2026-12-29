/**
 * Cold Case Silicon — Unified World Bible for FernAiPilot (00:00.00–00:57.60).
 *
 * Single source of truth for palette, lighting temperatures, materials, camera
 * lens feel, and CI-safe typography across ALL 4 visual engines (A: Three.js
 * diorama, B: AI keyframes, C: 2.5D parallax, D: diegetic UI/paper rigs).
 *
 * Zero neon slop, zero pure #000000 crushed void, zero arbitrary stock looks.
 */

export const FERN_FPS = 60;
export const FERN_WIDTH = 1920;
export const FERN_HEIGHT = 1080;
export const FERN_TOTAL_FRAMES = 3456; // exact 57.60 s @ 60 fps (2,764,800 samples @ 48 kHz)
export const FERN_DURATION_SEC = 57.6;

export const WORLD_ID = "cold_case_silicon" as const;

/** 70 / 20 / 10 Cold Case Silicon palette (exact calibrated hex tokens) */
export const PALETTE = {
  // 70% Obsidian / Architectural Base
  void: "#0B0E14",
  voidDeep: "#07090D",
  steel: "#141923",
  steelMid: "#1E2634",
  concreteDark: "#242C3A",
  concreteMid: "#394252",
  slateLine: "#475266",

  // 20% Matte Clay / Archival Paper / Neutral Ink
  clay: "#B9B4AA",
  clayLight: "#CFCAC0",
  clayDark: "#7F7B73",
  coatDark: "#1B202A",
  paperInk: "#E8E3D9",
  mutedInk: "#949BA8",
  dimInk: "#666E7C",

  // 10% Single Narrative Accent — Tungsten Amber (+ restrained Crimson alert)
  amber: "#D98A1E",
  amberSoft: "#F2C478",
  amberDeep: "#7A4809",
  tungstenKey: "#F2D2A2",
  coolFill: "#B9D4EC",

  // Signature Fern silhouette rim light
  tealRim: "#5B8FA8",
  tealSoft: "#89B6CB",

  // Restricted Emergency / Redaction Accent (max <= 15% of frame)
  crimson: "#B8262E",
  crimsonGlow: "#D9444B",
} as const;

/** CI-safe font stacks (identical metrics on Windows dev & Ubuntu CI) */
export const FONT_SERIF = "'Liberation Serif', 'Times New Roman', Georgia, serif";
export const FONT_SANS = "'Liberation Sans', Arial, 'DejaVu Sans', sans-serif";
export const FONT_MONO = "'Liberation Mono', 'Courier New', monospace";

/** Consistent cinematic camera / lens envelope */
export const CAMERA = {
  fovNarrow: 34, // architectural miniature telephoto feel
  fovStandard: 38,
  fovWide: 42,
  near: 0.1,
  far: 120,
} as const;

/** Deterministic seeded PRNG (Mulberry32) — never call Math.random() in render */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const seg = (f: number, a: number, b: number): number =>
  clamp01((f - a) / Math.max(0.0001, b - a));

export const easeOutCubic = (u: number): number => {
  const x = clamp01(u);
  return 1 - Math.pow(1 - x, 3);
};

export const easeInOutCubic = (u: number): number => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOutExpo = (u: number): number => {
  const x = clamp01(u);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
};

/**
 * Shared CSS filter grade string for real/AI media so Engine C/D evidence
 * blends seamlessly into the Cold Case Silicon obsidian-slate + amber universe.
 */
export const GRADE_NOIR_EVIDENCE =
  "brightness(0.84) contrast(1.09) saturate(0.76) hue-rotate(-4deg)";

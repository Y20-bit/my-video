/**
 * Cold Case Silicon V2 — Unified World Bible for FernAiPilotV2 (00:00.00–00:57.60).
 *
 * Zero neon slop, zero pure #000000 crushed void, zero corner HUD chrome.
 * All engines (A: Three.js, C: live 2.5D FX / optional Flow MP4, D: diegetic UI)
 * share this exact palette, lens discipline, and deterministic math layer.
 */

export const FERN_V2_FPS = 60;
export const FERN_V2_WIDTH = 1920;
export const FERN_V2_HEIGHT = 1080;
export const FERN_V2_TOTAL_FRAMES = 3456; // exact 57.60 s @ 60 fps
export const FERN_V2_DURATION_SEC = 57.6;

export const WORLD_ID = "cold_case_silicon" as const;

export const PALETTE = {
  // 70% Obsidian / Architectural Base (lifted shadow floors prevent muddy crush)
  void: "#0B0E14",
  voidDeep: "#07090D",
  shutterBlack: "#05070B",
  steel: "#141923",
  steelMid: "#222C3D",
  concreteDark: "#2A3444",
  concreteLift: "#39465B",
  concreteMid: "#47556B",
  slateLine: "#516078",

  // 20% Matte Clay / Archival Paper / Neutral Ink
  clay: "#B9B4AA",
  clayLight: "#CFCAC0",
  clayDark: "#7F7B73",
  coatDark: "#1B202A",
  paperInk: "#EAE5DC",
  mutedInk: "#9EA6B5",
  dimInk: "#717A8A",

  // 10% Single Narrative Accent — Tungsten Amber (+ restrained Crimson alert)
  amber: "#D98A1E",
  amberBright: "#FFE2A8",
  amberSoft: "#F2C478",
  amberDeep: "#7A4809",
  tungstenKey: "#F2D2A2",
  coolFill: "#B9D4EC",

  // Signature Fern silhouette rim light
  tealRim: "#5B8FA8",
  tealSoft: "#89B6CB",
  tealBright: "#9ED0E6",

  // Restricted Emergency / Redaction Accent (<= 15% of frame)
  crimson: "#B8262E",
  crimsonGlow: "#E54850",
} as const;

/** CI-safe font stacks (identical metrics on Windows dev & Ubuntu CI) */
export const FONT_SERIF = "'Liberation Serif', 'Times New Roman', Georgia, serif";
export const FONT_SANS = "'Liberation Sans', Arial, 'DejaVu Sans', sans-serif";
export const FONT_MONO = "'Liberation Mono', 'Courier New', monospace";

/** Architectural miniature lens envelope (50–85 mm telephoto feel) */
export const CAMERA = {
  fovNarrow: 33,
  fovStandard: 37,
  fovWide: 42,
  near: 0.1,
  far: 120,
} as const;

/** Default SFX sync timestamps (overridden cleanly once public/fern_pilot_v2/sfx_sync.json is ready) */
export const DEFAULT_COMMENT_POP_TIMES_SEC = [53.9, 54.45, 55.0, 55.65] as const;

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

export const GRADE_NOIR_EVIDENCE =
  "brightness(0.84) contrast(1.09) saturate(0.76) hue-rotate(-4deg)";

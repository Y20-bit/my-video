/**
 * "Steel & Lamp" World Visual Bible — Video #2: "The Fake Surgeon Who Saved 16 Men"
 *
 * House cinema format: 1920x960 (2.00:1 Univisium) @ 25.00 fps CFR.
 * Mid-key maritime lighting target: luma_mean 95-130 (NOT crushed #0B0E14 dark void!).
 *
 * ZERO neon glow, ZERO glassmorphic AI boxes, ZERO pure #000 except intentional
 * FlareBlackReset frames. CI-safe Liberation font stacks match Ubuntu CI 100%.
 */

export const DEMARA_WIDTH = 1920 as const;
export const DEMARA_HEIGHT = 960 as const;
export const DEMARA_FPS = 25 as const;

export const STEEL_LAMP = {
  // Mid-key Maritime Steel Palette (luma target 95-130)
  voidDeep: "#131B24",
  voidBg: "#1B2530",
  slateBase: "#23303E",
  slateMid: "#2D3D4C",
  steelFog: "#4B6073",
  steelFogLight: "#657C90",
  steelMid: "#3B4D5E",
  steelLight: "#556A7E",
  concreteMid: "#7B8794",
  hullShadow: "#26323E",
  hullMid: "#4A5A69",
  hullHighlight: "#7D8E9E",
  oceanDeep: "#253646",
  oceanMid: "#384E62",
  oceanCrest: "#6A8296",

  // Archival & Medical Paper Surfaces (Engine D)
  warmPaper: "#ECE5D6",
  warmPaperLight: "#F5F0E4",
  warmPaperDark: "#DDD4C2",
  paperInk: "#14161A",
  paperMuted: "#544F46",
  paperRule: "rgba(20, 22, 26, 0.24)",
  highlighterYellow: "#E8C547",
  aliasPlate: "#E4E1DA",
  aliasInk: "#181C22",

  // Primary Narrative Accent — Warm Brass Lamp
  brassLamp: "#C99A4E",
  brassBright: "#F0CF8E",
  brassSoft: "#DFBA76",
  brassDeep: "#7E5B24",
  tungstenKey: "#F5D9A8",

  // Atmospheric Secondary Fill / Rim
  skyCool: "#B8CEE0",
  tealRim: "#6C9BB0",
  tealSoft: "#90B9CB",

  // Restricted Surgical / Redaction Accent (<= 15% of frame)
  surgicalCrimson: "#B82E2E",
  crimsonBright: "#D94444",

  // Flat Matte Fern Geo Map Palette (zero dark neon glows!)
  mapOcean: "#DDE3E8",
  mapLand: "#A8B0B6",
  mapLandBorder: "#8A949C",
  mapActive: "#5E6872",
  mapRoute: "#1F262E",
  mapPin: "#B82E2E",

  // Crisp Light Ink on Mid-Key Steel
  lightInk: "#F2EFE9",
  mutedLightInk: "#BAC4CE",
  steelRule: "rgba(242, 239, 233, 0.24)",
  brassRule: "rgba(201, 154, 78, 0.62)",
  blackReset: "#000000",
} as const;

/** CI-safe font stacks (identical metrics on Windows dev & Ubuntu CI) */
export const FONT_SERIF = "'Liberation Serif', 'Times New Roman', Georgia, serif";
export const FONT_SANS = "'Liberation Sans', Arial, 'DejaVu Sans', sans-serif";
export const FONT_MONO = "'Liberation Mono', 'Courier New', monospace";

export type HonestyBadgeLabel =
  | "Representative footage"
  | "Archival photo"
  | "Historical reconstruction"
  | "Primary document"
  | "Archival illustration"
  | string;

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const seg = (frame: number, start: number, end: number): number =>
  clamp01((frame - start) / Math.max(0.0001, end - start));

export const easeInQuad = (u: number): number => {
  const x = clamp01(u);
  return x * x;
};

export const easeOutCubic = (u: number): number => {
  const x = clamp01(u);
  return 1 - Math.pow(1 - x, 3);
};

export const easeInCubic = (u: number): number => {
  const x = clamp01(u);
  return x * x * x;
};

export const easeInOutCubic = (u: number): number => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOutExpo = (u: number): number => {
  const x = clamp01(u);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
};

export const easeInOutQuad = (u: number): number => {
  const x = clamp01(u);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

/** Deterministic Mulberry32 PRNG — never call Math.random() during render */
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

/** Smooth non-robotic breathing camera drift seeded per beat */
export function subtleBreath(frame: number, seed: number, ampPx = 3.2): { x: number; y: number } {
  const f = frame * 0.042; // calibrated for 25 fps
  return {
    x: Math.sin(f * 0.72 + seed * 1.7) * ampPx + Math.cos(f * 0.34 + seed * 3.1) * (ampPx * 0.45),
    y: Math.cos(f * 0.61 + seed * 2.3) * (ampPx * 0.65) + Math.sin(f * 0.29 + seed) * (ampPx * 0.3),
  };
}

/** Normalize public-relative asset path cleanly for staticFile() */
export function cleanStaticPath(raw: string): string {
  return raw
    .replace(/\\/g, "/")
    .replace(/^public\//i, "")
    .replace(/^\//, "");
}

/** Check if an aspect ratio is portrait/vertical (needs matching-color pillars) */
export function isPortraitDims(w?: number, h?: number): boolean {
  if (!w || !h || h <= 0) return false;
  return w / h < 1.15;
}

import { interpolate, spring } from "remotion";

export const DOC_FPS = 60;

/**
 * Measured Nitish Rajput documentary color tokens.
 */
export const COLORS = {
  // Studio / Obsidian shadows
  obsidian: "#0A0B0D",
  charcoal: "#141416",
  studioDark: "#181818",

  // Crimson desk & editorial accents
  crimsonDesk: "#4E0F0F",
  crimsonPanel: "#7A1218",
  crimsonStroke: "#C81E1E",
  crimsonInk: "#E10E0E",

  // Warm tungsten & archival glow
  tungsten: "#D9A441",
  tungstenBright: "#F0C060",
  crimsonGlow: "#8C161E",

  // Highlighters
  highlightYellow: "#E5F41D",
  shortYellow: "#F8F808",

  // Aged newsprint & ink
  newsprint: "#DDD8CE",
  newsprintAged: "#D4CFC3",
  inkBlack: "#141414",

  // Map / Data palette
  dataTeal: "#098F86",
  cyanTrace: "#14D6C6",
  amberWarn: "#F59E0B",
  calloutBlue: "#0B74E8",
  slateGrid: "#0B1815",
} as const;

/**
 * CI-safe font stacks ensuring metric parity between Windows and Ubuntu runners.
 */
export const FONT_SERIF = "'Liberation Serif', 'Times New Roman', Georgia, serif";
export const FONT_CONDENSED = "'Liberation Sans', Arial, 'DejaVu Sans', sans-serif";
export const FONT_BODY = "'Liberation Sans', Arial, 'DejaVu Sans', sans-serif";
export const FONT_MONO = "'Liberation Mono', 'Courier New', monospace";

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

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

export const springSnap = (
  f: number,
  a: number,
  fps: number = DOC_FPS,
  config: { damping?: number; stiffness?: number; mass?: number } = {},
): number => {
  const local = Math.max(0, f - a);
  if (local <= 0) {
    return 0;
  }
  return spring({
    frame: local,
    fps,
    config: {
      damping: config.damping ?? 18,
      stiffness: config.stiffness ?? 220,
      mass: config.mass ?? 0.8,
    },
    durationInFrames: Math.round(fps * 0.65),
  });
};

export interface ContinuousDriftConfig {
  scaleFrom?: number;
  scaleTo?: number;
  xFrom?: number;
  xTo?: number;
  yFrom?: number;
  yTo?: number;
  rotateFromDeg?: number;
  rotateToDeg?: number;
}

export interface ContinuousDriftResult {
  progress: number;
  scale: number;
  x: number;
  y: number;
  rotateDeg: number;
}

export const continuousDrift = (
  f: number,
  totalFrames: number,
  cfg: ContinuousDriftConfig = {},
): ContinuousDriftResult => {
  const safeTotal = Math.max(1, totalFrames);
  const progress = clamp01(f / safeTotal);
  const scale = interpolate(
    progress,
    [0, 1],
    [cfg.scaleFrom ?? 1.0, cfg.scaleTo ?? 1.045],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const x = interpolate(progress, [0, 1], [cfg.xFrom ?? 0, cfg.xTo ?? 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(progress, [0, 1], [cfg.yFrom ?? 0, cfg.yTo ?? 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rotateDeg = interpolate(
    progress,
    [0, 1],
    [cfg.rotateFromDeg ?? 0, cfg.rotateToDeg ?? 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return { progress, scale, x, y, rotateDeg };
};

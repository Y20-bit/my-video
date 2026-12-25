import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (f: number, a: number, b: number) =>
  clamp01((f - a) / Math.max(0.0001, b - a));
export const easeOutCubic = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
export const easeInOut = (u: number) => {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
};

// Reusable Editorial Documentary Fonts (guaranteed crisp on Windows AND Ubuntu CI runners!)
export const FONT_SERIF = "'Liberation Serif', Georgia, 'Times New Roman', serif";
export const FONT_CONDENSED = "'Liberation Sans', 'DejaVu Sans', Impact, 'Arial Black', sans-serif";
export const FONT_BODY = "'Liberation Sans', 'DejaVu Sans', Helvetica, Arial, sans-serif";

/** Global 35mm film grain + drifting dust bokeh + moody radial vignette (matches Article 370 16% edge falloff) */
export const FilmAtmosphere: React.FC<{
  grainOpacity?: number;
  vignetteStrength?: number;
  dustCount?: number;
  warmTint?: number;
}> = ({ grainOpacity = 0.09, vignetteStrength = 0.72, dustCount = 22, warmTint = 0 }) => {
  const frame = useCurrentFrame();
  // Shift grain sharply every 2 frames like authentic 24/30fps cinema grain (zero CSS background-image!)
  const step = Math.floor(frame / 2);
  const gx = -((step * 73) % 160);
  const gy = -((step * 139) % 120);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Subtle warm/cool grade veil */}
      {warmTint > 0 && (
        <AbsoluteFill
          style={{
            background: `rgba(180, 35, 35, ${warmTint})`,
            mixBlendMode: "multiply",
          }}
        />
      )}

      {/* Drifting subtle white film dust specks (seen in Article 370 13:30, 10:30, 1:40) */}
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: dustCount }).map((_, i) => {
          const seed = (i + 1) * 97.3;
          const x = (((seed * 19.7) + frame * (0.4 + (i % 4) * 0.28)) % 1920 + 1920) % 1920;
          const y = (((seed * 31.3) - frame * (0.25 + (i % 3) * 0.22)) % 1080 + 1080) % 1080;
          const r = 1.2 + (i % 3) * 1.1;
          const op = 0.16 + 0.28 * Math.abs(Math.sin(frame * 0.08 + i * 1.9));
          return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={op} />;
        })}
      </svg>

      {/* Native Remotion <Img> 35mm film grain shifted every 2 frames (decode-safe on CI!) */}
      <Img
        src={staticFile("suezdoc/grain.png")}
        style={{
          position: "absolute",
          left: gx,
          top: gy,
          width: "115%",
          height: "118%",
          objectFit: "cover",
          opacity: grainOpacity,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />

      {/* Deep cinematic radial vignette (measured ~0.84 corner-to-center ratio on dark shots) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,${vignetteStrength}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Distressed Crimson "COMING UP NEXT" Brush Badge (exact Article 370 cold-open signature!) */
export const ComingUpBadge: React.FC<{ label?: string; opacity?: number }> = ({
  label = "COMING UP NEXT",
  opacity = 1,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        top: 44,
        opacity,
        pointerEvents: "none",
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 30px 10px 24px",
        background: "linear-gradient(90deg, #C81018 0%, #E01E24 72%, rgba(224,30,36,0) 100%)",
        clipPath:
          "polygon(0% 10%, 4% 0%, 92% 4%, 100% 22%, 95% 48%, 99% 78%, 90% 96%, 6% 100%, 0% 82%, 3% 45%)",
        boxShadow: "0 6px 20px rgba(0,0,0,0.45)",
      }}
    >
      <span
        style={{
          fontFamily: FONT_SERIF,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "0.09em",
          color: "#FFFFFF",
          textShadow: "0 2px 6px rgba(0,0,0,0.5)",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/** Hand-drawn SVG Red Ink Oval Loop animating via strokeDashoffset (~0.5s draw!) */
export const HandDrawnOval: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  progress: number; // 0..1
  color?: string;
  strokeWidth?: number;
  rotateDeg?: number;
  doubleRing?: boolean;
}> = ({
  cx,
  cy,
  rx,
  ry,
  progress,
  color = "#E10E0E",
  strokeWidth = 7,
  rotateDeg = -4,
  doubleRing = false,
}) => {
  const p = clamp01(progress);
  if (p <= 0.01) return null;
  const perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  // Slightly imperfect organic loop path using cubic beziers (feels hand-inked, not sterile ellipse!)
  const d = `M ${cx - rx} ${cy - ry * 0.08}
    C ${cx - rx} ${cy - ry * 1.12}, ${cx + rx * 0.92} ${cy - ry * 1.16}, ${cx + rx * 1.03} ${cy + ry * 0.06}
    C ${cx + rx * 1.08} ${cy + ry * 1.08}, ${cx - rx * 0.88} ${cy + ry * 1.14}, ${cx - rx * 0.94} ${cy + ry * 0.08}`;

  return (
    <g transform={`rotate(${rotateDeg} ${cx} ${cy})`}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={perim * 1.12}
        strokeDashoffset={(1 - p) * perim * 1.12}
        opacity={0.94}
      />
      {doubleRing && (
        <path
          d={d}
          transform={`translate(${6} ${-4}) scale(1.03)`}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 0.52}
          strokeLinecap="round"
          strokeDasharray={perim * 1.16}
          strokeDashoffset={(1 - clamp01((p - 0.15) / 0.85)) * perim * 1.16}
          opacity={0.72}
        />
      )}
    </g>
  );
};

/** Hand-drawn Red Underline Stroke */
export const HandDrawnUnderline: React.FC<{
  x1: number;
  x2: number;
  y: number;
  progress: number;
  color?: string;
  strokeWidth?: number;
}> = ({ x1, x2, y, progress, color = "#E10E0E", strokeWidth = 7 }) => {
  const p = clamp01(progress);
  if (p <= 0.01) return null;
  const len = Math.abs(x2 - x1) * 1.05;
  const mx = (x1 + x2) * 0.5;
  const d = `M ${x1} ${y + 2} Q ${mx} ${y - 4} ${x2} ${y + 1}`;
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={len}
      strokeDashoffset={(1 - p) * len}
    />
  );
};

/** Fluorescent Yellow #E5F41D Highlighter Wipe sweeping left-to-right behind text */
export const HighlighterSpan: React.FC<{
  children: React.ReactNode;
  progress: number; // 0..1
  color?: string;
  skewDeg?: number;
}> = ({ children, progress, color = "#E5F41D", skewDeg = -8 }) => {
  const p = easeOutCubic(progress);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
      <span
        style={{
          position: "absolute",
          left: -4,
          right: -4,
          top: "8%",
          bottom: "6%",
          backgroundColor: color,
          transformOrigin: "left center",
          transform: `scaleX(${p}) skewX(${skewDeg}deg)`,
          zIndex: 0,
          opacity: 0.92,
          borderRadius: "2px 6px 3px 5px",
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Extruded 3D Stone/Red Display Text resting inside a tilted map or concrete plane */
export const ExtrudedTitle3D: React.FC<{
  text: string;
  size: number;
  faceColor?: string;
  sideColor?: string;
  depth?: number;
  style?: React.CSSProperties;
}> = ({
  text,
  size,
  faceColor = "#C9322C",
  sideColor = "#5E110E",
  depth = 14,
  style,
}) => {
  const shadows: string[] = [];
  for (let i = 1; i <= depth; i++) {
    shadows.push(`${(i * 0.45).toFixed(1)}px ${(i * 1.15).toFixed(1)}px 0px ${sideColor}`);
  }
  shadows.push(`0px ${depth + 16}px 32px rgba(0,0,0,0.78)`);

  return (
    <div
      style={{
        fontFamily: FONT_CONDENSED,
        fontSize: size,
        fontWeight: 900,
        letterSpacing: "0.04em",
        color: faceColor,
        textTransform: "uppercase",
        textShadow: shadows.join(", "),
        lineHeight: 0.92,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Puffy Transparent Cloud Sprite drifting across 3D map text (exact Article 370 signature parallax!) */
export const DriftingCloud: React.FC<{
  src: string;
  startX: number;
  endX: number;
  y: number;
  width: number;
  opacity?: number;
  durationFrames: number;
  localFrame: number;
}> = ({ src, startX, endX, y, width, opacity = 0.85, durationFrames, localFrame }) => {
  const x = interpolate(localFrame, [0, durationFrames], [startX, endX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        opacity,
        pointerEvents: "none",
        filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.45))",
      }}
    />
  );
};

/** Crimson Horizontal Wipe Bar (exact Article 370 10:26.0 transition into paper article!) */
export const CrimsonBarWipe: React.FC<{ progress: number }> = ({ progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const topPct =
    progress < 0.5
      ? interpolate(progress, [0, 0.5], [100, 0])
      : interpolate(progress, [0.5, 1], [0, -100]);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: `${topPct}%`,
        height: "100%",
        background: "linear-gradient(180deg, #5C0F14 0%, #8C1A22 50%, #4A0B0F 100%)",
        boxShadow: "0 -12px 40px rgba(0,0,0,0.6)",
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
};

/** Tiny Animated Flying Bird Silhouettes (seen crossing Kashmir map in cu_3dtext_doc.jpg!) */
export const BirdFlock: React.FC<{ localFrame: number; baseX: number; baseY: number }> = ({
  localFrame,
  baseX,
  baseY,
}) => {
  return (
    <svg
      width={420}
      height={160}
      viewBox="0 0 420 160"
      style={{ position: "absolute", left: baseX - localFrame * 1.15, top: baseY - localFrame * 0.35, pointerEvents: "none" }}
    >
      {[
        { x: 180, y: 60, s: 1.0, ph: 0 },
        { x: 225, y: 42, s: 0.78, ph: 1.3 },
        { x: 140, y: 84, s: 0.85, ph: 2.5 },
        { x: 268, y: 72, s: 0.65, ph: 0.7 },
        { x: 205, y: 98, s: 0.72, ph: 3.1 },
        { x: 112, y: 54, s: 0.6, ph: 1.9 },
      ].map((b, i) => {
        const flap = Math.sin(localFrame * 0.34 + b.ph) * 7 * b.s;
        return (
          <path
            key={i}
            d={`M ${b.x - 14 * b.s} ${b.y + flap} Q ${b.x - 6 * b.s} ${b.y - 6 * b.s} ${b.x} ${b.y} Q ${b.x + 6 * b.s} ${b.y - 6 * b.s} ${b.x + 14 * b.s} ${b.y + flap}`}
            fill="none"
            stroke="#0A0A0A"
            strokeWidth={2.6 * b.s}
            strokeLinecap="round"
            opacity={0.78}
          />
        );
      })}
    </svg>
  );
};

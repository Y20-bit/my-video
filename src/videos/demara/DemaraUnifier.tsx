import React, { useMemo } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, STEEL_LAMP, clamp01, type HonestyBadgeLabel } from "./theme";

export interface SourceBadgeProps {
  label: HonestyBadgeLabel;
  corner?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  tone?: "dark" | "light";
  opacity?: number;
}

/**
 * Fern-style understated corner honesty badge ("Representative footage",
 * "Archival photo", "Historical reconstruction"). Bare mono type, zero loud box!
 */
export const SourceBadge: React.FC<SourceBadgeProps> = ({
  label,
  corner = "bottom-left",
  tone = "dark",
  opacity = 0.86,
}) => {
  if (!label) return null;
  const pos: React.CSSProperties = {
    position: "absolute",
    ...(corner.includes("top") ? { top: 28 } : { bottom: 26 }),
    ...(corner.includes("left") ? { left: 36 } : { right: 36 }),
  };

  const isLight = tone === "light";

  return (
    <div
      style={{
        ...pos,
        zIndex: 40,
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "4px 10px",
        backgroundColor: isLight ? "rgba(236, 229, 214, 0.72)" : "rgba(22, 30, 39, 0.56)",
        borderLeft: `2px solid ${STEEL_LAMP.brassLamp}`,
        opacity,
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          fontFamily: FONT_MONO,
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: isLight ? STEEL_LAMP.paperInk : STEEL_LAMP.lightInk,
          textShadow: isLight ? "none" : "0 1px 4px rgba(0,0,0,0.45)",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export interface DemaraUnifierProps {
  /** 35mm monochrome grain opacity (default 0.032) */
  grainOpacity?: number;
  /** Gentle mid-key edge vignette (max clamped to 0.30 so luma stays 95-130!) */
  vignetteStrength?: number;
  /** Subtle drifting maritime lamp/haze motes */
  dustCount?: number;
  /** Subtle warm-lamp / cool-steel optical lift wash */
  gradeStrength?: number;
  /** Optional corner honesty tag */
  cornerBadge?: HonestyBadgeLabel;
  cornerBadgeTone?: "dark" | "light";
  /** Disable unifier cleanly on pure #000 black resets */
  suspended?: boolean;
}

interface DustSpec {
  bx: number;
  by: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  freq: number;
  warm: boolean;
}

/**
 * Global Analog Unifier rendered above all engines so Three.js, Flow MP4,
 * 2.5D archival stills, and warm-paper rigs occupy one 35mm optical plane.
 *
 * Calibrated for MID-KEY "Steel & Lamp" (luma 95-130): gentle 0.30 max vignette
 * and 3.2% frame-stepped film grain — NEVER crushes shadows like noir V1/V2!
 */
export const DemaraUnifier: React.FC<DemaraUnifierProps> = ({
  grainOpacity = 0.032,
  vignetteStrength = 0.26,
  dustCount = 10,
  gradeStrength = 0.34,
  cornerBadge,
  cornerBadgeTone = "dark",
  suspended = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const dust = useMemo<DustSpec[]>(() => {
    const out: DustSpec[] = [];
    const n = Math.max(0, Math.min(24, dustCount));
    for (let i = 0; i < n; i++) {
      out.push({
        bx: random(`dem-dx-${i}`) * 1920,
        by: random(`dem-dy-${i}`) * 960,
        vx: 8 + random(`dem-vx-${i}`) * 18,
        vy: -(4 + random(`dem-vy-${i}`) * 12),
        r: 1.0 + random(`dem-r-${i}`) * 1.9,
        phase: random(`dem-ph-${i}`) * Math.PI * 2,
        freq: 0.8 + random(`dem-fr-${i}`) * 0.9,
        warm: random(`dem-wm-${i}`) > 0.45,
      });
    }
    return out;
  }, [dustCount]);

  if (suspended) return null;

  const grainStep = Math.floor((frame / Math.max(1, fps)) * 20);
  const gx = -((grainStep * 83) % 160);
  const gy = -((grainStep * 137) % 110);
  const timeSec = frame / Math.max(1, fps);

  // Strictly cap vignette at 0.30 so mid-key brightness stays in 95-130 target band
  const vig = Math.min(0.3, clamp01(vignetteStrength));
  const grade = clamp01(gradeStrength);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", zIndex: 35 }}>
      {/* Soft warm-brass top-right / cool-overcast bottom-left atmospheric lift */}
      {grade > 0.01 && (
        <AbsoluteFill
          style={{
            background: [
              `radial-gradient(ellipse 65% 58% at 86% 16%, rgba(201, 154, 78, ${(0.075 * grade).toFixed(3)}) 0%, rgba(201, 154, 78, 0) 68%)`,
              `radial-gradient(ellipse 70% 62% at 14% 84%, rgba(144, 185, 203, ${(0.085 * grade).toFixed(3)}) 0%, rgba(144, 185, 203, 0) 70%)`,
            ].join(", "),
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Subtle air motes */}
      {dust.length > 0 && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 1920 960"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: "absolute", inset: 0 }}
        >
          {dust.map((d, i) => {
            const x = (((d.bx + timeSec * d.vx) % 1920) + 1920) % 1920;
            const y = (((d.by + timeSec * d.vy) % 960) + 960) % 960;
            const op = 0.045 + 0.11 * (0.5 + 0.5 * Math.sin(timeSec * d.freq + d.phase));
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={d.r}
                fill={d.warm ? STEEL_LAMP.brassBright : STEEL_LAMP.skyCool}
                opacity={op}
              />
            );
          })}
        </svg>
      )}

      {/* Frame-stepped monochrome 35mm film grain */}
      <Img
        src={staticFile("ai2027/img/film_grain.png")}
        style={{
          position: "absolute",
          left: gx,
          top: gy,
          width: "118%",
          height: "120%",
          objectFit: "cover",
          opacity: grainOpacity,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />

      {/* Gentle optical edge vignette — capped at 0.30 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 92% 88% at 50% 49%, rgba(20, 29, 38, 0) 54%, rgba(20, 29, 38, ${(vig * 0.48).toFixed(3)}) 84%, rgba(16, 23, 31, ${(vig * 0.96).toFixed(3)}) 100%)`,
        }}
      />

      {cornerBadge && (
        <SourceBadge label={cornerBadge} corner="bottom-left" tone={cornerBadgeTone} />
      )}
    </AbsoluteFill>
  );
};

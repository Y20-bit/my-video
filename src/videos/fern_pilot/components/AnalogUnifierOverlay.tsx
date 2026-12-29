import React, { useMemo } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, clamp01 } from "../worldBible";

export interface AnalogUnifierOverlayProps {
  /** Subtle film grain intensity (0.032–0.055 ideal for matte diorama polish) */
  grainOpacity?: number;
  /** Radial vignette edge darkening (0..1) */
  vignetteStrength?: number;
  /** Drifting volumetric dust mote count */
  dustCount?: number;
  /** Ambient cool-teal + tungsten-amber grade lift (prevents dead black void) */
  gradeStrength?: number;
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
 * Global Analog Unifier rendered ABOVE all 4 visual engines so Engine A (Three.js),
 * Engine C (2.5D parallax keyframes), and Engine D (diegetic rigs/phone evidence)
 * share one physical 35mm optical camera space.
 *
 * Reuses `public/ai2027/img/film_grain.png` shifted on a 24 fps cinema cadence.
 */
export const AnalogUnifierOverlay: React.FC<AnalogUnifierOverlayProps> = ({
  grainOpacity = 0.042,
  vignetteStrength = 0.48,
  dustCount = 18,
  gradeStrength = 0.65,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const grainStep = Math.floor((frame / Math.max(1, fps)) * 24);
  const gx = -((grainStep * 97) % 190);
  const gy = -((grainStep * 151) % 140);
  const timeSec = frame / Math.max(1, fps);

  const dust = useMemo<DustSpec[]>(() => {
    const out: DustSpec[] = [];
    const n = Math.max(0, Math.min(48, dustCount));
    for (let i = 0; i < n; i++) {
      out.push({
        bx: random(`fp-dx-${i}`) * 1920,
        by: random(`fp-dy-${i}`) * 1080,
        vx: 8 + random(`fp-vx-${i}`) * 18,
        vy: -(5 + random(`fp-vy-${i}`) * 14),
        r: 1.0 + random(`fp-r-${i}`) * 2.2,
        phase: random(`fp-ph-${i}`) * Math.PI * 2,
        freq: 0.9 + random(`fp-fr-${i}`) * 1.1,
        warm: random(`fp-wm-${i}`) > 0.55,
      });
    }
    return out;
  }, [dustCount]);

  const vig = clamp01(vignetteStrength);
  const grade = clamp01(gradeStrength);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Cool-teal shadow + muted tungsten-amber diagonal wash (uniform grade) */}
      {grade > 0.01 && (
        <AbsoluteFill
          style={{
            background: [
              `radial-gradient(ellipse 68% 58% at 84% 18%, rgba(217, 138, 30, ${(0.075 * grade).toFixed(3)}) 0%, rgba(217, 138, 30, 0) 68%)`,
              `radial-gradient(ellipse 72% 62% at 14% 82%, rgba(91, 143, 168, ${(0.085 * grade).toFixed(3)}) 0%, rgba(91, 143, 168, 0) 70%)`,
              `linear-gradient(180deg, rgba(11, 14, 20, ${(0.08 * grade).toFixed(3)}) 0%, rgba(11, 14, 20, 0) 32%, rgba(11, 14, 20, ${(0.12 * grade).toFixed(3)}) 100%)`,
            ].join(", "),
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Drifting out-of-focus studio dust motes */}
      {dust.length > 0 && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: "absolute", inset: 0 }}
        >
          {dust.map((d, i) => {
            const x = (((d.bx + timeSec * d.vx) % 1920) + 1920) % 1920;
            const y = (((d.by + timeSec * d.vy) % 1080) + 1080) % 1080;
            const op = 0.06 + 0.16 * (0.5 + 0.5 * Math.sin(timeSec * d.freq + d.phase));
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={d.r}
                fill={d.warm ? PALETTE.amberSoft : PALETTE.tealSoft}
                opacity={op}
              />
            );
          })}
        </svg>
      )}

      {/* Subtle shadow-floor tint so shadows sit consistently in #0B0E14 */}
      <AbsoluteFill
        style={{
          backgroundColor: PALETTE.void,
          opacity: 0.06,
          mixBlendMode: "lighten",
        }}
      />

      {/* Stepped 24 fps 35mm monochrome film grain */}
      <Img
        src={staticFile("ai2027/img/film_grain.png")}
        style={{
          position: "absolute",
          left: gx,
          top: gy,
          width: "120%",
          height: "122%",
          objectFit: "cover",
          opacity: grainOpacity,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />

      {/* Optical prime-lens edge vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 84% 78% at 50% 49%, rgba(7, 9, 13, 0) 40%, rgba(7, 9, 13, ${(vig * 0.48).toFixed(3)}) 76%, rgba(7, 9, 13, ${(vig * 0.92).toFixed(3)}) 100%)`,
        }}
      />

      {/* Faint cinema 2.00:1 framing hairline accent (ultra-subtle, no bulky bars) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 2,
          background: "rgba(91, 143, 168, 0.08)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 2,
          background: "rgba(217, 138, 30, 0.06)",
        }}
      />
    </AbsoluteFill>
  );
};

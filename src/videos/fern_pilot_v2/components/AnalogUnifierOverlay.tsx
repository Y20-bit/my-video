import React, { useMemo } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, clamp01 } from "../worldBible";

export interface AnalogUnifierOverlayProps {
  grainOpacity?: number;
  vignetteStrength?: number;
  dustCount?: number;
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
 * Global Analog Unifier rendered ABOVE all visual engines so 3D, 2.5D FX / Flow MP4,
 * and diegetic UI share one physical 35mm optical space. Zero HUD chrome!
 */
export const AnalogUnifierOverlay: React.FC<AnalogUnifierOverlayProps> = ({
  grainOpacity = 0.04,
  vignetteStrength = 0.42,
  dustCount = 14,
  gradeStrength = 0.54,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const grainStep = Math.floor((frame / Math.max(1, fps)) * 24);
  const gx = -((grainStep * 97) % 190);
  const gy = -((grainStep * 151) % 140);
  const timeSec = frame / Math.max(1, fps);

  const dust = useMemo<DustSpec[]>(() => {
    const out: DustSpec[] = [];
    for (let i = 0; i < Math.max(0, Math.min(36, dustCount)); i++) {
      out.push({
        bx: random(`fv2-dx-${i}`) * 1920,
        by: random(`fv2-dy-${i}`) * 1080,
        vx: 10 + random(`fv2-vx-${i}`) * 22,
        vy: -(6 + random(`fv2-vy-${i}`) * 16),
        r: 1.0 + random(`fv2-r-${i}`) * 2.1,
        phase: random(`fv2-ph-${i}`) * Math.PI * 2,
        freq: 0.9 + random(`fv2-fr-${i}`) * 1.1,
        warm: random(`fv2-wm-${i}`) > 0.5,
      });
    }
    return out;
  }, [dustCount]);

  const vig = clamp01(vignetteStrength);
  const grade = clamp01(gradeStrength);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {grade > 0.01 && (
        <AbsoluteFill
          style={{
            background: [
              `radial-gradient(ellipse 68% 58% at 84% 18%, rgba(217, 138, 30, ${(0.068 * grade).toFixed(3)}) 0%, rgba(217, 138, 30, 0) 68%)`,
              `radial-gradient(ellipse 72% 62% at 14% 82%, rgba(91, 143, 168, ${(0.08 * grade).toFixed(3)}) 0%, rgba(91, 143, 168, 0) 70%)`,
            ].join(", "),
            mixBlendMode: "screen",
          }}
        />
      )}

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

      <AbsoluteFill
        style={{
          backgroundColor: PALETTE.void,
          opacity: 0.05,
          mixBlendMode: "lighten",
        }}
      />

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

      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 86% 80% at 50% 49%, rgba(7, 9, 13, 0) 44%, rgba(7, 9, 13, ${(vig * 0.44).toFixed(3)}) 78%, rgba(7, 9, 13, ${(vig * 0.88).toFixed(3)}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

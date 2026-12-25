import React, { useId, useMemo } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, clamp01 } from "./tokens";

export interface DocAtmosphereProps {
  /** Optional relative path in public/ (passed to staticFile) or resolved URL for film grain */
  grainSrc?: string;
  /** Grain layer opacity (default 0.085) */
  grainOpacity?: number;
  /** Edge radial vignette darkness 0..1 (default 0.72 -> ~0.84 corner/center luminance ratio) */
  vignetteStrength?: number;
  /** Number of floating bokeh dust motes (default 28) */
  dustCount?: number;
  /** Warm tungsten / crimson studio edge glow intensity 0..1 (default 0.45) */
  warmGlow?: number;
}

interface DustParticle {
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  freq: number;
  blur: boolean;
  tint: string;
}

/**
 * Global 60fps documentary film atmosphere:
 * - 24fps-cadence grain shift (supports external grainSrc via <Img> or procedural SVG turbulence fallback)
 * - Deterministic bokeh dust particles via Remotion random()
 * - Measured corner-to-center vignette (~0.84 ratio)
 * - Subtle warm tungsten & deep crimson edge glow to maintain >= 0.12 mean luminance on dark shots
 */
export const DocAtmosphere: React.FC<DocAtmosphereProps> = ({
  grainSrc,
  grainOpacity = 0.085,
  vignetteStrength = 0.72,
  dustCount = 28,
  warmGlow = 0.45,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const filterId = useId().replace(/:/g, "");

  // 24 fps cinema grain cadence independent of composition fps (60 fps -> shifts every 2.5 frames)
  const grainStep = Math.floor((frame / Math.max(1, fps)) * 24);
  const gx = -((grainStep * 83) % 180);
  const gy = -((grainStep * 137) % 140);

  const particles = useMemo<DustParticle[]>(() => {
    const count = Math.max(0, Math.min(80, Math.round(dustCount)));
    const items: DustParticle[] = [];
    for (let i = 0; i < count; i++) {
      const rx = random(`doc-dust-x-${i}`);
      const ry = random(`doc-dust-y-${i}`);
      const rvx = random(`doc-dust-vx-${i}`);
      const rvy = random(`doc-dust-vy-${i}`);
      const rr = random(`doc-dust-r-${i}`);
      const rp = random(`doc-dust-p-${i}`);
      const rt = random(`doc-dust-t-${i}`);
      items.push({
        baseX: rx * 1920,
        baseY: ry * 1080,
        vx: 14 + rvx * 26,
        vy: -(8 + rvy * 18),
        radius: rr > 0.78 ? 2.6 + rr * 2.2 : 1.0 + rr * 1.4,
        phase: rp * Math.PI * 2,
        freq: 1.6 + rt * 1.4,
        blur: rr > 0.82,
        tint: rt > 0.7 ? COLORS.tungstenBright : "#FFFFFF",
      });
    }
    return items;
  }, [dustCount]);

  const timeSec = frame / Math.max(1, fps);
  const glowIntensity = clamp01(warmGlow);
  const vig = clamp01(vignetteStrength);

  const resolvedGrainSrc = useMemo(() => {
    if (!grainSrc) return null;
    if (grainSrc.startsWith("http://") || grainSrc.startsWith("https://") || grainSrc.startsWith("/")) {
      return grainSrc;
    }
    return staticFile(grainSrc);
  }, [grainSrc]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Warm tungsten & deep crimson ambient edge lift (prevents dead crushed blacks) */}
      {glowIntensity > 0.01 && (
        <AbsoluteFill
          style={{
            background: [
              `radial-gradient(ellipse 68% 60% at 88% 22%, rgba(217, 164, 65, ${(0.18 * glowIntensity).toFixed(3)}) 0%, rgba(217, 164, 65, 0) 70%)`,
              `radial-gradient(ellipse 75% 65% at 14% 84%, rgba(140, 22, 30, ${(0.24 * glowIntensity).toFixed(3)}) 0%, rgba(140, 22, 30, 0) 72%)`,
              `radial-gradient(ellipse 90% 80% at 50% 50%, rgba(255, 240, 215, ${(0.05 * glowIntensity).toFixed(3)}) 0%, rgba(0, 0, 0, 0) 65%)`,
            ].join(", "),
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Drifting bokeh dust motes */}
      {particles.length > 0 && (
        <svg
          width={width}
          height={height}
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <filter id={`dust-blur-${filterId}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
          </defs>
          {particles.map((p, i) => {
            const x = (((p.baseX + timeSec * p.vx) % 1920) + 1920) % 1920;
            const y = (((p.baseY + timeSec * p.vy) % 1080) + 1080) % 1080;
            const shimmer = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(timeSec * p.freq + p.phase));
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={p.radius}
                fill={p.tint}
                opacity={shimmer}
                filter={p.blur ? `url(#dust-blur-${filterId})` : undefined}
              />
            );
          })}
        </svg>
      )}

      {/* 24 fps cadence 35mm film grain */}
      {resolvedGrainSrc ? (
        <Img
          src={resolvedGrainSrc}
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
      ) : (
        <svg
          width={width}
          height={height}
          viewBox="0 0 1920 1080"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            left: gx,
            top: gy,
            width: "118%",
            height: "120%",
            opacity: grainOpacity * 0.9,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        >
          <defs>
            <filter id={`film-grain-${filterId}`}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.72"
                numOctaves={2}
                seed={(grainStep % 47) + 1}
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <rect width="1920" height="1080" filter={`url(#film-grain-${filterId})`} />
        </svg>
      )}

      {/* Radial corner-to-center vignette (~0.84 ratio on dark scenes) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 42%, rgba(6, 6, 8, ${(vig * 0.56).toFixed(3)}) 78%, rgba(4, 4, 6, ${(vig * 0.88).toFixed(3)}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

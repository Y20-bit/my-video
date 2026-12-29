import React, { useMemo } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import {
  FONT_MONO,
  PALETTE,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
} from "../worldBible";

export type ParallaxMove =
  | "push_in"
  | "pull_out"
  | "pan_left"
  | "pan_right"
  | "drift_up";

export interface CalloutSpec {
  /** Monospace uppercase micro-label (1–4 words) */
  label: string;
  /** Optional tiny sub-label */
  sublabel?: string;
  /** Normalized anchor coordinates [0..1] on the target subject */
  anchorX: number;
  anchorY: number;
  /** Label offset in px relative to anchor */
  dx?: number;
  dy?: number;
  /** Accent dot color */
  accent?: string;
}

export interface DioramaParallax25DProps {
  /** Path relative to public/ (e.g., "fern_pilot/frames/fern_01.png") */
  src: string;
  localFrame: number;
  durationFrames: number;
  move?: ParallaxMove;
  /** Optional CSS filter grade override (default blends smoothly into Cold Case Silicon) */
  filter?: string;
  /** Optional subtle world-space callout tag with hairline leader */
  callout?: CalloutSpec;
  /** Optional spotlight warm/cool center X (0..1) drifting subtly */
  spotStartX?: number;
  spotEndX?: number;
  spotY?: number;
  spotTint?: "amber" | "teal" | "crimson";
}

/**
 * Engine C: 2.5D Multi-Plane Parallax Diorama Wrapper for Nano Banana Keyframes.
 * Zero WebGL overhead — silky CPU-rendered CSS 3D perspective glide + drifting
 * spotlight + multi-depth atmospheric dust motes + optional world-space callout.
 */
export const DioramaParallax25D: React.FC<DioramaParallax25DProps> = ({
  src,
  localFrame,
  durationFrames,
  move = "push_in",
  filter = "brightness(0.92) contrast(1.06) saturate(0.88)",
  callout,
  spotStartX = 0.38,
  spotEndX = 0.62,
  spotY = 0.4,
  spotTint = "amber",
}) => {
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = easeInOutCubic(t);

  // Overscan keeps edges cleanly framed during subtle 3D parallax
  let scale = 1.07;
  let tx = 0;
  let ty = 0;
  let rotY = 0;
  let rotX = 0;

  switch (move) {
    case "push_in":
      scale = 1.05 + e * 0.085;
      tx = (0.5 - e) * 14;
      ty = (0.5 - e) * 8;
      rotY = (e - 0.5) * 1.4;
      break;
    case "pull_out":
      scale = 1.13 - e * 0.075;
      tx = (e - 0.5) * 12;
      ty = (e - 0.5) * 6;
      rotY = (0.5 - e) * 1.4;
      break;
    case "pan_left":
      scale = 1.11 + e * 0.02;
      tx = 34 - e * 68;
      rotY = 1.6 - e * 3.2;
      break;
    case "pan_right":
      scale = 1.11 + e * 0.02;
      tx = -34 + e * 68;
      rotY = -1.6 + e * 3.2;
      break;
    case "drift_up":
      scale = 1.1 + e * 0.03;
      ty = 26 - e * 52;
      rotX = -1.2 + e * 2.4;
      break;
  }

  const motes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 16; i++) {
      arr.push({
        x: random(`dp-x-${src}-${i}`) * 1920,
        y: random(`dp-y-${src}-${i}`) * 1080,
        zFactor: 1.4 + random(`dp-z-${src}-${i}`) * 1.6,
        r: 1.2 + random(`dp-r-${src}-${i}`) * 2.4,
        phase: random(`dp-p-${src}-${i}`) * Math.PI * 2,
      });
    }
    return arr;
  }, [src]);

  const spotX = (spotStartX + (spotEndX - spotStartX) * e) * 100;
  const spotColor =
    spotTint === "crimson"
      ? "rgba(184, 38, 46, 0.14)"
      : spotTint === "teal"
        ? "rgba(91, 143, 168, 0.15)"
        : "rgba(217, 138, 30, 0.14)";

  // Callout animation
  const calloutProg = easeOutCubic(clamp01((localFrame - 14) / 18));
  const ax = callout ? callout.anchorX * 1920 : 0;
  const ay = callout ? callout.anchorY * 1080 : 0;
  const dx = callout?.dx ?? 120;
  const dy = callout?.dy ?? -78;
  const dotColor = callout?.accent ?? PALETTE.amber;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        overflow: "hidden",
        perspective: 1400,
      }}
    >
      {/* Background image layer with silky 2.5D transform */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateY(${rotY.toFixed(3)}deg) rotateX(${rotX.toFixed(3)}deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter,
          }}
        />
      </AbsoluteFill>

      {/* Subtle moving practical spotlight / volumetric drift */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 46% 52% at ${spotX.toFixed(1)}% ${(spotY * 100).toFixed(1)}%, ${spotColor} 0%, rgba(11, 14, 20, 0) 70%)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Mid/Foreground parallax dust motes moving slightly faster than image plane */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {motes.map((m, i) => {
          const px = (((m.x + tx * m.zFactor + localFrame * 0.25 * m.zFactor) % 1920) + 1920) % 1920;
          const py = (((m.y + ty * m.zFactor - localFrame * 0.14 * m.zFactor) % 1080) + 1080) % 1080;
          const op = 0.08 + 0.18 * (0.5 + 0.5 * Math.sin(localFrame * 0.05 + m.phase));
          return <circle key={i} cx={px} cy={py} r={m.r} fill={PALETTE.amberSoft} opacity={op} />;
        })}
      </svg>

      {/* Optional world-space monospace callout tag with hairline leader */}
      {callout && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: calloutProg,
          }}
        >
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            <circle cx={ax} cy={ay} r={5.5} fill={dotColor} />
            <circle
              cx={ax}
              cy={ay}
              r={13 + (1 - calloutProg) * 14}
              fill="none"
              stroke={dotColor}
              strokeWidth={1.5}
              opacity={0.55}
            />
            <polyline
              points={`${ax},${ay} ${ax + dx * 0.65},${ay + dy} ${ax + dx},${ay + dy}`}
              fill="none"
              stroke="rgba(232, 227, 217, 0.72)"
              strokeWidth={1.4}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              left: dx >= 0 ? ax + dx + 10 : undefined,
              right: dx < 0 ? 1920 - (ax + dx - 10) : undefined,
              top: ay + dy - 16,
              transform: `translateY(${((1 - calloutProg) * 8).toFixed(1)}px)`,
              backgroundColor: "rgba(11, 14, 20, 0.76)",
              borderLeft: dx >= 0 ? `2px solid ${dotColor}` : undefined,
              borderRight: dx < 0 ? `2px solid ${dotColor}` : undefined,
              padding: "6px 14px",
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: PALETTE.paperInk,
                whiteSpace: "nowrap",
              }}
            >
              {callout.label}
            </div>
            {callout.sublabel && (
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  letterSpacing: "0.12em",
                  color: PALETTE.mutedInk,
                  marginTop: 2,
                  whiteSpace: "nowrap",
                }}
              >
                {callout.sublabel}
              </div>
            )}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

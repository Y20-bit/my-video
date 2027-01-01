import React from "react";
import { AbsoluteFill } from "remotion";
import {
  FONT_MONO,
  FONT_SERIF,
  PALETTE,
  clamp01,
  lerp,
  seg,
} from "../worldBible";
import {
  EXPO_IN_EXIT,
  EXPO_OUT_SETTLE,
  HEAVY_CINEMA_DRIFT,
  cameraBreath,
} from "../motionCurves";

export interface DiegeticChapterTitleProps {
  mode: "hidden_reasoning" | "year_2027";
  localFrame: number;
  durationFrames: number;
}

/**
 * Engine D V2: Unified Energized Title Sequence (`b010` -> `b011`).
 * Fixes V1 back-to-back dead black void titles:
 *  - Continuous sweeping volumetric amber/slate shafts spanning BOTH beats
 *  - Architectural hairline horizon reticle drifting & tightening smoothly
 *  - Rack-in optical blur snap + forceful `2027` impact scale punch synced to the 27.05s impact hit!
 */
export const DiegeticChapterTitle: React.FC<DiegeticChapterTitleProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const isYear = mode === "year_2027";
  const breath = cameraBreath(localFrame, isYear ? 2027 : 1010);

  // Continuous global phase across b010 (108f) -> b011 (132f)
  const globalF = isYear ? 108 + localFrame : localFrame;
  const lightPosPct = lerp(18, 86, clamp01(globalF / 240));

  // Crisp arrival snap AFTER b010's 6-frame black shutter blink (f1446..f1452) + continuous Z-push!
  const enter = EXPO_OUT_SETTLE(clamp01((isYear ? localFrame : Math.max(0, localFrame - 6)) / 18));
  const exitZoom = isYear ? EXPO_IN_EXIT(clamp01((localFrame - (safeDur - 14)) / 14)) * 0.28 : 0;
  // Sync impact punch near 27.05s = frame 1623 -> localFrame 69 inside b011 (startFrame 1554)!
  const impactBump = isYear
    ? Math.max(0, 1 - Math.abs(localFrame - 69) / 14) * 0.08
    : 0;
  const scale = isYear
    ? lerp(1.24, 1.0, enter) + HEAVY_CINEMA_DRIFT(t) * 0.1 + impactBump + exitZoom
    : lerp(1.18, 1.0, enter) + HEAVY_CINEMA_DRIFT(t) * 0.09;
  const blurIn = (1 - enter) * 10;
  const tracking = isYear ? lerp(0.24, 0.06, enter) : lerp(0.16, 0.075, enter);
  const glowPulse = 0.65 + 0.35 * Math.sin(globalF * 0.12);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Rich volumetric layered obsidian-amber/crimson backdrop (zero flat #000 void!) */}
      <AbsoluteFill
        style={{
          background: isYear
            ? [
                `radial-gradient(ellipse 72% 62% at ${lightPosPct.toFixed(1)}% 46%, rgba(217, 138, 30, ${(0.28 + impactBump * 1.4).toFixed(3)}) 0%, rgba(217, 138, 30, 0.06) 44%, rgba(11, 14, 20, 0) 76%)`,
                `radial-gradient(ellipse 92% 52% at 50% 92%, rgba(91, 143, 168, 0.22) 0%, rgba(11, 14, 20, 0) 72%)`,
                `linear-gradient(180deg, #101621 0%, ${PALETTE.void} 55%, #161E2C 100%)`,
              ].join(", ")
            : [
                `radial-gradient(ellipse 66% 54% at ${lightPosPct.toFixed(1)}% 48%, rgba(217, 138, 30, 0.18) 0%, rgba(184, 38, 46, 0.16) 36%, rgba(11, 14, 20, 0) 74%)`,
                `radial-gradient(ellipse 80% 58% at 24% 22%, rgba(91, 143, 168, 0.18) 0%, rgba(11, 14, 20, 0) 70%)`,
                `linear-gradient(180deg, #111824 0%, ${PALETTE.void} 100%)`,
              ].join(", "),
        }}
      />

      {/* Sweeping diagonal volumetric light beam grazing serif edges */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(108deg, transparent 22%, rgba(255, 226, 168, 0.11) 42%, rgba(242, 196, 120, 0.03) 54%, transparent 72%)",
          transform: `translateX(${lerp(-420, 420, clamp01(globalF / 240)).toFixed(1)}px) rotate(-4deg) scale(1.3)`,
          pointerEvents: "none",
          mixBlendMode: "screen",
        }}
      />

      {/* Subtle architectural reticle / aperture ring breathing behind numeral */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.24 }}
      >
        <circle
          cx={960}
          cy={540}
          r={isYear ? 280 + t * 50 : 210 + t * 35}
          fill="none"
          stroke={isYear ? PALETTE.amberSoft : PALETTE.tealSoft}
          strokeWidth={1.2}
          strokeDasharray="16 14"
          transform={`rotate(${(globalF * 0.18).toFixed(1)} 960 540)`}
        />
        <line x1={180} y1={540} x2={720} y2={540} stroke="rgba(234,229,220,0.34)" strokeWidth={1} />
        <line x1={1200} y1={540} x2={1740} y2={540} stroke="rgba(234,229,220,0.34)" strokeWidth={1} />
      </svg>

      {/* Center Minimal Serif Title Block */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          textAlign: "center",
          transform: `translate3d(${breath.x.toFixed(1)}px, ${breath.y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
          filter: blurIn > 0.35 ? `blur(${blurIn.toFixed(1)}px)` : undefined,
          opacity: clamp01(enter * 1.45),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            marginBottom: isYear ? 16 : 22,
          }}
        >
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: isYear ? PALETTE.amberBright : PALETTE.crimsonGlow,
              opacity: glowPulse,
              boxShadow: `0 0 14px ${isYear ? PALETTE.amber : PALETTE.crimsonGlow}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.26em",
              color: isYear ? PALETTE.amberSoft : PALETTE.mutedInk,
            }}
          >
            {isYear ? "CHAPTER I  ·  THE QUESTION" : "OBSERVATION LOG  ·  00:21"}
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: isYear ? 236 : 114,
            fontWeight: 700,
            letterSpacing: `${tracking.toFixed(3)}em`,
            color: PALETTE.paperInk,
            lineHeight: 0.96,
            textShadow: isYear
              ? `0 20px 68px rgba(0,0,0,0.85), 0 0 ${(26 + impactBump * 220).toFixed(0)}px rgba(217,138,30,0.32)`
              : "0 18px 60px rgba(0,0,0,0.82)",
          }}
        >
          {isYear ? "2027" : "HIDDEN REASONING"}
        </div>

        {/* Animated hairline accent rule sweeping outward */}
        <div
          style={{
            width: `${(EXPO_OUT_SETTLE(seg(localFrame, 2, 22)) * (isYear ? 360 : 540)).toFixed(1)}px`,
            height: 2.5,
            backgroundColor: isYear ? PALETTE.amber : PALETTE.crimsonGlow,
            margin: "26px auto 0 auto",
            opacity: 0.9,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

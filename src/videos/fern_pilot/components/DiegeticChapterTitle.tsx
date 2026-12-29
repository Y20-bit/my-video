import React from "react";
import { AbsoluteFill } from "remotion";
import {
  FONT_MONO,
  FONT_SERIF,
  PALETTE,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  seg,
} from "../worldBible";

export interface DiegeticChapterTitleProps {
  mode: "hidden_reasoning" | "year_2027";
  localFrame: number;
  durationFrames: number;
}

/**
 * Engine D: Minimal serif chapter intertitle floating over atmospheric
 * Cold Case Silicon volumetric haze — NEVER a flat pure-black void!
 */
export const DiegeticChapterTitle: React.FC<DiegeticChapterTitleProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const enter = easeOutCubic(seg(localFrame, 0, 18));
  const scale = mode === "year_2027" ? 0.96 + easeInOutCubic(t) * 0.08 : 0.985 + t * 0.04;
  const tracking = mode === "year_2027" ? 0.12 - enter * 0.04 : 0.08;
  const pulse = 0.6 + 0.4 * Math.sin(localFrame * 0.14);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Rich atmospheric haze layers (never flat #000 void) */}
      <AbsoluteFill
        style={{
          background:
            mode === "year_2027"
              ? [
                  `radial-gradient(ellipse 68% 58% at 50% ${46 + t * 4}%, rgba(217, 138, 30, 0.19) 0%, rgba(217, 138, 30, 0.04) 44%, rgba(11, 14, 20, 0) 74%)`,
                  `radial-gradient(ellipse 90% 48% at 50% 92%, rgba(91, 143, 168, 0.16) 0%, rgba(11, 14, 20, 0) 70%)`,
                  `linear-gradient(180deg, #0D121A 0%, ${PALETTE.void} 55%, #121824 100%)`,
                ].join(", ")
              : [
                  `radial-gradient(ellipse 60% 48% at 50% 50%, rgba(184, 38, 46, 0.16) 0%, rgba(11, 14, 20, 0) 72%)`,
                  `radial-gradient(ellipse 75% 55% at 28% 24%, rgba(91, 143, 168, 0.12) 0%, rgba(11, 14, 20, 0) 70%)`,
                  `linear-gradient(180deg, #0E131B 0%, ${PALETTE.void} 100%)`,
                ].join(", "),
        }}
      />

      {/* Subtle vertical volumetric fog shafts behind typography */}
      <AbsoluteFill
        style={{
          background:
            mode === "year_2027"
              ? "linear-gradient(108deg, transparent 28%, rgba(242, 210, 162, 0.055) 45%, rgba(242, 210, 162, 0.015) 55%, transparent 72%)"
              : "linear-gradient(100deg, transparent 32%, rgba(185, 212, 236, 0.045) 48%, transparent 64%)",
          transform: `translateX(${((t - 0.5) * 60).toFixed(1)}px)`,
          pointerEvents: "none",
        }}
      />

      {/* Architectural hairline horizon grid (faint blueprint texture) */}
      <div
        style={{
          position: "absolute",
          left: "12%",
          right: "12%",
          top: "50%",
          height: 1,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(232,227,217,0.16) 25%, rgba(232,227,217,0.03) 50%, rgba(232,227,217,0.16) 75%, transparent 100%)",
        }}
      />

      {/* Center Minimal Serif Title Block */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          textAlign: "center",
          transform: `scale(${scale.toFixed(4)})`,
          opacity: enter,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            marginBottom: mode === "year_2027" ? 18 : 22,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: mode === "year_2027" ? PALETTE.amber : PALETTE.crimsonGlow,
              opacity: pulse,
              boxShadow: `0 0 12px ${mode === "year_2027" ? PALETTE.amber : PALETTE.crimsonGlow}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              letterSpacing: "0.26em",
              color: mode === "year_2027" ? PALETTE.amberSoft : PALETTE.mutedInk,
            }}
          >
            {mode === "year_2027" ? "CHAPTER I  ·  THE QUESTION" : "OBSERVATION LOG  ·  00:21"}
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: mode === "year_2027" ? 210 : 108,
            fontWeight: 700,
            letterSpacing: `${tracking.toFixed(3)}em`,
            color: PALETTE.paperInk,
            lineHeight: 0.98,
            textShadow: "0 18px 60px rgba(0,0,0,0.8)",
          }}
        >
          {mode === "year_2027" ? "2027" : "HIDDEN REASONING"}
        </div>

        {/* Hairline underline sweep */}
        <div
          style={{
            width: `${(enter * (mode === "year_2027" ? 320 : 480)).toFixed(1)}px`,
            height: 2,
            backgroundColor: mode === "year_2027" ? PALETTE.amber : PALETTE.crimson,
            margin: "26px auto 0 auto",
            opacity: 0.85,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

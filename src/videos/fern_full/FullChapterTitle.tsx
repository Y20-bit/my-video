import React from "react";
import { AbsoluteFill } from "remotion";
import {
  EXPO_IN_EXIT,
  EXPO_OUT_SETTLE,
  HEAVY_CINEMA_DRIFT,
  cameraBreath,
} from "../fern_pilot_v2/motionCurves";
import { FONT_MONO, FONT_SERIF, PALETTE, clamp01, lerp, seg } from "../fern_pilot_v2/worldBible";
import { FERN_FULL_FPS, type InternalStateShift } from "./fullBeats";

export interface FullChapterTitleProps {
  kicker?: string;
  main: string;
  sub?: string;
  accent?: string;
  seed: number;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}

/**
 * Cold Case Silicon void-stage intertitle card for all 24 Act 2–8 chapter beats.
 * Matches Pilot V2 `DiegeticChapterTitle` visual language (obsidian-slate glow,
 * sweeping volumetric beam, rotating hairline aperture ring, optical blur settle).
 */
export const FullChapterTitle: React.FC<FullChapterTitleProps> = ({
  kicker,
  main,
  sub,
  accent = PALETTE.amber,
  seed,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const breath = cameraBreath(localFrame, seed);
  const isCrimson = accent.toUpperCase() === PALETTE.crimson.toUpperCase();

  const enter = EXPO_OUT_SETTLE(clamp01(localFrame / 16));
  const exit = EXPO_IN_EXIT(clamp01((localFrame - (safeDur - 12)) / 12));

  let pulseBoost = 0;
  if (internalStateShifts && internalStateShifts.length > 0) {
    for (const sh of internalStateShifts) {
      const shLocal = (sh.atSec - beatStartSec) * FERN_FULL_FPS;
      const dist = Math.abs(localFrame - shLocal);
      if (dist < 28) {
        pulseBoost = Math.max(pulseBoost, (1 - dist / 28) * 0.08);
      }
    }
  }

  const scale = lerp(1.18, 1.0, enter) + HEAVY_CINEMA_DRIFT(t) * 0.07 + pulseBoost + exit * 0.09;
  const blurIn = (1 - enter) * 8.5;
  const lightPosPct = lerp(22, 80, t);

  // Adaptive sizing so both short punches ("2027") and longer stamps ("LEAST TERRIFYING") never clip!
  const charLen = main.length;
  const fontSize =
    charLen <= 6 ? 196 : charLen <= 10 ? 152 : charLen <= 14 ? 124 : 104;
  const tracking = charLen <= 6 ? 0.06 : 0.035;

  const dotRgb = isCrimson ? "224, 72, 80" : "217, 138, 30";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(ellipse 68% 58% at ${lightPosPct.toFixed(1)}% 48%, rgba(${dotRgb}, ${(0.22 + pulseBoost * 1.4).toFixed(3)}) 0%, rgba(${dotRgb}, 0.04) 46%, rgba(11,14,20,0) 76%)`,
            "radial-gradient(ellipse 86% 52% at 50% 90%, rgba(91,143,168,0.18) 0%, rgba(11,14,20,0) 72%)",
            `linear-gradient(180deg, #101621 0%, ${PALETTE.void} 55%, #151C29 100%)`,
          ].join(", "),
        }}
      />

      {/* Sweeping diagonal volumetric beam */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(108deg, transparent 22%, rgba(255,226,168,0.095) 42%, rgba(242,196,120,0.025) 54%, transparent 72%)",
          transform: `translateX(${lerp(-380, 380, t).toFixed(1)}px) rotate(-4deg) scale(1.3)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Hairline architectural aperture reticle */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: 0.22 + pulseBoost * 1.5, pointerEvents: "none" }}
      >
        <circle
          cx={960}
          cy={540}
          r={240 + t * 44}
          fill="none"
          stroke={isCrimson ? PALETTE.crimsonGlow : PALETTE.amberSoft}
          strokeWidth={1.3}
          strokeDasharray="16 14"
          transform={`rotate(${((localFrame + seed * 37) * 0.16).toFixed(1)} 960 540)`}
        />
        <line x1={160} y1={540} x2={640} y2={540} stroke="rgba(234,229,220,0.28)" strokeWidth={1} />
        <line x1={1280} y1={540} x2={1760} y2={540} stroke="rgba(234,229,220,0.28)" strokeWidth={1} />
      </svg>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          textAlign: "center",
          padding: "0 120px",
          transform: `translate3d(${breath.x.toFixed(1)}px, ${breath.y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
          filter: blurIn > 0.35 ? `blur(${blurIn.toFixed(1)}px)` : undefined,
          opacity: clamp01(enter * 1.45),
        }}
      >
        {kicker && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: isCrimson ? PALETTE.crimsonGlow : PALETTE.amber,
                boxShadow: `0 0 12px ${isCrimson ? PALETTE.crimsonGlow : PALETTE.amber}`,
              }}
            />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: "0.24em",
                color: isCrimson ? "#FF9CA0" : PALETTE.amberSoft,
                textTransform: "uppercase",
              }}
            >
              {kicker}
            </span>
          </div>
        )}

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize,
            fontWeight: 700,
            letterSpacing: `${tracking.toFixed(3)}em`,
            color: PALETTE.paperInk,
            lineHeight: 0.98,
            textShadow: `0 18px 60px rgba(0,0,0,0.84)`,
            whiteSpace: "nowrap",
          }}
        >
          {main}
        </div>

        <div
          style={{
            width: `${(EXPO_OUT_SETTLE(seg(localFrame, 2, 20)) * (charLen <= 6 ? 280 : 480)).toFixed(1)}px`,
            height: 3.5,
            backgroundColor: isCrimson ? PALETTE.crimsonGlow : PALETTE.amber,
            margin: "24px auto 0 auto",
          }}
        />

        {sub && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 21,
              fontWeight: 600,
              letterSpacing: "0.2em",
              color: PALETTE.mutedInk,
              marginTop: 22,
              textTransform: "uppercase",
              opacity: EXPO_OUT_SETTLE(seg(localFrame, 8, 22)),
            }}
          >
            {sub}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { EXPO_OUT_SETTLE, HEAVY_CINEMA_DRIFT } from "../fern_pilot_v2/motionCurves";
import { FONT_MONO, FONT_SERIF, PALETTE, clamp01, lerp, seg } from "../fern_pilot_v2/worldBible";
import { FERN_FULL_FPS, type InternalStateShift } from "./fullBeats";

export interface SoundbiteFrameProps {
  src: string;
  speaker: string;
  sourceLabel?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}

/**
 * Cold Case Silicon archival frame for all 6 exact English soundbites.
 * Plays muted at exact 1.0x from frame 0 so lip-sync locks ±0ms to `mix.wav`.
 * Clean lower-left speaker ID (mobile-readable >= 18px mono / 30px serif, zero chyron box!).
 */
export const SoundbiteFrame: React.FC<SoundbiteFrameProps> = ({
  src,
  speaker,
  sourceLabel,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);

  let shiftZoom = 0;
  if (internalStateShifts && internalStateShifts.length > 0) {
    for (const sh of internalStateShifts) {
      const shLocal = (sh.atSec - beatStartSec) * FERN_FULL_FPS;
      if (localFrame >= shLocal) {
        shiftZoom += EXPO_OUT_SETTLE(clamp01((localFrame - shLocal) / 24)) * 0.045;
      }
    }
  }

  const sc = lerp(1.0, 1.036, HEAVY_CINEMA_DRIFT(t)) + shiftZoom;
  const idEnter = EXPO_OUT_SETTLE(seg(localFrame, 6, 20));
  const idFade = 1 - clamp01((localFrame - (safeDur - 12)) / 12);
  const idOp = idEnter * idFade;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${sc.toFixed(4)})`,
          transformOrigin: "50% 42%",
        }}
      >
        <OffthreadVideo
          src={staticFile(src)}
          muted
          startFrom={0}
          playbackRate={1}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.95) contrast(1.07) saturate(0.88)",
          }}
        />
      </AbsoluteFill>

      {/* Soft cinematic lower-third darkening scrim (no hard chyron box!) */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(7,9,13,0.22) 0%, rgba(7,9,13,0.0) 22%, rgba(7,9,13,0.0) 58%, rgba(7,9,13,0.72) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Minimalist Cold Case Silicon speaker ID */}
      <div
        style={{
          position: "absolute",
          left: 84,
          bottom: 72,
          display: "flex",
          flexDirection: "column",
          gap: 6,
          paddingLeft: 20,
          borderLeft: `4px solid ${PALETTE.amber}`,
          opacity: idOp,
          transform: `translateX(${((1 - idEnter) * -18).toFixed(1)}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 34,
            fontWeight: 700,
            color: PALETTE.paperInk,
            letterSpacing: "-0.005em",
            textShadow: "0 4px 18px rgba(0,0,0,0.92)",
            lineHeight: 1.12,
          }}
        >
          {speaker}
        </div>
        {sourceLabel && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: PALETTE.amberSoft,
              textShadow: "0 2px 10px rgba(0,0,0,0.95)",
              textTransform: "uppercase",
            }}
          >
            {sourceLabel}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

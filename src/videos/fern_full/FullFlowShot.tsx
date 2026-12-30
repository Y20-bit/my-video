import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  EXPO_OUT_SETTLE,
  type CameraVerb,
  type TransitionVector,
  evaluateCameraVerb,
} from "../fern_pilot_v2/motionCurves";
import { FONT_MONO, FONT_SERIF, PALETTE, clamp01, seg } from "../fern_pilot_v2/worldBible";
import { FERN_FULL_FPS, type InternalStateShift, safePlaybackRate } from "./fullBeats";

export interface FullFlowShotProps {
  src: string;
  startSec?: number;
  grade?: "noir_evidence" | "editorial_screen";
  cameraVerb: CameraVerb;
  entryVec?: TransitionVector;
  exitVec?: TransitionVector;
  seed: number;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
  stamp?: string;
  /** Brief wake-in from Pilot V2 endFade on b020 only */
  wakeInFrames?: number;
}

/**
 * Wraps Flow `ff_01..ff_30` & clean real-proof MP4 clips in kinetic speed-ramped
 * camera motion matching Pilot V2 (`EXPO_OUT_SETTLE` / `WHIP_IN_OUT` / `cameraBreath`),
 * Cold Case Silicon grade, dynamic `internalStateShifts` punch-ins when > 5s,
 * and EOF-safe gentle `playbackRate` clamping. ZERO corner HUD chrome!
 */
export const FullFlowShot: React.FC<FullFlowShotProps> = ({
  src,
  startSec = 0,
  grade = "noir_evidence",
  cameraVerb,
  entryVec = "none",
  exitVec = "none",
  seed,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
  stamp,
  wakeInFrames = 0,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const cam = evaluateCameraVerb(cameraVerb, localFrame, safeDur, seed, entryVec, exitVec);

  // Subtle editorial framing punch-in at each internalStateShift (prevents static > 5s holds!)
  let shiftScaleAdd = 0;
  let shiftTx = 0;
  let shiftTy = 0;
  if (internalStateShifts && internalStateShifts.length > 0) {
    internalStateShifts.forEach((sh, idx) => {
      const shLocal = (sh.atSec - beatStartSec) * FERN_FULL_FPS;
      if (localFrame >= shLocal) {
        const u = EXPO_OUT_SETTLE(clamp01((localFrame - shLocal) / 18));
        shiftScaleAdd += u * 0.085;
        shiftTx += u * (idx % 2 === 0 ? -24 : 26);
        shiftTy += u * (idx % 2 === 0 ? -12 : 10);
      }
    });
  }

  // Clamp total scale so transforms never expose dark edges even with Dutch cant
  const finalTx = cam.tx * 0.52 + shiftTx;
  const finalTy = cam.ty * 0.52 + shiftTy;
  const minSafeScale =
    1.03 + Math.max(Math.abs(finalTx) / 960, Math.abs(finalTy) / 540) + Math.abs(cam.rollDeg) * 0.022;
  const finalScale = Math.max(minSafeScale, Math.min(1.38, cam.scale * 0.94 + shiftScaleAdd));

  const filterBase =
    grade === "editorial_screen"
      ? "brightness(0.95) contrast(1.06) saturate(0.94)"
      : "brightness(0.91) contrast(1.08) saturate(0.84) hue-rotate(-3deg)";
  const videoFilter =
    cam.opticalBlurPx > 0.5
      ? `${filterBase} blur(${Math.min(6.5, cam.opticalBlurPx * 0.72).toFixed(1)}px)`
      : filterBase;

  const startFromFrames = Math.max(0, Math.round(startSec * FERN_FULL_FPS));
  const playbackRate = safePlaybackRate(src, startSec, safeDur);

  const wakeOp = wakeInFrames > 0 ? EXPO_OUT_SETTLE(clamp01(localFrame / wakeInFrames)) : 1;

  // Bare amber/crimson editorial stamp (<= 3 words) with subtle radial scrim so it reads on bright frames
  const stampEnter = stamp ? EXPO_OUT_SETTLE(seg(localFrame, 10, 26)) : 0;
  const stampFadeOut = stamp
    ? 1 - clamp01((localFrame - (safeDur - 14)) / 14)
    : 0;
  const stampOp = stampEnter * stampFadeOut;
  const isPriceStamp = stamp?.includes("$");
  const stampAccent = stamp?.includes("NOT REAL") ? PALETTE.crimsonGlow : PALETTE.amber;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${finalTx.toFixed(1)}px, ${finalTy.toFixed(1)}px, 0) scale(${finalScale.toFixed(4)}) rotateZ(${(cam.rollDeg * 0.65).toFixed(3)}deg)`,
          transformOrigin: "50% 50%",
          opacity: wakeOp,
        }}
      >
        <OffthreadVideo
          src={staticFile(src)}
          muted
          startFrom={startFromFrames}
          playbackRate={playbackRate}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: videoFilter,
          }}
        />
      </AbsoluteFill>

      {/* Subtle cohesive Cold Case Silicon lighting wash */}
      <AbsoluteFill
        style={{
          background:
            grade === "editorial_screen"
              ? "linear-gradient(180deg, rgba(11,14,20,0.12) 0%, rgba(11,14,20,0.0) 30%, rgba(11,14,20,0.20) 100%)"
              : "radial-gradient(ellipse 84% 78% at 50% 50%, rgba(11,14,20,0.02) 45%, rgba(7,9,13,0.42) 100%)",
          pointerEvents: "none",
        }}
      />

      {stamp && stampOp > 0.01 && (
        <>
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse 56% 38% at 50% 50%, rgba(7,9,13,0.68) 0%, rgba(7,9,13,0.26) 58%, rgba(7,9,13,0) 100%)",
              opacity: stampOp,
              pointerEvents: "none",
            }}
          />
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              opacity: stampOp,
              transform: `scale(${(1.08 - 0.08 * stampEnter).toFixed(4)})`,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: isPriceStamp ? FONT_SERIF : FONT_MONO,
                  fontSize: isPriceStamp ? 148 : 88,
                  fontWeight: 700,
                  letterSpacing: isPriceStamp ? "-0.02em" : "0.14em",
                  color: PALETTE.paperInk,
                  textShadow: "0 14px 48px rgba(0,0,0,0.88), 0 4px 16px rgba(0,0,0,0.92)",
                  lineHeight: 0.98,
                }}
              >
                {stamp}
              </div>
              <div
                style={{
                  width: `${(stampEnter * 180).toFixed(1)}px`,
                  height: 3.5,
                  backgroundColor: stampAccent,
                  margin: "18px auto 0 auto",
                }}
              />
            </div>
          </AbsoluteFill>
        </>
      )}
    </AbsoluteFill>
  );
};

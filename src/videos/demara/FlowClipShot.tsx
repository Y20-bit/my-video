import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  DEMARA_FPS,
  STEEL_LAMP,
  clamp01,
  cleanStaticPath,
  easeInOutCubic,
  easeOutExpo,
  lerp,
  subtleBreath,
} from "./theme";
import { BareStamp, FlareBlackReset } from "./FernRecipes";

export interface InternalStateShift {
  atSec: number;
  action: string;
}

export interface FlowClipShotProps {
  /** Path relative to public/, e.g. "demara/flow/f01_cayuga_fog.mp4" */
  src: string;
  startSec?: number;
  /** Optional known clip duration (sec) for EOF-safe playbackRate clamp */
  clipDurationSec?: number;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  seed?: number;
  /** Ken Burns push direction */
  zoomMode?: "push_in" | "pull_out" | "drift_left" | "drift_right" | "steady";
  /** Dynamic 10-14% punch-in shifts preventing static > 5s holds */
  internalStateShifts?: InternalStateShift[];
  /** Bare 1-3 word editorial stamp (ZERO dark lower-third boxes!) */
  stamp?: string;
  stampSub?: string;
  /** Optional 9:16 vertical clip safe framing with matching-color side pillars */
  verticalFrame?: boolean;
  /** Color of vertical matching side pillars */
  pillarColor?: string;
  /** Optional 14f rack-focus blur cross */
  rackFocusOut?: boolean;
  rackFocusIn?: boolean;
  /** Optional rare 4f amber optical flare -> 22f #000 black reset at end of beat */
  endFlareBlackReset?: boolean;
  /** Optional slight grade override */
  filterGrade?: string;
}

/**
 * Flow Veo 3.1 & clean archival MP4 renderer for DemaraDoc (1920x960 @ 25 fps).
 *
 * - Unified mid-key "Steel & Lamp" grade (`brightness(1.04) contrast(1.03)`).
 * - Multi-framing `internalStateShifts` punch-ins (10-14% reframes).
 * - Bare 1-3 word corner stamp (`headlineVariant="hidden"` style).
 * - Zero lower-third boxes, zero corner HUD clutter, EOF-safe playbackRate.
 */
export const FlowClipShot: React.FC<FlowClipShotProps> = ({
  src,
  startSec = 0,
  clipDurationSec = 8.0,
  localFrame,
  durationFrames,
  beatStartSec,
  seed = 1,
  zoomMode = "push_in",
  internalStateShifts,
  stamp,
  stampSub,
  verticalFrame = false,
  pillarColor = STEEL_LAMP.slateBase,
  rackFocusOut = false,
  rackFocusIn = false,
  endFlareBlackReset = false,
  filterGrade = "brightness(1.04) contrast(1.03) saturate(0.95)",
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const e = easeInOutCubic(t);
  const breath = subtleBreath(localFrame, seed, 2.8);

  // Base Ken Burns motion
  let baseScale = 1.03;
  let baseTx = breath.x;
  const baseTy = breath.y;
  if (zoomMode === "push_in") {
    baseScale = lerp(1.02, 1.09, e);
  } else if (zoomMode === "pull_out") {
    baseScale = lerp(1.1, 1.02, e);
  } else if (zoomMode === "drift_left") {
    baseScale = 1.07;
    baseTx += lerp(28, -28, e);
  } else if (zoomMode === "drift_right") {
    baseScale = 1.07;
    baseTx += lerp(-28, 28, e);
  } else {
    baseScale = lerp(1.02, 1.045, e);
  }

  // Dynamic 10-14% framing punch-ins at each internalStateShift (zero static >5s holds!)
  let shiftScaleAdd = 0;
  let shiftTx = 0;
  let shiftTy = 0;
  if (internalStateShifts && internalStateShifts.length > 0) {
    internalStateShifts.forEach((sh, idx) => {
      const shLocal = (sh.atSec - beatStartSec) * DEMARA_FPS;
      if (localFrame >= shLocal) {
        const u = easeOutExpo(clamp01((localFrame - shLocal) / 9));
        // Alternating punch-in / slight offset for unmistakable dynamic reframe
        shiftScaleAdd += (idx % 2 === 0 ? 0.11 : 0.05) * u;
        shiftTx += (idx % 2 === 0 ? -24 : 26) * u;
        shiftTy += (idx % 2 === 0 ? -12 : 10) * u;
      }
    });
  }

  // 14f @ 25 fps S-curve rack focus blur (swangle-safe, zero EffectComposer!)
  let blurPx = 0;
  if (rackFocusIn && localFrame < 14) {
    blurPx = (1 - easeInOutCubic(localFrame / 14)) * 10;
  }
  if (rackFocusOut && localFrame >= safeDur - 14) {
    blurPx = Math.max(blurPx, easeInOutCubic((localFrame - (safeDur - 14)) / 14) * 10);
  }

  const finalScale = Math.min(1.38, Math.max(1.02, baseScale + shiftScaleAdd));
  const finalTx = baseTx + shiftTx;
  const finalTy = baseTy + shiftTy;

  const startFromFrames = Math.max(0, Math.round(startSec * DEMARA_FPS));
  const availableSec = Math.max(0.4, clipDurationSec - startSec - 0.06);
  const beatDurSec = safeDur / DEMARA_FPS;
  const playbackRate =
    availableSec >= beatDurSec + 0.05
      ? 1.0
      : Math.max(0.55, Math.min(1.0, availableSec / (beatDurSec + 0.03)));

  const videoFilter =
    blurPx > 0.25 ? `${filterGrade} blur(${blurPx.toFixed(1)}px)` : filterGrade;

  const resetStart = safeDur - 26; // 4f amber flare + 22f #000 black reset
  const showFlareReset = endFlareBlackReset && localFrame >= resetStart;

  const resolvedSrc = staticFile(cleanStaticPath(src));

  return (
    <AbsoluteFill style={{ backgroundColor: pillarColor, overflow: "hidden" }}>
      {verticalFrame ? (
        <>
          {/* Matching-color matte pillar fill (never cover-crop 9:16 clips!) */}
          <AbsoluteFill
            style={{
              backgroundColor: pillarColor,
              backgroundImage: `linear-gradient(90deg, ${pillarColor} 0%, ${STEEL_LAMP.slateMid} 50%, ${pillarColor} 100%)`,
            }}
          />
          <AbsoluteFill
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                height: "92%",
                aspectRatio: "9 / 16",
                overflow: "hidden",
                boxShadow: "0 18px 54px rgba(16,24,32,0.42)",
                transform: `translate3d(${finalTx.toFixed(1)}px, ${finalTy.toFixed(1)}px, 0) scale(${Math.min(1.16, finalScale).toFixed(4)})`,
              }}
            >
              <OffthreadVideo
                src={resolvedSrc}
                muted
                startFrom={startFromFrames}
                playbackRate={playbackRate}
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: videoFilter }}
              />
            </div>
          </AbsoluteFill>
        </>
      ) : (
        <AbsoluteFill
          style={{
            transform: `translate3d(${finalTx.toFixed(1)}px, ${finalTy.toFixed(1)}px, 0) scale(${finalScale.toFixed(4)})`,
            transformOrigin: "50% 50%",
          }}
        >
          <OffthreadVideo
            src={resolvedSrc}
            muted
            startFrom={startFromFrames}
            playbackRate={playbackRate}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: videoFilter }}
          />
        </AbsoluteFill>
      )}

      {/* Subtle mid-key unifying optical sheen (prevents crushed dark edges) */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(35,48,62,0.08) 0%, rgba(35,48,62,0) 28%, rgba(27,37,48,0.14) 100%)",
          pointerEvents: "none",
        }}
      />

      {stamp && !showFlareReset && (
        <BareStamp
          text={stamp}
          sub={stampSub}
          localFrame={localFrame}
          durationFrames={safeDur}
          position="top-left"
          tone="light"
        />
      )}

      {showFlareReset && <FlareBlackReset localFrame={localFrame - resetStart} />}
    </AbsoluteFill>
  );
};

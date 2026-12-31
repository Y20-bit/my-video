import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  DEMARA_FPS,
  STEEL_LAMP,
  clamp01,
  cleanStaticPath,
  easeInOutCubic,
  easeOutExpo,
  isPortraitDims,
  lerp,
  subtleBreath,
} from "./theme";
import { BareStamp } from "./FernRecipes";
import type { InternalStateShift } from "./FlowClipShot";

export interface ParallaxPhoto25DProps {
  /** Path relative to public/, e.g. "demara/archival/demara_portrait.jpg" */
  src: string;
  /** Natural image dimensions so vertical portraits get matching-color pillars! */
  width?: number;
  height?: number;
  orientation?: "landscape" | "portrait";
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  seed?: number;
  /** Background/pillar tone matching the film palette */
  backdropTone?: "steel" | "paper";
  /** Crisp 6f snap-in exponential ease + blur clear */
  snapIn?: boolean;
  /** Subtle parallax drift direction */
  driftDir?: "push" | "pull" | "left" | "right";
  /** Optional internal state punch-in shifts */
  internalStateShifts?: InternalStateShift[];
  /** Fern Match-Cut #1: 37f freeze + 1.5px surgical crimson oval targeting circle */
  redOvalTarget?: {
    /** Normalized center coordinates (0..1 of image frame) */
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    startFrame?: number;
  };
  /** Optional 14f S-curve rack focus cross blur */
  rackFocusOut?: boolean;
  rackFocusIn?: boolean;
  /** Bare 1-3 word corner stamp */
  stamp?: string;
  stampSub?: string;
  /** Subtle archival monochrome/sepia steel tint */
  tintMode?: "archival_warm" | "steel_cool" | "natural";
  /** Optional custom CSS brightness multiplier (e.g. 1.22 for kf_02_monastery_gate) */
  brightness?: number;
  /** Optional custom CSS contrast multiplier */
  contrast?: number;
  /** Optional safe crop anchor (e.g. "50% 8%" to protect faces/heads) */
  objectPosition?: string;
  /** Force contain + matching pillars even on landscape archival photos with tight headroom */
  forceContain?: boolean;
}

/**
 * Multi-plane 2.5D archival photo viewer (Engine C `C_depth25d`).
 *
 * - Crisp 6f exponential snap-in + blur clear.
 * - Portrait/vertical photos ALWAYS use matching-color matte pillars (`objectFit: contain`,
 *   NEVER cover-cropping faces or heads!).
 * - Multi-plane parallax depth separation (soft blurred depth plane + framed hero plane + haze scrim).
 * - Optional Fern Match-Cut `37f` freeze + `1.5px` surgical crimson targeting oval!
 * - Optional `14f` S-curve rack-focus blur cross (`0->10px` / `10->0px`).
 */
export const ParallaxPhoto25D: React.FC<ParallaxPhoto25DProps> = ({
  src,
  width,
  height,
  orientation,
  localFrame,
  durationFrames,
  beatStartSec,
  seed = 7,
  backdropTone = "steel",
  snapIn = true,
  driftDir = "push",
  internalStateShifts,
  redOvalTarget,
  rackFocusOut = false,
  rackFocusIn = false,
  stamp,
  stampSub,
  tintMode = "archival_warm",
  brightness = 1.09,
  contrast = 1.03,
  objectPosition = "50% 34%",
  forceContain = false,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const e = easeInOutCubic(t);
  const breath = subtleBreath(localFrame, seed, 2.2);

  const isPortrait = forceContain || orientation === "portrait" || isPortraitDims(width, height);
  const isPaper = backdropTone === "paper";
  const pillarBg = isPaper ? STEEL_LAMP.warmPaper : "#344658";

  // 6f exponential snap-in + subtle blur clear
  const snapU = snapIn ? easeOutExpo(clamp01(localFrame / 6)) : 1;
  const snapScale = lerp(1.06, 1.0, snapU);
  const snapBlur = (1 - snapU) * 6.5;

  // Freeze cleanly during red-oval match-cut focus if requested
  const freezeDuringOval = Boolean(redOvalTarget && localFrame < (redOvalTarget.startFrame ?? 0) + 37);

  // Foreground hero camera drift (stronger than background plane for 2.5D parallax!)
  let fgScale = 1.02;
  let fgTx = breath.x;
  const fgTy = breath.y;
  const bgTx = -breath.x * 0.45;
  const bgTy = -breath.y * 0.45;

  if (!freezeDuringOval) {
    if (driftDir === "push") fgScale = lerp(1.01, 1.075, e);
    else if (driftDir === "pull") fgScale = lerp(1.08, 1.01, e);
    else if (driftDir === "left") {
      fgScale = 1.06;
      fgTx += lerp(22, -22, e);
    } else {
      fgScale = 1.06;
      fgTx += lerp(-22, 22, e);
    }
  } else {
    fgScale = lerp(1.01, 1.022, clamp01(localFrame / 37));
  }

  let shiftScaleAdd = 0;
  let shiftTx = 0;
  if (internalStateShifts && internalStateShifts.length > 0) {
    internalStateShifts.forEach((sh, idx) => {
      const shLocal = (sh.atSec - beatStartSec) * DEMARA_FPS;
      if (localFrame >= shLocal) {
        const u = easeOutExpo(clamp01((localFrame - shLocal) / 9));
        shiftScaleAdd += (idx % 2 === 0 ? 0.095 : 0.045) * u;
        shiftTx += (idx % 2 === 0 ? -16 : 16) * u;
      }
    });
  }

  let rackBlur = 0;
  if (rackFocusIn && localFrame < 14) {
    rackBlur = (1 - easeInOutCubic(localFrame / 14)) * 10;
  }
  if (rackFocusOut && localFrame >= safeDur - 14) {
    rackBlur = Math.max(rackBlur, easeInOutCubic((localFrame - (safeDur - 14)) / 14) * 10);
  }

  const totalBlur = snapBlur + rackBlur;
  const br = brightness.toFixed(2);
  const ct = contrast.toFixed(2);
  const baseFilter =
    tintMode === "archival_warm"
      ? `contrast(${ct}) brightness(${br}) saturate(0.28) sepia(0.18)`
      : tintMode === "steel_cool"
        ? `contrast(${ct}) brightness(${br}) saturate(0.22)`
        : `contrast(${ct}) brightness(${br})`;

  const imgFilter =
    totalBlur > 0.25 ? `${baseFilter} blur(${totalBlur.toFixed(1)}px)` : baseFilter;

  const resolvedSrc = staticFile(cleanStaticPath(src));

  // Surgical crimson oval animation (zero SVG pathLength/vectorEffect quirk on SwiftShader!)
  const ovalStart = redOvalTarget?.startFrame ?? 4;
  const ovalU = redOvalTarget ? easeOutExpo(clamp01((localFrame - ovalStart) / 14)) : 0;
  const ovalOp = redOvalTarget ? clamp01((localFrame - ovalStart) / 4) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: pillarBg, overflow: "hidden" }}>
      {/* Depth Plane 0: Softly toned matching backdrop / blurred ambient plate */}
      <AbsoluteFill
        style={{
          backgroundColor: pillarBg,
          transform: `translate3d(${bgTx.toFixed(1)}px, ${bgTy.toFixed(1)}px, 0) scale(1.14)`,
        }}
      >
        <Img
          src={resolvedSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: isPortrait ? (isPaper ? 0.14 : 0.26) : 0.45,
            filter: isPaper
              ? "blur(26px) saturate(0.15) brightness(1.12)"
              : "blur(30px) saturate(0.25) brightness(0.76)",
          }}
        />
      </AbsoluteFill>

      {/* Subtle matching-color pillar overlay so vertical photos feel intentionally curated */}
      {isPortrait && (
        <AbsoluteFill
          style={{
            background: isPaper
              ? `linear-gradient(90deg, ${STEEL_LAMP.warmPaper} 0%, rgba(236,229,214,0.82) 32%, rgba(236,229,214,0.82) 68%, ${STEEL_LAMP.warmPaper} 100%)`
              : "linear-gradient(90deg, #344658 0%, rgba(52,70,88,0.78) 30%, rgba(52,70,88,0.78) 70%, #344658 100%)",
          }}
        />
      )}

      {/* Depth Plane 1: Sharp hero archival photo */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translate3d(${(fgTx + shiftTx).toFixed(1)}px, ${fgTy.toFixed(1)}px, 0) scale(${(fgScale * snapScale + shiftScaleAdd).toFixed(4)})`,
        }}
      >
        {isPortrait ? (
          <div
            style={{
              height: "90%",
              maxWidth: "86%",
              position: "relative",
              padding: isPaper ? 10 : 6,
              backgroundColor: isPaper ? STEEL_LAMP.warmPaperLight : STEEL_LAMP.steelLight,
              boxShadow: isPaper
                ? "0 18px 46px rgba(20,22,26,0.22)"
                : "0 20px 58px rgba(15,22,30,0.46)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ position: "relative", height: "100%", display: "inline-flex" }}>
              <Img
                src={resolvedSrc}
                style={{
                  height: "100%",
                  width: "auto",
                  maxWidth: "100%",
                  objectFit: "contain",
                  filter: imgFilter,
                }}
              />
              {redOvalTarget && ovalOp > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    left: `${(redOvalTarget.cx - redOvalTarget.rx) * 100}%`,
                    top: `${(redOvalTarget.cy - redOvalTarget.ry) * 100}%`,
                    width: `${redOvalTarget.rx * 200}%`,
                    height: `${redOvalTarget.ry * 200}%`,
                    borderRadius: "50%",
                    border: `3.5px solid ${STEEL_LAMP.crimsonBright}`,
                    boxShadow: "0 0 0 1px rgba(184,46,46,0.5)",
                    opacity: ovalOp,
                    transform: `scale(${lerp(1.18, 1.0, ovalU).toFixed(3)})`,
                    pointerEvents: "none",
                    zIndex: 12,
                  }}
                />
              )}
            </div>
          </div>
        ) : (
          <div style={{ width: "100%", height: "100%", position: "relative" }}>
            <Img
              src={resolvedSrc}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition,
                filter: imgFilter,
              }}
            />
            {redOvalTarget && ovalOp > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: `${(redOvalTarget.cx - redOvalTarget.rx) * 100}%`,
                  top: `${(redOvalTarget.cy - redOvalTarget.ry) * 100}%`,
                  width: `${redOvalTarget.rx * 200}%`,
                  height: `${redOvalTarget.ry * 200}%`,
                  borderRadius: "50%",
                  border: `3.5px solid ${STEEL_LAMP.crimsonBright}`,
                  opacity: ovalOp,
                  transform: `scale(${lerp(1.18, 1.0, ovalU).toFixed(3)})`,
                  pointerEvents: "none",
                  zIndex: 12,
                }}
              />
            )}
          </div>
        )}
      </AbsoluteFill>

      {/* Depth Plane 2: Subtle atmospheric parallax sheen separating subject from glass */}
      <AbsoluteFill
        style={{
          background: isPaper
            ? "radial-gradient(ellipse 75% 65% at 50% 45%, rgba(245,240,228,0) 48%, rgba(20,22,26,0.08) 100%)"
            : "linear-gradient(125deg, rgba(184,206,224,0.06) 0%, rgba(184,206,224,0) 42%, rgba(27,37,48,0.16) 100%)",
          pointerEvents: "none",
        }}
      />

      {stamp && (
        <BareStamp
          text={stamp}
          sub={stampSub}
          localFrame={localFrame}
          durationFrames={safeDur}
          position="top-left"
          tone={isPaper ? "dark" : "light"}
        />
      )}
    </AbsoluteFill>
  );
};

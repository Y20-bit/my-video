import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import {
  DEMARA_FPS,
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  STEEL_LAMP,
  clamp01,
  cleanStaticPath,
  easeInOutCubic,
  easeOutCubic,
  easeOutExpo,
  lerp,
  seg,
} from "./theme";
import type { InternalStateShift } from "./FlowClipShot";

/* -------------------------------------------------------------------------- */
/* 1. BareStamp — Zero-box editorial typography stamp (1-4 words)             */
/* -------------------------------------------------------------------------- */

export interface BareStampProps {
  text: string;
  sub?: string;
  localFrame: number;
  durationFrames: number;
  position?: "center" | "top-left" | "top-right" | "bottom-right" | "bottom-left";
  tone?: "light" | "dark";
  accentColor?: string;
  /** Optional serif quote sizing for lines like "Rascality, pure rascality." */
  asQuote?: boolean;
  /** Override start frame */
  enterFrame?: number;
}

export const BareStamp: React.FC<BareStampProps> = ({
  text,
  sub,
  localFrame,
  durationFrames,
  position = "center",
  tone = "light",
  accentColor = STEEL_LAMP.brassLamp,
  asQuote = false,
  enterFrame = 4,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const enter = easeOutExpo(seg(localFrame, enterFrame, enterFrame + 10));
  const exit = 1 - clamp01((localFrame - (safeDur - 10)) / 10);
  const op = enter * exit;
  if (op <= 0.01) return null;

  const isLight = tone === "light";
  const fg = isLight ? STEEL_LAMP.lightInk : STEEL_LAMP.paperInk;
  const subFg = isLight ? STEEL_LAMP.brassSoft : STEEL_LAMP.paperMuted;
  const isCenter = position === "center";

  const alignStyle: React.CSSProperties = isCenter
    ? {
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }
    : {
        position: "absolute",
        ...(position.includes("top") ? { top: 44 } : { bottom: 56 }),
        ...(position.includes("left") ? { left: 52, textAlign: "left" } : { right: 52, textAlign: "right" }),
      };

  const charLen = text.length;
  const fontSize = isCenter
    ? asQuote
      ? charLen > 24
        ? 72
        : 86
      : charLen > 22
        ? 64
        : charLen > 12
          ? 84
          : 108
    : 34;

  return (
    <>
      {isCenter && (
        <AbsoluteFill
          style={{
            background: isLight
              ? "radial-gradient(ellipse 68% 52% at 50% 50%, rgba(18,26,35,0.68) 0%, rgba(18,26,35,0.28) 58%, rgba(18,26,35,0) 100%)"
              : "radial-gradient(ellipse 68% 52% at 50% 50%, rgba(236,229,214,0.72) 0%, rgba(236,229,214,0) 100%)",
            opacity: op,
            pointerEvents: "none",
          }}
        />
      )}
      <div
        style={{
          ...alignStyle,
          pointerEvents: "none",
          zIndex: 25,
          opacity: op,
          transform: `translateY(${lerp(12, 0, enter).toFixed(1)}px)`,
        }}
      >
        <div style={{ maxWidth: isCenter ? 1540 : 960 }}>
          <div
            style={{
              fontFamily: isCenter || asQuote ? FONT_SERIF : FONT_MONO,
              fontSize: isCenter ? fontSize : 32,
              fontWeight: isCenter ? 700 : 600,
              fontStyle: asQuote ? "italic" : "normal",
              letterSpacing: isCenter ? (asQuote ? "0.0em" : "0.03em") : "0.14em",
              lineHeight: 1.06,
              color: fg,
              textTransform: isCenter && !asQuote ? "uppercase" : asQuote ? "none" : "uppercase",
              textShadow: isLight
                ? "0 6px 28px rgba(10,16,24,0.72), 0 2px 8px rgba(10,16,24,0.65)"
                : "none",
              whiteSpace: isCenter ? "normal" : "nowrap",
            }}
          >
            {text}
          </div>
          <div
            style={{
              width: `${(enter * (isCenter ? 180 : 72)).toFixed(1)}px`,
              height: isCenter ? 2 : 1.5,
              backgroundColor: accentColor,
              margin: isCenter
                ? "18px auto 0 auto"
                : position.includes("right")
                  ? "10px 0 0 auto"
                  : "10px 0 0 0",
            }}
          />
          {sub && (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: isCenter ? 28 : 17,
                fontWeight: 600,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: subFg,
                marginTop: 14,
                textShadow: isLight ? "0 3px 14px rgba(10,16,24,0.78)" : "none",
                whiteSpace: isCenter ? "normal" : "nowrap",
              }}
            >
              {sub}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. PortholeIrisPortal — 11f @ 25 fps radial clip-path expand               */
/* -------------------------------------------------------------------------- */

export interface PortholeIrisPortalProps {
  localFrame: number;
  /** Default 11 frames @ 25 fps (exact Fern iris reveal!) */
  expandFrames?: number;
  /** Center of porthole aperture in normalized coordinates (0..1) */
  cxPct?: number;
  cyPct?: number;
  /** Initial brass porthole bezel radius (%) */
  initialRadiusPct?: number;
  /** Underlying exterior layer visible before expansion */
  outerLayer?: React.ReactNode;
  /** Warm cabin interior layer revealed by expanding circle */
  children: React.ReactNode;
}

export const PortholeIrisPortal: React.FC<PortholeIrisPortalProps> = ({
  localFrame,
  expandFrames = 11,
  cxPct = 50,
  cyPct = 50,
  initialRadiusPct = 2.5,
  outerLayer,
  children,
}) => {
  const u = interpolate(localFrame, [0, Math.max(1, expandFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  const radiusPct = lerp(initialRadiusPct, 120, u);
  const rimOp = localFrame < expandFrames + 2 ? (1 - clamp01((localFrame - (expandFrames - 4)) / 6)) * 0.42 : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: STEEL_LAMP.slateBase }}>
      {outerLayer}
      <AbsoluteFill
        style={{
          clipPath: `circle(${radiusPct.toFixed(2)}% at ${cxPct}% ${cyPct}%)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {rimOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: `${cxPct}%`,
            top: `${cyPct}%`,
            width: `${(radiusPct * 2).toFixed(2)}%`,
            aspectRatio: "1 / 1",
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            border: `8px solid ${STEEL_LAMP.brassLamp}`,
            filter: "blur(5px)",
            opacity: rimOp,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. SkewedAliasBadge — skewX(-12deg), 7f L->R clip-path wipe, zero bounce   */
/* -------------------------------------------------------------------------- */

export interface SkewedAliasBadgeProps {
  label: string;
  /** Secondary counter or year e.g. "01 / 16" or "1951" */
  tag?: string;
  localFrame: number;
  /** Set >0 to start pre-pinned across a hard cut! */
  alreadyPinned?: boolean;
  position?: "bottom-left" | "top-left" | "top-right";
  accentColor?: string;
}

export const SkewedAliasBadge: React.FC<SkewedAliasBadgeProps> = ({
  label,
  tag,
  localFrame,
  alreadyPinned = false,
  position = "bottom-left",
  accentColor = STEEL_LAMP.surgicalCrimson,
}) => {
  const wipe = alreadyPinned
    ? 1
    : clamp01(localFrame / 7); // Exact 7f @ 25 fps linear L->R wipe, ZERO bounce!
  const rightInsetPct = (1 - wipe) * 100;

  const posStyle: React.CSSProperties = {
    position: "absolute",
    ...(position.includes("top") ? { top: 44 } : { bottom: 72 }),
    ...(position.includes("left") ? { left: 56 } : { right: 56 }),
    zIndex: 30,
    pointerEvents: "none",
  };

  return (
    <div style={posStyle}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "stretch",
          transform: "skewX(-12deg)",
          clipPath: `inset(0 ${rightInsetPct.toFixed(2)}% 0 0)`,
          boxShadow: "0 8px 24px rgba(15, 22, 30, 0.34)",
        }}
      >
        <div style={{ width: 6, backgroundColor: accentColor }} />
        <div
          style={{
            backgroundColor: STEEL_LAMP.aliasPlate,
            padding: "10px 22px",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span
            style={{
              transform: "skewX(12deg)",
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: STEEL_LAMP.aliasInk,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
          {tag && (
            <span
              style={{
                transform: "skewX(12deg)",
                fontFamily: FONT_SANS,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "0.06em",
                color: accentColor,
                borderLeft: "1px solid rgba(24,28,34,0.22)",
                paddingLeft: 12,
                whiteSpace: "nowrap",
              }}
            >
              {tag}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. FlareBlackReset — 4f horizontal amber flare -> 22f pure #000 reset      */
/* -------------------------------------------------------------------------- */

export interface FlareBlackResetProps {
  /** Frame measured from start of the 26-frame reset (0..25) */
  localFrame: number;
  flareColor?: string;
}

export const FlareBlackReset: React.FC<FlareBlackResetProps> = ({
  localFrame,
  flareColor = STEEL_LAMP.brassBright,
}) => {
  if (localFrame < 0) return null;
  if (localFrame < 4) {
    // 4f bright horizontal warm-amber optical flare smear -> pure #000 black reset
    const flareCurve = [0.72, 1.0, 0.9, 0.48][Math.max(0, Math.min(3, Math.floor(localFrame)))];
    const bandScaleY = [0.55, 1.15, 0.78, 0.36][Math.max(0, Math.min(3, Math.floor(localFrame)))];
    return (
      <AbsoluteFill style={{ zIndex: 60, pointerEvents: "none", backgroundColor: "#000000" }}>
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(201,154,78,0) 0%, rgba(201,154,78,${(flareCurve * 0.42).toFixed(3)}) 34%, ${flareColor} 50%, rgba(201,154,78,${(flareCurve * 0.42).toFixed(3)}) 66%, rgba(201,154,78,0) 100%)`,
            opacity: flareCurve,
            transform: `scaleY(${bandScaleY.toFixed(2)})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 18,
            transform: "translateY(-50%)",
            background: `linear-gradient(90deg, rgba(255,232,176,0) 0%, rgba(255,232,176,${flareCurve.toFixed(2)}) 22%, #FFF3D4 50%, rgba(255,232,176,${flareCurve.toFixed(2)}) 78%, rgba(255,232,176,0) 100%)`,
          }}
        />
      </AbsoluteFill>
    );
  }
  // 22f pure #000 black reset
  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.blackReset,
        zIndex: 60,
        pointerEvents: "none",
      }}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* 5. DocumentReveal4Stage — Warm paper clipping / Life magazine spread       */
/* -------------------------------------------------------------------------- */

export interface HighlightPhrase {
  /** Word/phrase text inside body lines */
  phrase: string;
  /** Offset in seconds from beat start when highlight sweeps on */
  atSec: number;
}

export interface DocumentReveal4StageProps {
  /** Publication masthead, e.g. "LIFE MAGAZINE" or "ROYAL CANADIAN NAVY" */
  publication: string;
  dateLine?: string;
  headline: string;
  /** Clean short paragraphs/lines of archival excerpt */
  bodyLines: string[];
  /** Phrases to sweep with word-synced #E8C547 multiply highlighter */
  highlights?: Array<{ text: string; lineIdx: number; atSec?: number }>;
  /** Optional archival photo thumbnail embedded in clipping */
  photoSrc?: string;
  photoCaption?: string;
  /** Optional blurred mid-key desk photo backdrop (e.g. kf_11_prison_magazine.jpg) */
  backdropSrc?: string;
  sourceFootnote?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
  /** Slight alternating editorial tilt for authenticity */
  initialTiltDeg?: number;
}

function renderHighlightedLine(
  line: string,
  lineIdx: number,
  highlights: Array<{ text: string; lineIdx: number; atSec?: number }>,
  localFrame: number,
  beatStartSec: number,
  defaultStartFrame: number,
): React.ReactNode {
  const hits = highlights.filter((h) => h.lineIdx === lineIdx && line.includes(h.text));
  if (hits.length === 0) return line;

  const hit = hits[0];
  const idx = line.indexOf(hit.text);
  const startF =
    hit.atSec !== undefined ? (hit.atSec - beatStartSec) * DEMARA_FPS : defaultStartFrame + lineIdx * 14;
  const words = hit.text.split(/\s+/);

  return (
    <>
      {line.slice(0, idx)}
      <span style={{ position: "relative", display: "inline" }}>
        {words.map((w, wi) => {
          const wStart = startF + wi * 10; // progressive Fern word-by-word highlight!
          const wFill = easeOutCubic(clamp01((localFrame - wStart) / 8));
          return (
            <React.Fragment key={wi}>
              <span
                style={{
                  backgroundImage: `linear-gradient(90deg, rgba(232, 197, 71, 0.72) ${(wFill * 100).toFixed(1)}%, rgba(232, 197, 71, 0) ${(wFill * 100).toFixed(1)}%)`,
                  padding: "0 2px",
                  boxDecorationBreak: "clone",
                  WebkitBoxDecorationBreak: "clone",
                }}
              >
                {w}
              </span>
              {wi < words.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </span>
      {line.slice(idx + hit.text.length)}
    </>
  );
}

/**
 * 4-stage Fern archival newspaper / Life magazine spread reveal:
 *   Stage 1 (0..12f): Tilted framing on steel desk with subtle paper shadow
 *   Stage 2 (12..24f): 12f duotone paper settle straightening smoothly
 *   Stage 3 (24f..end): Gentle 1.00->1.04 drift (+ internalStateShifts zoom!)
 *   Stage 4: Word-by-word multiply yellow highlight (#E8C547), ZERO neon/sweepPct!
 */
export const DocumentReveal4Stage: React.FC<DocumentReveal4StageProps> = ({
  publication,
  dateLine,
  headline,
  bodyLines,
  highlights = [],
  photoSrc,
  photoCaption,
  backdropSrc,
  sourceFootnote,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
  initialTiltDeg = -2.2,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);

  // Stage 1 -> 2: 12f duotone settle from tilted framing into flat reading plane
  const settle = easeOutExpo(clamp01(localFrame / 12));
  const tilt = lerp(initialTiltDeg, 0, settle);
  const driftScale = lerp(1.0, 1.04, easeInOutCubic(t));

  // Optional zoom-in state shift for beats > 5s
  let shiftZoom = 0;
  let shiftTy = 0;
  if (internalStateShifts && internalStateShifts.length > 0) {
    internalStateShifts.forEach((sh, i) => {
      const shLocal = (sh.atSec - beatStartSec) * DEMARA_FPS;
      if (localFrame >= shLocal) {
        const u = easeOutExpo(clamp01((localFrame - shLocal) / 10));
        shiftZoom += (i % 2 === 0 ? 0.08 : 0.05) * u;
        shiftTy += (i % 2 === 0 ? -18 : 12) * u;
      }
    });
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.slateBase,
        backgroundImage: `radial-gradient(ellipse 80% 70% at 50% 45%, #344658 0%, ${STEEL_LAMP.slateBase} 100%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {backdropSrc && (
        <Img
          src={staticFile(cleanStaticPath(backdropSrc))}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.42,
            filter: "blur(6px) brightness(0.95) saturate(0.75)",
            transform: "scale(1.06)",
            pointerEvents: "none",
          }}
        />
      )}
      {/* Matte desk shadow plate */}
      <div
        style={{
          width: 1560,
          minHeight: 740,
          maxHeight: 840,
          backgroundColor: STEEL_LAMP.warmPaper,
          color: STEEL_LAMP.paperInk,
          padding: "52px 72px 40px 72px",
          position: "relative",
          boxShadow: "0 28px 72px rgba(13, 20, 28, 0.44)",
          border: "1px solid rgba(20, 22, 26, 0.16)",
          transform: `rotate(${tilt.toFixed(2)}deg) scale(${(driftScale + shiftZoom).toFixed(4)}) translateY(${shiftTy.toFixed(1)}px)`,
          transformOrigin: "50% 46%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        {/* Subtle 3% uncoated paper grain overlay */}
        <Img
          src={staticFile("ai2027/img/film_grain.png")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.04,
            mixBlendMode: "multiply",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", zIndex: 2 }}>
          {/* Editorial masthead hairline rule */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              borderBottom: `2px solid ${STEEL_LAMP.paperInk}`,
              paddingBottom: 10,
              marginBottom: 22,
            }}
          >
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              {publication}
            </span>
            {dateLine && (
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  letterSpacing: "0.1em",
                  color: STEEL_LAMP.paperMuted,
                  textTransform: "uppercase",
                }}
              >
                {dateLine}
              </span>
            )}
          </div>

          {/* Serif headline */}
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: headline.length > 52 ? 56 : 68,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.01em",
              marginBottom: 30,
              color: STEEL_LAMP.paperInk,
            }}
          >
            {headline}
          </div>

          {/* Content columns (optional real archival photo on right) */}
          <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
              {bodyLines.map((line, i) => (
                <p
                  key={i}
                  style={{
                    margin: 0,
                    fontFamily: FONT_SERIF,
                    fontSize: 36,
                    lineHeight: 1.44,
                    color: STEEL_LAMP.paperInk,
                    opacity: lerp(0.84, 1.0, seg(localFrame, 4 + i * 3, 14 + i * 3)),
                  }}
                >
                  {renderHighlightedLine(line, i, highlights, localFrame, beatStartSec, 22)}
                </p>
              ))}
            </div>

            {photoSrc && (
              <div style={{ width: 320, flexShrink: 0 }}>
                <div
                  style={{
                    border: "1px solid rgba(20,22,26,0.28)",
                    padding: 6,
                    backgroundColor: STEEL_LAMP.warmPaperLight,
                  }}
                >
                  <Img
                    src={staticFile(cleanStaticPath(photoSrc))}
                    style={{
                      width: "100%",
                      height: 360,
                      objectFit: "contain",
                      backgroundColor: STEEL_LAMP.warmPaperDark,
                      filter: "grayscale(1) contrast(1.08) brightness(1.02)",
                    }}
                  />
                </div>
                {photoCaption && (
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 12,
                      color: STEEL_LAMP.paperMuted,
                      letterSpacing: "0.06em",
                      marginTop: 8,
                      textTransform: "uppercase",
                    }}
                  >
                    {photoCaption}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Clean Source footnote */}
        {sourceFootnote && (
          <div
            style={{
              position: "relative",
              zIndex: 2,
              borderTop: `1px solid ${STEEL_LAMP.paperRule}`,
              paddingTop: 12,
              marginTop: 20,
              fontFamily: FONT_MONO,
              fontSize: 13,
              letterSpacing: "0.08em",
              color: STEEL_LAMP.paperMuted,
            }}
          >
            Source: {sourceFootnote}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. ShipCrossSection1px — 1px hairline gold-on-steel destroyer cutaway      */
/* -------------------------------------------------------------------------- */

export interface ShipCrossSection1pxProps {
  localFrame: number;
  durationFrames: number;
  /** Which room to highlight strongly */
  activeRoom?: "captain" | "sickbay" | "bunk" | "table" | "all";
  title?: string;
  footnote?: string;
}

export const ShipCrossSection1px: React.FC<ShipCrossSection1pxProps> = ({
  localFrame,
  durationFrames,
  activeRoom = "all",
  title = "HMCS CAYUGA (DDE 218) · TRIBAL-CLASS CUTAWAY",
  footnote = "Schematic layout (representative naval proportions)",
}) => {
  const safeDur = Math.max(1, durationFrames);
  const drawU = easeInOutCubic(seg(localFrame, 0, Math.min(36, safeDur * 0.45)));
  const pathU = easeInOutCubic(seg(localFrame, 18, Math.min(68, safeDur * 0.78)));
  const lblOp = easeOutExpo(seg(localFrame, 12, 26));

  const rooms = [
    { id: "captain", x: 1095, y: 345, w: 125, h: 52, label: "CAPTAIN'S CABIN", lx: 1158, ly: 255 },
    { id: "bunk", x: 930, y: 405, w: 118, h: 56, label: "SURGEON'S BUNK", lx: 988, ly: 295 },
    { id: "sickbay", x: 745, y: 405, w: 158, h: 56, label: "SICKBAY", lx: 824, ly: 590 },
    { id: "table", x: 775, y: 422, w: 72, h: 24, label: "OPERATING TABLE", lx: 635, ly: 635 },
  ] as const;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.slateBase,
        backgroundImage:
          "linear-gradient(180deg, #273545 0%, #1E2A36 60%, #243342 100%)",
        overflow: "hidden",
      }}
    >
      {/* Subtle blueprint hairline grid */}
      <svg width={1920} height={960} viewBox="0 0 1920 960" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 19 }).map((_, i) => (
          <line
            key={`vx-${i}`}
            x1={i * 100 + 60}
            y1={0}
            x2={i * 100 + 60}
            y2={960}
            stroke="rgba(242,239,233,0.045)"
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <line
            key={`hy-${i}`}
            x1={0}
            y1={i * 96 + 48}
            x2={1920}
            y2={i * 96 + 48}
            stroke="rgba(242,239,233,0.045)"
            strokeWidth={1}
          />
        ))}

        {/* Editorial header line */}
        <text
          x={96}
          y={104}
          fill={STEEL_LAMP.lightInk}
          fontFamily={FONT_MONO}
          fontSize={19}
          letterSpacing="0.2em"
          opacity={lblOp}
        >
          {title}
        </text>
        <line x1={96} y1={124} x2={1824} y2={124} stroke={STEEL_LAMP.steelRule} strokeWidth={1} />

        {/* Waterline rule */}
        <line
          x1={120}
          y1={496}
          x2={1800}
          y2={496}
          stroke="rgba(144,185,203,0.45)"
          strokeWidth={1}
          strokeDasharray="8 6"
        />
        <text
          x={132}
          y={484}
          fill={STEEL_LAMP.tealSoft}
          fontFamily={FONT_MONO}
          fontSize={13}
          letterSpacing="0.16em"
        >
          WATERLINE
        </text>

        {/* Tribal-class destroyer 1px gold/brass silhouette hull */}
        <g
          fill="none"
          stroke={STEEL_LAMP.brassLamp}
          strokeWidth={1.5}
          opacity={drawU}
        >
          {/* Main hull profile */}
          <path
            d="M 250 472 L 320 538 L 1545 538 L 1650 412 L 1380 412 L 1335 392 L 1220 392 L 1220 330 L 1065 330 L 1040 400 L 660 400 L 635 452 L 265 452 Z"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - drawU}
          />
          {/* Twin raked funnels */}
          <path d="M 940 398 L 962 280 L 1018 280 L 1002 398" stroke={STEEL_LAMP.brassSoft} strokeWidth={1.2} />
          <path d="M 815 398 L 832 302 L 882 302 L 870 398" stroke={STEEL_LAMP.brassSoft} strokeWidth={1.2} />
          {/* Mast */}
          <line x1={1105} y1={330} x2={1115} y2={195} stroke={STEEL_LAMP.brassSoft} strokeWidth={1.2} />
          <line x1={1080} y1={232} x2={1152} y2={232} stroke={STEEL_LAMP.brassSoft} strokeWidth={1.2} />
          {/* Gun turrets */}
          <path d="M 1425 412 L 1435 384 L 1502 384 L 1510 412" stroke={STEEL_LAMP.lightInk} strokeWidth={1.1} />
          <line x1={1506} y1={392} x2={1590} y2={382} stroke={STEEL_LAMP.lightInk} strokeWidth={1.4} />
          <path d="M 1295 392 L 1304 364 L 1365 364 L 1372 392" stroke={STEEL_LAMP.lightInk} strokeWidth={1.1} />
          <line x1={1368} y1={372} x2={1445} y2={364} stroke={STEEL_LAMP.lightInk} strokeWidth={1.4} />
          <path d="M 430 452 L 438 426 L 495 426 L 502 452" stroke={STEEL_LAMP.lightInk} strokeWidth={1.1} />
          <line x1={434} y1={434} x2={365} y2={425} stroke={STEEL_LAMP.lightInk} strokeWidth={1.4} />
        </g>

        {/* Internal bulkheads (1px) */}
        <line x1={745} y1={462} x2={1220} y2={462} stroke={STEEL_LAMP.steelRule} strokeWidth={1} />
        <line x1={912} y1={400} x2={912} y2={538} stroke={STEEL_LAMP.steelRule} strokeWidth={1} />
        <line x1={1070} y1={330} x2={1070} y2={538} stroke={STEEL_LAMP.steelRule} strokeWidth={1} />

        {/* Compartment callouts */}
        {rooms.map((rm) => {
          const isLit = activeRoom === "all" || activeRoom === rm.id;
          const color =
            rm.id === "table" ? STEEL_LAMP.surgicalCrimson : STEEL_LAMP.brassBright;
          return (
            <g key={rm.id} opacity={lblOp * (isLit ? 1 : 0.34)}>
              <rect
                x={rm.x}
                y={rm.y}
                width={rm.w}
                height={rm.h}
                fill={
                  isLit
                    ? rm.id === "table"
                      ? "rgba(184, 46, 46, 0.24)"
                      : "rgba(201, 154, 78, 0.14)"
                    : "none"
                }
                stroke={color}
                strokeWidth={rm.id === "table" ? 1.5 : 1}
              />
              <line
                x1={rm.x + rm.w / 2}
                y1={rm.ly < rm.y ? rm.y : rm.y + rm.h}
                x2={rm.lx}
                y2={rm.ly < rm.y ? rm.ly + 14 : rm.ly - 18}
                stroke={color}
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              <circle cx={rm.x + rm.w / 2} cy={rm.y + rm.h / 2} r={3.5} fill={color} />
              <text
                x={rm.lx}
                y={rm.ly}
                textAnchor="middle"
                fill={rm.id === "table" ? "#F4B4B4" : STEEL_LAMP.lightInk}
                fontFamily={FONT_MONO}
                fontSize={16}
                fontWeight={700}
                letterSpacing="0.14em"
              >
                {rm.label}
              </text>
            </g>
          );
        })}

        {/* Animated dashed route from Surgeon's Bunk -> Operating Table */}
        <path
          d="M 988 432 L 912 432 L 880 434 L 812 434"
          fill="none"
          stroke={STEEL_LAMP.brassBright}
          strokeWidth={2}
          strokeDasharray="8 6"
          pathLength={1}
          strokeDashoffset={1 - pathU}
        />

        {/* Source footnote */}
        <text
          x={96}
          y={892}
          fill={STEEL_LAMP.mutedLightInk}
          fontFamily={FONT_MONO}
          fontSize={14}
          letterSpacing="0.08em"
        >
          {footnote}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. SurgicalLedger1px — Honest 1px hairline count-up (01->16, 0 DEATHS)     */
/* -------------------------------------------------------------------------- */

export interface SurgicalLedger1pxProps {
  localFrame: number;
  durationFrames: number;
  headline?: string;
  /** Target count (defaults 16) */
  targetCount?: number;
  /** Surface tone */
  tone?: "paper" | "steel";
  /** Show final 0 DEATHS stamp */
  showZeroDeaths?: boolean;
  footnote?: string;
}

/**
 * Pure FT/Fern 1px hairline surgical tally ledger (`01 -> 04 -> 09 -> 16` + `0 DEATHS`).
 * ZERO invented progress bars, ZERO glowing neon boxes!
 */
export const SurgicalLedger1px: React.FC<SurgicalLedger1pxProps> = ({
  localFrame,
  durationFrames,
  headline = "Casualties Operated On · HMCS Cayuga",
  targetCount = 16,
  tone = "paper",
  showZeroDeaths = true,
  footnote = "Source: Royal Canadian Navy / contemporary press accounts (16–19 casualties reported)",
}) => {
  const safeDur = Math.max(1, durationFrames);
  const progress = easeInOutCubic(seg(localFrame, 8, Math.max(24, safeDur * 0.62)));
  const currentCount = Math.max(1, Math.min(targetCount, Math.round(lerp(1, targetCount, progress))));
  const zeroOp = showZeroDeaths ? easeOutExpo(seg(localFrame, Math.round(safeDur * 0.64), Math.round(safeDur * 0.78))) : 0;

  const isPaper = tone === "paper";
  const bg = isPaper ? STEEL_LAMP.warmPaper : STEEL_LAMP.slateBase;
  const fg = isPaper ? STEEL_LAMP.paperInk : STEEL_LAMP.lightInk;
  const muted = isPaper ? STEEL_LAMP.paperMuted : STEEL_LAMP.mutedLightInk;
  const rule = isPaper ? STEEL_LAMP.paperRule : STEEL_LAMP.steelRule;
  const accent = STEEL_LAMP.surgicalCrimson;

  const milestones = [
    { label: "01", desc: "Tooth extraction · June 1951" },
    { label: "04", desc: "Major wound surgeries · Autumn 1951" },
    { label: "09", desc: "Shrapnel & chest repairs · Sickbay" },
    { label: "16", desc: "Total recorded operations · 1 day" },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        color: fg,
        padding: "76px 112px 58px 112px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Top editorial header */}
      <div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: muted,
            marginBottom: 14,
          }}
        >
          SURGICAL LOG · AUTUMN 1951 · YELLOW SEA
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 54,
            fontWeight: 700,
            letterSpacing: "-0.015em",
            color: fg,
            borderBottom: `1px solid ${rule}`,
            paddingBottom: 20,
          }}
        >
          {headline}
        </div>
      </div>

      {/* Central split: massive serif tally + honest 1px milestone ledger */}
      <div style={{ display: "flex", alignItems: "center", gap: 96, flex: 1 }}>
        <div style={{ width: 520, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 210,
                fontWeight: 700,
                lineHeight: 0.9,
                fontVariantNumeric: "tabular-nums",
                color: fg,
              }}
            >
              {String(currentCount).padStart(2, "0")}
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: muted,
              }}
            >
              MEN
            </span>
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: `1.5px solid ${accent}`,
              opacity: zeroOp,
              transform: `translateY(${lerp(12, 0, zeroOp).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 72,
                fontWeight: 700,
                letterSpacing: "0.02em",
                color: accent,
                lineHeight: 1.0,
              }}
            >
              0 DEATHS
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                letterSpacing: "0.14em",
                color: muted,
                marginTop: 8,
                textTransform: "uppercase",
              }}
            >
              16–19 CASUALTIES REPORTED
            </div>
          </div>
        </div>

        {/* Honest hairline ✓/— ledger table (ZERO invented progress bars!) */}
        <div style={{ flex: 1, borderTop: `1px solid ${rule}` }}>
          {milestones.map((m, idx) => {
            const thresh = Number(m.label);
            const reached = currentCount >= thresh;
            return (
              <div
                key={m.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "24px 0",
                  borderBottom: `1px solid ${rule}`,
                  opacity: reached ? 1 : 0.62,
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: 28 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 26,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      color: reached ? (idx === 3 ? accent : fg) : muted,
                    }}
                  >
                    {m.label}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: 28,
                      color: fg,
                    }}
                  >
                    {m.desc}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 24,
                    fontWeight: 700,
                    color: reached ? STEEL_LAMP.brassDeep : muted,
                  }}
                >
                  {reached ? "✓" : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest source footnote */}
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 14,
          letterSpacing: "0.08em",
          color: muted,
          borderTop: `1px solid ${rule}`,
          paddingTop: 14,
        }}
      >
        {footnote}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. FlatGeoMap2D — Pure Fern flat matte gray Geo SVG map                    */
/* -------------------------------------------------------------------------- */

export interface GeoStop {
  id: string;
  label: string;
  sub?: string;
  lon: number;
  lat: number;
  active?: boolean;
}

export interface FlatGeoMap2DProps {
  /** Which verified map region to render */
  region: "north_america" | "trans_pacific" | "korea_west_coast";
  stops: GeoStop[];
  localFrame: number;
  durationFrames: number;
  title?: string;
  footnote?: string;
  /** Optional smooth zoom from Point A -> route -> Point B -> overview */
  autoCamera?: boolean;
}

// Smooth high-density coastline outlines (lon, lat) for clean matte Fern cartography
const LAND_POLYS: Record<string, Array<Array<[number, number]>>> = {
  north_america: [
    [
      [-128, 56], [-126.5, 53.5], [-125.2, 50.8], [-124.7, 48.4], [-124.5, 46.2],
      [-124.6, 43.2], [-124.2, 40.5], [-122.4, 37.8], [-120.7, 35.1], [-118.4, 33.8],
      [-117.2, 32.5], [-114.6, 32.2], [-110.5, 31.3], [-106.5, 31.6], [-103.0, 29.0],
      [-99.5, 27.2], [-97.1, 25.9], [-96.4, 28.0], [-94.8, 29.3], [-92.5, 29.5],
      [-89.3, 29.1], [-88.0, 30.2], [-85.2, 29.7], [-83.0, 29.2], [-81.8, 25.8],
      [-80.2, 25.7], [-80.4, 28.2], [-81.2, 31.0], [-79.6, 33.0], [-76.8, 34.6],
      [-75.5, 35.5], [-76.1, 37.0], [-74.8, 38.8], [-74.0, 40.5], [-72.0, 41.2],
      [-70.1, 41.9], [-70.9, 42.6], [-70.0, 43.9], [-68.2, 44.3], [-66.9, 44.9],
      [-65.8, 45.3], [-64.2, 45.2], [-61.8, 45.5], [-60.0, 46.2], [-61.5, 46.9],
      [-64.5, 47.2], [-65.2, 48.2], [-67.8, 49.0], [-71.0, 49.8], [-75.5, 51.4],
      [-78.8, 52.8], [-82.5, 54.0], [-89.0, 55.8], [-97.0, 56.5], [-108.0, 56.5],
      [-119.0, 56.2], [-128, 56],
    ],
    // Newfoundland & Nova Scotia peninsula nuance
    [[-66.1, 44.4], [-63.4, 44.6], [-60.8, 45.6], [-61.8, 46.0], [-64.6, 45.6], [-66.1, 44.4]],
    [[-59.3, 47.6], [-56.0, 46.9], [-53.1, 47.2], [-53.9, 49.3], [-55.6, 51.2], [-57.8, 50.2], [-59.3, 47.6]],
  ],
  trans_pacific: [
    // East Asia
    [
      [108, 56], [116, 50], [120, 45], [122.4, 40.6], [121.0, 39.0], [118.8, 38.8],
      [119.6, 37.2], [122.5, 37.1], [121.2, 35.6], [120.2, 34.0], [121.9, 31.3],
      [121.4, 29.0], [119.6, 26.2], [116.5, 23.0], [112.0, 21.8], [108, 21.5], [108, 56],
    ],
    // Korean Peninsula
    [
      [124.2, 40.1], [125.1, 39.5], [125.4, 38.7], [124.9, 38.0], [126.2, 37.4],
      [126.1, 36.1], [126.4, 34.7], [127.8, 34.7], [129.4, 35.3], [129.4, 37.2],
      [128.4, 39.0], [127.4, 40.2], [129.6, 41.8], [127.6, 41.4], [124.2, 40.1],
    ],
    // Japan main arc
    [
      [130.0, 31.4], [131.6, 33.4], [133.5, 34.0], [135.8, 34.6], [138.6, 35.0],
      [140.8, 35.8], [141.6, 38.2], [141.4, 41.0], [140.0, 40.5], [139.0, 38.0],
      [136.8, 37.0], [134.8, 35.6], [131.6, 34.2], [130.0, 31.4],
    ],
    [[140.3, 42.1], [143.2, 42.2], [145.3, 43.4], [142.8, 44.8], [141.3, 44.2], [140.3, 42.1]],
    // North America across Pacific
    [
      [232, 56], [234.8, 51.0], [235.6, 48.0], [235.5, 43.2], [237.4, 38.2], [239.4, 34.4],
      [242.8, 32.5], [248.0, 31.0], [256.0, 29.0], [263.5, 29.0], [270.0, 29.5], [278.5, 25.8],
      [281.5, 31.0], [285.2, 36.2], [289.2, 41.5], [292.6, 44.8], [296.5, 46.5], [292.0, 50.0],
      [282.0, 54.0], [262.0, 56.5], [232, 56],
    ],
  ],
  korea_west_coast: [
    [
      [123.5, 40.8], [124.5, 40.1], [125.2, 39.8], [125.5, 39.1], [125.1, 38.5],
      [124.7, 38.1], [125.1, 37.8], [125.7, 37.6], [126.5, 37.5], [126.6, 36.9],
      [126.1, 36.5], [126.4, 35.8], [126.3, 35.2], [127.0, 34.8], [129.8, 34.8],
      [129.8, 40.8], [123.5, 40.8],
    ],
    // Shandong peninsula nuance
    [
      [120.0, 37.3], [120.9, 37.7], [121.9, 37.5], [122.7, 37.3],
      [122.3, 36.7], [121.4, 36.3], [120.3, 36.0], [120.0, 36.0], [120.0, 37.3],
    ],
  ],
};

function projectGeo(
  region: FlatGeoMap2DProps["region"],
  lon: number,
  lat: number,
): [number, number] {
  if (region === "north_america") {
    const x = ((lon - -128) / (-56 - -128)) * 1760 + 80;
    const y = ((53.5 - lat) / (53.5 - 24.5)) * 780 + 90;
    return [x, y];
  }
  if (region === "trans_pacific") {
    const lonE = lon < 0 ? lon + 360 : lon;
    const x = ((lonE - 108) / (302 - 108)) * 1820 + 50;
    const y = ((58 - lat) / (58 - 20)) * 760 + 100;
    return [x, y];
  }
  // korea_west_coast
  const x = ((lon - 120.0) / (129.8 - 120.0)) * 1760 + 80;
  const y = ((40.8 - lat) / (40.8 - 34.8)) * 780 + 90;
  return [x, y];
}

export const FlatGeoMap2D: React.FC<FlatGeoMap2DProps> = ({
  region,
  stops,
  localFrame,
  durationFrames,
  title,
  footnote = "Simplified cartography · approximate historical positions",
  autoCamera = true,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const routeU = easeInOutCubic(seg(localFrame, 10, Math.max(30, safeDur * 0.72)));

  const projectedStops = stops.map((s) => ({
    ...s,
    pt: projectGeo(region, s.lon, s.lat),
  }));

  // Build curved/polyline dashed SVG route
  const routeD =
    projectedStops.length >= 2
      ? projectedStops
          .map((s, i) => {
            if (i === 0) return `M ${s.pt[0].toFixed(1)} ${s.pt[1].toFixed(1)}`;
            const prev = projectedStops[i - 1].pt;
            const mx = (prev[0] + s.pt[0]) / 2;
            const arcLift = region === "trans_pacific" ? -115 : -34;
            const my = (prev[1] + s.pt[1]) / 2 + arcLift;
            return `Q ${mx.toFixed(1)} ${my.toFixed(1)} ${s.pt[0].toFixed(1)} ${s.pt[1].toFixed(1)}`;
          })
          .join(" ")
      : "";

  // Smooth Fern camera zoom (Point A -> travel -> settle overview)
  let camScale = 1.0;
  let camTx = 0;
  let camTy = 0;
  if (autoCamera && projectedStops.length >= 2) {
    const a = projectedStops[0].pt;
    const b = projectedStops[projectedStops.length - 1].pt;
    if (t < 0.72) {
      const u = easeInOutCubic(t / 0.72);
      const focusX = lerp(a[0], b[0], u);
      const focusY = lerp(a[1], b[1], u);
      camScale = region === "north_america" ? lerp(1.18, 1.04, u) : lerp(1.12, 1.04, u);
      camTx = (960 - focusX) * 0.14;
      camTy = (480 - focusY) * 0.12;
    } else {
      const u = easeInOutCubic((t - 0.72) / 0.28);
      camScale = lerp(1.04, 1.0, u);
      camTx = lerp((960 - b[0]) * 0.14, 0, u);
      camTy = lerp((480 - b[1]) * 0.12, 0, u);
    }
  }

  const polys = LAND_POLYS[region] ?? [];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.mapOcean,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `translate3d(${camTx.toFixed(1)}px, ${camTy.toFixed(1)}px, 0) scale(${camScale.toFixed(4)})`,
          transformOrigin: "50% 50%",
        }}
      >
        <svg width={1920} height={960} viewBox="0 0 1920 960">
          {/* Subtle graticule lat/lon hairlines */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={`lon-${i}`}
              x1={i * 160 + 80}
              y1={0}
              x2={i * 160 + 80}
              y2={960}
              stroke="rgba(31,38,46,0.06)"
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={`lat-${i}`}
              x1={0}
              y1={i * 120 + 60}
              x2={1920}
              y2={i * 120 + 60}
              stroke="rgba(31,38,46,0.06)"
              strokeWidth={1}
            />
          ))}

          {/* Flat matte gray landmasses */}
          {polys.map((poly, pi) => {
            const pts = poly
              .map(([lo, la]) => {
                const [px, py] = projectGeo(region, lo, la);
                return `${px.toFixed(1)},${py.toFixed(1)}`;
              })
              .join(" ");
            return (
              <polygon
                key={pi}
                points={pts}
                fill={pi === 1 && region === "trans_pacific" ? STEEL_LAMP.mapActive : STEEL_LAMP.mapLand}
                stroke={STEEL_LAMP.mapLandBorder}
                strokeWidth={1.2}
              />
            );
          })}

          {/* Ocean label on Yellow Sea inset */}
          {region === "korea_west_coast" && (
            <text
              x={680}
              y={540}
              fill="rgba(31,38,46,0.42)"
              fontFamily={FONT_MONO}
              fontSize={28}
              letterSpacing="0.34em"
            >
              YELLOW SEA
            </text>
          )}

          {/* Crisp 1.5px dashed route stroke (NO neon glow!) */}
          {routeD && (
            <path
              d={routeD}
              fill="none"
              stroke={STEEL_LAMP.mapRoute}
              strokeWidth={2.2}
              strokeDasharray="9 7"
              pathLength={1}
              strokeDashoffset={1 - routeU}
            />
          )}

          {/* Stop pins + bare clean editorial labels */}
          {projectedStops.map((s, idx) => {
            const pinReveal = easeOutExpo(
              seg(localFrame, 6 + idx * Math.round((safeDur * 0.55) / Math.max(1, projectedStops.length)), 16 + idx * Math.round((safeDur * 0.55) / Math.max(1, projectedStops.length))),
            );
            const pinColor = s.active ? STEEL_LAMP.mapPin : STEEL_LAMP.mapRoute;
            const labelAbove = idx % 2 === 0;
            const nearLeft = s.pt[0] < 280;
            const nearRight = s.pt[0] > 1640;
            const textAnchor: "start" | "middle" | "end" = nearLeft ? "start" : nearRight ? "end" : "middle";
            let lx = nearLeft ? s.pt[0] + 18 : nearRight ? s.pt[0] - 18 : s.pt[0];
            let ly = s.pt[1] + (labelAbove ? -20 : 32);
            let subLy = s.pt[1] + (labelAbove ? -46 : 56);
            // De-conflict New England / Maritime cluster cleanly on north_america
            const lowLbl = s.label.toLowerCase();
            if (region === "north_america") {
              if (lowLbl.includes("lawrence")) {
                lx = s.pt[0] - 18;
                ly = s.pt[1] + 44;
                subLy = s.pt[1] + 68;
              } else if (lowLbl.includes("alfred")) {
                lx = s.pt[0] - 20;
                ly = s.pt[1] - 26;
                subLy = s.pt[1] - 52;
              } else if (lowLbl.includes("saint john")) {
                lx = s.pt[0] + 18;
                ly = s.pt[1] + 4;
                subLy = s.pt[1] + 28;
              }
            }
            const effAnchor: "start" | "middle" | "end" =
              region === "north_america" && (lowLbl.includes("lawrence") || lowLbl.includes("alfred"))
                ? "end"
                : region === "north_america" && lowLbl.includes("saint john")
                  ? "start"
                  : textAnchor;
            return (
              <g key={s.id} opacity={pinReveal}>
                {s.active && (
                  <circle
                    cx={s.pt[0]}
                    cy={s.pt[1]}
                    r={18}
                    fill="none"
                    stroke={STEEL_LAMP.mapPin}
                    strokeWidth={1.4}
                    opacity={0.55}
                  />
                )}
                <circle cx={s.pt[0]} cy={s.pt[1]} r={7.5} fill={pinColor} stroke={STEEL_LAMP.mapOcean} strokeWidth={2.2} />
                <text
                  x={lx}
                  y={ly}
                  textAnchor={effAnchor}
                  fill={STEEL_LAMP.mapRoute}
                  fontFamily={FONT_MONO}
                  fontSize={23}
                  fontWeight={700}
                  letterSpacing="0.1em"
                >
                  {s.label}
                </text>
                {s.sub && (
                  <text
                    x={lx}
                    y={subLy}
                    textAnchor={effAnchor}
                    fill={STEEL_LAMP.mapActive}
                    fontFamily={FONT_SANS}
                    fontSize={18}
                    fontWeight={600}
                    letterSpacing="0.05em"
                  >
                    {s.sub}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bare editorial header stamp & footnote */}
      {title && (
        <div
          style={{
            position: "absolute",
            top: 42,
            left: 56,
            fontFamily: FONT_MONO,
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: STEEL_LAMP.mapRoute,
            textTransform: "uppercase",
            borderBottom: `1.5px solid ${STEEL_LAMP.mapRoute}`,
            paddingBottom: 6,
          }}
        >
          {title}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          right: 40,
          fontFamily: FONT_MONO,
          fontSize: 12,
          letterSpacing: "0.08em",
          color: STEEL_LAMP.mapActive,
        }}
      >
        {footnote}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 9. DemaraChapterTitle — Minimal bare serif title (NO card box, <= 2.2s)    */
/* -------------------------------------------------------------------------- */

export interface DemaraChapterTitleProps {
  kicker?: string;
  title: string;
  sub?: string;
  localFrame: number;
  durationFrames: number;
}

export const DemaraChapterTitle: React.FC<DemaraChapterTitleProps> = ({
  kicker,
  title,
  sub,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const enter = easeOutExpo(seg(localFrame, 0, 10));
  const exit = 1 - clamp01((localFrame - (safeDur - 8)) / 8);
  const op = enter * exit;
  const lineW = easeOutCubic(seg(localFrame, 3, 18)) * 220;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.slateBase,
        backgroundImage:
          "radial-gradient(ellipse 72% 62% at 50% 48%, #2E3F50 0%, #23303E 70%, #1B2530 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          textAlign: "center",
          opacity: op,
          transform: `translateY(${lerp(10, 0, enter).toFixed(1)}px)`,
          maxWidth: 1460,
          padding: "0 80px",
        }}
      >
        {kicker && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: STEEL_LAMP.brassSoft,
              marginBottom: 18,
            }}
          >
            {kicker}
          </div>
        )}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: title.length > 22 ? 78 : 96,
            fontWeight: 700,
            letterSpacing: "0.015em",
            lineHeight: 1.04,
            color: STEEL_LAMP.lightInk,
          }}
        >
          {title}
        </div>
        <div
          style={{
            width: `${lineW.toFixed(1)}px`,
            height: 1.5,
            backgroundColor: STEEL_LAMP.brassLamp,
            margin: "24px auto 0 auto",
          }}
        />
        {sub && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: STEEL_LAMP.mutedLightInk,
              marginTop: 18,
            }}
          >
            {sub}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 10. EndCreditsRoll — Minimal left-edge vertical roll, ZERO subscribe begs  */
/* -------------------------------------------------------------------------- */

export interface CreditEntry {
  heading: string;
  lines: string[];
}

export interface EndCreditsRollProps {
  localFrame: number;
  durationFrames: number;
  credits?: CreditEntry[];
}

const DEFAULT_CREDITS: CreditEntry[] = [
  {
    heading: "PRIMARY SOURCES",
    lines: [
      "Royal Canadian Navy Service Records (1951)",
      "HMCS Cayuga Korean War Deck Logs",
      "TIME Archive · Oct 1951 & Nov 1951",
      "LIFE Magazine · Robert Crichton Profile",
    ],
  },
  {
    heading: "SOURCE VAULT",
    lines: [
      "Full verified citation sheet linked in description",
      "Library & Archives Canada · Maritime Museum of BC",
      "Contemporary press accounts: 16–19 casualties reported",
    ],
  },
  {
    heading: "MUSIC",
    lines: [
      "Original score cues by Scott Buckley",
      "Licensed under CC-BY 4.0 (scottbuckley.com.au)",
    ],
  },
  {
    heading: "HISTORICAL NOTE",
    lines: [
      "Select atmospheric shots are historical reconstructions.",
      "Archival stills & press clippings remain attributed on screen.",
    ],
  },
];

export const EndCreditsRoll: React.FC<EndCreditsRollProps> = ({
  localFrame,
  durationFrames,
  credits = DEFAULT_CREDITS,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const fadeIn = clamp01(localFrame / 16);
  const yOffset = lerp(420, -240, t);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 32, overflow: "hidden" }}>
      {/* Soft left-edge scrim preserving lingering final visual */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(18,26,35,0.86) 0%, rgba(18,26,35,0.58) 38%, rgba(18,26,35,0) 68%)",
          opacity: fadeIn,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 0,
          bottom: 0,
          width: 720,
          overflow: "hidden",
          opacity: fadeIn,
        }}
      >
        <div
          style={{
            transform: `translateY(${yOffset.toFixed(1)}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 44,
            paddingTop: 120,
          }}
        >
          {credits.map((c, idx) => (
            <div key={idx}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 17,
                  fontWeight: 700,
                  letterSpacing: "0.22em",
                  color: STEEL_LAMP.brassSoft,
                  textTransform: "uppercase",
                  marginBottom: 10,
                }}
              >
                {c.heading}
              </div>
              {c.lines.map((line, li) => (
                <div
                  key={li}
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 27,
                    lineHeight: 1.46,
                    color: STEEL_LAMP.lightInk,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

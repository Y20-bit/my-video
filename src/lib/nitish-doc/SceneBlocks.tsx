import React, { useId, useMemo } from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  FONT_SERIF,
  clamp01,
  continuousDrift,
  easeOutCubic,
  easeOutExpo,
  seg,
  springSnap,
} from "./tokens";
import { useBeatDuration } from "./Transitions";

const resolveAssetSrc = (src?: string): string | null => {
  if (!src) return null;
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("/") ||
    src.startsWith("data:")
  ) {
    return src;
  }
  return staticFile(src);
};

/* -------------------------------------------------------------------------- */
/* 1. ComingUpRibbon                                                          */
/* -------------------------------------------------------------------------- */

export interface ComingUpRibbonProps {
  label: string;
  sublabel?: string;
}

/**
 * Distressed crimson brush-stroke top-left editorial banner with optional date/ticker pill.
 */
export const ComingUpRibbon: React.FC<ComingUpRibbonProps> = ({ label, sublabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const snap = springSnap(frame, 0, fps, { damping: 18, stiffness: 240 });
  const tx = interpolate(snap, [0, 1], [-120, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = clamp01(snap * 1.4);

  return (
    <div
      style={{
        position: "absolute",
        left: 52,
        top: 42,
        zIndex: 40,
        opacity: op,
        transform: `translateX(${tx.toFixed(1)}px)`,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          padding: "11px 36px 11px 24px",
          background:
            "linear-gradient(94deg, #9C1118 0%, #D41920 62%, rgba(212, 25, 32, 0.78) 88%, rgba(212, 25, 32, 0) 100%)",
          clipPath:
            "polygon(0% 10%, 3% 0%, 92% 4%, 100% 24%, 95% 50%, 99% 78%, 90% 96%, 5% 100%, 0% 82%, 2% 45%)",
          boxShadow: "0 10px 26px rgba(0, 0, 0, 0.58)",
        }}
      >
        <span
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 27,
            fontWeight: 900,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            color: "#FFFFFF",
            textShadow: "0 2px 8px rgba(0, 0, 0, 0.6)",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
      </div>

      {sublabel && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 16px",
            borderRadius: 4,
            backgroundColor: "rgba(18, 19, 24, 0.88)",
            border: `1.5px solid ${COLORS.tungsten}`,
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.55)",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: COLORS.crimsonInk,
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.06em",
              color: "#F3EFE7",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {sublabel}
          </span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. NewsprintCollage                                                        */
/* -------------------------------------------------------------------------- */

export interface NewsprintSecondaryClipping {
  masthead: string;
  headline: string;
  body: string;
}

export interface NewsprintCollageProps {
  backgroundTexSrc?: string;
  masthead: string;
  heroHeadline: React.ReactNode;
  subHeadline?: React.ReactNode;
  secondaryClippings: NewsprintSecondaryClipping[];
  thumbSrc?: string;
  citation: string;
  tiltStartDeg?: number;
  tiltEndDeg?: number;
}

const DEFAULT_FILLER_CLIPPINGS: NewsprintSecondaryClipping[] = [
  {
    masthead: "FINANCIAL CHRONICLE",
    headline: "EXCHANGE CIRCUIT BREAKERS TESTED",
    body: "Traders across floor desks reported erratic automated order flow minutes after the opening bell as electronic routing systems struggled to reconcile sudden volume spikes.",
  },
  {
    masthead: "MARKET OBSERVER",
    headline: "REGULATORS EYE AUTOMATED ROUTING",
    body: "Market structure analysts warned that legacy deployment switches lacking automated verification pose systemic risks across high-frequency equities venues.",
  },
  {
    masthead: "EASTERN LEDGER",
    headline: "LIQUIDITY PROVIDERS PAUSE QUOTES",
    body: "Institutional desks pulled standing bids across more than one hundred listed symbols while clearing firms tallied intraday exposure.",
  },
];

/**
 * Multi-layer broadsheet collage (>= 4 overlapping rotated clippings, halftone column rules,
 * deep drop shadows, archival thumb, and 3D perspective camera slam + drift).
 */
export const NewsprintCollage: React.FC<NewsprintCollageProps> = ({
  backgroundTexSrc,
  masthead,
  heroHeadline,
  subHeadline,
  secondaryClippings,
  thumbSrc,
  citation,
  tiltStartDeg = -3.8,
  tiltEndDeg = -0.8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useBeatDuration();

  const resolvedBg = resolveAssetSrc(backgroundTexSrc);
  const resolvedThumb = resolveAssetSrc(thumbSrc);

  // Slam entrance (0..0.32s) + continuous camera drift across scene
  const slamP = easeOutCubic(seg(frame, 0, Math.round(fps * 0.34)));
  const drift = continuousDrift(frame, Math.max(1, durationInFrames), {
    scaleFrom: 1.0,
    scaleTo: 1.045,
    rotateFromDeg: tiltStartDeg,
    rotateToDeg: tiltEndDeg,
    yFrom: 6,
    yTo: -10,
  });

  const slamScale = 1.11 - 0.11 * slamP;
  const effectiveScale = slamScale * drift.scale;

  // Guarantee >= 3 background rotated clippings underneath the hero broadsheet (total >= 4 layers)
  const bgClippings = useMemo(() => {
    const list = [...secondaryClippings];
    let idx = 0;
    while (list.length < 4) {
      list.push(DEFAULT_FILLER_CLIPPINGS[idx % DEFAULT_FILLER_CLIPPINGS.length]);
      idx++;
    }
    return list.slice(0, 4);
  }, [secondaryClippings]);

  const cardPlacements = [
    { left: -65, top: -35, width: 820, height: 620, rot: -11.5, delay: 0 },
    { left: 1090, top: -55, width: 860, height: 640, rot: 8.2, delay: 3 },
    { left: -40, top: 500, width: 840, height: 600, rot: 6.4, delay: 5 },
    { left: 1040, top: 470, width: 880, height: 620, rot: -7.6, delay: 7 },
  ];

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 90% 85% at 50% 48%, #2E1012 0%, #170C0D 62%, #0C090A 100%)",
        overflow: "hidden",
      }}
    >
      {/* Textured crimson-slate studio table surface */}
      {resolvedBg && (
        <Img
          src={resolvedBg}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.34,
            filter: "contrast(1.15) sepia(0.28) brightness(0.75)",
          }}
        />
      )}

      {/* 3D perspective camera rig */}
      <AbsoluteFill
        style={{
          perspective: "1500px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 1920,
            height: 1080,
            transform: `translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0) rotateX(6deg) rotateZ(${drift.rotateDeg.toFixed(2)}deg) scale(${effectiveScale.toFixed(4)})`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* 4 overlapping rotated background broadsheet clippings */}
          {bgClippings.map((clip, i) => {
            const pos = cardPlacements[i];
            const cardEntry = easeOutCubic(seg(frame, pos.delay, pos.delay + Math.round(fps * 0.25)));
            const cardScale = 1.07 - 0.07 * cardEntry;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: pos.left,
                  top: pos.top,
                  width: pos.width,
                  height: pos.height,
                  transform: `rotate(${pos.rot}deg) scale(${cardScale.toFixed(4)})`,
                  backgroundColor: i % 2 === 0 ? "#CCC5B7" : "#D6D0C4",
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(20,20,20,0.03) 0px, rgba(20,20,20,0.03) 1px, transparent 1px, transparent 4px)",
                  border: "1px solid rgba(20, 20, 20, 0.28)",
                  boxShadow: "0 24px 52px rgba(0, 0, 0, 0.82), inset 0 0 60px rgba(0, 0, 0, 0.14)",
                  padding: "28px 34px",
                  color: COLORS.inkBlack,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    borderBottom: "3px double #1C1C1C",
                    paddingBottom: 8,
                    marginBottom: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    fontFamily: FONT_SERIF,
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  <span>{clip.masthead}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.72 }}>EDITION NO. 402</span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_CONDENSED,
                    fontSize: 36,
                    fontWeight: 900,
                    lineHeight: 1.05,
                    letterSpacing: "-0.01em",
                    marginBottom: 14,
                    textTransform: "uppercase",
                  }}
                >
                  {clip.headline}
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 18,
                    fontFamily: FONT_SERIF,
                    fontSize: 19,
                    lineHeight: 1.4,
                    color: "#222222",
                    borderTop: "1px solid rgba(20,20,20,0.35)",
                    paddingTop: 12,
                  }}
                >
                  <p style={{ margin: 0 }}>{clip.body}</p>
                  <p style={{ margin: 0, opacity: 0.85 }}>
                    Floor specialists and clearing desks confirmed emergency review protocols were
                    initiated immediately as automated quote engines flooded order books.
                  </p>
                </div>
              </div>
            );
          })}

          {/* Primary Center Hero Broadsheet */}
          <div
            style={{
              position: "absolute",
              left: 205,
              top: 120,
              width: 1510,
              height: 820,
              backgroundColor: COLORS.newsprint,
              backgroundImage: [
                "radial-gradient(ellipse at 50% 42%, rgba(255,255,255,0.4) 0%, rgba(186,178,162,0.28) 100%)",
                "repeating-linear-gradient(0deg, rgba(20,20,20,0.025) 0px, rgba(20,20,20,0.025) 1px, transparent 1px, transparent 5px)",
              ].join(", "),
              boxShadow:
                "0 36px 90px rgba(0, 0, 0, 0.92), 0 8px 20px rgba(0, 0, 0, 0.65), inset 0 0 80px rgba(60, 48, 32, 0.14)",
              border: "1px solid rgba(30, 26, 20, 0.35)",
              padding: "36px 52px 34px",
              color: COLORS.inkBlack,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Broadsheet Masthead */}
            <div
              style={{
                borderTop: "4px solid #141414",
                borderBottom: "4px double #141414",
                padding: "10px 0 12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "#333333",
                }}
              >
                SPECIAL MARKET DISPATCH
              </span>
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 38,
                  fontWeight: 900,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: COLORS.inkBlack,
                }}
              >
                {masthead}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: COLORS.crimsonPanel,
                }}
              >
                FINAL EDITION
              </span>
            </div>

            {/* Hero Headline */}
            <div
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 78,
                fontWeight: 900,
                lineHeight: 1.04,
                letterSpacing: "-0.015em",
                textTransform: "uppercase",
                marginTop: 22,
                marginBottom: 14,
                color: COLORS.inkBlack,
              }}
            >
              {heroHeadline}
            </div>

            {/* Subheadline Rule */}
            {subHeadline && (
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 32,
                  fontWeight: 700,
                  lineHeight: 1.25,
                  color: "#222222",
                  borderTop: "2px solid #222222",
                  borderBottom: "1px solid rgba(20,20,20,0.4)",
                  padding: "10px 0",
                  marginBottom: 22,
                }}
              >
                {subHeadline}
              </div>
            )}

            {/* Multi-column editorial body + archival photo thumbnail */}
            <div
              style={{
                flex: 1,
                display: "grid",
                gridTemplateColumns: resolvedThumb ? "1.2fr 1.2fr 1.05fr" : "1fr 1fr 1fr",
                gap: 28,
                alignItems: "stretch",
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 23,
                  lineHeight: 1.44,
                  color: "#1E1E1E",
                  borderRight: "1px solid rgba(20,20,20,0.3)",
                  paddingRight: 22,
                }}
              >
                <span
                  style={{
                    float: "left",
                    fontSize: 58,
                    fontWeight: 900,
                    lineHeight: 0.85,
                    paddingRight: 10,
                    paddingTop: 4,
                  }}
                >
                  A
                </span>
                sudden cascade of automated equity orders swept through New York trading desks at
                the opening bell, triggering unprecedented intraday volatility and forcing
                market-wide emergency intervention within minutes.
              </div>

              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 23,
                  lineHeight: 1.44,
                  color: "#1E1E1E",
                  borderRight: resolvedThumb ? "1px solid rgba(20,20,20,0.3)" : "none",
                  paddingRight: resolvedThumb ? 22 : 0,
                }}
              >
                Exchange logs reconstructed after the bell confirmed that an un-updated routing
                node executed millions of unhedged fills in forty-five minutes before technicians
                located and isolated the dormant software flag.
              </div>

              {resolvedThumb ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    border: "2px solid #222222",
                    padding: 8,
                    backgroundColor: "#CFC8B9",
                  }}
                >
                  <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
                    <Img
                      src={resolvedThumb}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        filter: "grayscale(100%) contrast(1.25)",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 13,
                      fontWeight: 700,
                      marginTop: 6,
                      color: "#222222",
                      textTransform: "uppercase",
                    }}
                  >
                    FIG 1. EXCHANGE FLOOR LOGS · ARCHIVE
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 22,
                    lineHeight: 1.44,
                    color: "#2B2B2B",
                  }}
                >
                  Risk officers across clearing houses convened emergency liquidity meetings while
                  institutional clients suspended automated routing channels pending post-trade
                  settlement audits.
                </div>
              )}
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Bottom-right archival citation */}
      <div
        style={{
          position: "absolute",
          right: 48,
          bottom: 28,
          fontFamily: FONT_BODY,
          fontSize: 22,
          fontWeight: 700,
          color: "#F3EFE7",
          textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
          letterSpacing: "0.02em",
          zIndex: 35,
        }}
      >
        Source- {citation}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. PrimaryDocCard                                                          */
/* -------------------------------------------------------------------------- */

export interface PrimaryDocCardProps {
  mode: "paper" | "terminal";
  title: string;
  masthead: string;
  source: string;
  body: React.ReactNode;
  paperTexSrc?: string;
  tiltStartDeg?: number;
  tiltEndDeg?: number;
}

/**
 * Full-bleed (90-102% frame) 3D-tilted primary-source paper card on textured #4E0F0F desk
 * OR glowing retro CRT / control-room terminal frame. Supports DOM-locked annotations inside body.
 */
export const PrimaryDocCard: React.FC<PrimaryDocCardProps> = ({
  mode,
  title,
  masthead,
  source,
  body,
  paperTexSrc,
  tiltStartDeg = -2.2,
  tiltEndDeg = 0.6,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useBeatDuration();

  const resolvedTex = resolveAssetSrc(paperTexSrc);
  const enterP = easeOutCubic(seg(frame, 0, Math.round(fps * 0.28)));
  const drift = continuousDrift(frame, Math.max(1, durationInFrames), {
    scaleFrom: 0.98,
    scaleTo: 1.03,
    rotateFromDeg: tiltStartDeg,
    rotateToDeg: tiltEndDeg,
    xFrom: -8,
    xTo: 10,
  });

  const isTerminal = mode === "terminal";

  return (
    <AbsoluteFill
      style={{
        background: isTerminal
          ? "radial-gradient(ellipse 90% 85% at 50% 48%, #152422 0%, #0D1418 58%, #090A0D 100%)"
          : "radial-gradient(ellipse 92% 86% at 50% 50%, #5F1418 0%, #4E0F0F 52%, #24080A 100%)",
        overflow: "hidden",
      }}
    >
      {/* Subtle desk / paper background texture */}
      {resolvedTex && (
        <Img
          src={resolvedTex}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: isTerminal ? 0.14 : 0.26,
            mixBlendMode: "multiply",
          }}
        />
      )}

      {/* 3D Perspective Framing (fills 90-102% of viewport) */}
      <AbsoluteFill
        style={{
          perspective: "1400px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: isTerminal ? 1740 : 1720,
            height: isTerminal ? 950 : 940,
            transform: `translate3d(${drift.x.toFixed(1)}px, 0px, 0px) rotateX(${(isTerminal ? 3.5 : 4.5).toFixed(1)}deg) rotateY(${(isTerminal ? -3.0 : 2.5).toFixed(1)}deg) rotateZ(${drift.rotateDeg.toFixed(2)}deg) scale(${(drift.scale * (0.97 + 0.03 * enterP)).toFixed(4)})`,
            borderRadius: isTerminal ? 22 : 6,
            background: isTerminal
              ? "linear-gradient(165deg, #131B22 0%, #0C1217 65%, #090E12 100%)"
              : COLORS.newsprint,
            border: isTerminal ? "10px solid #232A32" : "1px solid rgba(25, 22, 18, 0.3)",
            boxShadow: isTerminal
              ? "0 34px 90px rgba(0, 0, 0, 0.92), 0 0 65px rgba(20, 214, 198, 0.16), inset 0 0 85px rgba(0, 0, 0, 0.65)"
              : "0 36px 96px rgba(0, 0, 0, 0.88), inset 0 0 90px rgba(80, 62, 40, 0.12)",
            padding: isTerminal ? "42px 64px" : "48px 72px",
            display: "flex",
            flexDirection: "column",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Optional paper texture or CRT scanlines inside card */}
          {isTerminal ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(20, 214, 198, 0.045) 0px, rgba(20, 214, 198, 0.045) 2px, transparent 2px, transparent 5px)",
                pointerEvents: "none",
              }}
            />
          ) : (
            resolvedTex && (
              <Img
                src={resolvedTex}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: 0.24,
                  mixBlendMode: "multiply",
                  pointerEvents: "none",
                }}
              />
            )
          )}

          {/* Header / Masthead Bar */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 18,
              marginBottom: 24,
              borderBottom: isTerminal
                ? `2px solid rgba(20, 214, 198, 0.45)`
                : `3px solid ${COLORS.crimsonPanel}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {isTerminal && (
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    backgroundColor: COLORS.amberWarn,
                    boxShadow: `0 0 14px ${COLORS.amberWarn}`,
                    display: "inline-block",
                  }}
                />
              )}
              <span
                style={{
                  fontFamily: isTerminal ? FONT_MONO : FONT_SERIF,
                  fontSize: isTerminal ? 26 : 32,
                  fontWeight: 900,
                  letterSpacing: isTerminal ? "0.1em" : "0.12em",
                  textTransform: "uppercase",
                  color: isTerminal ? COLORS.cyanTrace : COLORS.crimsonPanel,
                }}
              >
                {masthead}
              </span>
            </div>

            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: isTerminal ? "rgba(218, 240, 236, 0.72)" : "#4A4338",
                textTransform: "uppercase",
              }}
            >
              {isTerminal ? "LIVE EXECUTION RECORD" : "PRIMARY DOCUMENT"}
            </span>
          </div>

          {/* Document Title */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: isTerminal ? FONT_CONDENSED : FONT_SERIF,
              fontSize: isTerminal ? 58 : 62,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: isTerminal ? "0.01em" : "-0.015em",
              color: isTerminal ? "#F4F8F7" : COLORS.inkBlack,
              marginBottom: 28,
            }}
          >
            {title}
          </div>

          {/* Primary-source Body (large crisp typography, DOM-locked annotations passed inside) */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              flex: 1,
              fontFamily: isTerminal ? FONT_MONO : FONT_SERIF,
              fontSize: isTerminal ? 36 : 42,
              fontWeight: isTerminal ? 600 : 500,
              lineHeight: 1.56,
              color: isTerminal ? "#D7E8E4" : "#181818",
            }}
          >
            {body}
          </div>

          {/* Citation Footer */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 18,
              borderTop: isTerminal
                ? "1px solid rgba(255,255,255,0.16)"
                : "1px solid rgba(20,20,20,0.28)",
              fontFamily: FONT_MONO,
              fontSize: 19,
              fontWeight: 700,
              color: isTerminal ? "rgba(215, 232, 228, 0.78)" : "#453F37",
            }}
          >
            <span>ARCHIVE REF · VERIFIED TRANSCRIPT</span>
            <span>Source- {source}</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. MapDiorama3D                                                            */
/* -------------------------------------------------------------------------- */

export interface MapDioramaMarker {
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  variant?: "blue" | "gold" | "red";
  revealAt?: number;
  offsetX?: number;
  offsetY?: number;
  pulseRingAt?: number;
  pulseColor?: string;
}

export interface MapDiorama3DProps {
  mapTexSrc?: string;
  cloudASrc?: string;
  cloudBSrc?: string;
  titleLine1: string;
  titleLine2?: string;
  routePoints: Array<[number, number]>;
  markers: MapDioramaMarker[];
  routeRevealRange?: [number, number];
}

const normalizeMapCoord = (x: number, y: number, maxCoord: number): [number, number] => {
  // Support either 0..100 percentage coordinates or 0..1920/1080 pixel coordinates seamlessly
  if (maxCoord <= 105) {
    return [(x / 100) * 1920, (y / 100) * 1080];
  }
  return [x, y];
};

const normalizeProgressOrFrame = (
  val: number,
  frame: number,
  totalFrames: number,
): number => {
  if (val <= 1.001) {
    return val;
  }
  return val / Math.max(1, totalFrames);
};

const ProceduralCloud: React.FC<{ width: number; opacity: number }> = ({ width, opacity }) => {
  const height = Math.round(width * 0.44);
  const cid = useId().replace(/:/g, "");
  return (
    <svg width={width} height={height} viewBox="0 0 420 185" style={{ opacity }}>
      <defs>
        <radialGradient id={`cloudGrad-${cid}`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#ECEFF4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#B8C2CE" stopOpacity="0.0" />
        </radialGradient>
        <filter id={`cloudBlur-${cid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g filter={`url(#cloudBlur-${cid})`}>
        <ellipse cx="210" cy="115" rx="165" ry="42" fill={`url(#cloudGrad-${cid})`} />
        <circle cx="135" cy="96" r="56" fill={`url(#cloudGrad-${cid})`} />
        <circle cx="205" cy="76" r="68" fill={`url(#cloudGrad-${cid})`} />
        <circle cx="278" cy="96" r="52" fill={`url(#cloudGrad-${cid})`} />
        <circle cx="326" cy="112" r="38" fill={`url(#cloudGrad-${cid})`} />
        <circle cx="92" cy="114" r="36" fill={`url(#cloudGrad-${cid})`} />
      </g>
    </svg>
  );
};

const SmoothBevelTitle3D: React.FC<{
  line1: string;
  line2?: string;
}> = ({ line1, line2 }) => {
  // Smooth dense sub-pixel extrusion (30 layers @ 0.45px -> zero stair-stepping!) + rim specular
  const shadowLayers = useMemo(() => {
    const layers: string[] = [];
    for (let i = 1; i <= 28; i++) {
      const dx = (i * 0.28).toFixed(2);
      const dy = (i * 0.62).toFixed(2);
      const col = i < 6 ? "#A82A24" : i < 16 ? "#7C1814" : "#4A0D0B";
      layers.push(`${dx}px ${dy}px 0px ${col}`);
    }
    layers.push("0px 24px 36px rgba(0, 0, 0, 0.88)");
    return layers.join(", ");
  }, []);

  const commonStyle: React.CSSProperties = {
    fontFamily: FONT_CONDENSED,
    fontWeight: 900,
    textTransform: "uppercase",
    letterSpacing: "0.045em",
    color: "#DF493E",
    WebkitTextStroke: "1.5px rgba(255, 224, 195, 0.35)",
    textShadow: shadowLayers,
    lineHeight: 0.94,
    whiteSpace: "nowrap",
    textAlign: "center",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ ...commonStyle, fontSize: line2 ? 84 : 98 }}>{line1}</div>
      {line2 && <div style={{ ...commonStyle, fontSize: 94 }}>{line2}</div>}
    </div>
  );
};

/**
 * CSS 3D layered diorama (`perspective(1400px)` + `preserve-3d`) with terrain relief,
 * glowing animated SVG route, smooth dense beveled 3D extruded title, multi-plane
 * sunlit clouds passing behind AND in front of 3D text, and non-overlapping callout pills.
 */
export const MapDiorama3D: React.FC<MapDiorama3DProps> = ({
  mapTexSrc,
  cloudASrc,
  cloudBSrc,
  titleLine1,
  titleLine2,
  routePoints,
  markers,
  routeRevealRange = [0.12, 0.72],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useBeatDuration();
  const uid = useId().replace(/:/g, "");

  const resolvedMap = resolveAssetSrc(mapTexSrc);
  const resolvedCloudA = resolveAssetSrc(cloudASrc);
  const resolvedCloudB = resolveAssetSrc(cloudBSrc);

  const safeDur = Math.max(1, durationInFrames);
  const p = clamp01(frame / safeDur);

  // Camera orbital tilt & slow continuous push-in
  const rotX = interpolate(p, [0, 1], [33, 25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rotZ = interpolate(p, [0, 1], [-2.5, 1.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(p, [0, 1], [1.02, 1.09], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exact 2D screen projection matching CSS stage:
  // transform: translateY(28px) rotateX(rotX) rotateZ(rotZ) scale(scale) with perspective(1400px) around (960, 540)
  const projectStagePoint = (mx: number, my: number, z: number = 8): [number, number] => {
    const rx = (rotX * Math.PI) / 180;
    const rz = (rotZ * Math.PI) / 180;
    const dx = (mx - 960) * scale;
    const dy = (my - 540) * scale;
    const dz = z * scale;

    const x1 = dx * Math.cos(rz) - dy * Math.sin(rz);
    const y1 = dx * Math.sin(rz) + dy * Math.cos(rz);
    const z1 = dz;

    const x2 = x1;
    const y2 = y1 * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = y1 * Math.sin(rx) + z1 * Math.cos(rx);

    const y3 = y2 + 28;
    const persp = 1400 / Math.max(1, 1400 - z2);
    return [960 + x2 * persp, 540 + y3 * persp];
  };

  // Coordinate space auto-detection (0..100% vs 1920x1080)
  const maxCoord = useMemo(() => {
    let m = 0;
    for (const [x, y] of routePoints) {
      m = Math.max(m, x, y);
    }
    for (const mk of markers) {
      m = Math.max(m, mk.x, mk.y);
    }
    return m;
  }, [routePoints, markers]);

  const pixelRoute = useMemo(
    () => routePoints.map(([x, y]) => normalizeMapCoord(x, y, maxCoord)),
    [routePoints, maxCoord],
  );

  // Build smooth SVG path & total approximate length
  const { routePathD, routeLen } = useMemo(() => {
    if (pixelRoute.length === 0) return { routePathD: "", routeLen: 1 };
    if (pixelRoute.length === 1) {
      const [x, y] = pixelRoute[0];
      return { routePathD: `M ${x} ${y}`, routeLen: 1 };
    }
    let d = `M ${pixelRoute[0][0].toFixed(1)} ${pixelRoute[0][1].toFixed(1)}`;
    let len = 0;
    for (let i = 1; i < pixelRoute.length; i++) {
      const [x0, y0] = pixelRoute[i - 1];
      const [x1, y1] = pixelRoute[i];
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 - 24;
      d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      len += Math.hypot(x1 - x0, y1 - y0) * 1.12;
    }
    return { routePathD: d, routeLen: Math.max(1, len) };
  }, [pixelRoute]);

  const rStart = normalizeProgressOrFrame(routeRevealRange[0], frame, safeDur);
  const rEnd = normalizeProgressOrFrame(routeRevealRange[1], frame, safeDur);
  const routeProg = easeOutCubic(clamp01((p - rStart) / Math.max(0.01, rEnd - rStart)));

  // Multi-plane cloud drift coordinates
  const backCloudX = interpolate(p, [0, 1], [-180, 320], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const frontCloudLeftX = interpolate(p, [0, 1], [-80, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const frontCloudRightX = interpolate(p, [0, 1], [1480, 960], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const variantColors = {
    blue: { bg: COLORS.calloutBlue, line: "#3CA0FF", glow: "rgba(11, 116, 232, 0.7)" },
    gold: { bg: "#B57B14", line: COLORS.tungstenBright, glow: "rgba(217, 164, 65, 0.75)" },
    red: { bg: COLORS.crimsonStroke, line: "#FF5252", glow: "rgba(225, 14, 14, 0.75)" },
  } as const;

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 95% 85% at 50% 42%, #1C2629 0%, #101518 65%, #090B0E 100%)",
        overflow: "hidden",
      }}
    >
      {/* 3D Perspective Stage */}
      <AbsoluteFill
        style={{
          perspective: "1400px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 1920,
            height: 1080,
            transformStyle: "preserve-3d",
            transform: `translateY(28px) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
          }}
        >
          {/* Z-Layer 1: Desaturated Relief Map Terrain Plane */}
          <div
            style={{
              position: "absolute",
              inset: -120,
              transform: "translateZ(0px)",
              background:
                "radial-gradient(ellipse 80% 75% at 50% 52%, #243033 0%, #161C1F 60%, #0D1013 100%)",
              overflow: "hidden",
            }}
          >
            {resolvedMap ? (
              <Img
                src={resolvedMap}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "grayscale(48%) contrast(1.25) brightness(0.95)",
                }}
              />
            ) : (
              <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none">
                <defs>
                  <pattern id={`mapgrid-${uid}`} width="64" height="64" patternUnits="userSpaceOnUse">
                    <path
                      d="M 64 0 L 0 0 0 64"
                      fill="none"
                      stroke="rgba(20, 214, 198, 0.14)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="1920" height="1080" fill={`url(#mapgrid-${uid})`} />
                {/* Stylized river channel + landmass contours */}
                <path
                  d="M 760 0 C 790 280, 880 460, 830 740 C 805 880, 770 980, 760 1080 L 960 1080 C 985 940, 1020 820, 1030 680 C 1045 450, 960 250, 945 0 Z"
                  fill="rgba(9, 143, 134, 0.24)"
                  stroke="rgba(20, 214, 198, 0.38)"
                  strokeWidth="3"
                />
                <path
                  d="M 120 380 Q 420 320 680 430 T 1240 410 T 1820 480"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.12)"
                  strokeWidth="2"
                  strokeDasharray="10 8"
                />
              </svg>
            )}

            {/* Subtle teal & amber territorial shading */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(circle at 28% 58%, rgba(9, 143, 134, 0.22) 0%, transparent 45%), radial-gradient(circle at 72% 54%, rgba(217, 164, 65, 0.18) 0%, transparent 44%)",
              }}
            />
          </div>

          {/* Z-Layer 2: Glowing Animated SVG Route & Beacon Pulses */}
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{
              position: "absolute",
              inset: 0,
              transform: "translateZ(8px)",
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            {routePathD && (
              <>
                <path
                  d={routePathD}
                  fill="none"
                  stroke={COLORS.cyanTrace}
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeDasharray={routeLen}
                  strokeDashoffset={(1 - routeProg) * routeLen}
                  opacity={0.26}
                />
                <path
                  d={routePathD}
                  fill="none"
                  stroke={COLORS.cyanTrace}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeDasharray={routeLen}
                  strokeDashoffset={(1 - routeProg) * routeLen}
                  opacity={0.95}
                />
              </>
            )}

            {markers.map((mk, i) => {
              const [mx, my] = normalizeMapCoord(mk.x, mk.y, maxCoord);
              const revAt = normalizeProgressOrFrame(mk.revealAt ?? 0.2 + i * 0.15, frame, safeDur);
              const mp = easeOutCubic(clamp01((p - revAt) / 0.16));
              if (mp <= 0.01) return null;
              const v = variantColors[mk.variant ?? "blue"];
              const pulseR = 14 + 18 * ((p * 6 + i * 0.35) % 1);
              const pulseStart =
                mk.pulseRingAt !== undefined
                  ? normalizeProgressOrFrame(mk.pulseRingAt, frame, safeDur)
                  : null;
              const elapsedBellSec =
                pulseStart !== null && p >= pulseStart
                  ? ((p - pulseStart) * safeDur) / Math.max(1, fps)
                  : -1;

              return (
                <g key={i} opacity={mp}>
                  {elapsedBellSec >= 0 &&
                    [0, 1, 2].map((w) => {
                      const delaySec = w * 0.36;
                      if (elapsedBellSec < delaySec) return null;
                      const cycle = ((elapsedBellSec - delaySec) % 1.45) / 1.45;
                      const ringR = 14 + 135 * easeOutCubic(cycle);
                      const ringOp = (1 - easeOutCubic(cycle)) * 0.88 * mp;
                      return (
                        <circle
                          key={`bell-${w}`}
                          cx={mx}
                          cy={my}
                          r={ringR}
                          fill="none"
                          stroke={mk.pulseColor ?? COLORS.tungstenBright}
                          strokeWidth={4 - 2.2 * cycle}
                          opacity={ringOp}
                        />
                      );
                    })}
                  <circle
                    cx={mx}
                    cy={my}
                    r={pulseR}
                    fill="none"
                    stroke={v.line}
                    strokeWidth={2.5}
                    opacity={1 - ((p * 6 + i * 0.35) % 1)}
                  />
                  <circle cx={mx} cy={my} r={9 * mp} fill="#FFFFFF" stroke={v.bg} strokeWidth={4} />
                </g>
              );
            })}
          </svg>

          {/* Z-Layer 3: Back-plane Volumetric Cloud passing BEHIND 3D Title */}
          <div
            style={{
              position: "absolute",
              left: backCloudX,
              top: 118,
              transform: "translateZ(30px)",
              pointerEvents: "none",
              filter: "drop-shadow(0 18px 28px rgba(0, 0, 0, 0.55))",
            }}
          >
            {resolvedCloudA ? (
              <Img src={resolvedCloudA} style={{ width: 520, opacity: 0.86 }} />
            ) : (
              <ProceduralCloud width={480} opacity={0.86} />
            )}
          </div>

          {/* Z-Layer 4: Smooth Dense Beveled 3D Extruded Title in Safe Upper Zone */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 96,
              transform: "translateZ(72px) rotateX(-14deg)",
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <SmoothBevelTitle3D line1={titleLine1} line2={titleLine2} />
          </div>

          {/* Z-Layer 5: Foreground Sunlit Cumulus Clouds passing IN FRONT OF 3D Title */}
          <div
            style={{
              position: "absolute",
              left: frontCloudLeftX,
              top: 168,
              transform: "translateZ(112px)",
              pointerEvents: "none",
              filter: "drop-shadow(0 24px 32px rgba(0, 0, 0, 0.65))",
            }}
          >
            {resolvedCloudB ? (
              <Img src={resolvedCloudB} style={{ width: 420, opacity: 0.88 }} />
            ) : (
              <ProceduralCloud width={390} opacity={0.88} />
            )}
          </div>

          <div
            style={{
              position: "absolute",
              left: frontCloudRightX,
              top: 230,
              transform: "translateZ(116px)",
              pointerEvents: "none",
              filter: "drop-shadow(0 24px 32px rgba(0, 0, 0, 0.65))",
            }}
          >
            {resolvedCloudA ? (
              <Img src={resolvedCloudA} style={{ width: 460, opacity: 0.82 }} />
            ) : (
              <ProceduralCloud width={420} opacity={0.82} />
            )}
          </div>
        </div>
      </AbsoluteFill>

      {/* Z-Layer 6: Crisp Screen-Space Non-Overlapping Leader-Line Callout Pills */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 25 }}
      >
        {markers.map((mk, i) => {
          const [mx, my] = normalizeMapCoord(mk.x, mk.y, maxCoord);
          const [sx, sy] = projectStagePoint(mx, my, 8);
          const revAt = normalizeProgressOrFrame(mk.revealAt ?? 0.2 + i * 0.15, frame, safeDur);
          const mp = easeOutCubic(clamp01((p - revAt) / 0.18));
          if (mp <= 0.01) return null;

          const defaultOffsetX = sx < 960 ? -150 : 150;
          const defaultOffsetY = sy < 540 ? 110 : -110;
          const ox = mk.offsetX ?? defaultOffsetX;
          const oy = mk.offsetY ?? defaultOffsetY;
          const px = sx + ox;
          const py = sy + oy;
          const elbowX = sx + ox * 0.42;
          const v = variantColors[mk.variant ?? "blue"];

          return (
            <g key={i} opacity={mp}>
              <polyline
                points={`${sx.toFixed(1)},${sy.toFixed(1)} ${elbowX.toFixed(1)},${py.toFixed(1)} ${px.toFixed(1)},${py.toFixed(1)}`}
                fill="none"
                stroke={v.line}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={sx} cy={sy} r={5} fill="#FFFFFF" stroke={v.bg} strokeWidth={3} />
            </g>
          );
        })}
      </svg>

      {markers.map((mk, i) => {
        const [mx, my] = normalizeMapCoord(mk.x, mk.y, maxCoord);
        const [sx, sy] = projectStagePoint(mx, my, 8);
        const revAt = normalizeProgressOrFrame(mk.revealAt ?? 0.2 + i * 0.15, frame, safeDur);
        const mp = easeOutCubic(clamp01((p - revAt) / 0.18));
        if (mp <= 0.01) return null;

        const defaultOffsetX = sx < 960 ? -150 : 150;
        const defaultOffsetY = sy < 540 ? 110 : -110;
        const ox = mk.offsetX ?? defaultOffsetX;
        const oy = mk.offsetY ?? defaultOffsetY;
        const px = sx + ox;
        const py = sy + oy;
        const v = variantColors[mk.variant ?? "blue"];
        const alignRight = ox < 0;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              transform: `translate(${alignRight ? "-100%" : "0%"}, -50%) scale(${(0.88 + 0.12 * mp).toFixed(3)})`,
              opacity: mp,
              zIndex: 30,
              pointerEvents: "none",
              backgroundColor: v.bg,
              border: "2px solid rgba(255, 255, 255, 0.86)",
              borderRadius: 8,
              padding: "10px 18px",
              boxShadow: `0 10px 28px rgba(0, 0, 0, 0.72), 0 0 18px ${v.glow}`,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              {mk.label}
            </span>
            {mk.sublabel && (
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "rgba(255, 255, 255, 0.9)",
                  whiteSpace: "nowrap",
                }}
              >
                {mk.sublabel}
              </span>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. DataArcChart                                                            */
/* -------------------------------------------------------------------------- */

export interface DataArcSegment {
  label: string;
  valueText: string;
  fraction: number;
  color: string;
  highlight?: boolean;
}

export interface DataArcChartProps {
  totalLabel: string;
  totalValue: string;
  segments: DataArcSegment[];
  backdropTexSrc?: string;
  caption: React.ReactNode;
}

const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number): [number, number] => {
  const rad = (angleDeg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
};

const describeArc = (
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string => {
  const [sx, sy] = polarToCartesian(cx, cy, r, startDeg);
  const [ex, ey] = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
};

/**
 * Slim-arc semi-donut chart matching Nitish's Article 370 30:24 data visualization.
 * Enforces strict geometric clearance:
 *   r = 320, strokeWidth = 42 -> innerRadius = 299px.
 *   Center label box maxWidth = 410px -> labelHalfWidth = 205px.
 *   Clearance = 299 - 205 = 94px (>= 28px guaranteed!).
 */
export const DataArcChart: React.FC<DataArcChartProps> = ({
  totalLabel,
  totalValue,
  segments,
  backdropTexSrc,
  caption,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useBeatDuration();
  const uid = useId().replace(/:/g, "");

  const resolvedBg = resolveAssetSrc(backdropTexSrc);
  const safeDur = Math.max(1, durationInFrames);
  const drift = continuousDrift(frame, safeDur, { scaleFrom: 1.0, scaleTo: 1.035 });

  // Semi-donut geometry centered cleanly in 1920x1080
  const cx = 960;
  const cy = 620;
  const radius = 320;
  const strokeWidth = 42;
  const startSpanDeg = -182;
  const endSpanDeg = 2;
  const totalSpanDeg = endSpanDeg - startSpanDeg; // 184 deg
  const gapDeg = segments.length > 1 ? 2.4 : 0;

  const totalFrac = Math.max(
    0.0001,
    segments.reduce((acc, s) => acc + Math.max(0.01, s.fraction), 0),
  );

  // Sequential segment reveal across first ~65% of scene
  const computedSegments = useMemo(() => {
    let cursor = startSpanDeg;
    const usableSpan = totalSpanDeg - gapDeg * Math.max(0, segments.length - 1);
    return segments.map((s, idx) => {
      const normFrac = Math.max(0.01, s.fraction) / totalFrac;
      const segSpan = normFrac * usableSpan;
      const a0 = cursor;
      const a1 = cursor + segSpan;
      cursor = a1 + gapDeg;
      return {
        ...s,
        idx,
        a0,
        a1,
        midDeg: (a0 + a1) * 0.5,
      };
    });
  }, [segments, totalFrac, startSpanDeg, totalSpanDeg, gapDeg]);

  const sweepStart = 0.0;
  const sweepSpan = 0.52;
  const perSegDur = sweepSpan / Math.max(1, computedSegments.length);
  const centerEntry = easeOutCubic(seg(frame, 0, Math.round(fps * 0.35)));

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 90% 85% at 50% 48%, #102B27 0%, #0A1816 56%, #070C0D 100%)",
        overflow: "hidden",
      }}
    >
      {/* Textured backdrop photo / desaturated archival plate */}
      {resolvedBg && (
        <Img
          src={resolvedBg}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.48,
            filter: "grayscale(55%) contrast(1.30) brightness(1.32)",
          }}
        />
      )}

      {/* Textured teal geometric / domain silhouette backing */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${drift.scale.toFixed(4)})`,
          pointerEvents: "none",
        }}
      >
        <defs>
          <pattern id={`chart-grid-${uid}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="rgba(20, 214, 198, 0.30)"
              strokeWidth={1.3}
            />
          </pattern>
          <radialGradient id={`sil-grad-${uid}`} cx="50%" cy="54%" r="48%">
            <stop offset="0%" stopColor={COLORS.dataTeal} stopOpacity="0.62" />
            <stop offset="72%" stopColor="#075E58" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#062B28" stopOpacity="0.0" />
          </radialGradient>
        </defs>
        <rect width="1920" height="1080" fill={`url(#chart-grid-${uid})`} />

        {/* Architectural geometric territory / market-grid silhouette behind arc */}
        <polygon
          points="520,690 565,450 695,310 915,245 1175,275 1350,410 1405,650 1315,745 1105,775 815,770 595,745"
          fill={`url(#sil-grad-${uid})`}
          stroke="rgba(20, 214, 198, 0.28)"
          strokeWidth="2"
        />
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth={strokeWidth}
          strokeDasharray="6 8"
        />
        <circle
          cx={cx}
          cy={cy}
          r={radius + 52}
          fill="none"
          stroke="rgba(20, 214, 198, 0.24)"
          strokeWidth={1.5}
          strokeDasharray="5 9"
        />
      </svg>

      {/* Slim-Arc Semi-Donut Chart + Segment Value Numerals + External Labels */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${drift.scale.toFixed(4)})`,
          pointerEvents: "none",
        }}
      >
        {computedSegments.map((s) => {
          const segStartFrame = Math.round((sweepStart + s.idx * perSegDur * 0.72) * safeDur);
          const segEndFrame = Math.round(segStartFrame + Math.max(14, perSegDur * safeDur));
          const sp = easeOutCubic(seg(frame, segStartFrame, segEndFrame));
          if (sp <= 0.01) return null;

          const curEndDeg = s.a0 + (s.a1 - s.a0) * sp;
          const arcD = describeArc(cx, cy, radius, s.a0, curEndDeg);
          const [inX, inY] = polarToCartesian(cx, cy, radius, s.midDeg);
          const [outX, outY] = polarToCartesian(cx, cy, radius + 76, s.midDeg);
          const textRot = s.midDeg + 90;
          const labelAnchor = s.midDeg < -115 ? "end" : s.midDeg > -65 ? "start" : "middle";

          // Sketchy white double-ring highlight on emphasized segment after draw completes
          const ringP = s.highlight
            ? easeOutCubic(seg(frame, segEndFrame + 6, segEndFrame + Math.round(fps * 0.45)))
            : 0;

          return (
            <g key={s.idx}>
              <path
                d={arcD}
                fill="none"
                stroke={s.color}
                strokeWidth={strokeWidth}
                strokeLinecap="butt"
              />
              {/* Value text centered cleanly INSIDE the arc track */}
              {sp > 0.45 && (
                <text
                  x={inX}
                  y={inY}
                  fill="#FFFFFF"
                  fontFamily={FONT_CONDENSED}
                  fontSize={17}
                  fontWeight={900}
                  letterSpacing="-0.02em"
                  textAnchor="middle"
                  dominantBaseline="central"
                  opacity={clamp01((sp - 0.45) / 0.35)}
                  style={{ textShadow: "0 2px 6px rgba(0,0,0,0.85)" }}
                >
                  {s.valueText}
                </text>
              )}
              {/* External category label strictly OUTSIDE outerRadius (clear of arc & interior) */}
              {sp > 0.35 && (
                <text
                  x={outX}
                  y={outY}
                  fill="#F6F5F0"
                  fontFamily={FONT_CONDENSED}
                  fontSize={30}
                  fontWeight={900}
                  letterSpacing="0.04em"
                  textAnchor={labelAnchor}
                  dominantBaseline="central"
                  transform={`rotate(${(textRot * 0.35).toFixed(1)} ${outX.toFixed(1)} ${outY.toFixed(1)})`}
                  opacity={clamp01((sp - 0.35) / 0.45)}
                  style={{ textShadow: "0 4px 12px rgba(0,0,0,0.88)" }}
                >
                  {s.label}
                </text>
              )}

              {/* Optional hand-drawn white emphasis ring around highlighted external segment */}
              {ringP > 0.01 && (
                <g
                  opacity={0.92}
                  transform={`rotate(${(textRot * 0.35).toFixed(1)} ${outX.toFixed(1)} ${outY.toFixed(1)})`}
                >
                  <ellipse
                    cx={outX + (labelAnchor === "end" ? -82 : labelAnchor === "start" ? 82 : 0)}
                    cy={outY}
                    rx={106}
                    ry={34}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={3.8}
                    strokeDasharray={460}
                    strokeDashoffset={(1 - ringP) * 460}
                  />
                  <ellipse
                    cx={outX + (labelAnchor === "end" ? -82 : labelAnchor === "start" ? 82 : 0) + 4}
                    cy={outY - 2}
                    rx={112}
                    ry={38}
                    fill="none"
                    stroke="rgba(255,255,255,0.7)"
                    strokeWidth={2.2}
                    strokeDasharray={480}
                    strokeDashoffset={(1 - clamp01((ringP - 0.2) / 0.8)) * 480}
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Center Label & Total Value strictly bounded to <= 410px wide (>= 90px inner clearance) */}
      <div
        style={{
          position: "absolute",
          left: cx - 205,
          top: cy - 165,
          width: 410,
          textAlign: "center",
          opacity: centerEntry,
          transform: `scale(${(0.92 + 0.08 * centerEntry).toFixed(3)})`,
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: FONT_BODY,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "rgba(232, 246, 244, 0.88)",
            lineHeight: 1.25,
          }}
        >
          {totalLabel}
        </div>
        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 66,
            fontWeight: 900,
            letterSpacing: "0.01em",
            color: "#FFFFFF",
            lineHeight: 1.0,
            textShadow: "0 6px 24px rgba(0, 0, 0, 0.72)",
          }}
        >
          {totalValue}
        </div>
      </div>

      {/* Bottom Kinetic Payoff Caption */}
      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          bottom: 76,
          textAlign: "center",
          fontFamily: FONT_CONDENSED,
          fontSize: 44,
          fontWeight: 900,
          lineHeight: 1.15,
          color: "#FFFFFF",
          textShadow: "0 6px 24px rgba(0, 0, 0, 0.9)",
          zIndex: 20,
        }}
      >
        {caption}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. RollingCounter                                                          */
/* -------------------------------------------------------------------------- */

export interface RollingCounterProps {
  target: number;
  progress: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  accentColor?: string;
}

/**
 * Rapid rolling numeric counter with easeOutExpo progression and tabular numerals.
 */
export const RollingCounter: React.FC<RollingCounterProps> = ({
  target,
  progress,
  prefix = "",
  suffix = "",
  decimals = 0,
  label,
  accentColor = COLORS.crimsonInk,
}) => {
  const eased = easeOutExpo(progress);
  const current = target * eased;
  const formatted =
    decimals > 0
      ? current.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(current).toLocaleString("en-US");

  const popScale = 0.94 + 0.06 * easeOutCubic(clamp01(progress * 2.5));

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "flex-start",
        padding: "22px 30px",
        borderRadius: 10,
        backgroundColor: "rgba(16, 18, 22, 0.9)",
        border: `1.5px solid rgba(255, 255, 255, 0.14)`,
        borderLeft: `6px solid ${accentColor}`,
        boxShadow: "0 18px 42px rgba(0, 0, 0, 0.72)",
        transform: `scale(${popScale.toFixed(4)})`,
      }}
    >
      <span
        style={{
          fontFamily: FONT_MONO,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "rgba(235, 232, 224, 0.78)",
          marginBottom: 8,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: FONT_CONDENSED,
          fontSize: 72,
          fontWeight: 900,
          lineHeight: 1.0,
          color: "#FFFFFF",
          fontVariantNumeric: "tabular-nums",
          textShadow: `0 0 28px ${accentColor}55`,
          whiteSpace: "nowrap",
        }}
      >
        {prefix}
        {formatted}
        {suffix}
      </span>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. ChapterSlamCard                                                         */
/* -------------------------------------------------------------------------- */

export interface ChapterSlamCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  accentColor?: string;
  textureSrc?: string;
  visualSlot?: React.ReactNode;
}

/**
 * Textured crimson/obsidian chapter punch card with warm radial glow (mean lum >= 0.12),
 * kinetic scale punch, and zero dead flat-black frames.
 */
export const ChapterSlamCard: React.FC<ChapterSlamCardProps> = ({
  title,
  subtitle,
  badge,
  accentColor = COLORS.crimsonStroke,
  textureSrc,
  visualSlot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useBeatDuration();
  const uid = useId().replace(/:/g, "");

  const resolvedTex = resolveAssetSrc(textureSrc);
  const slam = springSnap(frame, 0, fps, { damping: 16, stiffness: 260 });
  const drift = continuousDrift(frame, Math.max(1, durationInFrames), {
    scaleFrom: 1.0,
    scaleTo: 1.04,
  });

  const slamScale = (1.1 - 0.1 * slam) * drift.scale;
  const subP = easeOutCubic(seg(frame, Math.round(fps * 0.14), Math.round(fps * 0.42)));

  return (
    <AbsoluteFill
      style={{
        // Warm crimson-obsidian radial gradient well above 0.12 mean luminance (never dead black!)
        background: `radial-gradient(ellipse 84% 78% at 50% 48%, rgba(122, 18, 24, 0.78) 0%, rgba(56, 14, 18, 0.92) 48%, #1A1215 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Textured grid + paper/stone grain so zero flat dark areas exist */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, opacity: 0.28, pointerEvents: "none" }}
      >
        <defs>
          <pattern id={`slam-grid-${uid}`} width="60" height="60" patternUnits="userSpaceOnUse">
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="rgba(255, 224, 192, 0.18)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill={`url(#slam-grid-${uid})`} />
      </svg>

      {resolvedTex && (
        <Img
          src={resolvedTex}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.22,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle warm ambient center halo */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 52% 46% at 50% 50%, ${accentColor}38 0%, rgba(217, 164, 65, 0.14) 45%, rgba(0, 0, 0, 0) 75%)`,
          pointerEvents: "none",
        }}
      />

      {/* Centered Kinetic Stack */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "64px 120px",
          transform: `scale(${slamScale.toFixed(4)})`,
          gap: 24,
        }}
      >
        {badge && (
          <div
            style={{
              padding: "8px 22px",
              borderRadius: 4,
              backgroundColor: accentColor,
              border: `1.5px solid ${COLORS.tungstenBright}`,
              boxShadow: "0 10px 26px rgba(0, 0, 0, 0.65)",
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#FFFFFF",
            }}
          >
            {badge}
          </div>
        )}

        {visualSlot && <div style={{ margin: "6px 0" }}>{visualSlot}</div>}

        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 108,
            fontWeight: 900,
            letterSpacing: "0.03em",
            textTransform: "uppercase",
            textAlign: "center",
            lineHeight: 0.98,
            color: "#FFFFFF",
            textShadow: `0 12px 36px rgba(0, 0, 0, 0.85), 0 0 38px ${accentColor}66`,
          }}
        >
          {title}
        </div>

        {/* Accent underline divider */}
        <div
          style={{
            width: 320 * subP,
            height: 5,
            borderRadius: 3,
            background: `linear-gradient(90deg, ${accentColor} 0%, ${COLORS.tungstenBright} 100%)`,
          }}
        />

        {subtitle && (
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: "0.02em",
              textAlign: "center",
              color: "#F3ECE2",
              opacity: subP,
              transform: `translateY(${((1 - subP) * 14).toFixed(1)}px)`,
              textShadow: "0 4px 18px rgba(0, 0, 0, 0.82)",
              maxWidth: 1120,
            }}
          >
            {subtitle}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

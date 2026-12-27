import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  FONT_SERIF,
  HighlightMark,
  InkCircle,
  InkUnderline,
  clamp01,
  continuousDrift,
  easeInOutCubic,
  easeOutCubic,
  seg,
  springSnap,
} from "../../../lib/nitish-doc";
import type { Ai2027Beat } from "../timeline";
import { getSubBeatSplits } from "../timeline";
import { LoopingVideoClip, StampSlam } from "./KineticOverlay";

export interface EditorialPaperSceneProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  masthead: string;
  editionTag?: string;
  headline: string;
  highlightText: string;
  circleWord?: string;
  quoteAfter?: string;
  quoteBody: string;
  citation: string;
  portraitSrc?: string;
  portraitName?: string;
  portraitRole?: string;
  cutawayVideoSrc?: string;
  cutawayImageSrc?: string;
  cutawayCaption?: string;
  stamp?: { text: string; variant?: "crimson" | "emerald" | "amber" };
  deskTheme?: "crimson" | "dark";
}

export const EditorialPaperScene: React.FC<EditorialPaperSceneProps> = ({
  beat,
  localFrame,
  durationFrames,
  masthead,
  editionTag = "PRIMARY SOURCE",
  headline,
  highlightText,
  circleWord,
  quoteAfter,
  quoteBody,
  citation,
  portraitSrc,
  portraitName,
  portraitRole,
  cutawayVideoSrc,
  cutawayImageSrc,
  cutawayCaption = "LIVE ARCHIVE",
  stamp,
  deskTheme = "crimson",
}) => {
  const { fps } = useVideoConfig();
  const splits = getSubBeatSplits(beat, durationFrames, 3);
  const s1 = splits[1] ?? Math.round(durationFrames * 0.34);
  const s2 = splits[2] ?? Math.round(durationFrames * 0.68);

  const drift = continuousDrift(localFrame, Math.max(1, durationFrames), {
    scaleFrom: 0.99,
    scaleTo: 1.07,
    xFrom: 14,
    xTo: -22,
    yFrom: 8,
    yTo: -14,
    rotateFromDeg: -1.8,
    rotateToDeg: 0.7,
  });

  // Dynamic sub-beat camera shift so paper card moves noticeably at s1 and s2 (snap-in zoom onto highlight!)
  const enterT = easeOutCubic(seg(localFrame, 0, 8));
  const enterBlur = (1 - enterT) * 3.0;
  const zoomBoost = easeInOutCubic(seg(localFrame, s1 - 8, s1 + 32)) * 0.11;
  const panShiftX = easeInOutCubic(seg(localFrame, s1 - 8, s1 + 32)) * -32;
  const panShiftY = easeInOutCubic(seg(localFrame, s2, s2 + 34)) * -20;

  // Full-bleed ~2.1s archival cutaway flash to eliminate 10–13s single-card holds
  const safeDur = Math.max(1, durationFrames);
  const flashStart = Math.round(safeDur * 0.60);
  const flashEnd = Math.min(safeDur - 42, flashStart + Math.round(Math.min(130, safeDur * 0.19)));
  const inFullCutaway =
    Boolean(cutawayVideoSrc || cutawayImageSrc) &&
    safeDur >= 340 &&
    localFrame >= flashStart &&
    localFrame < flashEnd;
  const flashDur = Math.max(1, flashEnd - flashStart);
  const flashLocal = Math.max(0, localFrame - flashStart);

  const ulProg = easeOutCubic(seg(localFrame, 14, Math.max(36, s1)));
  const hlProg = easeOutCubic(seg(localFrame, s1 - 8, s1 + 36));
  const circleProg = easeOutCubic(seg(localFrame, s1 + 18, s1 + 54));

  // Cutaway thumbnail intentionally removed from tight corner column in V3 — article gets full ~88% center stage!
  const hasCutaway = false;
  const cutawaySnap = cutawayVideoSrc || cutawayImageSrc ? springSnap(localFrame, s2 - 12, fps, { damping: 17, stiffness: 220 }) : 0;
  const cutawayTx = interpolate(cutawaySnap, [0, 1], [110, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  void cutawayCaption;
  void cutawayTx;

  const portraitSnap = springSnap(localFrame, 10, fps, { damping: 18, stiffness: 210 });

  if (inFullCutaway) {
    const fDrift = continuousDrift(flashLocal, flashDur, { scaleFrom: 1.03, scaleTo: 1.11, xFrom: -12, xTo: 12 });
    const fEnter = easeOutCubic(seg(flashLocal, 0, 8));
    return (
      <AbsoluteFill style={{ backgroundColor: "#07090D", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: -24,
            transform: `scale(${fDrift.scale.toFixed(4)}) translateX(${fDrift.x.toFixed(1)}px)`,
            filter: fEnter < 0.96 ? `blur(${((1 - fEnter) * 4).toFixed(1)}px)` : undefined,
          }}
        >
          {cutawayVideoSrc ? (
            <LoopingVideoClip
              src={cutawayVideoSrc}
              startLocal={flashStart}
              durationFrames={flashDur}
              style={{ filter: "contrast(1.06) saturate(1.05)" }}
            />
          ) : (
            <Img
              src={staticFile(cutawayImageSrc!)}
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.06) saturate(1.05)" }}
            />
          )}
        </div>
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(0,0,0,0.08) 45%, rgba(0,0,0,0.62) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 76,
            bottom: 58,
            borderLeft: `4px solid ${COLORS.tungstenBright}`,
            paddingLeft: 18,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 800, letterSpacing: "0.16em", color: COLORS.tungstenBright }}>
            {editionTag}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 900, color: "#FFFFFF", textShadow: "0 2px 14px rgba(0,0,0,0.92)" }}>
            {cutawayCaption}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Subtle warm dark studio desk backdrop (replaces loud muddy crimson vignette)
  const deskBg =
    deskTheme === "crimson"
      ? "radial-gradient(ellipse 92% 86% at 50% 48%, #26191B 0%, #160F11 58%, #0B080A 100%)"
      : "radial-gradient(ellipse 92% 86% at 50% 48%, #1C2330 0%, #11151E 62%, #090B10 100%)";

  return (
    <AbsoluteFill
      style={{
        background: deskBg,
        overflow: "hidden",
        filter: enterBlur > 0.2 ? `blur(${enterBlur.toFixed(1)}px)` : undefined,
      }}
    >
      {/* Textured desk background */}
      <Img
        src={staticFile(deskTheme === "crimson" ? "ai2027/img/crimson_desk.jpg" : "ai2027/img/dark_grid_bg.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.36,
          mixBlendMode: "multiply",
        }}
      />

      {/* Secondary angled background clipping sheet for editorial depth */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 64,
          width: 1580,
          height: 920,
          backgroundColor: "#C8C1B2",
          transform: `rotate(${(-4.2 + drift.rotateDeg * 0.5).toFixed(2)}deg) translate(${(drift.x * 0.5).toFixed(1)}px, 12px)`,
          boxShadow: "0 28px 72px rgba(0, 0, 0, 0.72)",
          opacity: 0.72,
        }}
      />

      {/* Primary Animated Paper Sheet */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 1720,
            height: 910,
            backgroundColor: "#F6F2E9",
            borderRadius: 6,
            border: "1px solid rgba(25, 22, 18, 0.28)",
            boxShadow: "0 38px 96px rgba(0, 0, 0, 0.84), inset 0 0 60px rgba(70, 52, 32, 0.10)",
            padding: "44px 68px",
            position: "relative",
            overflow: "hidden",
            transform: `translate3d(${(drift.x + panShiftX).toFixed(1)}px, ${(drift.y + panShiftY).toFixed(1)}px, 0) rotate(${drift.rotateDeg.toFixed(2)}deg) scale(${(drift.scale + zoomBoost).toFixed(4)})`,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Paper grain overlay */}
          <Img
            src={staticFile("ai2027/img/paper_tex.jpg")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.34,
              mixBlendMode: "multiply",
              pointerEvents: "none",
            }}
          />

          {/* Masthead */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 14,
              marginBottom: 22,
              borderTop: "4px solid #141414",
              borderBottom: "4px double #141414",
              paddingTop: 12,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: "0.1em",
                color: "#3A332B",
              }}
            >
              {editionTag}
            </span>
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 36,
                fontWeight: 900,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: COLORS.crimsonPanel,
              }}
            >
              {masthead}
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 17,
                fontWeight: 800,
                color: COLORS.inkBlack,
              }}
            >
              VERIFIED RECORD
            </span>
          </div>

          {/* Main Grid: Editorial Column + Dedicated Right Column (Portrait & Non-Overlapping Cutaway) */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              flex: 1,
              display: "grid",
              gridTemplateColumns: portraitSrc || hasCutaway ? "1.42fr 0.78fr" : "1fr",
              gap: 40,
              alignItems: "stretch",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div
                  style={{
                    fontFamily: FONT_CONDENSED,
                    fontSize: 62,
                    fontWeight: 900,
                    lineHeight: 1.05,
                    color: COLORS.inkBlack,
                    textTransform: "uppercase",
                    marginBottom: 24,
                  }}
                >
                  <InkUnderline progress={ulProg} color={COLORS.crimsonInk} strokeWidth={5}>
                    <span>{headline}</span>
                  </InkUnderline>
                </div>

                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 36,
                    fontWeight: 600,
                    lineHeight: 1.48,
                    color: "#1B1B1B",
                    borderLeft: `6px solid ${COLORS.crimsonPanel}`,
                    paddingLeft: 26,
                  }}
                >
                  &ldquo;{quoteBody}
                  {highlightText && (
                    <>
                      {" "}
                      <HighlightMark progress={hlProg} color={COLORS.highlightYellow}>
                        <span style={{ fontWeight: 900, color: COLORS.inkBlack }}>
                          {highlightText}
                        </span>
                      </HighlightMark>
                    </>
                  )}
                  {circleWord && (
                    <>
                      {" "}
                      <InkCircle progress={circleProg} color={COLORS.crimsonInk} strokeWidth={5} doubleRing>
                        <span style={{ fontWeight: 900, color: COLORS.crimsonPanel }}>{circleWord}</span>
                      </InkCircle>
                    </>
                  )}
                  {quoteAfter ? <> {quoteAfter}</> : null}&rdquo;
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 18,
                  borderTop: "2px solid rgba(20, 20, 20, 0.28)",
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#332E28",
                }}
              >
                <span>SOURCE: {citation}</span>
                <span style={{ color: COLORS.crimsonPanel }}>PRIMARY EVIDENCE ARCHIVE</span>
              </div>
            </div>

            {(portraitSrc || hasCutaway) && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: portraitSrc && hasCutaway ? "space-between" : "center",
                  gap: 18,
                }}
              >
                {portraitSrc && (
                  <div
                    style={{
                      transform: `scale(${(0.94 + 0.06 * portraitSnap).toFixed(4)}) rotate(1.2deg)`,
                      opacity: clamp01(portraitSnap * 1.4),
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: "#F5F2EA",
                        padding: "12px 12px 14px",
                        border: "2px solid #222222",
                        boxShadow: "0 18px 42px rgba(0, 0, 0, 0.34)",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: hasCutaway ? 286 : 410,
                          overflow: "hidden",
                          position: "relative",
                        }}
                      >
                        <Img
                          src={staticFile(portraitSrc)}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "center top",
                            filter: "grayscale(100%) contrast(1.14) brightness(1.02)",
                          }}
                        />
                      </div>
                      {portraitName && (
                        <div
                          style={{
                            marginTop: 10,
                            fontFamily: FONT_CONDENSED,
                            fontSize: 28,
                            fontWeight: 900,
                            color: COLORS.inkBlack,
                            textTransform: "uppercase",
                          }}
                        >
                          {portraitName}
                        </div>
                      )}
                      {portraitRole && (
                        <div
                          style={{
                            fontFamily: FONT_BODY,
                            fontSize: 17,
                            fontWeight: 700,
                            color: COLORS.crimsonPanel,
                          }}
                        >
                          {portraitRole}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {hasCutaway && localFrame >= s2 - 12 && (
                  <div
                    style={{
                      width: "100%",
                      height: portraitSrc ? 248 : 320,
                      borderRadius: 12,
                      overflow: "hidden",
                      backgroundColor: "#0D1017",
                      border: `3px solid ${COLORS.tungstenBright}`,
                      boxShadow: "0 22px 54px rgba(0, 0, 0, 0.68)",
                      opacity: clamp01(cutawaySnap * 1.4),
                      transform: `translateX(${cutawayTx.toFixed(1)}px) rotate(-1.2deg)`,
                      marginTop: portraitSrc ? 0 : "auto",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: portraitSrc ? 198 : 268,
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      {cutawayVideoSrc ? (
                        <LoopingVideoClip
                          src={cutawayVideoSrc}
                          startLocal={Math.max(0, s2 - 12)}
                          durationFrames={Math.max(30, durationFrames - (s2 - 12))}
                        />
                      ) : cutawayImageSrc ? (
                        <Img
                          src={staticFile(cutawayImageSrc)}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : null}
                    </div>
                    <div
                      style={{
                        height: 50,
                        padding: "0 16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        backgroundColor: "rgba(12, 14, 20, 0.96)",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 15,
                          fontWeight: 800,
                          color: "#FFFFFF",
                          letterSpacing: "0.06em",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {cutawayCaption}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 13,
                          fontWeight: 800,
                          color: COLORS.tungstenBright,
                          flexShrink: 0,
                          marginLeft: 8,
                        }}
                      >
                        ARCHIVE
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>

      {stamp && (
        <StampSlam
          text={stamp.text}
          localFrame={localFrame}
          appearAt={Math.round(durationFrames * 0.52)}
          variant={stamp.variant ?? "crimson"}
          rotateDeg={-6}
          position={{ left: "50%", bottom: 92, transform: "translateX(-50%)" }}
        />
      )}
    </AbsoluteFill>
  );
};

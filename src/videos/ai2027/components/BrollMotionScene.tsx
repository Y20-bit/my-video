import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import {
  COLORS,
  ComingUpRibbon,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  HighlightMark,
  clamp01,
  continuousDrift,
  easeInOutCubic,
  easeOutCubic,
  seg,
} from "../../../lib/nitish-doc";
import type { Ai2027Beat } from "../timeline";
import { getSubBeatSplits } from "../timeline";
import {
  ChapterTitleCard,
  CutawayPipCard,
  EditorialHeadlinePlate,
  KineticStatPill,
  LoopingVideoClip,
  MotionPhotoLayer,
  SoundbiteVideoClip,
  StampSlam,
} from "./KineticOverlay";

export interface BrollCutItem {
  type: "video" | "image";
  src: string;
  tag?: string;
  courtesy?: string;
  wash?: "none" | "subtle-bottom" | "crimson" | "teal" | "amber" | "dark" | "neutral";
  brightness?: number;
  scaleFrom?: number;
  scaleTo?: number;
  xFrom?: number;
  xTo?: number;
  yFrom?: number;
  yTo?: number;
}

export interface BrollSplitComparison {
  leftLabel: string;
  leftSrc: string;
  leftType: "video" | "image";
  rightLabel: string;
  rightSrc: string;
  rightType: "video" | "image";
  mode?: "side-by-side" | "slider";
  swipeStartFrac?: number;
  swipeEndFrac?: number;
}

export interface BrollChapterIntro {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  theme?: "terracotta" | "slate" | "crimson";
  /** Fraction of beat duration to hold full chapter card before dissolving into footage (default 0.34) */
  holdFrac?: number;
}

export interface BrollMotionSceneProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  cuts: BrollCutItem[];
  ribbon?: { label: string; sublabel?: string };
  chapterIntro?: BrollChapterIntro;
  kicker?: string;
  headline?: React.ReactNode;
  highlightPhrase?: string;
  subtitle?: React.ReactNode;
  accentColor?: string;
  stats?: Array<{ label: string; value: string; appearFrac?: number; color?: string }>;
  stamp?: { text: string; variant?: "crimson" | "emerald" | "amber"; appearFrac?: number };
  pip?: {
    imageSrc?: string;
    videoSrc?: string;
    caption: string;
    appearFrac?: number;
    side?: "left" | "right";
  };
  splitCompare?: BrollSplitComparison;
  headlinePosition?: "bottom-left" | "top-left" | "center" | "bottom-center";
  headlineVariant?: "minimal-type" | "hero-center" | "editorial-bar" | "hidden";
  courtesy?: string;
  isSoundbite?: boolean;
  soundbiteSpeaker?: string;
  soundbiteSource?: string;
}

const washGradient = (wash: BrollCutItem["wash"] = "none"): string | null => {
  switch (wash) {
    case "subtle-bottom":
      return "linear-gradient(180deg, rgba(8, 10, 14, 0) 45%, rgba(8, 10, 14, 0.48) 100%)";
    case "crimson":
      return "linear-gradient(125deg, rgba(168, 16, 26, 0.44) 0%, rgba(42, 8, 12, 0.54) 65%, rgba(10, 8, 12, 0.70) 100%)";
    case "teal":
      return "linear-gradient(125deg, rgba(9, 143, 134, 0.36) 0%, rgba(11, 24, 28, 0.50) 65%, rgba(10, 12, 16, 0.68) 100%)";
    case "amber":
      return "linear-gradient(125deg, rgba(217, 164, 65, 0.30) 0%, rgba(36, 22, 10, 0.48) 65%, rgba(12, 10, 10, 0.68) 100%)";
    case "dark":
      return "linear-gradient(180deg, rgba(10, 12, 18, 0.32) 0%, rgba(10, 12, 18, 0.48) 60%, rgba(8, 10, 14, 0.70) 100%)";
    case "none":
    case "neutral":
    default:
      return null;
  }
};

export const BrollMotionScene: React.FC<BrollMotionSceneProps> = ({
  beat,
  localFrame,
  durationFrames,
  cuts,
  ribbon,
  chapterIntro,
  kicker,
  headline,
  highlightPhrase,
  subtitle,
  accentColor = COLORS.crimsonInk,
  stats,
  stamp,
  pip,
  splitCompare,
  headlinePosition = "bottom-center",
  headlineVariant,
  courtesy,
  isSoundbite = false,
  soundbiteSpeaker,
  soundbiteSource,
}) => {
  const safeCuts = cuts.length > 0 ? cuts : [{ type: "image" as const, src: "ai2027/img/dark_grid_bg.jpg" }];
  const soundbiteMode = Boolean(isSoundbite);
  const effectiveHeadlineVariant =
    headlineVariant ?? (soundbiteMode ? "hidden" : "hero-center");
  const splits = getSubBeatSplits(beat, durationFrames, Math.min(3, safeCuts.length));

  let activeIdx = 0;
  for (let i = 0; i < splits.length - 1; i++) {
    if (localFrame >= splits[i]) {
      activeIdx = i;
    }
  }
  activeIdx = Math.min(activeIdx, safeCuts.length - 1);

  const segStart = splits[activeIdx] ?? 0;
  const segEnd = splits[activeIdx + 1] ?? durationFrames;
  const segDur = Math.max(1, segEnd - segStart);
  const segLocal = Math.max(0, localFrame - segStart);
  const activeCut = safeCuts[activeIdx];

  // Signature Dhruv Rathee zoom-out + brief blur entry on incoming B-roll cuts
  const entryZoomBoost = !soundbiteMode ? (1 - easeOutCubic(seg(segLocal, 0, 14))) * 0.10 : 0;
  const entryBlurPx = !soundbiteMode && activeIdx > 0 ? (1 - easeOutCubic(seg(segLocal, 0, 12))) * 5.0 : 0;

  const cutDrift = continuousDrift(segLocal, segDur, {
    scaleFrom: activeCut.scaleFrom ?? (soundbiteMode ? 1.0 : activeIdx % 2 === 0 ? 1.02 : 1.09),
    scaleTo: activeCut.scaleTo ?? (soundbiteMode ? 1.025 : activeIdx % 2 === 0 ? 1.09 : 1.01),
    xFrom: activeCut.xFrom ?? (soundbiteMode ? 0 : activeIdx % 2 === 0 ? -14 : 14),
    xTo: activeCut.xTo ?? (soundbiteMode ? 0 : activeIdx % 2 === 0 ? 14 : -14),
    yFrom: activeCut.yFrom ?? (soundbiteMode ? 0 : activeIdx % 2 === 0 ? 6 : -6),
    yTo: activeCut.yTo ?? (soundbiteMode ? 0 : activeIdx % 2 === 0 ? -6 : 6),
  });

  // Subtle flash/crossfade settle on internal sub-cut transitions
  const cutFlash = !soundbiteMode && activeIdx > 0 ? clamp01(1 - seg(segLocal, 0, 10)) * 0.22 : 0;

  // Chapter intertitle fade envelope (optional beat lead-in)
  const chapterEnd = chapterIntro ? Math.round(durationFrames * (chapterIntro.holdFrac ?? 0.34)) : 0;
  const chapterFadeOut = chapterIntro ? clamp01(1 - seg(localFrame, Math.max(12, chapterEnd - 14), chapterEnd)) : 0;
  const showChapter = Boolean(chapterIntro) && chapterFadeOut > 0.01;

  // Split comparison slider progress (only used when mode === "slider")
  const swipeStart = Math.round(durationFrames * (splitCompare?.swipeStartFrac ?? 0.14));
  const swipeEnd = Math.round(durationFrames * (splitCompare?.swipeEndFrac ?? 0.86));
  const isSideBySide = (splitCompare?.mode ?? "side-by-side") === "side-by-side";
  const sliderPct = splitCompare
    ? interpolate(
        easeInOutCubic(seg(localFrame, swipeStart, swipeEnd)),
        [0, 1],
        [74, 24],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 50;

  const hlProg = easeOutCubic(seg(localFrame, Math.round(durationFrames * 0.05), Math.round(durationFrames * 0.19)));
  const activeWash = washGradient(activeCut.wash ?? "none");
  const resolvedCourtesy = courtesy ?? activeCut.courtesy ?? soundbiteSource;
  const speakerParts = (soundbiteSpeaker ?? "").split("·").map((p) => p.trim()).filter(Boolean);
  const speakerName = speakerParts[0] ?? "";
  const speakerRole = speakerParts.slice(1).join(" · ");
  const lowerThirdReveal = easeOutCubic(seg(localFrame, 2, 18));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1016", overflow: "hidden" }}>
      {splitCompare && isSideBySide ? (
        <AbsoluteFill style={{ display: "flex", flexDirection: "row" }}>
          {/* Left 50% Full-Height Panel */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden", backgroundColor: "#090B10" }}>
            <div
              style={{
                position: "absolute",
                inset: -16,
                transform: `scale(${(1.03 + 0.04 * (localFrame / Math.max(1, durationFrames))).toFixed(4)})`,
              }}
            >
              {splitCompare.leftType === "video" ? (
                <LoopingVideoClip
                  src={splitCompare.leftSrc}
                  startLocal={0}
                  durationFrames={durationFrames}
                  style={{ filter: "brightness(1.02) contrast(1.05)" }}
                />
              ) : (
                <MotionPhotoLayer src={splitCompare.leftSrc} localFrame={localFrame} durationFrames={durationFrames} />
              )}
            </div>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 66,
                transform: "translateX(-50%)",
                padding: "8px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(92, 12, 18, 0.88)",
                border: `2px solid ${COLORS.crimsonInk}`,
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "0.14em",
                zIndex: 26,
                boxShadow: "0 10px 28px rgba(0,0,0,0.6)",
              }}
            >
              {splitCompare.leftLabel}
            </div>
          </div>

          {/* Center Glowing Hairline Divider */}
          <div
            style={{
              width: 6,
              backgroundColor: COLORS.tungstenBright,
              boxShadow: "0 0 26px rgba(240, 192, 96, 0.85)",
              zIndex: 28,
              flexShrink: 0,
            }}
          />

          {/* Right 50% Full-Height Panel */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden", backgroundColor: "#090B10" }}>
            <div
              style={{
                position: "absolute",
                inset: -16,
                transform: `scale(${(1.02 + 0.05 * (localFrame / Math.max(1, durationFrames))).toFixed(4)})`,
              }}
            >
              {splitCompare.rightType === "video" ? (
                <LoopingVideoClip
                  src={splitCompare.rightSrc}
                  startLocal={0}
                  durationFrames={durationFrames}
                  style={{ filter: "brightness(1.04) contrast(1.04)" }}
                />
              ) : (
                <MotionPhotoLayer src={splitCompare.rightSrc} localFrame={localFrame} durationFrames={durationFrames} />
              )}
            </div>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 66,
                transform: "translateX(-50%)",
                padding: "8px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(8, 56, 46, 0.88)",
                border: `2px solid ${COLORS.cyanTrace}`,
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "0.14em",
                zIndex: 26,
                boxShadow: "0 10px 28px rgba(0,0,0,0.6)",
              }}
            >
              {splitCompare.rightLabel}
            </div>
          </div>
        </AbsoluteFill>
      ) : splitCompare ? (
        <AbsoluteFill>
          {/* Right / After layer */}
          <AbsoluteFill>
            {splitCompare.rightType === "video" ? (
              <div
                style={{
                  position: "absolute",
                  inset: -30,
                  transform: `scale(${cutDrift.scale.toFixed(4)}) translateX(${cutDrift.x.toFixed(1)}px)`,
                }}
              >
                <LoopingVideoClip
                  src={splitCompare.rightSrc}
                  startLocal={0}
                  durationFrames={durationFrames}
                  style={{ filter: "brightness(1.02) contrast(1.04)" }}
                />
              </div>
            ) : (
              <MotionPhotoLayer src={splitCompare.rightSrc} localFrame={localFrame} durationFrames={durationFrames} />
            )}
          </AbsoluteFill>

          {/* Left / Before clipped layer */}
          <AbsoluteFill
            style={{
              clipPath: `inset(0 ${(100 - sliderPct).toFixed(2)}% 0 0)`,
            }}
          >
            {splitCompare.leftType === "video" ? (
              <LoopingVideoClip
                src={splitCompare.leftSrc}
                startLocal={0}
                durationFrames={durationFrames}
                style={{ filter: "brightness(1.02) contrast(1.04)" }}
              />
            ) : (
              <MotionPhotoLayer
                src={splitCompare.leftSrc}
                localFrame={localFrame}
                durationFrames={durationFrames}
                scaleFrom={1.08}
                scaleTo={1.16}
                filter="brightness(1.06) contrast(1.16) saturate(1.1)"
              />
            )}
          </AbsoluteFill>

          {/* Divider vertical line & labels */}
          <div
            style={{
              position: "absolute",
              left: `${sliderPct.toFixed(2)}%`,
              top: 0,
              bottom: 0,
              width: 6,
              backgroundColor: COLORS.tungstenBright,
              boxShadow: "0 0 24px rgba(240, 192, 96, 0.85)",
              zIndex: 25,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 64,
              top: 120,
              padding: "10px 22px",
              borderRadius: 8,
              backgroundColor: "rgba(92, 12, 18, 0.92)",
              border: `2px solid ${COLORS.crimsonInk}`,
              fontFamily: FONT_CONDENSED,
              fontSize: 30,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.08em",
              zIndex: 26,
            }}
          >
            {splitCompare.leftLabel}
          </div>
          <div
            style={{
              position: "absolute",
              right: 64,
              top: 120,
              padding: "10px 22px",
              borderRadius: 8,
              backgroundColor: "rgba(8, 56, 46, 0.92)",
              border: `2px solid ${COLORS.cyanTrace}`,
              fontFamily: FONT_CONDENSED,
              fontSize: 30,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.08em",
              zIndex: 26,
            }}
          >
            {splitCompare.rightLabel}
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: soundbiteMode ? 0 : -44,
              transform: `translate3d(${cutDrift.x.toFixed(1)}px, ${cutDrift.y.toFixed(1)}px, 0) scale(${(cutDrift.scale + entryZoomBoost).toFixed(4)})`,
              transformOrigin: "center center",
              filter: entryBlurPx > 0.2 ? `blur(${entryBlurPx.toFixed(1)}px)` : undefined,
            }}
          >
            {soundbiteMode ? (
              <SoundbiteVideoClip
                src={safeCuts[0].src}
                durationFrames={durationFrames}
                style={{ filter: "brightness(1.02) contrast(1.04)" }}
              />
            ) : activeCut.type === "video" ? (
              <LoopingVideoClip
                key={`${beat.id}-cut-${activeIdx}-${activeCut.src}`}
                src={activeCut.src}
                startLocal={segStart}
                durationFrames={segDur}
                style={{ filter: "brightness(1.02) contrast(1.04)" }}
              />
            ) : (
              <Img
                src={staticFile(activeCut.src)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: `brightness(${(activeCut.brightness ?? 1.02).toFixed(2)}) contrast(1.06)`,
                }}
              />
            )}
          </div>
          {activeWash && !soundbiteMode && (
            <AbsoluteFill style={{ background: activeWash, pointerEvents: "none" }} />
          )}
          {soundbiteMode && (
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, rgba(8, 10, 14, 0) 65%, rgba(8, 10, 14, 0.56) 100%)",
                pointerEvents: "none",
              }}
            />
          )}
        </AbsoluteFill>
      )}

      {cutFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "rgba(255, 232, 188, 0.9)",
            opacity: cutFlash,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {!soundbiteMode && ribbon && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 46,
            zIndex: 40,
            pointerEvents: "none",
          }}
        >
          <ComingUpRibbon label={ribbon.label} sublabel={ribbon.sublabel} />
        </div>
      )}

      {!soundbiteMode && pip && (
        <CutawayPipCard
          imageSrc={pip.imageSrc}
          videoSrc={pip.videoSrc}
          caption={pip.caption}
          localFrame={localFrame}
          startLocal={Math.round(durationFrames * (pip.appearFrac ?? 0.36))}
          durationFrames={Math.max(30, durationFrames - Math.round(durationFrames * (pip.appearFrac ?? 0.36)))}
          accentColor={accentColor}
          side={pip.side ?? "right"}
        />
      )}

      {!soundbiteMode && stats && stats.length > 0 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 72,
            transform: "translateX(-50%)",
            zIndex: 34,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
          }}
        >
          {stats.map((st, idx) => (
            <KineticStatPill
              key={idx}
              label={st.label}
              value={st.value}
              localFrame={localFrame}
              appearAt={Math.round(durationFrames * (st.appearFrac ?? idx * 0.24))}
              accentColor={st.color ?? COLORS.tungstenBright}
            />
          ))}
        </div>
      )}

      {!soundbiteMode && stamp && (
        <StampSlam
          text={stamp.text}
          localFrame={localFrame}
          appearAt={Math.round(durationFrames * (stamp.appearFrac ?? 0.45))}
          variant={stamp.variant ?? "crimson"}
          position={{ left: "50%", top: 88, transform: "translateX(-50%)" }}
          rotateDeg={-3}
        />
      )}

      {soundbiteMode && speakerName && (
        <div
          style={{
            position: "absolute",
            left: 56,
            bottom: 44,
            zIndex: 36,
            opacity: lowerThirdReveal,
            transform: `translateY(${((1 - lowerThirdReveal) * 16).toFixed(1)}px)`,
            padding: "11px 22px 11px 18px",
            borderRadius: 6,
            backgroundColor: "rgba(10, 14, 20, 0.82)",
            borderLeft: `4px solid ${COLORS.tungstenBright}`,
            boxShadow: "0 10px 28px rgba(0, 0, 0, 0.55)",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: FONT_CONDENSED,
              fontSize: 32,
              fontWeight: 900,
              letterSpacing: "0.04em",
              color: "#FFFFFF",
              textTransform: "uppercase",
              lineHeight: 1.05,
            }}
          >
            {speakerName}
          </div>
          {speakerRole && (
            <div
              style={{
                fontFamily: FONT_BODY,
                fontSize: 17,
                fontWeight: 700,
                color: COLORS.tungstenBright,
                letterSpacing: "0.03em",
                marginTop: 2,
              }}
            >
              {speakerRole}
            </div>
          )}
        </div>
      )}

      {resolvedCourtesy && (
        <div
          style={{
            position: "absolute",
            bottom: 28,
            right: 40,
            zIndex: 36,
            padding: "5px 12px",
            borderRadius: 4,
            backgroundColor: "rgba(12, 14, 18, 0.72)",
            fontFamily: FONT_MONO,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "rgba(240, 244, 250, 0.88)",
            pointerEvents: "none",
          }}
        >
          {resolvedCourtesy}
        </div>
      )}

      {headline !== undefined && headline !== "" && !showChapter && (
        <EditorialHeadlinePlate
          kicker={kicker}
          title={
            highlightPhrase ? (
              <span>
                {headline}{" "}
                <HighlightMark progress={hlProg} color={COLORS.highlightYellow}>
                  <span
                    style={{
                      color: hlProg >= 0.35 ? "#111418" : "#FFFFFF",
                      textShadow: hlProg >= 0.35 ? "none" : undefined,
                      padding: "0 4px",
                    }}
                  >
                    {highlightPhrase}
                  </span>
                </HighlightMark>
              </span>
            ) : (
              headline
            )
          }
          subtitle={subtitle}
          localFrame={localFrame}
          accentColor={accentColor}
          position={headlinePosition}
          variant={effectiveHeadlineVariant}
          maxWidth={1480}
        />
      )}

      {showChapter && chapterIntro && (
        <AbsoluteFill style={{ opacity: chapterFadeOut, zIndex: 55, pointerEvents: "none" }}>
          <ChapterTitleCard
            eyebrow={chapterIntro.eyebrow}
            title={chapterIntro.title}
            subtitle={chapterIntro.subtitle}
            theme={chapterIntro.theme}
            localFrame={localFrame}
            durationFrames={Math.max(24, chapterEnd)}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

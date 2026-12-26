import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import {
  COLORS,
  ComingUpRibbon,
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
  CutawayPipCard,
  EditorialHeadlinePlate,
  KineticStatPill,
  LoopingVideoClip,
  MotionPhotoLayer,
  StampSlam,
} from "./KineticOverlay";

export interface BrollCutItem {
  type: "video" | "image";
  src: string;
  tag?: string;
  wash?: "crimson" | "teal" | "amber" | "neutral" | "dark";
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
  swipeStartFrac?: number;
  swipeEndFrac?: number;
}

export interface BrollMotionSceneProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  cuts: BrollCutItem[];
  ribbon?: { label: string; sublabel?: string };
  kicker?: string;
  headline: React.ReactNode;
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
}

const washGradient = (wash: BrollCutItem["wash"]): string => {
  switch (wash) {
    case "crimson":
      return "linear-gradient(125deg, rgba(168, 16, 26, 0.44) 0%, rgba(42, 8, 12, 0.54) 65%, rgba(10, 8, 12, 0.70) 100%)";
    case "teal":
      return "linear-gradient(125deg, rgba(9, 143, 134, 0.36) 0%, rgba(11, 24, 28, 0.50) 65%, rgba(10, 12, 16, 0.68) 100%)";
    case "amber":
      return "linear-gradient(125deg, rgba(217, 164, 65, 0.30) 0%, rgba(36, 22, 10, 0.48) 65%, rgba(12, 10, 10, 0.68) 100%)";
    case "dark":
      return "linear-gradient(180deg, rgba(10, 12, 18, 0.32) 0%, rgba(10, 12, 18, 0.48) 60%, rgba(8, 10, 14, 0.70) 100%)";
    default:
      return "linear-gradient(180deg, rgba(12, 14, 20, 0.18) 0%, rgba(12, 14, 20, 0.34) 55%, rgba(10, 12, 18, 0.62) 100%)";
  }
};

export const BrollMotionScene: React.FC<BrollMotionSceneProps> = ({
  beat,
  localFrame,
  durationFrames,
  cuts,
  ribbon,
  kicker,
  headline,
  highlightPhrase,
  subtitle,
  accentColor = COLORS.crimsonInk,
  stats,
  stamp,
  pip,
  splitCompare,
  headlinePosition = "bottom-left",
}) => {
  const safeCuts = cuts.length > 0 ? cuts : [{ type: "image" as const, src: "ai2027/img/dark_grid_bg.jpg" }];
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

  const cutDrift = continuousDrift(segLocal, segDur, {
    scaleFrom: activeCut.scaleFrom ?? (activeIdx % 2 === 0 ? 1.01 : 1.17),
    scaleTo: activeCut.scaleTo ?? (activeIdx % 2 === 0 ? 1.17 : 1.01),
    xFrom: activeCut.xFrom ?? (activeIdx % 2 === 0 ? -26 : 26),
    xTo: activeCut.xTo ?? (activeIdx % 2 === 0 ? 26 : -26),
    yFrom: activeCut.yFrom ?? (activeIdx % 2 === 0 ? 10 : -10),
    yTo: activeCut.yTo ?? (activeIdx % 2 === 0 ? -10 : 10),
  });

  // Subtle flash/crossfade settle on internal sub-cut transitions
  const cutFlash = activeIdx > 0 ? clamp01(1 - seg(segLocal, 0, 12)) * 0.24 : 0;

  // Split comparison slider progress
  const swipeStart = Math.round(durationFrames * (splitCompare?.swipeStartFrac ?? 0.14));
  const swipeEnd = Math.round(durationFrames * (splitCompare?.swipeEndFrac ?? 0.86));
  const sliderPct = splitCompare
    ? interpolate(
        easeInOutCubic(seg(localFrame, swipeStart, swipeEnd)),
        [0, 1],
        [74, 24],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 50;

  const hlProg = easeOutCubic(seg(localFrame, Math.round(durationFrames * 0.05), Math.round(durationFrames * 0.19)));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1016", overflow: "hidden" }}>
      {splitCompare ? (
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
                  style={{ filter: "brightness(1.06) contrast(1.08)" }}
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
                style={{ filter: "brightness(1.06) contrast(1.08)" }}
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
              inset: -60,
              transform: `translate3d(${cutDrift.x.toFixed(1)}px, ${cutDrift.y.toFixed(1)}px, 0) scale(${cutDrift.scale.toFixed(4)})`,
              transformOrigin: "center center",
            }}
          >
            {activeCut.type === "video" ? (
              <LoopingVideoClip
                key={`${beat.id}-cut-${activeIdx}-${activeCut.src}`}
                src={activeCut.src}
                startLocal={segStart}
                durationFrames={segDur}
                style={{ filter: "brightness(1.06) contrast(1.08)" }}
              />
            ) : (
              <Img
                src={staticFile(activeCut.src)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "brightness(1.06) contrast(1.08) saturate(1.06)",
                }}
              />
            )}
          </div>
          <AbsoluteFill style={{ background: washGradient(activeCut.wash), pointerEvents: "none" }} />
        </AbsoluteFill>
      )}

      {/* Subtle architectural grid texture overlay for 2D documentary polish */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
          pointerEvents: "none",
          opacity: 0.5,
        }}
      />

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

      {ribbon && <ComingUpRibbon label={ribbon.label} sublabel={ribbon.sublabel} />}

      {activeCut.tag && (
        <div
          style={{
            position: "absolute",
            right: 60,
            top: 42,
            zIndex: 35,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 18px",
            borderRadius: 8,
            backgroundColor: "rgba(10, 14, 20, 0.88)",
            border: "1.5px solid rgba(255, 255, 255, 0.2)",
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: accentColor,
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#E8EEF7",
            }}
          >
            {activeCut.tag}
          </span>
        </div>
      )}

      {pip && (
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

      {stats && stats.length > 0 && (
        <div
          style={{
            position: "absolute",
            right: 64,
            bottom: 84,
            zIndex: 34,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 12,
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

      {stamp && (
        <StampSlam
          text={stamp.text}
          localFrame={localFrame}
          appearAt={Math.round(durationFrames * (stamp.appearFrac ?? 0.45))}
          variant={stamp.variant ?? "crimson"}
        />
      )}

      <EditorialHeadlinePlate
        kicker={kicker}
        title={
          highlightPhrase ? (
            <span>
              {headline}{" "}
              <HighlightMark progress={hlProg} color={COLORS.highlightYellow}>
                <span style={{ color: hlProg >= 0.94 ? "#111418" : "#FFFFFF" }}>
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
        maxWidth={stats && stats.length > 0 ? 1020 : 1240}
      />
    </AbsoluteFill>
  );
};

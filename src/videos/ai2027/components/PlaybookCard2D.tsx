import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  clamp01,
  continuousDrift,
  easeOutCubic,
  seg,
  springSnap,
} from "../../../lib/nitish-doc";
import type { Ai2027Beat } from "../timeline";
import { getSubBeatSplits } from "../timeline";
import {
  EditorialHeadlinePlate,
  LoopingVideoClip,
  MultiStepProgressBar,
  StampSlam,
} from "./KineticOverlay";

export interface PlaybookItem {
  tag: string;
  title: string;
  detail: string;
  accent?: string;
}

export interface PlaybookCard2DProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  groupLabel: string;
  headline: string;
  items: PlaybookItem[];
  mediaCuts: Array<{ type: "video" | "image"; src: string; caption: string }>;
  progressSteps?: string[];
  activeStep?: number;
  stamp?: { text: string; variant?: "crimson" | "emerald" | "amber" };
  isWatchNextCta?: boolean;
}

export const PlaybookCard2D: React.FC<PlaybookCard2DProps> = ({
  beat,
  localFrame,
  durationFrames,
  groupLabel,
  headline,
  items,
  mediaCuts,
  progressSteps,
  activeStep = 0,
  stamp,
  isWatchNextCta = false,
}) => {
  const { fps } = useVideoConfig();
  const safeCuts =
    mediaCuts.length > 0
      ? mediaCuts
      : [{ type: "image" as const, src: "ai2027/img/asml_hq.jpg", caption: "2027 PLAYBOOK" }];
  const splits = getSubBeatSplits(beat, durationFrames, Math.min(3, safeCuts.length));

  let cutIdx = 0;
  for (let i = 0; i < splits.length - 1; i++) {
    if (localFrame >= splits[i]) cutIdx = i;
  }
  cutIdx = Math.min(cutIdx, safeCuts.length - 1);
  const cutStart = splits[cutIdx] ?? 0;
  const cutEnd = splits[cutIdx + 1] ?? durationFrames;
  const cutDur = Math.max(1, cutEnd - cutStart);
  const activeCut = safeCuts[cutIdx];

  const drift = continuousDrift(localFrame, Math.max(1, durationFrames), {
    scaleFrom: 1.0,
    scaleTo: 1.055,
    xFrom: -10,
    xTo: 10,
    yFrom: 6,
    yTo: -6,
  });

  const mediaDrift = continuousDrift(Math.max(0, localFrame - cutStart), cutDur, {
    scaleFrom: 1.02,
    scaleTo: 1.12,
    xFrom: -12,
    xTo: 12,
  });

  if (isWatchNextCta) {
    const pulse = 0.5 + 0.5 * Math.sin((localFrame / Math.max(1, fps)) * Math.PI * 3.0);
    const ctaSnap = springSnap(localFrame, Math.round(durationFrames * 0.45), fps, {
      damping: 16,
      stiffness: 220,
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#0A0C12", overflow: "hidden" }} data-beat-id={beat.id}>
        {/* Full-bleed semiconductor/ASML B-roll */}
        <AbsoluteFill style={{ opacity: 0.44 }}>
          <div
            style={{
              position: "absolute",
              inset: -40,
              transform: `scale(${mediaDrift.scale.toFixed(4)}) translateX(${mediaDrift.x.toFixed(1)}px)`,
            }}
          >
            {activeCut.type === "video" ? (
              <LoopingVideoClip
                key={`${beat.id}-cta-${cutIdx}`}
                src={activeCut.src}
                startLocal={cutStart}
                durationFrames={cutDur}
              />
            ) : (
              <Img
                src={staticFile(activeCut.src)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
          </div>
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 85% 80% at 50% 45%, rgba(64, 12, 16, 0.36) 0%, rgba(8, 10, 16, 0.92) 100%)",
          }}
        />

        {/* Top spotlight header */}
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 56,
            padding: "12px 26px",
            borderRadius: 10,
            backgroundColor: "rgba(62, 10, 16, 0.92)",
            border: `2px solid ${COLORS.crimsonInk}`,
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: "0.12em",
            color: "#FFFFFF",
          }}
        >
          $380 MILLION · 1 FACTORY ON EARTH · HIDDEN PHYSICAL BOTTLENECK
        </div>

        {/* Center-Right Animated WATCH NEXT End-Card */}
        <div
          style={{
            position: "absolute",
            right: 84,
            top: 180,
            width: 720,
            borderRadius: 18,
            overflow: "hidden",
            backgroundColor: "rgba(12, 16, 26, 0.94)",
            border: `4px solid ${COLORS.tungstenBright}`,
            boxShadow: `0 28px 80px rgba(0,0,0,0.9), 0 0 ${(24 + 20 * pulse).toFixed(0)}px rgba(240, 192, 96, 0.45)`,
            transform: `scale(${(0.92 + 0.08 * clamp01(0.4 + ctaSnap * 0.6)).toFixed(4)})`,
          }}
        >
          <div style={{ height: 390, position: "relative", overflow: "hidden" }}>
            <Img
              src={staticFile("ai2027/img/asml_hq.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${drift.scale.toFixed(4)})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 24,
                top: 24,
                padding: "10px 22px",
                borderRadius: 8,
                backgroundColor: COLORS.crimsonInk,
                fontFamily: FONT_CONDENSED,
                fontSize: 30,
                fontWeight: 900,
                letterSpacing: "0.08em",
                color: "#FFFFFF",
              }}
            >
              WATCH NEXT →
            </div>
          </div>
          <div style={{ padding: "22px 28px" }}>
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 42, fontWeight: 900, color: "#FFFFFF" }}>
              THE $380M EUV LITHOGRAPHY MONOPOLY
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: COLORS.tungstenBright, marginTop: 6 }}>
              How one machine controls the entire trillion-dollar AI race.
            </div>
          </div>
        </div>

        <EditorialHeadlinePlate
          kicker={groupLabel}
          title={headline}
          subtitle="Click the video on screen right now."
          localFrame={localFrame}
          accentColor={COLORS.crimsonInk}
          position="bottom-left"
          maxWidth={900}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1018", overflow: "hidden" }} data-beat-id={beat.id}>
      {/* Textured backdrop */}
      <AbsoluteFill style={{ opacity: 0.28 }}>
        <Img
          src={staticFile("ai2027/img/dark_grid_bg.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${drift.scale.toFixed(4)})`,
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 50% 45%, rgba(16, 26, 44, 0.45) 0%, rgba(8, 10, 16, 0.92) 100%)",
        }}
      />

      {progressSteps && progressSteps.length > 0 && (
        <MultiStepProgressBar steps={progressSteps} activeStep={activeStep} accentColor={COLORS.tungstenBright} />
      )}

      {/* Two-column stage: Left Playbook Action Cards + Right Live Media Cutaway */}
      <AbsoluteFill
        style={{
          padding: progressSteps ? "118px 68px 64px" : "64px 68px 64px",
          display: "grid",
          gridTemplateColumns: "1.15fr 0.85fr",
          gap: 38,
          alignItems: "stretch",
          transform: `translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0)`,
        }}
      >
        {/* Left Action Column */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18 }}>
          <div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: "0.14em",
                color: COLORS.tungstenBright,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              {groupLabel}
            </div>
            <div
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 58,
                fontWeight: 900,
                lineHeight: 1.05,
                color: "#FFFFFF",
              }}
            >
              {headline}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, justifyContent: "center" }}>
            {items.map((item, idx) => {
              const appearAt = Math.round(durationFrames * (idx * 0.22));
              const snap = springSnap(localFrame, appearAt, fps, { damping: 18, stiffness: 220 });
              const tx = interpolate(snap, [0, 1], [-28, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const accent = item.accent ?? COLORS.cyanTrace;
              const activeHighlight =
                easeOutCubic(seg(localFrame, appearAt, appearAt + 28)) * 0.14;

              return (
                <div
                  key={idx}
                  style={{
                    padding: "20px 26px",
                    borderRadius: 12,
                    backgroundColor: `rgba(16, 22, 34, ${(0.84 + activeHighlight).toFixed(2)})`,
                    borderLeft: `6px solid ${accent}`,
                    borderTop: "1px solid rgba(255,255,255,0.12)",
                    boxShadow: "0 16px 42px rgba(0,0,0,0.68)",
                    opacity: clamp01(0.2 + snap * 0.8),
                    transform: `translateX(${tx.toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      color: accent,
                      textTransform: "uppercase",
                      marginBottom: 4,
                    }}
                  >
                    {item.tag}
                  </div>
                  <div style={{ fontFamily: FONT_CONDENSED, fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>
                    {item.title}
                  </div>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 21, color: "rgba(225, 234, 246, 0.88)", marginTop: 4 }}>
                    {item.detail}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Live Media Cutaway Panel (switches at cue splits!) */}
        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            backgroundColor: "#0D1119",
            border: `2.5px solid ${COLORS.tungstenBright}`,
            boxShadow: "0 26px 70px rgba(0,0,0,0.85)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                inset: -30,
                transform: `scale(${mediaDrift.scale.toFixed(4)}) translateX(${mediaDrift.x.toFixed(1)}px)`,
              }}
            >
              {activeCut.type === "video" ? (
                <LoopingVideoClip
                  key={`${beat.id}-media-${cutIdx}`}
                  src={activeCut.src}
                  startLocal={cutStart}
                  durationFrames={cutDur}
                />
              ) : (
                <Img
                  src={staticFile(activeCut.src)}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              )}
            </div>
          </div>
          <div
            style={{
              height: 68,
              padding: "0 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "rgba(10, 14, 22, 0.96)",
              borderTop: `1.5px solid ${COLORS.tungstenBright}55`,
            }}
          >
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: "#FFFFFF" }}>
              {activeCut.caption}
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: COLORS.tungstenBright }}>
              2027 ACTION PLAN
            </span>
          </div>
        </div>
      </AbsoluteFill>

      {stamp && (
        <StampSlam
          text={stamp.text}
          localFrame={localFrame}
          appearAt={Math.round(durationFrames * 0.54)}
          variant={stamp.variant ?? "emerald"}
          rotateDeg={-4}
          position={{ right: 86, top: progressSteps ? 116 : 64 }}
        />
      )}
    </AbsoluteFill>
  );
};

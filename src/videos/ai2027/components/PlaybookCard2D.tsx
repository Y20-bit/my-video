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

  // Full-bleed ~2.1s un-obscured footage cutaway on non-CTA Playbook cards (kills 10–13s single-card holds!)
  const safeDur = Math.max(1, durationFrames);
  const breathStart = Math.round(safeDur * 0.62);
  const breathEnd = Math.min(safeDur - 40, breathStart + Math.round(Math.min(126, safeDur * 0.18)));
  const inMediaBreath = !isWatchNextCta && safeDur >= 340 && localFrame >= breathStart && localFrame < breathEnd;
  if (inMediaBreath) {
    const bLocal = localFrame - breathStart;
    const bDur = Math.max(1, breathEnd - breathStart);
    const bCut = safeCuts[Math.min(safeCuts.length - 1, 1)];
    const bDrift = continuousDrift(bLocal, bDur, { scaleFrom: 1.03, scaleTo: 1.10 });
    return (
      <AbsoluteFill style={{ backgroundColor: "#07090D", overflow: "hidden" }} data-beat-id={beat.id}>
        <div style={{ position: "absolute", inset: -24, transform: `scale(${bDrift.scale.toFixed(4)})` }}>
          {bCut.type === "video" ? (
            <LoopingVideoClip
              key={`${beat.id}-breath`}
              src={bCut.src}
              startLocal={breathStart}
              durationFrames={bDur}
            />
          ) : (
            <Img src={staticFile(bCut.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
        </div>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.08) 55%, rgba(0,0,0,0.58) 100%)" }} />
        <div
          style={{
            position: "absolute",
            left: 76,
            bottom: 58,
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: "0.14em",
            color: "#FFFFFF",
            textShadow: "0 2px 14px rgba(0,0,0,0.92)",
          }}
        >
          {bCut.caption}
        </div>
      </AbsoluteFill>
    );
  }

  if (isWatchNextCta) {
    const pulse = 0.5 + 0.5 * Math.sin((localFrame / Math.max(1, fps)) * Math.PI * 3.0);
    const ctaSnap = springSnap(localFrame, Math.round(durationFrames * 0.25), fps, {
      damping: 16,
      stiffness: 220,
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#0A0C12", overflow: "hidden" }} data-beat-id={beat.id}>
        {/* Full-bleed EUV cleanroom / semiconductor background */}
        <AbsoluteFill style={{ opacity: 0.62 }}>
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
              "radial-gradient(ellipse 80% 75% at 50% 46%, rgba(16, 12, 16, 0.34) 0%, rgba(6, 8, 12, 0.86) 100%)",
          }}
        />

        {/* Center-Stage Animated WATCH NEXT End-Card */}
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            padding: "64px 96px 190px",
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              backgroundColor: "rgba(62, 10, 16, 0.90)",
              border: `2px solid ${COLORS.crimsonInk}`,
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: "0.16em",
              color: "#FFFFFF",
              boxShadow: "0 12px 32px rgba(0,0,0,0.65)",
            }}
          >
            $380 MILLION · 1 FACTORY ON EARTH
          </div>

          <div
            style={{
              width: 820,
              borderRadius: 18,
              overflow: "hidden",
              backgroundColor: "rgba(12, 16, 26, 0.92)",
              border: `4px solid ${COLORS.tungstenBright}`,
              boxShadow: `0 28px 80px rgba(0,0,0,0.9), 0 0 ${(26 + 22 * pulse).toFixed(0)}px rgba(240, 192, 96, 0.45)`,
              transform: `scale(${(0.92 + 0.08 * clamp01(0.4 + ctaSnap * 0.6)).toFixed(4)})`,
            }}
          >
            <div style={{ height: 420, position: "relative", overflow: "hidden" }}>
              <Img
                src={staticFile("ai2027/img/metaphor_euv_lab.jpg")}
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
                  left: "50%",
                  top: 26,
                  transform: "translateX(-50%)",
                  padding: "10px 28px",
                  borderRadius: 999,
                  backgroundColor: COLORS.crimsonInk,
                  fontFamily: FONT_CONDENSED,
                  fontSize: 28,
                  fontWeight: 900,
                  letterSpacing: "0.1em",
                  color: "#FFFFFF",
                  boxShadow: "0 10px 28px rgba(0,0,0,0.65)",
                }}
              >
                WATCH NEXT →
              </div>
            </div>
            <div style={{ padding: "22px 30px", textAlign: "center" }}>
              <div style={{ fontFamily: FONT_CONDENSED, fontSize: 40, fontWeight: 900, color: "#FFFFFF" }}>
                THE $380M EUV LITHOGRAPHY MONOPOLY
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: COLORS.tungstenBright, marginTop: 6 }}>
                How one machine controls the entire trillion-dollar AI race.
              </div>
            </div>
          </div>
        </AbsoluteFill>

        <EditorialHeadlinePlate
          kicker={groupLabel}
          title={headline}
          subtitle="Click the video on screen right now."
          localFrame={localFrame}
          accentColor={COLORS.crimsonInk}
          position="bottom-center"
          variant="minimal-type"
          maxWidth={1360}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1018", overflow: "hidden" }} data-beat-id={beat.id}>
      {/* Full-bleed edge-to-edge B-roll switching at cue splits (NO corner-trapped clip box!) */}
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            inset: -36,
            transform: `scale(${mediaDrift.scale.toFixed(4)}) translateX(${mediaDrift.x.toFixed(1)}px)`,
          }}
        >
          {activeCut.type === "video" ? (
            <LoopingVideoClip
              key={`${beat.id}-media-${cutIdx}`}
              src={activeCut.src}
              startLocal={cutStart}
              durationFrames={cutDur}
              style={{ filter: "brightness(0.72) contrast(1.06) saturate(1.04)" }}
            />
          ) : (
            <Img
              src={staticFile(activeCut.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.72) contrast(1.06) saturate(1.04)",
              }}
            />
          )}
        </div>
      </AbsoluteFill>
      {/* Balanced vignette darkening center softly while letting full-bleed footage breathe */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 84% 78% at 50% 50%, rgba(8, 12, 20, 0.72) 0%, rgba(8, 12, 20, 0.44) 68%, rgba(6, 8, 14, 0.68) 100%)",
        }}
      />

      {progressSteps && progressSteps.length > 0 && (
        <MultiStepProgressBar steps={progressSteps} activeStep={activeStep} accentColor={COLORS.tungstenBright} />
      )}

      {/* Center-stage floating playbook cards (zero corner-trapped boxes!) */}
      <AbsoluteFill
        style={{
          padding: progressSteps ? "148px 140px 80px" : "96px 140px 80px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 30,
          transform: `translate3d(${(drift.x * 0.5).toFixed(1)}px, ${(drift.y * 0.5).toFixed(1)}px, 0)`,
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 1260 }}>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: "0.20em",
              color: COLORS.tungstenBright,
              textTransform: "uppercase",
              textShadow: "0 2px 14px rgba(0,0,0,0.95)",
              marginBottom: 10,
            }}
          >
            {groupLabel}
          </div>
          <div
            style={{
              fontFamily: FONT_CONDENSED,
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.04,
              color: "#FFFFFF",
              textShadow:
                "0 2px 8px rgba(0,0,0,0.95), 0 8px 24px rgba(0,0,0,0.85), 0 18px 42px rgba(0,0,0,0.7)",
            }}
          >
            {headline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "stretch",
            gap: 26,
            width: "100%",
            maxWidth: 1480,
          }}
        >
          {items.map((item, idx) => {
            const appearAt = Math.round(durationFrames * (idx * 0.22));
            const snap = springSnap(localFrame, appearAt, fps, { damping: 18, stiffness: 220 });
            const ty = interpolate(snap, [0, 1], [28, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const accent = item.accent ?? COLORS.cyanTrace;
            const activeHighlight =
              easeOutCubic(seg(localFrame, appearAt, appearAt + 28)) * 0.10;
            const cardBasis =
              items.length >= 3 ? "calc(33.3% - 18px)" : items.length === 2 ? "calc(50% - 13px)" : "760px";

            return (
              <div
                key={idx}
                style={{
                  flex: `0 1 ${cardBasis}`,
                  minWidth: 340,
                  padding: "30px 32px",
                  borderRadius: 4,
                  backgroundColor: `rgba(14, 16, 22, ${(0.88 + activeHighlight * 0.6).toFixed(2)})`,
                  borderTop: `4px solid ${accent}`,
                  borderLeft: "1px solid rgba(255,255,255,0.12)",
                  borderRight: "1px solid rgba(255,255,255,0.12)",
                  borderBottom: "1px solid rgba(255,255,255,0.10)",
                  boxShadow: "0 18px 46px rgba(0,0,0,0.72)",
                  opacity: clamp01(0.24 + snap * 0.76),
                  transform: `translateY(${ty.toFixed(1)}px) scale(${(0.95 + 0.05 * snap).toFixed(4)})`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    fontWeight: 900,
                    letterSpacing: "0.14em",
                    color: accent,
                    textTransform: "uppercase",
                  }}
                >
                  {item.tag}
                </div>
                <div style={{ fontFamily: FONT_CONDENSED, fontSize: 38, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08 }}>
                  {item.title}
                </div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: "rgba(232, 238, 248, 0.92)", lineHeight: 1.38 }}>
                  {item.detail}
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtle centered footage caption */}
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: "0.16em",
            color: "rgba(240, 244, 252, 0.76)",
            textShadow: "0 2px 10px rgba(0,0,0,0.95)",
            textTransform: "uppercase",
          }}
        >
          {activeCut.caption}
        </div>
      </AbsoluteFill>

      {stamp && (
        <StampSlam
          text={stamp.text}
          localFrame={localFrame}
          appearAt={Math.round(durationFrames * 0.50)}
          variant={stamp.variant ?? "emerald"}
          rotateDeg={-4}
          position={{ left: "50%", bottom: 64, transform: "translateX(-50%)" }}
        />
      )}
    </AbsoluteFill>
  );
};

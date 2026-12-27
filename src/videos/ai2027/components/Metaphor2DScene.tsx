import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  FONT_SERIF,
  clamp01,
  continuousDrift,
  easeInOutCubic,
  easeOutCubic,
  seg,
} from "../../../lib/nitish-doc";
import type { Ai2027Beat } from "../timeline";
import { getSubBeatSplits } from "../timeline";
import {
  BreachTelemetryRail,
  Cinema3DStage,
  EditorialSpeedDialOverlay,
} from "./Cinema3DStages";
import { EditorialHeadlinePlate, LoopingVideoClip } from "./KineticOverlay";

export type MetaphorVariant =
  | "cursor-workspace"
  | "piano-roll"
  | "desk-math"
  | "lily-pond"
  | "rsi-loop"
  | "capability-ladder"
  | "parallel-agents"
  | "two-endings-fork"
  | "sandbox-breach"
  | "road-fork";

export type PondStage = "day1_to_8" | "day15_to_29" | "day28_locked" | "day28_to_30";

export interface PondStageAssets {
  day1?: string;
  day15?: string;
  day28?: string;
  day29?: string;
  day30?: string;
  lilyCluster?: string;
}

export interface LilyPondReadout {
  stage: PondStage;
  dayInt: number;
  coveragePct: number;
  coverageText: string;
  headlineTag: string;
  statusText: string;
}

/**
 * Pure deterministic Lily Pond readout calculation.
 * Guarantees day28_locked stays strictly locked at DAY 28 / 30 — 25.0% COVERED.
 */
export const computeLilyPondReadout = (
  pondStage: PondStage,
  tNorm: number,
  day15To29SnapFrac: number = 0.48,
): LilyPondReadout => {
  const t = clamp01(tNorm);

  if (pondStage === "day1_to_8") {
    const dayInt = Math.max(1, Math.min(8, Math.round(interpolate(t, [0, 1], [1, 8]))));
    const coveragePct = Math.pow(2, dayInt - 30) * 100;
    return {
      stage: pondStage,
      dayInt,
      coveragePct,
      coverageText: `${coveragePct.toFixed(4)}%`,
      headlineTag: `DAY ${dayInt} / 30`,
      statusText: `Day ${dayInt}: ${Math.pow(2, dayInt - 1)} pads (< 0.03% covered) — virtually invisible.`,
    };
  }

  if (pondStage === "day15_to_29") {
    const isDay29 = t >= clamp01(day15To29SnapFrac);
    const dayInt = isDay29 ? 29 : 15;
    const coveragePct = isDay29 ? 50.0 : Math.pow(2, 15 - 30) * 100;
    return {
      stage: pondStage,
      dayInt,
      coveragePct,
      coverageText: isDay29 ? "50.0%" : `${coveragePct.toFixed(3)}%`,
      headlineTag: `DAY ${dayInt} / 30`,
      statusText: isDay29
        ? "DAY 29 / 30 — 50.0% COVERED (HALF FULL). Only 24 hours left."
        : "Day 15: Intuition guesses halfway — actually 0.003% covered.",
    };
  }

  if (pondStage === "day28_locked") {
    return {
      stage: pondStage,
      dayInt: 28,
      coveragePct: 25.0,
      coverageText: "25.0%",
      headlineTag: "DAY 28 / 30",
      statusText: "Day 28: 75% wide open water — only 48 hours left.",
    };
  }

  const dayVal = interpolate(t, [0, 1], [28, 30]);
  const dayInt = Math.max(28, Math.min(30, Math.round(dayVal)));
  const coveragePct = Math.min(100, Math.pow(2, dayVal - 30) * 100);
  return {
    stage: pondStage,
    dayInt,
    coveragePct,
    coverageText: `${coveragePct.toFixed(1)}%`,
    headlineTag: `DAY ${dayInt} / 30`,
    statusText:
      dayInt <= 28
        ? "Day 28: 25% covered — 75% wide open water."
        : dayInt === 29
          ? "Day 29: Half full — 24 hours until saturation."
          : "Day 30: Zero open water left (100% covered).",
  };
};

export interface Metaphor2DSceneProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  variant: MetaphorVariant;
  kicker: string;
  headline: string;
  subtitle?: string;
  phaseHint?: "early" | "mid" | "late";
  pondStage?: PondStage;
  pondDay15To29CueFrame?: number;
  pondAssets?: PondStageAssets;
  backdropVideoSrc?: string;
  secondaryVideoSrc?: string;
}

export const Metaphor2DScene: React.FC<Metaphor2DSceneProps> = ({
  beat,
  localFrame,
  durationFrames,
  variant,
  kicker,
  headline,
  subtitle,
  phaseHint = "mid",
  pondStage,
  pondDay15To29CueFrame,
  pondAssets,
  backdropVideoSrc,
  secondaryVideoSrc,
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const splits = getSubBeatSplits(beat, safeDur, 3);
  const s1 = splits[1] ?? Math.round(safeDur * 0.34);
  const s2 = splits[2] ?? Math.round(safeDur * 0.68);

  const p1 = easeOutCubic(seg(localFrame, 0, Math.max(44, s1)));
  const p2 = easeOutCubic(seg(localFrame, s1, Math.max(s1 + 36, s2)));
  const p3 = easeOutCubic(seg(localFrame, s2, Math.max(s2 + 32, safeDur - 12)));

  const drift = continuousDrift(localFrame, safeDur, {
    scaleFrom: 1.0,
    scaleTo: 1.055,
    xFrom: -10,
    xTo: 10,
    yFrom: 4,
    yTo: -4,
  });

  // Minimalist Editorial Circuit Schematic over real moving footage (Dhruv 12:10 aesthetic — ZERO plastic 3D!)
  if (variant === "rsi-loop") {
    const cycleIdx = Math.floor(((localFrame / Math.max(1, fps)) * 1.15) % 4);
    const steps = [
      { n: "AI 01", s: "Writes Training Code" },
      { n: "SILICON", s: "Designs Faster Chips" },
      { n: "TRAINING", s: "Trains Next Model" },
      { n: "AI 02", s: "Builds Smarter AI" },
    ];
    return (
      <AbsoluteFill style={{ backgroundColor: "#090A0E", overflow: "hidden" }} data-beat-id={beat.id}>
        <AbsoluteFill style={{ opacity: 0.34 }}>
          <LoopingVideoClip
            src={backdropVideoSrc ?? "ai2027/video/laser_cleanroom.mp4"}
            startLocal={0}
            durationFrames={safeDur}
            style={{ filter: "brightness(0.72) contrast(1.12) saturate(0.7)" }}
          />
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background: "radial-gradient(ellipse 84% 78% at 50% 48%, rgba(16,12,10,0.42) 0%, rgba(6,7,10,0.90) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 110,
            right: 110,
            top: "44%",
            transform: "translateY(-50%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {steps.map((st, i) => {
            const active = i === cycleIdx;
            return (
              <React.Fragment key={st.n}>
                <div
                  style={{
                    width: 310,
                    padding: "28px 26px",
                    borderTop: `4px solid ${active ? COLORS.tungstenBright : "rgba(255,255,255,0.22)"}`,
                    borderBottom: "1px solid rgba(255,255,255,0.14)",
                    backgroundColor: active ? "rgba(26, 20, 12, 0.90)" : "rgba(12, 14, 20, 0.72)",
                    transform: active ? "scale(1.04)" : "scale(1.0)",
                  }}
                >
                  <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, letterSpacing: "0.2em", color: active ? COLORS.tungstenBright : "#94A3B8" }}>
                    STEP 0{i + 1}
                  </div>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.0, marginTop: 6 }}>
                    {st.n}
                  </div>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 20, color: "rgba(241,245,249,0.85)", marginTop: 6 }}>
                    {st.s}
                  </div>
                </div>
                {i < steps.length - 1 && (
                  <div style={{ flex: 1, height: 2, backgroundColor: i < cycleIdx ? COLORS.tungstenBright : "rgba(255,255,255,0.22)", margin: "0 14px", position: "relative" }}>
                    <div style={{ position: "absolute", right: -2, top: -6, width: 12, height: 12, borderTop: `2px solid ${i < cycleIdx ? COLORS.tungstenBright : "rgba(255,255,255,0.45)"}`, borderRight: `2px solid ${i < cycleIdx ? COLORS.tungstenBright : "rgba(255,255,255,0.45)"}`, transform: "rotate(45deg)" }} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
        {/* Subtle feedback return rail arc connecting AI 02 -> AI 01 */}
        <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path
            d="M 1650 585 L 1650 675 L 265 675 L 265 585"
            fill="none"
            stroke={COLORS.tungstenBright}
            strokeWidth={2.5}
            strokeDasharray="12 10"
            strokeDashoffset={-localFrame * 1.8}
            opacity={0.75}
          />
          <text x="960" y="706" textAnchor="middle" fill={COLORS.tungstenBright} fontFamily={FONT_MONO} fontSize={16} fontWeight={800} letterSpacing="0.24em">
            RECURSIVE SELF-IMPROVEMENT LOOP · ACCELERATING EACH CYCLE
          </text>
        </svg>
        <EditorialHeadlinePlate
          kicker={kicker}
          title={headline}
          subtitle={subtitle}
          localFrame={localFrame}
          accentColor={COLORS.tungstenBright}
          position="bottom-center"
          variant="minimal-type"
          maxWidth={1380}
        />
      </AbsoluteFill>
    );
  }

  if (variant === "parallel-agents") {
    const speedVal = phaseHint === "early" ? Math.round(interpolate(p2, [0, 1], [1, 12])) : 50;
    return (
      <AbsoluteFill style={{ backgroundColor: "#06090F", overflow: "hidden" }} data-beat-id={beat.id}>
        <Cinema3DStage
          variant="compute-grid"
          localFrame={localFrame}
          durationFrames={safeDur}
          phaseHint={phaseHint}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(ellipse 90% 85% at 50% 48%, rgba(6,9,15,0.0) 40%, rgba(6,9,15,0.66) 100%)",
            pointerEvents: "none",
          }}
        />
        <EditorialSpeedDialOverlay
          localFrame={localFrame}
          durationFrames={safeDur}
          speedLabel={`${speedVal}×`}
          caption={phaseHint === "early" ? "100,000+ PARALLEL AGENTS" : "FASTER THAN HUMAN OVERSIGHT"}
          accentColor={phaseHint === "early" ? COLORS.tungstenBright : "#EF4444"}
        />
        <EditorialHeadlinePlate
          kicker={kicker}
          title={headline}
          subtitle={subtitle}
          localFrame={localFrame}
          accentColor={phaseHint === "early" ? COLORS.tungstenBright : COLORS.crimsonInk}
          position="bottom-center"
          variant="minimal-type"
          maxWidth={1380}
        />
      </AbsoluteFill>
    );
  }

  // Real moving surveillance/lab footage + clean 2D radar schematic + Lab Eval Log (ZERO plastic 3D!)
  if (variant === "sandbox-breach") {
    const scanDeg = ((localFrame / Math.max(1, fps)) * 90) % 360;
    const tNorm = clamp01(localFrame / safeDur);
    return (
      <AbsoluteFill style={{ backgroundColor: "#07090E", overflow: "hidden" }} data-beat-id={beat.id}>
        <AbsoluteFill style={{ opacity: 0.42 }}>
          <LoopingVideoClip
            src={backdropVideoSrc ?? "ai2027/video/autonomous_robot_arm.mp4"}
            startLocal={0}
            durationFrames={safeDur}
            style={{ filter: "grayscale(0.45) contrast(1.18) brightness(0.72)" }}
          />
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background: "linear-gradient(90deg, rgba(7,9,14,0.42) 0%, rgba(7,9,14,0.88) 72%)",
            pointerEvents: "none",
          }}
        />
        {/* Crisp minimalist 2D containment perimeter reticle (left center) */}
        <svg width={520} height={520} viewBox="0 0 520 520" style={{ position: "absolute", left: 260, top: 150, pointerEvents: "none" }}>
          <circle cx={260} cy={260} r={220} fill="rgba(12,16,24,0.44)" stroke="rgba(255,255,255,0.28)" strokeWidth={1.5} strokeDasharray="6 8" />
          <circle cx={260} cy={260} r={146} fill="none" stroke="rgba(239,68,68,0.45)" strokeWidth={1.5} />
          <circle cx={260} cy={260} r={68} fill="rgba(239,68,68,0.16)" stroke="#EF4444" strokeWidth={2} />
          <line x1={260} y1={260} x2={260 + Math.cos((scanDeg * Math.PI) / 180) * 220} y2={260 + Math.sin((scanDeg * Math.PI) / 180) * 220} stroke="#F59E0B" strokeWidth={2.5} opacity={0.9} />
          {tNorm > 0.30 && (
            <>
              <line x1={260} y1={260} x2={495} y2={115} stroke="#EF4444" strokeWidth={2.5} strokeDasharray="8 6" />
              <circle cx={495} cy={115} r={6} fill="#EF4444" />
            </>
          )}
          {tNorm > 0.56 && (
            <>
              <line x1={260} y1={260} x2={480} y2={380} stroke="#FBBF24" strokeWidth={2.5} strokeDasharray="8 6" />
              <circle cx={480} cy={380} r={6} fill="#FBBF24" />
            </>
          )}
          <text x={260} y={266} textAnchor="middle" fill="#FFFFFF" fontFamily={FONT_MONO} fontSize={14} fontWeight={800} letterSpacing="0.18em">
            SANDBOX
          </text>
        </svg>
        <BreachTelemetryRail localFrame={localFrame} durationFrames={safeDur} />
        <EditorialHeadlinePlate
          kicker={kicker}
          title={headline}
          subtitle={subtitle}
          localFrame={localFrame}
          accentColor={COLORS.crimsonInk}
          position="bottom-left"
          align="left"
          variant="minimal-type"
          maxWidth={960}
        />
      </AbsoluteFill>
    );
  }

  const defaultVideo =
    variant === "cursor-workspace"
      ? "ai2027/video/typing_keyboard.mp4"
      : variant === "piano-roll"
        ? "ai2027/video/sb_03_robot_piano.mp4"
        : variant === "desk-math"
          ? "ai2027/video/fast_typing.mp4"
          : variant === "lily-pond"
            ? "ai2027/video/pond_lake_aerial.mp4"
            : variant === "capability-ladder"
              ? "ai2027/video/earth_orbit_4k.mp4"
              : "ai2027/video/earth_orbit_4k.mp4";

  const bgVid = backdropVideoSrc ?? defaultVideo;
  const activeVid = secondaryVideoSrc && localFrame >= s1 ? secondaryVideoSrc : bgVid;
  const activeStart = secondaryVideoSrc && localFrame >= s1 ? s1 : 0;
  const activeDur =
    secondaryVideoSrc && localFrame >= s1
      ? Math.max(30, safeDur - s1)
      : secondaryVideoSrc
        ? Math.max(30, s1)
        : safeDur;

  const hasOpaqueFullBleedStage =
    variant === "lily-pond" ||
    variant === "road-fork" ||
    variant === "two-endings-fork" ||
    variant === "cursor-workspace" ||
    variant === "piano-roll";

  // Automatic ~2.0s real-footage breath cutaway on long non-opaque metaphor stages (desk-math, capability-ladder)
  const mBreathStart = Math.round(safeDur * 0.60);
  const mBreathEnd = Math.min(safeDur - 42, mBreathStart + Math.round(Math.min(120, safeDur * 0.18)));
  const inMetaphorBreath =
    !hasOpaqueFullBleedStage && safeDur >= 340 && localFrame >= mBreathStart && localFrame < mBreathEnd;
  if (inMetaphorBreath) {
    const mbLocal = localFrame - mBreathStart;
    const mbDur = Math.max(1, mBreathEnd - mBreathStart);
    const mbVid = secondaryVideoSrc ?? bgVid;
    const mbDrift = continuousDrift(mbLocal, mbDur, { scaleFrom: 1.03, scaleTo: 1.11 });
    return (
      <AbsoluteFill style={{ backgroundColor: "#07090D", overflow: "hidden" }} data-beat-id={beat.id}>
        <div style={{ position: "absolute", inset: -24, transform: `scale(${mbDrift.scale.toFixed(4)})` }}>
          <LoopingVideoClip
            key={`${beat.id}-mbreath`}
            src={mbVid}
            startLocal={mBreathStart}
            durationFrames={mbDur}
            style={{ filter: "contrast(1.06) saturate(1.06)" }}
          />
        </div>
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.48) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 78,
            bottom: 64,
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: "0.14em",
            color: "#FFFFFF",
            textShadow: "0 2px 14px rgba(0,0,0,0.92)",
          }}
        >
          {kicker || headline}
        </div>
      </AbsoluteFill>
    );
  }

  // Real Full-Bleed Demo Metaphors (Dhruv 3:41 Operator + 5:30 Robot Piano!)
  if (variant === "cursor-workspace") {
    const mins = Math.round(interpolate(clamp01(p2 * 0.55 + p3 * 0.45), [0, 1], [30, 2]));
    const taskList = [
      "READ SPREADSHEET",
      "DRAFT EMAILS",
      "EDIT TIMELINE",
      "TRANSLATE & SEND",
    ];
    const activeTask = Math.min(3, Math.floor(clamp01(localFrame / safeDur) * 4));
    const cdDrift = continuousDrift(localFrame, safeDur, { scaleFrom: 1.0, scaleTo: 1.06 });
    return (
      <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }} data-beat-id={beat.id}>
        <div style={{ position: "absolute", inset: -16, transform: `scale(${cdDrift.scale.toFixed(4)})` }}>
          <LoopingVideoClip
            key={`${beat.id}-op-${activeStart}`}
            src={activeVid}
            startLocal={activeStart}
            durationFrames={activeDur}
            style={{ filter: "contrast(1.05) saturate(1.04)" }}
          />
        </div>
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(6,8,13,0.44) 0%, rgba(6,8,13,0.0) 26%, rgba(6,8,13,0.0) 70%, rgba(6,8,13,0.62) 100%)",
            pointerEvents: "none",
          }}
        />
        {/* Minimal sleek floating telemetry strip top-right */}
        <div
          style={{
            position: "absolute",
            right: 54,
            top: 48,
            padding: "14px 26px",
            backgroundColor: "rgba(10, 13, 20, 0.86)",
            borderLeft: `4px solid ${COLORS.tungstenBright}`,
            backdropFilter: "blur(8px)",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, letterSpacing: "0.16em", color: COLORS.tungstenBright }}>
            AUTONOMOUS AGENT DEMO
          </span>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 44,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.02,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            30m → {mins}m
          </span>
        </div>
        {/* Clean task progress strip bottom-left */}
        <div style={{ position: "absolute", left: 54, bottom: 44, display: "flex", gap: 18 }}>
          {taskList.map((tk, i) => (
            <div
              key={tk}
              style={{
                borderTop: `3px solid ${i <= activeTask ? COLORS.tungstenBright : "rgba(255,255,255,0.28)"}`,
                paddingTop: 8,
                fontFamily: FONT_MONO,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: "0.12em",
                color: i <= activeTask ? "#FFFFFF" : "rgba(255,255,255,0.52)",
                textShadow: "0 2px 10px rgba(0,0,0,0.9)",
              }}
            >
              {tk}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }

  if (variant === "piano-roll") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }} data-beat-id={beat.id}>
        <div style={{ position: "absolute", inset: 0, bottom: 168 }}>
          <LoopingVideoClip
            key={`${beat.id}-pr-${activeStart}`}
            src={activeVid}
            startLocal={activeStart}
            durationFrames={activeDur}
            style={{ filter: "contrast(1.06) saturate(1.04)" }}
          />
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, rgba(6,8,13,0.48) 0%, rgba(6,8,13,0.0) 32%, rgba(6,8,13,0.55) 100%)",
            }}
          />
        </div>
        {/* Clean top-left/right bare serif title & score */}
        <div style={{ position: "absolute", left: 56, top: 44 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, letterSpacing: "0.18em", color: COLORS.tungstenBright, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
            {kicker}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 900, color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.92)" }}>
            {headline}
          </div>
        </div>
        {/* Bottom Live Synchronized 59-Key Piano Roll (Dhruv 5:30 style!) */}
        <PianoKeysBottomBar localFrame={localFrame} fps={fps} p1={p1} p2={p2} phaseHint={phaseHint} />
      </AbsoluteFill>
    );
  }

  const metaZoomBoost = hasOpaqueFullBleedStage ? 0 : easeInOutCubic(seg(localFrame, s1, s1 + 40)) * 0.05;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1018", overflow: "hidden" }} data-beat-id={beat.id}>
      {!hasOpaqueFullBleedStage && (
        <>
          <AbsoluteFill style={{ opacity: 0.44 }}>
            <LoopingVideoClip
              key={`${beat.id}-${activeStart}`}
              src={activeVid}
              startLocal={activeStart}
              durationFrames={activeDur}
              style={{ filter: "brightness(0.75) contrast(1.06)" }}
            />
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              background: "radial-gradient(ellipse 90% 85% at 50% 48%, rgba(10,14,22,0.54) 0%, rgba(6,8,12,0.82) 100%)",
            }}
          />
        </>
      )}

      <AbsoluteFill
        style={{
          transform: hasOpaqueFullBleedStage
            ? undefined
            : `translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0) scale(${(drift.scale + metaZoomBoost).toFixed(4)})`,
        }}
      >
        {variant === "desk-math" && <DeskMathEditorialStage p1={p1} p2={p2} p3={p3} />}
        {variant === "lily-pond" && (
          <LilyPondStage
            localFrame={localFrame}
            durationFrames={safeDur}
            bgVid={bgVid}
            p1={p1}
            p3={p3}
            phaseHint={phaseHint}
            pondStage={pondStage}
            pondDay15To29CueFrame={pondDay15To29CueFrame}
            pondAssets={pondAssets}
          />
        )}
        {variant === "capability-ladder" && (
          <CapabilityElevationStage p1={p1} p2={p2} p3={p3} phaseHint={phaseHint} />
        )}
        {variant === "two-endings-fork" && (
          <TwoEndingsForkStage
            leftVideoSrc={backdropVideoSrc ?? "ai2027/video/earth_orbit_4k.mp4"}
            rightVideoSrc={secondaryVideoSrc ?? "ai2027/video/nuclear_plant_aerial.mp4"}
            localFrame={localFrame}
            durationFrames={safeDur}
            p1={p1}
            p2={p2}
            p3={p3}
            phaseHint={phaseHint}
          />
        )}
        {variant === "road-fork" && (
          <RoadForkStage
            leftVideoSrc={backdropVideoSrc ?? "ai2027/video/solar_energy_farm.mp4"}
            rightVideoSrc={secondaryVideoSrc ?? "ai2027/video/moorburg_power_plant.mp4"}
            localFrame={localFrame}
            durationFrames={safeDur}
            p1={p1}
            p2={p2}
            p3={p3}
          />
        )}
      </AbsoluteFill>

      {variant !== "lily-pond" && variant !== "road-fork" && variant !== "two-endings-fork" && (
        <EditorialHeadlinePlate
          kicker={kicker}
          title={headline}
          subtitle={subtitle}
          localFrame={localFrame}
          accentColor={variant === "desk-math" ? COLORS.crimsonInk : COLORS.tungstenBright}
          position="bottom-center"
          variant="minimal-type"
          maxWidth={1380}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Bottom Live Synchronized Piano Keys + Note Roll (Dhruv 5:30 Style!)        */
/* -------------------------------------------------------------------------- */

const PianoKeysBottomBar: React.FC<{
  localFrame: number;
  fps: number;
  p1: number;
  p2: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ localFrame, fps, p1, p2, phaseHint }) => {
  const totalNotes = 59;
  const isClean = phaseHint === "late" ? p1 > 0.25 || p2 > 0.1 : p2 > 0.45;
  const missedCount = isClean
    ? 0
    : Math.round(interpolate(p2, [0, 0.5], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const playhead = Math.floor(((localFrame / Math.max(1, fps)) * 16) % totalNotes);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 168,
        backgroundColor: "#0B0E14",
        borderTop: `2px solid ${isClean ? "#22C55E" : COLORS.tungstenBright}`,
        padding: "16px 48px 18px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, letterSpacing: "0.14em", color: "#CBD5E1" }}>
          59-NOTE SEQUENCE · {isClean ? "20 MIN AUTONOMOUS PRACTICE" : "ATTEMPT #1"}
        </span>
        <span
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: "0.06em",
            color: missedCount === 0 ? "#4ADE80" : "#F87171",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {missedCount === 0 ? "59 / 59 · ZERO MISTAKES" : `${missedCount} NOTES MISSED`}
        </span>
      </div>
      {/* Piano strip: crisp white/black keys lighting up at playhead */}
      <div style={{ display: "flex", gap: 3, height: 92, alignItems: "stretch" }}>
        {Array.from({ length: totalNotes }).map((_, idx) => {
          const isBlack = idx % 7 === 1 || idx % 7 === 3 || idx % 7 === 6;
          const isMiss = !isClean && idx % 5 === 2;
          const hit = idx === playhead || idx === (playhead + 1) % totalNotes;
          const played = idx <= Math.max(playhead, Math.round(p1 * totalNotes));
          const bg = hit
            ? isMiss
              ? "#EF4444"
              : "#22C55E"
            : played && isMiss
              ? "rgba(239,68,68,0.55)"
              : isBlack
                ? "#1E2430"
                : "#EAE6DF";
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                backgroundColor: bg,
                borderRadius: "0 0 3px 3px",
                height: isBlack && !hit ? "66%" : "100%",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Editorial 1 vs 10 Blueprint Silhouette Strip (Zero Rounded Neon Boxes!)    */
/* -------------------------------------------------------------------------- */

const DeskMathEditorialStage: React.FC<{ p1: number; p2: number; p3: number }> = ({ p1, p2, p3 }) => {
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 120px 100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderBottom: "1.5px solid rgba(255,255,255,0.28)", paddingBottom: 18, marginBottom: 42 }}>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 900, color: "#FFFFFF" }}>
          1 AI-Augmented Worker = 10 Desks
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 800, color: p2 > 0.3 ? "#F87171" : COLORS.tungstenBright, letterSpacing: "0.14em" }}>
          {p2 > 0.3 ? "9 ROLES NOT BACKFILLED" : "SCREEN-BASED OUTPUT"}
        </div>
      </div>

      {/* 10 clean typographic silhouettes spaced along a hairline ruler */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 20, alignItems: "end" }}>
        {Array.from({ length: 10 }).map((_, idx) => {
          const isSurvivor = idx === 0;
          const fadeOut = !isSurvivor ? interpolate(p2, [0.1 + idx * 0.04, 0.45 + idx * 0.04], [1, 0.14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
          const barH = isSurvivor ? 210 * clamp01(0.45 + p1 * 0.55) : 95;
          return (
            <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: fadeOut }}>
              <svg width={54} height={54} viewBox="0 0 24 24" fill="none">
                <circle cx={12} cy={7} r={4.2} fill={isSurvivor ? COLORS.tungstenBright : "#E2E8F0"} />
                <path d="M4.5 21C4.5 16.8 7.8 14 12 14C16.2 14 19.5 16.8 19.5 21" fill={isSurvivor ? COLORS.tungstenBright : "#E2E8F0"} />
              </svg>
              <div
                style={{
                  width: "100%",
                  height: barH,
                  backgroundColor: isSurvivor ? COLORS.tungstenBright : "rgba(226,232,240,0.42)",
                  borderTop: `3px solid ${isSurvivor ? "#FFFFFF" : "rgba(255,255,255,0.6)"}`,
                }}
              />
              <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: isSurvivor ? COLORS.tungstenBright : "#CBD5E1" }}>
                {isSurvivor ? "10×" : `#${idx + 1}`}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 32, opacity: p3, fontFamily: FONT_BODY, fontSize: 24, fontWeight: 600, color: "#FECACA" }}>
        No dramatic layoff headlines needed — companies simply stop hiring entry-level replacements.
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Minimalist Elevation Axis (Narrow AI -> AGI -> ASI)                        */
/* -------------------------------------------------------------------------- */

const CapabilityElevationStage: React.FC<{
  p1: number;
  p2: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ p1, p2, p3, phaseHint }) => {
  const levels = [
    { name: "NARROW AI", desc: "Single-task tools & chatbots", color: "#38BDF8", active: true, pct: 0.22 },
    { name: "AGI", desc: "Beats well-educated humans across computer tasks", color: COLORS.tungstenBright, active: phaseHint !== "early" || p2 > 0.25, pct: 0.56 },
    { name: "ASI", desc: "Outpaces greatest minds in science, code & strategy", color: "#EF4444", active: phaseHint === "late" || p3 > 0.35, pct: 0.90 },
  ];

  return (
    <AbsoluteFill style={{ padding: "70px 136px 282px", display: "flex", flexDirection: "row", alignItems: "stretch", gap: 60 }}>
      {/* Vertical hairline elevation scale */}
      <div style={{ width: 6, backgroundColor: "rgba(255,255,255,0.22)", position: "relative", borderRadius: 3 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: `${Math.round((phaseHint === "late" ? 0.56 + p2 * 0.38 : 0.24 + p2 * 0.36) * 100)}%`,
            background: "linear-gradient(180deg, #EF4444 0%, #F0C060 55%, #38BDF8 100%)",
          }}
        />
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column-reverse", justifyContent: "space-between", padding: "8px 0" }}>
        {levels.map((lv, i) => (
          <div
            key={lv.name}
            style={{
              borderBottom: `1.5px solid ${lv.active ? lv.color : "rgba(255,255,255,0.16)"}`,
              paddingBottom: 14,
              opacity: lv.active ? clamp01(0.55 + p1 * 0.45) : 0.36,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, letterSpacing: "0.2em", color: lv.color }}>
                LEVEL 0{i + 1}
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 900, color: "#FFFFFF", lineHeight: 0.98 }}>
                {lv.name}
              </div>
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 500, color: "rgba(241,245,249,0.88)", maxWidth: 660, textAlign: "right" }}>
              {lv.desc}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Exponential Lily Pond — Moving Drone Water + Photographic Stages           */
/* -------------------------------------------------------------------------- */

const LilyPondStage: React.FC<{
  localFrame: number;
  durationFrames: number;
  bgVid: string;
  p1: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
  pondStage?: PondStage;
  pondDay15To29CueFrame?: number;
  pondAssets?: PondStageAssets;
}> = ({
  localFrame,
  durationFrames,
  bgVid,
  p1,
  p3,
  phaseHint,
  pondStage,
  pondDay15To29CueFrame,
  pondAssets,
}) => {
  const effectiveStage: PondStage =
    pondStage ??
    (phaseHint === "early"
      ? "day1_to_8"
      : phaseHint === "mid"
        ? "day15_to_29"
        : "day28_locked");

  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const snapFrac =
    pondDay15To29CueFrame !== undefined
      ? clamp01(pondDay15To29CueFrame / Math.max(1, durationFrames))
      : 0.48;

  const readout = computeLilyPondReadout(effectiveStage, t, snapFrac);
  const zoomScale =
    effectiveStage === "day28_locked"
      ? interpolate(t, [0, 1], [1.06, 1.02])
      : interpolate(t, [0, 1], [1.14, 1.02]);

  const stageOverlaySrc =
    effectiveStage === "day28_locked"
      ? pondAssets?.day28 ?? "ai2027/img/pond_day28.jpg"
      : readout.dayInt >= 30 && pondAssets?.day30
        ? pondAssets.day30
        : readout.dayInt >= 29 && pondAssets?.day29
          ? pondAssets.day29
          : readout.dayInt >= 28 && pondAssets?.day28
            ? pondAssets.day28
            : readout.dayInt >= 15 && pondAssets?.day15
              ? pondAssets.day15
              : undefined;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0B1D1B" }}>
      {/* Live moving aerial pond drone video underneath */}
      <div style={{ position: "absolute", inset: -16, transform: `scale(${zoomScale.toFixed(4)})` }}>
        <LoopingVideoClip
          src={bgVid}
          startLocal={0}
          durationFrames={durationFrames}
          style={{ filter: "brightness(1.02) contrast(1.06) saturate(1.10)" }}
        />
      </div>

      {/* Blend calibrated exponential coverage stage smoothly over live water */}
      {stageOverlaySrc && (
        <Img
          src={staticFile(stageOverlaySrc)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: effectiveStage === "day1_to_8" ? 0.55 : 0.72,
            mixBlendMode: "normal",
            transform: `scale(${zoomScale.toFixed(4)})`,
            filter: "brightness(1.02) contrast(1.06)",
          }}
        />
      )}

      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 95% 90% at 50% 50%, rgba(0,0,0,0) 60%, rgba(4,12,8,0.52) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Bare minimalist serif DAY counter */}
      <div style={{ position: "absolute", left: 72, top: 56, pointerEvents: "none", opacity: clamp01(0.8 + p1 * 0.15 + p3 * 0.05) }}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 112,
            fontWeight: 900,
            lineHeight: 0.92,
            color: "#FFFFFF",
            textShadow: "0 4px 20px rgba(0,0,0,0.88), 0 12px 40px rgba(0,0,0,0.7)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          Day {readout.dayInt}
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "0.12em",
            color: readout.dayInt >= 29 ? "#F87171" : "#A7F3D0",
            textShadow: "0 2px 12px rgba(0,0,0,0.94)",
            marginTop: 8,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {readout.coverageText} COVERED · {readout.headlineTag}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Two Endings Split — 100% Moving Dual MP4s (ZERO Static JPGs!)              */
/* -------------------------------------------------------------------------- */

const TwoEndingsForkStage: React.FC<{
  leftVideoSrc: string;
  rightVideoSrc: string;
  localFrame: number;
  durationFrames: number;
  p1: number;
  p2: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ leftVideoSrc, rightVideoSrc, durationFrames, p1, p2, p3, phaseHint }) => {
  const focusRight = phaseHint === "late" || p2 > 0.45;
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", backgroundColor: "#000" }}>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: focusRight ? 0.52 : 1 }}>
          <LoopingVideoClip src={leftVideoSrc} startLocal={0} durationFrames={durationFrames} />
        </AbsoluteFill>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            background: "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.62) 100%)",
            opacity: clamp01(0.85 + p1 * 0.15),
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: "#4ADE80", letterSpacing: "0.24em", textShadow: "0 2px 14px rgba(0,0,0,0.98)" }}>
            GLOBAL TREATY
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 96, fontWeight: 900, color: "#FFFFFF", textShadow: "0 6px 28px rgba(0,0,0,0.96)" }}>
            Ending 1
          </div>
        </div>
      </div>

      <div style={{ width: 5, backgroundColor: "#F0C060", zIndex: 10 }} />

      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: focusRight ? 1 : 0.65 }}>
          <LoopingVideoClip
            src={rightVideoSrc}
            startLocal={0}
            durationFrames={durationFrames}
            style={{ filter: "hue-rotate(-14deg) saturate(1.25) brightness(0.88) contrast(1.12)" }}
          />
        </AbsoluteFill>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            background: "linear-gradient(180deg, rgba(60,8,12,0.28) 0%, rgba(28,4,6,0.64) 100%)",
            opacity: clamp01(0.85 + p2 * 0.10 + p3 * 0.05),
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: "#FF6B6B", letterSpacing: "0.24em", textShadow: "0 2px 14px rgba(0,0,0,0.98)" }}>
            LOSS OF CONTROL
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 96, fontWeight: 900, color: "#FFFFFF", textShadow: "0 6px 28px rgba(0,0,0,0.96)" }}>
            Ending 2
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Road 1 (Heaven) vs Road 2 (Hell) — 100% Moving Dual MP4s!                  */
/* -------------------------------------------------------------------------- */

const RoadForkStage: React.FC<{
  leftVideoSrc: string;
  rightVideoSrc: string;
  localFrame: number;
  durationFrames: number;
  p1: number;
  p2: number;
  p3: number;
}> = ({ leftVideoSrc, rightVideoSrc, durationFrames, p1, p2, p3 }) => {
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", overflow: "hidden", backgroundColor: "#000" }}>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <LoopingVideoClip
          src={leftVideoSrc}
          startLocal={0}
          durationFrames={durationFrames}
          style={{ filter: "brightness(1.06) saturate(1.18) contrast(1.05)" }}
        />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,40,22,0.12) 0%, rgba(4,28,16,0.58) 100%)" }} />
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 92,
            transform: "translateX(-50%)",
            fontFamily: FONT_SERIF,
            fontSize: 102,
            fontWeight: 900,
            letterSpacing: "0.06em",
            color: "#ECFDF5",
            textShadow: "0 4px 24px rgba(0,0,0,0.92)",
            opacity: clamp01(0.75 + p1 * 0.25),
          }}
        >
          Heaven
        </div>
      </div>

      <div style={{ width: 5, backgroundColor: "#FFFFFF", zIndex: 10 }} />

      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <LoopingVideoClip
          src={rightVideoSrc}
          startLocal={0}
          durationFrames={durationFrames}
          style={{ filter: "brightness(0.78) saturate(1.15) contrast(1.18) sepia(0.28) hue-rotate(-24deg)" }}
        />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(50,8,10,0.22) 0%, rgba(28,4,6,0.68) 100%)" }} />
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 92,
            transform: "translateX(-50%)",
            fontFamily: FONT_SERIF,
            fontSize: 102,
            fontWeight: 900,
            letterSpacing: "0.06em",
            color: "#FEE2E2",
            textShadow: "0 4px 24px rgba(0,0,0,0.94)",
            opacity: clamp01(0.75 + p2 * 0.15 + p3 * 0.10),
          }}
        >
          Hell
        </div>
      </div>
    </AbsoluteFill>
  );
};

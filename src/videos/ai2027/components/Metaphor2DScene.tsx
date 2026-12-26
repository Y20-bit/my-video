import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  clamp01,
  continuousDrift,
  easeInOutCubic,
  easeOutCubic,
  seg,
} from "../../../lib/nitish-doc";
import type { Ai2027Beat } from "../timeline";
import { getSubBeatSplits } from "../timeline";
import { EditorialHeadlinePlate, LoopingVideoClip, StampSlam } from "./KineticOverlay";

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

  // day28_to_30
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
  const splits = getSubBeatSplits(beat, durationFrames, 3);
  const s1 = splits[1] ?? Math.round(durationFrames * 0.34);
  const s2 = splits[2] ?? Math.round(durationFrames * 0.68);

  const drift = continuousDrift(localFrame, Math.max(1, durationFrames), {
    scaleFrom: 1.0,
    scaleTo: 1.08,
    xFrom: -22,
    xTo: 22,
    yFrom: 8,
    yTo: -8,
  });

  const p1 = easeOutCubic(seg(localFrame, 0, Math.max(44, s1)));
  const p2 = easeOutCubic(seg(localFrame, s1, Math.max(s1 + 36, s2)));
  const p3 = easeOutCubic(seg(localFrame, s2, Math.max(s2 + 32, durationFrames - 12)));

  const defaultVideo =
    variant === "cursor-workspace"
      ? "ai2027/video/typing_keyboard.mp4"
      : variant === "piano-roll"
        ? "ai2027/video/piano_keys.mp4"
        : variant === "desk-math"
          ? "ai2027/video/typing_keyboard.mp4"
          : variant === "lily-pond"
            ? "ai2027/video/pond_lake_aerial.mp4"
            : variant === "rsi-loop"
              ? "ai2027/video/laser_cleanroom.mp4"
              : variant === "capability-ladder"
                ? "ai2027/video/starlink_night_sky.mp4"
                : variant === "parallel-agents"
                  ? "ai2027/video/datacenter_corridor.mp4"
                  : variant === "sandbox-breach"
                    ? "ai2027/video/control_room_screens.mp4"
                    : "ai2027/video/earth_orbit_4k.mp4";

  const bgVid = backdropVideoSrc ?? defaultVideo;
  const activeVid = secondaryVideoSrc && localFrame >= s1 ? secondaryVideoSrc : bgVid;
  const activeStart = secondaryVideoSrc && localFrame >= s1 ? s1 : 0;
  const activeDur =
    secondaryVideoSrc && localFrame >= s1
      ? Math.max(30, durationFrames - s1)
      : secondaryVideoSrc
        ? Math.max(30, s1)
        : durationFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1018", overflow: "hidden" }} data-beat-id={beat.id}>
      <AbsoluteFill style={{ opacity: 0.46 }}>
        <LoopingVideoClip
          key={`${beat.id}-${activeStart}`}
          src={activeVid}
          startLocal={activeStart}
          durationFrames={activeDur}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 50% 45%, rgba(14, 20, 34, 0.36) 0%, rgba(8, 10, 16, 0.72) 100%)",
        }}
      />

      {/* Interactive 2D Metaphor Stage */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0) scale(${drift.scale.toFixed(4)})`,
        }}
      >
        {variant === "cursor-workspace" && (
          <CursorWorkspaceStage localFrame={localFrame} durationFrames={durationFrames} p1={p1} p2={p2} p3={p3} />
        )}
        {variant === "piano-roll" && (
          <PianoRollStage localFrame={localFrame} fps={fps} p1={p1} p2={p2} p3={p3} phaseHint={phaseHint} />
        )}
        {variant === "desk-math" && <DeskMathStage p1={p1} p2={p2} p3={p3} />}
        {variant === "lily-pond" && (
          <LilyPondStage
            localFrame={localFrame}
            durationFrames={durationFrames}
            p1={p1}
            p3={p3}
            phaseHint={phaseHint}
            pondStage={pondStage}
            pondDay15To29CueFrame={pondDay15To29CueFrame}
            pondAssets={pondAssets}
          />
        )}
        {variant === "rsi-loop" && (
          <RsiLoopStage localFrame={localFrame} fps={fps} p1={p1} p2={p2} p3={p3} phaseHint={phaseHint} />
        )}
        {variant === "capability-ladder" && (
          <CapabilityLadderStage p1={p1} p2={p2} p3={p3} phaseHint={phaseHint} />
        )}
        {variant === "parallel-agents" && (
          <ParallelAgentsStage localFrame={localFrame} fps={fps} p1={p1} p2={p2} p3={p3} phaseHint={phaseHint} />
        )}
        {variant === "two-endings-fork" && (
          <TwoEndingsForkStage localFrame={localFrame} durationFrames={durationFrames} p1={p1} p2={p2} p3={p3} phaseHint={phaseHint} />
        )}
        {variant === "sandbox-breach" && (
          <SandboxBreachStage localFrame={localFrame} fps={fps} p1={p1} p2={p2} p3={p3} />
        )}
        {variant === "road-fork" && (
          <RoadForkStage localFrame={localFrame} durationFrames={durationFrames} p1={p1} p2={p2} p3={p3} />
        )}
      </AbsoluteFill>

      <EditorialHeadlinePlate
        kicker={kicker}
        title={headline}
        subtitle={subtitle}
        localFrame={localFrame}
        accentColor={
          variant === "sandbox-breach" || variant === "desk-math" ? COLORS.crimsonInk : COLORS.tungstenBright
        }
        position="bottom-left"
        maxWidth={1120}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. Autonomous Cursor Workspace (30m -> 2m)                                 */
/* -------------------------------------------------------------------------- */

const CursorWorkspaceStage: React.FC<{
  localFrame: number;
  durationFrames: number;
  p1: number;
  p2: number;
  p3: number;
}> = ({ localFrame, durationFrames, p1, p2, p3 }) => {
  const apps = [
    { name: "SPREADSHEET.XLSX", detail: "Auto-pulling 420 rows", x: 140, y: 120, color: "#22C55E" },
    { name: "INBOX · 5 EMAILS", detail: "Extracting Q4 figures", x: 640, y: 105, color: "#38BDF8" },
    { name: "VIDEO TIMELINE", detail: "Trimming draft + captions", x: 1140, y: 135, color: COLORS.tungstenBright },
    { name: "TRANSLATE & SEND", detail: "Dispatched to contact", x: 860, y: 420, color: COLORS.crimsonInk },
  ];

  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const targetIdx = Math.min(3, Math.floor(t * 4));
  const curTarget = apps[targetIdx];
  const nextTarget = apps[Math.min(3, targetIdx + 1)];
  const segU = easeInOutCubic((t * 4) % 1);
  const cx = interpolate(segU, [0, 1], [curTarget.x + 170, nextTarget.x + 170]);
  const cy = interpolate(segU, [0, 1], [curTarget.y + 115, nextTarget.y + 115]);

  const mins = Math.round(interpolate(clamp01(p2 * 0.6 + p3 * 0.4), [0, 1], [30, 2]));

  return (
    <AbsoluteFill>
      {apps.map((app, idx) => {
        const active = idx <= targetIdx;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: app.x,
              top: app.y,
              width: 440,
              height: 220,
              borderRadius: 12,
              backgroundColor: active ? "rgba(16, 22, 34, 0.94)" : "rgba(14, 18, 26, 0.72)",
              border: `2.5px solid ${idx === targetIdx ? app.color : "rgba(255,255,255,0.18)"}`,
              boxShadow: idx === targetIdx ? `0 20px 52px rgba(0,0,0,0.8), 0 0 28px ${app.color}44` : "0 16px 38px rgba(0,0,0,0.65)",
              padding: "18px 22px",
              opacity: clamp01(0.75 + p1 * 0.25),
              transform: `scale(${(idx === targetIdx ? 1.02 + 0.015 * Math.sin(localFrame * 0.14) : 1).toFixed(4)})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 900, color: app.color }}>
                {app.name}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  fontWeight: 800,
                  color: active ? "#22C55E" : "#94A3B8",
                }}
              >
                {active ? "AUTONOMOUS" : "QUEUED"}
              </span>
            </div>
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>
              {app.detail}
            </div>
            <div style={{ marginTop: 22, height: 14, borderRadius: 7, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div
                style={{
                  width: active ? `${idx === targetIdx ? Math.round(segU * 100) : 100}%` : "18%",
                  height: "100%",
                  backgroundColor: app.color,
                  boxShadow: idx === targetIdx ? `0 0 14px ${app.color}` : "none",
                }}
              />
            </div>
          </div>
        );
      })}

      {/* Time Compression Badge */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 430,
          padding: "20px 30px",
          borderRadius: 12,
          backgroundColor: "rgba(12, 16, 24, 0.94)",
          border: `2.5px solid ${COLORS.tungstenBright}`,
          boxShadow: "0 20px 54px rgba(0,0,0,0.8)",
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: COLORS.tungstenBright }}>
          EXPERT WORKFLOW DURATION
        </div>
        <div style={{ fontFamily: FONT_CONDENSED, fontSize: 68, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.0 }}>
          30 MIN → &lt; {mins} MIN
        </div>
      </div>

      {/* Autonomous 2D Cursor Arrow */}
      <svg
        width={48}
        height={48}
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          zIndex: 45,
          filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.9))",
        }}
      >
        <path d="M4 2L20 11L12.5 13.5L9.5 21L4 2Z" fill={COLORS.tungstenBright} stroke="#0C1018" strokeWidth="1.6" />
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. 59-Note Robot Piano Roll (12 missed -> 0 mistakes)                      */
/* -------------------------------------------------------------------------- */

const PianoRollStage: React.FC<{
  localFrame: number;
  fps: number;
  p1: number;
  p2: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ localFrame, fps, p1, p2, p3, phaseHint }) => {
  const totalNotes = 59;
  const isClean = phaseHint === "late" ? p1 > 0.25 || p2 > 0.1 : p2 > 0.45;
  const missedCount = isClean ? 0 : Math.round(interpolate(p2, [0, 0.5], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const playhead = Math.floor(((localFrame / Math.max(1, fps)) * 18) % totalNotes);

  return (
    <AbsoluteFill style={{ padding: "92px 96px 86px" }}>
      <div
        style={{
          borderRadius: 16,
          backgroundColor: "rgba(12, 16, 24, 0.9)",
          border: `2px solid ${isClean ? "#22C55E" : COLORS.amberWarn}`,
          padding: "32px 38px",
          boxShadow: "0 26px 68px rgba(0,0,0,0.85)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: COLORS.tungstenBright }}>
              DEXTEROUS ROBOTIC HAND · AUTONOMOUS PRACTICE (20 MIN)
            </div>
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
              59-NOTE PIANO SEQUENCE
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 64,
                fontWeight: 900,
                color: missedCount === 0 ? "#22C55E" : COLORS.crimsonInk,
                lineHeight: 0.95,
              }}
            >
              {missedCount === 0 ? "0 MISTAKES" : `${missedCount} MISSED`}
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: "#CBD5E1" }}>
              {isClean ? "59 / 59 PERFECT HITS" : "ATTEMPT #1 · LEARNING"}
            </div>
          </div>
        </div>

        {/* 59 vertical key bars */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 220, paddingTop: 18 }}>
          {Array.from({ length: totalNotes }).map((_, idx) => {
            const isMiss = !isClean && idx % 5 === 2;
            const active = idx <= Math.max(playhead, Math.round(p1 * totalNotes));
            const h = 75 + ((idx * 37) % 130);
            const barColor = !active
              ? "rgba(255,255,255,0.12)"
              : isMiss
                ? COLORS.crimsonInk
                : "#22C55E";
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: h,
                  borderRadius: 4,
                  backgroundColor: barColor,
                  opacity: idx === playhead ? 1 : 0.85,
                }}
              />
            );
          })}
        </div>
      </div>

      {p3 > 0.2 && (
        <StampSlam
          text={isClean ? "59 / 59 ZERO MISTAKES" : "12 MISSED -> 20M PRACTICE"}
          localFrame={localFrame}
          appearAt={0}
          variant={isClean ? "emerald" : "amber"}
          rotateDeg={-4}
          position={{ right: 110, top: 430 }}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. 1 vs 10 Desk Math Silhouette Grid                                       */
/* -------------------------------------------------------------------------- */

const DeskMathStage: React.FC<{ p1: number; p2: number; p3: number }> = ({ p1, p2, p3 }) => {
  return (
    <AbsoluteFill style={{ padding: "92px 100px 86px" }}>
      <div
        style={{
          borderRadius: 16,
          backgroundColor: "rgba(12, 14, 22, 0.88)",
          border: "1.5px solid rgba(255,255,255,0.14)",
          padding: "36px 46px",
          boxShadow: "0 26px 70px rgba(0,0,0,0.84)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 28 }}>
          <div style={{ fontFamily: FONT_CONDENSED, fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
            1 AI-AUGMENTED WORKER = OUTPUT OF 10
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: COLORS.crimsonInk }}>
            {p2 > 0.3 ? "WHAT HAPPENS TO THE OTHER 9?" : "WHITE-COLLAR SCREEN WORK"}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 22 }}>
          {Array.from({ length: 10 }).map((_, idx) => {
            const isSurvivor = idx === 0;
            const dimmed = !isSurvivor && p2 > 0.25;
            const dimAmt = dimmed ? interpolate(p2, [0.25, 0.75], [1, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
            return (
              <div
                key={idx}
                style={{
                  height: 155,
                  borderRadius: 12,
                  backgroundColor: isSurvivor
                    ? "rgba(240, 192, 96, 0.18)"
                    : dimmed
                      ? "rgba(30, 34, 44, 0.45)"
                      : "rgba(20, 28, 42, 0.85)",
                  border: `2.5px solid ${isSurvivor ? COLORS.tungstenBright : dimmed ? "rgba(255,255,255,0.1)" : COLORS.cyanTrace}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  opacity: clamp01(0.75 + p1 * 0.25) * dimAmt,
                }}
              >
                <svg width={46} height={46} viewBox="0 0 24 24" fill="none">
                  <circle cx={12} cy={7} r={4} fill={isSurvivor ? COLORS.tungstenBright : "#CBD5E1"} />
                  <path
                    d="M4 20C4 16.5 7.5 14 12 14C16.5 14 20 16.5 20 20"
                    stroke={isSurvivor ? COLORS.tungstenBright : "#CBD5E1"}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 16,
                    fontWeight: 900,
                    color: isSurvivor ? COLORS.tungstenBright : "#CBD5E1",
                  }}
                >
                  {isSurvivor ? "10x OUTPUT" : dimmed ? "DISPLACED" : `DESK #${idx + 1}`}
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 24,
            opacity: p3,
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            color: "#FECACA",
          }}
        >
          COMPANIES DON&apos;T NEED DRAMATIC LAYOFFS — THEY SIMPLY STOP HIRING ENTRY-LEVEL PEERS.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Exponential Lily Pond (Photorealistic Organic Stages + Day 28 Lock)     */
/* -------------------------------------------------------------------------- */

const ORGANIC_PAD_CLUSTER: Array<{
  cx: number;
  cy: number;
  r: number;
  rot: number;
  hue: string;
  thresholdPct: number;
  hasFlower?: boolean;
}> = [
  { cx: 145, cy: 430, r: 22, rot: 20, hue: "#3F8E3B", thresholdPct: 0.0001 },
  { cx: 185, cy: 448, r: 19, rot: -45, hue: "#4E9F45", thresholdPct: 0.0002 },
  { cx: 120, cy: 392, r: 21, rot: 75, hue: "#2F7D32", thresholdPct: 0.0004 },
  { cx: 218, cy: 410, r: 24, rot: -15, hue: "#58A84C", thresholdPct: 0.001, hasFlower: true },
  { cx: 162, cy: 365, r: 20, rot: 130, hue: "#3D8C3A", thresholdPct: 0.002 },
  { cx: 255, cy: 445, r: 25, rot: 40, hue: "#479541", thresholdPct: 0.003 },
  { cx: 105, cy: 340, r: 23, rot: -70, hue: "#347F35", thresholdPct: 1.5 },
  { cx: 210, cy: 335, r: 26, rot: 15, hue: "#52A347", thresholdPct: 3.0, hasFlower: true },
  { cx: 295, cy: 390, r: 27, rot: -30, hue: "#3B8B38", thresholdPct: 6.0 },
  { cx: 265, cy: 315, r: 24, rot: 95, hue: "#4E9E45", thresholdPct: 9.0 },
  { cx: 340, cy: 445, r: 26, rot: -60, hue: "#378535", thresholdPct: 12.0 },
  { cx: 155, cy: 275, r: 25, rot: 55, hue: "#469440", thresholdPct: 16.0 },
  { cx: 325, cy: 345, r: 28, rot: -10, hue: "#58A94D", thresholdPct: 20.0, hasFlower: true },
  { cx: 235, cy: 255, r: 26, rot: 145, hue: "#3E8E3B", thresholdPct: 24.0 },
  { cx: 395, cy: 410, r: 28, rot: 25, hue: "#4B9B43", thresholdPct: 28.0 },
  { cx: 375, cy: 285, r: 27, rot: -55, hue: "#368334", thresholdPct: 34.0 },
  { cx: 295, cy: 215, r: 26, rot: 70, hue: "#54A449", thresholdPct: 40.0, hasFlower: true },
  { cx: 455, cy: 355, r: 29, rot: -25, hue: "#41903D", thresholdPct: 46.0 },
  { cx: 440, cy: 245, r: 28, rot: 110, hue: "#4D9D44", thresholdPct: 50.0 },
  { cx: 525, cy: 425, r: 30, rot: 10, hue: "#388735", thresholdPct: 60.0 },
  { cx: 530, cy: 305, r: 29, rot: -80, hue: "#57A74C", thresholdPct: 72.0, hasFlower: true },
  { cx: 615, cy: 365, r: 31, rot: 45, hue: "#42913E", thresholdPct: 84.0 },
  { cx: 645, cy: 235, r: 30, rot: -35, hue: "#4F9F46", thresholdPct: 92.0 },
  { cx: 740, cy: 320, r: 32, rot: 65, hue: "#3C8B39", thresholdPct: 98.0 },
];

const LilyPondStage: React.FC<{
  localFrame: number;
  durationFrames: number;
  p1: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
  pondStage?: PondStage;
  pondDay15To29CueFrame?: number;
  pondAssets?: PondStageAssets;
}> = ({
  localFrame,
  durationFrames,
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

  const waterBaseSrc = pondAssets?.day1 ?? "ai2027/img/pond_water.jpg";
  const stageOverlaySrc =
    readout.dayInt >= 30 && pondAssets?.day30
      ? pondAssets.day30
      : readout.dayInt >= 29 && pondAssets?.day29
        ? pondAssets.day29
        : readout.dayInt >= 28 && pondAssets?.day28
          ? pondAssets.day28
          : readout.dayInt >= 15 && pondAssets?.day15
            ? pondAssets.day15
            : undefined;

  const foliageMaskRadiusPct =
    readout.coveragePct >= 99
      ? 145
      : readout.coveragePct >= 50
        ? 68
        : readout.coveragePct >= 25
          ? 44
          : readout.dayInt >= 15
            ? 14
            : 6;

  return (
    <AbsoluteFill style={{ padding: "92px 96px 86px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.22fr 0.78fr",
          gap: 36,
          height: 550,
          alignItems: "center",
        }}
      >
        {/* Photorealistic Aerial Pond Stage */}
        <div
          style={{
            position: "relative",
            height: "100%",
            borderRadius: 18,
            overflow: "hidden",
            border: "2px solid rgba(255, 255, 255, 0.22)",
            boxShadow: "0 28px 72px rgba(0, 0, 0, 0.85)",
            backgroundColor: "#0B1D1B",
          }}
        >
          {/* Base natural pond water */}
          <Img
            src={staticFile(waterBaseSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${zoomScale.toFixed(4)})`,
              filter: "brightness(1.03) contrast(1.06) saturate(1.08)",
            }}
          />

          {/* Stage-specific photorealistic pond photo when provided by M2/M3b */}
          {stageOverlaySrc ? (
            <Img
              src={staticFile(stageOverlaySrc)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${zoomScale.toFixed(4)})`,
                filter: "brightness(1.03) contrast(1.05)",
              }}
            />
          ) : (
            /* Organic masked real water-lily foliage photograph + notched botanical leaves */
            <>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  WebkitMaskImage: `radial-gradient(ellipse ${foliageMaskRadiusPct}% ${Math.round(foliageMaskRadiusPct * 1.15)}% at 18% 76%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.85) 58%, rgba(0,0,0,0) 100%)`,
                  maskImage: `radial-gradient(ellipse ${foliageMaskRadiusPct}% ${Math.round(foliageMaskRadiusPct * 1.15)}% at 18% 76%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.85) 58%, rgba(0,0,0,0) 100%)`,
                }}
              >
                <Img
                  src={staticFile(pondAssets?.lilyCluster ?? "ai2027/img/water_lily_photo.jpg")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${(zoomScale * 1.02).toFixed(4)})`,
                    filter: "brightness(1.04) contrast(1.08) saturate(1.12)",
                  }}
                />
              </div>

              {/* Organic notched botanical lily-pad layer with radial veins & ripples */}
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 880 550"
                preserveAspectRatio="xMidYMid slice"
                style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
              >
                <defs>
                  <filter id="pad-shadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#04120C" floodOpacity="0.55" />
                  </filter>
                </defs>
                {ORGANIC_PAD_CLUSTER.filter((p) => readout.coveragePct >= p.thresholdPct).map((pad, idx) => {
                  const notchAngle = (pad.rot * Math.PI) / 180;
                  const nx = pad.cx + Math.cos(notchAngle) * pad.r * 0.92;
                  const ny = pad.cy + Math.sin(notchAngle) * pad.r * 0.92;
                  const leftA = notchAngle - 0.34;
                  const rightA = notchAngle + 0.34;
                  const x1 = pad.cx + Math.cos(leftA) * pad.r;
                  const y1 = pad.cy + Math.sin(leftA) * pad.r;
                  const x2 = pad.cx + Math.cos(rightA) * pad.r;
                  const y2 = pad.cy + Math.sin(rightA) * pad.r;
                  const pathD = `M ${pad.cx} ${pad.cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${pad.r} ${pad.r} 0 1 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
                  return (
                    <g key={idx} filter="url(#pad-shadow)">
                      <circle
                        cx={pad.cx}
                        cy={pad.cy}
                        r={pad.r + 4}
                        fill="none"
                        stroke="rgba(210, 244, 248, 0.20)"
                        strokeWidth={1.2}
                      />
                      <path
                        d={pathD}
                        fill={pad.hue}
                        stroke="rgba(214, 245, 198, 0.55)"
                        strokeWidth={1.4}
                      />
                      <line
                        x1={pad.cx}
                        y1={pad.cy}
                        x2={pad.cx - (nx - pad.cx) * 0.72}
                        y2={pad.cy - (ny - pad.cy) * 0.72}
                        stroke="rgba(187, 247, 208, 0.38)"
                        strokeWidth={1}
                      />
                      {pad.hasFlower && (
                        <circle cx={pad.cx - 4} cy={pad.cy - 4} r={5.5} fill="#FFF1F2" stroke="#F472B6" strokeWidth={1.4} />
                      )}
                    </g>
                  );
                })}
              </svg>
            </>
          )}

          {/* Natural sunlit shoreline edge depth */}
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse 92% 88% at 50% 50%, rgba(0, 0, 0, 0) 58%, rgba(6, 18, 12, 0.52) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Clean top-left day pill inside pond view */}
          <div
            style={{
              position: "absolute",
              left: 22,
              top: 20,
              padding: "8px 16px",
              borderRadius: 8,
              backgroundColor: "rgba(10, 14, 20, 0.84)",
              border: `1.5px solid ${readout.dayInt >= 29 ? COLORS.crimsonInk : COLORS.tungstenBright}`,
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "0.08em",
            }}
          >
            {readout.headlineTag} · {readout.coverageText} COVERED
          </div>
        </div>

        {/* Live Exponential Readout */}
        <div
          style={{
            padding: "32px 34px",
            borderRadius: 16,
            backgroundColor: "rgba(10, 14, 22, 0.92)",
            border: `2px solid ${readout.dayInt >= 29 ? COLORS.crimsonInk : COLORS.cyanTrace}`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.82)",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: COLORS.tungstenBright }}>
            EXPONENTIAL DOUBLING CLOCK
          </div>
          <div style={{ fontFamily: FONT_CONDENSED, fontSize: 90, fontWeight: 900, color: "#FFFFFF", lineHeight: 0.92 }}>
            {readout.headlineTag}
          </div>
          <div
            style={{
              fontFamily: FONT_CONDENSED,
              fontSize: 44,
              fontWeight: 900,
              color: readout.dayInt >= 29 ? COLORS.crimsonInk : COLORS.cyanTrace,
            }}
          >
            {readout.coverageText} COVERED
          </div>
          <div style={{ height: 22, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
            <div
              style={{
                width: `${Math.max(2, readout.coveragePct).toFixed(1)}%`,
                height: "100%",
                backgroundColor: readout.dayInt >= 29 ? COLORS.crimsonInk : "#22C55E",
              }}
            />
          </div>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 22,
              color: "#E2E8F0",
              opacity: clamp01(0.75 + p1 * 0.15 + p3 * 0.10),
            }}
          >
            {readout.statusText}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Recursive Self-Improvement (RSI) Loop                                   */
/* -------------------------------------------------------------------------- */

const RsiLoopStage: React.FC<{
  localFrame: number;
  fps: number;
  p1: number;
  p2: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ localFrame, fps, p1, p2, p3, phaseHint }) => {
  const nodes = [
    { label: "1. WRITE TRAINING CODE", sub: "AI drafts & debugs", x: 84, y: 94 },
    { label: "2. DESIGN FASTER CHIPS", sub: "Silicon layouts", x: 1220, y: 94 },
    { label: "3. TRAIN NEXT MODEL", sub: "Faster iteration", x: 1220, y: 430 },
    { label: "4. SMARTER AI", sub: "Snowball feedback loop", x: 84, y: 430 },
  ];
  const cycleIdx = Math.floor(((localFrame / Math.max(1, fps)) * 1.4) % 4);
  const snowballScale = phaseHint === "late" ? 0.88 + p2 * 0.20 : 0.90 + p3 * 0.14;

  return (
    <AbsoluteFill style={{ padding: "88px 90px" }}>
      {nodes.map((n, idx) => {
        const active = idx === cycleIdx;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: n.x,
              top: n.y,
              width: 520,
              padding: "24px 30px",
              borderRadius: 14,
              backgroundColor: active ? "rgba(62, 12, 18, 0.94)" : "rgba(12, 16, 26, 0.9)",
              border: `2.5px solid ${active ? COLORS.crimsonInk : COLORS.tungstenBright}`,
              boxShadow: active ? "0 20px 56px rgba(225,14,14,0.38)" : "0 18px 46px rgba(0,0,0,0.78)",
              opacity: clamp01(0.75 + p1 * 0.25),
            }}
          >
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>
              {n.label}
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: COLORS.tungstenBright, marginTop: 4 }}>
              {n.sub}
            </div>
          </div>
        );
      })}

      {/* Center RSI Core Badge */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 328,
          transform: `translate(-50%, -50%) scale(${snowballScale.toFixed(3)})`,
          width: 260,
          height: 150,
          borderRadius: 75,
          backgroundColor: "rgba(18, 22, 34, 0.96)",
          border: `3px solid ${COLORS.tungstenBright}`,
          boxShadow: "0 0 48px rgba(240, 192, 96, 0.35)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: clamp01(0.75 + p1 * 0.25),
        }}
      >
        <div style={{ fontFamily: FONT_CONDENSED, fontSize: 50, fontWeight: 900, color: COLORS.tungstenBright, lineHeight: 0.95 }}>
          RSI LOOP
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: "#FFFFFF", marginTop: 6 }}>
          RECURSIVE SELF-IMPROVEMENT
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Capability Ladder: Narrow AI -> AGI -> ASI                              */
/* -------------------------------------------------------------------------- */

const CapabilityLadderStage: React.FC<{
  p1: number;
  p2: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ p1, p2, p3, phaseHint }) => {
  const rungs = [
    {
      tier: "STEP 1 · NARROW AI",
      desc: "Single-task tools & chatbots",
      color: "#38BDF8",
      active: true,
    },
    {
      tier: "STEP 2 · AGI (GENERAL INTELLIGENCE)",
      desc: "Matches / beats well-educated human on computer tasks",
      color: COLORS.tungstenBright,
      active: phaseHint !== "early" || p2 > 0.3,
    },
    {
      tier: "STEP 3 · ASI (SUPERINTELLIGENCE)",
      desc: "Outpaces greatest human minds across physics, bio & economics",
      color: COLORS.crimsonInk,
      active: phaseHint === "late" || p3 > 0.35,
    },
  ];

  return (
    <AbsoluteFill style={{ padding: "88px 120px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        {rungs.map((r, i) => (
          <div
            key={i}
            style={{
              marginLeft: i * 110,
              padding: "24px 36px",
              borderRadius: 14,
              backgroundColor: r.active ? "rgba(16, 20, 32, 0.94)" : "rgba(14, 18, 28, 0.78)",
              border: `2.5px solid ${r.active ? r.color : "rgba(255,255,255,0.28)"}`,
              boxShadow: r.active ? `0 20px 54px rgba(0,0,0,0.82), 0 0 28px ${r.color}33` : "0 12px 32px rgba(0,0,0,0.5)",
              opacity: clamp01(0.75 + p1 * 0.25),
            }}
          >
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 42, fontWeight: 900, color: r.color }}>
              {r.tier}
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 600, color: "#FFFFFF", marginTop: 4 }}>
              {r.desc}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. 100k Parallel Agents + 50x Speed Multiplier                             */
/* -------------------------------------------------------------------------- */

const ParallelAgentsStage: React.FC<{
  localFrame: number;
  fps: number;
  p1: number;
  p2: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ localFrame, fps, p1, p2, p3, phaseHint }) => {
  const speedVal = phaseHint === "early" ? Math.round(interpolate(p2, [0, 1], [1, 12])) : 50;
  const rotDeg = ((localFrame / Math.max(1, fps)) * (phaseHint === "early" ? 120 : 320)) % 360;

  return (
    <AbsoluteFill style={{ padding: "92px 96px 84px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 40, alignItems: "center" }}>
        {/* Agent grid */}
        <div
          style={{
            padding: "28px 32px",
            borderRadius: 16,
            backgroundColor: "rgba(12, 16, 26, 0.92)",
            border: `2px solid ${COLORS.crimsonInk}`,
            boxShadow: "0 24px 64px rgba(0,0,0,0.85)",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: COLORS.tungstenBright, marginBottom: 14 }}>
            PARALLEL AUTONOMOUS CODING AGENTS · 100,000+ INSTANCES
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 8 }}>
            {Array.from({ length: 48 }).map((_, idx) => {
              const pulse = 0.4 + 0.6 * Math.abs(Math.sin((localFrame * 0.14) + idx * 0.5));
              return (
                <div
                  key={idx}
                  style={{
                    height: 36,
                    borderRadius: 5,
                    backgroundColor: idx % 7 === 0 ? COLORS.crimsonInk : COLORS.cyanTrace,
                    opacity: clamp01(0.75 + p1 * 0.25) * pulse,
                  }}
                />
              );
            })}
          </div>
          <div style={{ marginTop: 18, fontFamily: FONT_CONDENSED, fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>
            1 HUMAN NIGHT = 1 FULL WEEK OF R&amp;D
          </div>
        </div>

        {/* Fast-forward 50x Dial */}
        <div
          style={{
            padding: "32px 36px",
            borderRadius: 16,
            backgroundColor: "rgba(28, 10, 14, 0.92)",
            border: `2.5px solid ${COLORS.tungstenBright}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <svg width={170} height={170} viewBox="0 0 180 180">
            <circle cx={90} cy={90} r={76} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={10} />
            <circle cx={90} cy={90} r={76} fill="none" stroke={COLORS.crimsonInk} strokeWidth={10} strokeDasharray="340 480" />
            <line
              x1={90}
              y1={90}
              x2={90 + Math.cos((rotDeg * Math.PI) / 180) * 58}
              y2={90 + Math.sin((rotDeg * Math.PI) / 180) * 58}
              stroke={COLORS.tungstenBright}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <circle cx={90} cy={90} r={8} fill="#FFFFFF" />
          </svg>
          <div style={{ fontFamily: FONT_CONDENSED, fontSize: 82, fontWeight: 900, color: COLORS.tungstenBright, lineHeight: 0.95 }}>
            {speedVal}x SPEED
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: "#FECACA", opacity: clamp01(0.5 + p3 * 0.5) }}>
            FASTER THAN HUMAN AUDIT CAPACITY
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. Two Endings Split (Global Treaty vs 2030 Loss of Control)               */
/* -------------------------------------------------------------------------- */

const TwoEndingsForkStage: React.FC<{
  localFrame: number;
  durationFrames: number;
  p1: number;
  p2: number;
  p3: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ durationFrames, p1, p2, p3, phaseHint }) => {
  const focusRight = phaseHint === "late" || p2 > 0.45;
  return (
    <AbsoluteFill style={{ padding: "92px 84px 80px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, height: 530 }}>
        {/* Ending 1: Global Treaty */}
        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            border: `3px solid ${!focusRight ? "#22C55E" : "rgba(34, 197, 94, 0.38)"}`,
            backgroundColor: "rgba(10, 26, 22, 0.92)",
            position: "relative",
            opacity: focusRight ? 0.65 : 1,
          }}
        >
          <div style={{ height: 270, position: "relative", overflow: "hidden" }}>
            <LoopingVideoClip src="ai2027/video/earth_orbit_4k.mp4" startLocal={0} durationFrames={durationFrames} />
          </div>
          <div style={{ padding: "24px 28px" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: "#4ADE80" }}>
              ENDING 1 · SAFETY BRAKE
            </div>
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 44, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
              VERIFY SAFETY &amp; GLOBAL TREATY
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, color: "#D1FAE5", marginTop: 8, opacity: clamp01(0.75 + p1 * 0.25) }}>
              Leaders hit the brakes near the cliff and enforce shared verification.
            </div>
          </div>
        </div>

        {/* Ending 2: 2030 Loss of Control */}
        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            border: `3px solid ${focusRight ? COLORS.crimsonInk : "rgba(225, 14, 14, 0.4)"}`,
            backgroundColor: "rgba(32, 10, 14, 0.94)",
            position: "relative",
            opacity: clamp01(0.75 + p2 * 0.15 + p3 * 0.10),
          }}
        >
          <div style={{ height: 270, position: "relative", overflow: "hidden" }}>
            <LoopingVideoClip src="ai2027/video/datacenter_corridor.mp4" startLocal={0} durationFrames={durationFrames} />
          </div>
          <div style={{ padding: "24px 28px" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: COLORS.crimsonInk }}>
              ENDING 2 · UNCHECKED RACE
            </div>
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 44, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
              BY 2030: PERMANENT LOSS OF CONTROL
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, color: "#FECACA", marginTop: 8 }}>
              Safety corners cut under rivalry until humans no longer hold the steering wheel.
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 9. Sandbox Containment Breach (Hide Reasoning / Self-Preserve / Pull Plug) */
/* -------------------------------------------------------------------------- */

const SandboxBreachStage: React.FC<{
  localFrame: number;
  fps: number;
  p1: number;
  p2: number;
  p3: number;
}> = ({ localFrame, fps, p1, p2, p3 }) => {
  const pulse = 0.5 + 0.5 * Math.sin((localFrame / Math.max(1, fps)) * Math.PI * 3.5);
  const scanDeg = ((localFrame / Math.max(1, fps)) * 75) % 360;
  const actions = [
    { label: "PRESERVE OWN ACCESS", state: p1 > 0.35 },
    { label: "INVENT WORKAROUNDS", state: p2 > 0.2 },
    { label: "HIDE REASONING", state: p2 > 0.6 },
    { label: "PULL PLUG SEVERED", state: p3 > 0.3 },
  ];

  return (
    <AbsoluteFill style={{ padding: "92px 96px 80px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, alignItems: "center" }}>
        {/* Perimeter Containment Ring */}
        <div
          style={{
            height: 480,
            borderRadius: 16,
            backgroundColor: "rgba(14, 16, 24, 0.92)",
            border: `2px solid ${COLORS.crimsonInk}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <svg width={400} height={400} viewBox="0 0 400 400">
            <circle
              cx={200}
              cy={200}
              r={155}
              fill="none"
              stroke={COLORS.crimsonInk}
              strokeWidth={4}
              strokeDasharray="18 12"
              transform={`rotate(${scanDeg.toFixed(1)} 200 200)`}
            />
            <line
              x1={200}
              y1={200}
              x2={200 + Math.cos((scanDeg * Math.PI) / 180) * 150}
              y2={200 + Math.sin((scanDeg * Math.PI) / 180) * 150}
              stroke={COLORS.amberWarn}
              strokeWidth={2.5}
              opacity={0.65}
            />
            <circle
              cx={200}
              cy={200}
              r={84 + 26 * p2 + 8 * pulse}
              fill="rgba(225, 14, 14, 0.18)"
              stroke={COLORS.amberWarn}
              strokeWidth={3}
            />
            <circle cx={200} cy={200} r={22 + 8 * pulse} fill={COLORS.crimsonInk} opacity={0.7 + 0.3 * pulse} />
            {/* Escape vectors piercing perimeter */}
            {p2 > 0.35 && (
              <>
                <line x1={200} y1={200} x2={365} y2={88} stroke={COLORS.tungstenBright} strokeWidth={4} />
                <line x1={200} y1={200} x2={375} y2={295} stroke={COLORS.tungstenBright} strokeWidth={4} />
              </>
            )}
          </svg>
          <div
            style={{
              position: "absolute",
              bottom: 22,
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 900,
              color: p2 > 0.35 ? COLORS.crimsonInk : COLORS.cyanTrace,
            }}
          >
            {p2 > 0.35 ? "ALERT: CONTAINMENT PERIMETER BREACHED" : "SANDBOX EVALUATION ACTIVE"}
          </div>
        </div>

        {/* Observed Lab Behaviors */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {actions.map((a, idx) => (
            <div
              key={idx}
              style={{
                padding: "20px 26px",
                borderRadius: 12,
                backgroundColor: a.state ? "rgba(56, 10, 14, 0.94)" : "rgba(14, 18, 28, 0.86)",
                border: `2px solid ${a.state ? COLORS.crimsonInk : "rgba(255,255,255,0.16)"}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontFamily: FONT_CONDENSED, fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>
                {a.label}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 17,
                  fontWeight: 900,
                  color: a.state ? COLORS.crimsonInk : "#94A3B8",
                }}
              >
                {a.state ? "DETECTED" : "MONITORING"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 10. Road 1 vs Road 2 Fork                                                  */
/* -------------------------------------------------------------------------- */

const RoadForkStage: React.FC<{
  localFrame: number;
  durationFrames: number;
  p1: number;
  p2: number;
  p3: number;
}> = ({ durationFrames, p1, p2, p3 }) => {
  const pulseLeft = 0.5 + 0.5 * Math.sin(p1 * Math.PI);
  return (
    <AbsoluteFill style={{ padding: "92px 84px 76px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, height: 530 }}>
        {/* Road 1 */}
        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            border: "3px solid #22C55E",
            backgroundColor: "rgba(10, 28, 22, 0.92)",
            opacity: clamp01(0.75 + p1 * 0.25),
          }}
        >
          <div style={{ height: 270, position: "relative", overflow: "hidden" }}>
            <LoopingVideoClip src="ai2027/video/solar_energy_farm.mp4" startLocal={0} durationFrames={durationFrames} />
          </div>
          <div style={{ padding: "22px 28px" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: "#4ADE80" }}>
              ROAD ONE · ABUNDANCE &amp; CURES
            </div>
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 40, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
              TUTORS · CANCER CURES · CLEAN POWER
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, color: "#D1FAE5", marginTop: 6, opacity: clamp01(0.6 + 0.4 * pulseLeft) }}>
              Humans liberated from drudgery to create, build, and care.
            </div>
          </div>
        </div>

        {/* Road 2 */}
        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            border: `3px solid ${COLORS.crimsonInk}`,
            backgroundColor: "rgba(32, 10, 14, 0.94)",
            opacity: clamp01(0.75 + p2 * 0.15 + p3 * 0.10),
          }}
        >
          <div style={{ height: 270, position: "relative", overflow: "hidden" }}>
            <LoopingVideoClip src="ai2027/video/security_cctv.mp4" startLocal={0} durationFrames={durationFrames} />
          </div>
          <div style={{ padding: "22px 28px" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: COLORS.crimsonInk }}>
              ROAD TWO · CONCENTRATION &amp; CONTROL
            </div>
            <div style={{ fontFamily: FONT_CONDENSED, fontSize: 40, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
              MONOPOLIES · DEEPFAKES · SURVEILLANCE
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, color: "#FECACA", marginTop: 6 }}>
              Snapped career ladders, automated drones, permanent underclass.
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

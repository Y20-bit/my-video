import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  EXPO_OUT_SETTLE,
  HEAVY_CINEMA_DRIFT,
  SNAP_OVERSHOOT,
} from "../fern_pilot_v2/motionCurves";
import {
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  clamp01,
  lerp,
  mulberry32,
  seg,
} from "../fern_pilot_v2/worldBible";
import { EDITORIAL, FERN_FULL_FPS, type InternalStateShift } from "./fullBeats";

const PaperShell: React.FC<{
  dark?: boolean;
  eyebrow: string;
  headline: string;
  source?: string;
  accent?: string;
  localFrame: number;
  durationFrames: number;
  shiftZoom?: number;
  children: React.ReactNode;
}> = ({
  dark = false,
  eyebrow,
  headline,
  source,
  accent = EDITORIAL.crimson,
  localFrame,
  durationFrames,
  shiftZoom = 0,
  children,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const headOp = EXPO_OUT_SETTLE(seg(localFrame, 0, 14));
  const bg = dark ? EDITORIAL.charcoalBg : EDITORIAL.paperBg;
  const ink = dark ? EDITORIAL.charcoalInk : EDITORIAL.paperInk;
  const muted = dark ? EDITORIAL.charcoalMuted : EDITORIAL.paperMuted;
  const rule = dark ? EDITORIAL.charcoalRule : EDITORIAL.paperRule;

  // Continuous gentle editorial drift on INNER plot only so header/footer never clip!
  const driftScale = lerp(1.0, 1.024, HEAVY_CINEMA_DRIFT(t)) + Math.min(0.032, shiftZoom);
  const driftX = lerp(-4, 4, t);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        color: ink,
        overflow: "hidden",
      }}
    >
      {!dark && (
        <Img
          src={staticFile("ai2027/img/paper_tex.jpg")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.14,
            mixBlendMode: "multiply",
            pointerEvents: "none",
          }}
        />
      )}
      {dark && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 84% 72% at 50% 42%, rgba(217,138,30,0.06) 0%, rgba(11,15,23,0.45) 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "76px 102px 58px 102px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Header (rock-steady, generous 76px top breathing room) */}
        <div
          style={{
            opacity: headOp,
            transform: `translateY(${((1 - headOp) * 12).toFixed(1)}px)`,
            position: "relative",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
            <div style={{ width: 28, height: 3.5, backgroundColor: accent }} />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.16em",
                color: accent,
                textTransform: "uppercase",
              }}
            >
              {eyebrow}
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 50,
              fontWeight: 700,
              lineHeight: 1.07,
              letterSpacing: "-0.015em",
              color: ink,
              maxWidth: 1620,
            }}
          >
            {headline}
          </div>
        </div>

        {/* Chart body (subtle continuous zoom/drift keeps data alive without clipping headline!) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 18,
            marginBottom: 14,
            transform: `translate3d(${driftX.toFixed(1)}px, 0, 0) scale(${driftScale.toFixed(4)})`,
            transformOrigin: "50% 54%",
          }}
        >
          {children}
        </div>

        {/* Source footer */}
        <div
          style={{
            borderTop: `1px solid ${rule}`,
            paddingTop: 11,
            fontFamily: FONT_MONO,
            fontSize: 16,
            letterSpacing: "0.05em",
            color: muted,
          }}
        >
          {source ?? ""}
        </div>
      </div>
    </AbsoluteFill>
  );
};

function calcShiftZoom(
  localFrame: number,
  beatStartSec: number,
  shifts?: InternalStateShift[],
): number {
  if (!shifts || shifts.length === 0) return 0;
  let z = 0;
  for (const s of shifts) {
    const sf = (s.atSec - beatStartSec) * FERN_FULL_FPS;
    if (localFrame >= sf) {
      z += EXPO_OUT_SETTLE(clamp01((localFrame - sf) / 22)) * 0.032;
    }
  }
  return z;
}

/* -------------------------------------------------------------------------- */
/* 1. Honest Zero-Baseline 30 MIN -> 2 MIN Turnaround Bar (`b033`)            */
/* -------------------------------------------------------------------------- */
export const TimeBar30v2: React.FC<{
  humanMinutes: number;
  agentMinutes: number;
  headline: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}> = ({
  humanMinutes,
  agentMinutes,
  headline,
  source,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const pHuman = EXPO_OUT_SETTLE(seg(localFrame, 6, 48));
  const pAgent = EXPO_OUT_SETTLE(seg(localFrame, Math.round(safeDur * 0.34), Math.round(safeDur * 0.56)));
  const ratio = Math.round(humanMinutes / Math.max(1, agentMinutes));
  const stampPop = SNAP_OVERSHOOT(seg(localFrame, Math.round(safeDur * 0.68), Math.round(safeDur * 0.78)));
  const maxWidthPct = 100;
  const agentPct = (agentMinutes / Math.max(1, humanMinutes)) * maxWidthPct;

  return (
    <PaperShell
      eyebrow="ROUTINE WORKFLOW TURNAROUND"
      headline={headline}
      source={source}
      accent={EDITORIAL.amber}
      localFrame={localFrame}
      durationFrames={safeDur}
      shiftZoom={calcShiftZoom(localFrame, beatStartSec, internalStateShifts)}
    >
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 58, maxWidth: 1640 }}>
        {/* Human baseline */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: EDITORIAL.paperInk }}>
              Human Junior Analyst (Manual)
            </span>
            <span style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: EDITORIAL.slate }}>
              {Math.round(humanMinutes * pHuman)} min
            </span>
          </div>
          <div style={{ width: "100%", height: 56, backgroundColor: "rgba(20,22,26,0.08)", position: "relative" }}>
            <div style={{ width: `${(maxWidthPct * pHuman).toFixed(2)}%`, height: "100%", backgroundColor: EDITORIAL.slate }} />
          </div>
        </div>

        {/* AI Agent bar */}
        <div style={{ opacity: clamp01(pAgent * 2 + 0.15) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: EDITORIAL.paperInk }}>
              Autonomous Agent (2026)
            </span>
            <span style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: EDITORIAL.amber }}>
              {Math.max(1, Math.round(agentMinutes * Math.max(0.5, pAgent)))} min
            </span>
          </div>
          <div style={{ width: "100%", height: 56, backgroundColor: "rgba(20,22,26,0.08)", position: "relative" }}>
            <div style={{ width: `${(agentPct * pAgent).toFixed(2)}%`, height: "100%", backgroundColor: EDITORIAL.amber }} />
          </div>
        </div>

        {/* Honest 15x callout stamp + ticks */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${EDITORIAL.paperRule}`, paddingTop: 18 }}>
          <div style={{ display: "flex", gap: 60, fontFamily: FONT_MONO, fontSize: 18, color: EDITORIAL.paperMuted }}>
            <span>0 min</span>
            <span>10 min</span>
            <span>20 min</span>
            <span>30 min</span>
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: EDITORIAL.crimson,
              opacity: clamp01(stampPop * 1.4),
              transform: `scale(${(0.9 + 0.1 * Math.min(1.06, stampPop)).toFixed(3)})`,
            }}
          >
            {ratio}× FASTER
          </div>
        </div>
      </div>
    </PaperShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. 59-Note Editorial Piano Score Grid (`b036`, `b037`, `b038`)             */
/* -------------------------------------------------------------------------- */
export const PianoRoll59: React.FC<{
  stage: "miss_12" | "practice" | "clean_59";
  totalNotes: number;
  missedNotes: number;
  attemptLabel: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}> = ({
  stage,
  totalNotes,
  missedNotes,
  attemptLabel,
  source,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const sweep = EXPO_OUT_SETTLE(clamp01(localFrame / Math.max(24, safeDur * 0.72)));
  const count = Math.max(1, totalNotes);

  // Deterministic musical positions matching the 12-note miss set (shrinking cleanly to 4 -> 0!)
  const missSet = new Set(
    stage === "miss_12"
      ? [4, 9, 14, 18, 23, 27, 31, 36, 40, 46, 51, 55]
      : stage === "practice"
        ? [14, 27, 40, 51]
        : [],
  );

  const headline =
    stage === "miss_12"
      ? "Run 1: Mechanical hand missed 12 of 59 notes"
      : stage === "practice"
        ? "After 20 minutes of self-practice — zero code changes"
        : "Run 2: 59 of 59 notes struck cleanly";

  const accent =
    stage === "clean_59"
      ? EDITORIAL.green
      : stage === "practice"
        ? EDITORIAL.amber
        : EDITORIAL.crimson;

  return (
    <PaperShell
      eyebrow={attemptLabel}
      headline={headline}
      source={source}
      accent={accent}
      localFrame={localFrame}
      durationFrames={safeDur}
      shiftZoom={calcShiftZoom(localFrame, beatStartSec, internalStateShifts)}
    >
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 38 }}>
        <svg width="100%" height={400} viewBox="0 0 1640 400" style={{ overflow: "visible" }}>
          {/* Staff lines */}
          {[70, 130, 190, 250, 310].map((y) => (
            <line key={y} x1={20} y1={y} x2={1620} y2={y} stroke={EDITORIAL.paperRule} strokeWidth={1.5} />
          ))}

          {/* Playhead cursor */}
          <line
            x1={20 + sweep * 1580}
            y1={36}
            x2={20 + sweep * 1580}
            y2={350}
            stroke={accent}
            strokeWidth={3}
            opacity={0.75}
          />

          {/* Exact 59 notes */}
          {Array.from({ length: count }).map((_, i) => {
            const x = 32 + (i / (count - 1)) * 1556;
            const pitch = 78 + ((Math.sin(i * 0.62) * 0.5 + 0.5) * 208);
            const active = i / count <= sweep;
            const isMiss = missSet.has(i);
            const fill = !active
              ? "rgba(20,22,26,0.14)"
              : isMiss
                ? EDITORIAL.crimson
                : stage === "clean_59"
                  ? EDITORIAL.green
                  : EDITORIAL.paperInk;
            return (
              <g key={i}>
                <rect
                  x={x - 9}
                  y={pitch - 11}
                  width={18}
                  height={22}
                  rx={3}
                  fill={fill}
                  opacity={active ? 1 : 0.45}
                />
                {active && isMiss && (
                  <g stroke={EDITORIAL.crimson} strokeWidth={2.5}>
                    <line x1={x - 7} y1={356} x2={x + 7} y2={370} />
                    <line x1={x + 7} y1={356} x2={x - 7} y2={370} />
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Honest Summary Strip */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "0 20px" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: EDITORIAL.paperMuted }}>
            SCORE: <strong style={{ color: EDITORIAL.paperInk }}>{count - missedNotes} / {count}</strong> NOTES CLEAN
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: accent }}>
            {missedNotes === 0 ? "0 MISTAKES" : `${missedNotes} MISSED`}
          </div>
        </div>
      </div>
    </PaperShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. ADP Payroll Divergence Chart (`b046`, `b048`, `b052`)                   */
/* -------------------------------------------------------------------------- */
export const AdpChart: React.FC<{
  stage: "steady_30s40s" | "drop_19pct" | "yale_controls_hold";
  headline: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ stage, headline, source, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const drawSteady = stage === "steady_30s40s" ? EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.72))) : 1;
  const drawDrop =
    stage === "steady_30s40s"
      ? 0
      : stage === "drop_19pct"
        ? EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.72)))
        : 1;
  const yaleBadge = stage === "yale_controls_hold" ? SNAP_OVERSHOOT(seg(localFrame, 8, 24)) : 0;

  return (
    <PaperShell
      eyebrow={
        stage === "yale_controls_hold"
          ? "STANFORD × ADP · YALE REMOTE-WORK CONTROL"
          : "STANFORD × ADP PAYROLL DATA · AUG 2026"
      }
      headline={headline}
      source={source}
      accent={stage === "steady_30s40s" ? EDITORIAL.slate : EDITORIAL.crimson}
      localFrame={localFrame}
      durationFrames={safeDur}
    >
      <div style={{ position: "relative", width: "100%" }}>
        <svg width="100%" height={540} viewBox="0 0 1640 540" style={{ overflow: "visible" }}>
          {[10, 0, -10, -20].map((v, i) => {
            const y = 76 + i * 124;
            return (
              <g key={v}>
                <line
                  x1={108}
                  y1={y}
                  x2={1560}
                  y2={y}
                  stroke={v === 0 ? "rgba(20,22,26,0.52)" : EDITORIAL.paperGrid}
                  strokeWidth={v === 0 ? 2.2 : 1}
                />
                <text
                  x={92}
                  y={y + 7}
                  textAnchor="end"
                  fontFamily={FONT_MONO}
                  fontSize={20}
                  fill={EDITORIAL.paperMuted}
                >
                  {v > 0 ? `+${v}%` : `${v}%`}
                </text>
              </g>
            );
          })}

          {/* Shaded gap band on Yale control stage */}
          {stage === "yale_controls_hold" && (
            <path
              d="M 120 200 C 420 190, 740 180, 1080 172 S 1400 164, 1540 160 L 1540 436 C 1280 400, 940 318, 660 256 S 380 212, 120 200 Z"
              fill={EDITORIAL.crimson}
              opacity={0.12 * clamp01(yaleBadge)}
            />
          )}

          {/* Ages 30–49 steady curve */}
          <path
            d="M 120 200 C 420 190, 740 180, 1080 172 S 1400 164, 1540 160"
            fill="none"
            stroke={EDITORIAL.slate}
            strokeWidth={5.5}
            strokeDasharray={1560}
            strokeDashoffset={1560 * (1 - drawSteady)}
          />
          <text
            x={1540}
            y={134}
            textAnchor="end"
            fontFamily={FONT_SANS}
            fontSize={26}
            fontWeight={700}
            fill={EDITORIAL.slate}
            opacity={clamp01((drawSteady - 0.35) * 2)}
          >
            Ages 30–49 · Steady (+3%)
          </text>

          {/* Ages 22–25 AI-exposed -19% drop */}
          {drawDrop > 0.01 && (
            <>
              <path
                d="M 120 200 C 380 212, 660 256, 940 318 S 1280 400, 1540 436"
                fill="none"
                stroke={EDITORIAL.crimson}
                strokeWidth={7.5}
                strokeDasharray={1620}
                strokeDashoffset={1620 * (1 - drawDrop)}
              />
              <circle cx={1540} cy={436} r={11} fill={EDITORIAL.crimson} opacity={clamp01((drawDrop - 0.72) * 4)} />
              <text
                x={1540}
                y={490}
                textAnchor="end"
                fontFamily={FONT_MONO}
                fontSize={36}
                fontWeight={700}
                fill={EDITORIAL.crimson}
                opacity={clamp01((drawDrop - 0.55) * 2.5)}
              >
                -19%  ·  Ages 22–25 (AI-Exposed)
              </text>
            </>
          )}
        </svg>

        {stage === "yale_controls_hold" && (
          <div
            style={{
              position: "absolute",
              right: 78,
              top: 196,
              padding: "16px 26px",
              backgroundColor: EDITORIAL.paperBgLift,
              borderLeft: `5px solid ${EDITORIAL.crimson}`,
              borderTop: `1px solid ${EDITORIAL.paperRule}`,
              borderRight: `1px solid ${EDITORIAL.paperRule}`,
              borderBottom: `1px solid ${EDITORIAL.paperRule}`,
              opacity: clamp01(yaleBadge * 1.3),
              transform: `scale(${(0.92 + 0.08 * Math.min(1.04, yaleBadge)).toFixed(3)})`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, letterSpacing: "0.14em", color: EDITORIAL.crimson }}>
              ✓ REMOTE-WORK CONTROLLED
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: EDITORIAL.paperInk, marginTop: 4 }}>
              19% gap stayed intact
            </div>
          </div>
        )}
      </div>
    </PaperShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. IMF Zero-Baseline Horizontal Exposure Bars (`b054`, `b055`)             */
/* -------------------------------------------------------------------------- */
export const ImfChart: React.FC<{
  stage: "global_40" | "advanced_60";
  globalPct: number;
  advancedPct: number;
  headline: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ stage, globalPct, advancedPct, headline, source, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const pG = stage === "global_40" ? EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.68))) : 1;
  const pA = stage === "advanced_60" ? EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.62))) : 0;

  return (
    <PaperShell
      eyebrow="IMF STAFF DISCUSSION NOTE · GEN-AI & WORK"
      headline={headline}
      source={source}
      accent={EDITORIAL.crimson}
      localFrame={localFrame}
      durationFrames={safeDur}
    >
      <div style={{ width: "100%", maxWidth: 1620, display: "flex", flexDirection: "column", gap: 60 }}>
        {/* Global 40% */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 700 }}>Global Workforce Exposure</span>
            <span style={{ fontFamily: FONT_SERIF, fontSize: 74, fontWeight: 700, color: EDITORIAL.slate }}>
              {Math.round(globalPct * pG)}%
            </span>
          </div>
          <div style={{ width: "100%", height: 58, backgroundColor: "rgba(20,22,26,0.08)", borderLeft: `2px solid ${EDITORIAL.paperInk}` }}>
            <div style={{ width: `${(globalPct * pG).toFixed(2)}%`, height: "100%", backgroundColor: EDITORIAL.slate }} />
          </div>
        </div>

        {/* Advanced Economies 60% */}
        <div style={{ opacity: stage === "advanced_60" ? 1 : 0.25 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 700 }}>Advanced Economies</span>
            <span style={{ fontFamily: FONT_SERIF, fontSize: 74, fontWeight: 700, color: EDITORIAL.crimson }}>
              {Math.round(advancedPct * pA)}%
            </span>
          </div>
          <div style={{ width: "100%", height: 58, backgroundColor: "rgba(20,22,26,0.08)", borderLeft: `2px solid ${EDITORIAL.paperInk}` }}>
            <div style={{ width: `${(advancedPct * pA).toFixed(2)}%`, height: "100%", backgroundColor: EDITORIAL.crimson }} />
          </div>
        </div>

        {/* Zero-baseline scale ticks (nudged neatly right of baseline rule) */}
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontSize: 18, color: EDITORIAL.paperMuted, borderTop: `1px solid ${EDITORIAL.paperRule}`, paddingTop: 12 }}>
          <span style={{ paddingLeft: 6 }}>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      </div>
    </PaperShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Lily Pond Doubling Diagram (`b061`..`b065`)                             */
/* -------------------------------------------------------------------------- */
export const LilyDoublingDiagram: React.FC<{
  stage: "question_half" | "guess_day15" | "reveal_day29" | "day28_48h" | "day28_75pct_open";
  day: number;
  pctFilled: number;
  label: string;
  sub: string;
  localFrame: number;
  durationFrames: number;
}> = ({ stage, day, pctFilled, label, sub, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const enter = EXPO_OUT_SETTLE(clamp01(localFrame / 18));
  const r = 290;
  const cx = 360;
  const cy = 360;

  // Determine exact visual sweep angle for covered sector
  const displayFrac =
    stage === "question_half"
      ? lerp(0.08, 0.5, 0.5 + 0.5 * Math.sin(localFrame * 0.08))
      : stage === "guess_day15"
        ? 0.008 // visible speck representing 0.003%!
        : stage === "reveal_day29"
          ? 0.5 * enter
          : 0.25; // Day 28 exact quarter

  const angleRad = displayFrac * Math.PI * 2;
  const endX = cx + Math.cos(angleRad - Math.PI / 2) * r;
  const endY = cy + Math.sin(angleRad - Math.PI / 2) * r;
  const largeArc = displayFrac > 0.5 ? 1 : 0;
  const wedgePath =
    displayFrac >= 0.999
      ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r} Z`
      : `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${endX.toFixed(1)} ${endY.toFixed(1)} Z`;

  // Deterministic scattered lily pad texture dots inside covered sector
  const rng = mulberry32(28029);
  const pads = Array.from({ length: 42 }).map((_, i) => {
    const a = rng() * angleRad - Math.PI / 2;
    const d = Math.sqrt(rng()) * (r - 22);
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, s: 10 + (i % 5) * 4.5 };
  });

  const isWarn = stage === "reveal_day29" || stage === "day28_75pct_open";
  const accent = isWarn ? EDITORIAL.crimsonBright : stage === "day28_48h" ? EDITORIAL.amber : "#3BA56A";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B1418",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 32% 52%, rgba(30,90,74,0.22) 0%, rgba(11,20,24,0) 70%), radial-gradient(ellipse 64% 60% at 80% 35%, rgba(217,138,30,0.08) 0%, rgba(11,20,24,0) 68%)",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          padding: "70px 104px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 72,
          transform: `scale(${lerp(1.0, 1.032, HEAVY_CINEMA_DRIFT(t)).toFixed(4)})`,
        }}
      >
        {/* Blueprint Pond Disk */}
        <svg width={720} height={720} viewBox="0 0 720 720">
          {/* Outer subtle ripples */}
          <circle cx={cx} cy={cy} r={r + 28 + Math.sin(localFrame * 0.08) * 6} fill="none" stroke="rgba(137,182,203,0.16)" strokeWidth={1.5} />
          <circle cx={cx} cy={cy} r={r} fill="#0F2026" stroke="rgba(234,229,220,0.34)" strokeWidth={2.5} />

          {/* Crosshair quadrant rules */}
          <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="rgba(234,229,220,0.14)" strokeWidth={1.5} strokeDasharray="8 8" />
          <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="rgba(234,229,220,0.14)" strokeWidth={1.5} strokeDasharray="8 8" />

          {/* Open 75% warning highlight ring on b065 */}
          {stage === "day28_75pct_open" && (
            <path
              d={`M ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`}
              fill="none"
              stroke={EDITORIAL.amber}
              strokeWidth={10}
              opacity={0.7 + 0.3 * Math.sin(localFrame * 0.18)}
            />
          )}

          {/* Covered wedge */}
          <path d={wedgePath} fill={stage === "guess_day15" ? "#3BA56A" : "#1F6F46"} opacity={stage === "question_half" ? 0.55 : 0.88} />
          {stage !== "guess_day15" &&
            pads.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.s} fill="#2C915B" opacity={0.42} />
            ))}
          {stage === "guess_day15" && (
            <>
              <circle cx={cx} cy={cy - r + 14} r={7} fill="#50C882" />
              <circle cx={cx} cy={cy - r + 14} r={24 + Math.sin(localFrame * 0.2) * 8} fill="none" stroke="#50C882" strokeWidth={2} opacity={0.65} />
            </>
          )}

          {/* Center percentage readout inside pond */}
          <text
            x={cx}
            y={cy + 14}
            textAnchor="middle"
            fontFamily={FONT_SERIF}
            fontSize={72}
            fontWeight={700}
            fill={EDITORIAL.charcoalInk}
            style={{ textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}
          >
            {stage === "question_half" ? "?" : stage === "guess_day15" ? "0.003%" : stage === "day28_75pct_open" ? "75% OPEN" : `${pctFilled}%`}
          </text>
          <text
            x={cx}
            y={cy + 54}
            textAnchor="middle"
            fontFamily={FONT_MONO}
            fontSize={18}
            letterSpacing="0.16em"
            fill={EDITORIAL.amberSoft}
          >
            {day === 0 ? "EXPONENTIAL DOUBLING" : `DAY ${day} OF 30`}
          </text>
        </svg>

        {/* Right side typography */}
        <div style={{ flex: 1, opacity: enter }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: "0.2em", color: accent, marginBottom: 18 }}>
            THE LILY POND PARADOX · ×2 / DAY
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 96,
              fontWeight: 700,
              color: EDITORIAL.charcoalInk,
              lineHeight: 0.98,
              letterSpacing: "-0.02em",
            }}
          >
            {label}
          </div>
          <div style={{ width: 160, height: 4, backgroundColor: accent, margin: "28px 0" }} />
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              letterSpacing: "0.1em",
              color: EDITORIAL.charcoalMuted,
              lineHeight: 1.45,
            }}
          >
            {sub}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. METR Autonomous Horizon & Doubling Time (`b068`, `b070..b074`)          */
/* -------------------------------------------------------------------------- */
export const MetrChart: React.FC<{
  stage: "intro_metric" | "gpt4_5min" | "2026_5hrs" | "doubling_7mo" | "doubling_89d" | "every_3mo";
  headline: string;
  highlightLabel?: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}> = ({
  stage,
  headline,
  highlightLabel,
  source,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const isDoubling = stage === "doubling_7mo" || stage === "doubling_89d" || stage === "every_3mo";
  const pCurve =
    stage === "intro_metric"
      ? 0.08 * EXPO_OUT_SETTLE(clamp01(localFrame / 30))
      : stage === "gpt4_5min"
        ? lerp(0.08, 0.34, EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.6))))
        : EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.72)));

  const accent = isDoubling && stage !== "doubling_7mo" ? EDITORIAL.crimson : EDITORIAL.amber;

  return (
    <PaperShell
      eyebrow="METR AUTONOMOUS TASK HORIZON · 50% RELIABILITY"
      headline={headline}
      source={source}
      accent={accent}
      localFrame={localFrame}
      durationFrames={safeDur}
      shiftZoom={calcShiftZoom(localFrame, beatStartSec, internalStateShifts)}
    >
      {!isDoubling ? (
        <svg width="100%" height={520} viewBox="0 0 1620 520" style={{ overflow: "visible" }}>
          {[0, 1, 2, 3, 4, 5, 6].map((hr) => {
            const y = 448 - hr * 64;
            return (
              <g key={hr}>
                <line x1={110} y1={y} x2={1540} y2={y} stroke={hr === 0 ? "rgba(20,22,26,0.5)" : EDITORIAL.paperGrid} strokeWidth={hr === 0 ? 2 : 1} />
                <text x={92} y={y + 6} textAnchor="end" fontFamily={FONT_MONO} fontSize={19} fill={EDITORIAL.paperMuted}>
                  {hr} hr
                </text>
              </g>
            );
          })}
          {/* Year ticks */}
          {[
            { x: 180, y: "2019" },
            { x: 520, y: "2022" },
            { x: 740, y: "2023" },
            { x: 1120, y: "2025" },
            { x: 1460, y: "2026" },
          ].map((yr) => (
            <text key={yr.y} x={yr.x} y={488} textAnchor="middle" fontFamily={FONT_MONO} fontSize={19} fill={EDITORIAL.paperMuted}>
              {yr.y}
            </text>
          ))}
          {/* Exponential curve */}
          <path
            d="M 180 446 C 520 444, 760 440, 1020 398 C 1220 356, 1360 240, 1460 112"
            fill="none"
            stroke={accent}
            strokeWidth={7.5}
            strokeDasharray={1680}
            strokeDashoffset={1680 * (1 - pCurve)}
            strokeLinecap="round"
          />
          {/* GPT-4 marker */}
          {stage !== "intro_metric" && (
            <g opacity={EXPO_OUT_SETTLE(seg(localFrame, 6, 22))}>
              <circle cx={740} cy={442} r={10} fill={EDITORIAL.paperInk} />
              <line x1={740} y1={442} x2={740} y2={384} stroke={EDITORIAL.paperInk} strokeWidth={1.5} strokeDasharray="4 4" />
              <text x={740} y={370} textAnchor="middle" fontFamily={FONT_MONO} fontSize={22} fontWeight={700} fill={EDITORIAL.paperInk}>
                {stage === "gpt4_5min" && highlightLabel ? highlightLabel : "GPT-4 · 4–5 min"}
              </text>
            </g>
          )}
          {/* 2026 Frontier 5+ hr marker */}
          {stage === "2026_5hrs" && (
            <g opacity={clamp01((pCurve - 0.65) * 3)}>
              <circle cx={1460} cy={112} r={13} fill={EDITORIAL.crimson} />
              <text x={1440} y={84} textAnchor="end" fontFamily={FONT_SERIF} fontSize={48} fontWeight={700} fill={EDITORIAL.crimson}>
                {highlightLabel ?? "2026 Frontier · 5+ hrs"}
              </text>
            </g>
          )}
        </svg>
      ) : stage === "every_3mo" ? (
        <div style={{ width: "100%", maxWidth: 1480, display: "flex", flexDirection: "column", gap: 30 }}>
          <svg width="100%" height={460} viewBox="0 0 1480 460">
            <line x1={80} y1={396} x2={1400} y2={396} stroke={EDITORIAL.paperInk} strokeWidth={2.5} />
            {[
              { lbl: "TODAY", mult: "1×", h: 38, col: EDITORIAL.slate },
              { lbl: "+3 MO", mult: "2×", h: 76, col: EDITORIAL.slate },
              { lbl: "+6 MO", mult: "4×", h: 152, col: EDITORIAL.amber },
              { lbl: "+9 MO", mult: "8×", h: 304, col: EDITORIAL.crimson },
            ].map((b, i) => {
              const p = SNAP_OVERSHOOT(seg(localFrame, i * 16, i * 16 + 22));
              const w = 180;
              const x = 160 + i * 310;
              const hh = Math.max(4, b.h * clamp01(p));
              return (
                <g key={b.lbl}>
                  <rect x={x} y={396 - hh} width={w} height={hh} fill={b.col} />
                  <text x={x + w / 2} y={396 - hh - 18} textAnchor="middle" fontFamily={FONT_SERIF} fontSize={46} fontWeight={700} fill={b.col} opacity={clamp01(p)}>
                    {b.mult}
                  </text>
                  <text x={x + w / 2} y={436} textAnchor="middle" fontFamily={FONT_MONO} fontSize={22} fontWeight={700} fill={EDITORIAL.paperInk}>
                    {b.lbl}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 80px" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, letterSpacing: "0.14em", color: EDITORIAL.paperMuted, marginBottom: 12 }}>
              2019–2023 DOUBLING PACE
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 156, fontWeight: 700, color: EDITORIAL.slate, lineHeight: 0.96 }}>
              7 mo
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: EDITORIAL.paperMuted, marginTop: 14 }}>
              ≈ 210 days
            </div>
          </div>
          {stage === "doubling_89d" && (
            <>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 112, color: EDITORIAL.amber, fontWeight: 700 }}>→</div>
              <div style={{ textAlign: "center", opacity: SNAP_OVERSHOOT(seg(localFrame, 6, 22)) }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: "0.14em", color: EDITORIAL.crimson, marginBottom: 12 }}>
                  2024–2026 DOUBLING PACE
                </div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 174, fontWeight: 700, color: EDITORIAL.crimson, lineHeight: 0.96 }}>
                  89 days
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: EDITORIAL.crimson, marginTop: 14 }}>
                  2.4× FASTER
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </PaperShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Wharton PNAS Vertical Bar Chart (`b132`, `b134`, `b135`, `b136`, `b138`)*/
/* -------------------------------------------------------------------------- */
export const WhartonChart: React.FC<{
  stage: "fast_48" | "drop_17" | "drop_vs_noai" | "hollow_muscle" | "coach_127";
  headline: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}> = ({
  stage,
  headline,
  source,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const p = EXPO_OUT_SETTLE(clamp01(localFrame / Math.max(20, safeDur * 0.52)));
  const zeroY = 398;
  const pxPerPct = 2.04;
  const showDrop = stage !== "fast_48";
  const showCoach = stage === "coach_127";
  const showBracket = stage === "hollow_muscle";

  const cols = showCoach
    ? [
        { label: "Practice w/ Plain AI", val: 48, col: EDITORIAL.slate },
        { label: "Real Exam (No AI)", val: -17, col: EDITORIAL.crimson },
        { label: "Hint-Only AI Coach", val: 127, col: EDITORIAL.green },
      ]
    : [
        { label: "Practice w/ Plain AI", val: 48, col: EDITORIAL.slate },
        ...(showDrop ? [{ label: "Real Exam (AI Removed)", val: -17, col: EDITORIAL.crimson }] : []),
      ];

  const accent = showCoach ? EDITORIAL.green : showDrop ? EDITORIAL.crimson : EDITORIAL.slate;

  return (
    <PaperShell
      eyebrow="WHARTON × PNAS FIELD STUDY · ~1,000 STUDENTS"
      headline={headline}
      source={source}
      accent={accent}
      localFrame={localFrame}
      durationFrames={safeDur}
      shiftZoom={calcShiftZoom(localFrame, beatStartSec, internalStateShifts)}
    >
      <svg width="100%" height={550} viewBox="0 0 1620 550" style={{ overflow: "visible" }}>
        {/* Baseline */}
        <line x1={110} y1={zeroY} x2={showBracket ? 1112 : 1520} y2={zeroY} stroke={EDITORIAL.paperInk} strokeWidth={2.5} />
        {showBracket && (
          <line x1={1112} y1={zeroY} x2={1520} y2={zeroY} stroke={EDITORIAL.paperInk} strokeWidth={1.2} strokeDasharray="5 6" opacity={0.28} />
        )}
        <text x={92} y={zeroY + 7} textAnchor="end" fontFamily={FONT_MONO} fontSize={20} fill={EDITORIAL.paperInk}>
          0%
        </text>
        {stage === "drop_vs_noai" && (
          <text x={1515} y={zeroY - 12} textAnchor="end" fontFamily={FONT_MONO} fontSize={16} fill={EDITORIAL.paperMuted}>
            NO-AI CONTROL BASELINE (0%)
          </text>
        )}

        {cols.map((c, idx) => {
          const w = 220;
          const span = showBracket ? 940 : 1320;
          const xStart = showBracket ? 150 : 150;
          const step = span / (showCoach ? 3 : 2);
          const x = xStart + idx * step + (step - w) / 2;
          const anim = idx === cols.length - 1 ? p : 1;
          const h = Math.abs(c.val) * pxPerPct * anim;
          const y = c.val >= 0 ? zeroY - h : zeroY;

          return (
            <g key={c.label}>
              <rect x={x} y={y} width={w} height={Math.max(2, h)} fill={c.col} />
              <text
                x={x + w / 2}
                y={c.val >= 0 ? y - 16 : y + h + 46}
                textAnchor="middle"
                fontFamily={FONT_SERIF}
                fontSize={52}
                fontWeight={700}
                fill={c.col}
              >
                {c.val > 0 ? `+${Math.round(c.val * anim)}%` : `${Math.round(c.val * anim)}%`}
              </text>
              <text
                x={x + w / 2}
                y={c.val >= 0 ? zeroY + 42 : zeroY - 18}
                textAnchor="middle"
                fontFamily={FONT_SANS}
                fontSize={23}
                fontWeight={700}
                fill={EDITORIAL.paperInk}
              >
                {c.label}
              </text>
            </g>
          );
        })}

        {/* 65-point illusion gap bracket (wide clean gap, zero label collision!) */}
        {showBracket && (
          <g opacity={EXPO_OUT_SETTLE(seg(localFrame, 12, 30))}>
            <line x1={1156} y1={zeroY - 48 * pxPerPct} x2={1156} y2={zeroY + 17 * pxPerPct} stroke={EDITORIAL.crimson} strokeWidth={3.5} />
            <line x1={1138} y1={zeroY - 48 * pxPerPct} x2={1156} y2={zeroY - 48 * pxPerPct} stroke={EDITORIAL.crimson} strokeWidth={3.5} />
            <line x1={1138} y1={zeroY + 17 * pxPerPct} x2={1156} y2={zeroY + 17 * pxPerPct} stroke={EDITORIAL.crimson} strokeWidth={3.5} />
            <text x={1184} y={zeroY - 22} fontFamily={FONT_SERIF} fontSize={48} fontWeight={700} fill={EDITORIAL.crimson}>
              65-pt gap
            </text>
            <text x={1184} y={zeroY + 26} fontFamily={FONT_MONO} fontSize={19} letterSpacing="0.08em" fill={EDITORIAL.paperMuted}>
              ILLUSION OF MASTERY
            </text>
          </g>
        )}
      </svg>
    </PaperShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. RESTORED 77% Corporate AI Rollout Failure Donut (`b139`, `b140`)        */
/* -------------------------------------------------------------------------- */
export const Donut77Pct: React.FC<{
  stage: "sweep_77" | "not_model_flaw";
  pct: number;
  remainderPct: number;
  headline: string;
  segmentLabel: string;
  remainderLabel: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
}> = ({
  stage,
  pct,
  remainderPct,
  headline,
  segmentLabel,
  remainderLabel,
  source,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const p = stage === "sweep_77" ? EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.65))) : 1;
  const r = 176;
  const circ = 2 * Math.PI * r;
  const arcLen = circ * (pct / 100) * p;

  return (
    <PaperShell
      eyebrow="CORPORATE AI DEPLOYMENT AUDIT"
      headline={headline}
      source={source}
      accent={EDITORIAL.amber}
      localFrame={localFrame}
      durationFrames={safeDur}
    >
      <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-around", gap: 72 }}>
        <svg width={460} height={460} viewBox="0 0 460 460">
          {/* 23% Model capability base */}
          <circle cx={230} cy={230} r={r} fill="none" stroke="rgba(89,101,120,0.28)" strokeWidth={40} />
          {/* 77% Workflow / Data / Trust amber ring */}
          <circle
            cx={230}
            cy={230}
            r={r}
            fill="none"
            stroke={EDITORIAL.amber}
            strokeWidth={40}
            strokeDasharray={`${arcLen.toFixed(1)} ${circ.toFixed(1)}`}
            transform="rotate(-90 230 230)"
          />
          <text
            x={230}
            y={242}
            textAnchor="middle"
            fontFamily={FONT_SERIF}
            fontSize={106}
            fontWeight={700}
            fill={EDITORIAL.paperInk}
          >
            {Math.round(pct * p)}%
          </text>
          <text
            x={230}
            y={282}
            textAnchor="middle"
            fontFamily={FONT_MONO}
            fontSize={16}
            fontWeight={700}
            letterSpacing="0.12em"
            fill={EDITORIAL.amber}
          >
            WORKFLOW &amp; TRUST
          </text>
        </svg>

        <div style={{ flex: 1, maxWidth: 820, display: "flex", flexDirection: "column", gap: 34 }}>
          <div style={{ borderLeft: `5px solid ${EDITORIAL.amber}`, paddingLeft: 26 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: EDITORIAL.amber, letterSpacing: "0.14em" }}>
              {pct}% OF ROLLOUT FAILURES
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: EDITORIAL.paperInk, marginTop: 6 }}>
              {segmentLabel}
            </div>
          </div>

          <div style={{ borderLeft: `5px solid ${EDITORIAL.slate}`, paddingLeft: 26, opacity: stage === "not_model_flaw" ? 1 : 0.65 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: EDITORIAL.slate, letterSpacing: "0.14em" }}>
              {remainderPct}% OF ROLLOUT FAILURES
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: EDITORIAL.slate, marginTop: 6 }}>
              {remainderLabel}
            </div>
          </div>
        </div>
      </div>
    </PaperShell>
  );
};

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
  springSnap,
} from "../../../lib/nitish-doc";
import type { Ai2027Beat } from "../timeline";
import { getSubBeatSplits } from "../timeline";
import { CutawayPipCard, LoopingVideoClip, StampSlam } from "./KineticOverlay";

export type ChartVariant =
  | "imf-split-bar"
  | "adp-divergence"
  | "metr-exponential"
  | "factcheck-miss"
  | "factcheck-hit"
  | "wharton-bars"
  | "business-donut";

export interface ChartMotion2DProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  variant: ChartVariant;
  kicker: string;
  title: string;
  subtitle?: string;
  backdropVideoSrc?: string;
  backdropImageSrc?: string;
  pipImageSrc?: string;
  pipVideoSrc?: string;
  pipCaption?: string;
  highlightMode?: "part1" | "part2" | "full";
}

export const ChartMotion2D: React.FC<ChartMotion2DProps> = ({
  beat,
  localFrame,
  durationFrames,
  variant,
  kicker,
  title,
  subtitle,
  backdropVideoSrc,
  backdropImageSrc = "ai2027/img/dark_grid_bg.jpg",
  pipImageSrc,
  pipVideoSrc,
  pipCaption,
  highlightMode = "full",
}) => {
  const { fps } = useVideoConfig();
  const splits = getSubBeatSplits(beat, durationFrames, 3);
  const s1 = splits[1] ?? Math.round(durationFrames * 0.34);
  const s2 = splits[2] ?? Math.round(durationFrames * 0.68);

  const drift = continuousDrift(localFrame, Math.max(1, durationFrames), {
    scaleFrom: 1.0,
    scaleTo: 1.045,
    xFrom: -10,
    xTo: 12,
    yFrom: 6,
    yTo: -6,
  });

  const hasPip = Boolean(pipImageSrc || pipVideoSrc);
  const headSnap = springSnap(localFrame, 0, fps, { damping: 16, stiffness: 260 });
  const phase1 = 0.20 + 0.80 * easeOutCubic(seg(localFrame, 0, Math.max(50, s1)));
  const phase2 = easeOutCubic(seg(localFrame, s1, Math.max(s1 + 40, s2)));
  const phase3 = easeOutCubic(seg(localFrame, s2, Math.max(s2 + 35, durationFrames - 15)));
  const sweepPct = ((localFrame % 120) / 120) * 140 - 20;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1018", overflow: "hidden" }} data-beat-id={beat.id}>
      {/* Motion Backdrop */}
      {backdropVideoSrc ? (
        <AbsoluteFill style={{ opacity: 0.36 }}>
          <LoopingVideoClip src={backdropVideoSrc} startLocal={0} durationFrames={durationFrames} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ opacity: 0.38 }}>
          <Img
            src={staticFile(backdropImageSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${drift.scale.toFixed(4)})`,
            }}
          />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 50% 45%, rgba(16, 24, 38, 0.40) 0%, rgba(8, 10, 16, 0.82) 100%)",
        }}
      />

      {/* Chart Container Rig */}
      <AbsoluteFill
        style={{
          padding: hasPip ? "92px 590px 64px 76px" : "92px 76px 64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: clamp01(0.78 + headSnap * 0.22),
          transform: `translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0) scale(${(0.98 + 0.02 * headSnap).toFixed(4)})`,
        }}
      >
        {/* Header */}
        <div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: COLORS.tungstenBright,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontFamily: FONT_CONDENSED,
              fontSize: hasPip ? 56 : 64,
              fontWeight: 900,
              lineHeight: 1.04,
              color: "#FFFFFF",
              textShadow: "0 4px 18px rgba(0,0,0,0.8)",
              paddingRight: !hasPip && (variant === "factcheck-miss" || variant === "factcheck-hit") ? 530 : undefined,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontFamily: FONT_BODY,
                fontSize: hasPip ? 23 : 26,
                fontWeight: 600,
                color: "rgba(220, 230, 245, 0.85)",
                marginTop: 8,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>

        {/* Chart Body */}
        <div
          style={{
            flex: 1,
            marginTop: 24,
            borderRadius: 16,
            backgroundColor: "rgba(13, 17, 26, 0.88)",
            border: "1.5px solid rgba(255, 255, 255, 0.16)",
            boxShadow: "0 26px 70px rgba(0, 0, 0, 0.78)",
            padding: hasPip ? "30px 38px" : "36px 46px",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {/* Subtle continuous scanline / glow sweep across chart */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(105deg, transparent ${(sweepPct - 18).toFixed(1)}%, rgba(255, 255, 255, 0.055) ${sweepPct.toFixed(1)}%, transparent ${(sweepPct + 18).toFixed(1)}%)`,
              pointerEvents: "none",
              zIndex: 1,
            }}
          />
          {variant === "imf-split-bar" && (
            <ImfSplitBarView phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "adp-divergence" && (
            <AdpDivergenceView phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "metr-exponential" && (
            <MetrExponentialView
              phase1={phase1}
              phase2={phase2}
              phase3={phase3}
              highlightMode={highlightMode}
            />
          )}
          {variant === "factcheck-miss" && (
            <FactCheckLedgerView mode="miss" phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "factcheck-hit" && (
            <FactCheckLedgerView mode="hit" phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "wharton-bars" && (
            <WhartonBarsView
              localFrame={localFrame}
              phase1={phase1}
              phase2={phase2}
              phase3={phase3}
              highlightMode={highlightMode}
            />
          )}
          {variant === "business-donut" && (
            <BusinessDonutView phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
        </div>
      </AbsoluteFill>

      {(pipImageSrc || pipVideoSrc) && (
        <CutawayPipCard
          imageSrc={pipImageSrc}
          videoSrc={pipVideoSrc}
          caption={pipCaption ?? "EVIDENCE CUTAWAY"}
          localFrame={localFrame}
          startLocal={s1}
          durationFrames={Math.max(30, durationFrames - s1)}
          accentColor={variant === "factcheck-miss" ? COLORS.crimsonInk : COLORS.tungstenBright}
          side="right"
          top={92}
          width={480}
          height={300}
          edgeOffset={56}
        />
      )}

      {variant === "factcheck-miss" && (
        <StampSlam
          text="MISS · OFF SCHEDULE"
          localFrame={localFrame}
          appearAt={s1}
          variant="crimson"
          rotateDeg={-4}
          position={hasPip ? { right: 64, top: 444 } : { right: 72, top: 96 }}
        />
      )}
      {variant === "factcheck-hit" && (
        <StampSlam
          text="HIT · 70–90% PACE"
          localFrame={localFrame}
          appearAt={s1}
          variant="emerald"
          rotateDeg={-4}
          position={hasPip ? { right: 64, top: 444 } : { right: 72, top: 96 }}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Sub-Charts                                                                 */
/* -------------------------------------------------------------------------- */

const ImfSplitBarView: React.FC<{ phase1: number; phase2: number; phase3: number }> = ({
  phase1,
  phase2,
  phase3,
}) => {
  const globalPct = Math.round(40 * phase1);
  const advPct = Math.round(60 * phase2);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 42 }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, marginBottom: 12 }}>
          <span style={{ fontFamily: FONT_CONDENSED, fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>
            WORLDWIDE JOBS EXPOSED TO AI
          </span>
          <span style={{ fontFamily: FONT_CONDENSED, fontSize: 44, fontWeight: 900, color: COLORS.tungstenBright, flexShrink: 0 }}>
            {globalPct}%
          </span>
        </div>
        <div style={{ height: 50, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div
            style={{
              width: `${(40 * phase1).toFixed(1)}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${COLORS.tungsten} 0%, ${COLORS.tungstenBright} 100%)`,
              boxShadow: "0 0 28px rgba(240, 192, 96, 0.45)",
            }}
          />
        </div>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, marginBottom: 12 }}>
          <span style={{ fontFamily: FONT_CONDENSED, fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>
            ADVANCED ECONOMIES (US / EU / UK / JAPAN)
          </span>
          <span style={{ fontFamily: FONT_CONDENSED, fontSize: 44, fontWeight: 900, color: COLORS.crimsonInk, flexShrink: 0 }}>
            {advPct}%
          </span>
        </div>
        <div style={{ height: 50, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div
            style={{
              width: `${(60 * phase2).toFixed(1)}%`,
              height: "100%",
              background: `linear-gradient(90deg, #9C1118 0%, ${COLORS.crimsonInk} 100%)`,
              boxShadow: "0 0 28px rgba(225, 14, 14, 0.55)",
            }}
          />
        </div>
      </div>

      <div
        style={{
          opacity: phase3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 18,
          padding: "16px 22px",
          borderRadius: 10,
          backgroundColor: "rgba(225, 14, 14, 0.14)",
          border: `1.5px solid ${COLORS.crimsonInk}`,
          fontFamily: FONT_MONO,
          fontSize: 19,
          fontWeight: 800,
          color: "#FFE4E6",
        }}
      >
        <span>IMF MANAGING DIRECTOR ASSESSMENT</span>
        <span style={{ textAlign: "right" }}>&ldquo;A TSUNAMI HITTING THE LABOR MARKET&rdquo;</span>
      </div>
    </div>
  );
};

const AdpDivergenceView: React.FC<{ phase1: number; phase2: number; phase3: number }> = ({
  phase1,
  phase2,
  phase3,
}) => {
  // SVG space: width=1520, height=440
  const steadyPath = "M 100 180 L 420 172 L 760 165 L 1120 156 L 1420 148";
  const dropPath = "M 100 180 L 420 198 L 760 255 L 1060 322 L 1420 385";
  const len = 1480;
  const steadyReveal = easeInOutCubic(phase1);
  const dropReveal = easeInOutCubic(clamp01(phase1 * 0.4 + phase2 * 0.8));

  return (
    <div style={{ position: "relative", width: "100%", height: 500 }}>
      <svg width="100%" height="440" viewBox="0 0 1520 440">
        {[90, 180, 270, 360].map((y) => (
          <line
            key={y}
            x1={90}
            y1={y}
            x2={1460}
            y2={y}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={1.5}
            strokeDasharray="6 8"
          />
        ))}
        <text x={20} y={185} fill="#94A3B8" fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
          0%
        </text>
        <text x={14} y={328} fill={COLORS.amberWarn} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
          -15%
        </text>
        <text x={14} y={392} fill={COLORS.crimsonInk} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
          -19%
        </text>

        {/* 30s-40s steady line */}
        <path
          d={steadyPath}
          fill="none"
          stroke={COLORS.cyanTrace}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={(1 - steadyReveal) * len}
        />

        {/* 22-25yo exposed drop line */}
        <path
          d={dropPath}
          fill="none"
          stroke={COLORS.crimsonInk}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={(1 - dropReveal) * len}
        />

        {/* -15% and -19% callout dots */}
        {phase2 > 0.35 && (
          <g opacity={clamp01((phase2 - 0.35) * 2.5)}>
            <circle cx={1060} cy={322} r={10} fill={COLORS.amberWarn} />
            <text x={1020} y={300} fill={COLORS.amberWarn} fontFamily={FONT_CONDENSED} fontSize={28} fontWeight={900}>
              -15% (PRIOR YR)
            </text>
          </g>
        )}
        {phase3 > 0.15 && (
          <g opacity={clamp01(phase3 * 1.8)}>
            <circle cx={1420} cy={385} r={13} fill={COLORS.crimsonInk} stroke="#FFFFFF" strokeWidth={3} />
            <text x={1255} y={425} fill="#FFFFFF" fontFamily={FONT_CONDENSED} fontSize={34} fontWeight={900}>
              -19% ENTRY-LEVEL GAP
            </text>
          </g>
        )}
      </svg>

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22 }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: COLORS.cyanTrace }}>
            ● AGES 30–49 EXPERIENCED: STEADY / GROWING
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: COLORS.crimsonInk }}>
            ● AGES 22–25 AI-EXPOSED: -15% → -19%
          </span>
        </div>
        <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: "rgba(220,230,242,0.75)" }}>
          SOURCE: STANFORD DIGITAL ECONOMY LAB · ADP PAYROLL (AUG 2026)
        </span>
      </div>
    </div>
  );
};

const MetrExponentialView: React.FC<{
  phase1: number;
  phase2: number;
  phase3: number;
  highlightMode: "part1" | "part2" | "full";
}> = ({ phase1, phase2, phase3, highlightMode }) => {
  const curvePath = "M 110 385 C 420 382, 720 368, 960 308 C 1140 262, 1290 155, 1420 58";
  const curveLen = 1520;
  const drawProg = highlightMode === "part1" ? phase1 * 0.65 + phase2 * 0.35 : clamp01(0.35 + phase1 * 0.4 + phase2 * 0.25);

  // Doubling gauge: 7 mo (210d) -> 89d
  const doublingDays = Math.round(interpolate(phase2, [0, 1], [210, 89], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.45fr 0.75fr", gap: 36, alignItems: "center" }}>
      <div>
        <svg width="100%" height="440" viewBox="0 0 1500 440">
          {[80, 180, 280, 380].map((y) => (
            <line
              key={y}
              x1={100}
              y1={y}
              x2={1450}
              y2={y}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth={1.5}
              strokeDasharray="8 8"
            />
          ))}
          <text x={12} y={388} fill="#94A3B8" fontFamily={FONT_MONO} fontSize={20} fontWeight={700}>
            5 MIN
          </text>
          <text x={12} y={248} fill="#94A3B8" fontFamily={FONT_MONO} fontSize={20} fontWeight={700}>
            1 HR
          </text>
          <text x={12} y={140} fill={COLORS.tungstenBright} fontFamily={FONT_MONO} fontSize={20} fontWeight={800}>
            3.5 HR
          </text>
          <text x={12} y={64} fill={COLORS.crimsonInk} fontFamily={FONT_MONO} fontSize={20} fontWeight={900}>
            5+ HR
          </text>

          {/* Linear human intuition dashed reference */}
          <line
            x1={110}
            y1={385}
            x2={1420}
            y2={290}
            stroke="rgba(148, 163, 184, 0.45)"
            strokeWidth={3}
            strokeDasharray="10 10"
          />

          {/* Exponential METR curve */}
          <path
            d={curvePath}
            fill="none"
            stroke={COLORS.tungstenBright}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={curveLen}
            strokeDashoffset={(1 - drawProg) * curveLen}
          />

          {/* Key milestones */}
          <circle cx={420} cy={380} r={10} fill="#38BDF8" />
          <text x={355} y={422} fill="#38BDF8" fontFamily={FONT_MONO} fontSize={20} fontWeight={800}>
            2023 · 4–5m
          </text>

          {drawProg > 0.55 && (
            <g>
              <circle cx={1185} cy={195} r={11} fill={COLORS.tungstenBright} />
              <text x={1010} y={175} fill={COLORS.tungstenBright} fontFamily={FONT_MONO} fontSize={22} fontWeight={900}>
                LATE 2025 · 3.5h
              </text>
            </g>
          )}
          {drawProg > 0.85 && (
            <g>
              <circle cx={1420} cy={58} r={14} fill={COLORS.crimsonInk} stroke="#FFFFFF" strokeWidth={3} />
              <text x={1210} y={44} fill="#FFFFFF" fontFamily={FONT_CONDENSED} fontSize={32} fontWeight={900}>
                2026 · 5+ HOURS
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Right side Doubling Time Compression Card */}
      <div
        style={{
          padding: "28px 30px",
          borderRadius: 14,
          backgroundColor: "rgba(22, 14, 18, 0.9)",
          border: `2px solid ${COLORS.crimsonInk}`,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: COLORS.tungstenBright }}>
          AUTONOMOUS HORIZON DOUBLING
        </div>
        <div style={{ fontFamily: FONT_CONDENSED, fontSize: 84, fontWeight: 900, color: "#FFFFFF", lineHeight: 0.95 }}>
          {doublingDays} DAYS
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: "rgba(235, 240, 248, 0.85)", lineHeight: 1.35 }}>
          Tightened from <strong style={{ color: COLORS.cyanTrace }}>~7 months</strong> (2019–2025) down to{" "}
          <strong style={{ color: COLORS.crimsonInk }}>~3 months</strong> since 2024.
        </div>
        <div
          style={{
            marginTop: 6,
            padding: "10px 14px",
            borderRadius: 8,
            backgroundColor: "rgba(225, 14, 14, 0.2)",
            fontFamily: FONT_MONO,
            fontSize: 17,
            fontWeight: 800,
            color: "#FECACA",
            opacity: clamp01(0.4 + phase3 * 0.6),
          }}
        >
          NEXT THRESHOLD: HUMAN AI RESEARCHER
        </div>
      </div>
    </div>
  );
};

const FactCheckLedgerView: React.FC<{
  mode: "miss" | "hit";
  phase1: number;
  phase2: number;
  phase3: number;
}> = ({ mode, phase1, phase2, phase3 }) => {
  const rows =
    mode === "miss"
      ? [
          {
            claim: "US Stock Market +30% Surge",
            actual: "Single-digit normal gains",
            pct: 22,
            prog: phase1,
          },
          {
            claim: "10,000 Protesters in Washington",
            actual: "Did not materialize on schedule",
            pct: 12,
            prog: phase2,
          },
          {
            claim: "China Formal State Lab Merger",
            actual: "No rigid timetable merger",
            pct: 18,
            prog: phase3,
          },
        ]
      : [
          {
            claim: "Autonomous Coding Agents Explosion",
            actual: "Arrived right on cue across labs",
            pct: 92,
            prog: phase1,
          },
          {
            claim: "Grid Power & Cyber Capabilities",
            actual: "Tracked forecast closely",
            pct: 84,
            prog: phase2,
          },
          {
            claim: "Frontier Lab Revenue ($35B Forecast)",
            actual: "Shattered -> $50B+ Annualized",
            pct: 100,
            prog: phase3,
          },
        ];

  const barColor = mode === "miss" ? COLORS.crimsonInk : "#22C55E";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, position: "relative", zIndex: 2 }}>
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            padding: "18px 24px",
            borderRadius: 12,
            backgroundColor: "rgba(255, 255, 255, 0.04)",
            border: `1.5px solid ${barColor}66`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 18, marginBottom: 12 }}>
            <span style={{ fontFamily: FONT_CONDENSED, fontSize: 29, fontWeight: 900, color: "#FFFFFF" }}>
              {r.claim}
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 800, color: barColor, flexShrink: 0, textAlign: "right" }}>
              {r.actual}
            </span>
          </div>
          <div style={{ height: 20, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div
              style={{
                width: `${(r.pct * r.prog).toFixed(1)}%`,
                height: "100%",
                backgroundColor: barColor,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const WhartonBarsView: React.FC<{
  localFrame: number;
  phase1: number;
  phase2: number;
  phase3: number;
  highlightMode: "part1" | "part2" | "full";
}> = ({ localFrame, phase1, phase2, phase3, highlightMode }) => {
  const showCoach = highlightMode !== "part1";
  const coachReveal = highlightMode === "full" ? phase2 : phase1;
  const barGlowX = ((localFrame % 75) / 75) * 140 - 20;

  const groups = [
    {
      name: "NO AI (CONTROL)",
      practice: "BASELINE",
      exam: "0% DROP",
      practiceW: 45 * phase1,
      examW: 45 * phase1,
      color: "#94A3B8",
      visible: true,
    },
    {
      name: "PLAIN CHATGPT",
      practice: "+48% PRACTICE",
      exam: "-17% REAL EXAM",
      practiceW: 68 * phase1,
      examW: 32 * phase2,
      color: COLORS.crimsonInk,
      visible: true,
    },
    {
      name: "AI COACH (HINTS ONLY)",
      practice: "+127% PRACTICE",
      exam: "0% EXAM DROP",
      practiceW: 96 * coachReveal,
      examW: 82 * (highlightMode === "full" ? phase3 : phase2),
      color: "#22C55E",
      visible: showCoach,
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26, position: "relative", zIndex: 2 }}>
      {groups
        .filter((g) => g.visible)
        .map((g, idx) => (
          <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
              <span style={{ fontFamily: FONT_CONDENSED, fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>
                {g.name}
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 900, color: g.color, flexShrink: 0, textAlign: "right" }}>
                {g.practice} · {g.exam}
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <div style={{ position: "relative", height: 34, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${g.practiceW.toFixed(1)}%`,
                    height: "100%",
                    background: `linear-gradient(90deg, ${g.color} 0%, ${g.color}dd 100%)`,
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: `linear-gradient(90deg, transparent ${(barGlowX - 24).toFixed(1)}%, rgba(255,255,255,0.34) ${barGlowX.toFixed(1)}%, transparent ${(barGlowX + 24).toFixed(1)}%)`,
                    }}
                  />
                </div>
              </div>
              <div style={{ position: "relative", height: 34, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${g.examW.toFixed(1)}%`,
                    height: "100%",
                    backgroundColor: idx === 1 ? COLORS.amberWarn : g.color,
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: `linear-gradient(90deg, transparent ${(barGlowX - 24).toFixed(1)}%, rgba(255,255,255,0.34) ${barGlowX.toFixed(1)}%, transparent ${(barGlowX + 24).toFixed(1)}%)`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
};

const BusinessDonutView: React.FC<{ phase1: number; phase2: number; phase3: number }> = ({
  phase1,
  phase2,
  phase3,
}) => {
  const r = 148;
  const c = 2 * Math.PI * r;
  const pct = Math.round(77 * phase1);
  const dash = c * (0.77 * phase1);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "0.8fr 1.2fr", gap: 32, alignItems: "center", position: "relative", zIndex: 2 }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", position: "relative" }}>
        <svg width={320} height={320} viewBox="0 0 360 360">
          <circle cx={180} cy={180} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={34} />
          <circle
            cx={180}
            cy={180}
            r={r}
            fill="none"
            stroke={COLORS.crimsonInk}
            strokeWidth={34}
            strokeLinecap="round"
            strokeDasharray={`${dash.toFixed(1)} ${c.toFixed(1)}`}
            transform="rotate(-90 180 180)"
          />
          <text
            x={180}
            y={178}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={FONT_CONDENSED}
            fontSize={86}
            fontWeight={900}
          >
            {pct}%
          </text>
          <text
            x={180}
            y={222}
            textAnchor="middle"
            fill={COLORS.tungstenBright}
            fontFamily={FONT_MONO}
            fontSize={20}
            fontWeight={800}
          >
            DATA &amp; WORKFLOW
          </text>
        </svg>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            padding: "16px 22px",
            borderRadius: 12,
            backgroundColor: "rgba(225, 14, 14, 0.14)",
            border: `1.5px solid ${COLORS.crimsonInk}`,
            opacity: clamp01(0.3 + phase1 * 0.7),
          }}
        >
          <div style={{ fontFamily: FONT_CONDENSED, fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>
            77% MESSY DATA &amp; BROKEN WORKFLOWS
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, color: "#FECACA", marginTop: 4 }}>
            Stanford business research: failures rarely come from the AI model itself.
          </div>
        </div>

        <div
          style={{
            padding: "16px 22px",
            borderRadius: 12,
            backgroundColor: "rgba(20, 214, 198, 0.12)",
            border: `1.5px solid ${COLORS.cyanTrace}`,
            opacity: phase2,
          }}
        >
          <div style={{ fontFamily: FONT_CONDENSED, fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>
            PICK 1 BORING BOTTLENECK FIRST
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, color: "#CCFBF1", marginTop: 4 }}>
            Invoice checks · Bookkeeping errors · Basic customer triage
          </div>
        </div>

        <div
          style={{
            padding: "14px 22px",
            borderRadius: 10,
            backgroundColor: "rgba(240, 192, 96, 0.14)",
            border: `1.5px solid ${COLORS.tungstenBright}`,
            fontFamily: FONT_MONO,
            fontSize: 18,
            fontWeight: 800,
            color: COLORS.tungstenBright,
            opacity: phase3,
          }}
        >
          RULE: KEEP REAL HUMANS IN CHARGE OF MONEY &amp; TRUST
        </div>
      </div>
    </div>
  );
};

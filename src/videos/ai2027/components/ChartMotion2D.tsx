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

interface EditorialPalette {
  isDark: boolean;
  bg: string;
  ink: string;
  muted: string;
  rule: string;
  grid: string;
  accent: string;
  accentSoft: string;
  secondary: string;
  positive: string;
}

const getPalette = (variant: ChartVariant): EditorialPalette => {
  const isDark =
    variant === "metr-exponential" ||
    variant === "factcheck-miss" ||
    variant === "factcheck-hit";
  if (isDark) {
    const isHit = variant === "factcheck-hit";
    return {
      isDark: true,
      bg: "#121418",
      ink: "#F4EFE6",
      muted: "#A1A7B3",
      rule: "rgba(244, 239, 230, 0.34)",
      grid: "rgba(244, 239, 230, 0.14)",
      accent: isHit ? "#22C55E" : variant === "factcheck-miss" ? "#DC2626" : "#D97706",
      accentSoft: isHit ? "rgba(34,197,94,0.16)" : "rgba(220,38,38,0.15)",
      secondary: "#64748B",
      positive: "#22C55E",
    };
  }
  return {
    isDark: false,
    bg: "#F4EFE6", // Warm FT / archival editorial paper
    ink: "#14161A",
    muted: "#57534E",
    rule: "rgba(20, 22, 26, 0.42)",
    grid: "rgba(20, 22, 26, 0.14)",
    accent: variant === "business-donut" ? "#B45309" : "#B91C1C",
    accentSoft: "rgba(185, 28, 28, 0.10)",
    secondary: "#52525B",
    positive: "#166534",
  };
};

const getProofStamp = (variant: ChartVariant, highlightMode: "part1" | "part2" | "full"): string => {
  switch (variant) {
    case "imf-split-bar":
      return "60% EXPOSED";
    case "adp-divergence":
      return "-19% GAP";
    case "metr-exponential":
      return highlightMode === "part2" ? "89 DAYS" : "5+ HOURS";
    case "factcheck-miss":
      return "OFF SCHEDULE";
    case "factcheck-hit":
      return "70–90% PACE";
    case "wharton-bars":
      return highlightMode === "part1" ? "-17% EXAM" : "+127% COACH";
    case "business-donut":
      return "77% WORKFLOW";
  }
};

const getSourceLine = (variant: ChartVariant): string => {
  switch (variant) {
    case "imf-split-bar":
      return "SOURCE: IMF Staff Discussion Note · Gen-AI & the Future of Work";
    case "adp-divergence":
      return "SOURCE: Stanford Digital Economy Lab · ADP Payroll Records (Aug 2026)";
    case "metr-exponential":
      return "SOURCE: METR Autonomous Task Time Horizon Benchmark (2023–2026)";
    case "factcheck-miss":
    case "factcheck-hit":
      return "SOURCE: AI 2027 Scenario (Apr 2025) vs. Observed Late-2026 Outcomes";
    case "wharton-bars":
      return "SOURCE: Bastani et al., PNAS · Wharton Field Study (~1,000 Students)";
    case "business-donut":
      return "SOURCE: Stanford Business AI Deployment Review";
  }
};

export const ChartMotion2D: React.FC<ChartMotion2DProps> = ({
  beat,
  localFrame,
  durationFrames,
  variant,
  kicker,
  title,
  subtitle,
  backdropVideoSrc,
  backdropImageSrc,
  pipImageSrc,
  pipVideoSrc,
  pipCaption,
  highlightMode = "full",
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const splits = getSubBeatSplits(beat, safeDur, 3);
  const s1 = splits[1] ?? Math.round(safeDur * 0.34);
  const s2 = splits[2] ?? Math.round(safeDur * 0.68);
  const pal = getPalette(variant);

  const hasPip = Boolean(pipImageSrc || pipVideoSrc);
  const headSnap = springSnap(localFrame, 0, fps, { damping: 20, stiffness: 260 });

  // Progressive scaffolded phases aligned with narration
  const phase1 = 0.24 + 0.76 * easeOutCubic(seg(localFrame, 0, Math.max(38, s1)));
  const phase2 = easeOutCubic(seg(localFrame, s1, Math.max(s1 + 32, s2)));
  const phase3 = easeOutCubic(seg(localFrame, s2, Math.max(s2 + 28, safeDur - 12)));

  // Automatic 2.1–2.4s full-bleed cinema proof cutaway (eliminates 10–13s static chart holds!)
  const proofStart = Math.round(safeDur * 0.60);
  const proofEnd = Math.min(safeDur - 48, proofStart + Math.round(Math.min(138, safeDur * 0.20)));
  const canProofCut =
    !hasPip &&
    safeDur >= 360 &&
    Boolean(backdropVideoSrc || (backdropImageSrc && backdropImageSrc !== "ai2027/img/dark_grid_bg.jpg"));
  const inProofCut = canProofCut && localFrame >= proofStart && localFrame < proofEnd;
  const proofDur = Math.max(1, proofEnd - proofStart);
  const proofLocal = Math.max(0, localFrame - proofStart);

  // Subtle virtual editorial camera push/pan (zooms into active data during Stage 2!)
  const drift = continuousDrift(localFrame, safeDur, {
    scaleFrom: 1.0,
    scaleTo: 1.035,
    xFrom: -6,
    xTo: 8,
    yFrom: 4,
    yTo: -4,
  });
  const stage2Zoom =
    variant === "adp-divergence" || variant === "metr-exponential"
      ? easeInOutCubic(seg(localFrame, s1, Math.max(s1 + 42, proofStart - 10))) *
        (1 - easeInOutCubic(seg(localFrame, proofEnd, proofEnd + 18))) *
        0.026
      : easeInOutCubic(seg(localFrame, s1, s1 + 42)) * 0.018;
  const stage2ShiftX = 0;

  // Snap-in arrival (6–8f exponential ease + tiny blur clear)
  const enterT = easeOutCubic(seg(localFrame, 0, 8));
  const enterBlur = (1 - enterT) * 3.0;

  // Full-bleed cinema proof cutaway (breaks chart monotony just like Vox / FT / Dhruv!)
  if (inProofCut) {
    const pDrift = continuousDrift(proofLocal, proofDur, {
      scaleFrom: 1.03,
      scaleTo: 1.11,
      xFrom: -10,
      xTo: 10,
    });
    const pSnap = springSnap(proofLocal, 0, fps, { damping: 18, stiffness: 250 });
    return (
      <AbsoluteFill style={{ backgroundColor: "#07090D", overflow: "hidden" }} data-beat-id={beat.id}>
        <div
          style={{
            position: "absolute",
            inset: -24,
            transform: `scale(${pDrift.scale.toFixed(4)}) translateX(${pDrift.x.toFixed(1)}px)`,
          }}
        >
          {backdropVideoSrc ? (
            <LoopingVideoClip
              src={backdropVideoSrc}
              startLocal={proofStart}
              durationFrames={proofDur}
              style={{ filter: "contrast(1.06) saturate(1.06) brightness(0.95)" }}
            />
          ) : (
            <Img
              src={staticFile(backdropImageSrc!)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "contrast(1.06) saturate(1.06)",
              }}
            />
          )}
        </div>
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.06) 40%, rgba(0,0,0,0.34) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 72,
            transform: `translateY(${((1 - pSnap) * 18).toFixed(1)}px)`,
            opacity: clamp01(0.35 + pSnap * 0.65),
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: "#F8FAFC",
              textShadow: "0 2px 12px rgba(0,0,0,0.92)",
              marginBottom: 4,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 98,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.01em",
              lineHeight: 0.96,
              textShadow: "0 4px 18px rgba(0,0,0,0.92), 0 12px 36px rgba(0,0,0,0.7)",
            }}
          >
            {getProofStamp(variant, highlightMode)}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: pal.bg,
        overflow: "hidden",
        filter: enterBlur > 0.2 ? `blur(${enterBlur.toFixed(1)}px)` : undefined,
      }}
      data-beat-id={beat.id}
    >
      {/* Subtle archival paper texture / grain unifier (NO glowing neon backdrop boxes!) */}
      <Img
        src={staticFile("ai2027/img/paper_tex.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: pal.isDark ? 0.08 : 0.28,
          mixBlendMode: pal.isDark ? "screen" : "multiply",
          pointerEvents: "none",
        }}
      />

      {/* Restrained editorial vignette */}
      <AbsoluteFill
        style={{
          background: pal.isDark
            ? "radial-gradient(ellipse 96% 92% at 50% 48%, rgba(255,255,255,0.0) 58%, rgba(0,0,0,0.42) 100%)"
            : "radial-gradient(ellipse 96% 92% at 50% 48%, rgba(255,255,255,0.0) 64%, rgba(62,48,32,0.14) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top accent editorial bar (classic FT / Economist print signature) */}
      <div
        style={{
          position: "absolute",
          left: 76,
          right: hasPip ? 590 : 76,
          top: 54,
          height: 5,
          backgroundColor: pal.accent,
        }}
      />

      {/* Full-bleed print-editorial chart canvas (no rounded glass card or plastic sheen) */}
      <AbsoluteFill
        style={{
          padding: hasPip ? "92px 590px 64px 76px" : "92px 76px 64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: clamp01(0.75 + headSnap * 0.25),
          transform: `translate3d(${(drift.x + stage2ShiftX).toFixed(1)}px, ${drift.y.toFixed(1)}px, 0) scale(${(drift.scale + stage2Zoom).toFixed(4)})`,
          transformOrigin: "center center",
        }}
      >
        {/* Editorial Serif Takeaway Header */}
        <div
          style={{
            paddingBottom: 18,
            borderBottom: `1.5px solid ${pal.rule}`,
            paddingRight:
              !hasPip && (variant === "factcheck-miss" || variant === "factcheck-hit") ? 580 : undefined,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: "0.16em",
              color: pal.accent,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: hasPip ? 52 : 60,
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: "-0.015em",
              color: pal.ink,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontFamily: FONT_BODY,
                fontSize: hasPip ? 22 : 25,
                fontWeight: 500,
                color: pal.muted,
                marginTop: 8,
                maxWidth: 1320,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>

        {/* Clean Unboxed Data Plot Stage */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "18px 0",
          }}
        >
          {variant === "imf-split-bar" && (
            <ImfSplitBarView pal={pal} phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "adp-divergence" && (
            <AdpDivergenceView pal={pal} phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "metr-exponential" && (
            <MetrExponentialView
              pal={pal}
              phase1={phase1}
              phase2={phase2}
              phase3={phase3}
              highlightMode={highlightMode}
            />
          )}
          {variant === "factcheck-miss" && (
            <FactCheckLedgerView pal={pal} mode="miss" phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "factcheck-hit" && (
            <FactCheckLedgerView pal={pal} mode="hit" phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
          {variant === "wharton-bars" && (
            <WhartonBarsView
              pal={pal}
              phase1={phase1}
              phase2={phase2}
              phase3={phase3}
              highlightMode={highlightMode}
            />
          )}
          {variant === "business-donut" && (
            <BusinessDonutView pal={pal} phase1={phase1} phase2={phase2} phase3={phase3} />
          )}
        </div>

        {/* Editorial Source Footnote */}
        <div
          style={{
            borderTop: `1px solid ${pal.grid}`,
            paddingTop: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "0.04em",
            color: pal.muted,
          }}
        >
          <span>{getSourceLine(variant)}</span>
          <span style={{ opacity: 0.72 }}>DATA DESK</span>
        </div>
      </AbsoluteFill>

      {(pipImageSrc || pipVideoSrc) && (
        <CutawayPipCard
          imageSrc={pipImageSrc}
          videoSrc={pipVideoSrc}
          caption={pipCaption ?? "EVIDENCE CUTAWAY"}
          localFrame={localFrame}
          startLocal={s1}
          durationFrames={Math.max(30, safeDur - s1)}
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
          rotateDeg={-3}
          position={hasPip ? { right: 64, top: 444 } : { right: 76, top: 96 }}
        />
      )}
      {variant === "factcheck-hit" && (
        <StampSlam
          text="HIT · 70–90% PACE"
          localFrame={localFrame}
          appearAt={s1}
          variant="emerald"
          rotateDeg={-3}
          position={hasPip ? { right: 64, top: 444 } : { right: 76, top: 96 }}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. IMF Split Exposure — True 0–100% Editorial Horizontal Axis              */
/* -------------------------------------------------------------------------- */

const ImfSplitBarView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
}> = ({ pal, phase1, phase2, phase3 }) => {
  const ticks = [0, 20, 40, 60, 80, 100];
  const w1 = 40 * phase1;
  const w2 = 60 * phase2;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 38, position: "relative" }}>
      <div style={{ position: "relative", paddingTop: 12, paddingBottom: 34 }}>
        {/* Vertical hairline grid ticks (0% to 100%) */}
        <div style={{ position: "absolute", inset: "0 0 0 0", pointerEvents: "none" }}>
          {ticks.map((t) => (
            <div
              key={t}
              style={{
                position: "absolute",
                left: `${t}%`,
                top: 0,
                bottom: 0,
                borderLeft: t === 0 ? `2px solid ${pal.ink}` : `1px solid ${pal.grid}`,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  transform: "translateX(-50%)",
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: 700,
                  color: pal.muted,
                }}
              >
                {t}%
              </span>
            </div>
          ))}
        </div>

        {/* Bar 1 — Worldwide (Muted Slate) */}
        <div style={{ position: "relative", marginBottom: 46, paddingTop: 8 }}>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 28,
              fontWeight: 700,
              color: pal.ink,
              marginBottom: 12,
            }}
          >
            Global workforce exposed to AI
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ flex: 1, height: 68, position: "relative" }}>
              <div
                style={{
                  width: `${w1.toFixed(2)}%`,
                  height: "100%",
                  backgroundColor: pal.secondary,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: `calc(${w1.toFixed(2)}% + 18px)`,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontFamily: FONT_SERIF,
                  fontSize: 54,
                  fontWeight: 900,
                  color: pal.ink,
                }}
              >
                {Math.round(w1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Bar 2 — Advanced Economies (Single FT Crimson Accent) */}
        <div style={{ position: "relative", marginBottom: 18 }}>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 28,
              fontWeight: 700,
              color: pal.ink,
              marginBottom: 12,
            }}
          >
            Advanced economies (US, EU, UK, Japan)
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ flex: 1, height: 68, position: "relative" }}>
              <div
                style={{
                  width: `${w2.toFixed(2)}%`,
                  height: "100%",
                  backgroundColor: pal.accent,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: `calc(${w2.toFixed(2)}% + 18px)`,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontFamily: FONT_SERIF,
                  fontSize: 58,
                  fontWeight: 900,
                  color: pal.accent,
                }}
              >
                {Math.round(w2)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Clean pull-quote rule (NO glowing pill box!) */}
      <div
        style={{
          opacity: phase3,
          borderLeft: `4px solid ${pal.accent}`,
          paddingLeft: 24,
          paddingTop: 4,
          paddingBottom: 4,
        }}
      >
        <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 32, color: pal.ink }}>
          &ldquo;AI will hit the global labor market like a tsunami.&rdquo;
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: pal.muted, marginTop: 4 }}>
          KRISTALINA GEORGIEVA · IMF MANAGING DIRECTOR
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. ADP Payroll Divergence — Print Line Chart with Direct Endpoint Labels   */
/* -------------------------------------------------------------------------- */

const AdpDivergenceView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
}> = ({ pal, phase1, phase2, phase3 }) => {
  const steadyPath = "M 100 165 L 400 158 L 720 152 L 1060 144 L 1320 136";
  const dropPath = "M 100 165 L 400 185 L 720 245 L 1020 322 L 1320 390";
  const len = 1400;
  const steadyReveal = easeInOutCubic(phase1);
  const dropReveal = easeInOutCubic(clamp01(phase1 * 0.35 + phase2 * 0.85));

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <svg width="100%" height="500" viewBox="0 0 1640 500">
        {/* Clean hairline horizontal rules only */}
        {[
          { y: 165, label: "0%", bold: true },
          { y: 240, label: "-5%" },
          { y: 315, label: "-10%" },
          { y: 390, label: "-19%" },
        ].map((g) => (
          <g key={g.label}>
            <line
              x1={92}
              y1={g.y}
              x2={1340}
              y2={g.y}
              stroke={g.bold ? pal.ink : pal.grid}
              strokeWidth={g.bold ? 2.2 : 1.2}
            />
            <text
              x={74}
              y={g.y + 6}
              textAnchor="end"
              fill={g.label === "-19%" ? pal.accent : pal.muted}
              fontFamily={FONT_MONO}
              fontSize={20}
              fontWeight={g.bold || g.label === "-19%" ? 800 : 600}
            >
              {g.label}
            </text>
          </g>
        ))}

        {/* X-axis period labels */}
        {[
          { x: 100, t: "2022" },
          { x: 400, t: "2023" },
          { x: 720, t: "2024" },
          { x: 1020, t: "2025" },
          { x: 1320, t: "AUG 2026" },
        ].map((x) => (
          <text
            key={x.t}
            x={x.x}
            y={462}
            textAnchor="middle"
            fill={pal.muted}
            fontFamily={FONT_MONO}
            fontSize={19}
            fontWeight={700}
          >
            {x.t}
          </text>
        ))}

        {/* Shaded divergence gap */}
        {phase2 > 0.25 && (
          <path
            d="M 100 165 L 400 158 L 720 152 L 1060 144 L 1320 136 L 1320 390 L 1020 322 L 720 245 L 400 185 Z"
            fill={pal.accentSoft}
            opacity={clamp01((phase2 - 0.25) * 1.4)}
          />
        )}

        {/* Muted Series A — Ages 30–49 */}
        <path
          d={steadyPath}
          fill="none"
          stroke={pal.secondary}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={(1 - steadyReveal) * len}
        />

        {/* Hero Series B — Ages 22–25 Exposed (Single Crimson Accent) */}
        <path
          d={dropPath}
          fill="none"
          stroke={pal.accent}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={(1 - dropReveal) * len}
        />

        {/* Direct Endpoint Labels (NO separate legend box!) */}
        {steadyReveal > 0.7 && (
          <g opacity={clamp01((steadyReveal - 0.7) * 3.3)}>
            <circle cx={1320} cy={136} r={7} fill={pal.secondary} />
            <text x={1346} y={132} fill={pal.ink} fontFamily={FONT_BODY} fontSize={26} fontWeight={700}>
              Ages 30–49
            </text>
            <text x={1346} y={162} fill={pal.muted} fontFamily={FONT_MONO} fontSize={20} fontWeight={700}>
              Steady / growing
            </text>
          </g>
        )}

        {phase2 > 0.35 && (
          <g opacity={clamp01((phase2 - 0.35) * 2.5)}>
            <circle cx={1020} cy={322} r={8} fill={pal.accent} />
            <text x={968} y={362} textAnchor="middle" fill={pal.accent} fontFamily={FONT_MONO} fontSize={21} fontWeight={800}>
              -15% (prior yr)
            </text>
          </g>
        )}

        {phase3 > 0.12 && (
          <g opacity={clamp01(phase3 * 1.8)}>
            <circle cx={1320} cy={390} r={10} fill={pal.accent} stroke={pal.bg} strokeWidth={3} />
            <text x={1346} y={386} fill={pal.accent} fontFamily={FONT_SERIF} fontSize={46} fontWeight={900}>
              -19%
            </text>
            <text x={1346} y={416} fill={pal.ink} fontFamily={FONT_BODY} fontSize={22} fontWeight={700}>
              Ages 22–25 (AI-exposed)
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. METR Exponential Task Horizon — Matte Charcoal Editorial Curve          */
/* -------------------------------------------------------------------------- */

const MetrExponentialView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
  highlightMode: "part1" | "part2" | "full";
}> = ({ pal, phase1, phase2, phase3, highlightMode }) => {
  const curvePath = "M 110 410 C 420 406, 700 388, 920 322 C 1090 270, 1210 155, 1330 56";
  const curveLen = 1520;
  const drawProg =
    highlightMode === "part1"
      ? phase1 * 0.65 + phase2 * 0.35
      : clamp01(0.42 + phase1 * 0.38 + phase2 * 0.25);

  const doublingDays = Math.round(
    interpolate(phase2, [0, 1], [210, 89], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.45fr 0.55fr", gap: 48, alignItems: "center" }}>
      <svg width="100%" height="500" viewBox="0 0 1440 500">
        {[
          { y: 410, label: "5 min" },
          { y: 295, label: "1 hr" },
          { y: 175, label: "3.5 hr" },
          { y: 56, label: "5+ hr", hero: true },
        ].map((g) => (
          <g key={g.label}>
            <line
              x1={105}
              y1={g.y}
              x2={1360}
              y2={g.y}
              stroke={g.label === "5 min" ? pal.rule : pal.grid}
              strokeWidth={g.label === "5 min" ? 2 : 1.2}
            />
            <text
              x={88}
              y={g.y + 6}
              textAnchor="end"
              fill={g.hero ? pal.accent : pal.muted}
              fontFamily={FONT_MONO}
              fontSize={20}
              fontWeight={g.hero ? 900 : 600}
            >
              {g.label}
            </text>
          </g>
        ))}

        {/* Human straight-line intuition baseline */}
        <line
          x1={110}
          y1={410}
          x2={1330}
          y2={315}
          stroke={pal.secondary}
          strokeWidth={2.5}
          strokeDasharray="10 10"
        />
        <text x={1125} y={302} fill={pal.muted} fontFamily={FONT_MONO} fontSize={18} fontWeight={600}>
          Linear expectation
        </text>

        {/* Exponential Curve (single matte ochre accent) */}
        <path
          d={curvePath}
          fill="none"
          stroke={pal.accent}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={curveLen}
          strokeDashoffset={(1 - drawProg) * curveLen}
        />

        {/* Milestone points */}
        <circle cx={380} cy={406} r={8} fill={pal.ink} />
        <text x={380} y={452} textAnchor="middle" fill={pal.muted} fontFamily={FONT_MONO} fontSize={19} fontWeight={700}>
          2023 · GPT-4 (4–5m)
        </text>

        {drawProg > 0.55 && (
          <g>
            <circle cx={1120} cy={220} r={9} fill={pal.accent} />
            <text x={1092} y={200} textAnchor="end" fill={pal.ink} fontFamily={FONT_MONO} fontSize={21} fontWeight={800}>
              Late 2025 · 3.5 hr
            </text>
          </g>
        )}

        {drawProg > 0.85 && (
          <g>
            <circle cx={1330} cy={56} r={11} fill={pal.accent} stroke={pal.bg} strokeWidth={3} />
            <text x={1305} y={42} textAnchor="end" fill={pal.ink} fontFamily={FONT_SERIF} fontSize={40} fontWeight={900}>
              2026 · 5+ hours
            </text>
          </g>
        )}
      </svg>

      {/* Clean unboxed typographic callout column (NO glowing red card!) */}
      <div
        style={{
          borderLeft: `3px solid ${pal.accent}`,
          paddingLeft: 32,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 800, letterSpacing: "0.14em", color: pal.accent }}>
          DOUBLING TIME
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 112, fontWeight: 900, color: pal.ink, lineHeight: 0.9 }}>
          {doublingDays}
          <span style={{ fontSize: 38, color: pal.muted, marginLeft: 8, fontFamily: FONT_MONO }}>DAYS</span>
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 23, color: pal.muted, lineHeight: 1.4 }}>
          Shrank from <strong style={{ color: pal.ink }}>~7 months</strong> (2019–2025) down to{" "}
          <strong style={{ color: pal.accent }}>~89 days</strong> since 2024.
        </div>
        <div
          style={{
            marginTop: 8,
            paddingTop: 14,
            borderTop: `1px solid ${pal.grid}`,
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 700,
            color: pal.ink,
            opacity: clamp01(0.35 + phase3 * 0.65),
          }}
        >
          50% success threshold · multi-step software tasks
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Fact-Check Ledger — Honest ✓ / ✗ Journalistic Table (ZERO Fake Bars!)   */
/* -------------------------------------------------------------------------- */

const FactCheckLedgerView: React.FC<{
  pal: EditorialPalette;
  mode: "miss" | "hit";
  phase1: number;
  phase2: number;
  phase3: number;
}> = ({ pal, mode, phase1, phase2, phase3 }) => {
  const rows =
    mode === "miss"
      ? [
          {
            claim: "US stock market +30% surge",
            forecast: "+30% spike",
            actual: "Single-digit normal gains",
            verdict: "MISS",
            prog: phase1,
          },
          {
            claim: "10,000 protesters in Washington",
            forecast: "10,000 march",
            actual: "Did not happen on cue",
            verdict: "MISS",
            prog: phase2,
          },
          {
            claim: "China formal state lab merger",
            forecast: "Rigid merger",
            actual: "No formal merger on schedule",
            verdict: "MISS",
            prog: phase3,
          },
        ]
      : [
          {
            claim: "Autonomous coding agents wave",
            forecast: "Major breakout",
            actual: "Shipped across frontier labs",
            verdict: "HIT",
            prog: phase1,
          },
          {
            claim: "Grid power & cyber capabilities",
            forecast: "Sharp climb",
            actual: "Tracked forecast closely",
            verdict: "HIT",
            prog: phase2,
          },
          {
            claim: "Top frontier lab revenue (2026)",
            forecast: "$35B / yr",
            actual: "$50B+ annualized",
            verdict: "EXCEEDED",
            prog: phase3,
          },
        ];

  const vColor = mode === "miss" ? "#EF4444" : "#22C55E";
  const sym = mode === "miss" ? "✗" : "✓";

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
      {/* Editorial Table Column Headers */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.45fr 0.6fr 1.05fr 0.62fr",
          gap: 24,
          paddingBottom: 14,
          borderBottom: `2px solid ${pal.rule}`,
          fontFamily: FONT_MONO,
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: "0.14em",
          color: pal.muted,
          textTransform: "uppercase",
        }}
      >
        <span>Scenario Claim (Apr 2025)</span>
        <span>Forecast</span>
        <span>Observed (Late 2026)</span>
        <span style={{ textAlign: "right" }}>Status</span>
      </div>

      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            display: "grid",
            gridTemplateColumns: "1.45fr 0.6fr 1.05fr 0.62fr",
            gap: 24,
            alignItems: "center",
            padding: "36px 0",
            borderBottom: `1px solid ${pal.grid}`,
            opacity: clamp01(0.2 + r.prog * 0.8),
            transform: `translateY(${((1 - r.prog) * 14).toFixed(1)}px)`,
          }}
        >
          <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: pal.ink }}>
            {r.claim}
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: pal.muted }}>
            {r.forecast}
          </span>
          <span style={{ fontFamily: FONT_BODY, fontSize: 25, fontWeight: 700, color: pal.ink }}>
            {r.actual}
          </span>
          <span
            style={{
              textAlign: "right",
              fontFamily: FONT_CONDENSED,
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: "0.06em",
              color: vColor,
              whiteSpace: "nowrap",
            }}
          >
            {sym} {r.verdict}
          </span>
        </div>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Wharton Field Study — Real Zero-Baseline Vertical Bar Chart (-17%!)     */
/* -------------------------------------------------------------------------- */

const WhartonBarsView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
  highlightMode: "part1" | "part2" | "full";
}> = ({ pal, phase1, phase2, phase3, highlightMode }) => {
  const showCoach = highlightMode !== "part1";
  const baseZeroY = 368; // Crisp 0% baseline axis with generous room below for -17% + group label!
  const pxPerPct = 2.08; // +127% -> 264px up (y=104); -17% -> 35px down (y=403)

  const groups = [
    {
      label: "No AI (Control)",
      sub: "Textbook study only",
      practice: 0,
      exam: 0,
      pProg: phase1,
      eProg: phase1,
      color: pal.secondary,
      x: 240,
      visible: true,
    },
    {
      label: "Plain ChatGPT",
      sub: "Instant final answers",
      practice: 48,
      exam: -17,
      pProg: phase1,
      eProg: phase2,
      color: pal.accent,
      x: 690,
      visible: true,
    },
    {
      label: "AI Coach (Hints)",
      sub: "Step-by-step guidance",
      practice: 127,
      exam: 0,
      pProg: highlightMode === "full" ? phase2 : phase1,
      eProg: highlightMode === "full" ? phase3 : phase2,
      color: pal.positive,
      x: 1140,
      visible: showCoach,
    },
  ];

  const barW = 104;

  return (
    <div style={{ width: "100%" }}>
      <svg width="100%" height="536" viewBox="0 0 1560 540">
        {/* Hairline Y-axis ticks */}
        {[120, 80, 40, 0, -20].map((v) => {
          const y = baseZeroY - v * pxPerPct;
          return (
            <g key={v}>
              <line
                x1={110}
                y1={y}
                x2={1460}
                y2={y}
                stroke={v === 0 ? pal.ink : pal.grid}
                strokeWidth={v === 0 ? 2.6 : 1.2}
              />
              <text
                x={92}
                y={y + 6}
                textAnchor="end"
                fill={v < 0 ? pal.accent : pal.muted}
                fontFamily={FONT_MONO}
                fontSize={19}
                fontWeight={v === 0 ? 800 : 600}
              >
                {v > 0 ? `+${v}%` : `${v}%`}
              </text>
            </g>
          );
        })}

        {/* Legend (top-right, well above +127% peak!) */}
        <g transform="translate(1060, 14)">
          <rect x={0} y={0} width={18} height={18} fill={pal.secondary} opacity={0.45} />
          <text x={28} y={15} fill={pal.ink} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
            PRACTICE SCORE
          </text>
          <rect x={210} y={0} width={18} height={18} fill={pal.accent} />
          <text x={238} y={15} fill={pal.ink} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
            REAL EXAM
          </text>
        </g>

        {groups
          .filter((g) => g.visible)
          .map((g, idx) => {
            const pVal = g.practice * g.pProg;
            const eVal = g.exam * g.eProg;
            const pH = Math.max(g.practice === 0 ? 4 : 0, Math.abs(pVal) * pxPerPct);
            const eH = Math.max(g.exam === 0 ? 4 : 0, Math.abs(eVal) * pxPerPct);
            const pY = pVal >= 0 ? baseZeroY - pH : baseZeroY;
            const eY = eVal >= 0 ? baseZeroY - eH : baseZeroY;

            return (
              <g key={idx}>
                {/* Practice Bar (muted fill) */}
                <rect x={g.x} y={pY} width={barW} height={pH} fill={g.color} opacity={0.42} />
                <text
                  x={g.x + barW / 2}
                  y={pY - 12}
                  textAnchor="middle"
                  fill={pal.ink}
                  fontFamily={FONT_SERIF}
                  fontSize={34}
                  fontWeight={900}
                >
                  {g.practice === 0 ? "0%" : `+${Math.round(pVal)}%`}
                </text>

                {/* Real Exam Bar (solid high-contrast ink) */}
                <rect x={g.x + barW + 18} y={eY} width={barW} height={eH} fill={g.color} />
                <text
                  x={g.x + barW + 18 + barW / 2}
                  y={eVal < 0 ? eY + eH + 34 : eY - 12}
                  textAnchor="middle"
                  fill={eVal < 0 ? pal.accent : g.exam === 0 && g.label.includes("Coach") ? pal.positive : pal.ink}
                  fontFamily={FONT_SERIF}
                  fontSize={34}
                  fontWeight={900}
                >
                  {g.exam < 0 ? `${Math.round(eVal)}%` : "0% drop"}
                </text>

                {/* Group Label (safely below -17% readout!) */}
                <text
                  x={g.x + barW + 9}
                  y={490}
                  textAnchor="middle"
                  fill={pal.ink}
                  fontFamily={FONT_BODY}
                  fontSize={24}
                  fontWeight={800}
                >
                  {g.label}
                </text>
                <text
                  x={g.x + barW + 9}
                  y={516}
                  textAnchor="middle"
                  fill={pal.muted}
                  fontFamily={FONT_MONO}
                  fontSize={16}
                  fontWeight={600}
                >
                  {g.sub}
                </text>
              </g>
            );
          })}
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Corporate AI Failures — Flat Matte Archival Donut (ZERO Neon Glow!)     */
/* -------------------------------------------------------------------------- */

const BusinessDonutView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
}> = ({ pal, phase1, phase2, phase3 }) => {
  const r = 152;
  const c = 2 * Math.PI * r;
  const pct = Math.round(77 * phase1);
  const dash = c * (0.77 * phase1);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "0.75fr 1.25fr", gap: 56, alignItems: "center" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <svg width={380} height={380} viewBox="0 0 380 380">
          <circle cx={190} cy={190} r={r} fill="none" stroke={pal.grid} strokeWidth={36} />
          <circle
            cx={190}
            cy={190}
            r={r}
            fill="none"
            stroke={pal.accent}
            strokeWidth={36}
            strokeLinecap="butt"
            strokeDasharray={`${dash.toFixed(1)} ${c.toFixed(1)}`}
            transform="rotate(-90 190 190)"
          />
          <text
            x={190}
            y={192}
            textAnchor="middle"
            fill={pal.ink}
            fontFamily={FONT_SERIF}
            fontSize={96}
            fontWeight={900}
          >
            {pct}%
          </text>
          <text
            x={190}
            y={236}
            textAnchor="middle"
            fill={pal.muted}
            fontFamily={FONT_MONO}
            fontSize={17}
            fontWeight={800}
            letterSpacing="0.08em"
          >
            DATA &amp; WORKFLOW
          </text>
        </svg>
      </div>

      {/* Crisp hairline-separated editorial list (NO rounded neon boxes!) */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        {[
          {
            k: "01 · ROOT CAUSE",
            t: "77% stem from messy data & broken workflows",
            d: "Failures rarely come from the AI model itself.",
            color: pal.accent,
            op: clamp01(0.25 + phase1 * 0.75),
          },
          {
            k: "02 · FIRST MOVE",
            t: "Fix one boring bottleneck first",
            d: "Invoices, bookkeeping checks, and routine customer triage.",
            color: pal.ink,
            op: phase2,
          },
          {
            k: "03 · GUARDRAIL",
            t: "Keep humans over money & client trust",
            d: "Software executes; humans sign off on accountability.",
            color: pal.positive,
            op: phase3,
          },
        ].map((row, idx) => (
          <div
            key={idx}
            style={{
              padding: "24px 0",
              borderBottom: idx < 2 ? `1px solid ${pal.grid}` : "none",
              opacity: row.op,
              transform: `translateY(${((1 - row.op) * 10).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, letterSpacing: "0.14em", color: row.color }}>
              {row.k}
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 800, color: pal.ink, marginTop: 4 }}>
              {row.t}
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: pal.muted, marginTop: 4 }}>
              {row.d}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

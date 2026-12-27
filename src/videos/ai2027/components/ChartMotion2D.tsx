import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  FONT_SERIF,
  HighlightMark,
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
  /** Optional 3 claim-matched MP4 clips for split-screen fact-check audits (Dhruv 16:24 style) */
  evidenceVideoClips?: string[];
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
  // Light warm archival paper for IMF, ADP, METR (Epoch AI / Our World in Data style!), Wharton, Business!
  // Dark slate editorial only for Fact-Check MISS/HIT dramatic audits.
  const isDark = variant === "factcheck-miss" || variant === "factcheck-hit";
  if (isDark) {
    const isHit = variant === "factcheck-hit";
    return {
      isDark: true,
      bg: "#0F1217",
      ink: "#F6F3EC",
      muted: "#A6AEBC",
      rule: "rgba(246, 243, 236, 0.30)",
      grid: "rgba(246, 243, 236, 0.14)",
      accent: isHit ? "#22C55E" : "#E11D48",
      accentSoft: isHit ? "rgba(34,197,94,0.16)" : "rgba(225,29,72,0.15)",
      secondary: "#64748B",
      positive: "#22C55E",
    };
  }
  return {
    isDark: false,
    bg: "#F6F3EC",
    ink: "#14161A",
    muted: "#57534E",
    rule: "rgba(20, 22, 26, 0.38)",
    grid: "rgba(20, 22, 26, 0.13)",
    accent: variant === "business-donut" ? "#B45309" : variant === "metr-exponential" ? "#C2410C" : "#B91C1C",
    accentSoft: variant === "metr-exponential" ? "rgba(194, 65, 12, 0.11)" : "rgba(185, 28, 28, 0.10)",
    secondary: "#5B6472",
    positive: "#15803D",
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
      return "SOURCE: METR Autonomous Task Time Horizon Benchmark (2019–2026)";
    case "factcheck-miss":
    case "factcheck-hit":
      return "SOURCE: AI 2027 Scenario (Apr 2025) vs. Observed Late-2026 Outcomes";
    case "wharton-bars":
      return "SOURCE: Bastani et al., PNAS · Wharton Field Study (~1,000 Students)";
    case "business-donut":
      return "SOURCE: Stanford Business AI Deployment Review";
  }
};

/** Cubic polyline interpolation + point sampler for live traveling dot markers */
const samplePolyline = (
  pts: Array<[number, number]>,
  frac: number,
): { x: number; y: number; pathD: string } => {
  const f = clamp01(frac);
  if (pts.length === 0) return { x: 0, y: 0, pathD: "" };
  const segLens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segLens.push(d);
    total += d;
  }
  const target = total * f;
  let acc = 0;
  let curX = pts[0][0];
  let curY = pts[0][1];
  let pathD = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const sl = segLens[i - 1];
    if (acc + sl <= target) {
      pathD += ` L ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
      curX = pts[i][0];
      curY = pts[i][1];
      acc += sl;
    } else {
      const rem = sl > 0 ? (target - acc) / sl : 0;
      curX = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * rem;
      curY = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * rem;
      pathD += ` L ${curX.toFixed(1)} ${curY.toFixed(1)}`;
      break;
    }
  }
  return { x: curX, y: curY, pathD };
};

/** Smooth Catmull-Rom spline SVG path through 2D data points (true data-viz curve!) */
const catmullRomPath = (pts: Array<[number, number]>, tension = 0.28): string => {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) * tension * 0.5;
    const c1y = p1[1] + (p2[1] - p0[1]) * tension * 0.5;
    const c2x = p2[0] - (p3[0] - p1[0]) * tension * 0.5;
    const c2y = p2[1] - (p3[1] - p1[1]) * tension * 0.5;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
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
  evidenceVideoClips,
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
  const isFactCheckSplit =
    (variant === "factcheck-miss" || variant === "factcheck-hit") &&
    evidenceVideoClips &&
    evidenceVideoClips.length > 0;

  const headSnap = springSnap(localFrame, 0, fps, { damping: 20, stiffness: 260 });

  // Progressive scaffolded phases aligned with narration
  const phase1 = 0.22 + 0.78 * easeOutCubic(seg(localFrame, 0, Math.max(38, s1)));
  const phase2 = easeOutCubic(seg(localFrame, s1, Math.max(s1 + 32, s2)));
  const phase3 = easeOutCubic(seg(localFrame, s2, Math.max(s2 + 28, safeDur - 12)));

  // Automatic 2.0-2.3s full-bleed cinema proof cutaway (skip on split-screen fact-checks which ALREADY play live MP4!)
  const proofStart = Math.round(safeDur * 0.61);
  const proofEnd = Math.min(safeDur - 48, proofStart + Math.round(Math.min(132, safeDur * 0.19)));
  const canProofCut =
    !hasPip &&
    !isFactCheckSplit &&
    safeDur >= 360 &&
    Boolean(backdropVideoSrc || (backdropImageSrc && backdropImageSrc !== "ai2027/img/dark_grid_bg.jpg"));
  const inProofCut = canProofCut && localFrame >= proofStart && localFrame < proofEnd;
  const proofDur = Math.max(1, proofEnd - proofStart);
  const proofLocal = Math.max(0, localFrame - proofStart);

  // Subtle camera motion pushing into active data
  const drift = continuousDrift(localFrame, safeDur, {
    scaleFrom: 1.0,
    scaleTo: 1.028,
    xFrom: -4,
    xTo: 6,
    yFrom: 3,
    yTo: -3,
  });
  const stage2Zoom =
    variant === "adp-divergence" || variant === "metr-exponential"
      ? easeInOutCubic(seg(localFrame, s1, Math.max(s1 + 42, proofStart - 10))) *
        (1 - easeInOutCubic(seg(localFrame, proofEnd, proofEnd + 18))) *
        0.024
      : easeInOutCubic(seg(localFrame, s1, s1 + 42)) * 0.015;

  const enterT = easeOutCubic(seg(localFrame, 0, 8));
  const enterBlur = (1 - enterT) * 2.5;

  // Dedicated Dhruv 16:24 Split-Screen Evidence Audit for Fact-Check MISS / HIT!
  if (isFactCheckSplit) {
    return (
      <FactCheckSplitAudit
        beat={beat}
        localFrame={localFrame}
        durationFrames={safeDur}
        s1={s1}
        s2={s2}
        mode={variant === "factcheck-hit" ? "hit" : "miss"}
        kicker={kicker}
        title={title}
        evidenceVideoClips={evidenceVideoClips!}
      />
    );
  }

  // Full-bleed cinema proof cutaway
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
      {/* Subtle archival paper texture */}
      <Img
        src={staticFile("ai2027/img/paper_tex.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: pal.isDark ? 0.08 : 0.24,
          mixBlendMode: pal.isDark ? "screen" : "multiply",
          pointerEvents: "none",
        }}
      />

      {/* Restrained editorial vignette */}
      <AbsoluteFill
        style={{
          background: pal.isDark
            ? "radial-gradient(ellipse 96% 92% at 50% 48%, rgba(255,255,255,0.0) 58%, rgba(0,0,0,0.42) 100%)"
            : "radial-gradient(ellipse 96% 92% at 50% 48%, rgba(255,255,255,0.0) 64%, rgba(62,48,32,0.12) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top accent bar (classic FT / Economist print signature) */}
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

      <AbsoluteFill
        style={{
          padding: hasPip ? "92px 590px 64px 76px" : "92px 76px 64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: clamp01(0.78 + headSnap * 0.22),
          transform: `translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0) scale(${(drift.scale + stage2Zoom).toFixed(4)})`,
          transformOrigin: "center center",
        }}
      >
        {/* Editorial Serif Takeaway Header */}
        <div
          style={{
            paddingBottom: 16,
            borderBottom: `1.5px solid ${pal.rule}`,
            paddingRight:
              !hasPip && (variant === "factcheck-miss" || variant === "factcheck-hit") ? 580 : undefined,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: "0.18em",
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
              fontSize: hasPip ? 52 : 58,
              fontWeight: 900,
              lineHeight: 1.05,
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
                fontSize: hasPip ? 21 : 24,
                fontWeight: 500,
                color: pal.muted,
                marginTop: 7,
                maxWidth: 1380,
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
            padding: "16px 0",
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
          <span style={{ opacity: 0.72 }}>PRIMARY DATA DESK</span>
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
/* 0. Dhruv 16:24 Split-Screen Evidence Audit (Paper Highlight + Live Video)  */
/* -------------------------------------------------------------------------- */

const FactCheckSplitAudit: React.FC<{
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  s1: number;
  s2: number;
  mode: "miss" | "hit";
  kicker: string;
  title: string;
  evidenceVideoClips: string[];
}> = ({ beat, localFrame, durationFrames, s1, s2, mode, kicker, title, evidenceVideoClips }) => {
  const { fps } = useVideoConfig();
  const isHit = mode === "hit";
  const accent = isHit ? "#22C55E" : "#E11D48";

  const claims = isHit
    ? [
        {
          id: "01",
          heading: "Autonomous coding agents",
          forecast: "Major breakout wave by 2026",
          actual: "Shipped across every frontier lab",
          tag: "HIT · ON CUE",
        },
        {
          id: "02",
          heading: "AI power & cyber demand",
          forecast: "Steep climb in grid & cyber capability",
          actual: "Tracked forecast almost linearly",
          tag: "HIT · TRACKED",
        },
        {
          id: "03",
          heading: "Leading lab revenue (2026)",
          forecast: "$35B annualized run-rate",
          actual: "Surged past $50B+ annualized",
          tag: "EXCEEDED",
        },
      ]
    : [
        {
          id: "01",
          heading: "US stock market +30% surge",
          forecast: "+30% explosive rally in 2026",
          actual: "Normal single-digit range, no surge",
          tag: "MISS",
        },
        {
          id: "02",
          heading: "10,000 protesters in D.C.",
          forecast: "Mass anti-AI job march on schedule",
          actual: "Did not materialize on cue",
          tag: "MISS",
        },
        {
          id: "03",
          heading: "China formal lab merger",
          forecast: "State nationalization & merger",
          actual: "No formal merger on timeline",
          tag: "MISS",
        },
      ];

  let activeIdx = 0;
  if (localFrame >= s2) activeIdx = 2;
  else if (localFrame >= s1) activeIdx = 1;

  const segStart = activeIdx === 0 ? 0 : activeIdx === 1 ? s1 : s2;
  const segEnd = activeIdx === 0 ? s1 : activeIdx === 1 ? s2 : durationFrames;
  const segDur = Math.max(1, segEnd - segStart);
  const segLocal = Math.max(0, localFrame - segStart);
  const hlProg = easeOutCubic(seg(segLocal, 6, Math.min(40, segDur * 0.55)));
  const markProg = easeOutCubic(seg(segLocal, 14, 38));
  const vidSrc = evidenceVideoClips[Math.min(evidenceVideoClips.length - 1, activeIdx)];
  const vidDrift = continuousDrift(segLocal, segDur, { scaleFrom: 1.02, scaleTo: 1.10 });
  const cardSnap = springSnap(segLocal, 0, fps, { damping: 18, stiffness: 230 });

  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", backgroundColor: "#0A0C10", overflow: "hidden" }} data-beat-id={beat.id}>
      {/* LEFT 54%: Warm Archival Editorial Evidence Report */}
      <div
        style={{
          width: "54%",
          height: "100%",
          backgroundColor: "#F6F3EC",
          position: "relative",
          padding: "64px 66px 52px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile("ai2027/img/paper_tex.jpg")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.28,
            mixBlendMode: "multiply",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ height: 5, backgroundColor: accent, marginBottom: 22 }} />
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: isHit ? "#15803D" : "#B91C1C",
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 48,
              fontWeight: 900,
              lineHeight: 1.06,
              color: "#14161A",
              marginTop: 8,
            }}
          >
            {title}
          </div>
        </div>

        {/* 3 Claim Stack — Active claim pops & highlights in warm yellow */}
        <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 22 }}>
          {claims.map((c, idx) => {
            const isActive = idx === activeIdx;
            const past = idx < activeIdx;
            return (
              <div
                key={c.id}
                style={{
                  padding: "20px 24px",
                  borderLeft: `5px solid ${isActive ? accent : past ? "rgba(20,22,26,0.35)" : "rgba(20,22,26,0.14)"}`,
                  backgroundColor: isActive ? "rgba(255,255,255,0.72)" : "transparent",
                  opacity: isActive ? 1 : past ? 0.56 : 0.34,
                  transform: isActive ? `translateX(${((1 - cardSnap) * 14).toFixed(1)}px)` : "none",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: "#57534E" }}>
                    {c.id} · FORECAST: {c.forecast}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_CONDENSED,
                      fontSize: 22,
                      fontWeight: 900,
                      color: isHit ? "#15803D" : "#B91C1C",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {isHit ? "✓" : "✗"} {c.tag}
                  </span>
                </div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 800, color: "#14161A", marginTop: 4 }}>
                  {c.heading}
                </div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 600, color: "#27272A", marginTop: 6 }}>
                  {isActive ? (
                    <HighlightMark progress={hlProg} color={COLORS.highlightYellow}>
                      <span style={{ padding: "0 4px", color: "#14161A" }}>{c.actual}</span>
                    </HighlightMark>
                  ) : (
                    c.actual
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            borderTop: "1px solid rgba(20,22,26,0.18)",
            paddingTop: 12,
            fontFamily: FONT_MONO,
            fontSize: 14,
            fontWeight: 700,
            color: "#57534E",
          }}
        >
          SOURCE: AI 2027 SCENARIO (APR 2025) VS. OBSERVED LATE-2026
        </div>
      </div>

      {/* Crisp hairline separator */}
      <div style={{ width: 4, backgroundColor: accent, zIndex: 10 }} />

      {/* RIGHT 46%: Live Full-Height Moving Evidence Footage + Crisp Drawn ✓ / ✗ */}
      <div style={{ width: "46%", height: "100%", position: "relative", overflow: "hidden", backgroundColor: "#07090D" }}>
        <div style={{ position: "absolute", inset: -24, transform: `scale(${vidDrift.scale.toFixed(4)})` }}>
          <LoopingVideoClip
            key={`${beat.id}-ev-${activeIdx}-${vidSrc}`}
            src={vidSrc}
            startLocal={segStart}
            durationFrames={segDur}
            style={{ filter: "brightness(0.76) contrast(1.08) saturate(1.05)" }}
          />
        </div>
        <AbsoluteFill
          style={{
            background: "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.62) 100%)",
          }}
        />
        {/* Crisp bold white/tinted SVG Check or X drawn directly over live footage */}
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={210} height={210} viewBox="0 0 210 210">
            <circle
              cx={105}
              cy={105}
              r={92}
              fill="rgba(0,0,0,0.38)"
              stroke={accent}
              strokeWidth={6}
              strokeDasharray={578}
              strokeDashoffset={(1 - markProg) * 578}
              transform="rotate(-90 105 105)"
            />
            {isHit ? (
              <path
                d="M 56 108 L 90 142 L 154 72"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={14}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={180}
                strokeDashoffset={(1 - markProg) * 180}
              />
            ) : (
              <>
                <line
                  x1={66}
                  y1={66}
                  x2={144}
                  y2={144}
                  stroke="#FFFFFF"
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeDasharray={120}
                  strokeDashoffset={(1 - markProg) * 120}
                />
                <line
                  x1={144}
                  y1={66}
                  x2={66}
                  y2={144}
                  stroke="#FFFFFF"
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeDasharray={120}
                  strokeDashoffset={(1 - markProg) * 120}
                />
              </>
            )}
          </svg>
        </AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: 36,
            bottom: 36,
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: "#FFFFFF",
            textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          }}
        >
          CLAIM {claims[activeIdx].id} OF 03 · {claims[activeIdx].heading.toUpperCase()}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. IMF Split Exposure — Crisp Fixed 0–100% Editorial Horizontal Axis       */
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
    <div style={{ display: "flex", flexDirection: "column", gap: 44, position: "relative" }}>
      <div style={{ position: "relative", paddingTop: 14, paddingBottom: 16, marginLeft: 10, marginRight: 20 }}>
        {/* Grid ticks — 0% label placed cleanly BELOW the vertical rule (ZERO stroke collision!) */}
        <div style={{ position: "absolute", inset: "0 0 0 0", pointerEvents: "none" }}>
          {ticks.map((t) => (
            <div
              key={t}
              style={{
                position: "absolute",
                left: `${t}%`,
                top: 0,
                bottom: 0,
                borderLeft: t === 0 ? `2.5px solid ${pal.ink}` : `1px solid ${pal.grid}`,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: "calc(100% + 10px)",
                  left: 0,
                  transform: t === 0 ? "translateX(-15%)" : "translateX(-50%)",
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: t === 0 ? 800 : 700,
                  color: t === 0 ? pal.ink : pal.muted,
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                }}
              >
                {t}%
              </span>
            </div>
          ))}
        </div>

        {/* Bar 1 — Global Workforce */}
        <div style={{ position: "relative", marginBottom: 42, paddingTop: 8 }}>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 27,
              fontWeight: 700,
              color: pal.ink,
              marginBottom: 10,
            }}
          >
            Global workforce exposed to AI
          </div>
          <div style={{ height: 64, position: "relative" }}>
            <div style={{ width: `${w1.toFixed(2)}%`, height: "100%", backgroundColor: pal.secondary }} />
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
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {Math.round(w1)}%
            </span>
          </div>
        </div>

        {/* Bar 2 — Advanced Economies */}
        <div style={{ position: "relative", marginBottom: 8 }}>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 27,
              fontWeight: 700,
              color: pal.ink,
              marginBottom: 10,
            }}
          >
            Advanced economies (US, EU, UK, Japan)
          </div>
          <div style={{ height: 64, position: "relative" }}>
            <div style={{ width: `${w2.toFixed(2)}%`, height: "100%", backgroundColor: pal.accent }} />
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
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {Math.round(w2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Clean pull-quote rule */}
      <div
        style={{
          marginTop: 18,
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
/* 2. ADP Payroll Divergence — Smooth Live-Pen Spline + Tracking Tip Badge    */
/* -------------------------------------------------------------------------- */

const AdpDivergenceView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
}> = ({ pal, phase1, phase2, phase3 }) => {
  const steadyPts: Array<[number, number]> = [
    [100, 165], [270, 162], [440, 159], [620, 154], [800, 150], [980, 146], [1160, 140], [1320, 134],
  ];
  const dropPts: Array<[number, number]> = [
    [100, 165], [270, 168], [440, 184], [620, 218], [800, 266], [980, 316], [1160, 358], [1320, 390],
  ];

  const steadyReveal = easeInOutCubic(phase1);
  const dropReveal = easeInOutCubic(clamp01(phase1 * 0.25 + phase2 * 0.85));
  const sDraw = samplePolyline(steadyPts, steadyReveal);
  const dDraw = samplePolyline(dropPts, dropReveal);
  const livePct = Math.round(interpolate(dropReveal, [0, 1], [0, -19]));

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <svg width="100%" height="500" viewBox="0 0 1660 500">
        <defs>
          <pattern id="adp-hatch" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="12" stroke={pal.accent} strokeOpacity="0.16" strokeWidth="2.5" />
          </pattern>
        </defs>

        {/* Horizontal hairline rules */}
        {[
          { y: 165, label: "0%", bold: true },
          { y: 240, label: "-5%" },
          { y: 315, label: "-10%" },
          { y: 390, label: "-19%" },
        ].map((g) => (
          <g key={g.label}>
            <line x1={96} y1={g.y} x2={1340} y2={g.y} stroke={g.bold ? pal.ink : pal.grid} strokeWidth={g.bold ? 2.2 : 1.1} />
            <text
              x={80}
              y={g.y + 6}
              textAnchor="end"
              fill={g.label === "-19%" ? pal.accent : pal.muted}
              fontFamily={FONT_MONO}
              fontSize={19}
              fontWeight={g.bold || g.label === "-19%" ? 800 : 600}
            >
              {g.label}
            </text>
          </g>
        ))}

        {/* Vertical regime marker (ChatGPT Era) */}
        <line x1={405} y1={105} x2={405} y2={425} stroke={pal.muted} strokeDasharray="5 6" strokeWidth={1.5} opacity={0.55} />
        <text x={415} y={118} fill={pal.muted} fontFamily={FONT_MONO} fontSize={15} fontWeight={700}>
          GEN-AI ROLLOUT
        </text>

        {/* X-axis ticks */}
        {[
          { x: 100, t: "2022" },
          { x: 405, t: "2023" },
          { x: 710, t: "2024" },
          { x: 1015, t: "2025" },
          { x: 1320, t: "AUG 2026" },
        ].map((x) => (
          <text key={x.t} x={x.x} y={462} textAnchor="middle" fill={pal.muted} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
            {x.t}
          </text>
        ))}

        {/* Subtle hatched divergence wedge */}
        {dropReveal > 0.25 && (
          <path
            d="M 100 165 L 440 159 L 800 150 L 1160 140 L 1320 134 L 1320 390 L 1160 358 L 800 266 L 440 184 Z"
            fill="url(#adp-hatch)"
            opacity={clamp01((dropReveal - 0.25) * 1.4)}
          />
        )}

        {/* Muted Series A — Ages 30-49 */}
        <path d={sDraw.pathD} fill="none" stroke={pal.secondary} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

        {/* Accent Series B — Ages 22-25 Exposed */}
        <path d={dDraw.pathD} fill="none" stroke={pal.accent} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />

        {/* Live tracking tip dot + counter */}
        <circle cx={sDraw.x} cy={sDraw.y} r={6.5} fill={pal.secondary} />
        <circle cx={dDraw.x} cy={dDraw.y} r={9} fill={pal.accent} stroke={pal.bg} strokeWidth={2.8} />

        {dropReveal > 0.08 && dropReveal < 0.94 && (
          <text x={dDraw.x + 18} y={dDraw.y + 8} fill={pal.accent} fontFamily={FONT_SERIF} fontSize={32} fontWeight={900}>
            {livePct}%
          </text>
        )}

        {/* Direct Endpoint Labels */}
        {steadyReveal > 0.72 && (
          <g opacity={clamp01((steadyReveal - 0.72) * 3.5)}>
            <text x={1348} y={130} fill={pal.ink} fontFamily={FONT_BODY} fontSize={26} fontWeight={800}>
              Ages 30–49
            </text>
            <text x={1348} y={158} fill={pal.muted} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
              Steady / growing
            </text>
          </g>
        )}

        {phase2 > 0.40 && (
          <g opacity={clamp01((phase2 - 0.40) * 2.5)}>
            <circle cx={980} cy={316} r={6} fill={pal.accent} />
            <text x={945} y={358} textAnchor="middle" fill={pal.accent} fontFamily={FONT_MONO} fontSize={19} fontWeight={800}>
              -15% (prior yr)
            </text>
          </g>
        )}

        {phase3 > 0.12 && (
          <g opacity={clamp01(phase3 * 1.8)}>
            <text x={1348} y={388} fill={pal.accent} fontFamily={FONT_SERIF} fontSize={50} fontWeight={900}>
              -19%
            </text>
            <text x={1348} y={418} fill={pal.ink} fontFamily={FONT_BODY} fontSize={22} fontWeight={700}>
              Ages 22–25 (AI-exposed)
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. METR Exponential Task Horizon — Epoch AI / OWID Light-Paper Scatter!    */
/* -------------------------------------------------------------------------- */

const MetrExponentialView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
  highlightMode: "part1" | "part2" | "full";
}> = ({ pal, phase1, phase2, phase3, highlightMode }) => {
  // Real-feeling published benchmark scatter coordinates on clean 2019–2026 time axis
  const dots: Array<{ x: number; y: number; yr: string; label?: string; hero?: boolean; err?: number }> = [
    { x: 160, y: 416, yr: "2019", label: "GPT-2 (sec)", err: 4 },
    { x: 260, y: 414, yr: "2020", err: 5 },
    { x: 430, y: 410, yr: "2022", label: "GPT-3.5", err: 6 },
    { x: 560, y: 404, yr: "2023", label: "GPT-4 · 4–5 min", hero: true, err: 10 },
    { x: 760, y: 378, yr: "2024", label: "Claude 3.5", err: 16 },
    { x: 890, y: 344, yr: "2024.8", label: "o1 · ~48 min", err: 22 },
    { x: 1080, y: 208, yr: "2025", label: "Late 2025 · 3.5 hr", hero: true, err: 34 },
    { x: 1290, y: 66, yr: "2026", label: "2026 · 5+ hours", hero: true, err: 40 },
  ];

  const curveD = catmullRomPath(dots.map((d) => [d.x, d.y]), 0.45);
  const curveLen = 1720;
  const drawProg =
    highlightMode === "part1"
      ? clamp01(phase1 * 0.65 + phase2 * 0.35)
      : clamp01(0.42 + phase1 * 0.36 + phase2 * 0.25);

  const doublingDays = Math.round(
    interpolate(phase2, [0, 1], [210, 89], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.46fr 0.54fr", gap: 44, alignItems: "center" }}>
      <svg width="100%" height="500" viewBox="0 0 1420 500">
        {/* Clean OWID/Epoch thin grid rules */}
        {[
          { y: 416, label: "5 min" },
          { y: 300, label: "1 hr" },
          { y: 184, label: "3 hr" },
          { y: 66, label: "5+ hr", hero: true },
        ].map((g) => (
          <g key={g.label}>
            <line x1={96} y1={g.y} x2={1350} y2={g.y} stroke={g.label === "5 min" ? pal.rule : pal.grid} strokeWidth={g.label === "5 min" ? 2 : 1.1} />
            <text
              x={82}
              y={g.y + 6}
              textAnchor="end"
              fill={g.hero ? pal.accent : pal.muted}
              fontFamily={FONT_MONO}
              fontSize={18}
              fontWeight={g.hero ? 900 : 600}
            >
              {g.label}
            </text>
          </g>
        ))}

        {/* Year ticks */}
        {[
          { x: 160, t: "2019" },
          { x: 560, t: "2023" },
          { x: 820, t: "2024" },
          { x: 1080, t: "2025" },
          { x: 1290, t: "2026" },
        ].map((xt) => (
          <text key={xt.t} x={xt.x} y={462} textAnchor="middle" fill={pal.muted} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
            {xt.t}
          </text>
        ))}

        {/* Human straight-line intuition baseline */}
        <line x1={160} y1={416} x2={1310} y2={334} stroke={pal.secondary} strokeWidth={2.2} strokeDasharray="8 8" opacity={0.65} />
        <text x={1150} y={322} fill={pal.muted} fontFamily={FONT_MONO} fontSize={16} fontWeight={700}>
          Linear expectation
        </text>

        {/* Smooth fitted exponential curve */}
        <path
          d={curveD}
          fill="none"
          stroke={pal.accent}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray={curveLen}
          strokeDashoffset={(1 - drawProg) * curveLen}
        />

        {/* Real scatter benchmark dots with whisker error bars (Epoch AI aesthetic!) */}
        {dots.map((d, i) => {
          const thresh = i / Math.max(1, dots.length - 1);
          if (drawProg < thresh - 0.04) return null;
          const op = clamp01((drawProg - (thresh - 0.06)) * 6.5);
          return (
            <g key={i} opacity={op}>
              {d.err && (
                <line
                  x1={d.x}
                  y1={Math.max(24, d.y - d.err)}
                  x2={d.x}
                  y2={Math.min(430, d.y + d.err)}
                  stroke={d.hero ? pal.accent : "#3B82F6"}
                  strokeWidth={2}
                  opacity={0.42}
                />
              )}
              <circle
                cx={d.x}
                cy={d.y}
                r={d.hero ? 9.5 : 6.5}
                fill={d.hero ? pal.accent : "#2563EB"}
                stroke={pal.bg}
                strokeWidth={2.4}
              />
              {d.label && (
                <text
                  x={i === 7 ? d.x - 18 : i === 6 ? d.x - 18 : d.x}
                  y={i === 7 ? d.y - 18 : i === 6 ? d.y - 16 : i === 3 ? d.y + 34 : d.y - 16}
                  textAnchor={i >= 6 ? "end" : "middle"}
                  fill={d.hero ? pal.ink : pal.muted}
                  fontFamily={d.hero && i === 7 ? FONT_SERIF : FONT_MONO}
                  fontSize={i === 7 ? 34 : d.hero ? 20 : 15}
                  fontWeight={d.hero ? 900 : 700}
                >
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Clean unboxed typographic callout column */}
      <div
        style={{
          borderLeft: `3px solid ${pal.accent}`,
          paddingLeft: 30,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, letterSpacing: "0.16em", color: pal.accent }}>
          DOUBLING TIME
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 112, fontWeight: 900, color: pal.ink, lineHeight: 0.9, fontVariantNumeric: "tabular-nums" }}>
          {doublingDays}
          <span style={{ fontSize: 34, color: pal.muted, marginLeft: 8, fontFamily: FONT_MONO }}>DAYS</span>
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
            fontSize: 15,
            fontWeight: 700,
            color: pal.ink,
            opacity: clamp01(0.35 + phase3 * 0.65),
          }}
        >
          50% success rate · multi-step software tasks
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Fallback Ledger View (used only if evidenceVideoClips not supplied)     */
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
          { claim: "US stock market +30% surge", forecast: "+30% spike", actual: "Single-digit normal gains", verdict: "MISS", prog: phase1 },
          { claim: "10,000 protesters in Washington", forecast: "10,000 march", actual: "Did not happen on cue", verdict: "MISS", prog: phase2 },
          { claim: "China formal state lab merger", forecast: "Rigid merger", actual: "No formal merger on schedule", verdict: "MISS", prog: phase3 },
        ]
      : [
          { claim: "Autonomous coding agents wave", forecast: "Major breakout", actual: "Shipped across frontier labs", verdict: "HIT", prog: phase1 },
          { claim: "Grid power & cyber capabilities", forecast: "Sharp climb", actual: "Tracked forecast closely", verdict: "HIT", prog: phase2 },
          { claim: "Top frontier lab revenue (2026)", forecast: "$35B / yr", actual: "$50B+ annualized", verdict: "EXCEEDED", prog: phase3 },
        ];

  const vColor = mode === "miss" ? "#EF4444" : "#22C55E";
  const sym = mode === "miss" ? "✗" : "✓";

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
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
          <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: pal.ink }}>{r.claim}</span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: pal.muted }}>{r.forecast}</span>
          <span style={{ fontFamily: FONT_BODY, fontSize: 25, fontWeight: 700, color: pal.ink }}>{r.actual}</span>
          <span style={{ textAlign: "right", fontFamily: FONT_CONDENSED, fontSize: 34, fontWeight: 900, letterSpacing: "0.06em", color: vColor, whiteSpace: "nowrap" }}>
            {sym} {r.verdict}
          </span>
        </div>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Wharton Field Study — Precision FT Zero-Baseline Grouped Column Chart   */
/* -------------------------------------------------------------------------- */

const WhartonBarsView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
  highlightMode: "part1" | "part2" | "full";
}> = ({ pal, phase1, phase2, phase3, highlightMode }) => {
  const showCoach = highlightMode !== "part1";
  const baseZeroY = 368;
  const pxPerPct = 2.08;

  const groups = [
    { label: "No AI (Control)", sub: "Textbook study only", practice: 0, exam: 0, pProg: phase1, eProg: phase1, color: pal.secondary, x: 240, visible: true },
    { label: "Plain ChatGPT", sub: "Instant final answers", practice: 48, exam: -17, pProg: phase1, eProg: phase2, color: pal.accent, x: 690, visible: true },
    { label: "AI Coach (Hints)", sub: "Step-by-step guidance", practice: 127, exam: 0, pProg: highlightMode === "full" ? phase2 : phase1, eProg: highlightMode === "full" ? phase3 : phase2, color: pal.positive, x: 1140, visible: showCoach },
  ];
  const barW = 104;

  return (
    <div style={{ width: "100%" }}>
      <svg width="100%" height="536" viewBox="0 0 1560 540">
        {/* Subtle negative zone shading below 0% */}
        <rect x={110} y={baseZeroY} width={1350} height={24 * pxPerPct} fill={pal.accentSoft} opacity={0.55} />
        {[120, 80, 40, 0, -20].map((v) => {
          const y = baseZeroY - v * pxPerPct;
          return (
            <g key={v}>
              <line x1={110} y1={y} x2={1460} y2={y} stroke={v === 0 ? pal.ink : pal.grid} strokeWidth={v === 0 ? 2.6 : 1.1} />
              <text x={92} y={y + 6} textAnchor="end" fill={v < 0 ? pal.accent : pal.muted} fontFamily={FONT_MONO} fontSize={19} fontWeight={v === 0 ? 800 : 600}>
                {v > 0 ? `+${v}%` : `${v}%`}
              </text>
            </g>
          );
        })}

        <g transform="translate(1060, 14)">
          <rect x={0} y={0} width={18} height={18} fill={pal.secondary} opacity={0.42} />
          <text x={28} y={15} fill={pal.ink} fontFamily={FONT_MONO} fontSize={17} fontWeight={700}>
            PRACTICE SCORE
          </text>
          <rect x={210} y={0} width={18} height={18} fill={pal.accent} />
          <text x={238} y={15} fill={pal.ink} fontFamily={FONT_MONO} fontSize={17} fontWeight={700}>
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
                <rect x={g.x} y={pY} width={barW} height={pH} fill={g.color} opacity={0.40} />
                <text x={g.x + barW / 2} y={pY - 12} textAnchor="middle" fill={pal.ink} fontFamily={FONT_SERIF} fontSize={34} fontWeight={900}>
                  {g.practice === 0 ? "0%" : `+${Math.round(pVal)}%`}
                </text>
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
                <text x={g.x + barW + 9} y={490} textAnchor="middle" fill={pal.ink} fontFamily={FONT_BODY} fontSize={24} fontWeight={800}>
                  {g.label}
                </text>
                <text x={g.x + barW + 9} y={516} textAnchor="middle" fill={pal.muted} fontFamily={FONT_MONO} fontSize={16} fontWeight={600}>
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
/* 6. Corporate AI Failures — Precision Architectural Ring Chart              */
/* -------------------------------------------------------------------------- */

const BusinessDonutView: React.FC<{
  pal: EditorialPalette;
  phase1: number;
  phase2: number;
  phase3: number;
}> = ({ pal, phase1, phase2, phase3 }) => {
  const r = 150;
  const c = 2 * Math.PI * r;
  const pct = Math.round(77 * phase1);
  const dash = c * (0.77 * phase1);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "0.75fr 1.25fr", gap: 56, alignItems: "center" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <svg width={400} height={400} viewBox="0 0 400 400">
          {/* Outer hairline compass ticks */}
          {Array.from({ length: 40 }).map((_, i) => {
            const a = (i / 40) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={200 + Math.cos(a) * 180}
                y1={200 + Math.sin(a) * 180}
                x2={200 + Math.cos(a) * (i % 10 === 0 ? 192 : 186)}
                y2={200 + Math.sin(a) * (i % 10 === 0 ? 192 : 186)}
                stroke={pal.grid}
                strokeWidth={i % 10 === 0 ? 2 : 1}
              />
            );
          })}
          <circle cx={200} cy={200} r={r} fill="none" stroke={pal.grid} strokeWidth={34} />
          <circle
            cx={200}
            cy={200}
            r={r}
            fill="none"
            stroke={pal.accent}
            strokeWidth={34}
            strokeLinecap="butt"
            strokeDasharray={`${dash.toFixed(1)} ${c.toFixed(1)}`}
            transform="rotate(-90 200 200)"
          />
          <text x={200} y={204} textAnchor="middle" fill={pal.ink} fontFamily={FONT_SERIF} fontSize={98} fontWeight={900}>
            {pct}%
          </text>
          <text x={200} y={248} textAnchor="middle" fill={pal.muted} fontFamily={FONT_MONO} fontSize={16} fontWeight={800} letterSpacing="0.08em">
            DATA &amp; WORKFLOW
          </text>
        </svg>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        {[
          { k: "01 · ROOT CAUSE", t: "77% stem from messy data & broken workflows", d: "Failures rarely come from the AI model itself.", color: pal.accent, op: clamp01(0.25 + phase1 * 0.75) },
          { k: "02 · FIRST MOVE", t: "Fix one boring bottleneck first", d: "Invoices, bookkeeping checks, and routine customer triage.", color: pal.ink, op: phase2 },
          { k: "03 · GUARDRAIL", t: "Keep humans over money & client trust", d: "Software executes; humans sign off on accountability.", color: pal.positive, op: phase3 },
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

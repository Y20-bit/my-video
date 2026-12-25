import React, { useMemo } from "react";
import { AbsoluteFill, Img, random, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  RollingCounter,
  clamp01,
  continuousDrift,
  easeOutCubic,
  seg,
} from "../../lib/nitish-doc";
import type { DocBeat } from "../../lib/nitish-doc";
import { getCueLocalRange, getCueProgress } from "./timeline";

export interface RogueTradesSceneProps {
  beat: DocBeat;
  localFrame: number;
  durationFrames: number;
}

const TICKER_SYMBOLS = [
  { sym: "KCG", delta: "-62.4%", vol: "312K", err: true },
  { sym: "GE", delta: "+3.8%", vol: "184K", err: false },
  { sym: "BAC", delta: "+4.2%", vol: "249K", err: false },
  { sym: "F", delta: "-5.1%", vol: "166K", err: true },
  { sym: "C", delta: "+2.9%", vol: "142K", err: false },
  { sym: "PFE", delta: "-3.4%", vol: "118K", err: true },
  { sym: "T", delta: "+2.1%", vol: "95K", err: false },
  { sym: "XOM", delta: "-2.7%", vol: "88K", err: true },
];

/**
 * Beat 5 (rogue_trades): 45 minutes -> 4 million rogue trades across 154 stocks,
 * burning $10 million every single minute.
 */
export const RogueTradesScene: React.FC<RogueTradesSceneProps> = ({
  beat,
  localFrame,
  durationFrames,
}) => {
  const { fps } = useVideoConfig();

  const cue19Prog = getCueProgress(beat, 19, localFrame);
  const cue20Range = getCueLocalRange(beat, 20);
  const cue20Prog = getCueProgress(beat, 20, localFrame);
  const cue21Range = getCueLocalRange(beat, 21);
  const cue21Prog = getCueProgress(beat, 21, localFrame);
  const cue22Prog = getCueProgress(beat, 22, localFrame);

  // Entrance + continuous drift
  const enterP = easeOutCubic(seg(localFrame, 0, Math.round(fps * 0.25)));
  const drift = continuousDrift(localFrame, durationFrames, {
    scaleFrom: 1.0,
    scaleTo: 1.042,
    xFrom: -6,
    xTo: 8,
    yFrom: 4,
    yTo: -6,
  });

  // Crisp micro-impulse shake + zoom pop on "4 million" (cue 20) & "$10 million" (cue 21)
  const impulse1Frame = cue20Range.startLocal + Math.round((cue20Range.endLocal - cue20Range.startLocal) * 0.16);
  const impulse2Frame = cue21Range.startLocal + Math.round((cue21Range.endLocal - cue21Range.startLocal) * 0.18);

  const calcImpulse = (startF: number, strength: number) => {
    const dt = localFrame - startF;
    if (dt < 0 || dt > fps * 0.55) return { dx: 0, dy: 0, dz: 0 };
    const env = Math.exp(-dt * 0.16);
    return {
      dx: Math.sin(dt * 1.35) * strength * env,
      dy: Math.cos(dt * 1.85) * (strength * 0.6) * env,
      dz: 0.018 * env,
    };
  };

  const imp1 = calcImpulse(impulse1Frame, 9);
  const imp2 = calcImpulse(impulse2Frame, 12);
  const camScale = drift.scale + imp1.dz + imp2.dz;
  const camX = drift.x + imp1.dx + imp2.dx;
  const camY = drift.y + imp1.dy + imp2.dy;

  // Counter progressions synced directly to VO clauses
  const elapsedMinProg = clamp01(cue19Prog * 0.28 + cue20Prog * 0.42 + cue21Prog * 0.20 + cue22Prog * 0.10);
  const elapsedMinutes = Math.round(elapsedMinProg * 45);
  const ordersProg = clamp01(cue20Prog * 0.85 + cue21Prog * 0.15);
  const stocksProg = clamp01((cue20Prog - 0.18) / 0.78);
  const burnProg = clamp01(cue21Prog * 0.78 + cue22Prog * 0.22);

  // Deterministic chart geometry (46 sample points from 09:30 to 10:15)
  const chartW = 940;
  const chartH = 440;
  const padL = 78;
  const padR = 26;
  const padT = 26;
  const padB = 46;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const { pts, fullLineD, fullAreaD } = useMemo(() => {
    const count = 46;
    const points: Array<[number, number]> = [];
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      // Cumulative burn climbs rapidly toward $440M with deterministic micro-order bursts
      const jitter = (random(`knight-spike-${i}`) - 0.42) * 0.065 * Math.sin(u * Math.PI);
      const val = clamp01(Math.pow(u, 0.92) + jitter);
      const px = padL + u * plotW;
      const py = padT + plotH * (1 - val);
      points.push([px, py]);
    }
    const line = points
      .map(([x, y], idx) => `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(" ");
    const lastX = points[points.length - 1][0];
    const baseY = padT + plotH;
    const area = `${line} L ${lastX.toFixed(1)} ${baseY.toFixed(1)} L ${padL} ${baseY.toFixed(1)} Z`;
    return { pts: points, fullLineD: line, fullAreaD: area };
  }, [plotW, plotH]);

  const chartReveal = easeOutCubic(
    clamp01(seg(localFrame, 10, Math.round(durationFrames * 0.92))),
  );
  const clipWidth = Math.max(0, padL + plotW * chartReveal + 12);

  // Leading dot position along curve
  const floatIdx = chartReveal * (pts.length - 1);
  const idxA = Math.min(pts.length - 1, Math.floor(floatIdx));
  const idxB = Math.min(pts.length - 1, idxA + 1);
  const frac = floatIdx - idxA;
  const leadX = pts[idxA][0] + (pts[idxB][0] - pts[idxA][0]) * frac;
  const leadY = pts[idxA][1] + (pts[idxB][1] - pts[idxA][1]) * frac;

  // Deterministic order-rate spike bars at bottom of chart
  const spikeBars = useMemo(() => {
    const bars: Array<{ x: number; h: number }> = [];
    for (let i = 0; i < 42; i++) {
      const u = i / 41;
      const h = 16 + random(`knight-vol-${i}`) * 74 * (0.45 + 0.55 * u);
      bars.push({ x: padL + u * plotW, h });
    }
    return bars;
  }, [plotW]);

  // Smooth scrolling ticker tape offset
  const tickerOffset = -((localFrame * 3.2) % 920);
  const alarmPulse = 0.55 + 0.45 * Math.sin((localFrame / Math.max(1, fps)) * Math.PI * 4.5);

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 92% 86% at 52% 48%, #102B27 0%, #0C1819 56%, #080B0E 100%)",
        overflow: "hidden",
      }}
    >
      {/* Textured market candlestick grid backdrop */}
      <Img
        src={staticFile("knight/market_grid.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.44,
          filter: "brightness(1.38) contrast(1.18)",
        }}
      />

      {/* Crimson-teal atmospheric wash */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 58% 60% at 74% 46%, rgba(225, 14, 14, 0.22) 0%, transparent 65%), radial-gradient(ellipse 52% 56% at 22% 52%, rgba(9, 143, 134, 0.26) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />

      {/* Camera Motion Container */}
      <AbsoluteFill
        style={{
          boxSizing: "border-box",
          transform: `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, 0) scale(${camScale.toFixed(4)})`,
          opacity: 1,
          padding: "56px 68px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Top Banner: Live Incident Clock + Badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 20px",
                borderRadius: 6,
                backgroundColor: "rgba(225, 14, 14, 0.9)",
                boxShadow: "0 10px 28px rgba(0, 0, 0, 0.65)",
              }}
            >
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  opacity: alarmPulse,
                }}
              />
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  color: "#FFFFFF",
                }}
              >
                ERR_POWER_PEG · LIVE FLOOD
              </span>
            </div>

            <div
              style={{
                padding: "10px 20px",
                borderRadius: 6,
                backgroundColor: "rgba(13, 19, 24, 0.9)",
                border: `1.5px solid rgba(20, 214, 198, 0.45)`,
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.cyanTrace,
                letterSpacing: "0.06em",
              }}
            >
              WINDOW: 09:30 – 10:15 EDT ({String(elapsedMinutes).padStart(2, "0")} / 45 MIN)
            </div>
          </div>

          {/* Right Status Badges (non-overlapping) */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {[
              { txt: "KCG", bg: "rgba(200, 30, 30, 0.25)", border: COLORS.crimsonStroke, col: "#FFD6D6" },
              { txt: "NYSE", bg: "rgba(11, 116, 232, 0.22)", border: COLORS.calloutBlue, col: "#DBEAFE" },
              { txt: "154 SYMBOLS", bg: "rgba(245, 158, 11, 0.2)", border: COLORS.amberWarn, col: "#FEF3C7" },
            ].map((b) => (
              <span
                key={b.txt}
                style={{
                  padding: "8px 16px",
                  borderRadius: 6,
                  backgroundColor: b.bg,
                  border: `1.5px solid ${b.border}`,
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  color: b.col,
                }}
              >
                {b.txt}
              </span>
            ))}
          </div>
        </div>

        {/* Main 2-Column Analytics Split */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            display: "grid",
            gridTemplateColumns: "560px 1fr",
            gap: 36,
            alignItems: "stretch",
            transform: `scale(${(0.97 + 0.03 * enterP).toFixed(4)})`,
          }}
        >
          {/* Left Column: 3 Rolling Counters */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 20,
              minWidth: 0,
            }}
          >
            <RollingCounter
              label="ROGUE TRADES FIRED"
              target={4000000}
              progress={ordersProg}
              accentColor={COLORS.crimsonInk}
            />
            <RollingCounter
              label="ACTIVE STOCKS HIT"
              target={154}
              suffix=" STOCKS"
              progress={stocksProg}
              accentColor={COLORS.amberWarn}
            />
            <RollingCounter
              label="CAPITAL BURN RATE"
              target={10}
              prefix="$"
              suffix="M / MIN"
              progress={burnProg}
              accentColor={COLORS.highlightYellow}
            />
          </div>

          {/* Right Column: Live 60 fps Burn-Rate Area / Order-Spike Chart */}
          <div
            style={{
              minWidth: 0,
              overflow: "hidden",
              backgroundColor: "rgba(15, 24, 30, 0.92)",
              borderRadius: 14,
              border: "2px solid rgba(20, 214, 198, 0.36)",
              boxShadow: "0 26px 64px rgba(0, 0, 0, 0.84)",
              padding: "24px 30px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 8,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: FONT_CONDENSED,
                    fontSize: 34,
                    fontWeight: 900,
                    letterSpacing: "0.03em",
                    color: "#FFFFFF",
                  }}
                >
                  CUMULATIVE BURN &amp; ORDER SPIKE
                </div>
                <div
                  style={{
                    fontFamily: FONT_BODY,
                    fontSize: 18,
                    color: "rgba(218, 232, 236, 0.72)",
                    marginTop: 2,
                  }}
                >
                  Unhedged automated executions across 154 NYSE-listed tickers
                </div>
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.crimsonInk,
                }}
              >
                PEAK: -$440,000,000
              </div>
            </div>

            {/* SVG Burn-Rate Area Chart */}
            <svg
              width="100%"
              height={460}
              viewBox={`0 0 ${chartW} ${chartH}`}
              style={{ overflow: "visible" }}
            >
              <defs>
                <linearGradient id="burnAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.crimsonInk} stopOpacity="0.62" />
                  <stop offset="65%" stopColor={COLORS.crimsonPanel} stopOpacity="0.24" />
                  <stop offset="100%" stopColor={COLORS.crimsonPanel} stopOpacity="0.02" />
                </linearGradient>
                <clipPath id="burnRevealClip">
                  <rect x={0} y={0} width={clipWidth} height={chartH} />
                </clipPath>
              </defs>

              {/* Horizontal Grid Lines & Y-Axis Labels */}
              {[
                { label: "$440M", y: padT },
                { label: "$220M", y: padT + plotH * 0.5 },
                { label: "$0", y: padT + plotH },
              ].map((tick) => (
                <g key={tick.label}>
                  <line
                    x1={padL}
                    x2={padL + plotW}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="rgba(20, 214, 198, 0.22)"
                    strokeWidth={1.5}
                    strokeDasharray="6 6"
                  />
                  <text
                    x={padL - 12}
                    y={tick.y}
                    fill="rgba(232, 242, 246, 0.88)"
                    fontFamily={FONT_MONO}
                    fontSize={16}
                    fontWeight={700}
                    textAnchor="end"
                    dominantBaseline="central"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}

              {/* X-Axis Timestamps */}
              {[
                { label: "09:30", u: 0 },
                { label: "09:45", u: 0.333 },
                { label: "10:00", u: 0.667 },
                { label: "10:15", u: 1 },
              ].map((xt) => {
                const tx = padL + xt.u * plotW;
                return (
                  <g key={xt.label}>
                    <line
                      x1={tx}
                      x2={tx}
                      y1={padT}
                      y2={padT + plotH}
                      stroke="rgba(20, 214, 198, 0.16)"
                      strokeWidth={1}
                    />
                    <text
                      x={tx}
                      y={padT + plotH + 26}
                      fill="rgba(226, 236, 240, 0.85)"
                      fontFamily={FONT_MONO}
                      fontSize={17}
                      fontWeight={700}
                      textAnchor="middle"
                    >
                      {xt.label}
                    </text>
                  </g>
                );
              })}

              {/* Clipped Progressive Area + Spike Bars + Stroke */}
              <g clipPath="url(#burnRevealClip)">
                {spikeBars.map((b, idx) => (
                  <rect
                    key={idx}
                    x={b.x - 4}
                    y={padT + plotH - b.h}
                    width={8}
                    height={b.h}
                    rx={2}
                    fill="rgba(20, 214, 198, 0.30)"
                  />
                ))}
                <path d={fullAreaD} fill="url(#burnAreaGrad)" />
                <path
                  d={fullLineD}
                  fill="none"
                  stroke="#FF3B3B"
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Live Leading Pulse Head */}
              {chartReveal > 0.02 && (
                <g>
                  <circle
                    cx={leadX}
                    cy={leadY}
                    r={16}
                    fill="rgba(255, 59, 59, 0.28)"
                  />
                  <circle
                    cx={leadX}
                    cy={leadY}
                    r={7}
                    fill="#FFFFFF"
                    stroke={COLORS.crimsonInk}
                    strokeWidth={4}
                  />
                </g>
              )}
            </svg>

            {/* Bottom Clipped Live Ticker Tape Strip */}
            <div
              style={{
                borderTop: "1px solid rgba(255, 255, 255, 0.14)",
                paddingTop: 14,
                overflow: "hidden",
                position: "relative",
                height: 48,
                minWidth: 0,
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 20,
                  whiteSpace: "nowrap",
                  transform: `translateX(${tickerOffset.toFixed(1)}px)`,
                }}
              >
                {[...TICKER_SYMBOLS, ...TICKER_SYMBOLS, ...TICKER_SYMBOLS].map((tk, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "6px 14px",
                      borderRadius: 5,
                      backgroundColor: tk.err
                        ? "rgba(200, 30, 30, 0.22)"
                        : "rgba(20, 214, 198, 0.12)",
                      border: `1px solid ${tk.err ? "rgba(225, 14, 14, 0.55)" : "rgba(20, 214, 198, 0.35)"}`,
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#F2F6F8",
                    }}
                  >
                    <span>{tk.sym}</span>
                    <span style={{ color: tk.err ? "#FF7B7B" : "#5EEAD4" }}>{tk.delta}</span>
                    <span style={{ opacity: 0.65 }}>{tk.vol}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

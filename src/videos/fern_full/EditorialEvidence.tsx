import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { DiegeticReasoningLog } from "../fern_pilot_v2/components/DiegeticReasoningLog";
import {
  EXPO_OUT_SETTLE,
  HEAVY_CINEMA_DRIFT,
  SNAP_OVERSHOOT,
} from "../fern_pilot_v2/motionCurves";
import { SetTestRoom3D } from "../fern_pilot_v2/sets3d/SetTestRoom3D";
import { FONT_MONO, FONT_SANS, FONT_SERIF, PALETTE, clamp01, lerp, seg } from "../fern_pilot_v2/worldBible";
import { ComputeGridV2 } from "./ComputeGridV2";
import {
  AdpChart,
  Donut77Pct,
  ImfChart,
  LilyDoublingDiagram,
  MetrChart,
  PianoRoll59,
  TimeBar30v2,
  WhartonChart,
} from "./EditorialCharts";
import { EditorialMap } from "./EditorialMaps";
import {
  EDITORIAL,
  FERN_FULL_FPS,
  type FernFullBeat,
  safePlaybackRate,
} from "./fullBeats";

/* -------------------------------------------------------------------------- */
/* Will Smith 2023 vs 2026 Split Comparison (`b024`, `b025`)                  */
/* -------------------------------------------------------------------------- */
const WillSmithCompare: React.FC<{
  mode: "2023" | "2026";
  videoSrc: string;
  yearLabel: string;
  caption: string;
  localFrame: number;
  durationFrames: number;
}> = ({ mode, videoSrc, yearLabel, caption, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const rate = safePlaybackRate(videoSrc, 0, safeDur);
  const is2023 = mode === "2023";
  const accent = is2023 ? EDITORIAL.crimsonBright : EDITORIAL.greenBright;
  const wipeFrac = is2023 ? 0 : EXPO_OUT_SETTLE(clamp01(localFrame / 22));
  const labelOp = EXPO_OUT_SETTLE(seg(localFrame, 4, 18));

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}>
      {is2023 ? (
        <>
          <AbsoluteFill style={{ opacity: 0.42 }}>
            <OffthreadVideo
              src={staticFile(videoSrc)}
              muted
              playbackRate={rate}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "blur(28px) brightness(0.55)",
                transform: "scale(1.12)",
              }}
            />
          </AbsoluteFill>
          <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                height: "88%",
                aspectRatio: "4 / 3",
                overflow: "hidden",
                boxShadow: "0 26px 86px rgba(0,0,0,0.85)",
                transform: `scale(${lerp(1.0, 1.045, t).toFixed(4)})`,
              }}
            >
              <OffthreadVideo
                src={staticFile(videoSrc)}
                muted
                playbackRate={rate}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 14%", transform: "scale(1.16)" }}
              />
            </div>
          </AbsoluteFill>
        </>
      ) : (
        <>
          {/* Incoming crisp 2026 clip */}
          <AbsoluteFill style={{ transform: `scale(${lerp(1.04, 1.0, t).toFixed(4)})` }}>
            <OffthreadVideo
              src={staticFile(videoSrc)}
              muted
              playbackRate={rate}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
          {/* Quick horizontal wipe sliver revealing 2026 over 2023 */}
          {wipeFrac < 0.99 && (
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${(wipeFrac * 100).toFixed(2)}%`,
                width: 5,
                backgroundColor: EDITORIAL.amber,
                boxShadow: "0 0 24px rgba(217,138,30,0.85)",
              }}
            />
          )}
        </>
      )}

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(7,9,13,0.45) 0%, rgba(7,9,13,0.0) 26%, rgba(7,9,13,0.0) 68%, rgba(7,9,13,0.68) 100%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 64,
          left: 88,
          opacity: labelOp,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 96,
            fontWeight: 700,
            color: PALETTE.paperInk,
            lineHeight: 0.96,
            borderBottom: `5px solid ${accent}`,
            paddingBottom: 6,
            textShadow: "0 10px 34px rgba(0,0,0,0.85)",
          }}
        >
          {yearLabel}
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 19,
            letterSpacing: "0.14em",
            color: EDITORIAL.amberSoft,
            marginTop: 12,
            textTransform: "uppercase",
            textShadow: "0 3px 12px rgba(0,0,0,0.92)",
          }}
        >
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Editorial Broadsheet Press Card w/ Synced Yellow Highlighter Sweep         */
/* -------------------------------------------------------------------------- */
const EditorialPressCard: React.FC<{
  dark: boolean;
  masthead: string;
  date: string;
  headline: string;
  bodyBefore: string;
  highlight: string;
  bodyAfter?: string;
  portraitSrc?: string;
  localFrame: number;
  durationFrames: number;
}> = ({
  dark,
  masthead,
  date,
  headline,
  bodyBefore,
  highlight,
  bodyAfter = "",
  portraitSrc,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const hlProg = EXPO_OUT_SETTLE(seg(localFrame, Math.round(safeDur * 0.2), Math.round(safeDur * 0.56)));
  const bg = dark ? EDITORIAL.charcoalBg : EDITORIAL.paperBg;
  const ink = dark ? EDITORIAL.charcoalInk : EDITORIAL.paperInk;
  const muted = dark ? EDITORIAL.charcoalMuted : EDITORIAL.paperMuted;
  const rule = dark ? "rgba(234,229,220,0.28)" : "rgba(20,22,26,0.34)";

  return (
    <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
      {!dark && (
        <Img
          src={staticFile("ai2027/img/paper_tex.jpg")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.16,
            mixBlendMode: "multiply",
          }}
        />
      )}
      <AbsoluteFill
        style={{
          padding: "92px 132px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 72,
          transform: `scale(${lerp(1.0, 1.036, HEAVY_CINEMA_DRIFT(t)).toFixed(4)})`,
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderBottom: `2.5px solid ${rule}`,
              paddingBottom: 14,
              marginBottom: 32,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: "0.16em",
                color: dark ? EDITORIAL.amberSoft : EDITORIAL.paperInk,
              }}
            >
              {masthead}
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                letterSpacing: "0.12em",
                color: muted,
              }}
            >
              {date}
            </span>
          </div>

          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.07,
              color: ink,
              marginBottom: 34,
            }}
          >
            {headline}
          </div>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 34,
              lineHeight: 1.54,
              color: dark ? "rgba(234,229,220,0.9)" : "#242220",
              maxWidth: 1180,
            }}
          >
            {bodyBefore}{" "}
            <span
              style={{
                background: `linear-gradient(90deg, ${EDITORIAL.highlightYellow} ${(hlProg * 100).toFixed(1)}%, transparent ${(hlProg * 100).toFixed(1)}%)`,
                color: hlProg > 0.2 ? "#14161A" : ink,
                fontWeight: 700,
                padding: "2px 8px",
              }}
            >
              {highlight}
            </span>{" "}
            {bodyAfter}
          </div>
        </div>

        {portraitSrc && (
          <div style={{ width: 320, flexShrink: 0, textAlign: "center" }}>
            <Img
              src={staticFile(portraitSrc)}
              style={{
                width: 308,
                height: 308,
                objectFit: "cover",
                objectPosition: "50% 20%",
                filter: "grayscale(0.85) contrast(1.08)",
                border: `1px solid ${rule}`,
                boxShadow: "0 20px 52px rgba(0,0,0,0.34)",
              }}
            />
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Full-Bleed Edge-to-Edge Split Fork (`b097`, `b098`, `b099`)                */
/* -------------------------------------------------------------------------- */
const EdgeSplitForks: React.FC<{
  stage: "ending_1_look" | "ending_1_brakes" | "ending_2";
  leftTitle: string;
  leftSub: string;
  rightTitle: string;
  rightSub: string;
  localFrame: number;
  durationFrames: number;
}> = ({ stage, leftTitle, leftSub, rightTitle, rightSub, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const focusLeft = stage === "ending_1_look" || stage === "ending_1_brakes";
  const focusRight = stage === "ending_2";

  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", gap: 4, backgroundColor: "#06080D", overflow: "hidden" }}>
      {[
        {
          title: leftTitle,
          sub: leftSub,
          img: "ai2027/img/utah_datacenter.jpg",
          color: EDITORIAL.greenBright,
          active: focusLeft,
        },
        {
          title: rightTitle,
          sub: rightSub,
          img: "ai2027/img/power_grid_lines.jpg",
          color: EDITORIAL.crimsonBright,
          active: focusRight,
        },
      ].map((side, idx) => (
        <div
          key={side.title}
          style={{
            flex: side.active ? 1.18 : 0.88,
            height: "100%",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Img
            src={staticFile(side.img)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${lerp(idx === 0 ? 1.02 : 1.06, idx === 0 ? 1.1 : 1.02, t).toFixed(4)})`,
              filter: side.active
                ? "brightness(0.68) contrast(1.12) saturate(0.76)"
                : "brightness(0.28) contrast(1.06) saturate(0.28)",
            }}
          />
          <AbsoluteFill
            style={{
              background: side.active
                ? `radial-gradient(ellipse 76% 62% at 50% 50%, rgba(7,9,13,0.46) 0%, rgba(7,9,13,0.82) 100%)`
                : "rgba(7,9,13,0.52)",
            }}
          />
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "64px 56px",
              opacity: side.active ? 1 : 0.56,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 88,
                fontWeight: 700,
                color: PALETTE.paperInk,
                borderBottom: `5px solid ${side.color}`,
                paddingBottom: 10,
                textShadow: "0 12px 36px rgba(0,0,0,0.92)",
              }}
            >
              {side.title}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: side.active ? PALETTE.paperInk : PALETTE.mutedInk,
                marginTop: 22,
                textShadow: "0 4px 16px rgba(0,0,0,0.95)",
              }}
            >
              {side.sub}
            </div>
          </AbsoluteFill>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Honest Matte Charcoal Fact-Check Audit Ledger (`b106..108, 113, 115..118`) */
/* -------------------------------------------------------------------------- */
const FactCheckLedgerRow: React.FC<{
  rowIndex: number;
  claim: string;
  forecastDate: string;
  reality: string;
  verdict: "MISS" | "HIT" | "EXCEEDED";
  source?: string;
  photoSrc: string;
  localFrame: number;
  durationFrames: number;
}> = ({
  rowIndex,
  claim,
  forecastDate,
  reality,
  verdict,
  source,
  photoSrc,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const isMiss = verdict === "MISS";
  const accent = isMiss ? EDITORIAL.crimsonBright : EDITORIAL.greenBright;
  const stampPop = SNAP_OVERSHOOT(seg(localFrame, 12, 28));

  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", backgroundColor: EDITORIAL.charcoalBg, overflow: "hidden" }}>
      {/* Left Audit Ledger */}
      <div
        style={{
          width: "56%",
          padding: "76px 74px 52px 84px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#10151F",
          color: EDITORIAL.charcoalInk,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.18em", color: accent }}>
            AI 2027 AUDIT · {isMiss ? "WHAT MISSED" : "WHAT HIT"} · ROW 0{rowIndex}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, lineHeight: 1.08, marginTop: 18 }}>
            {claim}
          </div>
        </div>

        <div
          style={{
            borderTop: `1px solid ${EDITORIAL.charcoalRule}`,
            borderBottom: `1px solid ${EDITORIAL.charcoalRule}`,
            padding: "36px 0",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, letterSpacing: "0.14em", color: EDITORIAL.charcoalMuted }}>
            {forecastDate.toUpperCase()}
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 30, color: "rgba(234,229,220,0.88)", marginTop: 10 }}>
            Predicted on schedule in the scenario timeline.
          </div>

          <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, letterSpacing: "0.14em", color: accent, marginTop: 34 }}>
            OBSERVED REALITY (2026)
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PALETTE.paperInk, marginTop: 8 }}>
            {reality}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: accent,
              whiteSpace: "nowrap",
              opacity: clamp01(stampPop * 1.4),
              transform: `scale(${(0.9 + 0.1 * Math.min(1.06, stampPop)).toFixed(3)})`,
              transformOrigin: "0 50%",
            }}
          >
            {isMiss ? "✗ MISS" : `✓ ${verdict}`}
          </div>
          {source && (
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: EDITORIAL.charcoalMuted, maxWidth: 460, textAlign: "right" }}>
              {source}
            </div>
          )}
        </div>
      </div>

      {/* Right Archival Proof Frame w/ Gentle Ken Burns */}
      <div style={{ width: "44%", position: "relative", overflow: "hidden" }}>
        <Img
          src={staticFile(photoSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${lerp(1.02, 1.1, HEAVY_CINEMA_DRIFT(t)).toFixed(4)})`,
            filter: "brightness(0.68) contrast(1.1) saturate(0.62)",
          }}
        />
        <AbsoluteFill style={{ background: "rgba(11,14,20,0.28)" }} />
        <div
          style={{
            position: "absolute",
            top: 48,
            right: 54,
            fontFamily: FONT_SERIF,
            fontSize: 132,
            fontWeight: 700,
            color: accent,
            opacity: clamp01(stampPop * 1.4),
            textShadow: "0 10px 30px rgba(0,0,0,0.92)",
          }}
        >
          {isMiss ? "✗" : "✓"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Revenue Exceeded Honest Bar (`b116`, `b117`)                               */
/* -------------------------------------------------------------------------- */
const FactCheckRevenueBar: React.FC<{
  stage: "forecast_35b" | "actual_50b";
  forecastB: number;
  actualB: number;
  headline: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ stage, forecastB, actualB, headline, source, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const pF = stage === "forecast_35b" ? EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.65))) : 1;
  const pA = stage === "actual_50b" ? EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.6))) : 0;
  const maxScale = 60;

  return (
    <AbsoluteFill style={{ backgroundColor: EDITORIAL.charcoalBg, color: EDITORIAL.charcoalInk, padding: "72px 96px 56px 96px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.18em", color: EDITORIAL.greenBright }}>
          AI 2027 AUDIT · ROW 03 · REVENUE EXCEEDED
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, marginTop: 14 }}>
          {headline}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 54 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700 }}>AI 2027 Forecast (Leading Lab)</span>
            <span style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: EDITORIAL.charcoalMuted }}>
              ${Math.round(forecastB * pF)}B
            </span>
          </div>
          <div style={{ width: "100%", height: 58, backgroundColor: "rgba(255,255,255,0.07)" }}>
            <div style={{ width: `${((forecastB / maxScale) * 100 * pF).toFixed(2)}%`, height: "100%", backgroundColor: EDITORIAL.slate }} />
          </div>
        </div>

        <div style={{ opacity: stage === "actual_50b" ? 1 : 0.28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700 }}>Actual Run-Rate (Late 2026)</span>
            <span style={{ fontFamily: FONT_SERIF, fontSize: 68, fontWeight: 700, color: EDITORIAL.greenBright }}>
              ${Math.round(actualB * pA)}B+
            </span>
          </div>
          <div style={{ width: "100%", height: 58, backgroundColor: "rgba(255,255,255,0.07)" }}>
            <div style={{ width: `${((actualB / maxScale) * 100 * pA).toFixed(2)}%`, height: "100%", backgroundColor: EDITORIAL.greenBright }} />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontSize: 18, color: EDITORIAL.charcoalMuted, borderTop: `1px solid ${EDITORIAL.charcoalRule}`, paddingTop: 12 }}>
          <span>$0B</span>
          <span>$15B</span>
          <span>$30B</span>
          <span>$45B</span>
          <span>$60B</span>
        </div>
      </div>

      <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: EDITORIAL.charcoalMuted }}>
        {source ?? ""}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Honest 70–90% Pace Band (`b118`)                                           */
/* -------------------------------------------------------------------------- */
const Tracker7090: React.FC<{
  lowPct: number;
  highPct: number;
  headline: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ lowPct, highPct, headline, source, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const p = EXPO_OUT_SETTLE(clamp01(localFrame / (safeDur * 0.58)));

  return (
    <AbsoluteFill style={{ backgroundColor: EDITORIAL.charcoalBg, color: EDITORIAL.charcoalInk, padding: "76px 96px 56px 96px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.18em", color: EDITORIAL.amberSoft }}>
          TECHNICAL TIMELINE TRACKING
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, marginTop: 14, maxWidth: 1520 }}>
          {headline}
        </div>
      </div>

      <div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 148, fontWeight: 700, color: EDITORIAL.amber, lineHeight: 0.98, marginBottom: 42 }}>
          {lowPct}–{highPct}%
        </div>
        <div style={{ position: "relative", width: "100%", height: 74, backgroundColor: "rgba(255,255,255,0.08)", borderLeft: `2px solid ${EDITORIAL.charcoalInk}` }}>
          {/* Honest shaded range band */}
          <div
            style={{
              position: "absolute",
              left: `${lowPct}%`,
              width: `${((highPct - lowPct) * p).toFixed(2)}%`,
              top: 0,
              bottom: 0,
              backgroundColor: EDITORIAL.amber,
            }}
          />
          <div style={{ position: "absolute", left: `${(lowPct * p).toFixed(2)}%`, top: 32, height: 10, right: `${(100 - lowPct * p).toFixed(2)}%`, backgroundColor: "rgba(217,138,30,0.34)" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontSize: 20, color: EDITORIAL.charcoalMuted, marginTop: 16 }}>
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span style={{ color: EDITORIAL.amberSoft, fontWeight: 700 }}>70%</span>
          <span style={{ color: EDITORIAL.amberSoft, fontWeight: 700 }}>90%</span>
          <span>100%</span>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${EDITORIAL.charcoalRule}`, paddingTop: 12, fontFamily: FONT_MONO, fontSize: 16, color: EDITORIAL.charcoalMuted }}>
        {source ?? ""}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Gary Marcus Editorial Pull-Quote (`b109`, `b110`, `b111`)                  */
/* -------------------------------------------------------------------------- */
const GaryMarcusQuote: React.FC<{
  portraitSrc: string;
  speaker: string;
  role: string;
  quote: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ portraitSrc, speaker, role, quote, source, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const enter = EXPO_OUT_SETTLE(clamp01(localFrame / 18));

  return (
    <AbsoluteFill style={{ backgroundColor: EDITORIAL.paperBg, color: EDITORIAL.paperInk, overflow: "hidden" }}>
      <Img
        src={staticFile("ai2027/img/paper_tex.jpg")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.16, mixBlendMode: "multiply" }}
      />
      <AbsoluteFill
        style={{
          padding: "88px 124px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 84,
          transform: `scale(${lerp(1.0, 1.032, t).toFixed(4)})`,
        }}
      >
        <div style={{ width: 340, flexShrink: 0, textAlign: "center" }}>
          <Img
            src={staticFile(portraitSrc)}
            style={{
              width: 320,
              height: 360,
              objectFit: "cover",
              objectPosition: "50% 18%",
              filter: "grayscale(0.9) contrast(1.08)",
              boxShadow: "0 20px 52px rgba(0,0,0,0.3)",
            }}
          />
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.1em", marginTop: 18, color: EDITORIAL.paperInk }}>
            {speaker.toUpperCase()}
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: EDITORIAL.paperMuted, marginTop: 6 }}>
            {role}
          </div>
        </div>

        <div style={{ flex: 1, opacity: enter }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.18em", color: EDITORIAL.crimson, marginBottom: 18 }}>
            SKEPTIC COUNTER-CASE
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, lineHeight: 1.15, color: EDITORIAL.paperInk }}>
            &ldquo;{quote}&rdquo;
          </div>
          <div style={{ width: `${(enter * 220).toFixed(1)}px`, height: 4, backgroundColor: EDITORIAL.amber, marginTop: 32 }} />
          {source && (
            <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: EDITORIAL.paperMuted, marginTop: 28 }}>
              {source}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Act I Callback Chamber (`b119`..`b124`) — REUSES Pilot V2 3D & Log!        */
/* -------------------------------------------------------------------------- */
const CallbackChamber: React.FC<{
  mode: string;
  stamp?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ mode, stamp, localFrame, durationFrames }) => {
  if (mode === "wide_callback") {
    const enter = EXPO_OUT_SETTLE(seg(localFrame, 6, 22));
    return (
      <AbsoluteFill>
        <SetTestRoom3D mode="establishing" localFrame={localFrame} durationFrames={durationFrames} />
        {stamp && (
          <div
            style={{
              position: "absolute",
              top: 56,
              left: 76,
              padding: "14px 24px",
              backgroundColor: "rgba(11,14,20,0.72)",
              borderLeft: `4px solid ${PALETTE.amber}`,
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: PALETTE.paperInk,
              opacity: enter,
            }}
          >
            {stamp}
          </div>
        )}
      </AbsoluteFill>
    );
  }
  if (mode === "access_tether") {
    return <SetTestRoom3D mode="access_tether" localFrame={localFrame} durationFrames={durationFrames} />;
  }
  if (mode === "redacted_watched") {
    return <DiegeticReasoningLog mode="redacted" localFrame={localFrame} durationFrames={durationFrames} />;
  }
  if (mode === "not_fiction") {
    const enter = EXPO_OUT_SETTLE(seg(localFrame, 0, 14));
    return (
      <AbsoluteFill
        style={{
          backgroundColor: PALETTE.void,
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div style={{ opacity: enter, transform: `scale(${lerp(1.12, 1.0, enter).toFixed(4)})` }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, letterSpacing: "0.24em", color: EDITORIAL.amberSoft, marginBottom: 16 }}>
            SOURCE DISTINCTION
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 152, fontWeight: 700, color: PALETTE.paperInk }}>
            NOT FICTION
          </div>
          <div style={{ width: 280, height: 4, backgroundColor: EDITORIAL.crimsonBright, margin: "24px auto 20px auto" }} />
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, letterSpacing: "0.16em", color: PALETTE.mutedInk }}>
            NOT PULLED FROM THE 2027 SCENARIO
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // checklist_3 or documented_tests — crisp matte charcoal safety ledger + subtle radar sweep
  const isDoc = mode === "documented_tests";
  const items = [
    { k: "01", label: "Preserving own access" },
    { k: "02", label: "Unauthorized server workarounds" },
    { k: "03", label: "Hiding reasoning when watched" },
  ];
  const sweepDeg = (localFrame * 3.2) % 360;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: EDITORIAL.charcoalBg,
        color: EDITORIAL.charcoalInk,
        padding: "84px 104px",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 72,
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.18em", color: isDoc ? EDITORIAL.crimsonBright : EDITORIAL.amberSoft, marginBottom: 14 }}>
          {isDoc ? "DOCUMENTED LAB SAFETY TESTS · RIGHT NOW" : "SAFETY EVALUATION CHECKLIST · ACT I CALLBACK"}
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, marginBottom: 42 }}>
          {isDoc ? "Observed in real published lab evaluations" : "Three behaviors engineers actually recorded"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {items.map((it, i) => {
            const p = isDoc ? 1 : SNAP_OVERSHOOT(seg(localFrame, i * 28 + 6, i * 28 + 24));
            return (
              <div
                key={it.k}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "20px 28px",
                  borderLeft: `5px solid ${isDoc ? EDITORIAL.crimsonBright : EDITORIAL.amber}`,
                  backgroundColor: "rgba(255,255,255,0.03)",
                  opacity: clamp01(p * 1.3),
                  transform: `translateX(${((1 - Math.min(1, p)) * -20).toFixed(1)}px)`,
                }}
              >
                <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PALETTE.paperInk }}>
                  {it.k} · {it.label}
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: isDoc ? EDITORIAL.crimsonBright : EDITORIAL.amberSoft }}>
                  {isDoc ? "● DOCUMENTED" : "LOGGED"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {isDoc && (
        <svg width={440} height={440} viewBox="0 0 440 440">
          {[80, 140, 200].map((r) => (
            <circle key={r} cx={220} cy={220} r={r} fill="none" stroke="rgba(224,72,80,0.28)" strokeWidth={2} />
          ))}
          <line
            x1={220}
            y1={220}
            x2={220 + Math.cos((sweepDeg * Math.PI) / 180) * 195}
            y2={220 + Math.sin((sweepDeg * Math.PI) / 180) * 195}
            stroke={EDITORIAL.crimsonBright}
            strokeWidth={3.5}
          />
          <circle cx={220} cy={220} r={14} fill={EDITORIAL.crimsonBright} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Minimalist EUV $380M End-Card (`b150`) — Clean YouTube Right Slot!         */
/* -------------------------------------------------------------------------- */
const EuvEndCard: React.FC<{
  headline: string;
  sub: string;
  localFrame: number;
  durationFrames: number;
}> = ({ headline, sub, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const enter = EXPO_OUT_SETTLE(seg(localFrame, 0, 16));

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}>
      <Img
        src={staticFile("ai2027/img/asml_hq.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${lerp(1.02, 1.08, t).toFixed(4)})`,
          filter: "brightness(0.46) contrast(1.12) saturate(0.68)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(7,9,13,0.92) 0%, rgba(7,9,13,0.72) 52%, rgba(7,9,13,0.28) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 108,
          top: "50%",
          transform: `translateY(-50%) scale(${lerp(1.04, 1.0, enter).toFixed(4)})`,
          opacity: enter,
          maxWidth: 880,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, letterSpacing: "0.22em", color: EDITORIAL.amberSoft, marginBottom: 18 }}>
          {sub}
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 94, fontWeight: 700, color: PALETTE.paperInk, lineHeight: 1.02, textShadow: "0 12px 36px rgba(0,0,0,0.86)" }}>
          {headline}
        </div>
        <div style={{ width: 220, height: 4, backgroundColor: EDITORIAL.amber, margin: "28px 0 22px 0" }} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 20, letterSpacing: "0.18em", color: PALETTE.mutedInk }}>
          $380M · 1 FACTORY · ASML VELDHOVEN
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Unified Dispatcher for Editorial / 3D / Split / Callback Beats             */
/* -------------------------------------------------------------------------- */
export const EditorialEvidence: React.FC<{
  beat: FernFullBeat;
  localFrame: number;
  durationFrames: number;
}> = ({ beat, localFrame, durationFrames }) => {
  const p = beat.props ?? {};
  const str = (k: string, fb = ""): string => (typeof p[k] === "string" ? (p[k] as string) : fb);
  const num = (k: string, fb: number): number => (typeof p[k] === "number" ? (p[k] as number) : fb);

  switch (beat.kind) {
    case "willsmith_compare":
      return (
        <WillSmithCompare
          mode={str("mode", "2023") === "2026" ? "2026" : "2023"}
          videoSrc={str("videoSrc", "ai2027/video/v8_willsmith_2023_crop.mp4")}
          yearLabel={str("yearLabel", "2023")}
          caption={str("caption", "")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "time_bar_30v2":
      return (
        <TimeBar30v2
          humanMinutes={num("humanMinutes", 30)}
          agentMinutes={num("agentMinutes", 2)}
          headline={str("headline", "Routine task turnaround collapsed 15x")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
          beatStartSec={beat.startSec}
          internalStateShifts={beat.internalStateShifts}
        />
      );
    case "piano_roll_59":
      return (
        <PianoRoll59
          stage={(str("stage", "miss_12") as "miss_12" | "practice" | "clean_59")}
          totalNotes={num("totalNotes", 59)}
          missedNotes={num("missedNotes", 0)}
          attemptLabel={str("attemptLabel", "")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
          beatStartSec={beat.startSec}
          internalStateShifts={beat.internalStateShifts}
        />
      );
    case "map_stanford":
      return (
        <EditorialMap
          variant="stanford"
          fromLabel={str("fromLabel", "STANFORD · CA")}
          toLabel={str("toLabel", "ADP · NJ")}
          edition={str("edition")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "map_yale":
      return (
        <EditorialMap
          variant="yale"
          fromLabel={str("fromLabel", "NY FED")}
          toLabel={str("toLabel", "YALE BUDGET LAB · CT")}
          note={str("note")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "map_pacific":
      return (
        <EditorialMap
          variant="pacific"
          stage={str("stage")}
          fromLabel={str("fromLabel", "CALIFORNIA")}
          toLabel={str("toLabel", "BEIJING")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "adp_chart":
      return (
        <AdpChart
          stage={str("stage", "drop_19pct") as "steady_30s40s" | "drop_19pct" | "yale_controls_hold"}
          headline={str("headline", "")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "press_card":
      return (
        <EditorialPressCard
          dark={Boolean(p.dark)}
          masthead={str("masthead")}
          date={str("date")}
          headline={str("headline")}
          bodyBefore={str("bodyBefore")}
          highlight={str("highlight")}
          bodyAfter={str("bodyAfter")}
          portraitSrc={typeof p.portraitSrc === "string" ? p.portraitSrc : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "imf_chart":
      return (
        <ImfChart
          stage={str("stage", "global_40") as "global_40" | "advanced_60"}
          globalPct={num("globalPct", 40)}
          advancedPct={num("advancedPct", 60)}
          headline={str("headline")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "lily_doubling_diagram":
      return (
        <LilyDoublingDiagram
          stage={
            str("stage", "question_half") as
              | "question_half"
              | "guess_day15"
              | "reveal_day29"
              | "day28_48h"
              | "day28_75pct_open"
          }
          day={num("day", 0)}
          pctFilled={num("pctFilled", 50)}
          label={str("label")}
          sub={str("sub")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "metr_chart":
      return (
        <MetrChart
          stage={
            str("stage", "intro_metric") as
              | "intro_metric"
              | "gpt4_5min"
              | "2026_5hrs"
              | "doubling_7mo"
              | "doubling_89d"
              | "every_3mo"
          }
          headline={str("headline")}
          highlightLabel={typeof p.highlightLabel === "string" ? p.highlightLabel : undefined}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
          beatStartSec={beat.startSec}
          internalStateShifts={beat.internalStateShifts}
        />
      );
    case "compute3d_v2": {
      const firstShift = beat.internalStateShifts?.[0];
      const shiftFrame = firstShift
        ? Math.max(0, (firstShift.atSec - beat.startSec) * FERN_FULL_FPS)
        : undefined;
      return (
        <ComputeGridV2
          phase={str("phase", "swarm") as "swarm" | "overclock" | "funnel"}
          stamp={typeof p.stamp === "string" ? p.stamp : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
          shiftFrame={shiftFrame}
        />
      );
    }
    case "edge_split_forks":
      return (
        <EdgeSplitForks
          stage={str("stage", "ending_1_look") as "ending_1_look" | "ending_1_brakes" | "ending_2"}
          leftTitle={str("leftTitle", "ENDING 1")}
          leftSub={str("leftSub")}
          rightTitle={str("rightTitle", "ENDING 2")}
          rightSub={str("rightSub")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "fc_miss_stocks":
      return (
        <FactCheckLedgerRow
          rowIndex={num("rowIndex", 1)}
          claim={str("claim")}
          forecastDate={str("forecastDate")}
          reality={str("reality")}
          verdict="MISS"
          source={str("source")}
          photoSrc="ai2027/img/nyse_entrance.jpg"
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "fc_miss_protest":
      return (
        <FactCheckLedgerRow
          rowIndex={num("rowIndex", 2)}
          claim={str("claim")}
          forecastDate={str("forecastDate")}
          reality={str("reality")}
          verdict="MISS"
          source={str("source")}
          photoSrc="ai2027/img/us_capitol.jpg"
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "fc_miss_beijing":
      return (
        <FactCheckLedgerRow
          rowIndex={num("rowIndex", 3)}
          claim={str("claim")}
          forecastDate={str("forecastDate")}
          reality={str("reality")}
          verdict="MISS"
          source={str("source")}
          photoSrc="ai2027/img/beijing_skyline.jpg"
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "fc_hit_agents":
      return (
        <FactCheckLedgerRow
          rowIndex={num("rowIndex", 1)}
          claim={str("claim")}
          forecastDate={str("forecastDate")}
          reality={str("reality")}
          verdict="HIT"
          source={str("source")}
          photoSrc="ai2027/img/programmers_coding.jpg"
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "fc_hit_power":
      return (
        <FactCheckLedgerRow
          rowIndex={num("rowIndex", 2)}
          claim={str("claim")}
          forecastDate={str("forecastDate")}
          reality={str("reality")}
          verdict="HIT"
          source={str("source")}
          photoSrc="ai2027/img/electrical_substation.jpg"
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "fc_hit_revenue":
      return (
        <FactCheckRevenueBar
          stage={str("stage", "forecast_35b") as "forecast_35b" | "actual_50b"}
          forecastB={num("forecastB", 35)}
          actualB={num("actualB", 50)}
          headline={str("headline")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "tracker_70_90":
      return (
        <Tracker7090
          lowPct={num("lowPct", 70)}
          highPct={num("highPct", 90)}
          headline={str("headline")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "gary_marcus_quote":
      return (
        <GaryMarcusQuote
          portraitSrc={str("portraitSrc", "ai2027/img/gary_marcus.jpg")}
          speaker={str("speaker", "Gary Marcus")}
          role={str("role")}
          quote={str("quote")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "callback_chamber":
      return (
        <CallbackChamber
          mode={str("mode", "wide_callback")}
          stamp={typeof p.stamp === "string" ? p.stamp : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "wharton_chart":
      return (
        <WhartonChart
          stage={
            str("stage", "fast_48") as
              | "fast_48"
              | "drop_17"
              | "drop_vs_noai"
              | "hollow_muscle"
              | "coach_127"
          }
          headline={str("headline")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
          beatStartSec={beat.startSec}
          internalStateShifts={beat.internalStateShifts}
        />
      );
    case "donut_77_pct":
      return (
        <Donut77Pct
          stage={str("stage", "sweep_77") as "sweep_77" | "not_model_flaw"}
          pct={num("pct", 77)}
          remainderPct={num("remainderPct", 23)}
          headline={str("headline")}
          segmentLabel={str("segmentLabel", "Workflows, data & blind trust")}
          remainderLabel={str("remainderLabel", "Model capability")}
          source={str("source")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "euv_end_card":
      return (
        <EuvEndCard
          headline={str("headline", "THE $380M MACHINE")}
          sub={str("sub", "WATCH NEXT →")}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    default:
      return (
        <AbsoluteFill
          style={{
            backgroundColor: PALETTE.void,
            alignItems: "center",
            justifyContent: "center",
            color: PALETTE.paperInk,
            fontFamily: FONT_MONO,
            fontSize: 28,
          }}
        >
          {beat.id} · {beat.kind}
        </AbsoluteFill>
      );
  }
};

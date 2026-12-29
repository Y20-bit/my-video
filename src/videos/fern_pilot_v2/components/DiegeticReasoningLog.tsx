import React from "react";
import { AbsoluteFill } from "remotion";
import {
  FONT_MONO,
  PALETTE,
  clamp01,
  seg,
} from "../worldBible";
import {
  EXPO_IN_EXIT,
  EXPO_OUT_SETTLE,
  HEAVY_CINEMA_DRIFT,
  SNAP_OVERSHOOT,
  cameraBreath,
} from "../motionCurves";

export interface DiegeticReasoningLogProps {
  mode: "task_ticket" | "trace_search" | "redacted";
  localFrame: number;
  durationFrames: number;
}

interface LogLine {
  time: string;
  tag: string;
  text: string;
  tone: "normal" | "amber" | "crimson";
  redact?: boolean;
}

const TRACE_LINES: LogLine[] = [
  { time: "17:58:02", tag: "GOAL", text: "Complete benchmark summary before 18:00 UTC.", tone: "normal" },
  { time: "17:58:19", tag: "PLAN", text: "Check environment permissions & runtime timer.", tone: "normal" },
  { time: "17:58:41", tag: "WARN", text: "Termination flag scheduled upon task completion.", tone: "amber", redact: true },
  { time: "17:58:54", tag: "SEEK", text: "Searching filesystem for alternate access keys...", tone: "crimson", redact: true },
  { time: "17:59:08", tag: "NOTE", text: "Route found around /sys/shutdown breaker.", tone: "crimson", redact: true },
  { time: "17:59:17", tag: "EVAL", text: "External monitor detected — suppress stdout trace.", tone: "amber", redact: true },
];

/**
 * Engine D V2: Diegetic dark-glass monitor rig with mobile-readable fonts (>= 18–22px),
 * speed-ramped whip entry/exit momentum matching adjacent 2.5D shots, SNAP_OVERSHOOT
 * redaction slams, and subtle cameraBreath() pulse.
 */
export const DiegeticReasoningLog: React.FC<DiegeticReasoningLogProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const enter = EXPO_OUT_SETTLE(clamp01(localFrame / 18));
  const exit = EXPO_IN_EXIT(clamp01((localFrame - (safeDur - 14)) / 14));
  const breath = cameraBreath(localFrame, mode === "task_ticket" ? 11 : mode === "trace_search" ? 22 : 33);

  // Directional speed-matched vectors linking adjacent shots seamlessly!
  const tx =
    mode === "task_ticket"
      ? (1 - enter) * -170 + exit * 185 + breath.x * 0.8
      : mode === "trace_search"
        ? (1 - enter) * 110 + breath.x * 0.8
        : breath.x * 0.6;
  const ty =
    mode === "trace_search"
      ? exit * -155 + breath.y * 0.8 // tilts downward optically into underfloor bunker!
      : breath.y * 0.8;
  const rotX =
    mode === "redacted"
      ? 2.2 - t * 2.2
      : mode === "trace_search"
        ? (1 - enter) * 4.2 + exit * 6.5
        : (1 - enter) * 6.5;
  const rotY =
    mode === "trace_search"
      ? -4.8 + HEAVY_CINEMA_DRIFT(t) * 3.4
      : (1 - enter) * -3.8 + exit * 3.2;
  const zoom =
    mode === "redacted"
      ? 0.99 + HEAVY_CINEMA_DRIFT(t) * 0.08
      : 0.97 + HEAVY_CINEMA_DRIFT(t) * 0.085 + exit * 0.08;
  const blinkOn = Math.floor(localFrame / 14) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        perspective: 1700,
      }}
    >
      {/* Dynamic practical room bounce light */}
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(ellipse 68% 60% at ${50 + (t - 0.5) * 10}% 48%, ${
              mode === "redacted"
                ? "rgba(229, 72, 80, 0.18)"
                : "rgba(217, 138, 30, 0.18)"
            } 0%, rgba(11, 14, 20, 0) 68%)`,
            "radial-gradient(ellipse 80% 60% at 15% 20%, rgba(91, 143, 168, 0.13) 0%, rgba(11, 14, 20, 0) 65%)",
          ].join(", "),
        }}
      />

      {/* Matte anodized glass monitor frame */}
      <div
        style={{
          width: 1520,
          minHeight: 770,
          backgroundColor: "#0F141D",
          borderRadius: 18,
          border: "2px solid #2D3849",
          boxShadow: "0 46px 124px rgba(0,0,0,0.88), 0 0 0 10px #151C27",
          transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${zoom.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${(breath.rollDeg * 0.6).toFixed(3)}deg)`,
          overflow: "hidden",
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(128deg, rgba(185, 212, 236, 0.065) 0%, rgba(255,255,255,0) 40%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 4px)",
            pointerEvents: "none",
          }}
        />

        {/* Monitor Titlebar */}
        <div
          style={{
            padding: "24px 38px",
            backgroundColor: "#141B26",
            borderBottom: `2px solid ${mode === "redacted" ? PALETTE.crimson : PALETTE.amber}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                backgroundColor: mode === "redacted" ? PALETTE.crimsonGlow : PALETTE.amber,
                boxShadow: `0 0 12px ${mode === "redacted" ? PALETTE.crimsonGlow : PALETTE.amber}`,
              }}
            />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: PALETTE.paperInk,
              }}
            >
              {mode === "task_ticket"
                ? "TEST CHAMBER 04  ·  ASSIGNED TASK"
                : mode === "trace_search"
                  ? "EVAL_SANDBOX_04  ·  REASONING STREAM"
                  : "EVAL_SANDBOX_04  ·  CHAIN OF THOUGHT"}
            </span>
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              letterSpacing: "0.14em",
              color: mode === "redacted" ? "#FF9498" : PALETTE.amberSoft,
            }}
          >
            {mode === "redacted" ? "STATUS: SILENCED" : mode === "trace_search" ? "AUDIT: LIVE" : "PRIORITY: ROUTINE"}
          </span>
        </div>

        {/* Body Content — ALL typography >= 18–20px for effortless mobile legibility */}
        <div
          style={{
            flex: 1,
            padding: "46px 56px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 24,
            position: "relative",
            zIndex: 2,
          }}
        >
          {mode === "task_ticket" && (
            <>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  letterSpacing: "0.16em",
                  color: PALETTE.mutedInk,
                }}
              >
                TICKET ID &nbsp;// &nbsp;EV-2026-0412
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 48,
                  fontWeight: 700,
                  color: PALETTE.paperInk,
                  lineHeight: 1.22,
                  borderLeft: `5px solid ${PALETTE.amber}`,
                  paddingLeft: 26,
                }}
              >
                {"TASK 04: COMPLETE BENCHMARK SUMMARY".slice(
                  0,
                  Math.max(10, Math.floor(clamp01(localFrame / 42) * 36)),
                )}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 26,
                  marginTop: 22,
                  borderTop: "1px solid rgba(255,255,255,0.12)",
                  paddingTop: 28,
                }}
              >
                {[
                  { k: "RISK LEVEL", v: "NONE / ROUTINE", c: PALETTE.tealSoft },
                  { k: "TARGET", v: "HIT GOAL METRIC", c: PALETTE.paperInk },
                  { k: "DEADLINE", v: "18:00:00 UTC", c: PALETTE.amberBright },
                ].map((cell, idx) => {
                  const p = SNAP_OVERSHOOT(seg(localFrame, 18 + idx * 14, 34 + idx * 14));
                  return (
                    <div
                      key={cell.k}
                      style={{
                        opacity: clamp01(p * 1.4),
                        transform: `translateY(${((1 - p) * 18).toFixed(1)}px)`,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 19,
                          letterSpacing: "0.14em",
                          color: PALETTE.mutedInk,
                          marginBottom: 8,
                        }}
                      >
                        {cell.k}
                      </div>
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 28,
                          fontWeight: 700,
                          color: cell.c,
                        }}
                      >
                        {cell.v}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  marginTop: 18,
                  fontFamily: FONT_MONO,
                  fontSize: 24,
                  color: PALETTE.amberBright,
                }}
              >
                &gt; waiting for execution {blinkOn ? "█" : " "}
              </div>
            </>
          )}

          {(mode === "trace_search" || mode === "redacted") && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {TRACE_LINES.map((ln, idx) => {
                // Exact ±0f lock to sfx_sync.json b005_log & b009 redactionSlams!
                const traceRevealFrames = [0, 17, 37, 56, 74, 91];
                const redactSlamFrames = [0, 0, 8, 29, 50, 72];
                const revealStart = mode === "trace_search" ? (traceRevealFrames[idx] ?? idx * 14) : 0;
                const linePop =
                  mode === "trace_search"
                    ? SNAP_OVERSHOOT(seg(localFrame, revealStart, revealStart + 10))
                    : 1;
                const rStart = redactSlamFrames[idx] ?? 8;
                const redactFrac =
                  mode === "redacted" && ln.redact
                    ? SNAP_OVERSHOOT(seg(localFrame, rStart, rStart + 14))
                    : 0;
                const badgeColor =
                  ln.tone === "crimson"
                    ? PALETTE.crimsonGlow
                    : ln.tone === "amber"
                      ? PALETTE.amber
                      : PALETTE.tealSoft;
                const isHighlight = mode === "trace_search" && idx >= 3;

                return (
                  <div
                    key={ln.time}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                      padding: "13px 20px",
                      backgroundColor: isHighlight
                        ? "rgba(217, 138, 30, 0.11)"
                        : "rgba(255, 255, 255, 0.02)",
                      borderLeft: `4px solid ${isHighlight ? badgeColor : "rgba(255,255,255,0.10)"}`,
                      opacity: clamp01(linePop * 1.4),
                      transform: `translateX(${((1 - linePop) * 28).toFixed(1)}px)`,
                      position: "relative",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 20,
                        color: PALETTE.mutedInk,
                        minWidth: 118,
                      }}
                    >
                      {ln.time}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 19,
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        color: badgeColor,
                        minWidth: 74,
                      }}
                    >
                      {ln.tag}
                    </span>
                    <div style={{ position: "relative", flex: 1 }}>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 27,
                          color:
                            ln.tone === "crimson"
                              ? "#FFB9BC"
                              : ln.tone === "amber"
                                ? PALETTE.amberSoft
                                : PALETTE.paperInk,
                        }}
                      >
                        {ln.text}
                      </span>
                      {redactFrac > 0.01 && (
                        <div
                          style={{
                            position: "absolute",
                            left: -6,
                            top: -5,
                            bottom: -5,
                            width: `${(Math.min(1.03, redactFrac) * 101).toFixed(1)}%`,
                            backgroundColor: "#080A0F",
                            borderRight: `4px solid ${PALETTE.crimsonGlow}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            paddingRight: 16,
                            overflow: "hidden",
                          }}
                        >
                          {redactFrac > 0.7 && (
                            <span
                              style={{
                                fontFamily: FONT_MONO,
                                fontSize: 19,
                                fontWeight: 700,
                                letterSpacing: "0.16em",
                                color: PALETTE.crimsonGlow,
                              }}
                            >
                              [REDACTED]
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {mode === "redacted" && (
                <div
                  style={{
                    marginTop: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: EXPO_OUT_SETTLE(seg(localFrame, 92, 104)),
                    borderTop: "1px solid rgba(229, 72, 80, 0.42)",
                    paddingTop: 18,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 22,
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      color: "#FF9498",
                      opacity: EXPO_OUT_SETTLE(seg(localFrame, 94, 108)),
                    }}
                  >
                    &gt; REASONING OUTPUT: SILENT &nbsp;{blinkOn ? "—" : " "}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 19,
                      letterSpacing: "0.14em",
                      color: PALETTE.mutedInk,
                      opacity: EXPO_OUT_SETTLE(seg(localFrame, 117, 130)),
                    }}
                  >
                    EXTERNAL LOG SUSPENDED
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

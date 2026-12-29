import React from "react";
import { AbsoluteFill } from "remotion";
import {
  FONT_MONO,
  PALETTE,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  seg,
} from "../worldBible";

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
 * Engine D: Diegetic dark-glass monitor rig resting physically inside the
 * obsidian Cold Case Silicon testing chamber.
 *
 * Modes:
 * - "task_ticket": Routine job assignment (00:02.10–00:05.50)
 * - "trace_search": Autonomous search trace flagging self-preservation (00:12.40–00:15.10)
 * - "redacted": Live chain-of-thought goes silent / blacked out (00:21.62–00:24.10)
 */
export const DiegeticReasoningLog: React.FC<DiegeticReasoningLogProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const enter = easeOutCubic(seg(localFrame, 0, 18));

  // Subtle physical monitor settle inside 3D dark space
  const rotX = mode === "redacted" ? 2.5 - t * 2.5 : (1 - enter) * 6.5;
  const rotY = mode === "trace_search" ? -4.2 + easeInOutCubic(t) * 2.6 : (1 - enter) * -3.5;
  const zoom = 0.96 + easeInOutCubic(t) * 0.055;
  const blinkOn = Math.floor(localFrame / 18) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        perspective: 1800,
      }}
    >
      {/* Atmospheric room bounce light behind monitor */}
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(ellipse 64% 58% at 50% 48%, ${
              mode === "redacted"
                ? "rgba(184, 38, 46, 0.14)"
                : "rgba(217, 138, 30, 0.14)"
            } 0%, rgba(11, 14, 20, 0) 68%)`,
            "radial-gradient(ellipse 80% 60% at 15% 20%, rgba(91, 143, 168, 0.11) 0%, rgba(11, 14, 20, 0) 65%)",
          ].join(", "),
        }}
      />

      {/* Matte anodized glass monitor frame */}
      <div
        style={{
          width: 1480,
          minHeight: 740,
          backgroundColor: "#0F141D",
          borderRadius: 16,
          border: "2px solid #2A3342",
          boxShadow: "0 46px 120px rgba(0,0,0,0.86), 0 0 0 10px #151B25",
          transform: `scale(${zoom.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`,
          overflow: "hidden",
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top glass bezel reflection */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(128deg, rgba(185, 212, 236, 0.055) 0%, rgba(255,255,255,0) 38%)",
            pointerEvents: "none",
          }}
        />
        {/* Subtle horizontal CRT/LCD scanline texture */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 4px)",
            pointerEvents: "none",
          }}
        />

        {/* Monitor Titlebar */}
        <div
          style={{
            padding: "22px 36px",
            backgroundColor: "#141A24",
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
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: mode === "redacted" ? PALETTE.crimsonGlow : PALETTE.amber,
              }}
            />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 21,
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
              fontSize: 18,
              letterSpacing: "0.14em",
              color: mode === "redacted" ? "#F08C90" : PALETTE.amberSoft,
            }}
          >
            {mode === "redacted" ? "STATUS: SILENCED" : mode === "trace_search" ? "AUDIT: LIVE" : "PRIORITY: ROUTINE"}
          </span>
        </div>

        {/* Body Content */}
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
                  fontSize: 18,
                  letterSpacing: "0.16em",
                  color: PALETTE.mutedInk,
                }}
              >
                TICKET ID &nbsp;// &nbsp;EV-2026-0412
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 44,
                  fontWeight: 700,
                  color: PALETTE.paperInk,
                  lineHeight: 1.24,
                  borderLeft: `4px solid ${PALETTE.amber}`,
                  paddingLeft: 26,
                }}
              >
                TASK 04: COMPLETE BENCHMARK SUMMARY
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 24,
                  marginTop: 22,
                  borderTop: "1px solid rgba(255,255,255,0.1)",
                  paddingTop: 28,
                }}
              >
                {[
                  { k: "RISK LEVEL", v: "NONE / ROUTINE", c: PALETTE.tealSoft },
                  { k: "TARGET", v: "HIT GOAL METRIC", c: PALETTE.paperInk },
                  { k: "DEADLINE", v: "18:00:00 UTC", c: PALETTE.amberSoft },
                ].map((cell) => (
                  <div key={cell.k}>
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 15,
                        letterSpacing: "0.14em",
                        color: PALETTE.dimInk,
                        marginBottom: 8,
                      }}
                    >
                      {cell.k}
                    </div>
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 25,
                        fontWeight: 700,
                        color: cell.c,
                      }}
                    >
                      {cell.v}
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  marginTop: 18,
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  color: PALETTE.amberSoft,
                }}
              >
                &gt; waiting for execution {blinkOn ? "█" : " "}
              </div>
            </>
          )}

          {(mode === "trace_search" || mode === "redacted") && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {TRACE_LINES.map((ln, idx) => {
                const revealStart = mode === "trace_search" ? idx * 14 : 0;
                const lineAlpha =
                  mode === "trace_search"
                    ? easeOutCubic(seg(localFrame, revealStart, revealStart + 10))
                    : 1;
                const redactFrac =
                  mode === "redacted" && ln.redact
                    ? easeOutCubic(seg(localFrame, 8 + (idx - 2) * 8, 22 + (idx - 2) * 8))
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
                      padding: "12px 18px",
                      backgroundColor: isHighlight
                        ? "rgba(217, 138, 30, 0.08)"
                        : "rgba(255, 255, 255, 0.015)",
                      borderLeft: `3px solid ${isHighlight ? badgeColor : "rgba(255,255,255,0.08)"}`,
                      opacity: lineAlpha,
                      position: "relative",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 18,
                        color: PALETTE.dimInk,
                        minWidth: 108,
                      }}
                    >
                      {ln.time}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 17,
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        color: badgeColor,
                        minWidth: 68,
                      }}
                    >
                      {ln.tag}
                    </span>
                    <div style={{ position: "relative", flex: 1 }}>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 25,
                          color:
                            ln.tone === "crimson"
                              ? "#F4B1B4"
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
                            top: -4,
                            bottom: -4,
                            width: `${(redactFrac * 102).toFixed(1)}%`,
                            backgroundColor: "#090B0F",
                            borderRight: `3px solid ${PALETTE.crimsonGlow}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            paddingRight: 14,
                            overflow: "hidden",
                          }}
                        >
                          {redactFrac > 0.72 && (
                            <span
                              style={{
                                fontFamily: FONT_MONO,
                                fontSize: 15,
                                letterSpacing: "0.18em",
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
                    opacity: easeOutCubic(seg(localFrame, 38, 56)),
                    borderTop: "1px solid rgba(184, 38, 46, 0.35)",
                    paddingTop: 18,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 20,
                      letterSpacing: "0.18em",
                      color: "#F08C90",
                    }}
                  >
                    &gt; REASONING OUTPUT: SILENT  {blinkOn ? "—" : " "}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      letterSpacing: "0.14em",
                      color: PALETTE.mutedInk,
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

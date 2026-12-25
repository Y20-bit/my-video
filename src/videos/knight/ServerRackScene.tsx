import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  InkCircle,
  continuousDrift,
  easeInOutCubic,
  easeOutCubic,
  seg,
  springSnap,
} from "../../lib/nitish-doc";
import type { DocBeat } from "../../lib/nitish-doc";
import { getCueLocalRange, getCueProgress } from "./timeline";

export interface ServerRackSceneProps {
  beat: DocBeat;
  localFrame: number;
  durationFrames: number;
}

interface BladeMeta {
  id: string;
  rack: "RACK-A" | "RACK-B";
  slot: string;
  role: string;
  ip: string;
}

const BLADES: BladeMeta[] = [
  { id: "SRV-01", rack: "RACK-A", slot: "U01", role: "SMARS ROUTER", ip: "10.24.18.101" },
  { id: "SRV-02", rack: "RACK-A", slot: "U02", role: "SMARS ROUTER", ip: "10.24.18.102" },
  { id: "SRV-03", rack: "RACK-A", slot: "U03", role: "SMARS ROUTER", ip: "10.24.18.103" },
  { id: "SRV-04", rack: "RACK-A", slot: "U04", role: "SMARS ROUTER", ip: "10.24.18.104" },
  { id: "SRV-05", rack: "RACK-B", slot: "U05", role: "SMARS ROUTER", ip: "10.24.18.105" },
  { id: "SRV-06", rack: "RACK-B", slot: "U06", role: "SMARS ROUTER", ip: "10.24.18.106" },
  { id: "SRV-07", rack: "RACK-B", slot: "U07", role: "SMARS ROUTER", ip: "10.24.18.107" },
  { id: "SRV-08", rack: "RACK-B", slot: "U08", role: "SMARS ROUTER", ip: "10.24.18.108" },
];

/**
 * Beat 3 (eight_servers): 8 blade servers in Jersey City data center.
 * Choreographed to timeline.json cues 6..14:
 * - Cues 6..9: Rack overview push-in + deployment banner
 * - Cues 10..11: SRV-01 locks emerald green v2012.08
 * - Cues 12..13: SRV-02..SRV-07 cascade emerald green sequentially
 * - Cue 14: Camera pushes onto SRV-08 flashing SKIPPED · 2003 LEGACY with DOM-locked InkCircle
 */
export const ServerRackScene: React.FC<ServerRackSceneProps> = ({
  beat,
  localFrame,
  durationFrames,
}) => {
  const { fps } = useVideoConfig();

  // Cue timing windows inside localFrame
  const cue7Prog = getCueProgress(beat, 7, localFrame);
  const cue10Range = getCueLocalRange(beat, 10);
  const cue11Range = getCueLocalRange(beat, 11);
  const cue12Range = getCueLocalRange(beat, 12);
  const cue13Range = getCueLocalRange(beat, 13);
  const cue14Range = getCueLocalRange(beat, 14);

  // Deployment banner & rack entrance
  const enterP = easeOutCubic(seg(localFrame, 0, Math.round(fps * 0.4)));
  const bannerP = easeOutCubic(seg(localFrame, Math.round(fps * 0.25), Math.round(fps * 0.7)));

  // Server 1 lock-in right between cue 10 ("Server one,") and cue 11 ("updated.")
  const srv1At = cue10Range.startLocal + Math.round((cue11Range.endLocal - cue10Range.startLocal) * 0.55);

  // Servers 2..7 cascade cleanly across cue 12..13 ("Server two through seven, updated.")
  const cascadeStart = cue12Range.startLocal + 4;
  const cascadeEnd = cue13Range.startLocal + 10;
  const cascadeStep = (cascadeEnd - cascadeStart) / 6;

  const getBladeUpdateProgress = (idx: number): number => {
    if (idx === 0) {
      return springSnap(localFrame, srv1At, fps, { damping: 16, stiffness: 260 });
    }
    if (idx >= 1 && idx <= 6) {
      const triggerAt = Math.round(cascadeStart + (idx - 1) * cascadeStep);
      return springSnap(localFrame, triggerAt, fps, { damping: 16, stiffness: 270 });
    }
    return 0; // SRV-08 is accidentally skipped!
  };

  // SRV-08 alert & camera focus push-in during cue 14 ("He accidentally skipped server eight.")
  const skipTrigger = cue14Range.startLocal + Math.round((cue14Range.endLocal - cue14Range.startLocal) * 0.28);
  const skipAlertP = easeOutCubic(seg(localFrame, skipTrigger, skipTrigger + Math.round(fps * 0.28)));
  const focusPush = easeInOutCubic(seg(localFrame, skipTrigger - 6, skipTrigger + Math.round(fps * 0.65)));
  const inkCircleP = easeOutCubic(seg(localFrame, skipTrigger + 8, skipTrigger + Math.round(fps * 0.55)));

  // Count updated servers for terminal banner
  const updatedCount = BLADES.reduce((acc, _, idx) => {
    return acc + (getBladeUpdateProgress(idx) > 0.5 ? 1 : 0);
  }, 0);

  // Continuous camera drift + smooth push-in toward bottom-right SRV-08 on Cue 14
  const drift = continuousDrift(localFrame, durationFrames, {
    scaleFrom: 0.99,
    scaleTo: 1.045,
    xFrom: 8,
    xTo: -8,
    yFrom: 6,
    yTo: -6,
  });

  const camScale = drift.scale + focusPush * 0.17;
  const camX = drift.x - focusPush * 165;
  const camY = drift.y - focusPush * 105;
  const camRotY = interpolate(cue7Prog, [0, 1], [-2.8, 1.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) * (1 - focusPush * 0.65);

  const pulsePhase = (localFrame / Math.max(1, fps)) * Math.PI * 2;
  const errorFlash = skipAlertP * (0.65 + 0.35 * Math.sin(pulsePhase * 3.2));

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 92% 88% at 50% 48%, #261014 0%, #140D11 55%, #0A0B0F 100%)",
        overflow: "hidden",
      }}
    >
      {/* Textured crimson/obsidian data-center backdrop */}
      <Img
        src={staticFile("knight/crimson_desk.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.34,
          filter: "contrast(1.18) brightness(0.78)",
        }}
      />

      {/* Subtle architectural data-center grid */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.36 }}
      >
        <defs>
          <pattern id="rack-bg-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="rgba(20, 214, 198, 0.14)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#rack-bg-grid)" />
      </svg>

      {/* 3D Perspective Rack Rig */}
      <AbsoluteFill
        style={{
          perspective: "1400px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 1700,
            height: 920,
            transform: `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, 0px) rotateX(${(3.4 * (1 - focusPush * 0.5)).toFixed(2)}deg) rotateY(${camRotY.toFixed(2)}deg) scale(${(camScale * (0.975 + 0.025 * enterP)).toFixed(4)})`,
            transformStyle: "preserve-3d",
            display: "flex",
            flexDirection: "column",
            gap: 22,
            opacity: 1,
          }}
        >
          {/* Deployment Terminal Banner */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 28px",
              borderRadius: 10,
              backgroundColor: "rgba(13, 17, 23, 0.92)",
              border: `2px solid ${skipAlertP > 0.2 ? "rgba(225, 14, 14, 0.65)" : "rgba(20, 214, 198, 0.42)"}`,
              boxShadow: "0 18px 42px rgba(0, 0, 0, 0.72)",
              opacity: bannerP * (1 - focusPush * 0.25),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: skipAlertP > 0.2 ? COLORS.crimsonInk : COLORS.cyanTrace,
                  boxShadow: `0 0 14px ${skipAlertP > 0.2 ? COLORS.crimsonInk : COLORS.cyanTrace}`,
                }}
              />
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  color: "#F3F6F8",
                }}
              >
                DEPLOYING SMARS_UPDATE_2012.08
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 17,
                  fontWeight: 700,
                  padding: "4px 12px",
                  borderRadius: 4,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  color: "rgba(226, 235, 238, 0.85)",
                }}
              >
                JERSEY CITY · NODE CLUSTER (8 BLADES)
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 800,
                  color: skipAlertP > 0.2 ? COLORS.amberWarn : "#34D399",
                  letterSpacing: "0.06em",
                }}
              >
                {updatedCount} / 8 UPDATED
                {skipAlertP > 0.2 ? " · ERR: SRV-08 SKIPPED" : ""}
              </span>
            </div>
          </div>

          {/* 2-Column x 4-Row Rack Chassis */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 28,
            }}
          >
            {[0, 1].map((colIdx) => {
              const rackBlades = BLADES.slice(colIdx * 4, colIdx * 4 + 4);
              const rackTitle = colIdx === 0 ? "RACK A · SERVERS 01–04" : "RACK B · SERVERS 05–08";
              return (
                <div
                  key={rackTitle}
                  style={{
                    background: "linear-gradient(175deg, #171B22 0%, #0E1116 100%)",
                    borderRadius: 14,
                    border: "2px solid rgba(255, 255, 255, 0.14)",
                    boxShadow:
                      "0 28px 64px rgba(0, 0, 0, 0.85), inset 0 0 40px rgba(0, 0, 0, 0.55)",
                    padding: "20px 24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
                      paddingBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 18,
                        fontWeight: 800,
                        letterSpacing: "0.1em",
                        color: "rgba(232, 238, 242, 0.82)",
                      }}
                    >
                      {rackTitle}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 15,
                        fontWeight: 700,
                        color: COLORS.cyanTrace,
                      }}
                    >
                      NYSE / NASDAQ LOW-LATENCY
                    </span>
                  </div>

                  {/* 4 Blade Rows */}
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 14,
                    }}
                  >
                    {rackBlades.map((blade, localIdx) => {
                      const globalIdx = colIdx * 4 + localIdx;
                      const isEighth = globalIdx === 7;
                      const okP = getBladeUpdateProgress(globalIdx);
                      const isUpdated = okP > 0.35;
                      const isAlert = isEighth && skipAlertP > 0.15;

                      // Dim servers 1..7 slightly as camera zooms onto SRV-08
                      const dimFactor = isEighth ? 1 : 1 - focusPush * 0.48;
                      const bladePop = isEighth
                        ? 1 + skipAlertP * 0.035
                        : 1 + Math.sin(okP * Math.PI) * 0.025;

                      const borderColor = isAlert
                        ? COLORS.crimsonInk
                        : isUpdated
                          ? "#10B981"
                          : "rgba(148, 163, 184, 0.28)";

                      const bgColor = isAlert
                        ? `rgba(74, 12, 16, ${(0.88 + 0.1 * errorFlash).toFixed(2)})`
                        : isUpdated
                          ? "rgba(11, 46, 36, 0.92)"
                          : "rgba(21, 27, 36, 0.92)";

                      const ledPulse = 0.55 + 0.45 * Math.sin(pulsePhase * 2.2 + globalIdx * 1.1);

                      return (
                        <div
                          key={blade.id}
                          style={{
                            flex: 1,
                            borderRadius: 10,
                            backgroundColor: bgColor,
                            border: `2.5px solid ${borderColor}`,
                            boxShadow: isAlert
                              ? `0 0 ${26 + 18 * errorFlash}px rgba(225, 14, 14, 0.65), inset 0 0 28px rgba(225, 14, 14, 0.22)`
                              : isUpdated
                                ? "0 0 20px rgba(16, 185, 129, 0.28)"
                                : "0 8px 18px rgba(0, 0, 0, 0.45)",
                            padding: "14px 20px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            opacity: dimFactor,
                            transform: `scale(${bladePop.toFixed(4)})`,
                            position: "relative",
                          }}
                        >
                          {/* Left: Status LED + Server ID + Role */}
                          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: 6,
                              }}
                            >
                              <span
                                style={{
                                  width: 14,
                                  height: 14,
                                  borderRadius: "50%",
                                  backgroundColor: isAlert
                                    ? COLORS.amberWarn
                                    : isUpdated
                                      ? "#34D399"
                                      : COLORS.cyanTrace,
                                  opacity: isAlert ? 0.55 + 0.45 * errorFlash : ledPulse,
                                  boxShadow: isAlert
                                    ? `0 0 14px ${COLORS.crimsonInk}`
                                    : isUpdated
                                      ? "0 0 12px #34D399"
                                      : `0 0 8px ${COLORS.cyanTrace}`,
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: FONT_MONO,
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: "rgba(255,255,255,0.5)",
                                }}
                              >
                                {blade.slot}
                              </span>
                            </div>

                            {/* Server vent slats */}
                            <div
                              style={{
                                display: "flex",
                                gap: 4,
                                paddingRight: 8,
                              }}
                            >
                              {[0, 1, 2, 3].map((v) => (
                                <span
                                  key={v}
                                  style={{
                                    width: 4,
                                    height: 36,
                                    borderRadius: 2,
                                    backgroundColor: "rgba(255, 255, 255, 0.14)",
                                  }}
                                />
                              ))}
                            </div>

                            <div>
                              <div
                                style={{
                                  fontFamily: FONT_CONDENSED,
                                  fontSize: 34,
                                  fontWeight: 900,
                                  letterSpacing: "0.04em",
                                  color: "#FFFFFF",
                                  lineHeight: 1.0,
                                }}
                              >
                                {blade.id}
                              </div>
                              <div
                                style={{
                                  fontFamily: FONT_MONO,
                                  fontSize: 15,
                                  fontWeight: 600,
                                  color: "rgba(220, 232, 236, 0.72)",
                                  marginTop: 4,
                                }}
                              >
                                {blade.role} · {blade.ip}
                              </div>
                            </div>
                          </div>

                          {/* Right: Version / Status Tag + DOM-Locked InkCircle on SKIPPED */}
                          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                            {isAlert ? (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 12,
                                  padding: "8px 18px",
                                  borderRadius: 6,
                                  backgroundColor: "rgba(225, 14, 14, 0.24)",
                                  border: `1.5px solid ${COLORS.amberWarn}`,
                                }}
                              >
                                <InkCircle
                                  progress={inkCircleP}
                                  color={COLORS.crimsonInk}
                                  strokeWidth={5}
                                  doubleRing
                                >
                                  <span
                                    style={{
                                      fontFamily: FONT_CONDENSED,
                                      fontSize: 28,
                                      fontWeight: 900,
                                      letterSpacing: "0.06em",
                                      color: COLORS.amberWarn,
                                    }}
                                  >
                                    SKIPPED
                                  </span>
                                </InkCircle>
                                <span
                                  style={{
                                    fontFamily: FONT_MONO,
                                    fontSize: 18,
                                    fontWeight: 800,
                                    color: "#FFD2D2",
                                  }}
                                >
                                  · 2003 LEGACY
                                </span>
                              </div>
                            ) : isUpdated ? (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                  padding: "8px 16px",
                                  borderRadius: 6,
                                  backgroundColor: "rgba(16, 185, 129, 0.18)",
                                  border: "1.5px solid #34D399",
                                }}
                              >
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                                  <path
                                    d="M5 12.5L9.5 17L19 7"
                                    stroke="#34D399"
                                    strokeWidth="3.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                                <span
                                  style={{
                                    fontFamily: FONT_MONO,
                                    fontSize: 20,
                                    fontWeight: 800,
                                    color: "#A7F3D0",
                                  }}
                                >
                                  v2012.08
                                </span>
                              </div>
                            ) : (
                              <div
                                style={{
                                  padding: "8px 16px",
                                  borderRadius: 6,
                                  backgroundColor: "rgba(148, 163, 184, 0.12)",
                                  border: "1px solid rgba(148, 163, 184, 0.26)",
                                  fontFamily: FONT_MONO,
                                  fontSize: 18,
                                  fontWeight: 700,
                                  color: "rgba(226, 232, 240, 0.72)",
                                }}
                              >
                                QUEUED · 2003 LEGACY
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      {/* Bottom Editorial Caption Strip synced to Cue 14 */}
      {skipAlertP > 0.05 && (
        <div
          style={{
            position: "absolute",
            left: 96,
            bottom: 42,
            padding: "12px 24px",
            borderRadius: 6,
            backgroundColor: "rgba(14, 10, 12, 0.90)",
            borderLeft: `6px solid ${COLORS.crimsonInk}`,
            boxShadow: "0 14px 34px rgba(0, 0, 0, 0.8)",
            opacity: skipAlertP,
            transform: `translateY(${((1 - skipAlertP) * 18).toFixed(1)}px)`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_BODY,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "0.04em",
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            ALERT: 7 OF 8 SERVERS UPDATED ·{" "}
            <span style={{ color: COLORS.amberWarn }}>SRV-08 REMAINS ON 2003 BUILD</span>
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

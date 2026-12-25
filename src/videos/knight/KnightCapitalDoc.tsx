import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  COLORS,
  ChapterSlamCard,
  ComingUpRibbon,
  DataArcChart,
  DocAtmosphere,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  HighlightMark,
  InkCircle,
  InkUnderline,
  MapDiorama3D,
  NewsprintCollage,
  PrimaryDocCard,
  TransitionDeck,
  clamp01,
  continuousDrift,
  easeOutCubic,
  seg,
  springSnap,
} from "../../lib/nitish-doc";
import type { DocBeat, TransitionSceneItem } from "../../lib/nitish-doc";
import { RogueTradesScene } from "./RogueTradesScene";
import { ServerRackScene } from "./ServerRackScene";
import { KNIGHT_TIMELINE, getCueLocalRange, getCueProgress, getKnightBeat } from "./timeline";

export interface KnightCapitalDocProps {
  withAudio?: boolean;
}

/**
 * Provides local frame & beat durationInFrames context to reusable nitish-doc SceneBlocks
 * rendered inside TransitionDeck without unmounting during pre/post transition overlaps.
 */
const LocalBeatScope: React.FC<{
  localFrame: number;
  durationFrames: number;
  children: React.ReactNode;
}> = ({ localFrame, durationFrames, children }) => {
  const globalFrame = useCurrentFrame();
  const safeDur = Math.max(1, durationFrames);
  const clampedLocal = Math.max(0, Math.min(safeDur - 1, localFrame));
  return (
    <Sequence from={globalFrame - clampedLocal} durationInFrames={safeDur} layout="none">
      {children}
    </Sequence>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 1: Cold Open (0..183)                                                 */
/* -------------------------------------------------------------------------- */

const ColdOpenBeat: React.FC<{
  beat: DocBeat;
  localFrame: number;
  durationFrames: number;
}> = ({ beat, localFrame, durationFrames }) => {
  const { fps } = useVideoConfig();

  const cue0Prog = getCueProgress(beat, 0, localFrame);
  const cue1Prog = getCueProgress(beat, 1, localFrame);
  const cue2Range = getCueLocalRange(beat, 2);
  const cue2Prog = getCueProgress(beat, 2, localFrame);

  const drift = continuousDrift(localFrame, durationFrames, {
    scaleFrom: 1.03,
    scaleTo: 1.13,
    rotateFromDeg: -4.0,
    rotateToDeg: -1.0,
    xFrom: -14,
    xTo: 14,
  });

  const dateEnter = easeOutCubic(seg(localFrame, 2, Math.round(fps * 0.35)));
  const clockEnter = easeOutCubic(seg(localFrame, cue2Range.startLocal - 6, cue2Range.startLocal + 16));

  // Crisp 24f (0.40s) archival evidence flash midway through Cue 2 (never black!)
  const flashStart = cue2Range.startLocal + 12;
  const flashEnd = flashStart + 24;
  const isFlash = localFrame >= flashStart && localFrame < flashEnd;
  const flashProg = seg(localFrame, flashStart, flashEnd);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 90% 85% at 50% 48%, #3B0A0F 0%, #1C0709 65%, #110506 100%)",
        overflow: "hidden",
      }}
    >
      {/* 3D Perspective Tilted Crimson-Duotone NYSE Archival Photo */}
      <AbsoluteFill style={{ perspective: "1400px" }}>
        <div
          style={{
            position: "absolute",
            inset: -120,
            transform: `translate3d(${drift.x.toFixed(1)}px, 0px, 0px) rotateX(3deg) rotateZ(${drift.rotateDeg.toFixed(2)}deg) scale(${drift.scale.toFixed(4)})`,
            transformOrigin: "center center",
          }}
        >
          <Img
            src={staticFile("knight/nyse_floor.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "grayscale(100%) contrast(1.25) brightness(0.86)",
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(125deg, rgba(185, 16, 28, 0.80) 0%, rgba(112, 10, 18, 0.72) 55%, rgba(24, 5, 8, 0.88) 100%)",
              mixBlendMode: "multiply",
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at 58% 42%, rgba(240, 56, 56, 0.26) 0%, rgba(0, 0, 0, 0) 60%)",
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Top-Left Distressed Crimson Ribbon */}
      <ComingUpRibbon label="AUGUST 1, 2012" sublabel="09:30 AM EDT" />

      {/* Lower-Left Kinetic Date & Digital Bell Stamp (crisp from frame 0) */}
      <div
        style={{
          position: "absolute",
          left: 88,
          bottom: 120,
          transform: `rotate(-2.4deg) translateY(${((1 - dateEnter) * 16).toFixed(1)}px) scale(${(0.96 + 0.04 * dateEnter).toFixed(4)})`,
          opacity: 0.9 + 0.1 * dateEnter,
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "8px 18px",
            borderRadius: 6,
            backgroundColor: "rgba(14, 15, 20, 0.9)",
            border: `1.5px solid ${COLORS.tungsten}`,
            marginBottom: 18,
            opacity: 0.85 + 0.15 * Math.max(cue0Prog, clockEnter),
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: COLORS.crimsonInk,
              boxShadow: `0 0 12px ${COLORS.crimsonInk}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "0.08em",
              color: "#FFFFFF",
            }}
          >
            {cue2Prog > 0.05 ? "09:30:00 AM · OPENING BELL" : "AUGUST 1ST, 2012"}
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 108,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "0.02em",
            lineHeight: 0.94,
            textShadow: "0 10px 36px rgba(0, 0, 0, 0.88)",
          }}
        >
          AUGUST 1, 2012
        </div>
        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: "#FFE7E7",
            marginTop: 12,
            textTransform: "uppercase",
            textShadow: "0 4px 18px rgba(0, 0, 0, 0.88)",
            opacity: clamp01(0.85 + 0.15 * cue1Prog),
          }}
        >
          09:30 AM · 45 MINUTES TO CATASTROPHE
        </div>
        <div
          style={{
            width: 380 * (0.42 + 0.58 * easeOutCubic(seg(localFrame, 0, Math.round(fps * 0.65)))),
            height: 7,
            backgroundColor: COLORS.highlightYellow,
            marginTop: 16,
          }}
        />
      </div>

      {/* Bottom-Right Location Tag */}
      <div
        style={{
          position: "absolute",
          right: 58,
          bottom: 40,
          fontFamily: FONT_MONO,
          fontSize: 20,
          fontWeight: 700,
          color: "rgba(255, 255, 255, 0.82)",
          letterSpacing: "0.06em",
          textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
        }}
      >
        WALL STREET · NEW YORK STOCK EXCHANGE
      </div>

      {/* Crisp Kinetic Evidence Flash (Aged Newsprint Paper Card, Zero Black Frames) */}
      {isFlash && (
        <AbsoluteFill
          style={{
            backgroundColor: COLORS.newsprint,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            zIndex: 35,
          }}
        >
          <Img
            src={staticFile("knight/paper_tex.jpg")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.72,
            }}
          />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              textAlign: "center",
              transform: `scale(${(1.03 + 0.05 * flashProg).toFixed(4)}) rotate(-1.2deg)`,
              padding: "36px 64px",
              borderTop: `6px solid ${COLORS.inkBlack}`,
              borderBottom: `6px solid ${COLORS.inkBlack}`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: COLORS.crimsonPanel,
                marginBottom: 14,
              }}
            >
              SEC ENFORCEMENT RECORD · AUG 1, 2012
            </div>
            <div
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 88,
                fontWeight: 900,
                lineHeight: 1.05,
                color: COLORS.inkBlack,
                letterSpacing: "-0.01em",
              }}
            >
              <span style={{ backgroundColor: COLORS.highlightYellow, padding: "2px 18px" }}>
                4M ROGUE TRADES
              </span>{" "}
              · $440M LOST
            </div>
          </div>
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,0,0,0) 42%, rgba(0,0,0,0.42) 100%)",
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 2: Across the River (183..503)                                        */
/* -------------------------------------------------------------------------- */

const AcrossRiverBeat: React.FC<{
  beat: DocBeat;
  localFrame: number;
  durationFrames: number;
}> = ({ beat, localFrame, durationFrames }) => {
  const cue5Range = getCueLocalRange(beat, 5);
  const cue5Prog = getCueProgress(beat, 5, localFrame);
  const bellSnap = easeOutCubic(clamp01(cue5Prog * 1.4));
  const bellPulse = (cue5Range.startLocal + 6) / Math.max(1, durationFrames);

  return (
    <AbsoluteFill>
      <MapDiorama3D
        mapTexSrc="knight/hudson_map.jpg"
        cloudASrc="knight/cloud_a.png"
        cloudBSrc="knight/cloud_b.png"
        titleLine1="WALL STREET"
        titleLine2="TO NEW JERSEY"
        routePoints={[
          [1320, 610],
          [930, 565],
          [520, 580],
        ]}
        routeRevealRange={[0.08, 0.56]}
        markers={[
          {
            x: 1320,
            y: 610,
            label: "WALL STREET · NYSE",
            sublabel: "MANHATTAN · 09:30 EDT",
            variant: "gold",
            revealAt: 0.12,
            pulseRingAt: bellPulse,
            pulseColor: COLORS.tungstenBright,
            offsetX: 110,
            offsetY: 115,
          },
          {
            x: 520,
            y: 580,
            label: "JERSEY CITY HUB",
            sublabel: "KNIGHT CAPITAL · 8 SERVERS",
            variant: "blue",
            revealAt: 0.36,
            offsetX: -110,
            offsetY: 115,
          },
        ]}
      />

      {/* Cue 5 Opening Bell HUD Badge */}
      {bellSnap > 0.02 && (
        <div
          style={{
            position: "absolute",
            right: 56,
            top: 44,
            zIndex: 40,
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 24px",
            borderRadius: 8,
            backgroundColor: "rgba(24, 18, 8, 0.92)",
            border: `2px solid ${COLORS.tungstenBright}`,
            boxShadow: "0 14px 36px rgba(0, 0, 0, 0.78), 0 0 24px rgba(240, 192, 96, 0.38)",
            opacity: bellSnap,
            transform: `scale(${(0.9 + 0.1 * bellSnap).toFixed(3)})`,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: COLORS.highlightYellow,
              boxShadow: `0 0 14px ${COLORS.highlightYellow}`,
            }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.08em",
              color: COLORS.tungstenBright,
            }}
          >
            09:30:00 · OPENING BELL RINGS
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 4: Buried 2003 Test Code (1239..1754)                                 */
/* -------------------------------------------------------------------------- */

const BuriedCodeBeat: React.FC<{
  beat: DocBeat;
  localFrame: number;
}> = ({ beat, localFrame }) => {
  const cue15Prog = getCueProgress(beat, 15, localFrame);
  const cue16Range = getCueLocalRange(beat, 16);
  const cue17Prog = getCueProgress(beat, 17, localFrame);
  const cue18Prog = getCueProgress(beat, 18, localFrame);

  // Sync underline, highlighter sweeps, and red ink circle directly to cue timestamps
  const ulProg = easeOutCubic(clamp01(cue15Prog * 0.6 + cue17Prog * 0.7));
  const hl1Start = cue16Range.startLocal + Math.round((cue16Range.endLocal - cue16Range.startLocal) * 0.36);
  const hl1Prog = easeOutCubic(seg(localFrame, hl1Start, hl1Start + 30));
  const circleStart = cue16Range.startLocal + Math.round((cue16Range.endLocal - cue16Range.startLocal) * 0.72);
  const circleProg = easeOutCubic(seg(localFrame, circleStart, circleStart + 26));
  const hl2Prog = easeOutCubic(clamp01(cue18Prog * 1.15));

  return (
    <PrimaryDocCard
      mode="terminal"
      masthead="SMARS_POWER_PEG · BUILD 2003"
      title="SRV-08 · LEGACY TEST FLAG REACTIVATED"
      source="SEC Release No. 34-70694 (Oct 2013)"
      paperTexSrc="knight/paper_tex.jpg"
      tiltStartDeg={-2.2}
      tiltEndDeg={0.6}
      body={
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 20px",
              borderRadius: 8,
              backgroundColor: "rgba(20, 214, 198, 0.14)",
              border: "1.5px solid rgba(20, 214, 198, 0.55)",
              fontSize: 24,
              fontWeight: 800,
              color: "#E8FAF7",
              letterSpacing: "0.05em",
            }}
          >
            <span>NODE: SRV-08 · POWER_PEG_LEGACY</span>
            <span style={{ color: COLORS.amberWarn }}>STATE: LIVE MARKET OVERRIDE</span>
          </div>

          <div style={{ fontSize: 30, color: COLORS.cyanTrace }}>
            [09:30:00.014 EDT] STATUS:{" "}
            <InkUnderline progress={ulProg} color={COLORS.crimsonInk} strokeWidth={5}>
              <span style={{ color: "#FFFFFF", fontWeight: 800 }}>REACTIVATED AT 09:30:00</span>
            </InkUnderline>
          </div>

          <div style={{ fontSize: 36, lineHeight: 1.54 }}>
            Dormant Power Peg test code{" "}
            <HighlightMark progress={hl1Prog} color={COLORS.highlightYellow}>
              <span style={{ color: hl1Prog > 0.25 ? "#111414" : "#E6F2F0", fontWeight: 800 }}>
                buried on that single machine since{" "}
                <InkCircle progress={circleProg} color={COLORS.crimsonInk} strokeWidth={5} doubleRing>
                  <span>2003</span>
                </InkCircle>
              </span>
            </HighlightMark>{" "}
            received live parent orders.
          </div>

          <div style={{ fontSize: 36, lineHeight: 1.54 }}>
            Cumulative quantity safeguard absent &rarr;{" "}
            <HighlightMark progress={hl2Prog} color={COLORS.highlightYellow}>
              <span style={{ color: hl2Prog > 0.25 ? "#111414" : "#E6F2F0", fontWeight: 800 }}>
                woke up and hijacked live markets
              </span>
            </HighlightMark>{" "}
            at 09:30 sharp.
          </div>
        </div>
      }
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 6: $440M Vanished (2301..2616)                                        */
/* -------------------------------------------------------------------------- */

const Vanished440mBeat: React.FC<{
  beat: DocBeat;
  localFrame: number;
}> = ({ beat, localFrame }) => {
  const { fps } = useVideoConfig();
  const cue23Prog = getCueProgress(beat, 23, localFrame);
  const cue24Prog = getCueProgress(beat, 24, localFrame);

  const hlLossProg = easeOutCubic(clamp01(cue23Prog * 1.25));
  const badgePop = cue24Prog > 0.02 ? easeOutCubic(clamp01((cue24Prog - 0.02) * 3.5)) : 0;
  const blink = 0.55 + 0.45 * Math.sin((localFrame / Math.max(1, fps)) * Math.PI * 5);

  return (
    <AbsoluteFill>
      <DataArcChart
        backdropTexSrc="knight/market_grid.png"
        totalLabel="45-MINUTE LOSS"
        totalValue="$440M"
        segments={[
          {
            label: "BURN RATE",
            valueText: "$10M/M",
            fraction: 0.48,
            color: COLORS.crimsonInk,
            highlight: true,
          },
          {
            label: "4M ORDERS",
            valueText: "4.0M",
            fraction: 0.3,
            color: COLORS.amberWarn,
          },
          {
            label: "154 STOCKS",
            valueText: "154",
            fraction: 0.22,
            color: COLORS.cyanTrace,
          },
        ]}
        caption={
          <span>
            <HighlightMark progress={hlLossProg} color={COLORS.highlightYellow}>
              <span style={{ color: hlLossProg > 0.25 ? "#141414" : "#FFFFFF", padding: "0 8px" }}>
                $440 MILLION VANISHED
              </span>
            </HighlightMark>{" "}
            IN 45 MINUTES
          </span>
        }
      />

      {/* Non-overlapping Top-Right NO KILL SWITCH Alert Pill (strictly hidden until Cue 24) */}
      {badgePop > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 64,
            top: 48,
            zIndex: 35,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 24px",
            borderRadius: 10,
            backgroundColor: "rgba(38, 10, 14, 0.94)",
            border: `2px solid ${COLORS.crimsonInk}`,
            boxShadow: "0 16px 38px rgba(0, 0, 0, 0.8), 0 0 26px rgba(225, 14, 14, 0.36)",
            opacity: badgePop,
            transform: `translateY(${((1 - badgePop) * -16).toFixed(1)}px)`,
          }}
        >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path
            d="M9 6V3M15 6V3M7 10H17L16 15C15.5 17 14 18 12 18C10 18 8.5 17 8 15L7 10ZM12 18V21"
            stroke={COLORS.amberWarn}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="3"
            y1="21"
            x2="21"
            y2="3"
            stroke={COLORS.crimsonInk}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
        <div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: "0.08em",
              color: "#FFFFFF",
              opacity: 0.72 + 0.28 * blink,
            }}
          >
            NO KILL SWITCH
          </div>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 15,
              fontWeight: 700,
              color: "#FECACA",
            }}
          >
            ENGINEERS UNABLE TO ISOLATE NODE
          </div>
        </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 7: Wall Street Titan Collapse (2616..2845)                             */
/* -------------------------------------------------------------------------- */

const TitanCollapseBeat: React.FC<{
  beat: DocBeat;
  localFrame: number;
}> = ({ beat, localFrame }) => {
  const cue25Range = getCueLocalRange(beat, 25);
  const span = Math.max(1, cue25Range.endLocal - cue25Range.startLocal);

  const circleProg = easeOutCubic(
    seg(localFrame, cue25Range.startLocal + Math.round(span * 0.42), cue25Range.startLocal + Math.round(span * 0.68)),
  );
  const hlProg = easeOutCubic(
    seg(localFrame, cue25Range.startLocal + Math.round(span * 0.65), cue25Range.startLocal + Math.round(span * 0.92)),
  );

  return (
    <NewsprintCollage
      backgroundTexSrc="knight/crimson_desk.jpg"
      thumbSrc="knight/crash_thumb.jpg"
      masthead="THE WALL STREET CHRONICLE"
      tiltStartDeg={-3.6}
      tiltEndDeg={-0.8}
      heroHeadline={
        <span>
          BILLION-DOLLAR TITAN{" "}
          <InkCircle progress={circleProg} color={COLORS.crimsonInk} strokeWidth={5.5} doubleRing>
            <span style={{ color: COLORS.crimsonPanel }}>COLLAPSED</span>
          </InkCircle>
        </span>
      }
      subHeadline={
        <span>
          $440M trading loss in{" "}
          <HighlightMark progress={hlProg} color={COLORS.highlightYellow}>
            <span style={{ color: COLORS.inkBlack, fontWeight: 900 }}>under an hour</span>
          </HighlightMark>{" "}
          cripples America&apos;s largest market maker
        </span>
      }
      secondaryClippings={[
        {
          masthead: "FINANCIAL DISPATCH",
          headline: "KCG SHARES PLUNGE 62%",
          body: "Market makers halted quotes across dozens of NYSE issues as automated routing orders overwhelmed liquidity desks within minutes of the opening bell.",
        },
        {
          masthead: "NEW JERSEY HERALD",
          headline: "JERSEY CITY NODE ISOLATED",
          body: "Technicians traced the runaway order stream to a dormant 2003 software flag left un-updated on the eighth high-speed routing server.",
        },
        {
          masthead: "MARKET STRUCTURE REVIEW",
          headline: "$440M EMERGENCY BAILOUT",
          body: "Knight Capital secured emergency capital financing after pre-tax trading losses exceeded four times its annual net income in forty-five minutes.",
        },
        {
          masthead: "CLEARING HOUSE GAZETTE",
          headline: "SEC ENFORCEMENT REVIEW",
          body: "Federal regulators cited inadequate deployment verification and lack of automated circuit-breaker kill switches on live market access gateways.",
        },
      ]}
      citation="SEC Release No. 34-70694 (2013)"
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Beat 8: One Missed Click Visual Slot (2845..2966)                          */
/* -------------------------------------------------------------------------- */

const ServerToggleSwitch: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const pulse = 0.5 + 0.5 * Math.sin((localFrame / Math.max(1, fps)) * Math.PI * 5.2);
  const snapIn = springSnap(localFrame, 6, fps, { damping: 16, stiffness: 260 });
  // Cursor approaches and stalls / misses right around frame 82..94 (matching mouse_click SFX!)
  const clickMove = easeOutCubic(seg(localFrame, 28, 86));
  const missPulse = easeOutCubic(seg(localFrame, 88, 102));

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: 24,
        padding: "20px 32px",
        borderRadius: 12,
        backgroundColor: "rgba(18, 21, 28, 0.94)",
        border: `2.5px solid ${COLORS.crimsonInk}`,
        boxShadow: `0 18px 46px rgba(0, 0, 0, 0.85), 0 0 ${(22 + 18 * pulse).toFixed(0)}px rgba(225, 14, 14, 0.42)`,
        transform: `scale(${(0.92 + 0.08 * snapIn + 0.02 * missPulse).toFixed(4)})`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            backgroundColor: COLORS.amberWarn,
            opacity: 0.55 + 0.45 * pulse,
            boxShadow: `0 0 14px ${COLORS.amberWarn}`,
          }}
        />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 28,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "0.06em",
          }}
        >
          SRV-08
        </span>
      </div>

      <span
        style={{
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 700,
          color: "rgba(226, 234, 240, 0.82)",
        }}
      >
        SMARS_v2012.08
      </span>

      {/* Unchecked SKIPPED toggle box */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 18px",
          borderRadius: 8,
          backgroundColor: "rgba(225, 14, 14, 0.22)",
          border: `2px solid ${COLORS.amberWarn}`,
        }}
      >
        <div
          style={{
            width: 26,
            height: 26,
            borderRadius: 4,
            border: `2.5px solid ${COLORS.amberWarn}`,
            backgroundColor: "rgba(10, 12, 16, 0.85)",
          }}
        />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 900,
            color: COLORS.amberWarn,
            letterSpacing: "0.08em",
          }}
        >
          SKIPPED
        </span>
      </div>

      {/* Subtle Cursor Arrow Hovering Past Checkbox */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          right: `${36 - (1 - clickMove) * 44}px`,
          bottom: `${-16 + (1 - clickMove) * 28}px`,
          filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.85))",
          transform: `scale(${1 - 0.14 * Math.sin(missPulse * Math.PI)})`,
        }}
      >
        <path
          d="M4 3L20 11L13 13.5L10.5 20.5L4 3Z"
          fill="#FFFFFF"
          stroke={COLORS.inkBlack}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Root Composition: KnightCapitalDoc                                         */
/* -------------------------------------------------------------------------- */

export const KnightCapitalDoc: React.FC<KnightCapitalDocProps> = ({ withAudio = true }) => {
  const { fps } = useVideoConfig();

  const b1 = getKnightBeat("cold_open");
  const b2 = getKnightBeat("across_river");
  const b3 = getKnightBeat("eight_servers");
  const b4 = getKnightBeat("buried_code");
  const b5 = getKnightBeat("rogue_trades");
  const b6 = getKnightBeat("vanished_440m");
  const b7 = getKnightBeat("titan_collapse");
  const b8 = getKnightBeat("one_missed_click");

  const scenes: TransitionSceneItem[] = [
    {
      id: b1.id,
      startFrame: b1.startFrame,
      endFrame: b1.endFrame,
      transitionIn: b1.transitionIn,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <ColdOpenBeat beat={b1} localFrame={localFrame} durationFrames={durationFrames} />
        </LocalBeatScope>
      ),
    },
    {
      id: b2.id,
      startFrame: b2.startFrame,
      endFrame: b2.endFrame,
      transitionIn: b2.transitionIn,
      transitionFrames: 14,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <AcrossRiverBeat beat={b2} localFrame={localFrame} durationFrames={durationFrames} />
        </LocalBeatScope>
      ),
    },
    {
      id: b3.id,
      startFrame: b3.startFrame,
      endFrame: b3.endFrame,
      transitionIn: b3.transitionIn,
      transitionFrames: 14,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <ServerRackScene beat={b3} localFrame={localFrame} durationFrames={durationFrames} />
        </LocalBeatScope>
      ),
    },
    {
      id: b4.id,
      startFrame: b4.startFrame,
      endFrame: b4.endFrame,
      transitionIn: b4.transitionIn,
      transitionFrames: 14,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <BuriedCodeBeat beat={b4} localFrame={localFrame} />
        </LocalBeatScope>
      ),
    },
    {
      id: b5.id,
      startFrame: b5.startFrame,
      endFrame: b5.endFrame,
      transitionIn: b5.transitionIn,
      transitionFrames: 10,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <RogueTradesScene beat={b5} localFrame={localFrame} durationFrames={durationFrames} />
        </LocalBeatScope>
      ),
    },
    {
      id: b6.id,
      startFrame: b6.startFrame,
      endFrame: b6.endFrame,
      transitionIn: b6.transitionIn,
      transitionFrames: 14,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <Vanished440mBeat beat={b6} localFrame={localFrame} />
        </LocalBeatScope>
      ),
    },
    {
      id: b7.id,
      startFrame: b7.startFrame,
      endFrame: b7.endFrame,
      transitionIn: b7.transitionIn,
      transitionFrames: 14,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <TitanCollapseBeat beat={b7} localFrame={localFrame} />
        </LocalBeatScope>
      ),
    },
    {
      id: b8.id,
      startFrame: b8.startFrame,
      endFrame: b8.endFrame,
      transitionIn: b8.transitionIn,
      transitionFrames: 12,
      render: (localFrame, durationFrames) => (
        <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
          <ChapterSlamCard
            textureSrc="knight/paper_tex.jpg"
            badge="AUGUST 1, 2012 · POST-MORTEM"
            title="ONE MISSED CLICK"
            subtitle="A $440 million Wall Street collapse from a single skipped server."
            accentColor={COLORS.crimsonStroke}
            visualSlot={<ServerToggleSwitch localFrame={localFrame} fps={fps} />}
          />
        </LocalBeatScope>
      ),
    },
  ];

  // Reference KNIGHT_TIMELINE.totalFrames so tree stays aligned with timeline.json
  const totalFrames = KNIGHT_TIMELINE.totalFrames;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.obsidian,
        overflow: "hidden",
      }}
      data-total-frames={totalFrames}
    >
      {withAudio !== false && <Audio src={staticFile("knight/mix.wav")} />}

      <TransitionDeck scenes={scenes} defaultTransitionFrames={14} />

      <DocAtmosphere
        grainSrc="knight/grain.png"
        grainOpacity={0.085}
        vignetteStrength={0.7}
        dustCount={26}
        warmGlow={0.42}
      />
    </AbsoluteFill>
  );
};

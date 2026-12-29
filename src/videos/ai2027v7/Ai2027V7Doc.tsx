import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COLORS, DocAtmosphere } from "../../lib/nitish-doc";
import { Cinema3DStage } from "../ai2027/components/Cinema3DStages";
import { MapFlyover2D } from "../ai2027/components/MapFlyover2D";
import type { Ai2027Beat } from "../ai2027/timeline";
import {
  V7AdpChart,
  V7DonutChart,
  V7EdgeSplit,
  V7EuvEndCard,
  V7FactCheckSplit,
  V7ImfChart,
  V7LilyPond,
  V7MetrChart,
  V7PhoneProof,
  V7PressCard,
  V7SandboxRadar,
  V7TitleSlate,
  V7VideoCut,
  V7WillSmithCompare,
  V7WhartonChart,
} from "./V7Primitives";
import { V7_BEATS, V7_TOTAL_FRAMES } from "./v7Data";
import type { V7Beat } from "./v7Data";

export interface Ai2027V7DocProps {
  withAudio?: boolean;
}

const dummyBeat = (b: V7Beat): Ai2027Beat =>
  ({
    id: b.id,
    act: 1,
    startFrame: b.startFrame,
    endFrame: b.endFrame,
    durationFrames: Math.max(1, b.endFrame - b.startFrame),
    startSec: b.startFrame / 60,
    endSec: b.endFrame / 60,
    durationSec: Math.max(1, b.endFrame - b.startFrame) / 60,
    engine: "broll",
    visualSummary: "",
    narration: "",
    cues: [],
    transitionIn: "cut",
    sfx: [],
  }) as unknown as Ai2027Beat;

const V7ShotRenderer: React.FC<{ beat: V7Beat }> = ({ beat }) => {
  const dur = Math.max(1, beat.endFrame - beat.startFrame);
  const p = beat.props as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

  const renderInner = (localFrame: number): React.ReactNode => {
    switch (beat.kind) {
      case "video":
        return (
          <V7VideoCut
            src={p.src}
            localFrame={localFrame}
            durationFrames={dur}
            startSec={p.startSec}
            playbackRate={p.playbackRate}
            filter={p.filter}
            scaleTo={p.scaleTo}
            vertical={p.vertical}
            bareWord={p.bareWord}
            courtesy={p.courtesy}
            isSoundbite={p.isSoundbite}
            sbSpeaker={p.sbSpeaker}
            sbSource={p.sbSource}
            wash={p.wash}
          />
        );
      case "phone":
        return (
          <V7PhoneProof
            videoSrc={p.videoSrc}
            backdropSrc={p.backdropSrc}
            localFrame={localFrame}
            durationFrames={dur}
            notifications={p.notifications}
          />
        );
      case "willsmith":
        return (
          <V7WillSmithCompare
            mode={p.mode}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "title":
        return (
          <V7TitleSlate
            main={p.main}
            sub={p.sub}
            numeral={p.numeral}
            accent={p.accent}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "adp_chart":
        return <V7AdpChart localFrame={localFrame} durationFrames={dur} />;
      case "imf_chart":
        return <V7ImfChart localFrame={localFrame} durationFrames={dur} />;
      case "metr_chart":
        return (
          <V7MetrChart
            mode={p.mode}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "wharton_chart":
        return (
          <V7WhartonChart
            stage={p.stage}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "donut_chart":
        return <V7DonutChart localFrame={localFrame} durationFrames={dur} />;
      case "press":
        return (
          <V7PressCard
            dark={p.dark}
            masthead={p.masthead}
            date={p.date}
            headline={p.headline}
            bodyBefore={p.bodyBefore}
            highlight={p.highlight}
            bodyAfter={p.bodyAfter}
            redFlag={p.redFlag}
            portraitSrc={p.portraitSrc}
            portraitName={p.portraitName}
            bgVideoSrc={p.bgVideoSrc}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "lily":
        return (
          <V7LilyPond
            dayLabel={p.dayLabel}
            pctFilled={p.pctFilled}
            note={p.note}
            videoSrc={p.videoSrc}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "fc_split":
        return (
          <V7FactCheckSplit
            mode={p.mode}
            idx={p.idx}
            videoSrc={p.videoSrc}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "edge_split":
        return (
          <V7EdgeSplit
            leftLabel={p.leftLabel}
            leftSub={p.leftSub}
            leftVideo={p.leftVideo}
            leftColor={p.leftColor}
            rightLabel={p.rightLabel}
            rightSub={p.rightSub}
            rightVideo={p.rightVideo}
            rightColor={p.rightColor}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "radar":
        return <V7SandboxRadar activePin={p.activePin} localFrame={localFrame} />;
      case "euv_end":
        return <V7EuvEndCard localFrame={localFrame} durationFrames={dur} />;
      case "compute3d":
        return (
          <AbsoluteFill style={{ backgroundColor: "#07090F" }}>
            <Cinema3DStage
              variant="compute-grid"
              localFrame={localFrame}
              durationFrames={dur}
              phaseHint={p.phase ?? "early"}
            />
            {p.label && (
              <div
                style={{
                  position: "absolute",
                  top: 76,
                  left: 96,
                  padding: "10px 20px",
                  backgroundColor: "rgba(7, 9, 15, 0.72)",
                  borderLeft: "4px solid #F59E0B",
                  fontFamily: "monospace",
                  fontSize: 34,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#F59E0B",
                  textShadow: "0 2px 12px rgba(0,0,0,0.95)",
                }}
              >
                {p.label}
              </div>
            )}
          </AbsoluteFill>
        );
      case "map_stanford":
        return (
          <MapFlyover2D
            beat={dummyBeat(beat)}
            localFrame={localFrame}
            durationFrames={dur}
            mapSrc="ai2027/img/us_map_relief.jpg"
            kicker="AUGUST 2026 · PAYROLL RECORDS"
            headline="STANFORD × ADP"
            accentColor={COLORS.tungstenBright}
            stops={[
              { id: "stanford", label: "STANFORD, CA", sublabel: "DIGITAL ECONOMY LAB", lat: 37.43, lon: -122.17, zoom: 2.75, color: COLORS.tungstenBright, photoSrc: "ai2027/img/stanford_hoover.jpg" },
              { id: "adp", label: "ADP · NJ", sublabel: "REAL U.S. PAYCHECKS", lat: 40.82, lon: -74.29, zoom: 2.75, color: COLORS.crimsonInk, photoSrc: "ai2027/img/ny_fed.jpg" },
            ]}
          />
        );
      case "map_yale":
        return (
          <MapFlyover2D
            beat={dummyBeat(beat)}
            localFrame={localFrame}
            durationFrames={dur}
            mapSrc="ai2027/img/us_northeast_map.jpg"
            kicker="CONTROLLING FOR REMOTE WORK"
            headline="NY FED → YALE BUDGET LAB"
            accentColor={COLORS.crimsonInk}
            stops={[
              { id: "nyfed", label: "NEW YORK FED", sublabel: "REMOTE WORK HYPOTHESIS", lat: 40.71, lon: -74.01, zoom: 2.8, color: COLORS.cyanTrace, photoSrc: "ai2027/img/ny_fed.jpg", labelOffset: { dx: -270, dy: 28 } },
              { id: "yale", label: "YALE BUDGET LAB", sublabel: "-19% GAP HELD", lat: 41.31, lon: -72.92, zoom: 2.8, color: COLORS.crimsonInk, photoSrc: "ai2027/img/yale_campus.jpg", labelOffset: { dx: 24, dy: -72 } },
            ]}
          />
        );
      case "map_pacific":
        return (
          <MapFlyover2D
            beat={dummyBeat(beat)}
            localFrame={localFrame}
            durationFrames={dur}
            mapSrc="ai2027/img/pacific_asia_map.jpg"
            kicker="THE 2027 SPRINT"
            headline="OPENBRAIN VS DEEPCENT"
            accentColor={COLORS.crimsonInk}
            stops={[
              { id: "ob", label: "CALIFORNIA · OPENBRAIN", sublabel: "US FRONTIER LAB", lat: 37.38, lon: -122.08, zoom: 2.6, color: COLORS.cyanTrace, photoSrc: "ai2027/img/silicon_valley_aerial.jpg", labelOffset: { dx: -280, dy: -60 } },
              { id: "dc", label: "BEIJING · DEEPCENT", sublabel: "RIVAL NATIONAL LAB", lat: 39.9, lon: 116.4, zoom: 2.6, color: COLORS.crimsonInk, photoSrc: "ai2027/img/beijing_skyline.jpg" },
            ]}
          />
        );
      default:
        return <AbsoluteFill style={{ backgroundColor: "#080A0F" }} />;
    }
  };

  return <LocalFrameBridge dur={dur}>{renderInner}</LocalFrameBridge>;
};

const LocalFrameBridge: React.FC<{ dur: number; children: (lf: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <>{children(f)}</>;
};

export const Ai2027V7Doc: React.FC<Ai2027V7DocProps> = ({ withAudio = true }) => {
  return (
    <AbsoluteFill
      style={{ backgroundColor: COLORS.obsidian, overflow: "hidden" }}
      data-total-frames={V7_TOTAL_FRAMES}
    >
      {withAudio !== false && <Audio src={staticFile("ai2027v7/mix.wav")} />}

      {V7_BEATS.map((beat) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.endFrame - beat.startFrame)}
          layout="none"
        >
          <V7ShotRenderer beat={beat} />
        </Sequence>
      ))}

      <DocAtmosphere
        grainSrc="ai2027/img/film_grain.png"
        grainOpacity={0.028}
        vignetteStrength={0.14}
        dustCount={6}
        warmGlow={0.04}
      />
    </AbsoluteFill>
  );
};

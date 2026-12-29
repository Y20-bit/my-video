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
  V7WhartonChart,
} from "../ai2027v7/V7Primitives";
import {
  V8FramedCard,
  V8KineticTitle,
  V8PortalVideo,
  V8StudioCanvas,
  V8VoxPaperExplainer,
  V8WillSmithStudio,
} from "./V8MotionStudio";
import type { PortalLayout } from "./V8MotionStudio";
import { V8_BEATS, V8_TOTAL_FRAMES } from "./v8Data";
import type { V8Beat } from "./v8Data";

export interface Ai2027V8DocProps {
  withAudio?: boolean;
}

const dummyBeat = (b: V8Beat): Ai2027Beat =>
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

const isPaperBeat = (kind: string, props: Record<string, any>): boolean => { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (kind === "vox_paper" || kind === "adp_chart" || kind === "imf_chart" || kind === "metr_chart" || kind === "wharton_chart" || kind === "donut_chart") return true;
  if (kind === "press" && !props.dark) return true;
  return false;
};

const V8ShotRenderer: React.FC<{ beat: V8Beat; idx: number }> = ({ beat, idx }) => {
  const dur = Math.max(1, beat.endFrame - beat.startFrame);
  const p = beat.props as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const dir = idx % 2 === 0 ? 1 : -1;

  const renderInner = (localFrame: number): React.ReactNode => {
    switch (beat.kind) {
      case "video":
        return (
          <V8PortalVideo
            src={p.src}
            localFrame={localFrame}
            durationFrames={dur}
            layout={(p.layout as PortalLayout) ?? "center-cinema"}
            startSec={p.startSec}
            playbackRate={p.playbackRate}
            vertical={p.vertical}
            filter={p.filter}
            wash={p.wash}
            kicker={p.kicker}
            headline={p.headline}
            highlight={p.highlight}
            meta={p.meta}
            accent={p.accent}
            isSoundbite={p.isSoundbite}
            sbSpeaker={p.sbSpeaker}
            sbSource={p.sbSource}
            bareWord={p.bareWord}
            courtesy={p.courtesy}
            dir={dir}
          />
        );
      case "vox_paper":
        return (
          <V8VoxPaperExplainer
            eyebrow={p.eyebrow}
            headline={p.headline}
            accentWord={p.accentWord}
            steps={p.steps}
            equation={p.equation}
            accent={p.accent}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "willsmith":
        return (
          <V8WillSmithStudio
            mode={p.mode}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "title":
        return (
          <V8KineticTitle
            main={p.main}
            sub={p.sub}
            numeral={p.numeral}
            accent={p.accent}
            localFrame={localFrame}
            durationFrames={dur}
          />
        );
      case "phone":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7PhoneProof
              videoSrc={p.videoSrc}
              backdropSrc={p.backdropSrc}
              localFrame={localFrame}
              durationFrames={dur}
              notifications={p.notifications}
            />
          </V8FramedCard>
        );
      case "adp_chart":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7AdpChart localFrame={localFrame} durationFrames={dur} />
          </V8FramedCard>
        );
      case "imf_chart":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7ImfChart localFrame={localFrame} durationFrames={dur} />
          </V8FramedCard>
        );
      case "metr_chart":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7MetrChart mode={p.mode} localFrame={localFrame} durationFrames={dur} />
          </V8FramedCard>
        );
      case "wharton_chart":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7WhartonChart stage={p.stage} localFrame={localFrame} durationFrames={dur} />
          </V8FramedCard>
        );
      case "donut_chart":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7DonutChart localFrame={localFrame} durationFrames={dur} />
          </V8FramedCard>
        );
      case "press":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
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
          </V8FramedCard>
        );
      case "lily":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7LilyPond
              dayLabel={p.dayLabel}
              pctFilled={p.pctFilled}
              note={p.note}
              videoSrc={p.videoSrc}
              localFrame={localFrame}
              durationFrames={dur}
            />
          </V8FramedCard>
        );
      case "fc_split":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7FactCheckSplit
              mode={p.mode}
              idx={p.idx}
              videoSrc={p.videoSrc}
              localFrame={localFrame}
              durationFrames={dur}
            />
          </V8FramedCard>
        );
      case "edge_split":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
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
          </V8FramedCard>
        );
      case "radar":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7SandboxRadar activePin={p.activePin} localFrame={localFrame} />
          </V8FramedCard>
        );
      case "euv_end":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
            <V7EuvEndCard localFrame={localFrame} durationFrames={dur} />
          </V8FramedCard>
        );
      case "compute3d":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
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
                    top: 44,
                    left: 56,
                    fontFamily: "monospace",
                    fontSize: 32,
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
          </V8FramedCard>
        );
      case "map_stanford":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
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
          </V8FramedCard>
        );
      case "map_yale":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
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
          </V8FramedCard>
        );
      case "map_pacific":
        return (
          <V8FramedCard localFrame={localFrame} durationFrames={dur} dir={dir}>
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
          </V8FramedCard>
        );
      default:
        return <AbsoluteFill />;
    }
  };

  return <LocalFrameBridge>{renderInner}</LocalFrameBridge>;
};

const LocalFrameBridge: React.FC<{ children: (lf: number) => React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <>{children(f)}</>;
};

const ActiveThemeBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  let cur: V8Beat = V8_BEATS[0];
  for (const b of V8_BEATS) {
    if (frame >= b.startFrame) cur = b;
    else break;
  }
  const paper = isPaperBeat(cur.kind, (cur.props ?? {}) as Record<string, any>); // eslint-disable-line @typescript-eslint/no-explicit-any
  return <V8StudioCanvas totalFrames={V8_TOTAL_FRAMES} theme={paper ? "paper" : "dark"} />;
};

export const Ai2027V8Doc: React.FC<Ai2027V8DocProps> = ({ withAudio = true }) => {
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#090C12", overflow: "hidden" }}
      data-total-frames={V8_TOTAL_FRAMES}
    >
      {withAudio !== false && <Audio src={staticFile("ai2027v8/mix.wav")} />}

      {/* Persistent continuous studio world underneath every shot! */}
      <ActiveThemeBackdrop />

      {V8_BEATS.map((beat, idx) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.endFrame - beat.startFrame)}
          layout="none"
        >
          <V8ShotRenderer beat={beat} idx={idx} />
        </Sequence>
      ))}

      <DocAtmosphere
        grainSrc="ai2027/img/film_grain.png"
        grainOpacity={0.022}
        vignetteStrength={0.10}
        dustCount={4}
        warmGlow={0.02}
      />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COLORS, DocAtmosphere, TransitionDeck } from "../../lib/nitish-doc";
import type { TransitionSceneItem } from "../../lib/nitish-doc";
import { renderAct2Beat } from "./acts/Act2AgentsCanary";
import { renderAct3Beat } from "./acts/Act3PondMetr";
import { renderAct4Beat } from "./acts/Act4AgisiThriller";
import { renderAct5Beat } from "./acts/Act5FactCheckFork";
import { renderAct6Beat } from "./acts/Act6PlaybookCta";
import { AI2027_PILOT_V4_FRAMES, buildAct1V4Scenes } from "./Ai2027PilotV4";
import { AI2027_BEATS, AI2027_TOTAL_FRAMES } from "./timeline";
import type { Ai2027Beat } from "./timeline";

export interface Ai2027DocProps {
  withAudio?: boolean;
}

/**
 * Provides beat-local frame scope and durationInFrames context to every scene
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

const renderBeatByAct = (
  beat: Ai2027Beat,
  localFrame: number,
  durationFrames: number,
): React.ReactNode => {
  if (beat.id.startsWith("a2_")) return renderAct2Beat(beat, localFrame, durationFrames);
  if (beat.id.startsWith("a3_")) return renderAct3Beat(beat, localFrame, durationFrames);
  if (beat.id.startsWith("a4_")) return renderAct4Beat(beat, localFrame, durationFrames);
  if (beat.id.startsWith("a5_")) return renderAct5Beat(beat, localFrame, durationFrames);
  return renderAct6Beat(beat, localFrame, durationFrames);
};

export const Ai2027Doc: React.FC<Ai2027DocProps> = ({ withAudio = true }) => {
  // Act 1 (0..8548) uses the exact approved zero-repeat V4 clause-synced moving cinema sequence!
  const act1Scenes = buildAct1V4Scenes();
  const act2To6Scenes: TransitionSceneItem[] = AI2027_BEATS.filter(
    (beat) => beat.startFrame >= AI2027_PILOT_V4_FRAMES,
  ).map((beat) => ({
    id: beat.id,
    startFrame: beat.startFrame,
    endFrame: beat.endFrame,
    transitionIn: beat.transitionIn ?? "cut",
    transitionFrames: beat.transitionIn === "flash-cut" ? 10 : 12,
    render: (localFrame, durationFrames) => (
      <LocalBeatScope localFrame={localFrame} durationFrames={durationFrames}>
        {renderBeatByAct(beat, localFrame, durationFrames)}
      </LocalBeatScope>
    ),
  }));
  const scenes: TransitionSceneItem[] = [...act1Scenes, ...act2To6Scenes];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.obsidian,
        overflow: "hidden",
      }}
      data-total-frames={AI2027_TOTAL_FRAMES}
    >
      {withAudio !== false && <Audio src={staticFile("ai2027/mix.wav")} />}

      <TransitionDeck scenes={scenes} defaultTransitionFrames={14} />

      <DocAtmosphere
        grainSrc="ai2027/img/film_grain.png"
        grainOpacity={0.042}
        vignetteStrength={0.18}
        dustCount={12}
        warmGlow={0.08}
      />
    </AbsoluteFill>
  );
};

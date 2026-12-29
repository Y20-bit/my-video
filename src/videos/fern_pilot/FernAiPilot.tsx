import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { AnalogUnifierOverlay } from "./components/AnalogUnifierOverlay";
import { DiegeticChapterTitle } from "./components/DiegeticChapterTitle";
import { DiegeticReasoningLog } from "./components/DiegeticReasoningLog";
import { DiegeticSocialFeed } from "./components/DiegeticSocialFeed";
import { DioramaParallax25D } from "./components/DioramaParallax25D";
import { FERN_PILOT_BEATS } from "./pilotBeats";
import type { FernPilotBeat } from "./pilotBeats";
import { SetEmptyOffices3D } from "./sets3d/SetEmptyOffices3D";
import { SetShutdownWall3D } from "./sets3d/SetShutdownWall3D";
import { SetTestRoom3D } from "./sets3d/SetTestRoom3D";
import { FERN_TOTAL_FRAMES, PALETTE, clamp01 } from "./worldBible";

export interface FernAiPilotProps {
  withAudio?: boolean;
}

const BeatRenderer: React.FC<{ beat: FernPilotBeat }> = ({ beat }) => {
  const localFrame = useCurrentFrame();
  const durationFrames = Math.max(1, beat.endFrame - beat.startFrame);
  const { spec } = beat;

  switch (spec.engine) {
    case "parallax":
      return (
        <DioramaParallax25D
          src={spec.src}
          localFrame={localFrame}
          durationFrames={durationFrames}
          move={spec.move}
          callout={spec.callout}
          spotStartX={spec.spotStartX}
          spotEndX={spec.spotEndX}
          spotY={spec.spotY}
          spotTint={spec.spotTint}
        />
      );
    case "test_room_3d":
      return (
        <SetTestRoom3D
          mode={spec.mode}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "shutdown_wall_3d":
      return (
        <SetShutdownWall3D
          mode={spec.mode}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "empty_offices_3d":
      return (
        <SetEmptyOffices3D
          mode={spec.mode}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "reasoning_log":
      return (
        <DiegeticReasoningLog
          mode={spec.mode}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "chapter_title":
      return (
        <DiegeticChapterTitle
          mode={spec.mode}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
    case "social_feed":
      return (
        <DiegeticSocialFeed
          clip={spec.clip}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      );
  }
};

/**
 * FernAiPilot — 57.60 s (3,456 frames @ 60 fps) Proof-of-Concept Pilot.
 *
 * One unified "Cold Case Silicon" world across Engine A (3 procedural swangle-safe
 * Three.js diorama sets), Engine C (6 Nano Banana 2.5D parallax keyframes), and
 * Engine D (diegetic reasoning log, atmospheric serif titles, graded phone evidence).
 * Zero random stock clips, zero EXTRA_POOL, zero Veo watermarks, zero EffectComposer.
 */
export const FernAiPilot: React.FC<FernAiPilotProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  // Clean 12-frame fade-out synced to audio fade-out (57.40–57.60 s -> frames 3444–3456)
  const endFade = clamp01((frame - (FERN_TOTAL_FRAMES - 12)) / 12);

  return (
    <AbsoluteFill
      style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}
      data-total-frames={FERN_TOTAL_FRAMES}
    >
      {withAudio !== false && <Audio src={staticFile("fern_pilot/mix.wav")} />}

      {FERN_PILOT_BEATS.map((beat) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.endFrame - beat.startFrame)}
          layout="none"
        >
          <BeatRenderer beat={beat} />
        </Sequence>
      ))}

      {/* Unified Analog Unifier: stepped 35mm grain + ambient grade + dust + vignette */}
      <AnalogUnifierOverlay
        grainOpacity={0.042}
        vignetteStrength={0.46}
        dustCount={16}
        gradeStrength={0.62}
      />

      {/* Tail fade matching mix.wav 57.40–57.60 s cosine fade */}
      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: PALETTE.voidDeep,
            opacity: endFade,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

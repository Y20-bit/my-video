import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { AnalogUnifierOverlay } from "./components/AnalogUnifierOverlay";
import { DiegeticChapterTitle } from "./components/DiegeticChapterTitle";
import { DiegeticReasoningLog } from "./components/DiegeticReasoningLog";
import { DiegeticSocialFeed } from "./components/DiegeticSocialFeed";
import { DioramaLive25D } from "./components/DioramaLive25D";
import { FERN_V2_BEATS } from "./pilotV2Beats";
import type { FernV2Beat } from "./pilotV2Beats";
import { SetEmptyOffices3D } from "./sets3d/SetEmptyOffices3D";
import { SetShutdownWall3D } from "./sets3d/SetShutdownWall3D";
import { SetTestRoom3D } from "./sets3d/SetTestRoom3D";
import { FERN_V2_TOTAL_FRAMES, PALETTE, clamp01 } from "./worldBible";

export interface FernAiPilotV2Props {
  withAudio?: boolean;
}

const BeatRenderer: React.FC<{ beat: FernV2Beat }> = ({ beat }) => {
  const localFrame = useCurrentFrame();
  const durationFrames = Math.max(1, beat.endFrame - beat.startFrame);
  const { spec } = beat;

  switch (spec.engine) {
    case "live25d":
      return (
        <DioramaLive25D
          src={spec.src}
          videoSrc={spec.videoSrc}
          videoStartSec={spec.videoStartSec}
          playbackRate={spec.playbackRate}
          liveFxId={spec.liveFxId}
          localFrame={localFrame}
          durationFrames={durationFrames}
          cameraVerb={spec.cameraVerb}
          entryVec={spec.entryVec}
          exitVec={spec.exitVec}
          seed={spec.seed}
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
          beatStartSec={spec.beatStartSec}
        />
      );
  }
};

/**
 * FernAiPilotV2 — 57.60 s (3,456 frames @ 60 fps, 1 GH Actions chunk).
 * Pure full-bleed kinetic cinema:
 *   - ZERO floating callouts or corner HUD labels
 *   - Speed-ramped physical curves + velocity blur + 5-layer live ambient FX
 *   - Fully repaired, PBR-textured 3D sets (zero clipping, zero floating rays)
 *   - Oversized 40px dark-mode iOS/IG frosted-glass spring comment stack
 *   - ±0f audio sync to `public/fern_pilot_v2/mix.wav` & `sfx_sync.json`
 */
export const FernAiPilotV2: React.FC<FernAiPilotV2Props> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();

  // Rare 6-frame black shutter blink locked ±0f to shutter.flac (`24.100–24.200 s` = f1446–f1452)
  const shutterBlink = frame >= 1446 && frame < 1452;

  // Clean 12-frame tail cosine fade synced to mix.wav (57.40–57.60 s = f3444–f3456)
  const endFade = clamp01((frame - (FERN_V2_TOTAL_FRAMES - 12)) / 12);

  return (
    <AbsoluteFill
      style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}
      data-total-frames={FERN_V2_TOTAL_FRAMES}
    >
      {withAudio !== false && <Audio src={staticFile("fern_pilot_v2/mix.wav")} />}

      {FERN_V2_BEATS.map((beat) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.endFrame - beat.startFrame)}
          layout="none"
        >
          <BeatRenderer beat={beat} />
        </Sequence>
      ))}

      <AnalogUnifierOverlay
        grainOpacity={0.04}
        vignetteStrength={0.4}
        dustCount={14}
        gradeStrength={0.52}
      />

      {shutterBlink && (
        <AbsoluteFill
          style={{
            backgroundColor: PALETTE.shutterBlack,
            pointerEvents: "none",
          }}
        />
      )}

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

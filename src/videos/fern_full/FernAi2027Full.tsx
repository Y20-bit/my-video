import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { AnalogUnifierOverlay } from "../fern_pilot_v2/components/AnalogUnifierOverlay";
import { FernAiPilotV2 } from "../fern_pilot_v2/FernAiPilotV2";
import { PALETTE, clamp01 } from "../fern_pilot_v2/worldBible";
import { EditorialEvidence } from "./EditorialEvidence";
import { FullChapterTitle } from "./FullChapterTitle";
import { FullFlowShot } from "./FullFlowShot";
import { SoundbiteFrame } from "./SoundbiteFrame";
import {
  FERN_FULL_BEATS,
  FERN_FULL_TOTAL_FRAMES,
  FULL_PAUSE_SHUTTERS,
  PILOT_V2_END_FRAME,
  type FernFullBeat,
  asCameraVerb,
  asTransitionVector,
} from "./fullBeats";

export interface FernAi2027FullProps {
  withAudio?: boolean;
}

const POST_PILOT_BEATS = FERN_FULL_BEATS.filter((b) => b.startFrame >= PILOT_V2_END_FRAME);

const FullBeatRenderer: React.FC<{ beat: FernFullBeat; idx: number }> = ({ beat, idx }) => {
  const localFrame = useCurrentFrame();
  const durationFrames = Math.max(1, beat.endFrame - beat.startFrame);
  const p = beat.props ?? {};

  if (beat.kind === "flow_video" || beat.kind === "real_video") {
    const src =
      typeof p.src === "string"
        ? p.src
        : (beat.assetPath ?? "").replace(/^public\//, "");
    const grade = p.grade === "editorial_screen" ? "editorial_screen" : "noir_evidence";
    return (
      <FullFlowShot
        src={src}
        startSec={typeof p.startSec === "number" ? p.startSec : 0}
        grade={grade}
        cameraVerb={asCameraVerb(p.cameraVerb)}
        entryVec={asTransitionVector(p.entryVec)}
        exitVec={asTransitionVector(p.exitVec)}
        seed={20 + idx}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        internalStateShifts={beat.internalStateShifts}
        stamp={typeof p.stamp === "string" ? p.stamp : undefined}
        wakeInFrames={beat.id === "b020" ? 5 : 0}
      />
    );
  }

  if (beat.kind === "soundbite") {
    const src =
      typeof p.src === "string"
        ? p.src
        : (beat.assetPath ?? "").replace(/^public\//, "");
    return (
      <SoundbiteFrame
        src={src}
        speaker={typeof p.speaker === "string" ? p.speaker : ""}
        sourceLabel={typeof p.sourceLabel === "string" ? p.sourceLabel : undefined}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        internalStateShifts={beat.internalStateShifts}
      />
    );
  }

  if (beat.kind === "chapter_title") {
    return (
      <FullChapterTitle
        kicker={typeof p.kicker === "string" ? p.kicker : undefined}
        main={typeof p.main === "string" ? p.main : beat.id}
        sub={typeof p.sub === "string" ? p.sub : undefined}
        accent={typeof p.accent === "string" ? p.accent : PALETTE.amber}
        seed={40 + idx}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        internalStateShifts={beat.internalStateShifts}
      />
    );
  }

  return (
    <EditorialEvidence
      beat={beat}
      localFrame={localFrame}
      durationFrames={durationFrames}
    />
  );
};

/**
 * FernAi2027Full — Full 10:20.74 (37,244 frames @ 60 fps) Cold Case Silicon documentary.
 *   - b001–b019 (0..3455): mounts verified `<FernAiPilotV2 withAudio={false} />` pixel-for-pixel
 *   - b020–b151 (3456..37243): locked directly to `public/fern_full/fern_beatsheet.json`
 *   - Single master `<Audio src={staticFile("fern_full/mix.wav")} />` gated by `withAudio`
 *   - Global AnalogUnifierOverlay applied cleanly on [3456..37244) (Pilot V2 already applies its own!)
 */
export const FernAi2027Full: React.FC<FernAi2027FullProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();

  // Subtle 4-frame black shutter blink locked to `sfx_sync.json` fullPauseShutters
  const shutterBlink = FULL_PAUSE_SHUTTERS.some(
    (s) => frame >= s.targetFrame && frame < s.targetFrame + 4,
  );

  // Exact tail cosine fade matching `mix.wav` [620.558, 620.738s] -> [37233, 37244]
  const endFade = clamp01((frame - (FERN_FULL_TOTAL_FRAMES - 11)) / 11);

  return (
    <AbsoluteFill
      style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}
      data-total-frames={FERN_FULL_TOTAL_FRAMES}
    >
      {withAudio !== false && <Audio src={staticFile("fern_full/mix.wav")} />}

      {/* Exact pixel-for-pixel Pilot V2 reuse (0..3455) */}
      <Sequence from={0} durationInFrames={PILOT_V2_END_FRAME} layout="none">
        <FernAiPilotV2 withAudio={false} />
      </Sequence>

      {/* Acts 2–8 contiguous beats b020..b151 */}
      {POST_PILOT_BEATS.map((beat, idx) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.endFrame - beat.startFrame)}
          layout="none"
        >
          <FullBeatRenderer beat={beat} idx={idx} />
        </Sequence>
      ))}

      {/* Unified 35mm grain & vignette across Acts 2–8 only (zero double-grain over Pilot V2!) */}
      <Sequence
        from={PILOT_V2_END_FRAME}
        durationInFrames={FERN_FULL_TOTAL_FRAMES - PILOT_V2_END_FRAME}
        layout="none"
      >
        <AnalogUnifierOverlay
          grainOpacity={0.036}
          vignetteStrength={0.38}
          dustCount={12}
          gradeStrength={0.44}
        />
      </Sequence>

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

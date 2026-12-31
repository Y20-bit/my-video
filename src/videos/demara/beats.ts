import rawBeatsheet from "../../../public/demara/fern_beatsheet.json";
import rawTimeline from "../../../public/demara/timeline.json";
import type { InternalStateShift } from "./FlowClipShot";
import { DEMARA_FPS, DEMARA_HEIGHT, DEMARA_WIDTH } from "./theme";

export { DEMARA_FPS, DEMARA_HEIGHT, DEMARA_WIDTH };

export const DEMARA_TOTAL_FRAMES: number = rawTimeline.totalFrames ?? rawBeatsheet.totalFrames;
export const DEMARA_DURATION_SEC: number = rawTimeline.durationSec ?? rawBeatsheet.totalDurationSec;

export interface DemaraBeat {
  id: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  kind: string;
  narrationQuote: string;
  keyNouns?: string[];
  literalSubject: string;
  visualEngine: "A_threejs" | "B_omni_i2v" | "C_depth25d" | "D_diegetic_rig";
  worldSetId: string;
  cameraMove: string;
  matchCutFromPrev: string;
  assetPath: string | null;
  isPrimaryEvidence?: boolean;
  evidenceLabel?: string | null;
  sfxCue: string;
  internalStateShifts?: InternalStateShift[];
  endCredits?: boolean;
  props?: Record<string, unknown>;
}

export const DEMARA_BEATS: DemaraBeat[] = rawBeatsheet.beats as unknown as DemaraBeat[];

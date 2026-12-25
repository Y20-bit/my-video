import rawTimeline from "../../../public/knight/timeline.json";
import type { DocBeat, DocSpeechCue, DocTimeline } from "../../lib/nitish-doc";
import { clamp01 } from "../../lib/nitish-doc";

export const KNIGHT_TIMELINE: DocTimeline = rawTimeline as unknown as DocTimeline;

export const KNIGHT_FPS = 60 as const;
export const KNIGHT_TOTAL_FRAMES: number = KNIGHT_TIMELINE.totalFrames;

export type KnightBeatId =
  | "cold_open"
  | "across_river"
  | "eight_servers"
  | "buried_code"
  | "rogue_trades"
  | "vanished_440m"
  | "titan_collapse"
  | "one_missed_click";

export const getKnightBeat = (id: KnightBeatId): DocBeat => {
  const found = KNIGHT_TIMELINE.beats.find((b) => b.id === id);
  if (!found) {
    throw new Error(`Missing Knight timeline beat: ${id}`);
  }
  return found;
};

/**
 * Returns a local frame-offset window [startLocal, endLocal] for a given cue index inside its parent beat.
 */
export const getCueLocalRange = (
  beat: DocBeat,
  cueIndex: number,
): { startLocal: number; endLocal: number; cue: DocSpeechCue } => {
  const cue = beat.cues.find((c) => c.index === cueIndex);
  if (!cue) {
    throw new Error(`Cue ${cueIndex} not found in beat ${beat.id}`);
  }
  return {
    startLocal: Math.max(0, cue.startFrame - beat.startFrame),
    endLocal: Math.max(1, cue.endFrame - beat.startFrame),
    cue,
  };
};

/**
 * Returns normalized 0..1 progress across a cue relative to the beat's localFrame.
 */
export const getCueProgress = (
  beat: DocBeat,
  cueIndex: number,
  localFrame: number,
  padFrames: number = 0,
): number => {
  const { startLocal, endLocal } = getCueLocalRange(beat, cueIndex);
  const span = Math.max(1, endLocal + padFrames - startLocal);
  return clamp01((localFrame - startLocal) / span);
};

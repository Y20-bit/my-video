import rawMediaManifest from "../../../public/ai2027/media_manifest.json";
import rawTimeline from "../../../public/ai2027/timeline.json";
import type { DocBeat, DocSpeechCue, DocTimeline } from "../../lib/nitish-doc";
import { clamp01 } from "../../lib/nitish-doc";

export interface Ai2027SoundbiteMeta {
  id: string;
  videoSrc: string;
  speaker: string;
  sourceLabel: string;
  prePadSec: number;
  postPadSec: number;
  soundbiteDurSec: number;
}

export interface Ai2027SoundbiteInsert {
  id: string;
  beatId: string;
  startFrame: number;
  endFrame: number;
  speechStartSec: number;
  speechEndSec: number;
  prePadSec: number;
  postPadSec: number;
  videoSrc: string;
  speaker: string;
  sourceLabel: string;
}

export interface Ai2027Beat extends DocBeat {
  act?: number;
  soundbite?: Ai2027SoundbiteMeta;
}

export interface Ai2027Timeline extends Omit<DocTimeline, "beats"> {
  beats: Ai2027Beat[];
  soundbiteInserts?: Ai2027SoundbiteInsert[];
}

export interface MapBounds {
  lonMin?: number;
  lonMax?: number;
  lonEastMin?: number;
  lonEastMax?: number;
  latMin: number;
  latMax: number;
}

export interface MediaManifestEntry {
  type: "video" | "image";
  width: number;
  height: number;
  fps: number | null;
  durationSec: number | null;
  frames: number | null;
  bytes: number;
  tags: string[];
  mapBounds?: MapBounds;
  speaker?: string;
  sourceLabel?: string;
}

export const AI2027_TIMELINE: Ai2027Timeline = rawTimeline as unknown as Ai2027Timeline;
export const AI2027_MEDIA: Record<string, MediaManifestEntry> =
  rawMediaManifest as unknown as Record<string, MediaManifestEntry>;

export const AI2027_FPS = 60 as const;
export const AI2027_TOTAL_FRAMES: number = AI2027_TIMELINE.totalFrames;
export const AI2027_BEATS: Ai2027Beat[] = AI2027_TIMELINE.beats;

export const getAi2027Beat = (id: string): Ai2027Beat => {
  const found = AI2027_BEATS.find((b) => b.id === id);
  if (!found) {
    throw new Error(`Missing AI2027 timeline beat: ${id}`);
  }
  return found;
};

export const getBeatsByPrefix = (prefix: string): Ai2027Beat[] =>
  AI2027_BEATS.filter((b) => b.id.startsWith(prefix));

export const getMediaEntry = (assetPath: string): MediaManifestEntry => {
  const entry = AI2027_MEDIA[assetPath];
  if (!entry) {
    throw new Error(`Missing media_manifest entry: ${assetPath}`);
  }
  return entry;
};

/**
 * Returns deterministic 60fps loop duration in frames for a CFR-30 video clip
 * so <OffthreadVideo> wrapped in <Loop> never seeks past EOF.
 */
export const getClipLoopFrames = (assetPath: string, playbackRate: number = 1): number => {
  const entry = getMediaEntry(assetPath);
  const dur = entry.durationSec ?? 8.0;
  const safeRate = Math.max(0.25, playbackRate);
  return Math.max(60, Math.floor((dur / safeRate) * AI2027_FPS) - 4);
};

/**
 * Returns local frame-offset window [startLocal, endLocal] for a cue index (absolute cue.index or ordinal within beat).
 */
export const getCueLocalRange = (
  beat: DocBeat,
  cueIndexOrOrdinal: number,
  byOrdinal: boolean = false,
): { startLocal: number; endLocal: number; cue: DocSpeechCue } => {
  const cue = byOrdinal
    ? beat.cues[Math.max(0, Math.min(beat.cues.length - 1, cueIndexOrOrdinal))]
    : beat.cues.find((c) => c.index === cueIndexOrOrdinal) ??
      beat.cues[Math.max(0, Math.min(beat.cues.length - 1, cueIndexOrOrdinal))];
  if (!cue) {
    return {
      startLocal: 0,
      endLocal: Math.max(1, beat.endFrame - beat.startFrame),
      cue: {
        index: 0,
        text: beat.transcript,
        startSec: beat.startSec,
        endSec: beat.endSec,
        startFrame: beat.startFrame,
        endFrame: beat.endFrame,
      },
    };
  }
  return {
    startLocal: Math.max(0, cue.startFrame - beat.startFrame),
    endLocal: Math.max(1, cue.endFrame - beat.startFrame),
    cue,
  };
};

export const getCueProgressByOrdinal = (
  beat: DocBeat,
  ordinal: number,
  localFrame: number,
  padFrames: number = 0,
): number => {
  const { startLocal, endLocal } = getCueLocalRange(beat, ordinal, true);
  const span = Math.max(1, endLocal + padFrames - startLocal);
  return clamp01((localFrame - startLocal) / span);
};

/**
 * Splits a beat's local duration into N sub-windows synced to spoken cues
 * so long beats (6.6s - 13.8s) always trigger >= 2-3 visual cuts / camera targets.
 */
export const getSubBeatSplits = (
  beat: DocBeat,
  durationFrames: number,
  segments: number = 3,
): number[] => {
  const safeDur = Math.max(60, durationFrames);
  const cues = beat.cues;
  if (segments <= 1) return [0, safeDur];

  if (segments === 2) {
    if (cues.length >= 2) {
      const midIdx = Math.floor(cues.length / 2);
      const split = Math.round(
        Math.max(safeDur * 0.34, Math.min(safeDur * 0.68, cues[midIdx].startFrame - beat.startFrame)),
      );
      return [0, split, safeDur];
    }
    return [0, Math.round(safeDur * 0.5), safeDur];
  }

  if (cues.length >= 3) {
    const idx1 = Math.max(1, Math.floor(cues.length / 3));
    const idx2 = Math.max(idx1 + 1, Math.floor((cues.length * 2) / 3));
    const s1 = Math.round(
      Math.max(safeDur * 0.24, Math.min(safeDur * 0.45, cues[idx1].startFrame - beat.startFrame)),
    );
    const s2 = Math.round(
      Math.max(s1 + 60, Math.min(safeDur * 0.78, cues[idx2].startFrame - beat.startFrame)),
    );
    return [0, s1, s2, safeDur];
  }

  return [0, Math.round(safeDur * 0.34), Math.round(safeDur * 0.68), safeDur];
};

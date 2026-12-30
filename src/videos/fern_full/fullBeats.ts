import rawBeatsheet from "../../../public/fern_full/fern_beatsheet.json";
import rawSfxSync from "../../../public/fern_full/sfx_sync.json";
import type { CameraVerb, TransitionVector } from "../fern_pilot_v2/motionCurves";

export const FERN_FULL_FPS = 60 as const;
export const FERN_FULL_WIDTH = 1920 as const;
export const FERN_FULL_HEIGHT = 1080 as const;
export const FERN_FULL_TOTAL_FRAMES: number = rawBeatsheet.totalFrames;
export const PILOT_V2_END_FRAME = 3456;

export interface InternalStateShift {
  atSec: number;
  action: string;
}

export interface FernFullBeat {
  id: string;
  act: number;
  startFrame: number;
  endFrame: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  narrationQuote: string;
  keyNouns?: string[];
  literalSubject: string;
  visualEngine: "A_threejs" | "B_omni_i2v" | "C_depth25d" | "D_diegetic_rig";
  worldSetId: string;
  kind: string;
  props: Record<string, unknown>;
  cameraMove: string;
  matchCutFromPrev: string;
  assetPath: string | null;
  isPrimaryEvidence?: boolean;
  evidenceLabel?: string | null;
  sfxCue: string;
  motionCurve?: string;
  internalStateShifts?: InternalStateShift[];
}

export const FERN_FULL_BEATS: FernFullBeat[] = rawBeatsheet.beats as unknown as FernFullBeat[];

export interface PauseShutterCue {
  tag: string;
  targetFrame: number;
  targetSec: number;
}

export const FULL_PAUSE_SHUTTERS: PauseShutterCue[] = (
  rawSfxSync.fullPauseShutters as PauseShutterCue[]
).filter((s) => typeof s.targetFrame === "number" && s.targetFrame >= PILOT_V2_END_FRAME);

export interface MapBoundsSpec {
  lonMin?: number;
  lonMax?: number;
  lonEastMin?: number;
  lonEastMax?: number;
  latMin: number;
  latMax: number;
}

/** Exact verified relief map bounds copied from public/ai2027/media_manifest.json */
export const MAP_BOUNDS: Record<string, MapBoundsSpec> = {
  "ai2027/img/us_map_relief.jpg": {
    lonMin: -136,
    lonMax: -58,
    latMin: 20,
    latMax: 52,
  },
  "ai2027/img/us_northeast_map.jpg": {
    lonMin: -78,
    lonMax: -69,
    latMin: 38.5,
    latMax: 43.5,
  },
  "ai2027/img/pacific_asia_map.jpg": {
    lonEastMin: 80,
    lonEastMax: 270,
    latMin: 2,
    latMax: 58,
  },
};

export function projectMapLonLat(
  lon: number,
  lat: number,
  mapSrc: string,
): { x: number; y: number } {
  const b = MAP_BOUNDS[mapSrc];
  if (!b) {
    return {
      x: ((lon + 180) / 360) * 1920,
      y: ((90 - lat) / 180) * 1080,
    };
  }
  if (b.lonEastMin !== undefined && b.lonEastMax !== undefined) {
    const lonEast = lon < 0 ? lon + 360 : lon;
    const u = (lonEast - b.lonEastMin) / (b.lonEastMax - b.lonEastMin);
    const v = (b.latMax - lat) / (b.latMax - b.latMin);
    return {
      x: Math.max(0, Math.min(1, u)) * 1920,
      y: Math.max(0, Math.min(1, v)) * 1080,
    };
  }
  const u = (lon - (b.lonMin ?? -180)) / ((b.lonMax ?? 180) - (b.lonMin ?? -180));
  const v = (b.latMax - lat) / (b.latMax - b.latMin);
  return {
    x: Math.max(0, Math.min(1, u)) * 1920,
    y: Math.max(0, Math.min(1, v)) * 1080,
  };
}

/** Exact ffprobe durations (seconds) for reused clean hero real-proof MP4 clips */
export const CLIP_DURATIONS_SEC: Record<string, number> = {
  "ai2027/video/flow_a1_09a_drama_wide.mp4": 3.933,
  "ai2027/video/flow_a1_09b_drama_closeup.mp4": 4.0,
  "ai2027/video/flow_a1_10_drama_walkout.mp4": 8.0,
  "ai2027/video/flow_a1_11_thumb_scroll.mp4": 8.0,
  "ai2027/video/flow_a1_12_kids_learning.mp4": 8.0,
  "ai2027/video/v6_claude_coding.mp4": 9.0,
  "ai2027/video/v6_openai_operator.mp4": 8.5,
  "ai2027/video/v6_robot_piano_demo.mp4": 9.0,
  "ai2027/video/v6_lily_pond_pure.mp4": 8.5,
  "ai2027/video/v6_euv_3d_inside.mp4": 8.5,
  "ai2027/video/v8_willsmith_2023_crop.mp4": 5.6,
  "ai2027/video/willsmith_2026.mp4": 2.866,
  "ai2027/video/sb_02_ai_video_2026.mp4": 5.0,
  "ai2027/video/sb_03_robot_piano.mp4": 5.1,
  "ai2027/video/v7_sb_01_imf.mp4": 6.867,
  "ai2027/video/v7_sb_05_trump.mp4": 4.133,
  "ai2027/video/sb_04_sam_altman.mp4": 3.933,
  "ai2027/video/sb_06_control_hearing.mp4": 6.0,
};

/** Safe playback rate ensuring zero clip ever freezes past EOF */
export function safePlaybackRate(
  src: string,
  startSec: number,
  beatDurationFrames: number,
): number {
  const knownDur = CLIP_DURATIONS_SEC[src] ?? 8.0;
  const availableSec = Math.max(0.5, knownDur - startSec - 0.06);
  const beatDurSec = Math.max(0.2, beatDurationFrames / FERN_FULL_FPS);
  if (availableSec >= beatDurSec + 0.08) {
    return 1.0;
  }
  return Math.max(0.55, Math.min(1.0, availableSec / (beatDurSec + 0.04)));
}

const VALID_VERBS = new Set<CameraVerb>([
  "whip_push_dutch",
  "whip_pan_rack_focus",
  "dutch_creep_push",
  "drop_pan_track",
  "z_punch_bypass",
  "crane_whip_console",
  "rack_pan_archive",
  "whip_descend_street",
]);

export function asCameraVerb(raw: unknown): CameraVerb {
  if (typeof raw === "string" && VALID_VERBS.has(raw as CameraVerb)) {
    return raw as CameraVerb;
  }
  return "dutch_creep_push";
}

const VALID_VECS = new Set<TransitionVector>([
  "none",
  "from_left",
  "from_right",
  "from_top",
  "z_punch_in",
  "to_right",
  "to_left",
  "to_bottom",
  "tilt_up",
]);

export function asTransitionVector(raw: unknown): TransitionVector {
  if (typeof raw === "string" && VALID_VECS.has(raw as TransitionVector)) {
    return raw as TransitionVector;
  }
  return "none";
}

/** Shared Cold Case Silicon + Editorial Paper design tokens */
export const EDITORIAL = {
  paperBg: "#F1ECE1",
  paperBgLift: "#F7F3EA",
  paperInk: "#14161A",
  paperMuted: "#5B564E",
  paperRule: "rgba(20, 22, 26, 0.22)",
  paperGrid: "rgba(20, 22, 26, 0.11)",
  charcoalBg: "#121721",
  charcoalDeep: "#0B0F17",
  charcoalInk: "#EAE5DC",
  charcoalMuted: "#9BA4B5",
  charcoalRule: "rgba(234, 229, 220, 0.18)",
  amber: "#D98A1E",
  amberSoft: "#F2C478",
  crimson: "#B8262E",
  crimsonBright: "#E04850",
  green: "#1E7A46",
  greenBright: "#34B36A",
  slate: "#596578",
  highlightYellow: "rgba(244, 198, 72, 0.62)",
} as const;

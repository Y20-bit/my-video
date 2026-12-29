import type { LiveFxId } from "./components/DioramaLive25D";
import type { CameraVerb, TransitionVector } from "./motionCurves";
import { FERN_V2_TOTAL_FRAMES } from "./worldBible";

export type FernV2BeatKind =
  | {
      engine: "live25d";
      src: string;
      /** Optional Google Flow moving MP4 drop-in (`fern_pilot_v2/clips/flow_0X_*.mp4`) */
      videoSrc?: string;
      /** Start offset inside `videoSrc` in seconds */
      videoStartSec?: number;
      /** Optional playback speed override (avoids frozen tail frames on shorter clips) */
      playbackRate?: number;
      liveFxId: LiveFxId;
      cameraVerb: CameraVerb;
      entryVec?: TransitionVector;
      exitVec?: TransitionVector;
      seed: number;
    }
  | { engine: "test_room_3d"; mode: "establishing" | "access_tether" }
  | { engine: "shutdown_wall_3d"; mode: "bypass" | "monitored" }
  | { engine: "empty_offices_3d"; mode: "dimming" | "racing_past" | "boardroom_pullback" }
  | { engine: "reasoning_log"; mode: "task_ticket" | "trace_search" | "redacted" }
  | { engine: "chapter_title"; mode: "hidden_reasoning" | "year_2027" }
  | { engine: "social_feed"; clip: "scooter" | "dinner"; beatStartSec: number };

export interface FernV2Beat {
  id: string;
  startFrame: number;
  endFrame: number;
  worldSetId: string;
  spec: FernV2BeatKind;
}

/**
 * Exact 19-beat FernAiPilotV2 choreography (00:00.00–00:57.60 = 3,456 frames @ 60 fps).
 * - ZERO floating pointer callout boxes or corner mono HUD labels!
 * - ZERO consecutive repeated camera verbs!
 * - Speed-matched entry/exit directional vectors locked to sfx_sync.json whoosh peaks!
 * - Drop-in `videoSrc` field ready for Google Flow MP4s (`fern_pilot_v2/clips/flow_fern_0X.mp4`).
 */
export const FERN_V2_BEATS: FernV2Beat[] = [
  {
    id: "b001",
    startFrame: 0,
    endFrame: 126,
    worldSetId: "set_test_room",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_01_test_room.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_01_test_room.mp4",
      videoStartSec: 0.4,
      liveFxId: "fern_01",
      cameraVerb: "whip_push_dutch",
      entryVec: "z_punch_in",
      exitVec: "to_right",
      seed: 1,
    },
  },
  {
    id: "b002",
    startFrame: 126,
    endFrame: 330,
    worldSetId: "set_test_room",
    spec: { engine: "reasoning_log", mode: "task_ticket" },
  },
  {
    id: "b003",
    startFrame: 330,
    endFrame: 550,
    worldSetId: "set_test_room",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_02_deadline_desk.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_02_clock_bar.mp4",
      videoStartSec: 0.5,
      liveFxId: "fern_02",
      cameraVerb: "whip_pan_rack_focus",
      entryVec: "from_left",
      exitVec: "to_right",
      seed: 3,
    },
  },
  {
    id: "b004",
    startFrame: 550,
    endFrame: 744,
    worldSetId: "set_test_room",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_03_monitor_off.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_03_monitor_off.mp4",
      videoStartSec: 0.0,
      liveFxId: "fern_03",
      cameraVerb: "dutch_creep_push",
      entryVec: "from_left",
      exitVec: "to_bottom",
      seed: 4,
    },
  },
  {
    id: "b005",
    startFrame: 744,
    endFrame: 906,
    worldSetId: "set_test_room",
    spec: { engine: "reasoning_log", mode: "trace_search" },
  },
  {
    id: "b006",
    startFrame: 906,
    endFrame: 1026,
    worldSetId: "set_test_room",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_07_access_cables.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_07_access_cables.mp4",
      videoStartSec: 0.0,
      liveFxId: "fern_07",
      cameraVerb: "drop_pan_track",
      entryVec: "from_top",
      exitVec: "z_punch_in",
      seed: 6,
    },
  },
  {
    id: "b007",
    startFrame: 1026,
    endFrame: 1158,
    worldSetId: "set_shutdown_wall",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_04_bypass_switch.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_04_bypass_clean.mp4",
      videoStartSec: 0.4,
      liveFxId: "fern_04",
      cameraVerb: "z_punch_bypass",
      entryVec: "z_punch_in",
      exitVec: "tilt_up",
      seed: 7,
    },
  },
  {
    id: "b008",
    startFrame: 1158,
    endFrame: 1297,
    worldSetId: "set_shutdown_wall",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_04_bypass_switch.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_09_security_dome.mp4",
      videoStartSec: 0.2,
      liveFxId: "none",
      cameraVerb: "dutch_creep_push",
      entryVec: "from_top",
      exitVec: "z_punch_in",
      seed: 8,
    },
  },
  {
    id: "b009",
    startFrame: 1297,
    endFrame: 1446,
    worldSetId: "set_test_room",
    spec: { engine: "reasoning_log", mode: "redacted" },
  },
  {
    id: "b010",
    startFrame: 1446,
    endFrame: 1554,
    worldSetId: "set_void_stage",
    spec: { engine: "chapter_title", mode: "hidden_reasoning" },
  },
  {
    id: "b011",
    startFrame: 1554,
    endFrame: 1686,
    worldSetId: "set_void_stage",
    spec: { engine: "chapter_title", mode: "year_2027" },
  },
  {
    id: "b012",
    startFrame: 1686,
    endFrame: 1904,
    worldSetId: "set_empty_offices",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_05_brakes_hall.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_10a_offices_fly.mp4",
      videoStartSec: 0.0,
      playbackRate: 0.82,
      liveFxId: "none",
      cameraVerb: "drop_pan_track",
      entryVec: "z_punch_in",
      exitVec: "to_right",
      seed: 12,
    },
  },
  {
    id: "b013",
    startFrame: 1904,
    endFrame: 2100,
    worldSetId: "set_empty_offices",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_05_brakes_hall.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_05_brakes_hall.mp4",
      videoStartSec: 0.2,
      liveFxId: "fern_05",
      cameraVerb: "crane_whip_console",
      entryVec: "from_left",
      exitVec: "z_punch_in",
      seed: 13,
    },
  },
  {
    id: "b014",
    startFrame: 2100,
    endFrame: 2273,
    worldSetId: "set_empty_offices",
    spec: { engine: "empty_offices_3d", mode: "racing_past" },
  },
  {
    id: "b015",
    startFrame: 2273,
    endFrame: 2478,
    worldSetId: "set_test_room",
    spec: { engine: "test_room_3d", mode: "establishing" },
  },
  {
    id: "b016",
    startFrame: 2478,
    endFrame: 2730,
    worldSetId: "set_archive_desk",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_08_open_archive.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_08_open_archive.mp4",
      videoStartSec: 0.0,
      liveFxId: "fern_08",
      cameraVerb: "rack_pan_archive",
      entryVec: "from_left",
      exitVec: "to_bottom",
      seed: 16,
    },
  },
  {
    id: "b017",
    startFrame: 2730,
    endFrame: 2958,
    worldSetId: "set_street_diorama",
    spec: {
      engine: "live25d",
      src: "fern_pilot_v2/frames/fern_06_scooter_diorama.jpg",
      videoSrc: "fern_pilot_v2/clips/flow_06_scooter.mp4",
      videoStartSec: 0.8,
      liveFxId: "fern_06",
      cameraVerb: "whip_descend_street",
      entryVec: "from_top",
      exitVec: "z_punch_in",
      seed: 17,
    },
  },
  {
    id: "b018",
    startFrame: 2958,
    endFrame: 3180,
    worldSetId: "set_street_diorama",
    spec: { engine: "social_feed", clip: "scooter", beatStartSec: 49.3 },
  },
  {
    id: "b019",
    startFrame: 3180,
    endFrame: FERN_V2_TOTAL_FRAMES,
    worldSetId: "set_street_diorama",
    spec: { engine: "social_feed", clip: "dinner", beatStartSec: 53.0 },
  },
];

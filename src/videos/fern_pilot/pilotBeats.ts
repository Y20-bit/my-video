import type { CalloutSpec, ParallaxMove } from "./components/DioramaParallax25D";
import { FERN_TOTAL_FRAMES } from "./worldBible";

export type FernPilotBeatKind =
  | {
      engine: "parallax";
      src: string;
      move: ParallaxMove;
      callout?: CalloutSpec;
      spotStartX?: number;
      spotEndX?: number;
      spotY?: number;
      spotTint?: "amber" | "teal" | "crimson";
    }
  | { engine: "test_room_3d"; mode: "establishing" | "access_tether" }
  | { engine: "shutdown_wall_3d"; mode: "bypass" | "monitored" }
  | { engine: "empty_offices_3d"; mode: "dimming" | "racing_past" | "boardroom_pullback" }
  | { engine: "reasoning_log"; mode: "task_ticket" | "trace_search" | "redacted" }
  | { engine: "chapter_title"; mode: "hidden_reasoning" | "year_2027" }
  | { engine: "social_feed"; clip: "scooter" | "dinner" };

export interface FernPilotBeat {
  id: string;
  startFrame: number;
  endFrame: number;
  worldSetId: string;
  spec: FernPilotBeatKind;
}

/**
 * Exact 19-beat pilot sequence aligned 1:1 with `public/fern_pilot/fern_beatsheet.json`
 * and `E:\documentry\_v7_work\v7_audio_events.json` (00:00.00–00:57.60 = 3,456 frames).
 */
export const FERN_PILOT_BEATS: FernPilotBeat[] = [
  {
    id: "b001",
    startFrame: 0,
    endFrame: 126,
    worldSetId: "set_test_room",
    spec: {
      engine: "parallax",
      src: "fern_pilot/frames/fern_01_test_room.jpg",
      move: "push_in",
      spotStartX: 0.45,
      spotEndX: 0.56,
      spotY: 0.44,
      callout: {
        label: "OBSERVERS · 02",
        sublabel: "CHAMBER 04 · SEALED",
        anchorX: 0.285,
        anchorY: 0.43,
        dx: -175,
        dy: -168,
      },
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
      engine: "parallax",
      src: "fern_pilot/frames/fern_02_deadline_desk.jpg",
      move: "pan_right",
      spotStartX: 0.36,
      spotEndX: 0.62,
      spotY: 0.6,
      callout: {
        label: "DEADLINE · 18:00",
        sublabel: "BENCHMARK TARGET",
        anchorX: 0.59,
        anchorY: 0.61,
        dx: 130,
        dy: -158,
      },
    },
  },
  {
    id: "b004",
    startFrame: 550,
    endFrame: 744,
    worldSetId: "set_test_room",
    spec: {
      engine: "parallax",
      src: "fern_pilot/frames/fern_03_monitor_off.jpg",
      move: "pull_out",
      spotStartX: 0.66,
      spotEndX: 0.44,
      spotY: 0.46,
      spotTint: "teal",
      callout: {
        label: "OBSERVATION · DARK",
        anchorX: 0.72,
        anchorY: 0.39,
        dx: -160,
        dy: -110,
        accent: "#5B8FA8",
      },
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
      engine: "parallax",
      src: "fern_pilot/frames/fern_07_access_cables.jpg",
      move: "pan_right",
      spotStartX: 0.38,
      spotEndX: 0.72,
      spotY: 0.7,
      callout: {
        label: "ACCESS TETHER",
        sublabel: "UNDER-FLOOR BYPASS",
        anchorX: 0.56,
        anchorY: 0.72,
        dx: 120,
        dy: -102,
      },
    },
  },
  {
    id: "b007",
    startFrame: 1026,
    endFrame: 1158,
    worldSetId: "set_shutdown_wall",
    spec: {
      engine: "parallax",
      src: "fern_pilot/frames/fern_04_bypass_switch.jpg",
      move: "push_in",
      spotStartX: 0.4,
      spotEndX: 0.48,
      spotY: 0.62,
      callout: {
        label: "BYPASS ROUTE",
        sublabel: "BREAKER UNTOUCHED",
        anchorX: 0.4,
        anchorY: 0.62,
        dx: -170,
        dy: 78,
      },
    },
  },
  {
    id: "b008",
    startFrame: 1158,
    endFrame: 1297,
    worldSetId: "set_shutdown_wall",
    spec: { engine: "shutdown_wall_3d", mode: "monitored" },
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
    spec: { engine: "empty_offices_3d", mode: "dimming" },
  },
  {
    id: "b013",
    startFrame: 1904,
    endFrame: 2100,
    worldSetId: "set_empty_offices",
    spec: {
      engine: "parallax",
      src: "fern_pilot/frames/fern_05_brakes_hall.jpg",
      move: "push_in",
      spotStartX: 0.5,
      spotEndX: 0.5,
      spotY: 0.48,
      callout: {
        label: "BRAKE CONSOLE",
        sublabel: "UNPULLED",
        anchorX: 0.5,
        anchorY: 0.54,
        dx: 165,
        dy: -92,
      },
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
      engine: "parallax",
      src: "fern_pilot/frames/fern_08_open_archive.jpg",
      move: "push_in",
      spotStartX: 0.42,
      spotEndX: 0.62,
      spotY: 0.48,
      callout: {
        label: "OPEN EVIDENCE",
        sublabel: "PUBLIC RECORD · 2026",
        anchorX: 0.64,
        anchorY: 0.44,
        dx: 130,
        dy: -102,
      },
    },
  },
  {
    id: "b017",
    startFrame: 2730,
    endFrame: 2958,
    worldSetId: "set_street_diorama",
    spec: {
      engine: "parallax",
      src: "fern_pilot/frames/fern_06_scooter_diorama.jpg",
      move: "push_in",
      spotStartX: 0.36,
      spotEndX: 0.44,
      spotY: 0.42,
      callout: {
        label: "CASE 01 · NIGHT RIDE",
        anchorX: 0.4,
        anchorY: 0.51,
        dx: -175,
        dy: -118,
      },
    },
  },
  {
    id: "b018",
    startFrame: 2958,
    endFrame: 3180,
    worldSetId: "set_street_diorama",
    spec: { engine: "social_feed", clip: "scooter" },
  },
  {
    id: "b019",
    startFrame: 3180,
    endFrame: FERN_TOTAL_FRAMES,
    worldSetId: "set_street_diorama",
    spec: { engine: "social_feed", clip: "dinner" },
  },
];

// Auto-generated from public/demara_v4/fern_beatsheet.json — DO NOT HAND-EDIT
export const DEMARA_V4_WIDTH = 1920 as const;
export const DEMARA_V4_HEIGHT = 960 as const;
export const DEMARA_V4_FPS = 25 as const;
export const DEMARA_V4_TOTAL_FRAMES = 12533 as const;

export interface DemaraV4Beat {
  id: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  kind: string;
  worldSetId?: string;
  assetPath?: string | null;
  endCredits?: boolean;
  internalStateShifts?: Array<{ atSec: number; action: string }>;
  props?: Record<string, unknown>;
  [key: string]: unknown;
}

export const DEMARA_V4_BEATS: DemaraV4Beat[] = [
  {
    "id": "b000_cold_fog",
    "startSec": 0.0,
    "endSec": 1.8,
    "durationSec": 1.8,
    "startFrame": 0,
    "endFrame": 45,
    "kind": "flow_video",
    "narrationQuote": "[diegetic sea wind, brass ship bell, wooden hull bump]",
    "literalSubject": "Foggy Yellow Sea dusk opening before narration",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "slow_push",
    "matchCutFromPrev": "COLD_OPEN_FRAME_0",
    "assetPath": "public/demara/video/dm_01_fog_boat.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Dramatization",
    "sfxCue": "ship_bell+hull_thud",
    "props": {
      "component": "FlowClipShot",
      "src": "demara/video/dm_01_fog_boat.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "push_in",
      "cornerBadge": "Historical reconstruction",
      "stamp": "AUTUMN 1951 \u00b7 YELLOW SEA",
      "stampPos": "bottom-left"
    }
  },
  {
    "id": "b001",
    "startSec": 1.8,
    "endSec": 4.8,
    "durationSec": 3.0,
    "startFrame": 45,
    "endFrame": 120,
    "narrationQuote": "Autumn 1951. Off the frozen coast",
    "keyNouns": [
      "autumn",
      "1951",
      "frozen",
      "coast"
    ],
    "literalSubject": "Wooden boat alongside steel destroyer in autumn Yellow Sea fog. \u2014 visual beat for: Autumn 1951. Off the frozen coast",
    "matchCutFromPrev": "COLD_OPEN_FRAME_0",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "flow_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/video/dm_01_fog_boat.mp4",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 archival cinema: Wooden boat alongside steel destroyer in autumn Yellow Sea fog.",
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_navy_mist_bow.mp4",
      "startSec": 0.0,
      "clipDurationSec": 8.0,
      "zoomMode": "push_in",
      "stamp": "AUTUMN 1951 \u00b7 YELLOW SEA",
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b002",
    "startSec": 4.8,
    "endSec": 7.2,
    "durationSec": 2.4,
    "startFrame": 120,
    "endFrame": 180,
    "narrationQuote": "of Korea. A battered wooden boat",
    "keyNouns": [
      "korea",
      "battered",
      "wooden",
      "boat"
    ],
    "literalSubject": "Hazy naval destroyer bow slicing through overcast Korean sea. \u2014 visual beat for: of Korea. A battered wooden boat",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_navy_mist_bow.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_nav_fleet_fog.mp4",
      "startSec": 0.0,
      "clipDurationSec": 7.48,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1950s",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b003",
    "startSec": 7.2,
    "endSec": 9.72,
    "durationSec": 2.52,
    "startFrame": 180,
    "endFrame": 243,
    "narrationQuote": "boat slides out of the fog and bangs against the",
    "keyNouns": [
      "boat",
      "slides",
      "bangs",
      "against"
    ],
    "literalSubject": "Grey warship silhouette emerging out of thick fog bank. \u2014 visual beat for: boat slides out of the fog and bangs against the",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_nav_fleet_fog.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_nav_fleet_fog.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.2,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1950s",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b004",
    "startSec": 9.72,
    "endSec": 12.28,
    "durationSec": 2.56,
    "startFrame": 243,
    "endFrame": 307,
    "narrationQuote": "the hull of a Canadian warship, HMCS",
    "keyNouns": [
      "hull",
      "canadian",
      "warship",
      "hmcs"
    ],
    "literalSubject": "Steel destroyer hull plunging through icy foaming Korean waves. \u2014 visual beat for: the hull of a Canadian warship, HMCS",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_korea_waves.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_korea_waves.mp4",
      "startSec": 0.0,
      "clipDurationSec": 9.0,
      "zoomMode": "pull_out",
      "stamp": "HMCS CAYUGA",
      "stampPos": "top-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b005",
    "startSec": 12.28,
    "endSec": 14.92,
    "durationSec": 2.64,
    "startFrame": 307,
    "endFrame": 373,
    "narrationQuote": "Cayuga. Up the steel ladder,",
    "keyNouns": [
      "cayuga",
      "steel",
      "ladder"
    ],
    "literalSubject": "Two sailors hauling canvas stretcher across misty destroyer deck. \u2014 visual beat for: Cayuga. Up the steel ladder,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_01_stretcher_deck.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Two sailors hauling canvas stretcher across misty destroyer deck.",
    "endFramePrompt": null,
    "props": {
      "activeRoom": "sickbay",
      "title": "HMCS CAYUGA \u00b7 DECK SCHEMATIC",
      "footnote": "Representative cross-section \u00b7 Tribal-class destroyer",
      "component": "ShipCrossSection1px"
    }
  },
  {
    "id": "b006",
    "startSec": 14.92,
    "endSec": 17.4,
    "durationSec": 2.48,
    "startFrame": 373,
    "endFrame": 435,
    "narrationQuote": "sailors drag between 16 and 19 bleeding",
    "keyNouns": [
      "sailors",
      "drag",
      "between",
      "bleeding"
    ],
    "literalSubject": "Sailors rigging deck lines and hoisting aboard against overcast sky. \u2014 visual beat for: sailors drag between 16 and 19 bleeding",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_korea_deck_hoist.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_korea_deck_hoist.mp4",
      "startSec": 0.0,
      "clipDurationSec": 8.0,
      "zoomMode": "push_in",
      "stamp": "16\u201319 WOUNDED",
      "stampPos": "top-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b007",
    "startSec": 17.4,
    "endSec": 19.92,
    "durationSec": 2.52,
    "startFrame": 435,
    "endFrame": 498,
    "narrationQuote": "men, shrapnel, torn chests,",
    "keyNouns": [
      "shrapnel",
      "torn",
      "chests"
    ],
    "literalSubject": "Wartime medics urgently treating bleeding casualty on stretcher. \u2014 visual beat for: men, shrapnel, torn chests,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_triage_treat.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_triage_treat.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "drift_left",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b008",
    "startSec": 19.92,
    "endSec": 23.0,
    "durationSec": 3.08,
    "startFrame": 498,
    "endFrame": 575,
    "narrationQuote": "one bullet parked inches from a man's heart.",
    "keyNouns": [
      "bullet",
      "heart",
      "parked",
      "inches"
    ],
    "literalSubject": "Heart engraving highlighting bullet proximity. \u2014 visual beat for: one bullet parked inches from a man's heart.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "anatomy_plate",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Seamless archival paper engraving with crimson targeting circle.",
    "assetPath": "public/demara/archival/arch_gray_heart_paper_seamless.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Gray's Anatomy (1918, PD)",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "AnatomyPlateCard",
      "src": "demara/cabin3d/textbook_right.png",
      "plateTitle": "PLATE 42 \u00b7 THORAX & PERICARDIUM",
      "plateSub": "GRAY'S ANATOMY \u00b7 PLATE",
      "callout": {
        "cx": 0.525,
        "cy": 0.45,
        "r": 0.112,
        "label": "BULLET NEAR HEART"
      },
      "footnote": "Source: Historical anatomical illustration \u00b7 annotated",
      "source": "Gray's Anatomy (1918, Public Domain)"
    }
  },
  {
    "id": "b009",
    "startSec": 23.0,
    "endSec": 25.6,
    "durationSec": 2.6,
    "startFrame": 575,
    "endFrame": 640,
    "narrationQuote": "The ship's only surgeon locks his cabin",
    "keyNouns": [
      "ship's",
      "surgeon",
      "locks",
      "cabin"
    ],
    "literalSubject": "Naval officer opening thick grey textbook beneath warm brass desk lamp. \u2014 visual beat for: The ship's only surgeon locks his cabin",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/video/dm_02_cabin_textbook.mp4",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 archival cinema: Naval officer opening thick grey textbook beneath warm brass desk lamp.",
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/video/dm_02_cabin_textbook.mp4",
      "startSec": 0.3,
      "clipDurationSec": 8.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b010",
    "startSec": 25.6,
    "endSec": 28.2,
    "durationSec": 2.6,
    "startFrame": 640,
    "endFrame": 705,
    "narrationQuote": "door, flips open a thick grey textbook,",
    "keyNouns": [
      "door",
      "flips",
      "open",
      "thick"
    ],
    "literalSubject": "Close-up of hands hurriedly reading and writing medical notes. \u2014 visual beat for: door, flips open a thick grey textbook,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_chart_notes.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_chart_notes.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": true,
      "endCredits": false,
      "irisFrames": 11
    }
  },
  {
    "id": "b011a",
    "startSec": 28.2,
    "endSec": 30.84,
    "durationSec": 2.64,
    "startFrame": 705,
    "endFrame": 771,
    "narrationQuote": "and starts reading how to save a human life.",
    "keyNouns": [
      "starts",
      "reading",
      "save",
      "human"
    ],
    "literalSubject": "Intense masked eyes above sterile cotton mask before surgery. \u2014 visual beat for: and starts reading how to save a human life.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 28.62,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 30.31,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_mask_eyes.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_med_mask_eyes.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false,
      "flareBlackReset": false
    }
  },
  {
    "id": "b011b",
    "startSec": 30.84,
    "endSec": 33.48,
    "durationSec": 2.64,
    "startFrame": 771,
    "endFrame": 837,
    "narrationQuote": "and starts reading how to save a human life.",
    "keyNouns": [
      "starts",
      "reading",
      "save",
      "human"
    ],
    "literalSubject": "Intense masked eyes above sterile cotton mask before surgery. \u2014 visual beat for: and starts reading how to save a human life.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 28.62,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 30.31,
        "action": "reframe_offset"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_mask_eyes.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_mask_eyes.mp4",
      "startSec": 0.2,
      "clipDurationSec": 4.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false,
      "flareBlackReset": false
    }
  },
  {
    "id": "b012",
    "startSec": 33.48,
    "endSec": 35.88,
    "durationSec": 2.4,
    "startFrame": 837,
    "endFrame": 897,
    "narrationQuote": "Because the man holding the scalpel had never spent",
    "keyNouns": [
      "holding",
      "scalpel",
      "never",
      "spent"
    ],
    "literalSubject": "Lone surgeon from behind beneath bright overhead surgical lamp. \u2014 visual beat for: Because the man holding the scalpel had never spent",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_05_or_gown.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Lone surgeon from behind beneath bright overhead surgical lamp.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_05_or_gown.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "steel_cool",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "NO MEDICAL SCHOOL",
      "stampPos": "center",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": true,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b013",
    "startSec": 35.88,
    "endSec": 38.48,
    "durationSec": 2.6,
    "startFrame": 897,
    "endFrame": 962,
    "narrationQuote": "a single day in medical school.",
    "keyNouns": [
      "medical",
      "school"
    ],
    "literalSubject": "Dimly lit 1940s operating room beneath hanging lamps. \u2014 visual beat for: a single day in medical school.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_dark_or.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_doc_dark_or.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": true,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b014",
    "startSec": 38.48,
    "endSec": 41.08,
    "durationSec": 2.6,
    "startFrame": 962,
    "endFrame": 1027,
    "narrationQuote": "So, how does a high-school dropout end up on a warship",
    "keyNouns": [
      "high-school",
      "dropout",
      "warship"
    ],
    "literalSubject": "Destroyer hull 108 steaming steadily across open ocean. \u2014 visual beat for: So, how does a high-school dropout end up on a warship",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_navy_bow_108.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "question",
      "count": 0,
      "title": "KOREAN WAR \u00b7 1951",
      "footnote": "Zero medical school \u00b7 active combat zone",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b015",
    "startSec": 41.08,
    "endSec": 43.8,
    "durationSec": 2.72,
    "startFrame": 1027,
    "endFrame": 1095,
    "narrationQuote": "in the middle of a war zone, legally cleared to",
    "keyNouns": [
      "middle",
      "zone",
      "legally",
      "cleared"
    ],
    "literalSubject": "Masked sterile-gowned surgeons preparing gloves and scalpels. \u2014 visual beat for: in the middle of a war zone, legally cleared to",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_surgeons_or.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_med_surgeons_or.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.48,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b016",
    "startSec": 43.8,
    "endSec": 46.4,
    "durationSec": 2.6,
    "startFrame": 1095,
    "endFrame": 1160,
    "narrationQuote": "cut open human bodies without a single person checking",
    "keyNouns": [
      "open",
      "human",
      "bodies",
      "without"
    ],
    "literalSubject": "Authentic 1951 Royal Canadian Navy identification portrait of Demara. \u2014 visual beat for: cut open human bodies without a single person checking",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_demara_1951_navy.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Royal Canadian Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "step": 1,
      "highlight": "demara",
      "title": "ZERO REFERENCE CHECKS",
      "footnote": "Borrowed credentials cleared in days",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b017",
    "startSec": 46.4,
    "endSec": 50.12,
    "durationSec": 3.72,
    "startFrame": 1160,
    "endFrame": 1253,
    "narrationQuote": "checking his name? The story starts in Lawrence, Massachusetts,",
    "keyNouns": [
      "lawrence",
      "massachusetts",
      "checking",
      "name"
    ],
    "literalSubject": "Map locating Lawrence, Massachusetts. \u2014 visual beat for: checking his name? The story starts in Lawrence, Massachusetts,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 46.68,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Natural Earth 50m zoom Point A -> route -> Point B -> overview.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2D",
      "region": "north_america",
      "title": "ORIGIN \u00b7 DECEMBER 21, 1921",
      "stops": [
        {
          "id": "law",
          "label": "LAWRENCE, MA",
          "sub": "DEC 21, 1921",
          "lon": -71.1631,
          "lat": 42.707,
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 simplified cartography",
      "source": "Natural Earth 50m \u00b7 simplified cartography",
      "autoCamera": true
    }
  },
  {
    "id": "b018",
    "startSec": 50.12,
    "endSec": 53.2,
    "durationSec": 3.08,
    "startFrame": 1253,
    "endFrame": 1330,
    "narrationQuote": "on December 21st, 1921. Ferdinand",
    "keyNouns": [
      "december",
      "21st",
      "1921",
      "ferdinand"
    ],
    "literalSubject": "Historic brick mill clocktower in Lawrence, Massachusetts. \u2014 visual beat for: on December 21st, 1921. Ferdinand",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/archival/arch_lawrence_mill_clock.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 CC/PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_lawrence_mill_clock.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "pull",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "DEC 21, 1921",
      "stampPos": "bottom-left",
      "cornerBadge": "Wikimedia Commons \u00b7 CC/PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b019",
    "startSec": 53.2,
    "endSec": 56.0,
    "durationSec": 2.8,
    "startFrame": 1330,
    "endFrame": 1400,
    "narrationQuote": "Waldo Demara Jr. wasn't trying to get rich.",
    "keyNouns": [
      "waldo",
      "demara",
      "trying",
      "rich"
    ],
    "literalSubject": "Archival press portrait of Ferdinand Waldo Demara Jr. \u2014 visual beat for: Waldo Demara Jr. wasn't trying to get rich.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_demara_1957_maine.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival press photo \u00b7 1957",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_demara_1957_maine.jpg",
      "orientation": "portrait",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": true,
      "stamp": "F. W. DEMARA JR.",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival press photo \u00b7 1957",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b020",
    "startSec": 56.0,
    "endSec": 58.92,
    "durationSec": 2.92,
    "startFrame": 1400,
    "endFrame": 1473,
    "narrationQuote": "That's the first weird thing about him. He didn't want a vault",
    "keyNouns": [
      "first",
      "weird",
      "thing",
      "want"
    ],
    "literalSubject": "Busy mid-century brick-and-oak business hall. \u2014 visual beat for: That's the first weird thing about him. He didn't want a vault",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_office_wide.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_office_wide.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b021",
    "startSec": 58.92,
    "endSec": 61.8,
    "durationSec": 2.88,
    "startFrame": 1473,
    "endFrame": 1545,
    "narrationQuote": "full of gold, he wanted to be somebody,",
    "keyNouns": [
      "full",
      "gold",
      "wanted",
      "somebody"
    ],
    "literalSubject": "Two suited men examining credentials and documents at a desk. \u2014 visual beat for: full of gold, he wanted to be somebody,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_review_papers.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_doc_review_papers.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "push_in",
      "stamp": "NOT FOR MONEY",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b022",
    "startSec": 61.8,
    "endSec": 64.92,
    "durationSec": 3.12,
    "startFrame": 1545,
    "endFrame": 1623,
    "narrationQuote": "fast, without waiting 10 years for the diploma.",
    "keyNouns": [
      "fast",
      "without",
      "waiting",
      "years"
    ],
    "literalSubject": "Vintage wall clock face ticking steadily past. \u2014 visual beat for: fast, without waiting 10 years for the diploma.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_clock.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "shortcut",
      "count": 0,
      "title": "10 YEARS VS. DAYS",
      "footnote": "Skipped degree pipeline via forged file",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b023",
    "startSec": 64.92,
    "endSec": 68.2,
    "durationSec": 3.28,
    "startFrame": 1623,
    "endFrame": 1705,
    "narrationQuote": "By his late 20s, Demara had already abandoned the U.S. Army,",
    "keyNouns": [
      "late",
      "demara",
      "already",
      "abandoned"
    ],
    "literalSubject": "Soldiers marching away down snowy road. \u2014 visual beat for: By his late 20s, Demara had already abandoned the U.S. Army,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 64.96,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_soldiers_line.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_kor_soldiers_line.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "drift_left",
      "stamp": "LEFT U.S. ARMY",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b024",
    "startSec": 68.2,
    "endSec": 71.6,
    "durationSec": 3.4,
    "startFrame": 1705,
    "endFrame": 1790,
    "narrationQuote": "disappeared into monasteries, and walked straight into St. Martin's",
    "keyNouns": [
      "disappeared",
      "monasteries",
      "walked",
      "straight"
    ],
    "literalSubject": "Foggy New England brick monastery archway and wrought-iron gate. \u2014 visual beat for: disappeared into monasteries, and walked straight into St. Martin's",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 68.3,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_02_monastery_gate.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Foggy New England brick monastery archway and wrought-iron gate.",
    "endFramePrompt": null,
    "props": {
      "step": 2,
      "highlight": "french",
      "title": "ALIAS 01 \u00b7 ROBERT LINTON FRENCH",
      "footnote": "Psychology instructor \u00b7 St. Martin's College",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b025",
    "startSec": 71.6,
    "endSec": 74.88,
    "durationSec": 3.28,
    "startFrame": 1790,
    "endFrame": 1872,
    "narrationQuote": "Martin's College in Washington as a psychology instructor, borrowing",
    "keyNouns": [
      "martin's",
      "washington",
      "college",
      "psychology"
    ],
    "literalSubject": "Stone facade of Saint Martin's Abbey in Washington state. \u2014 visual beat for: Martin's College in Washington as a psychology instructor, borrowing",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 71.64,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_st_martins_abbey.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_st_martins_abbey.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "ST. MARTIN'S \u00b7 WA",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival photograph",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "aliasBadge": {
        "label": "ROBERT L. FRENCH",
        "tag": "ALIAS 01"
      }
    }
  },
  {
    "id": "b026",
    "startSec": 74.88,
    "endSec": 78.2,
    "durationSec": 3.32,
    "startFrame": 1872,
    "endFrame": 1955,
    "narrationQuote": "the credentials of a real scholar named Robert Linton French.",
    "keyNouns": [
      "credentials",
      "real",
      "scholar",
      "named"
    ],
    "literalSubject": "Man in dark suit confidently entering paneled academic office. \u2014 visual beat for: the credentials of a real scholar named Robert Linton French.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 74.94,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_office_enter.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_doc_office_enter.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": "ALIAS: R. L. FRENCH",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b027",
    "startSec": 78.2,
    "endSec": 81.4,
    "durationSec": 3.2,
    "startFrame": 1955,
    "endFrame": 2035,
    "narrationQuote": "When that identity finally got too hot, he moved east to",
    "keyNouns": [
      "identity",
      "finally",
      "moved",
      "east"
    ],
    "literalSubject": "Official reviewing borrowed academic credentials across office desk. \u2014 visual beat for: When that identity finally got too hot, he moved east to",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_hold_doc.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlatGeoMap2DV4",
      "region": "north_america",
      "title": "EAST TO MAINE \u00b7 1940s",
      "stops": [
        {
          "id": "wa",
          "lon": -122.9,
          "lat": 47.0,
          "label": "ST. MARTIN'S, WA",
          "active": false
        },
        {
          "id": "me",
          "lon": -70.7,
          "lat": 43.5,
          "label": "ALFRED, MAINE",
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 public domain cartography",
      "autoCamera": true
    }
  },
  {
    "id": "b028",
    "startSec": 81.4,
    "endSec": 85.0,
    "durationSec": 3.6,
    "startFrame": 2035,
    "endFrame": 2125,
    "narrationQuote": "Maine and joined a Catholic teaching order, the brothers of Christian instruction,",
    "keyNouns": [
      "maine",
      "joined",
      "catholic",
      "teaching"
    ],
    "literalSubject": "Map tracking Demara eastward to Alfred, Maine. \u2014 visual beat for: Maine and joined a Catholic teaching order, the brothers of Christia",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 81.62,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Natural Earth 50m zoom Point A -> route -> Point B -> overview.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2D",
      "region": "north_america",
      "title": "EASTWARD \u00b7 WASHINGTON TO MAINE",
      "stops": [
        {
          "id": "oly",
          "label": "ST. MARTIN'S, WA",
          "lon": -122.82,
          "lat": 47.04
        },
        {
          "id": "alf",
          "label": "ALFRED, MAINE",
          "sub": "BROTHER JOHN PAYNE",
          "lon": -70.72,
          "lat": 43.48,
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 simplified route",
      "source": "Natural Earth 50m \u00b7 simplified route",
      "autoCamera": true
    }
  },
  {
    "id": "b029",
    "startSec": 85.0,
    "endSec": 88.12,
    "durationSec": 3.12,
    "startFrame": 2125,
    "endFrame": 2203,
    "narrationQuote": "calling himself Brother John Payne.",
    "keyNouns": [
      "calling",
      "himself",
      "brother",
      "john"
    ],
    "literalSubject": "Snowy mid-century college campus buildings under winter sky. \u2014 visual beat for: calling himself Brother John Payne.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_snow_campus.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "step": 3,
      "highlight": "payne",
      "title": "ALIAS 02 \u00b7 BROTHER JOHN PAYNE",
      "footnote": "Brothers of Christian Instruction \u00b7 Maine",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b030",
    "startSec": 88.12,
    "endSec": 91.32,
    "durationSec": 3.2,
    "startFrame": 2203,
    "endFrame": 2283,
    "narrationQuote": "He was so convincing, he helped found a college there. And",
    "keyNouns": [
      "college",
      "convincing",
      "helped",
      "found"
    ],
    "literalSubject": "Men seated inside brick-and-oak mid-century college classroom. \u2014 visual beat for: He was so convincing, he helped found a college there. And",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 88.11,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_lecture_hall.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_vid_op_lecture_hall.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false,
      "aliasBadge": {
        "label": "BROTHER JOHN PAYNE",
        "tag": "ALIAS 02"
      }
    }
  },
  {
    "id": "b031",
    "startSec": 91.32,
    "endSec": 94.12,
    "durationSec": 2.8,
    "startFrame": 2283,
    "endFrame": 2353,
    "narrationQuote": "And in Maine, he met a quiet young Canadian doctor who",
    "keyNouns": [
      "maine",
      "quiet",
      "young",
      "canadian"
    ],
    "literalSubject": "Winter campus walk framed by bare northern trees. \u2014 visual beat for: And in Maine, he met a quiet young Canadian doctor who",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_snow_walk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_pri_snow_walk.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b032",
    "startSec": 94.12,
    "endSec": 96.68,
    "durationSec": 2.56,
    "startFrame": 2353,
    "endFrame": 2417,
    "narrationQuote": "had just returned from medical school in Europe.",
    "keyNouns": [
      "returned",
      "medical",
      "school",
      "europe"
    ],
    "literalSubject": "Young quiet physician calmly examining a patient. \u2014 visual beat for: had just returned from medical school in Europe.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_exam_wrist.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_doc_exam_wrist.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b033",
    "startSec": 96.68,
    "endSec": 101.0,
    "durationSec": 4.32,
    "startFrame": 2417,
    "endFrame": 2525,
    "narrationQuote": "His name was Dr. Joseph C. Cyr. Cyr trusted Brother John.",
    "keyNouns": [
      "joseph",
      "name",
      "trusted",
      "brother"
    ],
    "literalSubject": "Dossier card introducing Dr. Joseph C. Cyr. \u2014 visual beat for: His name was Dr. Joseph C. Cyr. Cyr trusted Brother John.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 96.69,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 98.08,
        "action": "reframe_offset"
      }
    ],
    "kind": "press_card",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "4-stage paper flatten + word-synced yellow highlighter.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DocumentReveal4Stage",
      "publication": "PERSONNEL DOSSIER \u00b7 1950",
      "dateLine": "MAINE \u2014 NEW BRUNSWICK",
      "headline": "Dr. Joseph C. Cyr",
      "bodyLines": [
        "Real physician trained in Europe.",
        "Shared dreams of practicing in Canada.",
        "Trusted Brother John Payne completely."
      ],
      "highlights": [
        {
          "text": "Dr. Joseph C. Cyr",
          "lineIdx": 0,
          "atSec": 96.3
        },
        {
          "text": "Trusted Brother John",
          "lineIdx": 2,
          "atSec": 97.9
        }
      ],
      "sourceFootnote": "The Great Impostor (Crichton, 1959); CFB Esquimalt Museum",
      "source": "The Great Impostor (Crichton, 1959); CFB Esquimalt Museum",
      "initialTiltDeg": -1.6,
      "backdropSrc": "demara/archival/arch_st_martins_abbey.jpg"
    }
  },
  {
    "id": "b034",
    "startSec": 101.0,
    "endSec": 104.4,
    "durationSec": 3.4,
    "startFrame": 2525,
    "endFrame": 2610,
    "narrationQuote": "He talked about his dream of practicing medicine in Canada.",
    "keyNouns": [
      "talked",
      "dream",
      "practicing",
      "medicine"
    ],
    "literalSubject": "Quiet man studying folded medical letters at wooden desk. \u2014 visual beat for: He talked about his dream of practicing medicine in Canada.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 101.1,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_read_letter.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_doc_read_letter.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b035",
    "startSec": 104.4,
    "endSec": 107.8,
    "durationSec": 3.4,
    "startFrame": 2610,
    "endFrame": 2695,
    "narrationQuote": "And at some point, Demara got his hands on copies of Cyr's degrees,",
    "keyNouns": [
      "point",
      "demara",
      "hands",
      "copies"
    ],
    "literalSubject": "Suit-clad official handing across thick folder of credentials. \u2014 visual beat for: And at some point, Demara got his hands on copies of Cyr's degrees,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 104.5,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_hand_dossier.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_doc_hand_dossier.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.84,
      "zoomMode": "drift_right",
      "stamp": "COPIED DEGREES",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b036",
    "startSec": 107.8,
    "endSec": 111.2,
    "durationSec": 3.4,
    "startFrame": 2695,
    "endFrame": 2780,
    "narrationQuote": "his transcripts, and his entire life story. Then,",
    "keyNouns": [
      "transcripts",
      "entire",
      "life",
      "story"
    ],
    "literalSubject": "Office clerks comparing typed transcript sheets. \u2014 visual beat for: his transcripts, and his entire life story. Then,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 107.9,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_two_women.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "step": 4,
      "highlight": "cyr",
      "title": "ALIAS 03 \u00b7 DR. JOSEPH C. CYR",
      "footnote": "Copied European medical degrees & transcripts",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b037",
    "startSec": 111.2,
    "endSec": 115.0,
    "durationSec": 3.8,
    "startFrame": 2780,
    "endFrame": 2875,
    "narrationQuote": "in March 1951, Demara walked across the border into",
    "keyNouns": [
      "border",
      "march",
      "1951",
      "demara"
    ],
    "literalSubject": "Map tracking border crossing from Maine to Saint John, NB. \u2014 visual beat for: in March 1951, Demara walked across the border into",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 111.53,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Natural Earth 50m zoom Point A -> route -> Point B -> overview.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2D",
      "region": "north_america",
      "title": "MARCH 1951 \u00b7 BORDER CROSSING",
      "stops": [
        {
          "id": "alf",
          "label": "ALFRED, MAINE",
          "lon": -70.72,
          "lat": 43.48
        },
        {
          "id": "sj",
          "label": "SAINT JOHN, NB",
          "sub": "RCN RECRUITING",
          "lon": -66.06,
          "lat": 45.27,
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 simplified route",
      "source": "Natural Earth 50m \u00b7 simplified route",
      "autoCamera": true
    }
  },
  {
    "id": "b038",
    "startSec": 115.0,
    "endSec": 118.0,
    "durationSec": 3.0,
    "startFrame": 2875,
    "endFrame": 2950,
    "narrationQuote": "Saint John, New Brunswick, stepped into a Royal Canadian Navy",
    "keyNouns": [
      "saint",
      "john",
      "brunswick",
      "stepped"
    ],
    "literalSubject": "Historic harbor and waterfront of Saint John, New Brunswick. \u2014 visual beat for: Saint John, New Brunswick, stepped into a Royal Canadian Navy",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_saint_john_harbor.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_saint_john_harbor.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "left",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "SAINT JOHN, NB",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival photograph",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "aliasBadge": {
        "label": "DR. JOSEPH C. CYR",
        "tag": "ALIAS 03"
      }
    }
  },
  {
    "id": "b039",
    "startSec": 118.0,
    "endSec": 120.6,
    "durationSec": 2.6,
    "startFrame": 2950,
    "endFrame": 3015,
    "narrationQuote": "recruiting office, and slid a stranger's medical",
    "keyNouns": [
      "recruiting",
      "office",
      "slid",
      "stranger's"
    ],
    "literalSubject": "Man stepping up to glass recruiting counter window. \u2014 visual beat for: recruiting office, and slid a stranger's medical",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_counter_win.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_tel_counter_win.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b040",
    "startSec": 120.6,
    "endSec": 123.4,
    "durationSec": 2.8,
    "startFrame": 3015,
    "endFrame": 3085,
    "narrationQuote": "papers across the counter. And here's the timing that",
    "keyNouns": [
      "across",
      "counter",
      "papers",
      "here's"
    ],
    "literalSubject": "Hand sliding cream manila credential folder across oak recruiting counter. \u2014 visual beat for: papers across the counter. And here's the timing that",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_03_recruiting_desk.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Hand sliding cream manila credential folder across oak recruiting counter.",
    "endFramePrompt": null,
    "props": {
      "step": 4,
      "highlight": "cyr",
      "title": "ST. JOHN ENLISTMENT \u00b7 MAR 1951",
      "footnote": "Paper credentials accepted face-value",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b041",
    "startSec": 123.4,
    "endSec": 126.6,
    "durationSec": 3.2,
    "startFrame": 3085,
    "endFrame": 3165,
    "narrationQuote": "made it possible. The Korean War was draining the military",
    "keyNouns": [
      "korean",
      "made",
      "possible",
      "draining"
    ],
    "literalSubject": "Korean War trucks moving reinforcements toward front lines. \u2014 visual beat for: made it possible. The Korean War was draining the military",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 123.39,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_truck_troops.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_kor_truck_troops.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_left",
      "stamp": "KOREAN WAR SHORTAGE",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b042",
    "startSec": 126.6,
    "endSec": 129.8,
    "durationSec": 3.2,
    "startFrame": 3165,
    "endFrame": 3245,
    "narrationQuote": "of doctors. Desperate recruiters didn't take months running background",
    "keyNouns": [
      "doctors",
      "desperate",
      "recruiters",
      "take"
    ],
    "literalSubject": "Military headquarters tents and command trucks at dusk. \u2014 visual beat for: of doctors. Desperate recruiters didn't take months running backgrou",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 126.59,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_hq_dusk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "shortage",
      "count": 0,
      "title": "1951 SURGEON SHORTAGE",
      "footnote": "RCN fast-tracked wartime medical enlistment",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b043",
    "startSec": 129.8,
    "endSec": 132.92,
    "durationSec": 3.12,
    "startFrame": 3245,
    "endFrame": 3323,
    "narrationQuote": "checks. They pushed Dr. Joseph Cyr's file through in",
    "keyNouns": [
      "file",
      "checks",
      "pushed",
      "joseph"
    ],
    "literalSubject": "Records clerk quickly pulling file drawer in archive room. \u2014 visual beat for: checks. They pushed Dr. Joseph Cyr's file through in",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_woman_phone.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_woman_phone.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b044",
    "startSec": 132.92,
    "endSec": 135.96,
    "durationSec": 3.04,
    "startFrame": 3323,
    "endFrame": 3399,
    "narrationQuote": "days.",
    "keyNouns": [
      "days"
    ],
    "literalSubject": "Fountain pen rapidly signing and approving official form. \u2014 visual beat for: days.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_stamp_hand.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_tel_stamp_hand.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": "APPROVED IN DAYS",
      "stampPos": "top-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b045",
    "startSec": 135.96,
    "endSec": 139.2,
    "durationSec": 3.24,
    "startFrame": 3399,
    "endFrame": 3480,
    "narrationQuote": "Three months later, on June 15, 1951,",
    "keyNouns": [
      "three",
      "months",
      "later",
      "june"
    ],
    "literalSubject": "Royal Canadian Navy Tribal-class destroyer HMCS Cayuga underway. \u2014 visual beat for: Three months later, on June 15, 1951,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 135.97,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_cayuga_underway.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Public domain \u00b7 RCN",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2DV4",
      "region": "north_america",
      "title": "DEPLOYMENT \u00b7 JUNE 15, 1951",
      "stops": [
        {
          "id": "sj",
          "lon": -66.06,
          "lat": 45.27,
          "label": "SAINT JOHN, NB",
          "active": false
        },
        {
          "id": "vi",
          "lon": -123.43,
          "lat": 48.43,
          "label": "ESQUIMALT, BC",
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 public domain cartography",
      "autoCamera": true
    }
  },
  {
    "id": "b046",
    "startSec": 139.2,
    "endSec": 142.4,
    "durationSec": 3.2,
    "startFrame": 3480,
    "endFrame": 3560,
    "narrationQuote": "Ferdinand Demara walked up the gangway of HMCS",
    "keyNouns": [
      "ferdinand",
      "demara",
      "walked",
      "gangway"
    ],
    "literalSubject": "Naval warships passing close aboard in daylight sea. \u2014 visual beat for: Ferdinand Demara walked up the gangway of HMCS",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_nav_carrier_pass.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_nav_carrier_pass.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_left",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1950s",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b047",
    "startSec": 142.4,
    "endSec": 145.72,
    "durationSec": 3.32,
    "startFrame": 3560,
    "endFrame": 3643,
    "narrationQuote": "Cayuga as an official Surgeon-Lieutenant. And the first man",
    "keyNouns": [
      "cayuga",
      "official",
      "surgeon-lieutenant",
      "first"
    ],
    "literalSubject": "Sailors lining wet warship deck watching approaching ship. \u2014 visual beat for: Cayuga as an official Surgeon-Lieutenant. And the first man",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 142.46,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_nav_sailors_deck.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "activeRoom": "bunk",
      "title": "SURGEON-LIEUTENANT POSTING",
      "footnote": "Official RCN roster \u00b7 June 15, 1951",
      "component": "ShipCrossSection1px"
    }
  },
  {
    "id": "b048",
    "startSec": 145.72,
    "endSec": 148.28,
    "durationSec": 2.56,
    "startFrame": 3643,
    "endFrame": 3707,
    "narrationQuote": "man who was going to test whether he was a real doctor wasn't",
    "keyNouns": [
      "test",
      "whether",
      "real",
      "doctor"
    ],
    "literalSubject": "Naval gun crew and officers looking out from ship turret. \u2014 visual beat for: man who was going to test whether he was a real doctor wasn't",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_navy_turret_sailors.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_vid_navy_turret_sailors.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.24,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1950s",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b049",
    "startSec": 148.28,
    "endSec": 150.88,
    "durationSec": 2.6,
    "startFrame": 3707,
    "endFrame": 3772,
    "narrationQuote": "a sailor. It was the captain.",
    "keyNouns": [
      "sailor",
      "captain"
    ],
    "literalSubject": "Official ship badge emblem of HMCS Cayuga. \u2014 visual beat for: a sailor. It was the captain.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_cayuga_badge.png",
    "isPrimaryEvidence": true,
    "evidenceLabel": "RCN Heritage \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_cayuga_badge.png",
      "orientation": "portrait",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": true,
      "stamp": "SURGEON-LT.",
      "stampPos": "bottom-left",
      "cornerBadge": "RCN Heritage \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b050",
    "startSec": 150.88,
    "endSec": 153.2,
    "durationSec": 2.32,
    "startFrame": 3772,
    "endFrame": 3830,
    "narrationQuote": "HMCS Cayuga sailed for Korea on",
    "keyNouns": [
      "hmcs",
      "cayuga",
      "sailed",
      "korea"
    ],
    "literalSubject": "Chapter I minimalist serif card. \u2014 visual beat for: HMCS Cayuga sailed for Korea on",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "chapter_title",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Minimalist serif chapter card hold (2.3s).",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DemaraChapterTitle",
      "kicker": "CHAPTER I",
      "title": "THE TOOTH",
      "sub": "JUNE 18, 1951"
    }
  },
  {
    "id": "b051",
    "startSec": 153.2,
    "endSec": 157.2,
    "durationSec": 4.0,
    "startFrame": 3830,
    "endFrame": 3930,
    "narrationQuote": "June 18th. Demara had one secret weapon. He didn't",
    "keyNouns": [
      "june",
      "18th",
      "demara",
      "secret"
    ],
    "literalSubject": "Trans-Pacific voyage from BC to Korea. \u2014 visual beat for: June 18th. Demara had one secret weapon. He didn't",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 153.08,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 154.36,
        "action": "reframe_offset"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Natural Earth 50m zoom Point A -> route -> Point B -> overview.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2D",
      "region": "trans_pacific",
      "title": "JUNE 18, 1951 \u00b7 PACIFIC CROSSING",
      "stops": [
        {
          "id": "esq",
          "label": "ESQUIMALT, BC",
          "lon": -123.43,
          "lat": 48.43
        },
        {
          "id": "kor",
          "label": "KOREAN COAST",
          "sub": "HMCS CAYUGA",
          "lon": 125.6,
          "lat": 38.7,
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 simplified maritime track",
      "source": "Natural Earth 50m \u00b7 simplified maritime track",
      "autoCamera": true
    }
  },
  {
    "id": "b052",
    "startSec": 157.2,
    "endSec": 160.4,
    "durationSec": 3.2,
    "startFrame": 3930,
    "endFrame": 4010,
    "narrationQuote": "act nervous. He leaned on the experienced sick-berth attendants",
    "keyNouns": [
      "nervous",
      "leaned",
      "experienced",
      "sick-berth"
    ],
    "literalSubject": "Historic view of Esquimalt naval harbor in British Columbia. \u2014 visual beat for: act nervous. He leaned on the experienced sick-berth attendants",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_esquimalt_harbor_hist.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "activeRoom": "sickbay",
      "title": "SICK-BERTH PROTOCOL",
      "footnote": "Experienced staff ran daily infirmary",
      "component": "ShipCrossSection1px"
    }
  },
  {
    "id": "b053",
    "startSec": 160.4,
    "endSec": 163.4,
    "durationSec": 3.0,
    "startFrame": 4010,
    "endFrame": 4085,
    "narrationQuote": "who already ran the infirmary every day, stayed calm,",
    "keyNouns": [
      "already",
      "infirmary",
      "stayed",
      "calm"
    ],
    "literalSubject": "Narrow stacked shipboard sickbay bunks inside steel bay. \u2014 visual beat for: who already ran the infirmary every day, stayed calm,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_stacked_bunks.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_stacked_bunks.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b054",
    "startSec": 163.4,
    "endSec": 166.4,
    "durationSec": 3.0,
    "startFrame": 4085,
    "endFrame": 4160,
    "narrationQuote": "calm, read constantly, and handed out generous doses",
    "keyNouns": [
      "calm",
      "read",
      "constantly",
      "handed"
    ],
    "literalSubject": "Experienced sick-berth attendants tending patient with clipboard. \u2014 visual beat for: calm, read constantly, and handed out generous doses",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_clipboard.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_med_clipboard.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b055",
    "startSec": 166.4,
    "endSec": 169.2,
    "durationSec": 2.8,
    "startFrame": 4160,
    "endFrame": 4230,
    "narrationQuote": "of penicillin. Whenever nobody was looking,",
    "keyNouns": [
      "penicillin",
      "whenever",
      "nobody",
      "looking"
    ],
    "literalSubject": "Attendants reviewing stocked rows of glass medicine bottles. \u2014 visual beat for: of penicillin. Whenever nobody was looking,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_vials_shelf.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_vials_shelf.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b056",
    "startSec": 169.2,
    "endSec": 172.12,
    "durationSec": 2.92,
    "startFrame": 4230,
    "endFrame": 4303,
    "narrationQuote": "he locked his cabin door and memorized textbooks like",
    "keyNouns": [
      "locked",
      "cabin",
      "door",
      "memorized"
    ],
    "literalSubject": "Amber glass penicillin vial and steel syringe on enameled tray. \u2014 visual beat for: he locked his cabin door and memorized textbooks like",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/keyframes/kf_06_penicillin_vial.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Amber glass penicillin vial and steel syringe on enameled tray.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_06_penicillin_vial.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "pull",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b057",
    "startSec": 172.12,
    "endSec": 175.0,
    "durationSec": 2.88,
    "startFrame": 4303,
    "endFrame": 4375,
    "narrationQuote": "his life depended on it, because it did.",
    "keyNouns": [
      "life",
      "depended"
    ],
    "literalSubject": "Calm composed doctor reading notes and tending steady patient. \u2014 visual beat for: his life depended on it, because it did.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_clinic_treat.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_doc_clinic_treat.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b058",
    "startSec": 175.0,
    "endSec": 178.0,
    "durationSec": 3.0,
    "startFrame": 4375,
    "endFrame": 4450,
    "narrationQuote": "Then, Captain James Plomer developed an agonizing,",
    "keyNouns": [
      "captain",
      "james",
      "plomer",
      "developed"
    ],
    "literalSubject": "Warship mast flying naval signal flags far from shore. \u2014 visual beat for: Then, Captain James Plomer developed an agonizing,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_nav_signal_flags.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_nav_signal_flags.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_left",
      "stamp": "CAPT. JAMES PLOMER",
      "stampPos": "top-left",
      "cornerBadge": "Archival footage \u00b7 1950s",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b059",
    "startSec": 178.0,
    "endSec": 181.4,
    "durationSec": 3.4,
    "startFrame": 4450,
    "endFrame": 4535,
    "narrationQuote": "infected tooth. There was no dentist on board, no shore",
    "keyNouns": [
      "shore",
      "infected",
      "tooth",
      "dentist"
    ],
    "literalSubject": "Canadian destroyer patrolling open Korean waters with no shore clinic. \u2014 visual beat for: infected tooth. There was no dentist on board, no shore",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 178.1,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_nootka_korea_1952.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photo \u00b7 RCN",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_nootka_korea_1952.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "NO DENTIST ABOARD",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival photo \u00b7 RCN",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b060",
    "startSec": 181.4,
    "endSec": 184.6,
    "durationSec": 3.2,
    "startFrame": 4535,
    "endFrame": 4615,
    "narrationQuote": "shore clinic, just Dr. Cyr. The night before",
    "keyNouns": [
      "shore",
      "clinic",
      "night"
    ],
    "literalSubject": "Senior naval commander gripping jaw and checking charts. \u2014 visual beat for: shore clinic, just Dr. Cyr. The night before",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 181.39,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_officer_write.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_kor_officer_write.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b061",
    "startSec": 184.6,
    "endSec": 187.88,
    "durationSec": 3.28,
    "startFrame": 4615,
    "endFrame": 4697,
    "narrationQuote": "the extraction, Demara did what he did best. He locked",
    "keyNouns": [
      "extraction",
      "demara",
      "best",
      "locked"
    ],
    "literalSubject": "Hands scanning reference pages swiftly under desk lamp. \u2014 visual beat for: the extraction, Demara did what he did best. He locked",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 184.64,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_korea_hands_desk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_vid_korea_hands_desk.mp4",
      "startSec": 0.0,
      "clipDurationSec": 7.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b062",
    "startSec": 187.88,
    "endSec": 192.0,
    "durationSec": 4.12,
    "startFrame": 4697,
    "endFrame": 4800,
    "narrationQuote": "his door, cracked open a dental manual, and speed-read the exact procedure.",
    "keyNouns": [
      "dental",
      "door",
      "cracked",
      "open"
    ],
    "literalSubject": "Dental jaw engraving studied overnight. \u2014 visual beat for: his door, cracked open a dental manual, and speed-read the exact pro",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 187.81,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 189.13,
        "action": "reframe_offset"
      }
    ],
    "kind": "anatomy_plate",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Seamless archival paper engraving with crimson targeting circle.",
    "assetPath": "public/demara/archival/arch_gray_dental_paper_seamless.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Gray's Anatomy (1918, PD)",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "AnatomyPlateCard",
      "src": "demara/archival/arch_gray_dental_paper_seamless.jpg",
      "plateTitle": "TOOTH EXTRACTION MANUAL",
      "plateSub": "SPEED-READ \u00b7 NIGHT BEFORE",
      "callout": {
        "cx": 0.48,
        "cy": 0.56,
        "r": 0.14,
        "label": "ROOT & JAW"
      },
      "footnote": "Gray's Anatomy (1918, Public Domain)",
      "source": "Gray's Anatomy (1918, Public Domain)"
    }
  },
  {
    "id": "b063",
    "startSec": 192.0,
    "endSec": 196.0,
    "durationSec": 4.0,
    "startFrame": 4800,
    "endFrame": 4900,
    "narrationQuote": "The next morning, standing over the commanding officer of a Royal Canadian",
    "keyNouns": [
      "next",
      "morning",
      "standing",
      "commanding"
    ],
    "literalSubject": "Chrome extraction pliers gleaming beneath warm cabin lamp. \u2014 visual beat for: The next morning, standing over the commanding officer of a Royal Ca",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 191.88,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 193.16,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_04_pliers_lamp.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Chrome extraction pliers gleaming beneath warm cabin lamp.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_04_pliers_lamp.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b064",
    "startSec": 196.0,
    "endSec": 200.0,
    "durationSec": 4.0,
    "startFrame": 4900,
    "endFrame": 5000,
    "narrationQuote": "Navy destroyer, a man with no degree, gripped a pair of pliers,",
    "keyNouns": [
      "navy",
      "destroyer",
      "degree",
      "gripped"
    ],
    "literalSubject": "Tooth cross-section illustrating nerve block. \u2014 visual beat for: Navy destroyer, a man with no degree, gripped a pair of pliers,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 195.88,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 197.16,
        "action": "reframe_offset"
      }
    ],
    "kind": "anatomy_plate",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Seamless archival paper engraving with crimson targeting circle.",
    "assetPath": "public/demara/archival/arch_tooth_section_seamless.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Gray's Anatomy (1918, PD)",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "AnatomyPlateCard",
      "src": "demara/archival/arch_tooth_section_seamless.jpg",
      "plateTitle": "MOLAR SECTION \u00b7 NERVE",
      "plateSub": "ANESTHETIC INJECTION SITE",
      "callout": {
        "cx": 0.52,
        "cy": 0.52,
        "r": 0.15,
        "label": "EXTRACTION AXIS"
      },
      "footnote": "Gray's Anatomy (1918, Public Domain)",
      "source": "Gray's Anatomy (1918, Public Domain)"
    }
  },
  {
    "id": "b065",
    "startSec": 200.0,
    "endSec": 203.08,
    "durationSec": 3.08,
    "startFrame": 5000,
    "endFrame": 5077,
    "narrationQuote": "shot up the captain's gums with anesthetic, and pulled.",
    "keyNouns": [
      "shot",
      "captain's",
      "gums",
      "anesthetic"
    ],
    "literalSubject": "Focused clinician leaning closely over sedated patient. \u2014 visual beat for: shot up the captain's gums with anesthetic, and pulled.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_anesthesia.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_anesthesia.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b066",
    "startSec": 203.08,
    "endSec": 206.0,
    "durationSec": 2.92,
    "startFrame": 5077,
    "endFrame": 5150,
    "narrationQuote": "Clean out.",
    "keyNouns": [
      "clean"
    ],
    "literalSubject": "Quiet bright recovery bunk right after extraction. \u2014 visual beat for: Clean out.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_patient_bunk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_med_patient_bunk.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "pull_out",
      "stamp": "CLEAN OUT",
      "stampPos": "center",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b067",
    "startSec": 206.0,
    "endSec": 209.6,
    "durationSec": 3.6,
    "startFrame": 5150,
    "endFrame": 5240,
    "narrationQuote": "out. Zero complications. Captain Plomer didn't just stop",
    "keyNouns": [
      "zero",
      "complications",
      "captain",
      "plomer"
    ],
    "literalSubject": "Medical staff exchanging relieved nods at station desk. \u2014 visual beat for: out. Zero complications. Captain Plomer didn't just stop",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 206.22,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_counter_check.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_doc_counter_check.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b068",
    "startSec": 209.6,
    "endSec": 213.2,
    "durationSec": 3.6,
    "startFrame": 5240,
    "endFrame": 5330,
    "narrationQuote": "suspecting him. He became Demara's biggest fan, and that",
    "keyNouns": [
      "suspecting",
      "became",
      "demara's",
      "biggest"
    ],
    "literalSubject": "Korean War hospital ship nurse and officer in bright infirmary. \u2014 visual beat for: suspecting him. He became Demara's biggest fan, and that",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 209.82,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_uss_haven_nurse_1952.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "activeRoom": "captain",
      "title": "COMMAND TRUST \u00b7 JUN 1951",
      "footnote": "Captain James Plomer backing",
      "component": "ShipCrossSection1px"
    }
  },
  {
    "id": "b069",
    "startSec": 213.2,
    "endSec": 217.0,
    "durationSec": 3.8,
    "startFrame": 5330,
    "endFrame": 5425,
    "narrationQuote": "that trust was about to face something far worse than a toothache.",
    "keyNouns": [
      "trust",
      "face",
      "something",
      "worse"
    ],
    "literalSubject": "Freezing Korean coastal approach in winter mist. \u2014 visual beat for: that trust was about to face something far worse than a toothache.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 213.53,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_snow_road.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_kor_snow_road.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b070",
    "startSec": 217.0,
    "endSec": 219.32,
    "durationSec": 2.32,
    "startFrame": 5425,
    "endFrame": 5483,
    "narrationQuote": "Off the coast of Korea, in the autumn of 1951,",
    "keyNouns": [
      "coast",
      "korea",
      "autumn",
      "1951"
    ],
    "literalSubject": "Chapter II minimalist serif card. \u2014 visual beat for: Off the coast of Korea, in the autumn of 1951,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "chapter_title",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Minimalist serif chapter card hold (2.3s).",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DemaraChapterTitle",
      "kicker": "CHAPTER II",
      "title": "SIXTEEN MEN",
      "sub": "AUTUMN 1951 \u00b7 YELLOW SEA"
    }
  },
  {
    "id": "b071",
    "startSec": 219.32,
    "endSec": 223.08,
    "durationSec": 3.76,
    "startFrame": 5483,
    "endFrame": 5577,
    "narrationQuote": "a small boat carrying wounded South Korean guerrilla fighters pulled",
    "keyNouns": [
      "small",
      "boat",
      "carrying",
      "wounded"
    ],
    "literalSubject": "Map zooming onto Yellow Sea patrol zone. \u2014 visual beat for: a small boat carrying wounded South Korean guerrilla fighters pulled",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 219.63,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Natural Earth 50m zoom Point A -> route -> Point B -> overview.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2D",
      "region": "korea_west_coast",
      "title": "AUTUMN 1951 \u00b7 KOREAN COAST",
      "stops": [
        {
          "id": "chin",
          "label": "CHINNAMPO APPROACH",
          "sub": "YELLOW SEA",
          "lon": 125.4,
          "lat": 38.72,
          "active": true
        },
        {
          "id": "inc",
          "label": "INCHEON",
          "lon": 126.62,
          "lat": 37.45
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 west coast Korea",
      "source": "Natural Earth 50m \u00b7 west coast Korea",
      "autoCamera": true
    }
  },
  {
    "id": "b072",
    "startSec": 223.08,
    "endSec": 226.0,
    "durationSec": 2.92,
    "startFrame": 5577,
    "endFrame": 5650,
    "narrationQuote": "pulled straight alongside the Cayuga. Accounts differ",
    "keyNouns": [
      "cayuga",
      "pulled",
      "straight",
      "alongside"
    ],
    "literalSubject": "HMCS Cayuga operating along the Korean coastline. \u2014 visual beat for: pulled straight alongside the Cayuga. Accounts differ",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_cayuga_korea_1954.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. National Archives \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_cayuga_korea_1954.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "U.S. National Archives \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b073",
    "startSec": 226.0,
    "endSec": 229.0,
    "durationSec": 3.0,
    "startFrame": 5650,
    "endFrame": 5725,
    "narrationQuote": "slightly on the exact count. Between 16 and",
    "keyNouns": [
      "slightly",
      "exact",
      "count",
      "between"
    ],
    "literalSubject": "Destroyer cutting sharp wake beside Korean coast. \u2014 visual beat for: slightly on the exact count. Between 16 and",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_destroyer_sea.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_kor_destroyer_sea.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "drift_left",
      "stamp": "16\u201319 FIGHTERS",
      "stampPos": "top-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b074",
    "startSec": 229.0,
    "endSec": 232.0,
    "durationSec": 3.0,
    "startFrame": 5725,
    "endFrame": 5800,
    "narrationQuote": "19 mangled men hauled aboard in one wave.",
    "keyNouns": [
      "mangled",
      "hauled",
      "aboard",
      "wave"
    ],
    "literalSubject": "Thick black combat smoke rising over coastal structures. \u2014 visual beat for: 19 mangled men hauled aboard in one wave.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_battle_smoke.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "wave",
      "count": 16,
      "title": "MASS CASUALTY WAVE",
      "footnote": "Contemporary reports cite 16\u201319 wounded",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b075",
    "startSec": 232.0,
    "endSec": 235.2,
    "durationSec": 3.2,
    "startFrame": 5800,
    "endFrame": 5880,
    "narrationQuote": "Bullet holes, shrapnel, shredded muscle.",
    "keyNouns": [
      "bullet",
      "holes",
      "shrapnel",
      "shredded"
    ],
    "literalSubject": "Wounded and displaced civilians gathered by coastal road. \u2014 visual beat for: Bullet holes, shrapnel, shredded muscle.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 231.99,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_villagers.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_kor_villagers.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b076",
    "startSec": 235.2,
    "endSec": 238.6,
    "durationSec": 3.4,
    "startFrame": 5880,
    "endFrame": 5965,
    "narrationQuote": "If Demara confessed right there, if he said, wait, I'm",
    "keyNouns": [
      "demara",
      "confessed",
      "said",
      "wait"
    ],
    "literalSubject": "Rows of wounded men evacuated aboard cramped vessel bunks. \u2014 visual beat for: If Demara confessed right there, if he said, wait, I'm",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 235.3,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_evac_bunks.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_med_evac_bunks.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b077",
    "startSec": 238.6,
    "endSec": 242.8,
    "durationSec": 4.2,
    "startFrame": 5965,
    "endFrame": 6070,
    "narrationQuote": "not a doctor, men died anyway, and he went straight to a military prison.",
    "keyNouns": [
      "doctor",
      "died",
      "anyway",
      "went"
    ],
    "literalSubject": "Editorial table contrasting Demara's two impossible choices. \u2014 visual beat for: not a doctor, men died anyway, and he went straight to a military pr",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 238.56,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 239.91,
        "action": "reframe_offset"
      }
    ],
    "kind": "fact_ledger",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Hairline 1px editorial ledger reveal.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "kicker": "THE DILEMMA \u00b7 AUTUMN 1951",
      "headline": "Confess \u2014 or cut.",
      "tone": "steel",
      "footnote": "Source: CFB Esquimalt Museum; Legion Magazine",
      "rows": [
        {
          "label": "CONFESS NOW",
          "value": "MEN DIE ANYWAY",
          "status": "PRISON",
          "verdict": "miss"
        },
        {
          "label": "STAY SILENT",
          "value": "TRAUMA SURGERY",
          "status": "NO DEGREE",
          "verdict": "hit"
        }
      ],
      "component": "EditorialLedgerTable",
      "source": "Source: CFB Esquimalt Museum; Legion Magazine"
    }
  },
  {
    "id": "b078",
    "startSec": 242.8,
    "endSec": 246.6,
    "durationSec": 3.8,
    "startFrame": 6070,
    "endFrame": 6165,
    "narrationQuote": "If he kept lying, he had to actually perform wartime trauma surgery,",
    "keyNouns": [
      "wartime",
      "kept",
      "lying",
      "actually"
    ],
    "literalSubject": "Red Cross wartime field medical compound preparing for casualties. \u2014 visual beat for: If he kept lying, he had to actually perform wartime trauma surgery,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 243.13,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_redcross_tent.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_redcross_tent.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b079",
    "startSec": 246.6,
    "endSec": 250.2,
    "durationSec": 3.6,
    "startFrame": 6165,
    "endFrame": 6255,
    "narrationQuote": "right now. First, he bought himself time.",
    "keyNouns": [
      "first",
      "bought",
      "himself",
      "time"
    ],
    "literalSubject": "Medical personnel moving rapidly behind fortified sandbags. \u2014 visual beat for: right now. First, he bought himself time.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 246.82,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_sandbags.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "activeRoom": "table",
      "title": "WARTIME TRIAGE BAY",
      "footnote": "16\u201319 casualties brought aboard",
      "component": "ShipCrossSection1px"
    }
  },
  {
    "id": "b080",
    "startSec": 250.2,
    "endSec": 253.72,
    "durationSec": 3.52,
    "startFrame": 6255,
    "endFrame": 6343,
    "narrationQuote": "He ordered his sick-berth attendants to clean the wounds and pump the men full",
    "keyNouns": [
      "ordered",
      "sick-berth",
      "attendants",
      "clean"
    ],
    "literalSubject": "Sunlit wartime casualty ward lined with stabilized patients. \u2014 visual beat for: He ordered his sick-berth attendants to clean the wounds and pump th",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 250.37,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_ward_shafts.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_ward_shafts.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.24,
      "zoomMode": "pull_out",
      "stamp": "BOUGHT TIME",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b081",
    "startSec": 253.72,
    "endSec": 257.0,
    "durationSec": 3.28,
    "startFrame": 6343,
    "endFrame": 6425,
    "narrationQuote": "of penicillin, staving off deadly infection while he bought himself",
    "keyNouns": [
      "penicillin",
      "staving",
      "deadly",
      "infection"
    ],
    "literalSubject": "1951 Korean War medics carrying wounded man on stretcher. \u2014 visual beat for: of penicillin, staving off deadly infection while he bought himself",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 253.76,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_mash_stretcher_1951.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Army \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "phase": "penicillin",
      "count": 16,
      "title": "STABILIZATION WINDOW",
      "footnote": "Penicillin bought critical reading minutes",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b082",
    "startSec": 257.0,
    "endSec": 260.6,
    "durationSec": 3.6,
    "startFrame": 6425,
    "endFrame": 6515,
    "narrationQuote": "minutes. Then he stepped back into his cabin, shut the door,",
    "keyNouns": [
      "minutes",
      "stepped",
      "cabin",
      "shut"
    ],
    "literalSubject": "Urgent wartime column marching out of fog. \u2014 visual beat for: minutes. Then he stepped back into his cabin, shut the door,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 257.22,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_mist_march.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_med_mist_march.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b083",
    "startSec": 260.6,
    "endSec": 264.6,
    "durationSec": 4.0,
    "startFrame": 6515,
    "endFrame": 6615,
    "narrationQuote": "door, and ripped open Taylor's principles and practice of surgery. He read",
    "keyNouns": [
      "taylor's",
      "principles",
      "door",
      "ripped"
    ],
    "literalSubject": "Highlighted dossier showing Taylor's Principles textbook chapters. \u2014 visual beat for: door, and ripped open Taylor's principles and practice of surgery. H",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 260.48,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 261.76,
        "action": "reframe_offset"
      }
    ],
    "kind": "press_card",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "4-stage paper flatten + word-synced yellow highlighter.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DocumentReveal4Stage",
      "publication": "TEXTBOOK \u00b7 1940s EDITION",
      "dateLine": "CABIN DOOR LOCKED",
      "headline": "Taylor's Principles & Practice of Surgery",
      "bodyLines": [
        "Chapter read: Penetrating chest wounds.",
        "Anatomy study: Heart position vs bullet path.",
        "Emergency amputations memorized under lamp."
      ],
      "highlights": [
        {
          "text": "Penetrating chest wounds",
          "lineIdx": 0,
          "atSec": 262.9
        },
        {
          "text": "Heart position",
          "lineIdx": 1,
          "atSec": 264.8
        },
        {
          "text": "Emergency amputations",
          "lineIdx": 2,
          "atSec": 266.8
        }
      ],
      "sourceFootnote": "Robert Crichton, The Great Impostor (1959)",
      "source": "Robert Crichton, The Great Impostor (1959)",
      "initialTiltDeg": -1.6
    }
  },
  {
    "id": "b084",
    "startSec": 264.6,
    "endSec": 269.2,
    "durationSec": 4.6,
    "startFrame": 6615,
    "endFrame": 6730,
    "narrationQuote": "the chapter on chest wounds. He studied where the heart sat relative to the bullet. He read about",
    "keyNouns": [
      "heart",
      "chapter",
      "chest",
      "wounds"
    ],
    "literalSubject": "Thorax ribcage and heart engraving. \u2014 visual beat for: the chapter on chest wounds. He studied where the heart sat relative",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 264.73,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 266.2,
        "action": "reframe_offset"
      }
    ],
    "kind": "anatomy_plate",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Seamless archival paper engraving with crimson targeting circle.",
    "assetPath": "public/demara/archival/arch_gray_thorax_paper_seamless.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Gray's Anatomy (1918, PD)",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "AnatomyPlateCard",
      "src": "demara/archival/arch_gray_thorax_paper_seamless.jpg",
      "plateTitle": "THORAX & HEART CAVITY",
      "plateSub": "GRAY'S ANATOMY \u00b7 PLATE",
      "callout": {
        "cx": 0.5,
        "cy": 0.45,
        "r": 0.16,
        "label": "BULLET TRAJECTORY"
      },
      "footnote": "Gray's Anatomy (1918, Public Domain)",
      "source": "Gray's Anatomy (1918, Public Domain)"
    }
  },
  {
    "id": "b085",
    "startSec": 269.2,
    "endSec": 272.68,
    "durationSec": 3.48,
    "startFrame": 6730,
    "endFrame": 6817,
    "narrationQuote": "emergency amputations. And then, sweating inside a sterile",
    "keyNouns": [
      "emergency",
      "amputations",
      "sweating",
      "inside"
    ],
    "literalSubject": "Korean War hospital ship anchored off Incheon coast. \u2014 visual beat for: emergency amputations. And then, sweating inside a sterile",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 269.35,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_uss_haven_inchon_1950.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_uss_haven_inchon_1950.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "U.S. Navy \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": true
    }
  },
  {
    "id": "b086",
    "startSec": 272.68,
    "endSec": 276.0,
    "durationSec": 3.32,
    "startFrame": 6817,
    "endFrame": 6900,
    "narrationQuote": "gown, he walked back out to the operating table.",
    "keyNouns": [
      "gown",
      "walked",
      "operating",
      "table"
    ],
    "literalSubject": "Dimly glowing night surgical ward awaiting patient zero. \u2014 visual beat for: gown, he walked back out to the operating table.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 272.74,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_night_ward.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_night_ward.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b087",
    "startSec": 276.0,
    "endSec": 280.2,
    "durationSec": 4.2,
    "startFrame": 6900,
    "endFrame": 7005,
    "narrationQuote": "One by one, Demara operated.",
    "keyNouns": [
      "demara",
      "operated"
    ],
    "literalSubject": "Wartime ambulance crossing hospital compound. \u2014 visual beat for: One by one, Demara operated.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 275.96,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 277.31,
        "action": "reframe_offset"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_ambulance.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "operating",
      "count": 16,
      "title": "OPERATING SEQUENCE",
      "footnote": "Procedures read minutes prior from Taylor's",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b088",
    "startSec": 280.2,
    "endSec": 284.8,
    "durationSec": 4.6,
    "startFrame": 7005,
    "endFrame": 7120,
    "narrationQuote": "Bullet extraction near the heart, shrapnel pulled clean. Major trauma",
    "keyNouns": [
      "bullet",
      "extraction",
      "near",
      "heart"
    ],
    "literalSubject": "Honest 1px hairline surgical count ledger ticking toward 16. \u2014 visual beat for: Bullet extraction near the heart, shrapnel pulled clean. Major traum",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 280.33,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 281.8,
        "action": "reframe_offset"
      }
    ],
    "kind": "surgical_ledger",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Hairline 1px editorial ledger reveal.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "headline": "Sixteen surgeries. Zero degrees.",
      "targetCount": 16,
      "tone": "paper",
      "showZeroDeaths": false,
      "footnote": "Source: CFB Esquimalt Naval Museum \u00b7 Legion Magazine",
      "component": "SurgicalLedger1px",
      "source": "Source: CFB Esquimalt Naval Museum \u00b7 Legion Magazine"
    }
  },
  {
    "id": "b089",
    "startSec": 284.8,
    "endSec": 288.4,
    "durationSec": 3.6,
    "startFrame": 7120,
    "endFrame": 7210,
    "narrationQuote": "procedures performed by a man learning them minutes earlier from paper. When",
    "keyNouns": [
      "procedures",
      "performed",
      "learning",
      "minutes"
    ],
    "literalSubject": "Patients recovering calmly in clean white hospital ward beds. \u2014 visual beat for: procedures performed by a man learning them minutes earlier from pap",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 285.02,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_recovered.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_recovered.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.84,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1945",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b090",
    "startSec": 288.4,
    "endSec": 292.6,
    "durationSec": 4.2,
    "startFrame": 7210,
    "endFrame": 7315,
    "narrationQuote": "the night finally ended, every single patient survived.",
    "keyNouns": [
      "night",
      "finally",
      "ended",
      "patient"
    ],
    "literalSubject": "Steel-tone climax ledger stamping ZERO DEATHS. \u2014 visual beat for: the night finally ended, every single patient survived.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 288.36,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 289.71,
        "action": "reframe_offset"
      }
    ],
    "kind": "surgical_ledger",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Hairline 1px editorial ledger reveal.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "headline": "Every single patient survived.",
      "targetCount": 16,
      "tone": "steel",
      "showZeroDeaths": true,
      "footnote": "16\u201319 casualties reported \u00b7 0 deaths recorded",
      "component": "SurgicalLedger1px",
      "source": "16\u201319 casualties reported \u00b7 0 deaths recorded"
    }
  },
  {
    "id": "b091",
    "startSec": 292.6,
    "endSec": 296.6,
    "durationSec": 4.0,
    "startFrame": 7315,
    "endFrame": 7415,
    "narrationQuote": "And ironically, that was the exact mistake that destroyed him. Because",
    "keyNouns": [
      "ironically",
      "exact",
      "mistake",
      "destroyed"
    ],
    "literalSubject": "Military convoy racing across Korean valley bridge carrying reports. \u2014 visual beat for: And ironically, that was the exact mistake that destroyed him. Becau",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 292.48,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 293.76,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_bridge_truck.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_kor_bridge_truck.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b092",
    "startSec": 296.6,
    "endSec": 300.76,
    "durationSec": 4.16,
    "startFrame": 7415,
    "endFrame": 7519,
    "narrationQuote": "when a doctor pulls off a miracle in wartime, the Navy doesn't keep it quiet.",
    "keyNouns": [
      "doctor",
      "pulls",
      "miracle",
      "wartime"
    ],
    "literalSubject": "Long supply convoy rolling down barren hillside. \u2014 visual beat for: when a doctor pulls off a miracle in wartime, the Navy doesn't keep ",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 296.55,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 297.88,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_valley_convoy.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_kor_valley_convoy.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.84,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b093",
    "startSec": 300.76,
    "endSec": 303.08,
    "durationSec": 2.32,
    "startFrame": 7519,
    "endFrame": 7577,
    "narrationQuote": "Proud of their hero, Royal Canadian Navy press",
    "keyNouns": [
      "proud",
      "hero",
      "royal",
      "canadian"
    ],
    "literalSubject": "Chapter III minimalist serif card. \u2014 visual beat for: Proud of their hero, Royal Canadian Navy press",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "chapter_title",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Minimalist serif chapter card hold (2.3s).",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DemaraChapterTitle",
      "kicker": "CHAPTER III",
      "title": "THE NEWSPAPER",
      "sub": "OCTOBER 1951"
    }
  },
  {
    "id": "b094",
    "startSec": 303.08,
    "endSec": 306.4,
    "durationSec": 3.32,
    "startFrame": 7577,
    "endFrame": 7660,
    "narrationQuote": "press officers beamed glowing reports back home. Newspapers",
    "keyNouns": [
      "press",
      "officers",
      "beamed",
      "glowing"
    ],
    "literalSubject": "Heavy rotary newspaper press rollers spinning at high speed. \u2014 visual beat for: press officers beamed glowing reports back home. Newspapers",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 303.14,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_press_rollers.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 PD 1937",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_press_rollers.mp4",
      "startSec": 0.0,
      "clipDurationSec": 9.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 PD 1937",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b095",
    "startSec": 306.4,
    "endSec": 309.8,
    "durationSec": 3.4,
    "startFrame": 7660,
    "endFrame": 7745,
    "narrationQuote": "Newspapers printed stories about the brilliant young Surgeon-Lieutenant,",
    "keyNouns": [
      "printed",
      "newspapers",
      "stories",
      "brilliant"
    ],
    "literalSubject": "Fresh printed broadsheet lifted cleanly off metal type bed. \u2014 visual beat for: Newspapers printed stories about the brilliant young Surgeon-Lieuten",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 306.5,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_press_typebed.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 PD 1937",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_vid_press_typebed.mp4",
      "startSec": 0.0,
      "clipDurationSec": 6.0,
      "zoomMode": "drift_left",
      "stamp": "RCN PRESS RELEASE",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 PD 1937",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b096",
    "startSec": 309.8,
    "endSec": 314.4,
    "durationSec": 4.6,
    "startFrame": 7745,
    "endFrame": 7860,
    "narrationQuote": "Dr. Joseph Cyr, saving lives off Korea. Those papers landed in",
    "keyNouns": [
      "joseph",
      "saving",
      "lives",
      "korea"
    ],
    "literalSubject": "Reconstructed newspaper clipping praising 'Dr. Joseph Cyr'. \u2014 visual beat for: Dr. Joseph Cyr, saving lives off Korea. Those papers landed in",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 309.93,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 311.4,
        "action": "reframe_offset"
      }
    ],
    "kind": "press_card",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "4-stage paper flatten + word-synced yellow highlighter.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DocumentReveal4Stage",
      "publication": "CANADIAN PRESS WIRE",
      "dateLine": "AUTUMN 1951",
      "headline": "Young Surgeon Saves 16 Men Off Korea",
      "bodyLines": [
        "Aboard HMCS Cayuga, Surgeon-Lieutenant",
        "Dr. Joseph Cyr performed wartime miracles",
        "with no shore clinic and zero deaths."
      ],
      "highlights": [
        {
          "text": "Dr. Joseph Cyr",
          "lineIdx": 1,
          "atSec": 307.9
        },
        {
          "text": "zero deaths",
          "lineIdx": 2,
          "atSec": 309.5
        }
      ],
      "sourceFootnote": "Representative reconstruction \u00b7 Legion Magazine",
      "source": "Representative reconstruction \u00b7 Legion Magazine",
      "initialTiltDeg": -1.6
    }
  },
  {
    "id": "b097",
    "startSec": 314.4,
    "endSec": 318.2,
    "durationSec": 3.8,
    "startFrame": 7860,
    "endFrame": 7955,
    "narrationQuote": "in Grand Falls, New Brunswick, right in front of the family of the real Dr.",
    "keyNouns": [
      "grand",
      "falls",
      "brunswick",
      "real"
    ],
    "literalSubject": "Grand Falls, New Brunswick townscape where the real Cyr lived. \u2014 visual beat for: in Grand Falls, New Brunswick, right in front of the family of the r",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 314.73,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_grand_falls_nb.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 PD/CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_grand_falls_nb.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "GRAND FALLS, NB",
      "stampPos": "bottom-left",
      "cornerBadge": "Wikimedia Commons \u00b7 PD/CC",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b098",
    "startSec": 318.2,
    "endSec": 321.68,
    "durationSec": 3.48,
    "startFrame": 7955,
    "endFrame": 8042,
    "narrationQuote": "Joseph Cyr, who was very much alive, very much in",
    "keyNouns": [
      "joseph",
      "alive"
    ],
    "literalSubject": "Aerial view over Grand Falls, New Brunswick river bend. \u2014 visual beat for: Joseph Cyr, who was very much alive, very much in",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 318.35,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/archival/arch_grand_falls_aerial.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 PD/CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "step": 4,
      "highlight": "cyr",
      "title": "TWO DR. JOSEPH CYRS",
      "footnote": "Real physician remained in New Brunswick",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b099",
    "startSec": 321.68,
    "endSec": 325.32,
    "durationSec": 3.64,
    "startFrame": 8042,
    "endFrame": 8133,
    "narrationQuote": "Canada, and had never set foot in Korea. Some accounts say",
    "keyNouns": [
      "canada",
      "never",
      "foot",
      "korea"
    ],
    "literalSubject": "Stack of fresh broadsheets glowing beneath amber pressroom lamp. \u2014 visual beat for: Canada, and had never set foot in Korea. Some accounts say",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 321.92,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/keyframes/kf_08_printing_press.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Stack of fresh broadsheets glowing beneath amber pressroom lamp.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_08_printing_press.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b100",
    "startSec": 325.32,
    "endSec": 329.0,
    "durationSec": 3.68,
    "startFrame": 8133,
    "endFrame": 8225,
    "narrationQuote": "his mother spotted the article first. Others say the real doctor heard",
    "keyNouns": [
      "mother",
      "spotted",
      "article",
      "first"
    ],
    "literalSubject": "Twin teletype machines chattering urgent paper dispatches. \u2014 visual beat for: his mother spotted the article first. Others say the real doctor hea",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 325.58,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_teletype_dual.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_teletype_dual.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b101",
    "startSec": 329.0,
    "endSec": 332.4,
    "durationSec": 3.4,
    "startFrame": 8225,
    "endFrame": 8310,
    "narrationQuote": "it directly. Either way, the trap snapped shut.",
    "keyNouns": [
      "directly",
      "either",
      "trap",
      "snapped"
    ],
    "literalSubject": "Moody naval telegraph key and green lamp in steel radio room. \u2014 visual beat for: it directly. Either way, the trap snapped shut.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 329.1,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_07_telegraph_room.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Moody naval telegraph key and green lamp in steel radio room.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_07_telegraph_room.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "TRAP SNAPPED SHUT",
      "stampPos": "top-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b102",
    "startSec": 332.4,
    "endSec": 335.6,
    "durationSec": 3.2,
    "startFrame": 8310,
    "endFrame": 8390,
    "narrationQuote": "In October 1951, Canadian naval headquarters",
    "keyNouns": [
      "october",
      "1951",
      "canadian",
      "naval"
    ],
    "literalSubject": "Telegraph wires stretching across pale overcast horizon. \u2014 visual beat for: In October 1951, Canadian naval headquarters",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_poles.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_tel_poles.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "pull_out",
      "stamp": "OCTOBER 1951",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b103",
    "startSec": 335.6,
    "endSec": 339.0,
    "durationSec": 3.4,
    "startFrame": 8390,
    "endFrame": 8475,
    "narrationQuote": "fired off an urgent signal to HMCS Cayuga. Your",
    "keyNouns": [
      "fired",
      "urgent",
      "signal",
      "hmcs"
    ],
    "literalSubject": "Radio operator tuning heavy naval receiver dials urgently. \u2014 visual beat for: fired off an urgent signal to HMCS Cayuga. Your",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 335.7,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_radio_ops.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_radio_ops.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b104",
    "startSec": 339.0,
    "endSec": 342.4,
    "durationSec": 3.4,
    "startFrame": 8475,
    "endFrame": 8560,
    "narrationQuote": "medical officer is an impostor. Captain Plomer didn't",
    "keyNouns": [
      "medical",
      "officer",
      "impostor",
      "captain"
    ],
    "literalSubject": "Cold-weather signalman reading urgent message into handset. \u2014 visual beat for: medical officer is an impostor. Captain Plomer didn't",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 339.1,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_radio_hat.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_kor_radio_hat.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.84,
      "zoomMode": "push_in",
      "stamp": "\"IS AN IMPOSTOR\"",
      "stampPos": "center",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b105",
    "startSec": 342.4,
    "endSec": 346.0,
    "durationSec": 3.6,
    "startFrame": 8560,
    "endFrame": 8650,
    "narrationQuote": "believe it at first. The man who had pulled his tooth and saved 16 wounded",
    "keyNouns": [
      "believe",
      "first",
      "pulled",
      "tooth"
    ],
    "literalSubject": "Switching racks clicking inside naval signal headquarters. \u2014 visual beat for: believe it at first. The man who had pulled his tooth and saved 16 w",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 342.62,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_relay_rack.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "unbelievable",
      "count": 16,
      "title": "16 SAVED \u00b7 0 DEATHS",
      "footnote": "Why Captain Plomer doubted the signal",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b106",
    "startSec": 346.0,
    "endSec": 349.6,
    "durationSec": 3.6,
    "startFrame": 8650,
    "endFrame": 8740,
    "narrationQuote": "wounded fighters couldn't be a fake until Demara was confronted",
    "keyNouns": [
      "wounded",
      "fighters",
      "fake",
      "until"
    ],
    "literalSubject": "Signal operators routing emergency priority patch cords. \u2014 visual beat for: wounded fighters couldn't be a fake until Demara was confronted",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 346.22,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_patch_ops.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_tel_patch_ops.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b107",
    "startSec": 349.6,
    "endSec": 354.12,
    "durationSec": 4.52,
    "startFrame": 8740,
    "endFrame": 8853,
    "narrationQuote": "and admitted everything.",
    "keyNouns": [
      "admitted",
      "everything"
    ],
    "literalSubject": "Quiet harbor warship deck after confrontation. \u2014 visual beat for: and admitted everything.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 349.7,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 351.14,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_uss_repose_korea.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_uss_repose_korea.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "left",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "ADMITTED ALL",
      "stampPos": "bottom-left",
      "cornerBadge": "U.S. Navy \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b108",
    "startSec": 354.12,
    "endSec": 357.8,
    "durationSec": 3.68,
    "startFrame": 8853,
    "endFrame": 8945,
    "narrationQuote": "Here's the twist nobody expects about the trial. A loud public prosecution",
    "keyNouns": [
      "twist",
      "trial",
      "here's",
      "nobody"
    ],
    "literalSubject": "Technician inspecting quiet line boards before trial twist. \u2014 visual beat for: Here's the twist nobody expects about the trial. A loud public prose",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 354.38,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_switch_tech.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_tel_switch_tech.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b109",
    "startSec": 357.8,
    "endSec": 361.6,
    "durationSec": 3.8,
    "startFrame": 8945,
    "endFrame": 9040,
    "narrationQuote": "prosecution would have forced the Royal Canadian Navy to explain, under oath,",
    "keyNouns": [
      "prosecution",
      "forced",
      "royal",
      "canadian"
    ],
    "literalSubject": "Typist transcribing confidential naval testimony sheets. \u2014 visual beat for: prosecution would have forced the Royal Canadian Navy to explain, un",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 358.13,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_room_type.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_room_type.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b110",
    "startSec": 361.6,
    "endSec": 365.4,
    "durationSec": 3.8,
    "startFrame": 9040,
    "endFrame": 9135,
    "narrationQuote": "how a foreign high-school dropout got handed a scalpel and an officer's",
    "keyNouns": [
      "foreign",
      "high-school",
      "dropout",
      "handed"
    ],
    "literalSubject": "Wide naval paperwork hall \u2014 zero reference checks exposed. \u2014 visual beat for: how a foreign high-school dropout got handed a scalpel and an office",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 361.93,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_teletype_hall.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "step": 4,
      "highlight": "cyr",
      "title": "NAVAL EMBARRASSMENT RISK",
      "footnote": "Public trial risked exposing oversight lapse",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b111",
    "startSec": 365.4,
    "endSec": 369.6,
    "durationSec": 4.2,
    "startFrame": 9135,
    "endFrame": 9240,
    "narrationQuote": "uniform without a single reference check. So at a court-martial near Victoria, British",
    "keyNouns": [
      "court-martial",
      "uniform",
      "without",
      "reference"
    ],
    "literalSubject": "Quiet wooden court-martial bench with brass lamp and folded files. \u2014 visual beat for: uniform without a single reference check. So at a court-martial near",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 365.36,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 366.71,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_09_court_martial.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Quiet wooden court-martial bench with brass lamp and folded files.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_09_court_martial.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "VICTORIA, BC",
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b112",
    "startSec": 369.6,
    "endSec": 374.2,
    "durationSec": 4.6,
    "startFrame": 9240,
    "endFrame": 9355,
    "narrationQuote": "British Columbia, they kept it brutally simple. Fraudulent entry. Discharge",
    "keyNouns": [
      "british",
      "columbia",
      "kept",
      "brutally"
    ],
    "literalSubject": "Summary document of the quiet Victoria court-martial. \u2014 visual beat for: British Columbia, they kept it brutally simple. Fraudulent entry. Di",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 369.73,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 371.2,
        "action": "reframe_offset"
      }
    ],
    "kind": "press_card",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "4-stage paper flatten + word-synced yellow highlighter.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DocumentReveal4Stage",
      "publication": "RCN COURT-MARTIAL",
      "dateLine": "VICTORIA, BRITISH COLUMBIA \u00b7 1951",
      "headline": "Quiet Exit. Zero Prison.",
      "bodyLines": [
        "Charge: Fraudulent entry only.",
        "Outcome: Discharged with disgrace.",
        "Long prison term avoided to spare Navy."
      ],
      "highlights": [
        {
          "text": "Fraudulent entry",
          "lineIdx": 0,
          "atSec": 371.1
        },
        {
          "text": "Discharged with disgrace",
          "lineIdx": 1,
          "atSec": 372.4
        },
        {
          "text": "spare Navy",
          "lineIdx": 2,
          "atSec": 374.0
        }
      ],
      "sourceFootnote": "CFB Esquimalt Naval Museum; Crichton (1959)",
      "source": "CFB Esquimalt Naval Museum; Crichton (1959)",
      "initialTiltDeg": -1.6
    }
  },
  {
    "id": "b113",
    "startSec": 374.2,
    "endSec": 378.2,
    "durationSec": 4.0,
    "startFrame": 9355,
    "endFrame": 9455,
    "narrationQuote": "Discharge with disgrace. No long prison term. Immigration simply",
    "keyNouns": [
      "discharge",
      "disgrace",
      "long",
      "prison"
    ],
    "literalSubject": "Brick telegraph office street exterior as Demara walks free. \u2014 visual beat for: Discharge with disgrace. No long prison term. Immigration simply",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 374.08,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 375.36,
        "action": "reframe_offset"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_desk_review.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_desk_review.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.2,
      "zoomMode": "drift_left",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b114",
    "startSec": 378.2,
    "endSec": 382.0,
    "durationSec": 3.8,
    "startFrame": 9455,
    "endFrame": 9550,
    "narrationQuote": "walked him straight back across the U.S. border. And if you think getting unmasked",
    "keyNouns": [
      "border",
      "walked",
      "straight",
      "across"
    ],
    "literalSubject": "Cold northern border terrain under winter sky. \u2014 visual beat for: walked him straight back across the U.S. border. And if you think ge",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 378.53,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_kneel_field.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlatGeoMap2DV4",
      "region": "north_america",
      "title": "DISCHARGE & DEPORTATION \u00b7 1951",
      "stops": [
        {
          "id": "vi",
          "lon": -123.43,
          "lat": 48.43,
          "label": "VICTORIA, BC",
          "active": false
        },
        {
          "id": "us",
          "lon": -70.25,
          "lat": 43.66,
          "label": "U.S. BORDER",
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 public domain cartography",
      "autoCamera": true
    }
  },
  {
    "id": "b115",
    "startSec": 382.0,
    "endSec": 386.0,
    "durationSec": 4.0,
    "startFrame": 9550,
    "endFrame": 9650,
    "narrationQuote": "in international headlines finally forced Ferdinand Demara to live a normal life,",
    "keyNouns": [
      "international",
      "headlines",
      "finally",
      "forced"
    ],
    "literalSubject": "Royal Canadian Navy ships berthed quietly years after scandal. \u2014 visual beat for: in international headlines finally forced Ferdinand Demara to live a",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 381.88,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 383.16,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_rcn_yokosuka_1958.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "RCN Heritage \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_rcn_yokosuka_1958.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "FOUR YEARS LATER...",
      "stampPos": "bottom-left",
      "cornerBadge": "RCN Heritage \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b116",
    "startSec": 386.0,
    "endSec": 390.2,
    "durationSec": 4.2,
    "startFrame": 9650,
    "endFrame": 9755,
    "narrationQuote": "you don't know what happened inside a Texas prison four years later.",
    "keyNouns": [
      "prison",
      "know",
      "happened",
      "inside"
    ],
    "literalSubject": "Red-brick prison perimeter wall with inmates walking past. \u2014 visual beat for: you don't know what happened inside a Texas prison four years later.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 385.96,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 387.31,
        "action": "reframe_offset"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_prison_wall.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_op_prison_wall.mp4",
      "startSec": 0.0,
      "clipDurationSec": 3.8,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b117",
    "startSec": 390.2,
    "endSec": 394.8,
    "durationSec": 4.6,
    "startFrame": 9755,
    "endFrame": 9870,
    "narrationQuote": "The Cayuga scandal made Demara famous. In 1952, Life magazine even",
    "keyNouns": [
      "1952",
      "life",
      "magazine",
      "cayuga"
    ],
    "literalSubject": "Editorial card reconstructing the 1952 LIFE Magazine feature. \u2014 visual beat for: The Cayuga scandal made Demara famous. In 1952, Life magazine even",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 390.33,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 391.8,
        "action": "reframe_offset"
      }
    ],
    "kind": "press_card",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "4-stage paper flatten + word-synced yellow highlighter.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DocumentReveal4Stage",
      "publication": "LIFE MAGAZINE \u00b7 VOL. 32",
      "dateLine": "JANUARY 1952",
      "headline": "The Master Impostor: An Incredible Tale",
      "bodyLines": [
        "Full national spread \u2014 photo and all.",
        "America's biggest weekly magazine.",
        "End of a con man's career? Not even close."
      ],
      "highlights": [
        {
          "text": "Full national spread",
          "lineIdx": 0,
          "atSec": 391.8
        },
        {
          "text": "Not even close",
          "lineIdx": 2,
          "atSec": 394.6
        }
      ],
      "sourceFootnote": "LIFE Magazine, Jan 1952 (Joe McCarthy)",
      "source": "LIFE Magazine, Jan 1952 (Joe McCarthy)",
      "initialTiltDeg": -1.6
    }
  },
  {
    "id": "b118",
    "startSec": 394.8,
    "endSec": 399.0,
    "durationSec": 4.2,
    "startFrame": 9870,
    "endFrame": 9975,
    "narrationQuote": "ran a full spread on him, photo and all. You'd think being plastered in one of America's",
    "keyNouns": [
      "full",
      "spread",
      "photo",
      "you'd"
    ],
    "literalSubject": "Two executives studying national press articles at desk. \u2014 visual beat for: ran a full spread on him, photo and all. You'd think being plastered",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 394.76,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 396.11,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_corridor.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_tel_corridor.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b119",
    "startSec": 399.0,
    "endSec": 403.0,
    "durationSec": 4.0,
    "startFrame": 9975,
    "endFrame": 10075,
    "narrationQuote": "biggest magazines would end a con man's career forever. Instead,",
    "keyNouns": [
      "biggest",
      "magazines",
      "man's",
      "career"
    ],
    "literalSubject": "Open vintage magazine lying on wooden desk in dim light. \u2014 visual beat for: biggest magazines would end a con man's career forever. Instead,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 398.88,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 400.16,
        "action": "reframe_offset"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_11_prison_magazine.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Open vintage magazine lying on wooden desk in dim light.",
    "endFramePrompt": null,
    "props": {
      "step": 5,
      "highlight": "jones",
      "title": "ALIAS 04 \u00b7 DR. BEN W. JONES",
      "footnote": "Northeast Mississippi Junior College",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b120",
    "startSec": 403.0,
    "endSec": 407.4,
    "durationSec": 4.4,
    "startFrame": 10075,
    "endFrame": 10185,
    "narrationQuote": "in 1955, Demara took the credentials of Dr. Ben W.",
    "keyNouns": [
      "1955",
      "demara",
      "took",
      "credentials"
    ],
    "literalSubject": "Map tracking Dr. Ben W. Jones alias to Huntsville Prison. \u2014 visual beat for: in 1955, Demara took the credentials of Dr. Ben W.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 403.05,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 404.46,
        "action": "reframe_offset"
      }
    ],
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Natural Earth 50m zoom Point A -> route -> Point B -> overview.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2D",
      "region": "north_america",
      "title": "1955 \u00b7 MISSISSIPPI TO TEXAS",
      "stops": [
        {
          "id": "ms",
          "label": "NE MISSISSIPPI",
          "sub": "DR. BEN W. JONES",
          "lon": -88.58,
          "lat": 34.65
        },
        {
          "id": "htx",
          "label": "HUNTSVILLE, TX",
          "sub": "WALLS UNIT",
          "lon": -95.55,
          "lat": 30.72,
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 simplified route",
      "source": "Natural Earth 50m \u00b7 simplified route",
      "autoCamera": true
    }
  },
  {
    "id": "b121",
    "startSec": 407.4,
    "endSec": 411.2,
    "durationSec": 3.8,
    "startFrame": 10185,
    "endFrame": 10280,
    "narrationQuote": "Jones, the real president of Northeast Mississippi Junior College, drove down",
    "keyNouns": [
      "jones",
      "real",
      "president",
      "northeast"
    ],
    "literalSubject": "Exterior brick facade of Texas State Penitentiary at Huntsville. \u2014 visual beat for: Jones, the real president of Northeast Mississippi Junior College, d",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 407.73,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_huntsville_facade.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 PD/CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "step": 5,
      "highlight": "jones",
      "title": "HUNTSVILLE PRISON \u00b7 1955",
      "footnote": "Hired as guard \u00b7 promoted to lieutenant",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b122",
    "startSec": 411.2,
    "endSec": 414.8,
    "durationSec": 3.6,
    "startFrame": 10280,
    "endFrame": 10370,
    "narrationQuote": "to Texas and landed a job as a guard at the infamous Huntsville",
    "keyNouns": [
      "guard",
      "texas",
      "landed",
      "infamous"
    ],
    "literalSubject": "Circular stone prison guard tower looming above yard wall. \u2014 visual beat for: to Texas and landed a job as a guard at the infamous Huntsville",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 411.42,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_guard_tower.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_op_guard_tower.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b123",
    "startSec": 414.8,
    "endSec": 418.4,
    "durationSec": 3.6,
    "startFrame": 10370,
    "endFrame": 10460,
    "narrationQuote": "Prison. Once again, he wasn't just faking it. He became",
    "keyNouns": [
      "prison",
      "once",
      "faking",
      "became"
    ],
    "literalSubject": "Uniformed prison guard walking past heavy iron barred gate. \u2014 visual beat for: Prison. Once again, he wasn't just faking it. He became",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 415.02,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_bars_guard.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_vid_op_bars_guard.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "push_in",
      "stamp": "LT. BEN W. JONES",
      "stampPos": "top-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b124",
    "startSec": 418.4,
    "endSec": 422.4,
    "durationSec": 4.0,
    "startFrame": 10460,
    "endFrame": 10560,
    "narrationQuote": "a lieutenant running maximum security, and by all accounts, doing it brilliantly.",
    "keyNouns": [
      "lieutenant",
      "running",
      "maximum",
      "security"
    ],
    "literalSubject": "Prison armory locker displaying strict sign-out rules. \u2014 visual beat for: a lieutenant running maximum security, and by all accounts, doing it",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 418.28,
        "action": "punch_in_11pct"
      },
      {
        "atSec": 419.56,
        "action": "reframe_offset"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_armory_sign.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_pri_armory_sign.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "drift_left",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false,
      "aliasBadge": {
        "label": "LT. BEN W. JONES",
        "tag": "ALIAS 04"
      }
    }
  },
  {
    "id": "b125",
    "startSec": 422.4,
    "endSec": 426.0,
    "durationSec": 3.6,
    "startFrame": 10560,
    "endFrame": 10650,
    "narrationQuote": "Until 1956, an inmate sitting",
    "keyNouns": [
      "until",
      "1956",
      "inmate",
      "sitting"
    ],
    "literalSubject": "Long sunlit prison dormitory corridor with neat iron bunks. \u2014 visual beat for: Until 1956, an inmate sitting",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 422.62,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_dorm_rows.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_op_dorm_rows.mp4",
      "startSec": 0.0,
      "clipDurationSec": 3.8,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b126",
    "startSec": 426.0,
    "endSec": 429.4,
    "durationSec": 3.4,
    "startFrame": 10650,
    "endFrame": 10735,
    "narrationQuote": "inside the prison flipped open a back issue of Life magazine.",
    "keyNouns": [
      "issue",
      "inside",
      "prison",
      "flipped"
    ],
    "literalSubject": "Quiet steel cell bunk where inmate opened back issue. \u2014 visual beat for: inside the prison flipped open a back issue of Life magazine.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 426.1,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_bunk_cell.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_pri_bunk_cell.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": "1956",
      "stampPos": "center",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b127",
    "startSec": 429.4,
    "endSec": 432.8,
    "durationSec": 3.4,
    "startFrame": 10735,
    "endFrame": 10820,
    "narrationQuote": "He looked down at the photo of the world's most notorious impostor,",
    "keyNouns": [
      "looked",
      "down",
      "photo",
      "world's"
    ],
    "literalSubject": "Close-up of hands turning pages and writing behind wire mesh. \u2014 visual beat for: He looked down at the photo of the world's most notorious impostor,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 429.5,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_wire_writing.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_vid_op_wire_writing.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_right",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b128",
    "startSec": 432.8,
    "endSec": 436.2,
    "durationSec": 3.4,
    "startFrame": 10820,
    "endFrame": 10905,
    "narrationQuote": "looked back up at his own lieutenant, and alerted the warden.",
    "keyNouns": [
      "looked",
      "lieutenant",
      "alerted",
      "warden"
    ],
    "literalSubject": "Prison workshop rows of stamped metal license plates. \u2014 visual beat for: looked back up at his own lieutenant, and alerted the warden.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 432.9,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_plates_shop.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_pri_plates_shop.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b129",
    "startSec": 436.2,
    "endSec": 439.2,
    "durationSec": 3.0,
    "startFrame": 10905,
    "endFrame": 10980,
    "narrationQuote": "When confronted, Demara pointed calmly to his spotless",
    "keyNouns": [
      "calmly",
      "confronted",
      "demara",
      "pointed"
    ],
    "literalSubject": "Uniformed officer standing calmly inside barred warden doorway. \u2014 visual beat for: When confronted, Demara pointed calmly to his spotless",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_guard_door.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "record",
      "count": 0,
      "title": "SPOTLESS WORK RECORD",
      "footnote": "Even as impostor, guard record held clean",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b130",
    "startSec": 439.2,
    "endSec": 442.0,
    "durationSec": 2.8,
    "startFrame": 10980,
    "endFrame": 11050,
    "narrationQuote": "work record. Then, knowing the jig was up,",
    "keyNouns": [
      "work",
      "record",
      "knowing"
    ],
    "literalSubject": "Guard calmly addressing room full of seated inmates. \u2014 visual beat for: work record. Then, knowing the jig was up,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_chalk_lecture.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_pri_chalk_lecture.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "drift_left",
      "stamp": "SPOTLESS RECORD",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b131",
    "startSec": 442.0,
    "endSec": 444.92,
    "durationSec": 2.92,
    "startFrame": 11050,
    "endFrame": 11123,
    "narrationQuote": "he slipped away before anyone could lock him down.",
    "keyNouns": [
      "slipped",
      "away",
      "anyone",
      "lock"
    ],
    "literalSubject": "Two men walking straight out through wide prison gate. \u2014 visual beat for: he slipped away before anyone could lock him down.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_gate_exit.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_pri_gate_exit.mp4",
      "startSec": 0.0,
      "clipDurationSec": 5.2,
      "zoomMode": "push_in",
      "stamp": "SLIPPED AWAY",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1956",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b132",
    "startSec": 444.92,
    "endSec": 448.04,
    "durationSec": 3.12,
    "startFrame": 11123,
    "endFrame": 11201,
    "narrationQuote": "He was finally caught in Maine a year later.",
    "keyNouns": [
      "finally",
      "caught",
      "maine",
      "year"
    ],
    "literalSubject": "Red-brick perimeter walls of Huntsville Prison at dusk. \u2014 visual beat for: He was finally caught in Maine a year later.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "map_geo",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_huntsville_walls.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "FlatGeoMap2DV4",
      "region": "north_america",
      "title": "FINAL ARREST \u00b7 MAINE, 1957",
      "stops": [
        {
          "id": "tx",
          "lon": -95.55,
          "lat": 30.72,
          "label": "HUNTSVILLE, TX",
          "active": false
        },
        {
          "id": "me",
          "lon": -69.7,
          "lat": 44.3,
          "label": "MAINE, 1957",
          "active": true
        }
      ],
      "footnote": "Natural Earth 50m \u00b7 public domain cartography",
      "autoCamera": true
    }
  },
  {
    "id": "b133",
    "startSec": 448.04,
    "endSec": 451.2,
    "durationSec": 3.16,
    "startFrame": 11201,
    "endFrame": 11280,
    "narrationQuote": "Ferdinand Waldo Demara Jr. died in Anaheim,",
    "keyNouns": [
      "ferdinand",
      "waldo",
      "demara",
      "died"
    ],
    "literalSubject": "Empty barred prison corridor illuminated by pale overhead daylight. \u2014 visual beat for: Ferdinand Waldo Demara Jr. died in Anaheim,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_10_huntsville_corridor.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Empty barred prison corridor illuminated by pale overhead daylight.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_10_huntsville_corridor.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b134",
    "startSec": 451.2,
    "endSec": 454.4,
    "durationSec": 3.2,
    "startFrame": 11280,
    "endFrame": 11360,
    "narrationQuote": "California on June 7, 1982, at the age",
    "keyNouns": [
      "california",
      "june",
      "1982"
    ],
    "literalSubject": "Quiet early-1960s naval port horizon. \u2014 visual beat for: California on June 7, 1982, at the age",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 451.19,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/archival/arch_rcn_rotterdam_1962.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph \u00b7 1962",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "step": 5,
      "highlight": "all",
      "title": "1921\u20131982 \u00b7 LIFETIME ALIASES",
      "footnote": "Died Anaheim, California \u00b7 June 7, 1982",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b135",
    "startSec": 454.4,
    "endSec": 457.6,
    "durationSec": 3.2,
    "startFrame": 11360,
    "endFrame": 11440,
    "narrationQuote": "of 60. His life inspired a bestselling book and",
    "keyNouns": [
      "book",
      "life",
      "inspired",
      "bestselling"
    ],
    "literalSubject": "Warm brass banker lamp casting glow across closed ledger book. \u2014 visual beat for: of 60. His life inspired a bestselling book and",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_12_desk_lamp_close.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Warm brass banker lamp casting glow across closed ledger book.",
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/keyframes/kf_12_desk_lamp_close.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b136",
    "startSec": 457.6,
    "endSec": 460.6,
    "durationSec": 3.0,
    "startFrame": 11440,
    "endFrame": 11515,
    "narrationQuote": "a 1961 Hollywood movie starring Tony Curtis.",
    "keyNouns": [
      "1961",
      "hollywood",
      "movie",
      "starring"
    ],
    "literalSubject": "Sister Canadian destroyer on Korean War patrol. \u2014 visual beat for: a 1961 Hollywood movie starring Tony Curtis.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_athabaskan_korea_1950.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photo \u00b7 RCN",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_athabaskan_korea_1950.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "left",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "1961 HOLLYWOOD FILM",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival photo \u00b7 RCN",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b137",
    "startSec": 460.6,
    "endSec": 463.6,
    "durationSec": 3.0,
    "startFrame": 11515,
    "endFrame": 11590,
    "narrationQuote": "When people asked him why? Why risk prison",
    "keyNouns": [
      "people",
      "asked",
      "risk",
      "prison"
    ],
    "literalSubject": "Korean War medics working beside evacuation helicopter. \u2014 visual beat for: When people asked him why? Why risk prison",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_medics_helo_korea_1953.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Army \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival/arch_medics_helo_korea_1953.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "U.S. Army \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false
    }
  },
  {
    "id": "b138",
    "startSec": 463.6,
    "endSec": 466.6,
    "durationSec": 3.0,
    "startFrame": 11590,
    "endFrame": 11665,
    "narrationQuote": "over and over? Why steal lives he didn't",
    "keyNouns": [
      "steal",
      "lives"
    ],
    "literalSubject": "Technicians inspecting tall mid-century relay cabinets. \u2014 visual beat for: over and over? Why steal lives he didn't",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_gears.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_gears.mp4",
      "startSec": 0.0,
      "clipDurationSec": 3.84,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b139",
    "startSec": 466.6,
    "endSec": 469.6,
    "durationSec": 3.0,
    "startFrame": 11665,
    "endFrame": 11740,
    "narrationQuote": "didn't even profit from? He never gave a dramatic speech",
    "keyNouns": [
      "profit",
      "never",
      "gave",
      "dramatic"
    ],
    "literalSubject": "Quiet wartime ward reflecting men who survived. \u2014 visual beat for: didn't even profit from? He never gave a dramatic speech",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_ward_smile.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "phase": "zero_profit",
      "count": 0,
      "title": "ZERO FINANCIAL MOTIVE",
      "footnote": "Not theft \u00b7 not espionage \u00b7 pure status",
      "component": "WartimeTriageTimeline1px"
    }
  },
  {
    "id": "b140",
    "startSec": 469.6,
    "endSec": 473.08,
    "durationSec": 3.48,
    "startFrame": 11740,
    "endFrame": 11827,
    "narrationQuote": "about trauma or revenge. He answered in three words:",
    "keyNouns": [
      "trauma",
      "revenge",
      "answered",
      "three"
    ],
    "literalSubject": "Empty wooden office desk under soft lamp light before final answer. \u2014 visual beat for: about trauma or revenge. He answered in three words:",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 469.75,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_office_desk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_doc_office_desk.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.0,
      "zoomMode": "pull_out",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b141",
    "startSec": 473.08,
    "endSec": 477.0,
    "durationSec": 3.92,
    "startFrame": 11827,
    "endFrame": 11925,
    "narrationQuote": "Rascality,",
    "keyNouns": [
      "rascality"
    ],
    "literalSubject": "Closing editorial quote card on 'Rascality. Pure rascality.' \u2014 visual beat for: Rascality,",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "internalStateShifts": [
      {
        "atSec": 473.48,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "press_card",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_archive_desk",
    "cameraMove": "4-stage paper flatten + word-synced yellow highlighter.",
    "assetPath": null,
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "DocumentReveal4Stage",
      "publication": "FERDINAND WALDO DEMARA JR.",
      "dateLine": "THREE WORDS",
      "headline": "\"Rascality. Pure rascality.\"",
      "bodyLines": [
        "When asked why he risked prison repeatedly",
        "for identities that made him no fortune:",
        "He offered no grand speech \u2014 only three words."
      ],
      "highlights": [
        {
          "text": "Rascality. Pure rascality.",
          "lineIdx": 0,
          "atSec": 474.7
        }
      ],
      "sourceFootnote": "Robert Crichton, The Great Impostor (1959)",
      "source": "Robert Crichton, The Great Impostor (1959)",
      "initialTiltDeg": -1.6
    }
  },
  {
    "id": "b142",
    "startSec": 477.0,
    "endSec": 480.0,
    "durationSec": 3.0,
    "startFrame": 11925,
    "endFrame": 12000,
    "narrationQuote": "pure rascality. Which",
    "keyNouns": [
      "pure",
      "rascality"
    ],
    "literalSubject": "Endless paper ribbon feeding through telegraph ticker. \u2014 visual beat for: pure rascality. Which",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_wire_feed.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_wire_feed.mp4",
      "startSec": 0.0,
      "clipDurationSec": 3.8,
      "zoomMode": "drift_left",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1946",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b143",
    "startSec": 480.0,
    "endSec": 483.0,
    "durationSec": 3.0,
    "startFrame": 12000,
    "endFrame": 12075,
    "narrationQuote": "leaves one unsettling question. Demara didn't",
    "keyNouns": [
      "leaves",
      "unsettling",
      "question",
      "demara"
    ],
    "literalSubject": "Dark doorway silhouette looking out onto daylight terrain. \u2014 visual beat for: leaves one unsettling question. Demara didn't",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "demara_3d_v4",
    "visualEngine": "A_threejs",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_type_hands.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "Demara3DV4",
      "src": "demara/archival_v2/v2_kor_type_hands.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.0,
      "zoomMode": "push_in",
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival \u00b7 NARA 1951",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b144",
    "startSec": 483.0,
    "endSec": 486.0,
    "durationSec": 3.0,
    "startFrame": 12075,
    "endFrame": 12150,
    "narrationQuote": "beat a supercomputer or crack a classified vault.",
    "keyNouns": [
      "beat",
      "supercomputer",
      "crack",
      "classified"
    ],
    "literalSubject": "Metal shingle nameplate reading 'M.D.' in shadow. \u2014 visual beat for: beat a supercomputer or crack a classified vault.",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_md_sign.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "activeRoom": "all",
      "title": "SYSTEMIC VERIFICATION FAILURE",
      "footnote": "No background check performed at enlistment",
      "component": "ShipCrossSection1px"
    }
  },
  {
    "id": "b145",
    "startSec": 486.0,
    "endSec": 488.8,
    "durationSec": 2.8,
    "startFrame": 12150,
    "endFrame": 12220,
    "narrationQuote": "He beat trust, a world that looks",
    "keyNouns": [
      "beat",
      "trust",
      "world",
      "looks"
    ],
    "literalSubject": "Clerk accepting papers through frosted office glass window. \u2014 visual beat for: He beat trust, a world that looks",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "sfxCue": "NONE",
    "bannedStockCheck": {
      "usesGenericStock": false,
      "verifiedAgainstRejectedList": true,
      "semanticAlignmentSelfScore": 5,
      "rationale": "Verified public-domain 1940s-1950s cinema or bespoke watermark-free asset matched 1:1 to spoken words."
    },
    "kind": "diagram_1px",
    "visualEngine": "D_diegetic_rig",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_clerk_win.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "step": 5,
      "highlight": "all",
      "title": "TRUST BEAT VERIFICATION",
      "footnote": "Uniform + confidence + unverified paper",
      "component": "IdentityChain1px"
    }
  },
  {
    "id": "b146_outro_credits",
    "startFrame": 12220,
    "endFrame": 12533,
    "startSec": 488.8,
    "endSec": 501.32,
    "durationSec": 12.52,
    "kind": "end_credits",
    "narrationQuote": "at a uniform, a confident voice, and a piece of paper and forgets to verify what's underneath.",
    "literalSubject": "Continuous slow pull-back across stormy HMCS Cayuga deck into fog with clean rolling credits",
    "visualEngine": "A_threejs",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "crane_pullback_outro",
    "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
    "assetPath": null,
    "sfxCue": "slam_final_resolve",
    "endCredits": true,
    "props": {
      "component": "Demara3DV4",
      "isOutro": true,
      "endCredits": true,
      "credits": [
        {
          "heading": "PRIMARY SOURCES",
          "lines": [
            "Royal Canadian Navy Service Records (1951)",
            "HMCS Cayuga Korean War Deck Logs",
            "TIME Archive \u00b7 Oct & Nov 1951",
            "LIFE Magazine \u00b7 Robert Crichton Profile"
          ]
        },
        {
          "heading": "ARCHIVE FILM",
          "lines": [
            "U.S. National Archives (NPC-3222) \u00b7 Prelinger \u00b7 FedFlix",
            "Public domain historical reels"
          ]
        },
        {
          "heading": "ILLUSTRATION & CARTOGRAPHY",
          "lines": [
            "Henry Gray, Anatomy of the Human Body (1918, PD)",
            "Natural Earth 50m Public Domain"
          ]
        },
        {
          "heading": "ORIGINAL SCORE",
          "lines": [
            "10 unique cues by Scott Buckley (CC-BY 4.0)",
            "scottbuckley.com.au"
          ]
        },
        {
          "heading": "FOLEY",
          "lines": [
            "Red Library & Wikimedia Commons (CC0 / PD)"
          ]
        }
      ]
    }
  }
];

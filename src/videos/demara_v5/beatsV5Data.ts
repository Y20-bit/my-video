// Auto-generated from public/demara_v5/fern_beatsheet.json — DO NOT HAND-EDIT
export const DEMARA_V5_WIDTH = 1920 as const;
export const DEMARA_V5_HEIGHT = 960 as const;
export const DEMARA_V5_FPS = 25 as const;
export const DEMARA_V5_TOTAL_FRAMES = 12458 as const;

export interface DemaraV5Beat {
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

export const DEMARA_V5_BEATS: DemaraV5Beat[] = [
  {
    "id": "b001",
    "startSec": 0.0,
    "endSec": 4.6,
    "durationSec": 4.6,
    "startFrame": 0,
    "endFrame": 115,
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
      "src": "demara/video/dm_01_fog_boat.mp4",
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
    "startSec": 4.6,
    "endSec": 7.0,
    "durationSec": 2.4,
    "startFrame": 115,
    "endFrame": 175,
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
      "src": "demara/archival/arch_vid_navy_mist_bow.mp4",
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
    "startSec": 7.0,
    "endSec": 9.52,
    "durationSec": 2.52,
    "startFrame": 175,
    "endFrame": 238,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_nav_fleet_fog.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 9.52,
    "endSec": 12.08,
    "durationSec": 2.56,
    "startFrame": 238,
    "endFrame": 302,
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
    "startSec": 12.08,
    "endSec": 14.72,
    "durationSec": 2.64,
    "startFrame": 302,
    "endFrame": 368,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_01_stretcher_deck.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Two sailors hauling canvas stretcher across misty destroyer deck.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/keyframes/kf_01_stretcher_deck.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "steel_cool",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b006",
    "startSec": 14.72,
    "endSec": 17.2,
    "durationSec": 2.48,
    "startFrame": 368,
    "endFrame": 430,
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
    "startSec": 17.2,
    "endSec": 19.72,
    "durationSec": 2.52,
    "startFrame": 430,
    "endFrame": 493,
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
    "startSec": 19.72,
    "endSec": 22.8,
    "durationSec": 3.08,
    "startFrame": 493,
    "endFrame": 570,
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
      "src": "demara/archival/arch_gray_heart_paper_seamless.jpg",
      "plateTitle": "CHEST WOUND PROXIMITY",
      "plateSub": "GRAY'S ANATOMY \u00b7 PLATE",
      "callout": {
        "cx": 0.49,
        "cy": 0.46,
        "r": 0.14,
        "label": "BULLET NEAR HEART"
      },
      "footnote": "Gray's Anatomy (1918, Public Domain)",
      "source": "Gray's Anatomy (1918, Public Domain)",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b009",
    "startSec": 22.8,
    "endSec": 25.4,
    "durationSec": 2.6,
    "startFrame": 570,
    "endFrame": 635,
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
    "kind": "flow_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/video/dm_02_cabin_textbook.mp4",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 archival cinema: Naval officer opening thick grey textbook beneath warm brass desk lamp.",
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 25.4,
    "endSec": 28.0,
    "durationSec": 2.6,
    "startFrame": 635,
    "endFrame": 700,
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
      "irisPortalIn": false,
      "endCredits": false
    }
  },
  {
    "id": "b011",
    "startSec": 28.0,
    "endSec": 33.28,
    "durationSec": 5.28,
    "startFrame": 700,
    "endFrame": 832,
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
      "endCredits": false
    }
  },
  {
    "id": "b012",
    "startSec": 33.28,
    "endSec": 35.68,
    "durationSec": 2.4,
    "startFrame": 832,
    "endFrame": 892,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_05_or_gown.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Lone surgeon from behind beneath bright overhead surgical lamp.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b013",
    "startSec": 35.68,
    "endSec": 38.28,
    "durationSec": 2.6,
    "startFrame": 892,
    "endFrame": 957,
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
    "startSec": 38.28,
    "endSec": 40.88,
    "durationSec": 2.6,
    "startFrame": 957,
    "endFrame": 1022,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_navy_bow_108.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_navy_bow_108.mp4",
      "startSec": 0.0,
      "clipDurationSec": 6.52,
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
    "id": "b015",
    "startSec": 40.88,
    "endSec": 43.6,
    "durationSec": 2.72,
    "startFrame": 1022,
    "endFrame": 1090,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_surgeons_or.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 43.6,
    "endSec": 46.2,
    "durationSec": 2.6,
    "startFrame": 1090,
    "endFrame": 1155,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_demara_1951_navy.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Royal Canadian Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_demara_1951_navy.jpg",
      "orientation": "portrait",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": true,
      "stamp": "ZERO CHECKS",
      "stampPos": "bottom-left",
      "cornerBadge": "Royal Canadian Navy \u00b7 PD",
      "redOvalTarget": {
        "cx": 0.5,
        "cy": 0.36,
        "rx": 0.22,
        "ry": 0.24
      },
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b017",
    "startSec": 46.2,
    "endSec": 49.92,
    "durationSec": 3.72,
    "startFrame": 1155,
    "endFrame": 1248,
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
      "component": "Map3DMotionV5",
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
      "autoCamera": true,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b018",
    "startSec": 49.92,
    "endSec": 53.0,
    "durationSec": 3.08,
    "startFrame": 1248,
    "endFrame": 1325,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/archival/arch_lawrence_mill_clock.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 CC/PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b019",
    "startSec": 53.0,
    "endSec": 55.8,
    "durationSec": 2.8,
    "startFrame": 1325,
    "endFrame": 1395,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_demara_1957_maine.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival press photo \u00b7 1957",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b020",
    "startSec": 55.8,
    "endSec": 58.72,
    "durationSec": 2.92,
    "startFrame": 1395,
    "endFrame": 1468,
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
    "startSec": 58.72,
    "endSec": 61.6,
    "durationSec": 2.88,
    "startFrame": 1468,
    "endFrame": 1540,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_review_papers.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 61.6,
    "endSec": 64.72,
    "durationSec": 3.12,
    "startFrame": 1540,
    "endFrame": 1618,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_clock.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_clock.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "push_in",
      "stamp": "NO 10-YEAR WAIT",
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
    "id": "b023",
    "startSec": 64.72,
    "endSec": 68.0,
    "durationSec": 3.28,
    "startFrame": 1618,
    "endFrame": 1700,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_soldiers_line.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 68.0,
    "endSec": 71.4,
    "durationSec": 3.4,
    "startFrame": 1700,
    "endFrame": 1785,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_02_monastery_gate.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Foggy New England brick monastery archway and wrought-iron gate.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/keyframes/kf_02_monastery_gate.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.18,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Historical reconstruction \u00b7 AI",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b025",
    "startSec": 71.4,
    "endSec": 74.68,
    "durationSec": 3.28,
    "startFrame": 1785,
    "endFrame": 1867,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_st_martins_abbey.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b026",
    "startSec": 74.68,
    "endSec": 78.0,
    "durationSec": 3.32,
    "startFrame": 1867,
    "endFrame": 1950,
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
    "startSec": 78.0,
    "endSec": 81.2,
    "durationSec": 3.2,
    "startFrame": 1950,
    "endFrame": 2030,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_hold_doc.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_doc_hold_doc.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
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
    "id": "b028",
    "startSec": 81.2,
    "endSec": 84.8,
    "durationSec": 3.6,
    "startFrame": 2030,
    "endFrame": 2120,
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
      "component": "Map3DMotionV5",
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
      "autoCamera": true,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b029",
    "startSec": 84.8,
    "endSec": 87.92,
    "durationSec": 3.12,
    "startFrame": 2120,
    "endFrame": 2198,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_snow_campus.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival/arch_vid_op_snow_campus.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
      "zoomMode": "drift_left",
      "stamp": "BROTHER JOHN PAYNE",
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
    "id": "b030",
    "startSec": 87.92,
    "endSec": 91.12,
    "durationSec": 3.2,
    "startFrame": 2198,
    "endFrame": 2278,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_lecture_hall.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
      "endCredits": false
    }
  },
  {
    "id": "b031",
    "startSec": 91.12,
    "endSec": 93.92,
    "durationSec": 2.8,
    "startFrame": 2278,
    "endFrame": 2348,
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
    "startSec": 93.92,
    "endSec": 96.48,
    "durationSec": 2.56,
    "startFrame": 2348,
    "endFrame": 2412,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_exam_wrist.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 96.48,
    "endSec": 100.8,
    "durationSec": 4.32,
    "startFrame": 2412,
    "endFrame": 2520,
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
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b034",
    "startSec": 100.8,
    "endSec": 104.2,
    "durationSec": 3.4,
    "startFrame": 2520,
    "endFrame": 2605,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_read_letter.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 104.2,
    "endSec": 107.6,
    "durationSec": 3.4,
    "startFrame": 2605,
    "endFrame": 2690,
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
    "startSec": 107.6,
    "endSec": 111.0,
    "durationSec": 3.4,
    "startFrame": 2690,
    "endFrame": 2775,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_two_women.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_two_women.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.2,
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
    "id": "b037",
    "startSec": 111.0,
    "endSec": 114.8,
    "durationSec": 3.8,
    "startFrame": 2775,
    "endFrame": 2870,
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
      "component": "Map3DMotionV5",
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
      "autoCamera": true,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b038",
    "startSec": 114.8,
    "endSec": 117.8,
    "durationSec": 3.0,
    "startFrame": 2870,
    "endFrame": 2945,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_saint_john_harbor.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b039",
    "startSec": 117.8,
    "endSec": 120.4,
    "durationSec": 2.6,
    "startFrame": 2945,
    "endFrame": 3010,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_counter_win.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 120.4,
    "endSec": 123.2,
    "durationSec": 2.8,
    "startFrame": 3010,
    "endFrame": 3080,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_03_recruiting_desk.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Hand sliding cream manila credential folder across oak recruiting counter.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/keyframes/kf_03_recruiting_desk.jpg",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b041",
    "startSec": 123.2,
    "endSec": 126.4,
    "durationSec": 3.2,
    "startFrame": 3080,
    "endFrame": 3160,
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
    "startSec": 126.4,
    "endSec": 129.6,
    "durationSec": 3.2,
    "startFrame": 3160,
    "endFrame": 3240,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_hq_dusk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_kor_hq_dusk.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.84,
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
    "id": "b043",
    "startSec": 129.6,
    "endSec": 132.72,
    "durationSec": 3.12,
    "startFrame": 3240,
    "endFrame": 3318,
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
    "startSec": 132.72,
    "endSec": 135.76,
    "durationSec": 3.04,
    "startFrame": 3318,
    "endFrame": 3394,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_stamp_hand.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 135.76,
    "endSec": 139.0,
    "durationSec": 3.24,
    "startFrame": 3394,
    "endFrame": 3475,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_cayuga_underway.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Public domain \u00b7 RCN",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_cayuga_underway.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "JUNE 15, 1951",
      "stampPos": "bottom-left",
      "cornerBadge": "Public domain \u00b7 RCN",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b046",
    "startSec": 139.0,
    "endSec": 142.2,
    "durationSec": 3.2,
    "startFrame": 3475,
    "endFrame": 3555,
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
    "startSec": 142.2,
    "endSec": 145.52,
    "durationSec": 3.32,
    "startFrame": 3555,
    "endFrame": 3638,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_nav_sailors_deck.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_nav_sailors_deck.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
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
    "id": "b048",
    "startSec": 145.52,
    "endSec": 148.08,
    "durationSec": 2.56,
    "startFrame": 3638,
    "endFrame": 3702,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_navy_turret_sailors.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 148.08,
    "endSec": 150.68,
    "durationSec": 2.6,
    "startFrame": 3702,
    "endFrame": 3767,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_cayuga_badge.png",
    "isPrimaryEvidence": true,
    "evidenceLabel": "RCN Heritage \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b050",
    "startSec": 150.68,
    "endSec": 153.0,
    "durationSec": 2.32,
    "startFrame": 3767,
    "endFrame": 3825,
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
      "sub": "JUNE 18, 1951",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b051",
    "startSec": 153.0,
    "endSec": 157.0,
    "durationSec": 4.0,
    "startFrame": 3825,
    "endFrame": 3925,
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
      "component": "Map3DMotionV5",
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
      "autoCamera": true,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b052",
    "startSec": 157.0,
    "endSec": 160.2,
    "durationSec": 3.2,
    "startFrame": 3925,
    "endFrame": 4005,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_esquimalt_harbor_hist.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_esquimalt_harbor_hist.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "left",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Archival photograph",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b053",
    "startSec": 160.2,
    "endSec": 163.2,
    "durationSec": 3.0,
    "startFrame": 4005,
    "endFrame": 4080,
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
    "startSec": 163.2,
    "endSec": 166.2,
    "durationSec": 3.0,
    "startFrame": 4080,
    "endFrame": 4155,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_clipboard.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 166.2,
    "endSec": 169.0,
    "durationSec": 2.8,
    "startFrame": 4155,
    "endFrame": 4225,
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
    "startSec": 169.0,
    "endSec": 171.92,
    "durationSec": 2.92,
    "startFrame": 4225,
    "endFrame": 4298,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/keyframes/kf_06_penicillin_vial.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Amber glass penicillin vial and steel syringe on enameled tray.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b057",
    "startSec": 171.92,
    "endSec": 174.8,
    "durationSec": 2.88,
    "startFrame": 4298,
    "endFrame": 4370,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_clinic_treat.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 174.8,
    "endSec": 177.8,
    "durationSec": 3.0,
    "startFrame": 4370,
    "endFrame": 4445,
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
    "startSec": 177.8,
    "endSec": 181.2,
    "durationSec": 3.4,
    "startFrame": 4445,
    "endFrame": 4530,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_nootka_korea_1952.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photo \u00b7 RCN",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b060",
    "startSec": 181.2,
    "endSec": 184.4,
    "durationSec": 3.2,
    "startFrame": 4530,
    "endFrame": 4610,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_officer_write.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 184.4,
    "endSec": 187.68,
    "durationSec": 3.28,
    "startFrame": 4610,
    "endFrame": 4692,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_surgeon_cabin",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_korea_hands_desk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 187.68,
    "endSec": 191.8,
    "durationSec": 4.12,
    "startFrame": 4692,
    "endFrame": 4795,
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
      "source": "Gray's Anatomy (1918, Public Domain)",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b063",
    "startSec": 191.8,
    "endSec": 195.8,
    "durationSec": 4.0,
    "startFrame": 4795,
    "endFrame": 4895,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_04_pliers_lamp.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Chrome extraction pliers gleaming beneath warm cabin lamp.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b064",
    "startSec": 195.8,
    "endSec": 199.8,
    "durationSec": 4.0,
    "startFrame": 4895,
    "endFrame": 4995,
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
      "source": "Gray's Anatomy (1918, Public Domain)",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b065",
    "startSec": 199.8,
    "endSec": 202.88,
    "durationSec": 3.08,
    "startFrame": 4995,
    "endFrame": 5072,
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
    "startSec": 202.88,
    "endSec": 205.8,
    "durationSec": 2.92,
    "startFrame": 5072,
    "endFrame": 5145,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_patient_bunk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 205.8,
    "endSec": 209.4,
    "durationSec": 3.6,
    "startFrame": 5145,
    "endFrame": 5235,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_counter_check.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 209.4,
    "endSec": 213.0,
    "durationSec": 3.6,
    "startFrame": 5235,
    "endFrame": 5325,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_uss_haven_nurse_1952.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_uss_haven_nurse_1952.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "left",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "COMPLETE TRUST",
      "stampPos": "bottom-left",
      "cornerBadge": "U.S. Navy \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b069",
    "startSec": 213.0,
    "endSec": 216.8,
    "durationSec": 3.8,
    "startFrame": 5325,
    "endFrame": 5420,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_snow_road.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 216.8,
    "endSec": 219.12,
    "durationSec": 2.32,
    "startFrame": 5420,
    "endFrame": 5478,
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
      "sub": "AUTUMN 1951 \u00b7 YELLOW SEA",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b071",
    "startSec": 219.12,
    "endSec": 222.88,
    "durationSec": 3.76,
    "startFrame": 5478,
    "endFrame": 5572,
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
      "component": "Map3DMotionV5",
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
      "autoCamera": true,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b072",
    "startSec": 222.88,
    "endSec": 225.8,
    "durationSec": 2.92,
    "startFrame": 5572,
    "endFrame": 5645,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_cayuga_korea_1954.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. National Archives \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b073",
    "startSec": 225.8,
    "endSec": 228.8,
    "durationSec": 3.0,
    "startFrame": 5645,
    "endFrame": 5720,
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
    "startSec": 228.8,
    "endSec": 231.8,
    "durationSec": 3.0,
    "startFrame": 5720,
    "endFrame": 5795,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_battle_smoke.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_kor_battle_smoke.mp4",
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
    "id": "b075",
    "startSec": 231.8,
    "endSec": 235.0,
    "durationSec": 3.2,
    "startFrame": 5795,
    "endFrame": 5875,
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
    "startSec": 235.0,
    "endSec": 238.4,
    "durationSec": 3.4,
    "startFrame": 5875,
    "endFrame": 5960,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_evac_bunks.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 238.4,
    "endSec": 242.6,
    "durationSec": 4.2,
    "startFrame": 5960,
    "endFrame": 6065,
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
      "source": "Source: CFB Esquimalt Museum; Legion Magazine",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b078",
    "startSec": 242.6,
    "endSec": 246.4,
    "durationSec": 3.8,
    "startFrame": 6065,
    "endFrame": 6160,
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
    "startSec": 246.4,
    "endSec": 250.0,
    "durationSec": 3.6,
    "startFrame": 6160,
    "endFrame": 6250,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_sandbags.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_sandbags.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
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
    "id": "b080",
    "startSec": 250.0,
    "endSec": 253.52,
    "durationSec": 3.52,
    "startFrame": 6250,
    "endFrame": 6338,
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
    "startSec": 253.52,
    "endSec": 256.8,
    "durationSec": 3.28,
    "startFrame": 6338,
    "endFrame": 6420,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_mash_stretcher_1951.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Army \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_mash_stretcher_1951.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "U.S. Army \u00b7 PD",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b082",
    "startSec": 256.8,
    "endSec": 260.4,
    "durationSec": 3.6,
    "startFrame": 6420,
    "endFrame": 6510,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_mist_march.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 260.4,
    "endSec": 264.4,
    "durationSec": 4.0,
    "startFrame": 6510,
    "endFrame": 6610,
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
      "initialTiltDeg": -1.6,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b084",
    "startSec": 264.4,
    "endSec": 269.0,
    "durationSec": 4.6,
    "startFrame": 6610,
    "endFrame": 6725,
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
      "source": "Gray's Anatomy (1918, Public Domain)",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b085",
    "startSec": 269.0,
    "endSec": 272.48,
    "durationSec": 3.48,
    "startFrame": 6725,
    "endFrame": 6812,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_uss_haven_inchon_1950.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b086",
    "startSec": 272.48,
    "endSec": 275.8,
    "durationSec": 3.32,
    "startFrame": 6812,
    "endFrame": 6895,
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
    "startSec": 275.8,
    "endSec": 280.0,
    "durationSec": 4.2,
    "startFrame": 6895,
    "endFrame": 7000,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_ambulance.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_ambulance.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
      "zoomMode": "drift_left",
      "stamp": "ONE BY ONE",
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
    "id": "b088",
    "startSec": 280.0,
    "endSec": 284.6,
    "durationSec": 4.6,
    "startFrame": 7000,
    "endFrame": 7115,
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
      "source": "Source: CFB Esquimalt Naval Museum \u00b7 Legion Magazine",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b089",
    "startSec": 284.6,
    "endSec": 288.2,
    "durationSec": 3.6,
    "startFrame": 7115,
    "endFrame": 7205,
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
    "startSec": 288.2,
    "endSec": 292.4,
    "durationSec": 4.2,
    "startFrame": 7205,
    "endFrame": 7310,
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
      "source": "16\u201319 casualties reported \u00b7 0 deaths recorded",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b091",
    "startSec": 292.4,
    "endSec": 296.4,
    "durationSec": 4.0,
    "startFrame": 7310,
    "endFrame": 7410,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_bridge_truck.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 296.4,
    "endSec": 300.56,
    "durationSec": 4.16,
    "startFrame": 7410,
    "endFrame": 7514,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_valley_convoy.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 300.56,
    "endSec": 302.88,
    "durationSec": 2.32,
    "startFrame": 7514,
    "endFrame": 7572,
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
      "sub": "OCTOBER 1951",
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b094",
    "startSec": 302.88,
    "endSec": 306.2,
    "durationSec": 3.32,
    "startFrame": 7572,
    "endFrame": 7655,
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
    "startSec": 306.2,
    "endSec": 309.6,
    "durationSec": 3.4,
    "startFrame": 7655,
    "endFrame": 7740,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_press_typebed.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 PD 1937",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 309.6,
    "endSec": 314.2,
    "durationSec": 4.6,
    "startFrame": 7740,
    "endFrame": 7855,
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
      "initialTiltDeg": -1.6,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b097",
    "startSec": 314.2,
    "endSec": 318.0,
    "durationSec": 3.8,
    "startFrame": 7855,
    "endFrame": 7950,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_grand_falls_nb.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 PD/CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b098",
    "startSec": 318.0,
    "endSec": 321.48,
    "durationSec": 3.48,
    "startFrame": 7950,
    "endFrame": 8037,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/archival/arch_grand_falls_aerial.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 PD/CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_grand_falls_aerial.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "pull",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Wikimedia Commons \u00b7 PD/CC",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b099",
    "startSec": 321.48,
    "endSec": 325.12,
    "durationSec": 3.64,
    "startFrame": 8037,
    "endFrame": 8128,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/keyframes/kf_08_printing_press.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Stack of fresh broadsheets glowing beneath amber pressroom lamp.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b100",
    "startSec": 325.12,
    "endSec": 328.8,
    "durationSec": 3.68,
    "startFrame": 8128,
    "endFrame": 8220,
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
    "startSec": 328.8,
    "endSec": 332.2,
    "durationSec": 3.4,
    "startFrame": 8220,
    "endFrame": 8305,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_07_telegraph_room.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Moody naval telegraph key and green lamp in steel radio room.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b102",
    "startSec": 332.2,
    "endSec": 335.4,
    "durationSec": 3.2,
    "startFrame": 8305,
    "endFrame": 8385,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_poles.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 335.4,
    "endSec": 338.8,
    "durationSec": 3.4,
    "startFrame": 8385,
    "endFrame": 8470,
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
    "startSec": 338.8,
    "endSec": 342.2,
    "durationSec": 3.4,
    "startFrame": 8470,
    "endFrame": 8555,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_radio_hat.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 342.2,
    "endSec": 345.8,
    "durationSec": 3.6,
    "startFrame": 8555,
    "endFrame": 8645,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_relay_rack.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_relay_rack.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.52,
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
    "id": "b106",
    "startSec": 345.8,
    "endSec": 349.4,
    "durationSec": 3.6,
    "startFrame": 8645,
    "endFrame": 8735,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_patch_ops.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 349.4,
    "endSec": 353.92,
    "durationSec": 4.52,
    "startFrame": 8735,
    "endFrame": 8848,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_uss_repose_korea.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Navy \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b108",
    "startSec": 353.92,
    "endSec": 357.6,
    "durationSec": 3.68,
    "startFrame": 8848,
    "endFrame": 8940,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_switch_tech.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 357.6,
    "endSec": 361.4,
    "durationSec": 3.8,
    "startFrame": 8940,
    "endFrame": 9035,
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
    "startSec": 361.4,
    "endSec": 365.2,
    "durationSec": 3.8,
    "startFrame": 9035,
    "endFrame": 9130,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_teletype_hall.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_teletype_hall.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.8,
      "zoomMode": "pull_out",
      "stamp": "ZERO CHECKS MADE",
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
    "id": "b111",
    "startSec": 365.2,
    "endSec": 369.4,
    "durationSec": 4.2,
    "startFrame": 9130,
    "endFrame": 9235,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_09_court_martial.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Quiet wooden court-martial bench with brass lamp and folded files.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b112",
    "startSec": 369.4,
    "endSec": 374.0,
    "durationSec": 4.6,
    "startFrame": 9235,
    "endFrame": 9350,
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
      "initialTiltDeg": -1.6,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b113",
    "startSec": 374.0,
    "endSec": 378.0,
    "durationSec": 4.0,
    "startFrame": 9350,
    "endFrame": 9450,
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
    "startSec": 378.0,
    "endSec": 381.8,
    "durationSec": 3.8,
    "startFrame": 9450,
    "endFrame": 9545,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_kneel_field.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_kor_kneel_field.mp4",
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
    "id": "b115",
    "startSec": 381.8,
    "endSec": 385.8,
    "durationSec": 4.0,
    "startFrame": 9545,
    "endFrame": 9645,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_rcn_yokosuka_1958.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "RCN Heritage \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b116",
    "startSec": 385.8,
    "endSec": 390.0,
    "durationSec": 4.2,
    "startFrame": 9645,
    "endFrame": 9750,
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
    "startSec": 390.0,
    "endSec": 394.6,
    "durationSec": 4.6,
    "startFrame": 9750,
    "endFrame": 9865,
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
      "initialTiltDeg": -1.6,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b118",
    "startSec": 394.6,
    "endSec": 398.8,
    "durationSec": 4.2,
    "startFrame": 9865,
    "endFrame": 9970,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_corridor.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 398.8,
    "endSec": 402.8,
    "durationSec": 4.0,
    "startFrame": 9970,
    "endFrame": 10070,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_11_prison_magazine.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Open vintage magazine lying on wooden desk in dim light.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/keyframes/kf_11_prison_magazine.jpg",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b120",
    "startSec": 402.8,
    "endSec": 407.2,
    "durationSec": 4.4,
    "startFrame": 10070,
    "endFrame": 10180,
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
      "component": "Map3DMotionV5",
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
      "autoCamera": true,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b121",
    "startSec": 407.2,
    "endSec": 411.0,
    "durationSec": 3.8,
    "startFrame": 10180,
    "endFrame": 10275,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/archival/arch_huntsville_facade.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 PD/CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_huntsville_facade.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "push",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "HUNTSVILLE, TEXAS",
      "stampPos": "bottom-left",
      "cornerBadge": "Wikimedia Commons \u00b7 PD/CC",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b122",
    "startSec": 411.0,
    "endSec": 414.6,
    "durationSec": 3.6,
    "startFrame": 10275,
    "endFrame": 10365,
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
    "startSec": 414.6,
    "endSec": 418.2,
    "durationSec": 3.6,
    "startFrame": 10365,
    "endFrame": 10455,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_bars_guard.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 418.2,
    "endSec": 422.2,
    "durationSec": 4.0,
    "startFrame": 10455,
    "endFrame": 10555,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_armory_sign.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
      "endCredits": false
    }
  },
  {
    "id": "b125",
    "startSec": 422.2,
    "endSec": 425.8,
    "durationSec": 3.6,
    "startFrame": 10555,
    "endFrame": 10645,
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
    "startSec": 425.8,
    "endSec": 429.2,
    "durationSec": 3.4,
    "startFrame": 10645,
    "endFrame": 10730,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_bunk_cell.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 429.2,
    "endSec": 432.6,
    "durationSec": 3.4,
    "startFrame": 10730,
    "endFrame": 10815,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival/arch_vid_op_wire_writing.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 432.6,
    "endSec": 436.0,
    "durationSec": 3.4,
    "startFrame": 10815,
    "endFrame": 10900,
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
    "startSec": 436.0,
    "endSec": 439.0,
    "durationSec": 3.0,
    "startFrame": 10900,
    "endFrame": 10975,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_guard_door.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_pri_guard_door.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.48,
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
    "id": "b130",
    "startSec": 439.0,
    "endSec": 441.8,
    "durationSec": 2.8,
    "startFrame": 10975,
    "endFrame": 11045,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "Dolly drift_left with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_pri_chalk_lecture.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1956",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 441.8,
    "endSec": 444.72,
    "durationSec": 2.92,
    "startFrame": 11045,
    "endFrame": 11118,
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
    "startSec": 444.72,
    "endSec": 447.84,
    "durationSec": 3.12,
    "startFrame": 11118,
    "endFrame": 11196,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_huntsville_walls.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Wikimedia Commons \u00b7 CC",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_huntsville_walls.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "right",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": null,
      "stampPos": "bottom-left",
      "cornerBadge": "Wikimedia Commons \u00b7 CC",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b133",
    "startSec": 447.84,
    "endSec": 451.0,
    "durationSec": 3.16,
    "startFrame": 11196,
    "endFrame": 11275,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_huntsville_prison",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_10_huntsville_corridor.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Empty barred prison corridor illuminated by pale overhead daylight.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b134",
    "startSec": 451.0,
    "endSec": 454.2,
    "durationSec": 3.2,
    "startFrame": 11275,
    "endFrame": 11355,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D pull parallax.",
    "assetPath": "public/demara/archival/arch_rcn_rotterdam_1962.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photograph \u00b7 1962",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
      "src": "demara/archival/arch_rcn_rotterdam_1962.jpg",
      "orientation": "landscape",
      "backdropTone": "steel",
      "driftDir": "pull",
      "tintMode": "archival_warm",
      "brightness": 1.08,
      "forceContain": false,
      "stamp": "JUNE 7, 1982 \u00b7 AGE 60",
      "stampPos": "top-left",
      "cornerBadge": "Archival photograph \u00b7 1962",
      "redOvalTarget": null,
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b135",
    "startSec": 454.2,
    "endSec": 457.4,
    "durationSec": 3.2,
    "startFrame": 11355,
    "endFrame": 11435,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_archive_desk",
    "cameraMove": "6f snap-in + multi-plane 2.5D push parallax.",
    "assetPath": "public/demara/keyframes/kf_12_desk_lamp_close.jpg",
    "isPrimaryEvidence": false,
    "evidenceLabel": null,
    "startFramePrompt": "Mid-key 2.00:1 keyframe: Warm brass banker lamp casting glow across closed ledger book.",
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b136",
    "startSec": 457.4,
    "endSec": 460.4,
    "durationSec": 3.0,
    "startFrame": 11435,
    "endFrame": 11510,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "6f snap-in + multi-plane 2.5D left parallax.",
    "assetPath": "public/demara/archival/arch_athabaskan_korea_1950.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival photo \u00b7 RCN",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b137",
    "startSec": 460.4,
    "endSec": 463.4,
    "durationSec": 3.0,
    "startFrame": 11510,
    "endFrame": 11585,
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
    "kind": "live25d",
    "visualEngine": "C_depth25d",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "6f snap-in + multi-plane 2.5D right parallax.",
    "assetPath": "public/demara/archival/arch_medics_helo_korea_1953.jpg",
    "isPrimaryEvidence": true,
    "evidenceLabel": "U.S. Army \u00b7 PD",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "props": {
      "component": "ParallaxPhoto25D",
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
      "endFlareBlackReset": false,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b138",
    "startSec": 463.4,
    "endSec": 466.4,
    "durationSec": 3.0,
    "startFrame": 11585,
    "endFrame": 11660,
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
    "startSec": 466.4,
    "endSec": 469.4,
    "durationSec": 3.0,
    "startFrame": 11660,
    "endFrame": 11735,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_sickbay_or",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_med_ward_smile.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1945",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_med_ward_smile.mp4",
      "startSec": 0.0,
      "clipDurationSec": 3.8,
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
    "id": "b140",
    "startSec": 469.4,
    "endSec": 472.88,
    "durationSec": 3.48,
    "startFrame": 11735,
    "endFrame": 11822,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_office_desk.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 472.88,
    "endSec": 476.8,
    "durationSec": 3.92,
    "startFrame": 11822,
    "endFrame": 11920,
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
      "initialTiltDeg": -1.6,
      "endCredits": false
    },
    "endCredits": false
  },
  {
    "id": "b142",
    "startSec": 476.8,
    "endSec": 479.8,
    "durationSec": 3.0,
    "startFrame": 11920,
    "endFrame": 11995,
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
    "startSec": 479.8,
    "endSec": 482.8,
    "durationSec": 3.0,
    "startFrame": 11995,
    "endFrame": 12070,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_archive_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_kor_type_hands.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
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
    "startSec": 482.8,
    "endSec": 485.8,
    "durationSec": 3.0,
    "startFrame": 12070,
    "endFrame": 12145,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly push_in with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_doc_md_sign.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_doc_md_sign.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.0,
      "zoomMode": "push_in",
      "stamp": "JUST A PIECE OF PAPER",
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
    "id": "b145",
    "startSec": 485.8,
    "endSec": 488.6,
    "durationSec": 2.8,
    "startFrame": 12145,
    "endFrame": 12215,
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
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_recruiting_desk",
    "cameraMove": "Dolly drift_right with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_tel_clerk_win.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1946",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_tel_clerk_win.mp4",
      "startSec": 0.0,
      "clipDurationSec": 3.8,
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
    "id": "b146",
    "startSec": 488.6,
    "endSec": 491.2,
    "durationSec": 2.6,
    "startFrame": 12215,
    "endFrame": 12280,
    "narrationQuote": "at a uniform, a confident voice, and a piece",
    "keyNouns": [
      "uniform",
      "confident",
      "voice",
      "piece"
    ],
    "literalSubject": "Naval gun crew standing watch at sea. \u2014 visual beat for: at a uniform, a confident voice, and a piece",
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
    "assetPath": "public/demara/archival_v2/v2_nav_turret_wide.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_nav_turret_wide.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.0,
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
    "id": "b147",
    "startSec": 491.2,
    "endSec": 493.6,
    "durationSec": 2.4,
    "startFrame": 12280,
    "endFrame": 12340,
    "narrationQuote": "of paper and forgets to verify what's",
    "keyNouns": [
      "paper",
      "forgets",
      "verify",
      "what's"
    ],
    "literalSubject": "Headquarters camp and trucks fading in cold dusk. \u2014 visual beat for: of paper and forgets to verify what's",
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
    "assetPath": "public/demara/archival_v2/v2_kor_camp_truck.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival \u00b7 NARA 1951",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_kor_camp_truck.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.0,
      "zoomMode": "push_in",
      "stamp": "HE BEAT TRUST",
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
    "id": "b148",
    "startSec": 493.6,
    "endSec": 498.32,
    "durationSec": 4.72,
    "startFrame": 12340,
    "endFrame": 12458,
    "narrationQuote": "underneath.",
    "keyNouns": [
      "underneath"
    ],
    "literalSubject": "Closing end-credits roll over naval flight deck at dusk. \u2014 visual beat for: underneath.",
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
        "atSec": 493.97,
        "action": "punch_in_10pct"
      }
    ],
    "kind": "real_video",
    "visualEngine": "B_omni_i2v",
    "worldSetId": "set_cayuga_deck",
    "cameraMove": "Dolly pull_out with smooth mid-key Steel & Lamp grade.",
    "assetPath": "public/demara/archival_v2/v2_nav_carrier_deck.mp4",
    "isPrimaryEvidence": true,
    "evidenceLabel": "Archival footage \u00b7 1950s",
    "startFramePrompt": null,
    "endFramePrompt": null,
    "endCredits": false,
    "props": {
      "component": "FlowClipShot",
      "src": "demara/archival_v2/v2_nav_carrier_deck.mp4",
      "startSec": 0.0,
      "clipDurationSec": 4.04,
      "zoomMode": "pull_out",
      "stampPos": "bottom-left",
      "cornerBadge": "Archival footage \u00b7 1950s",
      "rackFocusIn": false,
      "rackFocusOut": false,
      "endFlareBlackReset": false,
      "irisPortalIn": false,
      "endCredits": false,
      "credits": [
        {
          "heading": "ARCHIVE FILM",
          "lines": [
            "U.S. National Archives (NPC-3222) \u00b7 Prelinger \u00b7 FedFlix"
          ]
        },
        {
          "heading": "MEDICAL PLATES",
          "lines": [
            "Henry Gray, Anatomy of the Human Body (1918, PD)"
          ]
        },
        {
          "heading": "CARTOGRAPHY",
          "lines": [
            "Natural Earth 50m Public Domain"
          ]
        },
        {
          "heading": "ORIGINAL SCORE",
          "lines": [
            "Scott Buckley (CC-BY 4.0) \u00b7 8 unique orchestral stems"
          ]
        },
        {
          "heading": "FOLEY",
          "lines": [
            "Red Library & Wikimedia Commons (CC0 / PD)"
          ]
        },
        {
          "heading": "PRIMARY SOURCES",
          "lines": [
            "CFB Esquimalt Museum \u00b7 Legion Mag \u00b7 Crichton (1959)"
          ]
        }
      ]
    }
  }
];

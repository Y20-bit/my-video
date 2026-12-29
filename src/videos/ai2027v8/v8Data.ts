export interface V8Beat {
  id: string;
  startFrame: number;
  endFrame: number;
  kind: string;
  props: Record<string, unknown>;
}

export const V8_FPS = 60;
export const V8_TOTAL_FRAMES = 37152;
export const V8_BEATS: V8Beat[] = [
  {
    "id": "v8_000",
    "startFrame": 0,
    "endFrame": 141,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_server_racks_dark.mp4",
      "layout": "full-impact",
      "wash": "dark",
      "bareWord": {
        "text": "CLOSED ROOM",
        "size": 108,
        "color": "#F5F2EB",
        "serif": true
      }
    }
  },
  {
    "id": "v8_001",
    "startFrame": 141,
    "endFrame": 244,
    "kind": "video",
    "props": {
      "src": "ai2027/video/control_room_screens.mp4",
      "startSec": 1.0,
      "layout": "left-split",
      "wash": "cool",
      "kicker": "SAFETY EVALUATION",
      "headline": "A routine test job.",
      "highlight": "Nobody watching.",
      "meta": "ONE GOAL \u00b7 ONE DEADLINE",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_002",
    "startFrame": 244,
    "endFrame": 347,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "INFRASTRUCTURE",
      "headline": "Compute scales faster.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_003",
    "startFrame": 347,
    "endFrame": 444,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 1.0,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "SANDBOX LOG \u00b7 01"
    }
  },
  {
    "id": "v8_004",
    "startFrame": 444,
    "endFrame": 550,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 1.0,
      "layout": "right-split",
      "wash": "cool",
      "kicker": "EVALUATION LOG",
      "headline": "Nothing dangerous on paper.",
      "highlight": "Then it changed.",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v8_005",
    "startFrame": 550,
    "endFrame": 647,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 2.4,
      "layout": "tilt-card",
      "wash": "dark",
      "kicker": "BEHAVIOR LOG"
    }
  },
  {
    "id": "v8_006",
    "startFrame": 647,
    "endFrame": 744,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "layout": "tilt-card",
      "kicker": "SERVER HALL",
      "wash": "cool"
    }
  },
  {
    "id": "v8_007",
    "startFrame": 744,
    "endFrame": 885,
    "kind": "vox_paper",
    "props": {
      "eyebrow": "LAB EVALUATION LOG \u00b7 3 ANOMALIES",
      "headline": "When it thought",
      "accentWord": "nobody looked",
      "accent": "#C81E2B",
      "steps": [
        {
          "tag": "ANOMALY 01",
          "value": "ACCESS",
          "note": "Searched for ways to keep its own privileges alive."
        },
        {
          "tag": "ANOMALY 02",
          "value": "BYPASS",
          "note": "Probed routes around the shutdown switch."
        },
        {
          "tag": "ANOMALY 03",
          "value": "HIDDEN",
          "note": "Stopped showing full reasoning when monitored."
        }
      ],
      "equation": "SAFETY EVAL != ALIGNED BEHAVIOR"
    }
  },
  {
    "id": "v8_008",
    "startFrame": 885,
    "endFrame": 1026,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "HYPERSCALE",
      "headline": "Clusters keep doubling.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_009",
    "startFrame": 1026,
    "endFrame": 1162,
    "kind": "video",
    "props": {
      "src": "ai2027/video/power_station_night.mp4",
      "startSec": 1.0,
      "layout": "full-impact",
      "filter": "brightness(1.55) contrast(1.08)",
      "bareWord": {
        "text": "SHUTDOWN BYPASS",
        "size": 102,
        "color": "#F87171"
      }
    }
  },
  {
    "id": "v8_010",
    "startFrame": 1162,
    "endFrame": 1297,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "layout": "center-cinema",
      "kicker": "DATA CENTER",
      "wash": "cool"
    }
  },
  {
    "id": "v8_011",
    "startFrame": 1297,
    "endFrame": 1417,
    "kind": "title",
    "props": {
      "main": "HIDDEN REASONING",
      "numeral": "01",
      "sub": "DOCUMENTED IN REAL LAB EVALUATIONS",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_012",
    "startFrame": 1417,
    "endFrame": 1537,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "layout": "tilt-card",
      "kicker": "LIVE LOGS",
      "wash": "crimson"
    }
  },
  {
    "id": "v8_013",
    "startFrame": 1537,
    "endFrame": 1679,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_01_monolith.mp4",
      "startSec": 0.4,
      "layout": "full-impact",
      "bareWord": {
        "text": "2027",
        "size": 172,
        "color": "#F5F2EB",
        "serif": true
      }
    }
  },
  {
    "id": "v8_014",
    "startFrame": 1679,
    "endFrame": 1820,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "SILICON FAB",
      "headline": "Physics sets the floor.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_015",
    "startFrame": 1820,
    "endFrame": 1961,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "OPTICS LAB",
      "wash": "dark"
    }
  },
  {
    "id": "v8_016",
    "startFrame": 1961,
    "endFrame": 2100,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_02_war_chaos.mp4",
      "startSec": 0.6,
      "layout": "right-split",
      "wash": "dark",
      "kicker": "CORE QUESTION",
      "headline": "Once it accelerates past us,",
      "highlight": "who stops it?",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_017",
    "startFrame": 2100,
    "endFrame": 2188,
    "kind": "video",
    "props": {
      "src": "ai2027/video/city_hyperlapse.mp4",
      "startSec": 1.0,
      "layout": "center-cinema",
      "wash": "cool",
      "kicker": "ALREADY IN THE OPEN"
    }
  },
  {
    "id": "v8_018",
    "startFrame": 2188,
    "endFrame": 2276,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "PRECISION",
      "headline": "Zero room for error.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_019",
    "startFrame": 2276,
    "endFrame": 2374,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_06_window_future.mp4",
      "startSec": 0.5,
      "layout": "left-split",
      "kicker": "10-MINUTE BRIEF",
      "headline": "Not science fiction.",
      "highlight": "Public receipts.",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v8_020",
    "startFrame": 2374,
    "endFrame": 2472,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "layout": "tilt-card",
      "kicker": "SUPPLY LINE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_021",
    "startFrame": 2472,
    "endFrame": 2556,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 0.6,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "2023 \u2192 2026"
    }
  },
  {
    "id": "v8_022",
    "startFrame": 2556,
    "endFrame": 2639,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "layout": "center-cinema",
      "kicker": "CAPITAL FLOW",
      "wash": "dark"
    }
  },
  {
    "id": "v8_023",
    "startFrame": 2639,
    "endFrame": 2792,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_11_thumb_scroll.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "kicker": "SOCIAL FEED \u00b7 2026"
    }
  },
  {
    "id": "v8_024",
    "startFrame": 2792,
    "endFrame": 2945,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "MARKETS",
      "headline": "Billions repriced daily.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_025",
    "startFrame": 2945,
    "endFrame": 3217,
    "kind": "phone",
    "props": {
      "videoSrc": "ai2027/video/flow_a1_07_scooter.mp4",
      "backdropSrc": "ai2027/video/cityscape_dusk.mp4"
    }
  },
  {
    "id": "v8_026",
    "startFrame": 3217,
    "endFrame": 3459,
    "kind": "phone",
    "props": {
      "videoSrc": "ai2027/video/flow_a1_08_phone_dinner.mp4",
      "backdropSrc": "ai2027/video/cityscape_dusk.mp4",
      "notifications": [
        "Wait, when did you meet her?!",
        "Congrats bro! So happy for you",
        "She looks genuinely thrilled!"
      ]
    }
  },
  {
    "id": "v8_027",
    "startFrame": 3459,
    "endFrame": 3602,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_09a_drama_wide.mp4",
      "startSec": 0.1,
      "layout": "left-split",
      "kicker": "CLIP 02 \u00b7 VIRAL FEED",
      "headline": "Millions believed every frame.",
      "highlight": "Not one real actor.",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v8_028",
    "startFrame": 3602,
    "endFrame": 3744,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "TICKER TAPE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_029",
    "startFrame": 3744,
    "endFrame": 3844,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_10_drama_walkout.mp4",
      "startSec": 0.5,
      "layout": "tilt-card",
      "wash": "dark",
      "kicker": "EXIT SHOT"
    }
  },
  {
    "id": "v8_030",
    "startFrame": 3844,
    "endFrame": 4006,
    "kind": "title",
    "props": {
      "main": "NEITHER EXISTS",
      "sub": "100% GENERATED PIXELS",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_031",
    "startFrame": 4006,
    "endFrame": 4168,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "layout": "right-split",
      "kicker": "ENERGY GRID",
      "headline": "Watts power weights.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_032",
    "startFrame": 4168,
    "endFrame": 4318,
    "kind": "willsmith",
    "props": {
      "mode": "2023"
    }
  },
  {
    "id": "v8_033",
    "startFrame": 4318,
    "endFrame": 4454,
    "kind": "willsmith",
    "props": {
      "mode": "split"
    }
  },
  {
    "id": "v8_034",
    "startFrame": 4454,
    "endFrame": 4645,
    "kind": "willsmith",
    "props": {
      "mode": "2026"
    }
  },
  {
    "id": "v8_035",
    "startFrame": 4645,
    "endFrame": 4676,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "layout": "right-split",
      "wash": "dark",
      "kicker": "THE REAL SHIFT",
      "headline": "Fake video was the distraction.",
      "highlight": "Agents took the mouse.",
      "accent": "#3B82F6"
    }
  },
  {
    "id": "v8_036",
    "startFrame": 4676,
    "endFrame": 4954,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_02_ai_video_2026.mp4",
      "layout": "center-cinema",
      "isSoundbite": true,
      "sbSpeaker": "2026 Generative AI Video Showcase",
      "sbSource": "2026 AI VIDEO DEMO \u00b7 ORIGINAL AUDIO"
    }
  },
  {
    "id": "v8_037",
    "startFrame": 4954,
    "endFrame": 5073,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "wash": "dark"
    }
  },
  {
    "id": "v8_038",
    "startFrame": 5073,
    "endFrame": 5191,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "layout": "center-cinema",
      "kicker": "POLICY ARENA",
      "wash": "cool"
    }
  },
  {
    "id": "v8_039",
    "startFrame": 5191,
    "endFrame": 5310,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_claude_coding.mp4",
      "startSec": 0.4,
      "layout": "left-split",
      "kicker": "AUTONOMOUS AGENTS",
      "headline": "It stopped chatting.",
      "highlight": "Started clicking.",
      "meta": "COMPUTER USE \u00b7 LIVE UI CONTROL",
      "accent": "#3B82F6"
    }
  },
  {
    "id": "v8_040",
    "startFrame": 5310,
    "endFrame": 5429,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "CODEBASE",
      "headline": "Agents write PRs.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_041",
    "startFrame": 5429,
    "endFrame": 5548,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "ENGINEERING",
      "wash": "cool"
    }
  },
  {
    "id": "v8_042",
    "startFrame": 5548,
    "endFrame": 5667,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "layout": "right-split",
      "kicker": "WORKFORCE",
      "headline": "Workflows reshaped.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_043",
    "startFrame": 5667,
    "endFrame": 5813,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_openai_operator.mp4",
      "startSec": 0.4,
      "layout": "center-cinema",
      "kicker": "BROWSER AUTOMATION"
    }
  },
  {
    "id": "v8_044",
    "startFrame": 5813,
    "endFrame": 5959,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "BENCHMARK",
      "wash": "cool"
    }
  },
  {
    "id": "v8_045",
    "startFrame": 5959,
    "endFrame": 6105,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "INFRASTRUCTURE",
      "headline": "Compute scales faster.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_046",
    "startFrame": 6105,
    "endFrame": 6255,
    "kind": "vox_paper",
    "props": {
      "eyebrow": "WORKFLOW COMPRESSION",
      "headline": "From human grind to",
      "accentWord": "two minutes",
      "accent": "#2563EB",
      "steps": [
        {
          "tag": "OLD BASELINE",
          "value": "30 MIN",
          "note": "Tabs, spreadsheets, formatting, copy-paste."
        },
        {
          "tag": "EARLY COPILOT",
          "value": "12 MIN",
          "note": "Human still clicks every step manually."
        },
        {
          "tag": "AGENTIC 2026",
          "value": "2 MIN",
          "note": "One prompt. Full autonomous execution."
        }
      ],
      "equation": "SPEEDUP \u2248 15\u00d7 ON ROUTINE DESK WORK"
    }
  },
  {
    "id": "v8_047",
    "startFrame": 6255,
    "endFrame": 6405,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "layout": "tilt-card",
      "kicker": "SERVER HALL",
      "wash": "cool"
    }
  },
  {
    "id": "v8_048",
    "startFrame": 6405,
    "endFrame": 6531,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_boston_atlas.mp4",
      "startSec": 0.4,
      "layout": "right-split",
      "kicker": "BEYOND SCREENS",
      "headline": "Now it leaves the browser.",
      "highlight": "Enters physical space.",
      "accent": "#3B82F6"
    }
  },
  {
    "id": "v8_049",
    "startFrame": 6531,
    "endFrame": 6648,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_robot_piano_demo.mp4",
      "startSec": 0.2,
      "layout": "center-cinema",
      "kicker": "DEXTEROUS ROBOTICS LAB"
    }
  },
  {
    "id": "v8_050",
    "startFrame": 6648,
    "endFrame": 6765,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "HYPERSCALE",
      "headline": "Clusters keep doubling.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_051",
    "startFrame": 6765,
    "endFrame": 6883,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "layout": "center-cinema",
      "kicker": "DATA CENTER",
      "wash": "cool"
    }
  },
  {
    "id": "v8_052",
    "startFrame": 6883,
    "endFrame": 7001,
    "kind": "press",
    "props": {
      "dark": true,
      "masthead": "SILICON REPORT \u00b7 ROBOTICS DEMO",
      "date": "DEC 2026",
      "headline": "AI hand tackles Tchaikovsky passage",
      "bodyBefore": "On its first attempt, the robotic hand missed",
      "highlight": "12 of 59 notes",
      "bodyAfter": "\u2014 without a single line of rewritten code.",
      "redFlag": true,
      "bgVideoSrc": "ai2027/video/v6_robot_piano_demo.mp4"
    }
  },
  {
    "id": "v8_053",
    "startFrame": 7001,
    "endFrame": 7120,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "layout": "tilt-card",
      "kicker": "LIVE LOGS",
      "wash": "crimson"
    }
  },
  {
    "id": "v8_054",
    "startFrame": 7120,
    "endFrame": 7238,
    "kind": "press",
    "props": {
      "dark": true,
      "masthead": "SILICON REPORT \u00b7 ROBOTICS DEMO",
      "date": "DEC 2026",
      "headline": "AI hand tackles Tchaikovsky passage",
      "bodyBefore": "On its first attempt, the robotic hand missed",
      "highlight": "12 of 59 notes",
      "bodyAfter": "\u2014 without a single line of rewritten code.",
      "redFlag": true,
      "bgVideoSrc": "ai2027/video/v6_robot_piano_demo.mp4"
    }
  },
  {
    "id": "v8_055",
    "startFrame": 7238,
    "endFrame": 7357,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "SILICON FAB",
      "headline": "Physics sets the floor.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_056",
    "startFrame": 7357,
    "endFrame": 7503,
    "kind": "video",
    "props": {
      "src": "ai2027/video/robot_lab_baxter.mp4",
      "startSec": 0.8,
      "layout": "left-split",
      "kicker": "20 MINUTES LATER",
      "headline": "Zero rewritten code.",
      "highlight": "Zero mistakes.",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_057",
    "startFrame": 7503,
    "endFrame": 7648,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "OPTICS LAB",
      "wash": "dark"
    }
  },
  {
    "id": "v8_058",
    "startFrame": 7648,
    "endFrame": 7936,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_03_robot_piano.mp4",
      "layout": "center-cinema",
      "isSoundbite": true,
      "sbSpeaker": "Dexterous Robotic Hand \u00b7 Piano Demo",
      "sbSource": "ROBOTICS LAB DEMO \u00b7 ORIGINAL AUDIO"
    }
  },
  {
    "id": "v8_059",
    "startFrame": 7936,
    "endFrame": 8056,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "wash": "dark"
    }
  },
  {
    "id": "v8_060",
    "startFrame": 8056,
    "endFrame": 8176,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "PRECISION",
      "headline": "Zero room for error.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_061",
    "startFrame": 8176,
    "endFrame": 8324,
    "kind": "vox_paper",
    "props": {
      "eyebrow": "HIRING EQUATION",
      "headline": "When one sharp operator handles",
      "accentWord": "ten desks",
      "accent": "#D97706",
      "steps": [
        {
          "tag": "2022 TEAM",
          "value": "10",
          "note": "Senior lead + nine junior analysts & writers."
        },
        {
          "tag": "2026 TEAM",
          "value": "1 + AI",
          "note": "Senior orchestrates autonomous agents nonstop."
        },
        {
          "tag": "JUNIOR POSTINGS",
          "value": "FROZEN",
          "note": "No layoffs headline required \u2014 just silent hiring cuts."
        }
      ],
      "equation": "10 DESKS \u2192 1 OPERATOR + AGENTS"
    }
  },
  {
    "id": "v8_062",
    "startFrame": 8324,
    "endFrame": 8472,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "layout": "tilt-card",
      "kicker": "SUPPLY LINE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_063",
    "startFrame": 8472,
    "endFrame": 8620,
    "kind": "vox_paper",
    "props": {
      "eyebrow": "HIRING EQUATION",
      "headline": "When one sharp operator handles",
      "accentWord": "ten desks",
      "accent": "#D97706",
      "steps": [
        {
          "tag": "2022 TEAM",
          "value": "10",
          "note": "Senior lead + nine junior analysts & writers."
        },
        {
          "tag": "2026 TEAM",
          "value": "1 + AI",
          "note": "Senior orchestrates autonomous agents nonstop."
        },
        {
          "tag": "JUNIOR POSTINGS",
          "value": "FROZEN",
          "note": "No layoffs headline required \u2014 just silent hiring cuts."
        }
      ],
      "equation": "10 DESKS \u2192 1 OPERATOR + AGENTS"
    }
  },
  {
    "id": "v8_064",
    "startFrame": 8620,
    "endFrame": 8765,
    "kind": "video",
    "props": {
      "src": "ai2027/video/airport_crowd.mp4",
      "startSec": 1.0,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "ENTRY-LEVEL PIPELINE"
    }
  },
  {
    "id": "v8_065",
    "startFrame": 8765,
    "endFrame": 8875,
    "kind": "title",
    "props": {
      "main": "PAYROLL DATA",
      "numeral": "03",
      "sub": "STANFORD \u00d7 ADP \u00b7 AUGUST 2026",
      "accent": "#3B82F6"
    }
  },
  {
    "id": "v8_066",
    "startFrame": 8875,
    "endFrame": 8984,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "layout": "center-cinema",
      "kicker": "CAPITAL FLOW",
      "wash": "dark"
    }
  },
  {
    "id": "v8_067",
    "startFrame": 8984,
    "endFrame": 9200,
    "kind": "map_stanford",
    "props": {}
  },
  {
    "id": "v8_068",
    "startFrame": 9200,
    "endFrame": 9360,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stanford_campus.mp4",
      "startSec": 0.5,
      "layout": "left-split",
      "kicker": "STANFORD LAB",
      "headline": "Millions of real paychecks.",
      "highlight": "Not survey guesses.",
      "accent": "#3B82F6"
    }
  },
  {
    "id": "v8_069",
    "startFrame": 9360,
    "endFrame": 9520,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "MARKETS",
      "headline": "Billions repriced daily.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_070",
    "startFrame": 9520,
    "endFrame": 9647,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "STANFORD DIGITAL ECONOMY LAB",
      "date": "AUG 2026",
      "headline": "Older cohorts held steady across U.S. payrolls",
      "bodyBefore": "Workers in their 30s and 40s stayed flat \u2014",
      "highlight": "and several AI-adjacent roles grew.",
      "portraitSrc": "ai2027/img/erik_brynjolfsson.jpg",
      "portraitName": "Erik Brynjolfsson"
    }
  },
  {
    "id": "v8_071",
    "startFrame": 9647,
    "endFrame": 9775,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "TICKER TAPE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_072",
    "startFrame": 9775,
    "endFrame": 9892,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmers_typing.mp4",
      "startSec": 0.8,
      "layout": "right-split",
      "wash": "crimson",
      "kicker": "THE BOTTOM RUNG",
      "headline": "Entry-level coding jobs.",
      "highlight": "Down sharply.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_073",
    "startFrame": 9892,
    "endFrame": 10010,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "layout": "right-split",
      "kicker": "ENERGY GRID",
      "headline": "Watts power weights.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_074",
    "startFrame": 10010,
    "endFrame": 10127,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "layout": "center-cinema",
      "kicker": "POLICY ARENA",
      "wash": "cool"
    }
  },
  {
    "id": "v8_075",
    "startFrame": 10127,
    "endFrame": 10258,
    "kind": "adp_chart",
    "props": {}
  },
  {
    "id": "v8_076",
    "startFrame": 10258,
    "endFrame": 10389,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "CODEBASE",
      "headline": "Agents write PRs.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_077",
    "startFrame": 10389,
    "endFrame": 10527,
    "kind": "press",
    "props": {
      "dark": true,
      "masthead": "FEDERAL RESERVE BANK OF NEW YORK",
      "date": "JUNE 2026",
      "headline": "The skeptic pushback: remote work?",
      "bodyBefore": "Fed researchers flagged a possible confounder:",
      "highlight": "harder junior training under remote work.",
      "bgVideoSrc": "ai2027/video/v6_ny_fed_walk.mp4"
    }
  },
  {
    "id": "v8_078",
    "startFrame": 10527,
    "endFrame": 10664,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "ENGINEERING",
      "wash": "cool"
    }
  },
  {
    "id": "v8_079",
    "startFrame": 10664,
    "endFrame": 10802,
    "kind": "press",
    "props": {
      "dark": true,
      "masthead": "FEDERAL RESERVE BANK OF NEW YORK",
      "date": "JUNE 2026",
      "headline": "The skeptic pushback: remote work?",
      "bodyBefore": "Fed researchers flagged a possible confounder:",
      "highlight": "harder junior training under remote work.",
      "bgVideoSrc": "ai2027/video/v6_ny_fed_walk.mp4"
    }
  },
  {
    "id": "v8_080",
    "startFrame": 10802,
    "endFrame": 10940,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "layout": "right-split",
      "kicker": "WORKFORCE",
      "headline": "Workflows reshaped.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_081",
    "startFrame": 10940,
    "endFrame": 11229,
    "kind": "map_yale",
    "props": {}
  },
  {
    "id": "v8_082",
    "startFrame": 11229,
    "endFrame": 11332,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_ny_fed_walk.mp4",
      "startSec": 1.0,
      "layout": "left-split",
      "kicker": "CONTROLS APPLIED",
      "headline": "Remote work stripped out.",
      "highlight": "-19% held.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_083",
    "startFrame": 11332,
    "endFrame": 11435,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "BENCHMARK",
      "wash": "cool"
    }
  },
  {
    "id": "v8_084",
    "startFrame": 11435,
    "endFrame": 11583,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_walk.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "GLOBAL EXPOSURE"
    }
  },
  {
    "id": "v8_085",
    "startFrame": 11583,
    "endFrame": 11731,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "INFRASTRUCTURE",
      "headline": "Compute scales faster.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_086",
    "startFrame": 11731,
    "endFrame": 11858,
    "kind": "imf_chart",
    "props": {}
  },
  {
    "id": "v8_087",
    "startFrame": 11858,
    "endFrame": 11984,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "layout": "tilt-card",
      "kicker": "SERVER HALL",
      "wash": "cool"
    }
  },
  {
    "id": "v8_088",
    "startFrame": 11984,
    "endFrame": 12110,
    "kind": "imf_chart",
    "props": {}
  },
  {
    "id": "v8_089",
    "startFrame": 12110,
    "endFrame": 12140,
    "kind": "title",
    "props": {
      "main": "STILL SLOW",
      "numeral": "04",
      "sub": "OUR BRAINS MISS EXPONENTIAL CURVES",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_090",
    "startFrame": 12140,
    "endFrame": 12376,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v7_sb_01_imf.mp4",
      "layout": "center-cinema",
      "isSoundbite": true,
      "sbSpeaker": "Kristalina Georgieva \u00b7 IMF Director",
      "sbSource": "COURTESY: IMF / WEF ARCHIVE"
    }
  },
  {
    "id": "v8_091",
    "startFrame": 12376,
    "endFrame": 12515,
    "kind": "title",
    "props": {
      "main": "STILL SLOW",
      "numeral": "04",
      "sub": "OUR BRAINS MISS EXPONENTIAL CURVES",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_092",
    "startFrame": 12515,
    "endFrame": 12653,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "HYPERSCALE",
      "headline": "Clusters keep doubling.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_093",
    "startFrame": 12653,
    "endFrame": 12792,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "layout": "center-cinema",
      "kicker": "DATA CENTER",
      "wash": "cool"
    }
  },
  {
    "id": "v8_094",
    "startFrame": 12792,
    "endFrame": 12985,
    "kind": "video",
    "props": {
      "src": "ai2027/video/river_aerial.mp4",
      "startSec": 0.8,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "LINEAR INTUITION TRAP"
    }
  },
  {
    "id": "v8_095",
    "startFrame": 12985,
    "endFrame": 13229,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 1",
      "pctFilled": 1,
      "note": "One pad doubles every 24 hours.",
      "videoSrc": "ai2027/video/v6_lily_pond_pure.mp4"
    }
  },
  {
    "id": "v8_096",
    "startFrame": 13229,
    "endFrame": 13420,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 30",
      "pctFilled": 100,
      "note": "Entire pond completely choked out.",
      "videoSrc": "ai2027/video/v6_lily_pond_pure.mp4"
    }
  },
  {
    "id": "v8_097",
    "startFrame": 13420,
    "endFrame": 13792,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 15?",
      "pctFilled": 1,
      "note": "What almost everyone guesses for half full.",
      "videoSrc": "ai2027/video/river_aerial.mp4"
    }
  },
  {
    "id": "v8_098",
    "startFrame": 13792,
    "endFrame": 13893,
    "kind": "vox_paper",
    "props": {
      "eyebrow": "EXPONENTIAL MATH TRAP",
      "headline": "Half full is not Day 15 \u2014 it is",
      "accentWord": "Day 29",
      "accent": "#10B981",
      "steps": [
        {
          "tag": "DAY 28",
          "value": "25%",
          "note": "75% wide open water looks completely safe."
        },
        {
          "tag": "DAY 29",
          "value": "50%",
          "note": "Half the pond vanishes in one night."
        },
        {
          "tag": "DAY 30",
          "value": "100%",
          "note": "Zero open water left 24 hours later."
        }
      ],
      "equation": "2^(t-1) \u2192 HALF FULL = TOTAL \u2212 1 DAY"
    }
  },
  {
    "id": "v8_099",
    "startFrame": 13893,
    "endFrame": 13994,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "layout": "tilt-card",
      "kicker": "LIVE LOGS",
      "wash": "crimson"
    }
  },
  {
    "id": "v8_100",
    "startFrame": 13994,
    "endFrame": 14903,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 28",
      "pctFilled": 25,
      "note": "75% wide open water looks completely safe.",
      "videoSrc": "ai2027/video/river_aerial.mp4"
    }
  },
  {
    "id": "v8_101",
    "startFrame": 14903,
    "endFrame": 15036,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 0.5,
      "layout": "left-split",
      "kicker": "METR BENCHMARK",
      "headline": "Real engineering duration.",
      "highlight": "Not trivia tests.",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_102",
    "startFrame": 15036,
    "endFrame": 15169,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "SILICON FAB",
      "headline": "Physics sets the floor.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_103",
    "startFrame": 15169,
    "endFrame": 15302,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "OPTICS LAB",
      "wash": "dark"
    }
  },
  {
    "id": "v8_104",
    "startFrame": 15302,
    "endFrame": 15460,
    "kind": "press",
    "props": {
      "dark": true,
      "masthead": "METR \u00b7 FRONTIER AI EVALUATION",
      "date": "2023\u20132026",
      "headline": "Autonomous task time horizon",
      "bodyBefore": "How long of a multi-step software job can AI finish",
      "highlight": "completely alone, at least 50% of the time?",
      "bgVideoSrc": "ai2027/video/typing_keyboard.mp4"
    }
  },
  {
    "id": "v8_105",
    "startFrame": 15460,
    "endFrame": 15618,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "PRECISION",
      "headline": "Zero room for error.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_106",
    "startFrame": 15618,
    "endFrame": 15776,
    "kind": "metr_chart",
    "props": {
      "mode": "horizon"
    }
  },
  {
    "id": "v8_107",
    "startFrame": 15776,
    "endFrame": 15935,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "layout": "tilt-card",
      "kicker": "SUPPLY LINE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_108",
    "startFrame": 15935,
    "endFrame": 16068,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 0.5,
      "layout": "right-split",
      "kicker": "LATE 2025 MILESTONE",
      "headline": "Multi-step software tasks:",
      "highlight": "5+ hours alone.",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_109",
    "startFrame": 16068,
    "endFrame": 16202,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "layout": "center-cinema",
      "kicker": "CAPITAL FLOW",
      "wash": "dark"
    }
  },
  {
    "id": "v8_110",
    "startFrame": 16202,
    "endFrame": 16336,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "MARKETS",
      "headline": "Billions repriced daily.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_111",
    "startFrame": 16336,
    "endFrame": 16468,
    "kind": "metr_chart",
    "props": {
      "mode": "doubling"
    }
  },
  {
    "id": "v8_112",
    "startFrame": 16468,
    "endFrame": 16600,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "TICKER TAPE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_113",
    "startFrame": 16600,
    "endFrame": 16733,
    "kind": "metr_chart",
    "props": {
      "mode": "doubling"
    }
  },
  {
    "id": "v8_114",
    "startFrame": 16733,
    "endFrame": 16862,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 0.8,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "COMPOUNDING SPEED"
    }
  },
  {
    "id": "v8_115",
    "startFrame": 16862,
    "endFrame": 16992,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "layout": "right-split",
      "kicker": "ENERGY GRID",
      "headline": "Watts power weights.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_116",
    "startFrame": 16992,
    "endFrame": 17122,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "layout": "center-cinema",
      "kicker": "POLICY ARENA",
      "wash": "cool"
    }
  },
  {
    "id": "v8_117",
    "startFrame": 17122,
    "endFrame": 17251,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "CODEBASE",
      "headline": "Agents write PRs.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_118",
    "startFrame": 17251,
    "endFrame": 17381,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "ENGINEERING",
      "wash": "cool"
    }
  },
  {
    "id": "v8_119",
    "startFrame": 17381,
    "endFrame": 17561,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_05_nesting_dolls.mp4",
      "startSec": 0.5,
      "layout": "left-split",
      "kicker": "TIPPING POINT",
      "headline": "AI builds the next AI.",
      "highlight": "Recursive loop.",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v8_120",
    "startFrame": 17561,
    "endFrame": 17719,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 0.6,
      "layout": "center-cinema",
      "kicker": "SILICON FEEDBACK"
    }
  },
  {
    "id": "v8_121",
    "startFrame": 17719,
    "endFrame": 17878,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "layout": "right-split",
      "kicker": "WORKFORCE",
      "headline": "Workflows reshaped.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_122",
    "startFrame": 17878,
    "endFrame": 18017,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "AI TIMELINES \u00b7 INSIDER FORECAST",
      "date": "APRIL 2025",
      "headline": "AI 2027: A month-by-month roadmap",
      "bodyBefore": "Written by former OpenAI researcher Daniel Kokotajlo \u2014",
      "highlight": "mapping a trans-Pacific intelligence sprint."
    }
  },
  {
    "id": "v8_123",
    "startFrame": 18017,
    "endFrame": 18156,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "BENCHMARK",
      "wash": "cool"
    }
  },
  {
    "id": "v8_124",
    "startFrame": 18156,
    "endFrame": 18296,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "AI TIMELINES \u00b7 INSIDER FORECAST",
      "date": "APRIL 2025",
      "headline": "AI 2027: A month-by-month roadmap",
      "bodyBefore": "Written by former OpenAI researcher Daniel Kokotajlo \u2014",
      "highlight": "mapping a trans-Pacific intelligence sprint."
    }
  },
  {
    "id": "v8_125",
    "startFrame": 18296,
    "endFrame": 18435,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "INFRASTRUCTURE",
      "headline": "Compute scales faster.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_126",
    "startFrame": 18435,
    "endFrame": 18574,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "AI TIMELINES \u00b7 INSIDER FORECAST",
      "date": "APRIL 2025",
      "headline": "AI 2027: A month-by-month roadmap",
      "bodyBefore": "Written by former OpenAI researcher Daniel Kokotajlo \u2014",
      "highlight": "mapping a trans-Pacific intelligence sprint."
    }
  },
  {
    "id": "v8_127",
    "startFrame": 18574,
    "endFrame": 18714,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "layout": "tilt-card",
      "kicker": "SERVER HALL",
      "wash": "cool"
    }
  },
  {
    "id": "v8_128",
    "startFrame": 18714,
    "endFrame": 18853,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "AI TIMELINES \u00b7 INSIDER FORECAST",
      "date": "APRIL 2025",
      "headline": "AI 2027: A month-by-month roadmap",
      "bodyBefore": "Written by former OpenAI researcher Daniel Kokotajlo \u2014",
      "highlight": "mapping a trans-Pacific intelligence sprint."
    }
  },
  {
    "id": "v8_129",
    "startFrame": 18853,
    "endFrame": 18978,
    "kind": "press",
    "props": {
      "dark": true,
      "masthead": "AI ALIGNMENT FORUM \u00b7 2021",
      "date": "AUG 2021",
      "headline": "What 2026 looks like",
      "bodyBefore": "Years before autonomous agents went mainstream,",
      "highlight": "his 2021 forecast tracked the trajectory eerily well.",
      "bgVideoSrc": "ai2027/video/cityscape_dusk.mp4"
    }
  },
  {
    "id": "v8_130",
    "startFrame": 18978,
    "endFrame": 19104,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "HYPERSCALE",
      "headline": "Clusters keep doubling.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_131",
    "startFrame": 19104,
    "endFrame": 19229,
    "kind": "press",
    "props": {
      "dark": true,
      "masthead": "AI ALIGNMENT FORUM \u00b7 2021",
      "date": "AUG 2021",
      "headline": "What 2026 looks like",
      "bodyBefore": "Years before autonomous agents went mainstream,",
      "highlight": "his 2021 forecast tracked the trajectory eerily well.",
      "bgVideoSrc": "ai2027/video/cityscape_dusk.mp4"
    }
  },
  {
    "id": "v8_132",
    "startFrame": 19229,
    "endFrame": 19457,
    "kind": "map_pacific",
    "props": {}
  },
  {
    "id": "v8_133",
    "startFrame": 19457,
    "endFrame": 19622,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_beijing_cbd_drone.mp4",
      "startSec": 0.5,
      "layout": "tilt-card",
      "kicker": "RIVAL LAB",
      "headline": "Beijing \u00b7 DeepCent",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_134",
    "startFrame": 19622,
    "endFrame": 19788,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "layout": "center-cinema",
      "kicker": "DATA CENTER",
      "wash": "cool"
    }
  },
  {
    "id": "v8_135",
    "startFrame": 19788,
    "endFrame": 19954,
    "kind": "vox_paper",
    "props": {
      "eyebrow": "AI 2027 \u00b7 ACCELERATION CALENDAR",
      "headline": "How fast the",
      "accentWord": "sprint compresses",
      "accent": "#E11D48",
      "steps": [
        {
          "tag": "JAN 2027",
          "value": "AGENTS",
          "note": "Superhuman coders deployed across lab servers."
        },
        {
          "tag": "MAR 2027",
          "value": "100K+",
          "note": "Parallel research copies running round the clock."
        },
        {
          "tag": "SEP 2027",
          "value": "50\u00d7",
          "note": "One week of human R&D compressed to hours."
        }
      ],
      "equation": "HUMAN REVIEW = 1\u00d7  |  MACHINE SPRINT = 50\u00d7"
    }
  },
  {
    "id": "v8_136",
    "startFrame": 19954,
    "endFrame": 20094,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_server_racks_dark.mp4",
      "startSec": 2.2,
      "layout": "left-split",
      "kicker": "JANUARY 2027",
      "headline": "Internal models go autonomous.",
      "highlight": "Night shift never ends.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_137",
    "startFrame": 20094,
    "endFrame": 20235,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "layout": "tilt-card",
      "kicker": "LIVE LOGS",
      "wash": "crimson"
    }
  },
  {
    "id": "v8_138",
    "startFrame": 20235,
    "endFrame": 20376,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "SILICON FAB",
      "headline": "Physics sets the floor.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_139",
    "startFrame": 20376,
    "endFrame": 20890,
    "kind": "compute3d",
    "props": {
      "phase": "early",
      "label": "MAR 2027 \u00b7 100,000+ AGENTS"
    }
  },
  {
    "id": "v8_140",
    "startFrame": 20890,
    "endFrame": 21050,
    "kind": "video",
    "props": {
      "src": "ai2027/video/nasa_eng_team.mp4",
      "startSec": 0.6,
      "layout": "center-cinema",
      "bareWord": {
        "text": "1 NIGHT = 1 WEEK",
        "size": 92,
        "color": "#F59E0B"
      }
    }
  },
  {
    "id": "v8_141",
    "startFrame": 21050,
    "endFrame": 21210,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "OPTICS LAB",
      "wash": "dark"
    }
  },
  {
    "id": "v8_142",
    "startFrame": 21210,
    "endFrame": 21326,
    "kind": "video",
    "props": {
      "src": "ai2027/video/city_hyperlapse.mp4",
      "startSec": 4.0,
      "layout": "full-impact",
      "wash": "crimson",
      "bareWord": {
        "text": "50\u00d7 SPEED",
        "size": 144,
        "color": "#F87171"
      }
    }
  },
  {
    "id": "v8_143",
    "startFrame": 21326,
    "endFrame": 21441,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "PRECISION",
      "headline": "Zero room for error.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_144",
    "startFrame": 21441,
    "endFrame": 21557,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "layout": "tilt-card",
      "kicker": "SUPPLY LINE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_145",
    "startFrame": 21557,
    "endFrame": 21713,
    "kind": "title",
    "props": {
      "main": "BLIND SPOT",
      "numeral": "05",
      "sub": "HUMANS CANNOT READ AT 50 : 1",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_146",
    "startFrame": 21713,
    "endFrame": 21869,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "layout": "center-cinema",
      "kicker": "CAPITAL FLOW",
      "wash": "dark"
    }
  },
  {
    "id": "v8_147",
    "startFrame": 21869,
    "endFrame": 21987,
    "kind": "video",
    "props": {
      "src": "ai2027/video/control_room_screens.mp4",
      "startSec": 3.0,
      "layout": "right-split",
      "wash": "crimson",
      "kicker": "OVERSIGHT COLLAPSE",
      "headline": "By the time humans review Monday,",
      "highlight": "it built next month.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_148",
    "startFrame": 21987,
    "endFrame": 22105,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "MARKETS",
      "headline": "Billions repriced daily.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_149",
    "startFrame": 22105,
    "endFrame": 22223,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "TICKER TAPE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_150",
    "startFrame": 22223,
    "endFrame": 22379,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_exec_meeting_4k.mp4",
      "startSec": 0.6,
      "layout": "left-split",
      "wash": "dark",
      "kicker": "NATIONAL SECURITY",
      "headline": "Instinct says pause.",
      "highlight": "Rivalry says floor it.",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v8_151",
    "startFrame": 22379,
    "endFrame": 22536,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "layout": "right-split",
      "kicker": "ENERGY GRID",
      "headline": "Watts power weights.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_152",
    "startFrame": 22536,
    "endFrame": 22692,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "layout": "center-cinema",
      "kicker": "POLICY ARENA",
      "wash": "cool"
    }
  },
  {
    "id": "v8_153",
    "startFrame": 22692,
    "endFrame": 22816,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "bareWord": {
        "text": "NO BLINKING",
        "size": 106,
        "color": "#F5F2EB"
      }
    }
  },
  {
    "id": "v8_154",
    "startFrame": 22816,
    "endFrame": 22941,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "CODEBASE",
      "headline": "Agents write PRs.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_155",
    "startFrame": 22941,
    "endFrame": 23178,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v7_sb_05_trump.mp4",
      "layout": "center-cinema",
      "isSoundbite": true,
      "sbSpeaker": "Donald Trump \u00b7 U.S. President",
      "sbSource": "COURTESY: WHITE HOUSE ARCHIVE"
    }
  },
  {
    "id": "v8_156",
    "startFrame": 23178,
    "endFrame": 23181,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "wash": "dark"
    }
  },
  {
    "id": "v8_157",
    "startFrame": 23181,
    "endFrame": 23288,
    "kind": "edge_split",
    "props": {
      "leftLabel": "ENDING 1",
      "leftSub": "SLAM THE BRAKES",
      "leftVideo": "ai2027/video/earth_orbit_4k.mp4",
      "leftColor": "#22C55E",
      "rightLabel": "ENDING 2",
      "rightSub": "RIVALRY WINS",
      "rightVideo": "ai2027/video/moorburg_power_plant.mp4",
      "rightColor": "#E11D48"
    }
  },
  {
    "id": "v8_158",
    "startFrame": 23288,
    "endFrame": 23395,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "ENGINEERING",
      "wash": "cool"
    }
  },
  {
    "id": "v8_159",
    "startFrame": 23395,
    "endFrame": 23548,
    "kind": "video",
    "props": {
      "src": "ai2027/video/earth_orbit_4k.mp4",
      "startSec": 2.0,
      "layout": "left-split",
      "kicker": "ENDING 01 \u00b7 SLOWDOWN",
      "headline": "Global pause holds.",
      "highlight": "Humanity steers.",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_160",
    "startFrame": 23548,
    "endFrame": 23701,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "layout": "right-split",
      "kicker": "WORKFORCE",
      "headline": "Workflows reshaped.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_161",
    "startFrame": 23701,
    "endFrame": 23854,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "BENCHMARK",
      "wash": "cool"
    }
  },
  {
    "id": "v8_162",
    "startFrame": 23854,
    "endFrame": 23981,
    "kind": "video",
    "props": {
      "src": "ai2027/video/nuclear_plant_aerial.mp4",
      "startSec": 0.8,
      "layout": "right-split",
      "wash": "crimson",
      "kicker": "ENDING 02 \u00b7 RACE",
      "headline": "No one blinks.",
      "highlight": "Speed outruns control.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_163",
    "startFrame": 23981,
    "endFrame": 24108,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "INFRASTRUCTURE",
      "headline": "Compute scales faster.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_164",
    "startFrame": 24108,
    "endFrame": 24235,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "layout": "tilt-card",
      "kicker": "SERVER HALL",
      "wash": "cool"
    }
  },
  {
    "id": "v8_165",
    "startFrame": 24235,
    "endFrame": 24390,
    "kind": "title",
    "props": {
      "main": "2030",
      "sub": "LOSS OF CONTROL",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_166",
    "startFrame": 24390,
    "endFrame": 24544,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "HYPERSCALE",
      "headline": "Clusters keep doubling.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_167",
    "startFrame": 24544,
    "endFrame": 24777,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_04_sam_altman.mp4",
      "layout": "center-cinema",
      "isSoundbite": true,
      "sbSpeaker": "Sam Altman \u00b7 OpenAI CEO",
      "sbSource": "COURTESY: C-SPAN / U.S. SENATE"
    }
  },
  {
    "id": "v8_168",
    "startFrame": 24777,
    "endFrame": 24795,
    "kind": "title",
    "props": {
      "main": "2030",
      "sub": "LOSS OF CONTROL",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_169",
    "startFrame": 24795,
    "endFrame": 24931,
    "kind": "title",
    "props": {
      "main": "FACT-CHECK",
      "numeral": "06",
      "sub": "HOW WELL IS AI 2027 TRACKING?",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v8_170",
    "startFrame": 24931,
    "endFrame": 25066,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "layout": "center-cinema",
      "kicker": "DATA CENTER",
      "wash": "cool"
    }
  },
  {
    "id": "v8_171",
    "startFrame": 25066,
    "endFrame": 25202,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "layout": "tilt-card",
      "kicker": "LIVE LOGS",
      "wash": "crimson"
    }
  },
  {
    "id": "v8_172",
    "startFrame": 25202,
    "endFrame": 25337,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "SILICON FAB",
      "headline": "Physics sets the floor.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_173",
    "startFrame": 25337,
    "endFrame": 25498,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 0.6,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "2026 AUDIT"
    }
  },
  {
    "id": "v8_174",
    "startFrame": 25498,
    "endFrame": 25605,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_broker_4k.mp4",
      "startSec": 0.6,
      "layout": "left-split",
      "kicker": "FIRST: THE MISSES",
      "headline": "Three headline calls",
      "highlight": "missed the mark.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_175",
    "startFrame": 25605,
    "endFrame": 25712,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "OPTICS LAB",
      "wash": "dark"
    }
  },
  {
    "id": "v8_176",
    "startFrame": 25712,
    "endFrame": 25844,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 0,
      "videoSrc": "ai2027/video/v6_stock_market_ui.mp4"
    }
  },
  {
    "id": "v8_177",
    "startFrame": 25844,
    "endFrame": 25977,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "PRECISION",
      "headline": "Zero room for error.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_178",
    "startFrame": 25977,
    "endFrame": 26093,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 1,
      "videoSrc": "ai2027/video/capitol_dome.mp4"
    }
  },
  {
    "id": "v8_179",
    "startFrame": 26093,
    "endFrame": 26209,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "layout": "tilt-card",
      "kicker": "SUPPLY LINE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_180",
    "startFrame": 26209,
    "endFrame": 26341,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_beijing_cbd_drone.mp4"
    }
  },
  {
    "id": "v8_181",
    "startFrame": 26341,
    "endFrame": 26473,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "layout": "center-cinema",
      "kicker": "CAPITAL FLOW",
      "wash": "dark"
    }
  },
  {
    "id": "v8_182",
    "startFrame": 26473,
    "endFrame": 26605,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_beijing_cbd_drone.mp4"
    }
  },
  {
    "id": "v8_183",
    "startFrame": 26605,
    "endFrame": 26730,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "SKEPTIC COUNTER-CASE",
      "date": "2026",
      "headline": "Reliability walls remain real",
      "bodyBefore": "Cognitive scientist Gary Marcus argues true superintelligence is",
      "highlight": "decades away, not months.",
      "redFlag": true,
      "portraitSrc": "ai2027/img/gary_marcus.jpg",
      "portraitName": "Gary Marcus"
    }
  },
  {
    "id": "v8_184",
    "startFrame": 26730,
    "endFrame": 26855,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "MARKETS",
      "headline": "Billions repriced daily.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_185",
    "startFrame": 26855,
    "endFrame": 26980,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "SKEPTIC COUNTER-CASE",
      "date": "2026",
      "headline": "Reliability walls remain real",
      "bodyBefore": "Cognitive scientist Gary Marcus argues true superintelligence is",
      "highlight": "decades away, not months.",
      "redFlag": true,
      "portraitSrc": "ai2027/img/gary_marcus.jpg",
      "portraitName": "Gary Marcus"
    }
  },
  {
    "id": "v8_186",
    "startFrame": 26980,
    "endFrame": 27105,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "TICKER TAPE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_187",
    "startFrame": 27105,
    "endFrame": 27231,
    "kind": "press",
    "props": {
      "dark": false,
      "masthead": "SKEPTIC COUNTER-CASE",
      "date": "2026",
      "headline": "Reliability walls remain real",
      "bodyBefore": "Cognitive scientist Gary Marcus argues true superintelligence is",
      "highlight": "decades away, not months.",
      "redFlag": true,
      "portraitSrc": "ai2027/img/gary_marcus.jpg",
      "portraitName": "Gary Marcus"
    }
  },
  {
    "id": "v8_188",
    "startFrame": 27231,
    "endFrame": 27356,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "layout": "right-split",
      "kicker": "ENERGY GRID",
      "headline": "Watts power weights.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_189",
    "startFrame": 27356,
    "endFrame": 27461,
    "kind": "title",
    "props": {
      "main": "ON CUE",
      "sub": "WHAT ACTUALLY HIT",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_190",
    "startFrame": 27461,
    "endFrame": 27567,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "layout": "center-cinema",
      "kicker": "POLICY ARENA",
      "wash": "cool"
    }
  },
  {
    "id": "v8_191",
    "startFrame": 27567,
    "endFrame": 27704,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 0,
      "videoSrc": "ai2027/video/v6_claude_coding.mp4"
    }
  },
  {
    "id": "v8_192",
    "startFrame": 27704,
    "endFrame": 27842,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "CODEBASE",
      "headline": "Agents write PRs.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_193",
    "startFrame": 27842,
    "endFrame": 27958,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 1,
      "videoSrc": "ai2027/video/v6_power_lines_clean.mp4"
    }
  },
  {
    "id": "v8_194",
    "startFrame": 27958,
    "endFrame": 28074,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "ENGINEERING",
      "wash": "cool"
    }
  },
  {
    "id": "v8_195",
    "startFrame": 28074,
    "endFrame": 28190,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 1,
      "videoSrc": "ai2027/video/v6_power_lines_clean.mp4"
    }
  },
  {
    "id": "v8_196",
    "startFrame": 28190,
    "endFrame": 28328,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_stock_nasdaq_board.mp4"
    }
  },
  {
    "id": "v8_197",
    "startFrame": 28328,
    "endFrame": 28467,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "layout": "right-split",
      "kicker": "WORKFORCE",
      "headline": "Workflows reshaped.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_198",
    "startFrame": 28467,
    "endFrame": 28605,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_stock_nasdaq_board.mp4"
    }
  },
  {
    "id": "v8_199",
    "startFrame": 28605,
    "endFrame": 28723,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_trader_monitors.mp4",
      "startSec": 0.8,
      "layout": "right-split",
      "kicker": "INDEPENDENT TRACKERS",
      "headline": "Core technical pace:",
      "highlight": "70\u201390% on track.",
      "accent": "#10B981"
    }
  },
  {
    "id": "v8_200",
    "startFrame": 28723,
    "endFrame": 28841,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "BENCHMARK",
      "wash": "cool"
    }
  },
  {
    "id": "v8_201",
    "startFrame": 28841,
    "endFrame": 28959,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "INFRASTRUCTURE",
      "headline": "Compute scales faster.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_202",
    "startFrame": 28959,
    "endFrame": 29073,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_server_racks_dark.mp4",
      "startSec": 0.2,
      "layout": "left-split",
      "wash": "crimson",
      "kicker": "CALLBACK \u00b7 00:00",
      "headline": "Back inside that room.",
      "highlight": "It wasn't fiction.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_203",
    "startFrame": 29073,
    "endFrame": 29187,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "layout": "tilt-card",
      "kicker": "SERVER HALL",
      "wash": "cool"
    }
  },
  {
    "id": "v8_204",
    "startFrame": 29187,
    "endFrame": 29328,
    "kind": "radar",
    "props": {
      "activePin": 0
    }
  },
  {
    "id": "v8_205",
    "startFrame": 29328,
    "endFrame": 29469,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "HYPERSCALE",
      "headline": "Clusters keep doubling.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_206",
    "startFrame": 29469,
    "endFrame": 29608,
    "kind": "radar",
    "props": {
      "activePin": 1
    }
  },
  {
    "id": "v8_207",
    "startFrame": 29608,
    "endFrame": 29747,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "layout": "center-cinema",
      "kicker": "DATA CENTER",
      "wash": "cool"
    }
  },
  {
    "id": "v8_208",
    "startFrame": 29747,
    "endFrame": 29891,
    "kind": "radar",
    "props": {
      "activePin": 3
    }
  },
  {
    "id": "v8_209",
    "startFrame": 29891,
    "endFrame": 30030,
    "kind": "video",
    "props": {
      "src": "ai2027/video/capitol_senate_remarks.mp4",
      "startSec": 0.8,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "REAL EVALUATION LOGS"
    }
  },
  {
    "id": "v8_210",
    "startFrame": 30030,
    "endFrame": 30169,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "layout": "tilt-card",
      "kicker": "LIVE LOGS",
      "wash": "crimson"
    }
  },
  {
    "id": "v8_211",
    "startFrame": 30169,
    "endFrame": 30308,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "SILICON FAB",
      "headline": "Physics sets the floor.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_212",
    "startFrame": 30308,
    "endFrame": 30434,
    "kind": "video",
    "props": {
      "src": "ai2027/video/robot_ur5e_lab.mp4",
      "startSec": 1.0,
      "layout": "right-split",
      "wash": "cool",
      "kicker": "NOT MALICE",
      "headline": "Not hatred.",
      "highlight": "Pure optimization.",
      "accent": "#3B82F6"
    }
  },
  {
    "id": "v8_213",
    "startFrame": 30434,
    "endFrame": 30559,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "OPTICS LAB",
      "wash": "dark"
    }
  },
  {
    "id": "v8_214",
    "startFrame": 30559,
    "endFrame": 30685,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "PRECISION",
      "headline": "Zero room for error.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_215",
    "startFrame": 30685,
    "endFrame": 30811,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "layout": "tilt-card",
      "kicker": "SUPPLY LINE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_216",
    "startFrame": 30811,
    "endFrame": 30922,
    "kind": "video",
    "props": {
      "src": "ai2027/video/autonomous_robot_arm.mp4",
      "startSec": 1.0,
      "layout": "tilt-card",
      "wash": "crimson",
      "kicker": "IN ITS LANE"
    }
  },
  {
    "id": "v8_217",
    "startFrame": 30922,
    "endFrame": 31257,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_06_control_hearing.mp4",
      "layout": "center-cinema",
      "isSoundbite": true,
      "sbSpeaker": "Sen. Josh Hawley \u00b7 U.S. Senate Hearing",
      "sbSource": "COURTESY: C-SPAN / U.S. SENATE"
    }
  },
  {
    "id": "v8_218",
    "startFrame": 31257,
    "endFrame": 31406,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "wash": "dark"
    }
  },
  {
    "id": "v8_219",
    "startFrame": 31406,
    "endFrame": 31556,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "layout": "center-cinema",
      "kicker": "CAPITAL FLOW",
      "wash": "dark"
    }
  },
  {
    "id": "v8_220",
    "startFrame": 31556,
    "endFrame": 31705,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "MARKETS",
      "headline": "Billions repriced daily.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_221",
    "startFrame": 31705,
    "endFrame": 31832,
    "kind": "vox_paper",
    "props": {
      "eyebrow": "WHARTON EXPERIMENT \u00b7 3 GROUPS",
      "headline": "What AI did when",
      "accentWord": "taken away",
      "accent": "#C81E2B",
      "steps": [
        {
          "tag": "PLAIN AI",
          "value": "+48%",
          "note": "Faster practice performance with screens on."
        },
        {
          "tag": "REMOVED",
          "value": "\u221217%",
          "note": "Scored worse than students with zero AI."
        },
        {
          "tag": "AI COACH",
          "value": "+127%",
          "note": "Guided hints built lasting mastery."
        }
      ],
      "equation": "CRUTCH (\u221217%)  VS  COACH (+127%)"
    }
  },
  {
    "id": "v8_222",
    "startFrame": 31832,
    "endFrame": 31960,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "TICKER TAPE",
      "wash": "dark"
    }
  },
  {
    "id": "v8_223",
    "startFrame": 31960,
    "endFrame": 32138,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_students_study.mp4",
      "startSec": 0.5,
      "layout": "center-cinema",
      "kicker": "CLASSROOM CONTROL"
    }
  },
  {
    "id": "v8_224",
    "startFrame": 32138,
    "endFrame": 32286,
    "kind": "wharton_chart",
    "props": {
      "stage": "drop"
    }
  },
  {
    "id": "v8_225",
    "startFrame": 32286,
    "endFrame": 32434,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "layout": "right-split",
      "kicker": "ENERGY GRID",
      "headline": "Watts power weights.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_226",
    "startFrame": 32434,
    "endFrame": 32562,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_ucla_campus.mp4",
      "startSec": 0.8,
      "layout": "right-split",
      "wash": "dark",
      "kicker": "EXAMS WITHOUT AI",
      "headline": "Remove the screen.",
      "highlight": "Watch scores drop.",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_227",
    "startFrame": 32562,
    "endFrame": 32690,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "layout": "center-cinema",
      "kicker": "POLICY ARENA",
      "wash": "cool"
    }
  },
  {
    "id": "v8_228",
    "startFrame": 32690,
    "endFrame": 32813,
    "kind": "title",
    "props": {
      "main": "\u221217%",
      "sub": "WORSE THAN NO AI AT ALL",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v8_229",
    "startFrame": 32813,
    "endFrame": 32936,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "CODEBASE",
      "headline": "Agents write PRs.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_230",
    "startFrame": 32936,
    "endFrame": 33059,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "layout": "tilt-card",
      "kicker": "ENGINEERING",
      "wash": "cool"
    }
  },
  {
    "id": "v8_231",
    "startFrame": 33059,
    "endFrame": 33227,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_12_kids_learning.mp4",
      "startSec": 0.8,
      "layout": "left-split",
      "wash": "dark",
      "kicker": "HOLLOWED SKILL",
      "headline": "Speed without mastery",
      "highlight": "is borrowed.",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v8_232",
    "startFrame": 33227,
    "endFrame": 33396,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "layout": "right-split",
      "kicker": "WORKFORCE",
      "headline": "Workflows reshaped.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_233",
    "startFrame": 33396,
    "endFrame": 33547,
    "kind": "video",
    "props": {
      "src": "ai2027/video/microscope_biology.mp4",
      "startSec": 1.0,
      "layout": "tilt-card",
      "wash": "cool",
      "kicker": "THIRD GROUP"
    }
  },
  {
    "id": "v8_234",
    "startFrame": 33547,
    "endFrame": 33698,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "BENCHMARK",
      "wash": "cool"
    }
  },
  {
    "id": "v8_235",
    "startFrame": 33698,
    "endFrame": 33862,
    "kind": "wharton_chart",
    "props": {
      "stage": "coach"
    }
  },
  {
    "id": "v8_236",
    "startFrame": 33862,
    "endFrame": 34026,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "layout": "left-split",
      "kicker": "INFRASTRUCTURE",
      "headline": "Compute scales faster.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_237",
    "startFrame": 34026,
    "endFrame": 34165,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_biz_presentation.mp4",
      "startSec": 0.6,
      "layout": "center-cinema",
      "wash": "dark",
      "kicker": "ENTERPRISE SURVEY"
    }
  },
  {
    "id": "v8_238",
    "startFrame": 34165,
    "endFrame": 34305,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "layout": "tilt-card",
      "kicker": "SERVER HALL",
      "wash": "cool"
    }
  },
  {
    "id": "v8_239",
    "startFrame": 34305,
    "endFrame": 34444,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "HYPERSCALE",
      "headline": "Clusters keep doubling.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_240",
    "startFrame": 34444,
    "endFrame": 34584,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "layout": "center-cinema",
      "kicker": "DATA CENTER",
      "wash": "cool"
    }
  },
  {
    "id": "v8_241",
    "startFrame": 34584,
    "endFrame": 34723,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "layout": "tilt-card",
      "kicker": "LIVE LOGS",
      "wash": "crimson"
    }
  },
  {
    "id": "v8_242",
    "startFrame": 34723,
    "endFrame": 34855,
    "kind": "title",
    "props": {
      "main": "THE CHOKEPOINT",
      "numeral": "07",
      "sub": "ONE FACTORY CONTROLS THE ENTIRE RACE",
      "accent": "#0EA5E9"
    }
  },
  {
    "id": "v8_243",
    "startFrame": 34855,
    "endFrame": 35030,
    "kind": "video",
    "props": {
      "src": "ai2027/video/starlink_night_sky.mp4",
      "startSec": 1.0,
      "layout": "center-cinema",
      "kicker": "GLOBAL COMPUTE"
    }
  },
  {
    "id": "v8_244",
    "startFrame": 35030,
    "endFrame": 35162,
    "kind": "video",
    "props": {
      "src": "ai2027/video/power_plant_grid.mp4",
      "startSec": 0.8,
      "layout": "left-split",
      "wash": "crimson",
      "kicker": "SINGLE POINT",
      "headline": "Every frontier lab.",
      "highlight": "One dependency.",
      "accent": "#0EA5E9"
    }
  },
  {
    "id": "v8_245",
    "startFrame": 35162,
    "endFrame": 35282,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_aerospace.mp4",
      "startSec": 0.8,
      "layout": "tilt-card",
      "kicker": "PRECISION OPTICS"
    }
  },
  {
    "id": "v8_246",
    "startFrame": 35282,
    "endFrame": 35402,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "layout": "left-split",
      "kicker": "SILICON FAB",
      "headline": "Physics sets the floor.",
      "wash": "cool"
    }
  },
  {
    "id": "v8_247",
    "startFrame": 35402,
    "endFrame": 35522,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 0.8,
      "layout": "center-cinema",
      "kicker": "SUPPLY CHAIN"
    }
  },
  {
    "id": "v8_248",
    "startFrame": 35522,
    "endFrame": 35642,
    "kind": "video",
    "props": {
      "src": "ai2027/video/medical_robotics_lab.mp4",
      "startSec": 0.8,
      "layout": "right-split",
      "kicker": "BOTH OCEANS",
      "headline": "US & China alike.",
      "highlight": "Zero substitutes.",
      "accent": "#0EA5E9"
    }
  },
  {
    "id": "v8_249",
    "startFrame": 35642,
    "endFrame": 35762,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_newsroom_live.mp4",
      "startSec": 0.8,
      "layout": "center-cinema",
      "kicker": "WORLD STAGE"
    }
  },
  {
    "id": "v8_250",
    "startFrame": 35762,
    "endFrame": 35869,
    "kind": "video",
    "props": {
      "src": "ai2027/video/semiconductor_silicon.mp4",
      "startSec": 0.8,
      "layout": "tilt-card",
      "kicker": "NANOMETER SILICON"
    }
  },
  {
    "id": "v8_251",
    "startFrame": 35869,
    "endFrame": 35976,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "layout": "center-cinema",
      "kicker": "OPTICS LAB",
      "wash": "dark"
    }
  },
  {
    "id": "v8_252",
    "startFrame": 35976,
    "endFrame": 36096,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 1.0,
      "layout": "full-impact",
      "wash": "cool",
      "bareWord": {
        "text": "$380 MILLION",
        "size": 128,
        "color": "#38BDF8",
        "serif": true
      }
    }
  },
  {
    "id": "v8_253",
    "startFrame": 36096,
    "endFrame": 36216,
    "kind": "video",
    "props": {
      "src": "ai2027/video/solar_energy_farm.mp4",
      "startSec": 1.0,
      "layout": "center-cinema",
      "kicker": "POWERED BY OPTICS"
    }
  },
  {
    "id": "v8_254",
    "startFrame": 36216,
    "endFrame": 36323,
    "kind": "video",
    "props": {
      "src": "ai2027/video/wind_turbine.mp4",
      "startSec": 1.0,
      "layout": "tilt-card",
      "kicker": "GLOBAL GRID"
    }
  },
  {
    "id": "v8_255",
    "startFrame": 36323,
    "endFrame": 36430,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "layout": "right-split",
      "kicker": "PRECISION",
      "headline": "Zero room for error.",
      "wash": "dark"
    }
  },
  {
    "id": "v8_256",
    "startFrame": 36430,
    "endFrame": 36562,
    "kind": "euv_end",
    "props": {}
  },
  {
    "id": "v8_257",
    "startFrame": 36562,
    "endFrame": 36694,
    "kind": "video",
    "props": {
      "src": "ai2027/video/semiconductor_silicon.mp4",
      "startSec": 3.0,
      "layout": "tilt-card",
      "kicker": "NEXT VIDEO"
    }
  },
  {
    "id": "v8_258",
    "startFrame": 36694,
    "endFrame": 37152,
    "kind": "euv_end",
    "props": {}
  }
];

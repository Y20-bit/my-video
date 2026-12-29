export interface V7Beat {
  id: string;
  startFrame: number;
  endFrame: number;
  kind: string;
  props: Record<string, unknown>;
}

export const V7_FPS = 60;
export const V7_TOTAL_FRAMES = 37244;
export const V7_BEATS: V7Beat[] = [
  {
    "id": "v7_000",
    "startFrame": 0,
    "endFrame": 138,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_server_racks_dark.mp4",
      "wash": "dark"
    }
  },
  {
    "id": "v7_001",
    "startFrame": 138,
    "endFrame": 242,
    "kind": "video",
    "props": {
      "src": "ai2027/video/control_room_screens.mp4",
      "startSec": 1.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_002",
    "startFrame": 242,
    "endFrame": 347,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_003",
    "startFrame": 347,
    "endFrame": 444,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_004",
    "startFrame": 444,
    "endFrame": 550,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 1.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_005",
    "startFrame": 550,
    "endFrame": 647,
    "kind": "video",
    "props": {
      "src": "ai2027/video/solar_array_cleanroom.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_006",
    "startFrame": 647,
    "endFrame": 744,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_007",
    "startFrame": 744,
    "endFrame": 870,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 1.5,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_008",
    "startFrame": 870,
    "endFrame": 948,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 1.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_009",
    "startFrame": 948,
    "endFrame": 1026,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_010",
    "startFrame": 1026,
    "endFrame": 1162,
    "kind": "video",
    "props": {
      "src": "ai2027/video/power_station_night.mp4",
      "startSec": 1.0,
      "filter": "brightness(1.6) contrast(1.08)",
      "bareWord": {
        "text": "BYPASS",
        "size": 124,
        "color": "#F87171",
        "serif": false
      }
    }
  },
  {
    "id": "v7_011",
    "startFrame": 1162,
    "endFrame": 1297,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_012",
    "startFrame": 1297,
    "endFrame": 1417,
    "kind": "title",
    "props": {
      "main": "HIDDEN REASONING",
      "sub": "DOCUMENTED LAB EVALUATION",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v7_013",
    "startFrame": 1417,
    "endFrame": 1537,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_014",
    "startFrame": 1537,
    "endFrame": 1678,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_01_monolith.mp4",
      "startSec": 0.4,
      "bareWord": {
        "text": "2027",
        "size": 180
      }
    }
  },
  {
    "id": "v7_015",
    "startFrame": 1678,
    "endFrame": 1818,
    "kind": "video",
    "props": {
      "src": "ai2027/video/tbilisi_street_life.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_016",
    "startFrame": 1818,
    "endFrame": 1958,
    "kind": "video",
    "props": {
      "src": "ai2027/video/scooter_street.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_017",
    "startFrame": 1958,
    "endFrame": 2100,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_02_war_chaos.mp4",
      "startSec": 0.6,
      "wash": "dark"
    }
  },
  {
    "id": "v7_018",
    "startFrame": 2100,
    "endFrame": 2186,
    "kind": "video",
    "props": {
      "src": "ai2027/video/city_hyperlapse.mp4",
      "startSec": 1.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_019",
    "startFrame": 2186,
    "endFrame": 2273,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_phone_scroll_real.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_020",
    "startFrame": 2273,
    "endFrame": 2372,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_06_window_future.mp4",
      "startSec": 0.5
    }
  },
  {
    "id": "v7_021",
    "startFrame": 2372,
    "endFrame": 2472,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_022",
    "startFrame": 2472,
    "endFrame": 2554,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 0.6,
      "wash": "dark"
    }
  },
  {
    "id": "v7_023",
    "startFrame": 2554,
    "endFrame": 2636,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_024",
    "startFrame": 2636,
    "endFrame": 2789,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_11_thumb_scroll.mp4",
      "startSec": 0.5
    }
  },
  {
    "id": "v7_025",
    "startFrame": 2789,
    "endFrame": 2942,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_026",
    "startFrame": 2942,
    "endFrame": 3214,
    "kind": "phone",
    "props": {
      "videoSrc": "ai2027/video/flow_a1_07_scooter.mp4",
      "backdropSrc": "ai2027/video/cityscape_dusk.mp4"
    }
  },
  {
    "id": "v7_027",
    "startFrame": 3214,
    "endFrame": 3456,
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
    "id": "v7_028",
    "startFrame": 3456,
    "endFrame": 3600,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_09a_drama_wide.mp4",
      "startSec": 0.1
    }
  },
  {
    "id": "v7_029",
    "startFrame": 3600,
    "endFrame": 3744,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_030",
    "startFrame": 3744,
    "endFrame": 3841,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_10_drama_walkout.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_031",
    "startFrame": 3841,
    "endFrame": 4003,
    "kind": "title",
    "props": {
      "main": "NOT REAL",
      "sub": "100% AI GENERATED",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v7_032",
    "startFrame": 4003,
    "endFrame": 4165,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_033",
    "startFrame": 4165,
    "endFrame": 4321,
    "kind": "willsmith",
    "props": {
      "mode": "2023"
    }
  },
  {
    "id": "v7_034",
    "startFrame": 4321,
    "endFrame": 4451,
    "kind": "willsmith",
    "props": {
      "mode": "split"
    }
  },
  {
    "id": "v7_035",
    "startFrame": 4451,
    "endFrame": 4642,
    "kind": "willsmith",
    "props": {
      "mode": "2026"
    }
  },
  {
    "id": "v7_036",
    "startFrame": 4642,
    "endFrame": 4672,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_037",
    "startFrame": 4672,
    "endFrame": 4952,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_02_ai_video_2026.mp4",
      "isSoundbite": true,
      "sbSpeaker": "2026 Generative AI Video Showcase",
      "sbSource": "2026 AI VIDEO DEMO \u00b7 ORIGINAL AUDIO"
    }
  },
  {
    "id": "v7_038",
    "startFrame": 4952,
    "endFrame": 5070,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_039",
    "startFrame": 5070,
    "endFrame": 5188,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_040",
    "startFrame": 5188,
    "endFrame": 5344,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_claude_coding.mp4",
      "startSec": 0.4
    }
  },
  {
    "id": "v7_041",
    "startFrame": 5344,
    "endFrame": 5500,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_042",
    "startFrame": 5500,
    "endFrame": 5657,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_043",
    "startFrame": 5657,
    "endFrame": 5803,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_openai_operator.mp4",
      "startSec": 0.4
    }
  },
  {
    "id": "v7_044",
    "startFrame": 5803,
    "endFrame": 5949,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "wash": "cool"
    }
  },
  {
    "id": "v7_045",
    "startFrame": 5949,
    "endFrame": 6095,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_046",
    "startFrame": 6095,
    "endFrame": 6245,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_04_digital_worker.mp4",
      "startSec": 0.4,
      "bareWord": {
        "text": "30 MIN \u2192 2 MIN",
        "size": 124,
        "color": "#F59E0B",
        "serif": false
      }
    }
  },
  {
    "id": "v7_047",
    "startFrame": 6245,
    "endFrame": 6395,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_048",
    "startFrame": 6395,
    "endFrame": 6521,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_boston_atlas.mp4",
      "startSec": 0.4
    }
  },
  {
    "id": "v7_049",
    "startFrame": 6521,
    "endFrame": 6638,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_robot_piano_demo.mp4",
      "startSec": 0.2
    }
  },
  {
    "id": "v7_050",
    "startFrame": 6638,
    "endFrame": 6755,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmers_typing.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_051",
    "startFrame": 6755,
    "endFrame": 6872,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 3.2,
      "wash": "dark"
    }
  },
  {
    "id": "v7_052",
    "startFrame": 6872,
    "endFrame": 6991,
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
    "id": "v7_053",
    "startFrame": 6991,
    "endFrame": 7109,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_054",
    "startFrame": 7109,
    "endFrame": 7228,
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
    "id": "v7_055",
    "startFrame": 7228,
    "endFrame": 7346,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_056",
    "startFrame": 7346,
    "endFrame": 7492,
    "kind": "video",
    "props": {
      "src": "ai2027/video/robot_lab_baxter.mp4",
      "startSec": 0.8,
      "bareWord": {
        "text": "0 MISTAKES",
        "size": 124,
        "color": "#22C55E",
        "serif": false
      }
    }
  },
  {
    "id": "v7_057",
    "startFrame": 7492,
    "endFrame": 7638,
    "kind": "video",
    "props": {
      "src": "ai2027/video/fast_typing.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_058",
    "startFrame": 7638,
    "endFrame": 7926,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_03_robot_piano.mp4",
      "isSoundbite": true,
      "sbSpeaker": "Dexterous Robotic Hand \u00b7 Piano Demo",
      "sbSource": "ROBOTICS LAB DEMO \u00b7 ORIGINAL AUDIO"
    }
  },
  {
    "id": "v7_059",
    "startFrame": 7926,
    "endFrame": 8046,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_060",
    "startFrame": 8046,
    "endFrame": 8166,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_061",
    "startFrame": 8166,
    "endFrame": 8314,
    "kind": "title",
    "props": {
      "main": "1 = 10",
      "sub": "ONE OPERATOR \u00b7 TEN DESKS",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v7_062",
    "startFrame": 8314,
    "endFrame": 8462,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_063",
    "startFrame": 8462,
    "endFrame": 8610,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_064",
    "startFrame": 8610,
    "endFrame": 8755,
    "kind": "video",
    "props": {
      "src": "ai2027/video/airport_crowd.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_065",
    "startFrame": 8755,
    "endFrame": 8864,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_team_4k.mp4",
      "startSec": 0.6,
      "bareWord": {
        "text": "HIRING FREEZE",
        "size": 116,
        "serif": false,
        "color": "#F87171"
      }
    }
  },
  {
    "id": "v7_066",
    "startFrame": 8864,
    "endFrame": 8974,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_067",
    "startFrame": 8974,
    "endFrame": 9190,
    "kind": "map_stanford",
    "props": {
      "mapLabel": "STANFORD \u2192 ADP"
    }
  },
  {
    "id": "v7_068",
    "startFrame": 9190,
    "endFrame": 9350,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stanford_campus.mp4",
      "startSec": 0.5
    }
  },
  {
    "id": "v7_069",
    "startFrame": 9350,
    "endFrame": 9510,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_070",
    "startFrame": 9510,
    "endFrame": 9637,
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
    "id": "v7_071",
    "startFrame": 9637,
    "endFrame": 9764,
    "kind": "video",
    "props": {
      "src": "ai2027/video/tbilisi_street_life.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_072",
    "startFrame": 9764,
    "endFrame": 9882,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmers_typing.mp4",
      "startSec": 0.8,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_073",
    "startFrame": 9882,
    "endFrame": 10000,
    "kind": "video",
    "props": {
      "src": "ai2027/video/scooter_street.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_074",
    "startFrame": 10000,
    "endFrame": 10117,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_phone_scroll_real.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_075",
    "startFrame": 10117,
    "endFrame": 10248,
    "kind": "adp_chart",
    "props": {}
  },
  {
    "id": "v7_076",
    "startFrame": 10248,
    "endFrame": 10379,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_077",
    "startFrame": 10379,
    "endFrame": 10516,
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
    "id": "v7_078",
    "startFrame": 10516,
    "endFrame": 10654,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_079",
    "startFrame": 10654,
    "endFrame": 10792,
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
    "id": "v7_080",
    "startFrame": 10792,
    "endFrame": 10930,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_081",
    "startFrame": 10930,
    "endFrame": 11219,
    "kind": "map_yale",
    "props": {}
  },
  {
    "id": "v7_082",
    "startFrame": 11219,
    "endFrame": 11318,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_ny_fed_walk.mp4",
      "startSec": 1.0,
      "bareWord": {
        "text": "-19% HELD",
        "size": 146,
        "color": "#EF4444",
        "serif": false
      }
    }
  },
  {
    "id": "v7_083",
    "startFrame": 11318,
    "endFrame": 11417,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_084",
    "startFrame": 11417,
    "endFrame": 11565,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_walk.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_085",
    "startFrame": 11565,
    "endFrame": 11713,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_086",
    "startFrame": 11713,
    "endFrame": 11840,
    "kind": "imf_chart",
    "props": {}
  },
  {
    "id": "v7_087",
    "startFrame": 11840,
    "endFrame": 11966,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_088",
    "startFrame": 11966,
    "endFrame": 12092,
    "kind": "imf_chart",
    "props": {}
  },
  {
    "id": "v7_089",
    "startFrame": 12092,
    "endFrame": 12122,
    "kind": "title",
    "props": {
      "main": "STILL SLOW",
      "sub": "EXPONENTIAL CURVES FOOL HUMAN INTUITION",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v7_090",
    "startFrame": 12122,
    "endFrame": 12489,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v7_sb_01_imf.mp4",
      "isSoundbite": true,
      "sbSpeaker": "Kristalina Georgieva \u00b7 IMF Director",
      "sbSource": "COURTESY: IMF / WEF ARCHIVE"
    }
  },
  {
    "id": "v7_091",
    "startFrame": 12489,
    "endFrame": 12627,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_092",
    "startFrame": 12627,
    "endFrame": 12766,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_093",
    "startFrame": 12766,
    "endFrame": 12905,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_094",
    "startFrame": 12905,
    "endFrame": 13098,
    "kind": "video",
    "props": {
      "src": "ai2027/video/river_aerial.mp4",
      "startSec": 0.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_095",
    "startFrame": 13098,
    "endFrame": 13342,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 1",
      "pctFilled": 1,
      "note": "One pad doubles every 24 hours.",
      "videoSrc": "ai2027/video/v6_lily_pond_pure.mp4"
    }
  },
  {
    "id": "v7_096",
    "startFrame": 13342,
    "endFrame": 13532,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 30",
      "pctFilled": 100,
      "note": "Entire pond completely choked out.",
      "videoSrc": "ai2027/video/v6_lily_pond_pure.mp4"
    }
  },
  {
    "id": "v7_097",
    "startFrame": 13532,
    "endFrame": 13904,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 15?",
      "pctFilled": 1,
      "note": "What almost everyone guesses for half full.",
      "videoSrc": "ai2027/video/river_aerial.mp4"
    }
  },
  {
    "id": "v7_098",
    "startFrame": 13904,
    "endFrame": 14105,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 29",
      "pctFilled": 50,
      "note": "Half full \u2014 just 24 hours before total cover.",
      "videoSrc": "ai2027/video/v6_lily_pond_pure.mp4"
    }
  },
  {
    "id": "v7_099",
    "startFrame": 14105,
    "endFrame": 15014,
    "kind": "lily",
    "props": {
      "dayLabel": "DAY 28",
      "pctFilled": 25,
      "note": "75% wide open water looks completely safe.",
      "videoSrc": "ai2027/video/river_aerial.mp4"
    }
  },
  {
    "id": "v7_100",
    "startFrame": 15014,
    "endFrame": 15147,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 0.5,
      "bareWord": {
        "text": "METR",
        "size": 154,
        "color": "#F59E0B"
      }
    }
  },
  {
    "id": "v7_101",
    "startFrame": 15147,
    "endFrame": 15280,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "wash": "cool"
    }
  },
  {
    "id": "v7_102",
    "startFrame": 15280,
    "endFrame": 15413,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_103",
    "startFrame": 15413,
    "endFrame": 15571,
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
    "id": "v7_104",
    "startFrame": 15571,
    "endFrame": 15729,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_105",
    "startFrame": 15729,
    "endFrame": 15887,
    "kind": "metr_chart",
    "props": {
      "mode": "horizon"
    }
  },
  {
    "id": "v7_106",
    "startFrame": 15887,
    "endFrame": 16046,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmers_typing.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_107",
    "startFrame": 16046,
    "endFrame": 16179,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 0.5,
      "bareWord": {
        "text": "5+ HOURS",
        "size": 146,
        "color": "#F59E0B",
        "serif": false
      }
    }
  },
  {
    "id": "v7_108",
    "startFrame": 16179,
    "endFrame": 16313,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 3.2,
      "wash": "dark"
    }
  },
  {
    "id": "v7_109",
    "startFrame": 16313,
    "endFrame": 16447,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_110",
    "startFrame": 16447,
    "endFrame": 16579,
    "kind": "metr_chart",
    "props": {
      "mode": "doubling"
    }
  },
  {
    "id": "v7_111",
    "startFrame": 16579,
    "endFrame": 16711,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_112",
    "startFrame": 16711,
    "endFrame": 16844,
    "kind": "metr_chart",
    "props": {
      "mode": "doubling"
    }
  },
  {
    "id": "v7_113",
    "startFrame": 16844,
    "endFrame": 16973,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 0.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_114",
    "startFrame": 16973,
    "endFrame": 17103,
    "kind": "video",
    "props": {
      "src": "ai2027/video/fast_typing.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_115",
    "startFrame": 17103,
    "endFrame": 17233,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_116",
    "startFrame": 17233,
    "endFrame": 17362,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_117",
    "startFrame": 17362,
    "endFrame": 17492,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_118",
    "startFrame": 17492,
    "endFrame": 17672,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_05_nesting_dolls.mp4",
      "startSec": 0.5,
      "bareWord": {
        "text": "RSI",
        "size": 168,
        "color": "#F59E0B"
      }
    }
  },
  {
    "id": "v7_119",
    "startFrame": 17672,
    "endFrame": 17826,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 0.6
    }
  },
  {
    "id": "v7_120",
    "startFrame": 17826,
    "endFrame": 17981,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_121",
    "startFrame": 17981,
    "endFrame": 18120,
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
    "id": "v7_122",
    "startFrame": 18120,
    "endFrame": 18260,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_123",
    "startFrame": 18260,
    "endFrame": 18399,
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
    "id": "v7_124",
    "startFrame": 18399,
    "endFrame": 18538,
    "kind": "video",
    "props": {
      "src": "ai2027/video/tbilisi_street_life.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_125",
    "startFrame": 18538,
    "endFrame": 18678,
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
    "id": "v7_126",
    "startFrame": 18678,
    "endFrame": 18817,
    "kind": "video",
    "props": {
      "src": "ai2027/video/scooter_street.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_127",
    "startFrame": 18817,
    "endFrame": 18956,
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
    "id": "v7_128",
    "startFrame": 18956,
    "endFrame": 19082,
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
    "id": "v7_129",
    "startFrame": 19082,
    "endFrame": 19207,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_phone_scroll_real.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_130",
    "startFrame": 19207,
    "endFrame": 19332,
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
    "id": "v7_131",
    "startFrame": 19332,
    "endFrame": 19560,
    "kind": "map_pacific",
    "props": {}
  },
  {
    "id": "v7_132",
    "startFrame": 19560,
    "endFrame": 19726,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_beijing_cbd_drone.mp4",
      "startSec": 0.5,
      "bareWord": {
        "text": "DEEPCENT",
        "size": 132,
        "color": "#EF4444",
        "serif": false
      }
    }
  },
  {
    "id": "v7_133",
    "startFrame": 19726,
    "endFrame": 19891,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_134",
    "startFrame": 19891,
    "endFrame": 20057,
    "kind": "title",
    "props": {
      "main": "2027",
      "sub": "JANUARY \u2192 SEPTEMBER",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v7_135",
    "startFrame": 20057,
    "endFrame": 20198,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_server_racks_dark.mp4",
      "startSec": 2.2,
      "bareWord": {
        "text": "JAN 2027",
        "size": 138,
        "serif": false
      }
    }
  },
  {
    "id": "v7_136",
    "startFrame": 20198,
    "endFrame": 20338,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_137",
    "startFrame": 20338,
    "endFrame": 20479,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_138",
    "startFrame": 20479,
    "endFrame": 20993,
    "kind": "compute3d",
    "props": {
      "phase": "early",
      "label": "MAR 2027 \u00b7 100,000+ AGENTS"
    }
  },
  {
    "id": "v7_139",
    "startFrame": 20993,
    "endFrame": 21153,
    "kind": "video",
    "props": {
      "src": "ai2027/video/nasa_eng_team.mp4",
      "startSec": 0.6,
      "bareWord": {
        "text": "1 NIGHT = 1 WEEK",
        "size": 116,
        "color": "#F59E0B",
        "serif": false
      }
    }
  },
  {
    "id": "v7_140",
    "startFrame": 21153,
    "endFrame": 21313,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_141",
    "startFrame": 21313,
    "endFrame": 21429,
    "kind": "video",
    "props": {
      "src": "ai2027/video/city_hyperlapse.mp4",
      "startSec": 4.0,
      "wash": "crimson",
      "bareWord": {
        "text": "50\u00d7 SPEED",
        "size": 152,
        "color": "#EF4444",
        "serif": false
      }
    }
  },
  {
    "id": "v7_142",
    "startFrame": 21429,
    "endFrame": 21544,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_143",
    "startFrame": 21544,
    "endFrame": 21660,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_144",
    "startFrame": 21660,
    "endFrame": 21816,
    "kind": "title",
    "props": {
      "main": "BLIND SPOT",
      "sub": "50 : 1 HUMAN SPEED LIMIT",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v7_145",
    "startFrame": 21816,
    "endFrame": 21972,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_146",
    "startFrame": 21972,
    "endFrame": 22090,
    "kind": "video",
    "props": {
      "src": "ai2027/video/control_room_screens.mp4",
      "startSec": 3.0,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_147",
    "startFrame": 22090,
    "endFrame": 22208,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_148",
    "startFrame": 22208,
    "endFrame": 22326,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "wash": "cool"
    }
  },
  {
    "id": "v7_149",
    "startFrame": 22326,
    "endFrame": 22482,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_exec_meeting_4k.mp4",
      "startSec": 0.6,
      "wash": "dark"
    }
  },
  {
    "id": "v7_150",
    "startFrame": 22482,
    "endFrame": 22639,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_151",
    "startFrame": 22639,
    "endFrame": 22795,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_152",
    "startFrame": 22795,
    "endFrame": 22920,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 0.5,
      "bareWord": {
        "text": "NO BLINKING",
        "size": 124,
        "serif": false
      }
    }
  },
  {
    "id": "v7_153",
    "startFrame": 22920,
    "endFrame": 23044,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmers_typing.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_154",
    "startFrame": 23044,
    "endFrame": 23281,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v7_sb_05_trump.mp4",
      "isSoundbite": true,
      "sbSpeaker": "Donald Trump \u00b7 U.S. President",
      "sbSource": "COURTESY: WHITE HOUSE ARCHIVE"
    }
  },
  {
    "id": "v7_155",
    "startFrame": 23281,
    "endFrame": 23284,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_156",
    "startFrame": 23284,
    "endFrame": 23391,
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
    "id": "v7_157",
    "startFrame": 23391,
    "endFrame": 23498,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 3.2,
      "wash": "dark"
    }
  },
  {
    "id": "v7_158",
    "startFrame": 23498,
    "endFrame": 23651,
    "kind": "video",
    "props": {
      "src": "ai2027/video/earth_orbit_4k.mp4",
      "startSec": 2.0,
      "bareWord": {
        "text": "ENDING 1 \u00b7 BRAKES",
        "size": 106,
        "color": "#22C55E"
      }
    }
  },
  {
    "id": "v7_159",
    "startFrame": 23651,
    "endFrame": 23804,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_160",
    "startFrame": 23804,
    "endFrame": 23957,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_161",
    "startFrame": 23957,
    "endFrame": 24084,
    "kind": "video",
    "props": {
      "src": "ai2027/video/nuclear_plant_aerial.mp4",
      "startSec": 0.8,
      "wash": "crimson",
      "bareWord": {
        "text": "ENDING 2 \u00b7 RACE",
        "size": 106,
        "color": "#F87171"
      }
    }
  },
  {
    "id": "v7_162",
    "startFrame": 24084,
    "endFrame": 24211,
    "kind": "video",
    "props": {
      "src": "ai2027/video/fast_typing.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_163",
    "startFrame": 24211,
    "endFrame": 24338,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_164",
    "startFrame": 24338,
    "endFrame": 24493,
    "kind": "title",
    "props": {
      "main": "2030",
      "sub": "LOSS OF CONTROL",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v7_165",
    "startFrame": 24493,
    "endFrame": 24648,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_166",
    "startFrame": 24648,
    "endFrame": 24880,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_04_sam_altman.mp4",
      "isSoundbite": true,
      "sbSpeaker": "Sam Altman \u00b7 OpenAI CEO",
      "sbSource": "COURTESY: C-SPAN / U.S. SENATE"
    }
  },
  {
    "id": "v7_167",
    "startFrame": 24880,
    "endFrame": 24898,
    "kind": "title",
    "props": {
      "main": "2030",
      "sub": "LOSS OF CONTROL",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v7_168",
    "startFrame": 24898,
    "endFrame": 25034,
    "kind": "title",
    "props": {
      "main": "FACT-CHECK",
      "numeral": "26",
      "sub": "HOW WELL IS AI 2027 TRACKING?",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v7_169",
    "startFrame": 25034,
    "endFrame": 25169,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_170",
    "startFrame": 25169,
    "endFrame": 25305,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_171",
    "startFrame": 25305,
    "endFrame": 25441,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_172",
    "startFrame": 25441,
    "endFrame": 25601,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 0.6,
      "wash": "dark"
    }
  },
  {
    "id": "v7_173",
    "startFrame": 25601,
    "endFrame": 25708,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_broker_4k.mp4",
      "startSec": 0.6,
      "bareWord": {
        "text": "3 MISSES",
        "size": 134,
        "color": "#EF4444",
        "serif": false
      }
    }
  },
  {
    "id": "v7_174",
    "startFrame": 25708,
    "endFrame": 25815,
    "kind": "video",
    "props": {
      "src": "ai2027/video/tbilisi_street_life.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_175",
    "startFrame": 25815,
    "endFrame": 25948,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 0,
      "videoSrc": "ai2027/video/v6_stock_market_ui.mp4"
    }
  },
  {
    "id": "v7_176",
    "startFrame": 25948,
    "endFrame": 26080,
    "kind": "video",
    "props": {
      "src": "ai2027/video/scooter_street.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_177",
    "startFrame": 26080,
    "endFrame": 26196,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 1,
      "videoSrc": "ai2027/video/capitol_dome.mp4"
    }
  },
  {
    "id": "v7_178",
    "startFrame": 26196,
    "endFrame": 26312,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_phone_scroll_real.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_179",
    "startFrame": 26312,
    "endFrame": 26444,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_beijing_cbd_drone.mp4"
    }
  },
  {
    "id": "v7_180",
    "startFrame": 26444,
    "endFrame": 26576,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_181",
    "startFrame": 26576,
    "endFrame": 26708,
    "kind": "fc_split",
    "props": {
      "mode": "miss",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_beijing_cbd_drone.mp4"
    }
  },
  {
    "id": "v7_182",
    "startFrame": 26708,
    "endFrame": 26833,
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
    "id": "v7_183",
    "startFrame": 26833,
    "endFrame": 26958,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_184",
    "startFrame": 26958,
    "endFrame": 27083,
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
    "id": "v7_185",
    "startFrame": 27083,
    "endFrame": 27209,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_186",
    "startFrame": 27209,
    "endFrame": 27334,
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
    "id": "v7_187",
    "startFrame": 27334,
    "endFrame": 27459,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_188",
    "startFrame": 27459,
    "endFrame": 27565,
    "kind": "title",
    "props": {
      "main": "ON CUE",
      "sub": "WHAT ACTUALLY HIT",
      "accent": "#22C55E"
    }
  },
  {
    "id": "v7_189",
    "startFrame": 27565,
    "endFrame": 27670,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_190",
    "startFrame": 27670,
    "endFrame": 27808,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 0,
      "videoSrc": "ai2027/video/v6_claude_coding.mp4"
    }
  },
  {
    "id": "v7_191",
    "startFrame": 27808,
    "endFrame": 27945,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_192",
    "startFrame": 27945,
    "endFrame": 28061,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 1,
      "videoSrc": "ai2027/video/v6_power_lines_clean.mp4"
    }
  },
  {
    "id": "v7_193",
    "startFrame": 28061,
    "endFrame": 28177,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_194",
    "startFrame": 28177,
    "endFrame": 28293,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 1,
      "videoSrc": "ai2027/video/v6_power_lines_clean.mp4"
    }
  },
  {
    "id": "v7_195",
    "startFrame": 28293,
    "endFrame": 28431,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_stock_nasdaq_board.mp4"
    }
  },
  {
    "id": "v7_196",
    "startFrame": 28431,
    "endFrame": 28570,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_197",
    "startFrame": 28570,
    "endFrame": 28708,
    "kind": "fc_split",
    "props": {
      "mode": "hit",
      "idx": 2,
      "videoSrc": "ai2027/video/v6_stock_nasdaq_board.mp4"
    }
  },
  {
    "id": "v7_198",
    "startFrame": 28708,
    "endFrame": 28826,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_trader_monitors.mp4",
      "startSec": 0.8,
      "bareWord": {
        "text": "70\u201390% PACE",
        "size": 144,
        "color": "#22C55E",
        "serif": false
      }
    }
  },
  {
    "id": "v7_199",
    "startFrame": 28826,
    "endFrame": 28944,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "wash": "cool"
    }
  },
  {
    "id": "v7_200",
    "startFrame": 28944,
    "endFrame": 29062,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_201",
    "startFrame": 29062,
    "endFrame": 29176,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_server_racks_dark.mp4",
      "startSec": 0.2,
      "wash": "crimson",
      "bareWord": {
        "text": "CALLBACK \u00b7 0:00",
        "size": 84,
        "color": "#F87171",
        "serif": false,
        "position": "top-left"
      }
    }
  },
  {
    "id": "v7_202",
    "startFrame": 29176,
    "endFrame": 29290,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_203",
    "startFrame": 29290,
    "endFrame": 29431,
    "kind": "radar",
    "props": {
      "activePin": 0
    }
  },
  {
    "id": "v7_204",
    "startFrame": 29431,
    "endFrame": 29572,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmers_typing.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_205",
    "startFrame": 29572,
    "endFrame": 29711,
    "kind": "radar",
    "props": {
      "activePin": 1
    }
  },
  {
    "id": "v7_206",
    "startFrame": 29711,
    "endFrame": 29851,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 3.2,
      "wash": "dark"
    }
  },
  {
    "id": "v7_207",
    "startFrame": 29851,
    "endFrame": 29995,
    "kind": "radar",
    "props": {
      "activePin": 3
    }
  },
  {
    "id": "v7_208",
    "startFrame": 29995,
    "endFrame": 30133,
    "kind": "video",
    "props": {
      "src": "ai2027/video/capitol_senate_remarks.mp4",
      "startSec": 0.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_209",
    "startFrame": 30133,
    "endFrame": 30272,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_diverse.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_210",
    "startFrame": 30272,
    "endFrame": 30411,
    "kind": "video",
    "props": {
      "src": "ai2027/video/typing_keyboard.mp4",
      "startSec": 4.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_211",
    "startFrame": 30411,
    "endFrame": 30537,
    "kind": "video",
    "props": {
      "src": "ai2027/video/robot_ur5e_lab.mp4",
      "startSec": 1.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_212",
    "startFrame": 30537,
    "endFrame": 30662,
    "kind": "video",
    "props": {
      "src": "ai2027/video/fast_typing.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_213",
    "startFrame": 30662,
    "endFrame": 30788,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_datacenter_clean1.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_214",
    "startFrame": 30788,
    "endFrame": 30914,
    "kind": "video",
    "props": {
      "src": "ai2027/video/datacenter_corridor.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_215",
    "startFrame": 30914,
    "endFrame": 31026,
    "kind": "video",
    "props": {
      "src": "ai2027/video/autonomous_robot_arm.mp4",
      "startSec": 1.0,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_216",
    "startFrame": 31026,
    "endFrame": 31360,
    "kind": "video",
    "props": {
      "src": "ai2027/video/sb_06_control_hearing.mp4",
      "isSoundbite": true,
      "sbSpeaker": "Sen. Josh Hawley \u00b7 U.S. Senate Hearing",
      "sbSource": "COURTESY: C-SPAN / U.S. SENATE"
    }
  },
  {
    "id": "v7_217",
    "startFrame": 31360,
    "endFrame": 31509,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_office_dev_4k.mp4",
      "startSec": 0.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_218",
    "startFrame": 31509,
    "endFrame": 31659,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_amazon_supercomp.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_219",
    "startFrame": 31659,
    "endFrame": 31808,
    "kind": "video",
    "props": {
      "src": "ai2027/video/supercomputer_hall.mp4",
      "startSec": 4.2,
      "wash": "cool"
    }
  },
  {
    "id": "v7_220",
    "startFrame": 31808,
    "endFrame": 31936,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_highschool_study.mp4",
      "startSec": 0.2
    }
  },
  {
    "id": "v7_221",
    "startFrame": 31936,
    "endFrame": 32063,
    "kind": "video",
    "props": {
      "src": "ai2027/video/terminal_count_sim.mp4",
      "startSec": 4.5,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_222",
    "startFrame": 32063,
    "endFrame": 32242,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_students_study.mp4",
      "startSec": 0.5
    }
  },
  {
    "id": "v7_223",
    "startFrame": 32242,
    "endFrame": 32389,
    "kind": "wharton_chart",
    "props": {
      "stage": "drop"
    }
  },
  {
    "id": "v7_224",
    "startFrame": 32389,
    "endFrame": 32537,
    "kind": "video",
    "props": {
      "src": "ai2027/video/tbilisi_street_life.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_225",
    "startFrame": 32537,
    "endFrame": 32663,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_ucla_campus.mp4",
      "startSec": 0.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_226",
    "startFrame": 32663,
    "endFrame": 32789,
    "kind": "video",
    "props": {
      "src": "ai2027/video/scooter_street.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_227",
    "startFrame": 32789,
    "endFrame": 32912,
    "kind": "title",
    "props": {
      "main": "-17%",
      "sub": "WORSE THAN NO AI AT ALL",
      "accent": "#E11D48"
    }
  },
  {
    "id": "v7_228",
    "startFrame": 32912,
    "endFrame": 33034,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_phone_scroll_real.mp4",
      "startSec": 1.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_229",
    "startFrame": 33034,
    "endFrame": 33157,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_intel_cleanroom.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_230",
    "startFrame": 33157,
    "endFrame": 33326,
    "kind": "video",
    "props": {
      "src": "ai2027/video/flow_a1_12_kids_learning.mp4",
      "startSec": 0.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_231",
    "startFrame": 33326,
    "endFrame": 33494,
    "kind": "video",
    "props": {
      "src": "ai2027/video/laser_cleanroom.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_232",
    "startFrame": 33494,
    "endFrame": 33646,
    "kind": "video",
    "props": {
      "src": "ai2027/video/microscope_biology.mp4",
      "startSec": 1.0,
      "wash": "cool"
    }
  },
  {
    "id": "v7_233",
    "startFrame": 33646,
    "endFrame": 33797,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_satellite_tech.mp4",
      "startSec": 4.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_234",
    "startFrame": 33797,
    "endFrame": 33961,
    "kind": "wharton_chart",
    "props": {
      "stage": "coach"
    }
  },
  {
    "id": "v7_235",
    "startFrame": 33961,
    "endFrame": 34124,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 3.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_236",
    "startFrame": 34124,
    "endFrame": 34264,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_biz_presentation.mp4",
      "startSec": 0.6,
      "wash": "dark"
    }
  },
  {
    "id": "v7_237",
    "startFrame": 34264,
    "endFrame": 34403,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_wallst_aerial.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_238",
    "startFrame": 34403,
    "endFrame": 34543,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_citadel_clean.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_239",
    "startFrame": 34543,
    "endFrame": 34682,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_stock_market_ui.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_240",
    "startFrame": 34682,
    "endFrame": 34822,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_power_lines_clean.mp4",
      "startSec": 3.8,
      "wash": "dark"
    }
  },
  {
    "id": "v7_241",
    "startFrame": 34822,
    "endFrame": 34954,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_grocery_checkout.mp4",
      "startSec": 0.8
    }
  },
  {
    "id": "v7_242",
    "startFrame": 34954,
    "endFrame": 35129,
    "kind": "video",
    "props": {
      "src": "ai2027/video/starlink_night_sky.mp4",
      "startSec": 1.0
    }
  },
  {
    "id": "v7_243",
    "startFrame": 35129,
    "endFrame": 35261,
    "kind": "video",
    "props": {
      "src": "ai2027/video/power_plant_grid.mp4",
      "startSec": 0.8,
      "wash": "crimson"
    }
  },
  {
    "id": "v7_244",
    "startFrame": 35261,
    "endFrame": 35381,
    "kind": "video",
    "props": {
      "src": "ai2027/video/cleanroom_aerospace.mp4",
      "startSec": 0.8
    }
  },
  {
    "id": "v7_245",
    "startFrame": 35381,
    "endFrame": 35501,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_capitol_clean.mp4",
      "startSec": 3.5,
      "wash": "cool"
    }
  },
  {
    "id": "v7_246",
    "startFrame": 35501,
    "endFrame": 35621,
    "kind": "video",
    "props": {
      "src": "ai2027/video/factory_assembly_line.mp4",
      "startSec": 0.8
    }
  },
  {
    "id": "v7_247",
    "startFrame": 35621,
    "endFrame": 35741,
    "kind": "video",
    "props": {
      "src": "ai2027/video/medical_robotics_lab.mp4",
      "startSec": 0.8
    }
  },
  {
    "id": "v7_248",
    "startFrame": 35741,
    "endFrame": 35861,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_newsroom_live.mp4",
      "startSec": 0.8
    }
  },
  {
    "id": "v7_249",
    "startFrame": 35861,
    "endFrame": 35968,
    "kind": "video",
    "props": {
      "src": "ai2027/video/semiconductor_silicon.mp4",
      "startSec": 0.8
    }
  },
  {
    "id": "v7_250",
    "startFrame": 35968,
    "endFrame": 36074,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_coding_4k_clean.mp4",
      "startSec": 3.5,
      "wash": "dark"
    }
  },
  {
    "id": "v7_251",
    "startFrame": 36074,
    "endFrame": 36194,
    "kind": "title",
    "props": {
      "main": "$380M",
      "sub": "ONE MACHINE \u00b7 ONE FACTORY",
      "accent": "#F59E0B"
    }
  },
  {
    "id": "v7_252",
    "startFrame": 36194,
    "endFrame": 36314,
    "kind": "video",
    "props": {
      "src": "ai2027/video/solar_energy_farm.mp4",
      "startSec": 1.0
    }
  },
  {
    "id": "v7_253",
    "startFrame": 36314,
    "endFrame": 36418,
    "kind": "video",
    "props": {
      "src": "ai2027/video/wind_turbine.mp4",
      "startSec": 1.0
    }
  },
  {
    "id": "v7_254",
    "startFrame": 36418,
    "endFrame": 36522,
    "kind": "video",
    "props": {
      "src": "ai2027/video/v6_programmer_dark.mp4",
      "startSec": 3.8,
      "wash": "cool"
    }
  },
  {
    "id": "v7_255",
    "startFrame": 36522,
    "endFrame": 36654,
    "kind": "euv_end",
    "props": {}
  },
  {
    "id": "v7_256",
    "startFrame": 36654,
    "endFrame": 36786,
    "kind": "video",
    "props": {
      "src": "ai2027/video/semiconductor_silicon.mp4",
      "startSec": 3.0,
      "wash": "dark"
    }
  },
  {
    "id": "v7_257",
    "startFrame": 36786,
    "endFrame": 37244,
    "kind": "euv_end",
    "props": {}
  }
];

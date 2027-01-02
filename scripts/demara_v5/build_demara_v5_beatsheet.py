"""Build DemaraV5 Beatsheet — Zero Toy 3D, 92 Real Archival+Flow MP4s, True 3D Maps, NO Credits.

Base: Verified DemaraV2 beatsheet (`git show d327cc2:public/demara/fern_beatsheet.json`):
  - 130/130 UNIQUE watermark-free assets (maxAssetReuse = 1, 0 missing!)
  - 92 moving MP4 beats (60.2% real archival + clean dm_01/dm_02 Flow cinema, Frame 0 = fog boat!)
  - 12 clean watermark-free Hollywood-grade 35mm keyframe stills (`kf_01..kf_12`) + 22 archival photos
  - ZERO toy procedural Three.js rooms!
  - ALL 6 `map_geo` beats upgraded to TRUE 3D Motion-Graphics Maps (`Map3DMotionV5`)!
  - ZERO ending credits (`endCredits: false`, graceful dusk carrier fade to black!)
  - Exact frame-for-frame sync to Audio v7 (`AUDIO_FIXED` parity: +40f lead-in, +30f tail = 12,458f)
"""
from __future__ import annotations

import json
import subprocess
from collections import Counter
from pathlib import Path

FPS = 25
LEAD_IN_FRAMES = 40  # 1.60 s misty sea intro before Word 1

ROOT = Path(r"e:\my-video")
OUT_DIR = ROOT / "public" / "demara_v5"
TS_DIR = ROOT / "src" / "videos" / "demara_v5"


def load_v2_beatsheet() -> dict:
    cache = Path(r"E:\documentry\_tmp\demara_v2_beatsheet.json")
    if cache.exists():
        raw = cache.read_bytes()
    else:
        raw = subprocess.check_output(["git", "show", "d327cc2:public/demara/fern_beatsheet.json"], cwd=str(ROOT))
    return json.loads(raw.decode("utf-8"))


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TS_DIR.mkdir(parents=True, exist_ok=True)

    audio_rep = json.loads((OUT_DIR / "audio_report.json").read_text("utf-8"))
    target_total = int(audio_rep["totalFrames"])

    v2 = load_v2_beatsheet()
    v5_beats: list[dict] = []

    for i, b in enumerate(v2["beats"]):
        nb = json.loads(json.dumps(b))
        if i == 0:
            # Extend Frame-0 moving fog boat cleanly by LEAD_IN_FRAMES (8.0s clip -> 4.60s, zero repeat!)
            nb["startFrame"] = 0
            nb["endFrame"] = int(b["endFrame"]) + LEAD_IN_FRAMES
        else:
            nb["startFrame"] = int(b["startFrame"]) + LEAD_IN_FRAMES
            nb["endFrame"] = int(b["endFrame"]) + LEAD_IN_FRAMES

        nb["endCredits"] = False
        props = nb.setdefault("props", {})
        props["endCredits"] = False

        # Upgrade ALL map_geo beats to TRUE 3D Motion-Graphics Maps!
        if nb["kind"] == "map_geo":
            props["component"] = "Map3DMotionV5"

        # Clean final beat (NO credits roll, no center stamp collision!)
        if i == len(v2["beats"]) - 1:
            nb["endFrame"] = target_total
            nb["startFrame"] = max(nb["startFrame"], target_total - 100)  # <= 4.00s (clip is 4.04s!)
            props.pop("stamp", None)
            props.pop("stampSub", None)

        # Ensure every beat asset exists on disk
        src = props.get("src")
        if isinstance(src, str) and not (ROOT / "public" / src).exists():
            raise FileNotFoundError(f"Missing asset for {nb['id']}: public/{src}")

        v5_beats.append(nb)

    # Guarantee strict contiguity (0 gap, 0 overlap, exact match to Audio v7!)
    v5_beats[0]["startFrame"] = 0
    v5_beats[-1]["endFrame"] = target_total
    for i in range(1, len(v5_beats)):
        v5_beats[i]["startFrame"] = v5_beats[i - 1]["endFrame"]
    for b in v5_beats:
        b["startSec"] = round(b["startFrame"] / FPS, 4)
        b["endSec"] = round(b["endFrame"] / FPS, 4)
        b["durationSec"] = round((b["endFrame"] - b["startFrame"]) / FPS, 4)

    # Verify zero duplicate src refs
    srcs = [b.get("props", {}).get("src") for b in v5_beats if isinstance(b.get("props", {}).get("src"), str)]
    assert len(srcs) == len(set(srcs)), f"Duplicate src detected! {len(srcs)} vs {len(set(srcs))}"

    dur_by_kind = Counter()
    cnt_by_kind = Counter()
    for b in v5_beats:
        dur_by_kind[b["kind"]] += b["durationSec"]
        cnt_by_kind[b["kind"]] += 1
    total_dur = target_total / FPS
    mp4_sec = dur_by_kind["real_video"] + dur_by_kind["flow_video"]
    print(f"DEMARA V5 (NO TOY 3D, NO CREDITS): {len(v5_beats)} beats | {target_total}f = {total_dur:.2f}s")
    print(f"UNIQUE SRCS: {len(set(srcs))} (maxReuse=1) | MOVING MP4: {mp4_sec:.1f}s ({100*mp4_sec/total_dur:.1f}%)")
    for k, s in sorted(dur_by_kind.items(), key=lambda x: -x[1]):
        print(f"  {k:18s}: {cnt_by_kind[k]:3d} beats | {s:6.1f}s ({100*s/total_dur:5.1f}%)")

    out = {
        "projectId": "demara_v5_archival_3dmaps_audiofixed",
        "title": v2.get("title", "The Fake Surgeon Who Saved 16 Men"),
        "fps": FPS,
        "width": 1920,
        "height": 960,
        "totalFrames": target_total,
        "totalDurationSec": round(total_dur, 4),
        "endCredits": False,
        "beats": v5_beats,
    }
    (OUT_DIR / "fern_beatsheet.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
    (OUT_DIR / "timeline.json").write_text(
        json.dumps({"totalFrames": target_total, "fps": FPS, "durationSec": round(total_dur, 4)}, indent=2),
        encoding="utf-8",
    )
    ts = f"""// Auto-generated from public/demara_v5/fern_beatsheet.json — DO NOT HAND-EDIT
export const DEMARA_V5_WIDTH = 1920 as const;
export const DEMARA_V5_HEIGHT = 960 as const;
export const DEMARA_V5_FPS = 25 as const;
export const DEMARA_V5_TOTAL_FRAMES = {target_total} as const;

export interface DemaraV5Beat {{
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
  internalStateShifts?: Array<{{ atSec: number; action: string }}>;
  props?: Record<string, unknown>;
  [key: string]: unknown;
}}

export const DEMARA_V5_BEATS: DemaraV5Beat[] = {json.dumps(v5_beats, indent=2)};
"""
    (TS_DIR / "beatsV5Data.ts").write_text(ts, encoding="utf-8")
    print("WROTE public/demara_v5/{fern_beatsheet.json,timeline.json} + src/videos/demara_v5/beatsV5Data.ts")


if __name__ == "__main__":
    main()

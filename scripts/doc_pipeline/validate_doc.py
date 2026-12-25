#!/usr/bin/env python3
"""
Automated Pre-Render Documentary Validation Gate (Nitish-Rajput 60 fps standard).

Usage:
  python scripts/doc_pipeline/validate_doc.py \
    --composition KnightCapitalDoc \
    --slug knight \
    [--vo-tight knight-short/audio/stem_voice_tight.wav] \
    [--stills-frames auto] \
    [--skip-stills]
"""

import argparse
import json
import math
import os
import re
import subprocess
import sys
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw


def npx_cmd() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def ffprobe_wav(wav_path: str) -> Dict[str, Any]:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "a:0",
            "-show_entries",
            "stream=sample_rate,channels,codec_name:format=duration",
            "-of",
            "json",
            wav_path,
        ],
        text=True,
    )
    data = json.loads(out)
    stream = data["streams"][0]
    fmt = data["format"]
    return {
        "durationSec": float(fmt["duration"]),
        "sampleRate": int(stream["sample_rate"]),
        "channels": int(stream["channels"]),
        "codec": stream["codec_name"],
    }


def parse_ebur128(wav_path: str) -> Dict[str, float]:
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", wav_path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    summary = proc.stderr.split("Summary:")[-1] if "Summary:" in proc.stderr else proc.stderr

    def _grab(pattern: str, default: float = 0.0) -> float:
        m = re.search(pattern, summary)
        return float(m.group(1)) if m else default

    return {
        "integratedLufs": _grab(r"I:\s*([-+]?\d+(?:\.\d+)?)\s*LUFS"),
        "lraLu": _grab(r"LRA:\s*([-+]?\d+(?:\.\d+)?)\s*LU"),
        "truePeakDbfs": _grab(r"Peak:\s*([-+]?\d+(?:\.\d+)?)\s*dBFS"),
    }


def parse_silencedetect(wav_path: str, noise_db: float = -40.0, min_dur: float = 0.25) -> List[Dict[str, float]]:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            wav_path,
            "-af",
            f"silencedetect=noise={noise_db}dB:d={min_dur}",
            "-f",
            "null",
            "-",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    spans: List[Dict[str, float]] = []
    cur_start: Optional[float] = None
    for line in proc.stderr.splitlines():
        m_s = re.search(r"silence_start:\s*([-+]?\d+(?:\.\d+)?)", line)
        if m_s:
            cur_start = float(m_s.group(1))
            continue
        m_e = re.search(r"silence_end:\s*([-+]?\d+(?:\.\d+)?)\s*\|\s*silence_duration:\s*([-+]?\d+(?:\.\d+)?)", line)
        if m_e:
            end_v = float(m_e.group(1))
            dur_v = float(m_e.group(2))
            start_v = cur_start if cur_start is not None else max(0.0, end_v - dur_v)
            spans.append({"startSec": round(start_v, 4), "endSec": round(end_v, 4), "durationSec": round(dur_v, 4)})
            cur_start = None
    return spans


def check_timeline_and_assets(slug: str) -> List[str]:
    errors: List[str] = []
    tl_path = os.path.join("public", slug, "timeline.json")
    mix_path = os.path.join("public", slug, "mix.wav")

    if not os.path.isfile(tl_path):
        return [f"Missing timeline.json at {tl_path}"]
    if not os.path.isfile(mix_path):
        return [f"Missing mix.wav at {mix_path}"]

    with open(tl_path, "r", encoding="utf-8") as f:
        tl = json.load(f)

    if tl.get("fps") != 60:
        errors.append(f"timeline.json fps must be 60, got {tl.get('fps')}")
    if tl.get("sampleRate") != 48000:
        errors.append(f"timeline.json sampleRate must be 48000, got {tl.get('sampleRate')}")

    total_frames = int(tl.get("totalFrames", 0))
    beats = tl.get("beats", [])
    if not beats:
        errors.append("timeline.json has no beats")
    else:
        if beats[0].get("startFrame") != 0:
            errors.append(f"beats[0].startFrame must be 0, got {beats[0].get('startFrame')}")
        for i, b in enumerate(beats):
            sf = b.get("startFrame")
            ef = b.get("endFrame")
            if not isinstance(sf, int) or not isinstance(ef, int) or ef <= sf:
                errors.append(f"Beat {b.get('id', i)} has invalid frame span {sf}..{ef}")
            if i > 0 and sf != beats[i - 1].get("endFrame"):
                errors.append(
                    f"Non-contiguous beat boundary before '{b.get('id', i)}': prev end {beats[i-1].get('endFrame')} != {sf}"
                )
            vsf = b.get("voiceStartFrame", -1)
            vef = b.get("voiceEndFrame", -1)
            if vsf < sf or vef > ef or vef < vsf:
                errors.append(f"Beat {b.get('id', i)} voice frames {vsf}..{vef} outside beat {sf}..{ef}")
        if beats[-1].get("endFrame") != total_frames:
            errors.append(f"Last beat endFrame {beats[-1].get('endFrame')} != totalFrames {total_frames}")

    probe = ffprobe_wav(mix_path)
    expected_frames = math.ceil(probe["durationSec"] * 60)
    if abs(total_frames - expected_frames) > 1:
        errors.append(f"timeline totalFrames {total_frames} mismatches ffprobe ceil(dur*60)={expected_frames}")

    # Verify both staticFile("...") and literal "<slug>/..." prop references in src/videos/<slug>/
    video_dir = os.path.join("src", "videos", slug)
    if not os.path.isdir(video_dir):
        errors.append(f"Composition source directory not found: {video_dir}")
    else:
        static_pattern = re.compile(r'staticFile\(\s*["\']([^"\']+)["\']\s*\)')
        prop_pattern = re.compile(rf'["\']({re.escape(slug)}/[^"\']+)["\']')
        referenced: List[Tuple[str, str]] = []
        seen_refs = set()
        for root, _, files in os.walk(video_dir):
            for fn in files:
                if fn.endswith((".ts", ".tsx")):
                    fp = os.path.join(root, fn)
                    with open(fp, "r", encoding="utf-8") as f:
                        txt = f.read()
                    for pat in (static_pattern, prop_pattern):
                        for m in pat.finditer(txt):
                            rel_asset = m.group(1)
                            if (fp, rel_asset) not in seen_refs:
                                seen_refs.add((fp, rel_asset))
                                referenced.append((fp, rel_asset))
        for fp, rel_asset in referenced:
            pub_file = os.path.join("public", rel_asset)
            if not os.path.isfile(pub_file) or os.path.getsize(pub_file) == 0:
                errors.append(f"Missing or empty asset '{rel_asset}' referenced in {fp}")

    return errors


def check_audio(slug: str, vo_tight_arg: Optional[str]) -> List[str]:
    errors: List[str] = []
    mix_path = os.path.join("public", slug, "mix.wav")
    report_path = os.path.join("public", slug, "audio_report.json")

    if not os.path.isfile(mix_path):
        return [f"Missing mix.wav at {mix_path}"]
    if not os.path.isfile(report_path):
        errors.append(f"Missing audio_report.json at {report_path}")
    else:
        with open(report_path, "r", encoding="utf-8") as f:
            rep = json.load(f)
        if rep.get("passed") is not True:
            errors.append(f"audio_report.json passed != true ({rep.get('passed')})")

    probe = ffprobe_wav(mix_path)
    if probe["sampleRate"] != 48000 or probe["channels"] != 2:
        errors.append(f"mix.wav must be 48kHz stereo, got {probe['sampleRate']}Hz {probe['channels']}ch")

    ebur = parse_ebur128(mix_path)
    if not (-17.5 <= ebur["integratedLufs"] <= -14.0):
        errors.append(f"mix.wav LUFS {ebur['integratedLufs']:.2f} outside [-17.5, -14.0]")
    if ebur["truePeakDbfs"] > -1.0:
        errors.append(f"mix.wav TruePeak {ebur['truePeakDbfs']:.2f} dBFS > -1.0 dBFS")

    mix_sil = parse_silencedetect(mix_path, noise_db=-40.0, min_dur=0.25)
    if mix_sil:
        errors.append(f"mix.wav has {len(mix_sil)} silence spans > 0.25s at -40dB: {mix_sil}")

    vo_path = vo_tight_arg or os.path.join(f"{slug}-short", "audio", "stem_voice_tight.wav")
    if vo_tight_arg and not os.path.isfile(vo_path):
        errors.append(f"Specified --vo-tight not found: {vo_path}")
    elif os.path.isfile(vo_path):
        vo_sil = parse_silencedetect(vo_path, noise_db=-40.0, min_dur=0.25)
        if vo_sil:
            errors.append(f"VO tight ({vo_path}) has {len(vo_sil)} silence spans > 0.25s at -40dB: {vo_sil}")
        print(f"  [audio] vo_tight={vo_path} silences(>0.25s)={len(vo_sil)}")
    else:
        print(f"  [audio] vo_tight={vo_path} not present locally (skipped; untracked intermediate)")

    print(
        f"  [audio] mix={mix_path} I={ebur['integratedLufs']:.1f} LUFS LRA={ebur['lraLu']:.1f} LU "
        f"TP={ebur['truePeakDbfs']:.2f} dBFS silences(>0.25s)={len(mix_sil)}"
    )
    return errors


def check_ts_and_eslint(slug: str) -> List[str]:
    errors: List[str] = []
    npx = npx_cmd()

    print("  [tsc] Running tsc --noEmit...")
    r_tsc = subprocess.run([npx, "tsc", "--noEmit"])
    if r_tsc.returncode != 0:
        errors.append(f"tsc --noEmit failed with exit code {r_tsc.returncode}")

    eslint_targets = ["src/lib/nitish-doc", f"src/videos/{slug}", "src/Root.tsx"]
    existing_targets = [t for t in eslint_targets if os.path.exists(t)]
    if len(existing_targets) < len(eslint_targets):
        missing = [t for t in eslint_targets if not os.path.exists(t)]
        errors.append(f"Missing ESLint targets: {missing}")
    else:
        print(f"  [eslint] Running eslint on {' '.join(existing_targets)}...")
        r_lint = subprocess.run([npx, "eslint", *existing_targets])
        if r_lint.returncode != 0:
            errors.append(f"eslint failed with exit code {r_lint.returncode}")

    return errors


def check_stills_and_contact_sheet(comp: str, slug: str, frames_arg: str) -> List[str]:
    errors: List[str] = []
    stills_dir = os.path.join("out", slug, "stills")
    manifest_path = os.path.join("out", slug, "stills_manifest.json")

    cmd = [
        "node",
        "scripts/doc_pipeline/render_stills.mjs",
        "--composition",
        comp,
        "--slug",
        slug,
        "--frames",
        frames_arg,
        "--out-dir",
        stills_dir,
        "--scale",
        "0.5",
        "--manifest-out",
        manifest_path,
    ]
    print(f"  [stills] Running {' '.join(cmd)}...")
    r_stills = subprocess.run(cmd)
    if r_stills.returncode != 0:
        return [f"render_stills.mjs failed with exit code {r_stills.returncode}"]

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    stills = manifest.get("stills", [])
    if frames_arg == "auto" and not (18 <= len(stills) <= 26):
        errors.append(f"Expected 18-26 auto stills, got {len(stills)}")

    tiles: List[Image.Image] = []
    for item in stills:
        p = item["path"]
        if not os.path.isfile(p):
            errors.append(f"Missing rendered still: {p}")
            continue
        img = Image.open(p).convert("RGB")
        arr = np.asarray(img, dtype=np.float32) / 255.0
        lum = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]

        std_lum = float(np.std(lum))
        p95_lum = float(np.percentile(lum, 95))
        mean_lum = float(np.mean(lum))
        local_contrast = float(
            np.mean(np.abs(np.diff(lum, axis=1))) + np.mean(np.abs(np.diff(lum, axis=0)))
        )

        status = "OK"
        reasons = []
        if std_lum <= 0.06:
            reasons.append(f"std(lum)={std_lum:.3f}<=0.06")
        if p95_lum <= 0.14:
            reasons.append(f"p95(lum)={p95_lum:.3f}<=0.14")
        if local_contrast <= 0.018:
            reasons.append(f"local_contrast={local_contrast:.4f}<=0.018")
        if not (0.10 <= mean_lum <= 0.78):
            reasons.append(f"mean(lum)={mean_lum:.3f} not in [0.10,0.78]")

        if reasons:
            status = "FAIL"
            errors.append(f"Still f{item['frame']} ({item['kind']}, {item['beatId']}) failed: {', '.join(reasons)}")

        print(
            f"    f{item['frame']:04d} [{item['kind']}] mean={mean_lum:.3f} std={std_lum:.3f} "
            f"p95={p95_lum:.3f} contrast={local_contrast:.4f} -> {status}"
        )

        # Build labeled contact sheet thumbnail (480x270)
        thumb = img.resize((480, 270), Image.Resampling.LANCZOS)
        draw = ImageDraw.Draw(thumb)
        label = f"f{item['frame']} ({item['sec']}s) {item['beatId']} [{item['kind']}]"
        draw.rectangle([4, 4, min(476, 10 + len(label) * 6), 24], fill=(10, 12, 16))
        draw.text((8, 8), label, fill=(240, 240, 240))
        tiles.append(thumb)

    if tiles:
        cols = 4
        rows = math.ceil(len(tiles) / cols)
        pad = 10
        tile_w, tile_h = 480, 270
        sheet = Image.new("RGB", (cols * tile_w + (cols + 1) * pad, rows * tile_h + (rows + 1) * pad), (17, 19, 24))
        for idx, tile in enumerate(tiles):
            r = idx // cols
            c = idx % cols
            sheet.paste(tile, (pad + c * (tile_w + pad), pad + r * (tile_h + pad)))
        sheet_path = os.path.join("out", slug, "contact_sheet.png")
        os.makedirs(os.path.dirname(sheet_path), exist_ok=True)
        sheet.save(sheet_path)
        print(f"  [stills] Contact sheet saved -> {sheet_path}")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Nitish-style 60fps Documentary Composition")
    parser.add_argument("--composition", required=True, help="Remotion composition ID (e.g. KnightCapitalDoc)")
    parser.add_argument("--slug", required=True, help="Composition slug (e.g. knight)")
    parser.add_argument("--vo-tight", help="Optional path to tightened VO stem wav")
    parser.add_argument("--stills-frames", default="auto", help="Comma-separated frame list or 'auto'")
    parser.add_argument("--skip-stills", action="store_true", help="Skip still rendering and contact-sheet gate")
    args = parser.parse_args()

    all_errors: List[str] = []

    print(f"=== Validating {args.composition} (slug={args.slug}) ===")
    print("1/4 Checking timeline.json & staticFile assets...")
    all_errors.extend(check_timeline_and_assets(args.slug))

    print("2/4 Checking mix.wav & tightened VO audio gates...")
    all_errors.extend(check_audio(args.slug, args.vo_tight))

    print("3/4 Checking TypeScript & ESLint...")
    all_errors.extend(check_ts_and_eslint(args.slug))

    if args.skip_stills:
        print("4/4 Skipping still extraction & contact-sheet check (--skip-stills).")
    else:
        print("4/4 Rendering keyframe & transition stills + contact sheet...")
        all_errors.extend(check_stills_and_contact_sheet(args.composition, args.slug, args.stills_frames))

    if all_errors:
        print("\nVALIDATION FAILED:")
        for e in all_errors:
            print(f"  - {e}")
        return 1

    print("\nVALIDATION PASSED: All checks succeeded.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

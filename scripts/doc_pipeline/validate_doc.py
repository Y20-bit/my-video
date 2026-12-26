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
import glob
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw


def npx_cmd() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def _natural_flac_sort_key(path: str) -> Tuple[int, str]:
    m = re.search(r"mix_p(\d+)\.flac$", os.path.basename(path))
    return (int(m.group(1)) if m else 0, os.path.basename(path))


def reconstruct_mix_from_flacs(slug: str, verify_only: bool = False) -> Tuple[bool, List[str]]:
    """
    Discover sorted public/<slug>/mix_p*.flac parts.
    If public/<slug>/mix.wav is missing (or verify_only=True), decode the FLAC
    parts at 48kHz stereo pcm_s16le, assert exact sample-count parity against
    audio_report.json::mixSampleCount (if present), and write mix.wav when missing.
    Returns (reconstructed_or_verified, errors).
    """
    errors: List[str] = []
    pub_dir = os.path.join("public", slug)
    mix_path = os.path.join(pub_dir, "mix.wav")
    flac_parts = sorted(glob.glob(os.path.join(pub_dir, "mix_p*.flac")), key=_natural_flac_sort_key)

    if not flac_parts:
        return False, errors

    need_write = not os.path.isfile(mix_path)
    if not need_write and not verify_only:
        return False, errors

    decoded_chunks: List[bytes] = []
    total_samples = 0
    for part in flac_parts:
        pcm_bytes = subprocess.check_output(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                part,
                "-f",
                "s16le",
                "-ar",
                "48000",
                "-ac",
                "2",
                "pipe:1",
            ]
        )
        if len(pcm_bytes) % 4 != 0:
            errors.append(f"FLAC part {part} decoded to non-frame-aligned byte length {len(pcm_bytes)}")
            return False, errors
        total_samples += len(pcm_bytes) // 4
        decoded_chunks.append(pcm_bytes)

    report_path = os.path.join(pub_dir, "audio_report.json")
    if os.path.isfile(report_path):
        with open(report_path, "r", encoding="utf-8") as f:
            rep = json.load(f)
        expected_samples = rep.get("mixSampleCount")
        if expected_samples is not None and int(expected_samples) != total_samples:
            errors.append(
                f"Split FLAC decoded sample count {total_samples} != audio_report.json::mixSampleCount {expected_samples}"
            )
            return False, errors

    if need_write:
        tmp_path = mix_path + ".tmp.wav"
        os.makedirs(pub_dir, exist_ok=True)
        with wave.open(tmp_path, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(48000)
            for chunk in decoded_chunks:
                w.writeframes(chunk)
        os.replace(tmp_path, mix_path)
        print(f"  [flac] Reconstructed {mix_path} from {len(flac_parts)} FLAC parts ({total_samples} samples)")
    else:
        with wave.open(mix_path, "rb") as w:
            wav_samples = w.getnframes()
        if wav_samples != total_samples:
            errors.append(
                f"Existing {mix_path} sample count {wav_samples} != split FLAC sample count {total_samples}"
            )
            return False, errors
        print(f"  [flac] Verified {len(flac_parts)} FLAC parts ({total_samples} samples)")

    return True, errors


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
        _, flac_errs = reconstruct_mix_from_flacs(slug)
        errors.extend(flac_errs)
    if not os.path.isfile(mix_path):
        errors.append(f"Missing mix.wav at {mix_path}")
        return errors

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


def check_audio(slug: str, vo_tight_arg: Optional[str], verify_flac: bool = False) -> List[str]:
    errors: List[str] = []
    mix_path = os.path.join("public", slug, "mix.wav")
    report_path = os.path.join("public", slug, "audio_report.json")

    if not os.path.isfile(mix_path) or verify_flac:
        _, flac_errs = reconstruct_mix_from_flacs(slug, verify_only=os.path.isfile(mix_path))
        errors.extend(flac_errs)

    if not os.path.isfile(mix_path):
        errors.append(f"Missing mix.wav at {mix_path}")
        return errors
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


def _render_contact_sheet_image(tiles: List[Image.Image], out_path: str) -> None:
    cols = 4
    rows = math.ceil(len(tiles) / cols)
    pad = 10
    tile_w, tile_h = 480, 270
    sheet = Image.new("RGB", (cols * tile_w + (cols + 1) * pad, rows * tile_h + (rows + 1) * pad), (17, 19, 24))
    for idx, tile in enumerate(tiles):
        r = idx // cols
        c = idx % cols
        sheet.paste(tile, (pad + c * (tile_w + pad), pad + r * (tile_h + pad)))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    sheet.save(out_path)


def check_stills_and_contact_sheet(
    comp: str, slug: str, frames_arg: str, max_stills: int = 0
) -> List[str]:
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
    if frames_arg == "auto" and max_stills > 0:
        cmd.extend(["--max-stills", str(max_stills)])
    print(f"  [stills] Running {' '.join(cmd)}...")
    r_stills = subprocess.run(cmd)
    if r_stills.returncode != 0:
        return [f"render_stills.mjs failed with exit code {r_stills.returncode}"]

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    stills = manifest.get("stills", [])
    if frames_arg == "auto":
        if max_stills > 0:
            if not (1 <= len(stills) <= max_stills):
                errors.append(f"Expected 1-{max_stills} downsampled stills, got {len(stills)}")
        elif not (18 <= len(stills) <= 26):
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
        out_root = os.path.join("out", slug)
        primary_sheet = os.path.join(out_root, "contact_sheet.png")
        if len(tiles) <= 24 or (max_stills <= 0 and len(tiles) <= 26):
            _render_contact_sheet_image(tiles, primary_sheet)
            print(f"  [stills] Contact sheet saved -> {primary_sheet}")
        else:
            per_sheet = 24
            num_sheets = math.ceil(len(tiles) / per_sheet)
            for s_idx in range(num_sheets):
                chunk_tiles = tiles[s_idx * per_sheet : (s_idx + 1) * per_sheet]
                page_path = os.path.join(out_root, f"contact_sheet_{s_idx + 1}.png")
                _render_contact_sheet_image(chunk_tiles, page_path)
                print(f"  [stills] Contact sheet page {s_idx + 1}/{num_sheets} saved -> {page_path}")
            shutil.copyfile(os.path.join(out_root, "contact_sheet_1.png"), primary_sheet)
            print(f"  [stills] Primary contact sheet copied -> {primary_sheet}")

    return errors


def select_motion_pairs(
    timeline: Dict[str, Any], num_pairs: int = 14, delta_frames: int = 30
) -> List[Dict[str, Any]]:
    total_frames = int(timeline.get("totalFrames", 0))
    beats = timeline.get("beats", [])
    if total_frames <= delta_frames + 1 or not beats:
        return []

    target_pairs = max(1, min(num_pairs, len(beats)))
    # Distribute uniformly across beat 0..len(beats)-1
    if target_pairs == 1:
        beat_indices = [0]
    else:
        beat_indices = [
            round(i * (len(beats) - 1) / (target_pairs - 1)) for i in range(target_pairs)
        ]

    # Ensure every act present in timeline is covered when target_pairs >= distinct acts
    acts = []
    act_to_beats: Dict[Any, List[int]] = {}
    for idx, b in enumerate(beats):
        act = b.get("act")
        if act is not None:
            if act not in act_to_beats:
                act_to_beats[act] = []
                acts.append(act)
            act_to_beats[act].append(idx)

    picked_set = set(beat_indices)
    if acts and target_pairs >= len(acts):
        for act in acts:
            if not any(bi in picked_set for bi in act_to_beats[act]):
                mid_bi = act_to_beats[act][len(act_to_beats[act]) // 2]
                picked_set.add(mid_bi)

    pairs: List[Dict[str, Any]] = []
    seen_f = set()
    for bi in sorted(picked_set):
        b = beats[bi]
        sf = int(b["startFrame"])
        ef = int(b["endFrame"])
        span = ef - sf
        if span >= delta_frames + 30:
            f0 = sf + max(15, int(round((span - delta_frames) * 0.45)))
        else:
            f0 = sf + max(0, (span - delta_frames) // 2)
        f0 = max(0, min(total_frames - delta_frames - 1, f0))
        if f0 in seen_f:
            continue
        seen_f.add(f0)
        pairs.append(
            {
                "beatId": b.get("id", f"beat_{bi}"),
                "act": b.get("act"),
                "frameA": f0,
                "frameB": f0 + delta_frames,
            }
        )
    return pairs


def compute_rgb_l1_mean_diff(img_a_path: str, img_b_path: str, size: Tuple[int, int] = (320, 180)) -> float:
    img_a = Image.open(img_a_path).convert("RGB").resize(size, Image.Resampling.BILINEAR)
    img_b = Image.open(img_b_path).convert("RGB").resize(size, Image.Resampling.BILINEAR)
    arr_a = np.asarray(img_a, dtype=np.float32) / 255.0
    arr_b = np.asarray(img_b, dtype=np.float32) / 255.0
    return float(np.mean(np.abs(arr_a - arr_b)))


def check_paired_frame_motion(
    comp: str,
    slug: str,
    num_pairs: int = 14,
    delta_frames: int = 30,
    min_mean_diff: float = 0.025,
    static_warn_thresh: float = 0.008,
) -> List[str]:
    errors: List[str] = []
    tl_path = os.path.join("public", slug, "timeline.json")
    if not os.path.isfile(tl_path):
        return [f"Missing timeline.json for motion check: {tl_path}"]

    with open(tl_path, "r", encoding="utf-8") as f:
        tl = json.load(f)

    pairs = select_motion_pairs(tl, num_pairs=num_pairs, delta_frames=delta_frames)
    if not pairs:
        return ["Unable to select any paired frames for motion check"]

    flat_frames: List[str] = []
    for p in pairs:
        flat_frames.append(str(p["frameA"]))
        flat_frames.append(str(p["frameB"]))

    motion_dir = os.path.join("out", slug, "motion_stills")
    motion_manifest = os.path.join("out", slug, "motion_manifest.json")
    cmd = [
        "node",
        "scripts/doc_pipeline/render_stills.mjs",
        "--composition",
        comp,
        "--slug",
        slug,
        "--frames",
        ",".join(flat_frames),
        "--out-dir",
        motion_dir,
        "--scale",
        "0.5",
        "--manifest-out",
        motion_manifest,
    ]
    print(f"  [motion] Rendering {len(pairs)} frame pairs ({len(flat_frames)} stills)...")
    r = subprocess.run(cmd)
    if r.returncode != 0:
        return [f"render_stills.mjs motion check failed with exit code {r.returncode}"]

    with open(motion_manifest, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    stills = manifest.get("stills", [])
    frame_to_path = {int(s["frame"]): s["path"] for s in stills}

    diffs: List[float] = []
    static_pairs: List[str] = []
    for p in pairs:
        pa = frame_to_path.get(p["frameA"])
        pb = frame_to_path.get(p["frameB"])
        if not pa or not pb or not os.path.isfile(pa) or not os.path.isfile(pb):
            errors.append(f"Missing motion pair stills for {p['beatId']} ({p['frameA']}, {p['frameB']})")
            continue
        d = compute_rgb_l1_mean_diff(pa, pb)
        diffs.append(d)
        tag = "STATIC-WARN" if d < static_warn_thresh else "OK"
        if d < static_warn_thresh:
            static_pairs.append(f"{p['beatId']}@f{p['frameA']}({d:.4f})")
        print(f"    pair {p['beatId']} (f{p['frameA']}->f{p['frameB']}) mean_diff={d:.4f} -> {tag}")

    if not diffs:
        errors.append("No valid motion pairs evaluated")
        return errors

    overall_mean = float(np.mean(diffs))
    print(
        f"  [motion] overall mean_diff={overall_mean:.4f} (threshold >= {min_mean_diff:.3f}), "
        f"static_pairs(<{static_warn_thresh:.3f})={len(static_pairs)}/{len(diffs)}"
    )
    if static_pairs:
        print(f"  [motion] WARNING static pairs: {', '.join(static_pairs)}")
    if overall_mean < min_mean_diff:
        errors.append(
            f"Paired-frame motion mean_diff {overall_mean:.4f} < {min_mean_diff:.3f} (too static)"
        )

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Nitish-style 60fps Documentary Composition")
    parser.add_argument("--composition", required=True, help="Remotion composition ID (e.g. KnightCapitalDoc)")
    parser.add_argument("--slug", required=True, help="Composition slug (e.g. knight)")
    parser.add_argument("--vo-tight", help="Optional path to tightened VO stem wav")
    parser.add_argument("--stills-frames", default="auto", help="Comma-separated frame list or 'auto'")
    parser.add_argument("--max-stills", type=int, default=0, help="Optional max auto stills (default 48 if >6000 frames)")
    parser.add_argument("--verify-flac", action="store_true", help="Verify split mix_p*.flac sample parity even if mix.wav exists")
    parser.add_argument("--motion-check", action="store_true", help="Run lightweight paired-frame motion gate")
    parser.add_argument("--no-motion-check", action="store_true", help="Disable auto paired-frame motion gate")
    parser.add_argument("--motion-pairs", type=int, default=14, help="Number of 0.5s-spaced frame pairs for motion gate (12-16)")
    parser.add_argument("--skip-stills", action="store_true", help="Skip still rendering and contact-sheet gate")
    args = parser.parse_args()

    all_errors: List[str] = []

    print(f"=== Validating {args.composition} (slug={args.slug}) ===")
    print("1/4 Checking timeline.json & staticFile assets...")
    all_errors.extend(check_timeline_and_assets(args.slug))

    tl_path = os.path.join("public", args.slug, "timeline.json")
    total_frames = 0
    beat_count = 0
    if os.path.isfile(tl_path):
        with open(tl_path, "r", encoding="utf-8") as f:
            tl_meta = json.load(f)
        total_frames = int(tl_meta.get("totalFrames", 0))
        beat_count = len(tl_meta.get("beats", []))

    effective_max_stills = args.max_stills
    if effective_max_stills <= 0 and (total_frames > 6000 or beat_count > 20):
        effective_max_stills = 48

    print("2/4 Checking mix.wav & tightened VO audio gates...")
    all_errors.extend(check_audio(args.slug, args.vo_tight, verify_flac=args.verify_flac))

    print("3/4 Checking TypeScript & ESLint...")
    all_errors.extend(check_ts_and_eslint(args.slug))

    if args.skip_stills:
        print("4/4 Skipping still extraction & contact-sheet check (--skip-stills).")
    else:
        print("4/4 Rendering keyframe & transition stills + contact sheet...")
        all_errors.extend(
            check_stills_and_contact_sheet(
                args.composition, args.slug, args.stills_frames, max_stills=effective_max_stills
            )
        )
        run_motion = (args.motion_check or total_frames > 6000) and not args.no_motion_check
        if run_motion:
            print("5/5 Running lightweight paired-frame motion gate...")
            all_errors.extend(
                check_paired_frame_motion(
                    args.composition, args.slug, num_pairs=args.motion_pairs
                )
            )

    if all_errors:
        print("\nVALIDATION FAILED:")
        for e in all_errors:
            print(f"  - {e}")
        return 1

    print("\nVALIDATION PASSED: All checks succeeded.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

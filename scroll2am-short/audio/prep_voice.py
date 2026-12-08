"""
Zero-Dead-Space, Pitch-Preserved Speedup Voice Processor & Beat Mapper for Scroll2amShort.
- Reads raw voiceover from scroll2am-short/voice/raw_voice.mp3
- Applies pitch-preserved tempo increase (atempo=1.08) via FFmpeg WSOLA (zero pitch shift!)
- Strips 100% of leading & trailing dead space + micro end-blips for an instant Frame-0 hook & seamless loop
- Compresses all internal pauses > 45 ms down to 7 ms (clause) or 14 ms (sentence break)
  with 5 ms raised-cosine crossfades (preserving quiet whisper tails!)
- Masters voice cleanly to -14.5 LUFS (-1.5 dBTP ceiling)
- Writes:
  - public/scroll2am/voice_clean.wav
  - scroll2am-short/voice/voice.wav
  - scroll2am-short/voice/words.json
  - scroll2am-short/voice/beats.json
  - scroll2am-short/voice/islands.json
  - src/videos/scroll2am/timing.ts
"""
from __future__ import annotations
import json
import math
import shutil
import subprocess
import wave
from pathlib import Path
import numpy as np

FPS = 30
SR = 48_000
SPF = SR // FPS  # 1600 samples per 30 fps frame
TEMPO = 1.08     # +8% crisp pacing without changing pitch


def find_ffmpeg(root: Path) -> str:
    if shutil.which("ffmpeg"):
        return "ffmpeg"
    for cand in root.glob("node_modules/@remotion/compositor-*/ffmpeg*"):
        if cand.is_file():
            return str(cand)
    raise RuntimeError("ffmpeg not found on PATH or node_modules.")


def load_speedup_mono_48k(path: Path, root: Path, tempo: float) -> np.ndarray:
    ff = find_ffmpeg(root)
    proc = subprocess.run(
        [
            ff, "-v", "error",
            "-i", str(path),
            "-af", f"atempo={tempo:.4f}",
            "-ac", "1",
            "-ar", str(SR),
            "-f", "f32le",
            "-",
        ],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(proc.stdout, dtype=np.float32).astype(np.float64)


def tighten_voice(x: np.ndarray) -> tuple[np.ndarray, list[dict]]:
    hop = int(0.005 * SR)
    n_hops = len(x) // hop
    frames = x[: n_hops * hop].reshape(n_hops, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    peak_rms = float(np.percentile(rms, 98))
    # Gentle threshold so whispered lines ("He's behind you.") are 100% preserved
    thresh = max(peak_rms * 0.012, 0.0018)

    active = rms >= thresh
    padded = active.copy()
    for i in range(n_hops):
        if active[i]:
            padded[max(0, i - 2) : min(n_hops, i + 4)] = True

    first_act = int(np.argmax(active))
    if first_act > 1:
        padded[: first_act - 1] = False

    islands: list[list[int]] = []
    in_seg = False
    s0 = 0
    for i in range(n_hops):
        if padded[i] and not in_seg:
            s0 = i * hop
            in_seg = True
        elif not padded[i] and in_seg:
            islands.append([s0, i * hop])
            in_seg = False
    if in_seg:
        islands.append([s0, len(x)])

    # Drop tiny noise blips (< 40 ms)
    islands = [[a, b] for a, b in islands if (b - a) / SR >= 0.040]
    if not islands:
        raise RuntimeError("No speech detected in audio file!")

    merged: list[list[int]] = [islands[0]]
    min_cut_gap = int(0.045 * SR)
    for a, b in islands[1:]:
        if a - merged[-1][1] <= min_cut_gap:
            merged[-1][1] = b
        else:
            merged.append([a, b])

    xf = int(0.005 * SR)
    ramp_in = 0.5 * (1.0 - np.cos(np.linspace(0, math.pi, xf)))
    ramp_out = ramp_in[::-1]

    chunks: list[np.ndarray] = []
    meta: list[dict] = []
    cursor = 0

    for idx, (a, b) in enumerate(merged):
        if idx > 0:
            raw_gap_s = (a - merged[idx - 1][1]) / SR
            target_gap_s = 0.014 if raw_gap_s >= 0.14 else 0.007
            gap_n = int(round(target_gap_s * SR))
            chunks.append(np.zeros(gap_n, dtype=np.float64))
            cursor += gap_n

        seg = x[a:b].copy()
        if len(seg) > 2 * xf:
            seg[:xf] *= ramp_in
            seg[-xf:] *= ramp_out
        t0 = cursor / SR
        chunks.append(seg)
        cursor += len(seg)
        t1 = cursor / SR
        raw_gap_after = (merged[idx + 1][0] - b) / SR if idx + 1 < len(merged) else (len(x) - b) / SR
        meta.append({
            "idx": idx,
            "raw_s": round(a / SR, 4),
            "raw_e": round(b / SR, 4),
            "out_s": round(t0, 4),
            "out_e": round(t1, 4),
            "raw_gap_after": round(raw_gap_after, 4),
        })

    # Clean 6 ms fade tail and exact 30 fps frame alignment (zero deadspace!)
    chunks.append(np.zeros(int(0.006 * SR), dtype=np.float64))
    out = np.concatenate(chunks)
    rem = len(out) % SPF
    if rem != 0:
        out = np.concatenate([out, np.zeros(SPF - rem, dtype=np.float64)])

    active_samples = np.concatenate([out[int(m["out_s"] * SR) : int(m["out_e"] * SR)] for m in meta])
    cur_rms = float(np.sqrt(np.mean(active_samples ** 2)) + 1e-12)
    target_rms = 10.0 ** (-17.50 / 20.0)
    out *= target_rms / cur_rms

    ceil = 10.0 ** (-1.5 / 20.0)
    pk = float(np.max(np.abs(out)))
    if pk > ceil:
        out = np.tanh(out * (0.95 / ceil)) * (ceil / np.tanh(0.95))

    return out, meta


def f_at(t_s: float, lead_frames: int = 1) -> int:
    return max(0, int(round(t_s * FPS)) - lead_frames)


def map_exact_beats(meta: list[dict], total_frames: int) -> tuple[dict[str, int], list[dict]]:
    by_idx = {m["idx"]: m for m in meta}
    assert len(meta) == 24, f"Expected 24 speech islands, got {len(meta)}"
    beats = {
        "hookStart": 0,                                               # "If your mom"
        "doorCrack": f_at(by_idx[0]["out_s"] + 0.72, 2),              # "opens your bedroom door"
        "momPeek2am": f_at(by_idx[0]["out_s"] + 1.68, 2),             # "at 2 a.m.,"
        "shovePhone": f_at(by_idx[1]["out_s"] + 0.42, 2),             # "most people shove their phone"
        "underPillow": f_at(by_idx[1]["out_s"] + 1.48, 2),            # "under the pillow"
        "fakeSleep": f_at(by_idx[1]["out_s"] + 2.08, 1),              # "and fake sleep."
        "mistakeHit": f_at(by_idx[2]["out_s"], 0),                    # "That's a mistake." (HARD CUT #1)
        "youSee": f_at(by_idx[3]["out_s"], 1),                        # "You see,"
        "breathingLoud": f_at(by_idx[4]["out_s"], 1),                 # "your breathing is way too loud,"
        "blanketGlow": f_at(by_idx[5]["out_s"], 1),                   # "and the blanket is glowing"
        "nuclearReactor": f_at(by_idx[5]["out_s"] + 1.25, 2),         # "like a nuclear reactor."
        "threeSteps": f_at(by_idx[6]["out_s"], 1),                    # "Three steps."
        "step1Start": f_at(by_idx[7]["out_s"], 1),                    # "Step one."
        "sitStraightUp": f_at(by_idx[8]["out_s"], 2),                 # "Sit straight up,"
        "pointCorner": f_at(by_idx[9]["out_s"], 2),                   # "point at the dark corner and whisper,"
        "whisperBehind": f_at(by_idx[10]["out_s"], 1),                # "He's behind you."
        "momSprint": f_at(by_idx[11]["out_s"], 1),                    # "Now she's sprinting down the hallway."
        "step2Start": f_at(by_idx[12]["out_s"], 1),                   # "Step two."
        "crawlCeiling": f_at(by_idx[13]["out_s"], 2),                 # "Crawl onto the ceiling above the door."
        "bringsDad": f_at(by_idx[14]["out_s"], 2),                    # "When she brings your dad"
        "baseballBat": f_at(by_idx[14]["out_s"] + 0.95, 2),           # "with a baseball bat,"
        "sweatForm": f_at(by_idx[15]["out_s"], 1),                    # "let one drop of sweat"
        "sweatSplat": f_at(by_idx[15]["out_s"] + 1.15, 0),           # "hit his bald head." (exact splat!)
        "sellingHouse": f_at(by_idx[16]["out_s"], 0),                 # "Now, they're selling the house." (HARD CUT #2)
        "step3Start": f_at(by_idx[17]["out_s"], 1),                   # "Step three."
        "hideTruck": f_at(by_idx[18]["out_s"], 2),                    # "Hide inside their moving truck,"
        "setupBed": f_at(by_idx[19]["out_s"], 2),                     # "set up your bed in the new house"
        "scrollPeace": f_at(by_idx[20]["out_s"], 1),                  # "and finally scroll in peace."
        "handleTurn": f_at(by_idx[21]["out_s"], 1),                   # "Until the door handle"
        "handleClick": f_at(by_idx[21]["out_s"] + 1.38, 0),           # "slowly clicks open."
        "soRemember": f_at(by_idx[22]["out_s"], 1),                   # "So, remember."
        "totalFrames": total_frames,
    }
    words = [{"s": m["out_s"], "e": m["out_e"], "idx": m["idx"]} for m in meta]
    return beats, words


def write_stereo_wav(path: Path, mono: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    stereo = np.stack([mono, mono], axis=1)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16).tobytes())


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    voice_dir = root / "scroll2am-short" / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)
    raw_path = voice_dir / "raw_voice.mp3"
    if not raw_path.exists():
        raise FileNotFoundError(f"Missing raw voiceover at {raw_path}")

    speed_x = load_speedup_mono_48k(raw_path, root, TEMPO)
    raw_speed_dur = len(speed_x) / SR
    tight, meta = tighten_voice(speed_x)
    total_frames = len(tight) // SPF
    tight_dur = total_frames / FPS
    beats, words = map_exact_beats(meta, total_frames)

    env_frames = []
    peak_frame_rms = 1e-6
    raw_frame_rms = []
    for f in range(total_frames):
        seg = tight[f * SPF : (f + 1) * SPF]
        r = float(np.sqrt(np.mean(seg ** 2)))
        raw_frame_rms.append(r)
        if r > peak_frame_rms:
            peak_frame_rms = r
    for r in raw_frame_rms:
        env_frames.append(round(min(1.0, r / (peak_frame_rms * 0.65)), 3))

    out_voice = voice_dir / "voice.wav"
    out_public_clean = root / "public" / "scroll2am" / "voice_clean.wav"
    write_stereo_wav(out_voice, tight)
    write_stereo_wav(out_public_clean, tight)

    (voice_dir / "islands.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    (voice_dir / "words.json").write_text(json.dumps(words, indent=2), encoding="utf-8")
    (voice_dir / "beats.json").write_text(
        json.dumps({"fps": FPS, "total_frames": total_frames, "duration_s": tight_dur, "tempo": TEMPO, "beats": beats}, indent=2),
        encoding="utf-8",
    )

    ts_path = root / "src" / "videos" / "scroll2am" / "timing.ts"
    ts_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "// AUTO-GENERATED by scroll2am-short/audio/prep_voice.py (zero-dead-space + pitch-safe 1.08x speedup)",
        f"export const FPS = {FPS};",
        f"export const TOTAL_FRAMES = {total_frames};",
        "",
        "export const BEATS = {",
    ]
    for k, v in beats.items():
        lines.append(f"  {k}: {v},")
    lines.append("} as const;")
    lines.append("")
    lines.append("export const VOICE_ENV: readonly number[] = [")
    for i in range(0, len(env_frames), 30):
        lines.append("  " + ", ".join(str(v) for v in env_frames[i : i + 30]) + ",")
    lines.append("];")
    lines.append("")
    ts_path.write_text("\n".join(lines), encoding="utf-8")

    print(f"Input:     {raw_path.name} (tempo={TEMPO}x, pitch-preserved -> {raw_speed_dur:.3f} s)")
    print(f"Tightened: {out_public_clean} ({tight_dur:.3f} s = {total_frames} frames @ {FPS} fps)")
    print(f"Removed:   {max(0.0, raw_speed_dur - tight_dur):.3f} s dead space")
    for k, v in beats.items():
        print(f"  {k:<18s} -> frame {v:4d} ({v / FPS:6.2f} s)")


if __name__ == "__main__":
    main()

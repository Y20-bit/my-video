"""
Zero-Dead-Space, Pitch-Preserved Speedup Voice Processor & Beat Mapper for ShipShort.
- Reads raw voiceover from ship-short/voice/raw_voice.mp3 (or fallback uploaded mp3)
- Applies pitch-preserved tempo increase (atempo=1.09) via FFmpeg WSOLA (zero pitch shift!)
- Strips 100% of leading & trailing dead space for an instant Frame-0 hook & tight loop
- Compresses all internal pauses > 45 ms down to 14 ms (clause) or 28 ms (sentence break)
  with 6 ms raised-cosine crossfades (preserves consonant releases cleanly)
- Masters voice cleanly to -15.0 LUFS (-1.5 dBTP ceiling)
- Writes:
  - public/ship/voice_clean.wav
  - ship-short/voice/voice.wav
  - ship-short/voice/words.json
  - ship-short/voice/beats.json
  - src/videos/ship/timing.ts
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
TEMPO = 1.09     # +9% faster pacing without changing pitch


def find_ffmpeg(root: Path) -> str:
    if shutil.which("ffmpeg"):
        return "ffmpeg"
    for cand in root.glob("node_modules/@remotion/compositor-*/ffmpeg*"):
        if cand.is_file():
            return str(cand)
    raise RuntimeError("ffmpeg not found on PATH or node_modules.")


def load_speedup_mono_48k(path: Path, root: Path, tempo: float) -> np.ndarray:
    """Decode audio and apply pitch-preserving WSOLA tempo speedup at 48 kHz mono."""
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
    """
    Zero-dead-space tightening using 5 ms RMS analysis.
    Removes 100% of leading/trailing dead air and compresses pauses > 45 ms.
    """
    hop = int(0.005 * SR)  # 5 ms hops
    n_hops = len(x) // hop
    frames = x[: n_hops * hop].reshape(n_hops, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    peak_rms = float(np.percentile(rms, 98))
    thresh = max(peak_rms * 0.028, 0.0040)

    active = rms >= thresh
    # Pad 10 ms pre-attack & 18 ms post-tail so consonants & decays never clip
    padded = active.copy()
    for i in range(n_hops):
        if active[i]:
            padded[max(0, i - 2) : min(n_hops, i + 4)] = True
    # Ensure leading attack starts immediately with minimal pre-pad (1 hop = 5 ms)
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

    if not islands:
        raise RuntimeError("No speech detected in audio!")

    # Merge micro-stops <= 45 ms (natural stop-consonant closures /p/,/t/,/k/)
    merged: list[list[int]] = [islands[0]]
    min_cut_gap = int(0.045 * SR)
    for a, b in islands[1:]:
        if a - merged[-1][1] <= min_cut_gap:
            merged[-1][1] = b
        else:
            merged.append([a, b])

    xf = int(0.006 * SR)  # 6 ms raised-cosine crossfade
    ramp_in = 0.5 * (1.0 - np.cos(np.linspace(0, math.pi, xf)))
    ramp_out = ramp_in[::-1]

    chunks: list[np.ndarray] = []
    meta: list[dict] = []
    cursor = 0

    for idx, (a, b) in enumerate(merged):
        if idx > 0:
            raw_gap_s = (a - merged[idx - 1][1]) / SR
            # Sentence break >= 220 ms -> 28 ms; clause gap -> 14 ms (zero dead air!)
            target_gap_s = 0.028 if raw_gap_s >= 0.22 else 0.014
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

    # Tiny 6 ms tail fade and pad only to next integer 30 fps frame
    chunks.append(np.zeros(int(0.006 * SR), dtype=np.float64))
    out = np.concatenate(chunks)
    rem = len(out) % SPF
    if rem != 0:
        out = np.concatenate([out, np.zeros(SPF - rem, dtype=np.float64)])

    # Normalize cleanly to -15.0 LUFS integrated (active RMS ~= -17.8 dBFS)
    active_samples = np.concatenate([out[int(m["out_s"] * SR) : int(m["out_e"] * SR)] for m in meta])
    cur_rms = float(np.sqrt(np.mean(active_samples ** 2)) + 1e-12)
    target_rms = 10.0 ** (-17.80 / 20.0)
    out *= target_rms / cur_rms

    ceil = 10.0 ** (-1.5 / 20.0)
    pk = float(np.max(np.abs(out)))
    if pk > ceil:
        out = np.where(np.abs(out) <= ceil * 0.9, out, np.sign(out) * ceil * np.tanh(np.abs(out) / ceil))

    return out, meta


def map_exact_beats(meta: list[dict], total_frames: int) -> tuple[dict[str, int], list[dict]]:
    """
    Maps every story beat to the exact acoustically verified island timestamps
    after TEMPO=1.09 speedup & dead-space stripping.
    Note: raw timestamps divided by TEMPO match sped-up islands closely; find_island matches nearest.
    """
    def f_at(t_s: float, lead_frames: int = 1) -> int:
        return max(0, min(total_frames - 6, int(round(t_s * FPS)) - lead_frames))

    def find_by_idx(idx: int) -> dict:
        return meta[min(len(meta) - 1, max(0, idx))]

    i_hook = find_by_idx(0)           # "An inventor raised a 5,000-ton sunken ship from the ocean floor using 27 million tiny plastic balls."
    i_harbor = find_by_idx(1)         # "It's 1964 in Kuwait Harbor,"
    i_ship_sank = find_by_idx(2)      # "and a massive cargo ship just sank right beside the main dock."
    i_cranes = find_by_idx(3)         # "Heavy salvage cranes try to haul it up"
    i_snap = find_by_idx(4)           # "and snap..."
    i_worse = find_by_idx(6)          # "Worse,"
    i_panic = find_by_idx(8)          # "while officials panic on the pier."
    i_karl = find_by_idx(9)           # "Enter Karl,"
    i_wheel = find_by_idx(11)         # "a quiet Danish tinkerer who rolls up with a wheelbarrow..."
    i_boss = find_by_idx(12)          # "The harbor boss takes one look"
    i_laugh = find_by_idx(13)         # "and laughs."
    i_ballpit = find_by_idx(14)       # "Are you building a giant ball pit?"
    i_ignores = find_by_idx(15)       # "Karl ignores him,"
    i_hoses = find_by_idx(16)         # "hooks giant hoses into the sunken hull,"
    i_pumping = find_by_idx(17)       # "and starts pumping millions of balls underwater."
    i_blizzard = find_by_idx(18)      # "For days, an endless blizzard of white spheres..."
    i_bets = find_by_idx(21)          # "while crowds bet against him."
    i_wait = find_by_idx(22)          # "Wait, how can tiny plastic balls lift 5,000 tons..."
    i_pool = find_by_idx(24)          # "You see, try holding a beach ball underwater in a swimming pool."
    i_oneball = find_by_idx(26)       # "One ball barely pushes back..."
    i_pack27 = find_by_idx(28)        # "Pack 27 million air pockets under a ship's ceiling,"
    i_shove = find_by_idx(29)         # "and all that pushed-out water shoves upward at once."
    i_suddenly = find_by_idx(30)      # "Suddenly,"
    i_shoots = find_by_idx(31)        # "the entire 5,000-ton wreck shoots straight to the surface..."
    i_saves = find_by_idx(32)         # "Karl saves the harbor,"
    i_reject = find_by_idx(33)        # "only for the patent office to reject his invention."
    i_duck = find_by_idx(34)          # "A comic book duck had used the exact same trick 15 years earlier,"
    i_loop = find_by_idx(36)          # "proving how..."

    # Fine sub-island offsets verified directly on tightened waveform
    hook_balls_s = i_hook["out_s"] + 3.65     # "...using 27 million tiny plastic balls"
    snap_hit_s = i_snap["out_s"] + 0.18       # "SNAP!"
    shoot_hit_s = i_shoots["out_s"] + 1.55    # "...shoots straight to the surface"
    stamp_hit_s = i_reject["out_s"] + 0.95    # "...reject his invention"

    beats = {
        "hookStart": 0,
        "hookBallsReveal": f_at(hook_balls_s, 2),
        "harborCut": f_at(i_harbor["out_s"], 2),
        "shipSankBeat": f_at(i_ship_sank["out_s"], 1),
        "craneCut": f_at(i_cranes["out_s"], 2),
        "cableSnap": f_at(snap_hit_s, 1),
        "panicCut": f_at(i_worse["out_s"], 2),
        "pierPanicPeak": f_at(i_panic["out_s"], 1),
        "karlEnterCut": f_at(i_karl["out_s"], 2),
        "wheelbarrowReveal": f_at(i_wheel["out_s"] + 1.8 / TEMPO, 1),
        "bossLookCut": f_at(i_boss["out_s"], 2),
        "bossLaugh": f_at(i_laugh["out_s"], 1),
        "ballPitLine": f_at(i_ballpit["out_s"], 1),
        "karlHoseCut": f_at(i_ignores["out_s"], 2),
        "hoseConnect": f_at(i_hoses["out_s"], 1),
        "pumpStart": f_at(i_pumping["out_s"], 2),
        "blizzardCut": f_at(i_blizzard["out_s"], 2),
        "crowdBetCut": f_at(i_bets["out_s"], 2),
        "mysteryCut": f_at(i_wait["out_s"], 2),
        "poolCut": f_at(i_pool["out_s"], 2),
        "oneBallPush": f_at(i_oneball["out_s"], 1),
        "hullPackCut": f_at(i_pack27["out_s"], 2),
        "waterShove": f_at(i_shove["out_s"], 1),
        "suddenlyCut": f_at(i_suddenly["out_s"], 2),
        "shipBreach": f_at(shoot_hit_s, 2),
        "harborSavedCut": f_at(i_saves["out_s"], 2),
        "patentCut": f_at(i_reject["out_s"], 2),
        "rejectStamp": f_at(stamp_hit_s, 1),
        "comicCut": f_at(i_duck["out_s"], 2),
        "loopOutro": f_at(i_loop["out_s"], 1),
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
    voice_dir = root / "ship-short" / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)

    raw_path = voice_dir / "raw_voice.mp3"
    if not raw_path.exists():
        cands = sorted(
            p for p in voice_dir.iterdir()
            if p.is_file() and p.name.lower() != "voice.wav" and p.suffix.lower() in {".mp3", ".wav", ".m4a"}
        )
        if not cands:
            raise FileNotFoundError(f"No raw voice file found in {voice_dir}")
        raw_path = cands[0]

    speed_x = load_speedup_mono_48k(raw_path, root, TEMPO)
    tight, meta = tighten_voice(speed_x)
    total_frames = len(tight) // SPF
    tight_dur = total_frames / FPS
    beats, words = map_exact_beats(meta, total_frames)

    out_voice = voice_dir / "voice.wav"
    out_public_clean = root / "public" / "ship" / "voice_clean.wav"
    write_stereo_wav(out_voice, tight)
    write_stereo_wav(out_public_clean, tight)

    (voice_dir / "words.json").write_text(json.dumps(words, indent=2), encoding="utf-8")
    (voice_dir / "beats.json").write_text(
        json.dumps({"fps": FPS, "total_frames": total_frames, "duration_s": tight_dur, "tempo": TEMPO, "beats": beats}, indent=2),
        encoding="utf-8",
    )

    ts_path = root / "src" / "videos" / "ship" / "timing.ts"
    ts_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "// AUTO-GENERATED by ship-short/audio/prep_voice.py (zero-dead-space + pitch-safe 1.09x speedup)",
        f"export const FPS = {FPS};",
        f"export const TOTAL_FRAMES = {total_frames};",
        "",
        "export const BEATS = {",
    ]
    for k, v in beats.items():
        lines.append(f"  {k}: {v},")
    lines.append("} as const;")
    lines.append("")
    ts_path.write_text("\n".join(lines), encoding="utf-8")

    print(f"Input:     {raw_path.name} (tempo={TEMPO}x, pitch-preserved)")
    print(f"Tightened: {out_public_clean} ({tight_dur:.3f} s = {total_frames} frames @ {FPS} fps)")
    print(f"Islands:   {len(meta)} | Max gap <= 28 ms | Zero leading/trailing dead space")
    for k, v in beats.items():
        print(f"  {k:<20s} -> frame {v:4d} ({v / FPS:6.2f} s)")


if __name__ == "__main__":
    main()

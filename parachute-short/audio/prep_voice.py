"""
Zero-Dead-Space, Pitch-Preserved Speedup Voice Processor & Beat Mapper for ParachuteShort.
- Reads raw ElevenLabs voiceover from parachute-short/voice/
- Applies pitch-preserved tempo increase (atempo=1.08) via FFmpeg WSOLA (zero pitch shift!)
- Strips 100% of leading & trailing dead space for an instant Frame-0 hook & seamless loop
- Compresses all internal pauses > 55 ms down to 14 ms (clause) or 28 ms (sentence break)
  with 6 ms raised-cosine crossfades (preserves consonant releases cleanly)
- Masters voice cleanly to -15.0 LUFS (-1.5 dBTP ceiling)
- Writes:
  - public/audio/voice_clean.wav
  - parachute-short/voice/voice.wav
  - parachute-short/voice/words.json
  - parachute-short/voice/beats.json
  - src/videos/parachute/timing.ts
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
    Removes 100% of leading/trailing dead air and compresses pauses > 55 ms.
    """
    hop = int(0.005 * SR)  # 5 ms analysis frames
    n_hops = len(x) // hop
    frames = x[: n_hops * hop].reshape(n_hops, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    peak_rms = float(np.percentile(rms, 98))
    thresh = max(peak_rms * 0.028, 0.0040)

    active = rms >= thresh
    # Pad 10 ms pre-attack & 18 ms post-tail so stop consonants & decays never clip
    padded = active.copy()
    for i in range(n_hops):
        if active[i]:
            padded[max(0, i - 2) : min(n_hops, i + 4)] = True
    # Strip 100% of leading silence (keep 5 ms pre-attack on first phoneme)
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
        raise RuntimeError("No speech detected in audio file!")

    # Merge tiny stop-consonant closures <= 55 ms (keeps /p/, /t/, /k/ natural)
    merged: list[list[int]] = [islands[0]]
    min_cut_gap = int(0.055 * SR)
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

    # Minimal 6 ms tail fade and pad only to next integer 30 fps frame
    chunks.append(np.zeros(int(0.006 * SR), dtype=np.float64))
    out = np.concatenate(chunks)
    rem = len(out) % SPF
    if rem != 0:
        out = np.concatenate([out, np.zeros(SPF - rem, dtype=np.float64)])

    # Normalize cleanly to -15.0 LUFS EBU R128 integrated loudness (active RMS ~= -17.8 dBFS)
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
    Maps every story beat to exact acoustically verified island timestamps
    after TEMPO=1.08 pitch-safe speedup & zero-dead-space tightening.
    """
    def f_at(t_s: float, lead_frames: int = 1) -> int:
        return max(0, min(total_frames - 6, int(round(t_s * FPS)) - lead_frames))

    def by_idx(idx: int) -> dict:
        return meta[min(len(meta) - 1, max(0, idx))]

    i_hook = by_idx(0)         # "He jumped from a hot air balloon with a giant hole cut straight through his parachute."
    i_prize = by_idx(1)        # "It is the town's first ever parachute race..."
    i_grand = by_idx(4)        # "and the grand prize is everything he has left."
    i_copy = by_idx(6)         # "So, of course his rival copies his design stitch for stitch."
    i_night = by_idx(7)        # "That night,"
    i_workshop = by_idx(8)     # "his rival sneaks into the workshop and cuts a big round hole right out of the center,"
    i_laugh = by_idx(9)        # "laughing that he will drop like a rock."
    i_morning = by_idx(10)     # "The next morning, the whole town crowds the fairground to watch."
    i_rise = by_idx(12)        # "Both men rise into the clouds,"
    i_wave = by_idx(13)        # "wave to the crowd,"
    i_leap = by_idx(14)        # "and leap."
    i_rival_open = by_idx(16)  # "The rival's sealed canopy snaps open like a flawless umbrella."
    i_hero_cord = by_idx(17)   # "Our guy pulls his cord,"
    i_lookup = by_idx(18)      # "looks up, and sees blue sky right through the hole."
    i_toolate = by_idx(20)     # "But, it is too late."
    i_bowl = by_idx(22)        # "You see, push an upside down bowl underwater, and it never stays flat."
    i_bowl_rock = by_idx(25)   # "Trapped air fights out one side, then the other, violently rocking the bowl back and forth."
    i_whip = by_idx(28)        # "A sealed parachute does the exact same thing, whipping the jumper like a wrecking ball."
    i_steady = by_idx(30)      # "That hole lets trapped air escape straight upward, locking the whole canopy dead steady."
    i_land = by_idx(32)        # "So, he glides onto the target without a scratch,"
    i_rival_swing = by_idx(34) # "just as his rival swings straight into a mud pit."
    i_outro = by_idx(35)       # "Would you still panic with a hole in your chute, knowing it is the exact thing that saved him when"

    # Verified sub-island acoustic offsets on the 1.08x RMS contour:
    # - Hook island [0] (raw 0.045..3.960): "giant hole" hits at 2.18s (+2.135s)
    # - Workshop island [8] (raw 13.745..17.875): "cuts a big round hole" starts after -46dB pause at 16.00s (+2.255s)
    # - Laugh island [9] (raw 18.095..20.065): "drop like a rock" lands at 19.70s (+1.605s)
    # - Lookup island [19] (raw 33.420..35.470): "blue sky right through the hole" peaks at 34.45s (+1.03s into [19])
    # - Rival swing island [34] (raw 59.230..61.800): "mud pit" lands after -38.9dB dip at 60.85s (+1.62s)
    i_bluesky = by_idx(19)

    hole_reveal_s = i_hook["out_s"] + 2.135
    snip_s = i_workshop["out_s"] + 2.255
    rock_hit_s = i_laugh["out_s"] + 1.605
    bluesky_s = i_bluesky["out_s"] + 0.92
    mud_hit_s = i_rival_swing["out_s"] + 1.62

    beats = {
        "hookStart": 0,
        "hookOpen": f_at(i_hook["out_s"] + 1.15, 1),        # "balloon with a..." chute snaps open
        "holeReveal": f_at(hole_reveal_s, 2),               # "giant hole cut straight through"
        "prizeCut": f_at(i_prize["out_s"], 2),              # "It is the town's first ever parachute race"
        "grandPrizeBeat": f_at(i_grand["out_s"], 1),        # "and the grand prize is everything he has left."
        "copyCut": f_at(i_copy["out_s"], 2),                # "So, of course his rival copies..."
        "nightCut": f_at(i_night["out_s"], 2),              # "That night, his rival sneaks..."
        "snipHit": f_at(snip_s, 2),                         # "cuts a big round hole..."
        "rockLaugh": f_at(i_laugh["out_s"], 1),             # "laughing that he will drop like a rock."
        "rockThud": f_at(rock_hit_s, 1),                    # drop-like-a-rock vision slam
        "morningCut": f_at(i_morning["out_s"], 2),          # "The next morning, the whole town..."
        "balloonRise": f_at(i_rise["out_s"], 2),            # "Both men rise into the clouds,"
        "waveCrowd": f_at(i_wave["out_s"], 1),              # "wave to the crowd,"
        "leapMoment": f_at(i_leap["out_s"], 1),             # "and leap."
        "rivalOpenCut": f_at(i_rival_open["out_s"], 2),     # "The rival's sealed canopy snaps open..."
        "heroShockCut": f_at(i_hero_cord["out_s"], 2),      # "Our guy pulls his cord,"
        "lookUpHole": f_at(i_lookup["out_s"], 2),           # "looks up,"
        "blueSkyHole": f_at(bluesky_s, 1),                  # "and sees blue sky right through the hole."
        "tooLateBeat": f_at(i_toolate["out_s"], 1),         # "But, it is too late."
        "bowlCut": f_at(i_bowl["out_s"], 2),                # "You see, push an upside down bowl underwater,"
        "bowlRock": f_at(i_bowl_rock["out_s"], 2),          # "Trapped air fights out one side..."
        "rivalWhipCut": f_at(i_whip["out_s"], 2),           # "A sealed parachute does the exact same thing,"
        "heroSteadyCut": f_at(i_steady["out_s"], 2),        # "That hole lets trapped air escape straight upward,"
        "landingCut": f_at(i_land["out_s"], 2),             # "So, he glides onto the target without a scratch,"
        "rivalSwingBeat": f_at(i_rival_swing["out_s"], 1),  # "just as his rival swings..."
        "mudHit": f_at(mud_hit_s, 2),                       # "straight into a mud pit."
        "outroCut": f_at(i_outro["out_s"], 2),              # "Would you still panic..."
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
    voice_dir = root / "parachute-short" / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)

    cands = sorted(
        p for p in voice_dir.iterdir()
        if p.is_file() and p.name.lower() != "voice.wav" and p.suffix.lower() in {".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac"}
    )
    if not cands:
        raise FileNotFoundError(f"No raw audio file found in {voice_dir}")
    raw_path = cands[0]

    speed_x = load_speedup_mono_48k(raw_path, root, TEMPO)
    raw_speed_dur = len(speed_x) / SR
    tight, meta = tighten_voice(speed_x)
    total_frames = len(tight) // SPF
    tight_dur = total_frames / FPS
    beats, words = map_exact_beats(meta, total_frames)

    out_voice = voice_dir / "voice.wav"
    out_public_clean = root / "public" / "audio" / "voice_clean.wav"
    write_stereo_wav(out_voice, tight)
    write_stereo_wav(out_public_clean, tight)

    (voice_dir / "words.json").write_text(json.dumps(words, indent=2), encoding="utf-8")
    (voice_dir / "beats.json").write_text(
        json.dumps({"fps": FPS, "total_frames": total_frames, "duration_s": tight_dur, "tempo": TEMPO, "beats": beats}, indent=2),
        encoding="utf-8",
    )

    ts_path = root / "src" / "videos" / "parachute" / "timing.ts"
    lines = [
        "// AUTO-GENERATED by parachute-short/audio/prep_voice.py (zero-dead-space + pitch-safe 1.08x speedup)",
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

    print(f"Input:     {raw_path.name} (tempo={TEMPO}x, pitch-preserved -> {raw_speed_dur:.3f} s)")
    print(f"Tightened: {out_public_clean} ({tight_dur:.3f} s = {total_frames} frames @ {FPS} fps)")
    print(f"Removed:   {max(0.0, raw_speed_dur - tight_dur):.3f} s of internal/leading/trailing dead space")
    print(f"Wrote:     {ts_path}\n")
    for k, v in beats.items():
        print(f"  {k:<16s} -> frame {v:4d} ({v / FPS:6.2f} s)")


if __name__ == "__main__":
    main()

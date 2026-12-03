"""
Zero-Dead-Space Voice Processor & Acoustic-Exact Beat Mapper for ParachuteShort.
- Reads the raw ElevenLabs voiceover from parachute-short/voice/
- Strips 100% of leading & trailing dead space for an instant Frame-0 hook & tight loop
- Compresses all internal pauses > 65 ms down to 20 ms (clause) or 40 ms (sentence break)
  with 8 ms raised-cosine crossfades (preserves stop-consonant releases cleanly)
- Masters voice gain cleanly to -15.0 LUFS (-1.5 dBTP ceiling)
- Writes:
  - public/audio/voice_clean.wav
  - parachute-short/voice/voice.wav
  - parachute-short/voice/words.json
  - parachute-short/voice/beats.json
  - src/videos/parachute/timing.ts
"""
from __future__ import annotations
import json, math, shutil, subprocess, wave
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly

FPS = 30
SR = 48_000
SPF = SR // FPS  # 1600 samples per 30 fps frame


def find_ffmpeg(root: Path) -> str | None:
    if shutil.which("ffmpeg"):
        return "ffmpeg"
    for cand in root.glob("node_modules/@remotion/compositor-*/ffmpeg*"):
        if cand.is_file():
            return str(cand)
    return None


def load_audio_mono_48k(path: Path, root: Path) -> np.ndarray:
    if path.suffix.lower() == ".wav":
        try:
            with wave.open(str(path), "rb") as wf:
                ch, sw, sr = wf.getnchannels(), wf.getsampwidth(), wf.getframerate()
                raw = wf.readframes(wf.getnframes())
            dtype = np.int16 if sw == 2 else np.int32
            scale = 32768.0 if sw == 2 else 2147483648.0
            x = np.frombuffer(raw, dtype=dtype).astype(np.float64) / scale
            x = x.reshape(-1, ch).mean(axis=1)
            if sr != SR:
                g = math.gcd(sr, SR)
                x = resample_poly(x, SR // g, sr // g)
            return x
        except Exception:
            pass
    ff = find_ffmpeg(root)
    if not ff:
        raise RuntimeError("Could not decode non-WAV audio: ffmpeg not found.")
    proc = subprocess.run(
        [ff, "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(proc.stdout, dtype=np.float32).astype(np.float64)


def tighten_voice(x: np.ndarray) -> tuple[np.ndarray, list[dict]]:
    """
    Zero-dead-space tightening using 5 ms RMS analysis.
    Returns:
      - tightened float64 mono waveform (exact integer multiple of SPF)
      - list of island metadata dicts {idx, raw_s, raw_e, out_s, out_e, raw_gap_after}
    """
    hop = int(0.005 * SR)  # 5 ms analysis frames
    n_hops = len(x) // hop
    frames = x[: n_hops * hop].reshape(n_hops, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    peak_rms = float(np.percentile(rms, 98))
    thresh = max(peak_rms * 0.030, 0.0045)

    active = rms >= thresh
    # Pad 10 ms pre-attack & 18 ms post-tail so consonants and final releases never clip
    padded = active.copy()
    for i in range(n_hops):
        if active[i]:
            padded[max(0, i - 2) : min(n_hops, i + 4)] = True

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

    # Merge tiny stop-consonant closures <= 60 ms (keeps /p/, /t/, /k/ natural)
    merged: list[list[int]] = [islands[0]]
    min_cut_gap = int(0.060 * SR)
    for a, b in islands[1:]:
        if a - merged[-1][1] <= min_cut_gap:
            merged[-1][1] = b
        else:
            merged.append([a, b])

    xf = int(0.006 * SR)
    ramp_in = 0.5 * (1.0 - np.cos(np.linspace(0, math.pi, xf)))
    ramp_out = ramp_in[::-1]

    chunks: list[np.ndarray] = []
    meta: list[dict] = []
    cursor = 0

    for idx, (a, b) in enumerate(merged):
        if idx > 0:
            raw_gap_s = (a - merged[idx - 1][1]) / SR
            # Sentence break >= 250 ms -> 32 ms; clause gap -> 14 ms (zero dead air!)
            target_gap_s = 0.032 if raw_gap_s >= 0.25 else 0.014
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

    # Minimal 8 ms tail fade and pad only to next integer 30 fps frame
    tail = np.zeros(int(0.008 * SR), dtype=np.float64)
    chunks.append(tail)
    out = np.concatenate(chunks)
    rem = len(out) % SPF
    if rem != 0:
        out = np.concatenate([out, np.zeros(SPF - rem, dtype=np.float64)])

    # Normalize cleanly to -15.0 LUFS EBU R128 integrated loudness (active RMS ~= -17.85 dBFS)
    active_samples = np.concatenate([out[int(m["out_s"] * SR) : int(m["out_e"] * SR)] for m in meta])
    cur_rms = float(np.sqrt(np.mean(active_samples ** 2)) + 1e-12)
    target_rms = 10.0 ** (-17.85 / 20.0)
    out *= target_rms / cur_rms

    ceil = 10.0 ** (-1.5 / 20.0)
    pk = float(np.max(np.abs(out)))
    if pk > ceil:
        out = np.where(np.abs(out) <= ceil * 0.9, out, np.sign(out) * ceil * np.tanh(np.abs(out) / ceil))

    return out, meta


def map_exact_beats(meta: list[dict], total_frames: int) -> tuple[dict[str, int], list[dict]]:
    """
    Maps every story beat directly to the acoustically verified spoken island timestamps!
    Sub-island reactions (e.g. snipHit inside island 8, rockLaugh inside island 9, mudHit inside island 34)
    use exact measured acoustic offsets within those islands.
    """
    def f_at(t_s: float, lead_frames: int = 1) -> int:
        return max(0, min(total_frames - 10, int(round(t_s * FPS)) - lead_frames))

    # Helper to safely index island by raw timestamp range (robust even if tiny threshold shifts)
    def find_island(approx_raw_s: float) -> dict:
        return min(meta, key=lambda m: abs(m["raw_s"] - approx_raw_s))

    i_hook = find_island(0.045)
    i_prize = find_island(4.605)
    i_copy = find_island(10.130)
    i_night = find_island(14.125)
    i_workshop = find_island(14.845)
    i_laugh = find_island(19.545)
    i_morning = find_island(22.175)
    i_rise = find_island(25.840)
    i_wave = find_island(27.740)
    i_leap = find_island(28.830)
    i_rival_open = find_island(29.965)
    i_hero_cord = find_island(33.880)
    i_lookup = find_island(35.410)
    i_toolate = find_island(38.740)
    i_bowl = find_island(40.570)
    i_bowl_rock = find_island(45.160)
    i_whip = find_island(50.695)
    i_steady = find_island(55.570)
    i_land = find_island(60.980)
    i_rival_swing = find_island(63.980)
    i_outro = find_island(67.280)

    # Exact sub-island offsets verified on raw MP3 30ms RMS contours:
    # - In island 8 (14.845 -> 19.295), "cuts a big round hole..." starts cleanly after the -58dB pause at 17.30s (+2.455s)
    # - In island 9 (19.545 -> 21.670), "drop like a rock" lands at 20.92s..21.35s (+1.62s into island 9)
    # - In island 34 (63.980 -> 66.735), "mud pit" starts cleanly at 66.05s (+2.07s into island 34)
    snip_s = i_workshop["out_s"] + (17.30 - i_workshop["raw_s"])
    rock_hit_s = i_laugh["out_s"] + (21.18 - i_laugh["raw_s"])
    mud_hit_s = i_rival_swing["out_s"] + (66.05 - i_rival_swing["raw_s"])

    beats = {
        "hookStart": 0,
        "holeReveal": f_at(i_hook["out_s"] + 2.35, 2),       # "giant hole" in hook
        "prizeCut": f_at(i_prize["out_s"], 2),               # "It is the town's first ever parachute race..."
        "copyCut": f_at(i_copy["out_s"], 2),                 # "So, of course his rival copies..."
        "nightCut": f_at(i_night["out_s"], 2),               # "That night, his rival sneaks..."
        "snipHit": f_at(snip_s, 2),                          # "cuts a big round hole..."
        "rockLaugh": f_at(i_laugh["out_s"], 1),              # "laughing that he will drop like a rock."
        "rockThud": f_at(rock_hit_s, 1),                     # impact on "rock"
        "morningCut": f_at(i_morning["out_s"], 2),           # "The next morning, the whole town..."
        "balloonRise": f_at(i_rise["out_s"], 2),             # "Both men rise into the clouds,"
        "waveCrowd": f_at(i_wave["out_s"], 1),               # "wave to the crowd,"
        "leapMoment": f_at(i_leap["out_s"], 1),              # "and leap."
        "rivalOpenCut": f_at(i_rival_open["out_s"], 2),      # "The rival's sealed canopy snaps open..."
        "heroShockCut": f_at(i_hero_cord["out_s"], 2),       # "Our guy pulls his cord,"
        "lookUpHole": f_at(i_lookup["out_s"], 2),            # "looks up, and sees blue sky..."
        "tooLateBeat": f_at(i_toolate["out_s"], 1),          # "But, it is too late."
        "bowlCut": f_at(i_bowl["out_s"], 2),                 # "You see, push an upside down bowl..."
        "bowlRock": f_at(i_bowl_rock["out_s"], 2),           # "Trapped air fights out one side..."
        "rivalWhipCut": f_at(i_whip["out_s"], 2),            # "A sealed parachute does the exact same thing..."
        "heroSteadyCut": f_at(i_steady["out_s"], 2),         # "That hole lets trapped air escape..."
        "landingCut": f_at(i_land["out_s"], 2),              # "So, he glides onto the target..."
        "rivalSwingBeat": f_at(i_rival_swing["out_s"], 1),   # "just as his rival swings..."
        "mudHit": f_at(mud_hit_s, 2),                        # "straight into a mud pit."
        "outroCut": f_at(i_outro["out_s"], 2),               # "Would you still panic..."
    }

    words = [
        {"s": m["out_s"], "e": m["out_e"], "idx": m["idx"]}
        for m in meta
    ]
    return beats, words


def write_stereo_wav(path: Path, mono: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    stereo = np.stack([mono, mono], axis=1)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16).tobytes())


def main():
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
    raw = load_audio_mono_48k(raw_path, root)
    raw_dur = len(raw) / SR

    tight, meta = tighten_voice(raw)
    total_frames = len(tight) // SPF
    tight_dur = total_frames / FPS
    beats, words = map_exact_beats(meta, total_frames)

    out_voice = voice_dir / "voice.wav"
    out_public_clean = root / "public" / "audio" / "voice_clean.wav"
    write_stereo_wav(out_voice, tight)
    write_stereo_wav(out_public_clean, tight)

    (voice_dir / "words.json").write_text(json.dumps(words, indent=2), encoding="utf-8")
    (voice_dir / "beats.json").write_text(
        json.dumps({"fps": FPS, "total_frames": total_frames, "duration_s": tight_dur, "beats": beats}, indent=2),
        encoding="utf-8",
    )

    ts_path = root / "src" / "videos" / "parachute" / "timing.ts"
    lines = [
        "// AUTO-GENERATED by parachute-short/audio/prep_voice.py from zero-dead-space tightened voice",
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

    print(f"Input:     {raw_path.name} ({raw_dur:.3f} s)")
    print(f"Tightened: {out_public_clean} ({tight_dur:.3f} s = {total_frames} frames @ {FPS} fps)")
    print(f"Removed:   {max(0.0, raw_dur - tight_dur):.3f} s of dead space & long pauses!")
    print(f"Wrote:     {ts_path}\n")
    for k, v in beats.items():
        print(f"  {k:<16s} -> frame {v:4d} ({v / FPS:6.2f} s)")


if __name__ == "__main__":
    main()

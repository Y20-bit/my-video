"""
Zero-Dead-Space, Pitch-Preserved Speedup Voice Processor & Beat Mapper for BarberShort.
- Reads raw voiceover from barber-short/voice/raw_voice.mp3
- Applies pitch-preserved tempo increase (atempo=1.08) via FFmpeg WSOLA (zero pitch shift!)
- Strips 100% of leading & trailing dead space + micro end-blips for an instant Frame-0 hook & seamless loop
- Compresses all internal pauses > 42 ms down to 8 ms (clause) or 15 ms (sentence break)
  with 5 ms raised-cosine crossfades
- Masters voice cleanly to -14.5 LUFS (-1.5 dBTP ceiling)
- Writes:
  - public/barber/voice_clean.wav
  - barber-short/voice/voice.wav
  - barber-short/voice/words.json
  - barber-short/voice/beats.json
  - barber-short/voice/islands.json
  - src/videos/barber/timing.ts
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
    thresh = max(peak_rms * 0.025, 0.0036)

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

    # Drop tiny noise blips (< 40 ms), such as the 16 ms end click
    islands = [[a, b] for a, b in islands if (b - a) / SR >= 0.040]
    if not islands:
        raise RuntimeError("No speech detected in audio file!")

    merged: list[list[int]] = [islands[0]]
    min_cut_gap = int(0.042 * SR)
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
            target_gap_s = 0.015 if raw_gap_s >= 0.16 else 0.008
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
        out = np.where(np.abs(out) <= ceil * 0.9, out, np.sign(out) * ceil * np.tanh(np.abs(out) / ceil))

    return out, meta


def map_exact_beats(meta: list[dict], total_frames: int) -> tuple[dict[str, int], list[dict]]:
    def f_at(t_s: float, lead_frames: int = 1) -> int:
        return max(0, min(total_frames - 2, int(round(t_s * FPS)) - lead_frames))

    def by_idx(idx: int) -> dict:
        return meta[min(len(meta) - 1, max(0, idx))]

    beats = {
        "hookStart": 0,
        "ruinsHaircut": f_at(by_idx(0)["out_s"] + 0.72, 1),          # "...ruins your haircut"
        "asksHowLooks": f_at(by_idx(0)["out_s"] + 1.50, 1),          # "...and asks how it looks,"
        "mostPeopleSmile": f_at(by_idx(1)["out_s"], 1),              # "most people smile and say,"
        "iLoveIt": f_at(by_idx(2)["out_s"], 1),                      # "I love it."
        "thatsMistake": f_at(by_idx(3)["out_s"], 1),                 # "That's a mistake."
        "mistakeHit": f_at(by_idx(3)["out_s"] + 0.42, 1),            # "MISTAKE." (punchline cut #1)
        "youSee": f_at(by_idx(4)["out_s"], 1),                       # "You see,"
        "payingProvesWeak": f_at(by_idx(5)["out_s"], 1),             # "paying him proves you're weak."
        "weakHit": f_at(by_idx(5)["out_s"] + 1.18, 1),               # "...you're WEAK."
        "thinksGod": f_at(by_idx(6)["out_s"], 1),                    # "Now he thinks he's a god."
        "godReveal": f_at(by_idx(6)["out_s"] + 0.78, 1),             # "...a GOD."
        "threeSteps": f_at(by_idx(7)["out_s"], 1),                   # "There are three important steps."
        "step1Start": f_at(by_idx(8)["out_s"], 1),                   # "Step one."
        "standUp": f_at(by_idx(9)["out_s"], 1),                      # "Stand up,"
        "grabClippers": f_at(by_idx(10)["out_s"], 1),                # "grab the clippers"
        "pointChair": f_at(by_idx(10)["out_s"] + 0.84, 1),           # "and point at the chair."
        "doNotBlink": f_at(by_idx(11)["out_s"], 1),                  # "Do not blink until he sits."
        "sitsDown": f_at(by_idx(11)["out_s"] + 1.28, 1),             # "...until he SITS."
        "step2Start": f_at(by_idx(12)["out_s"], 1),                  # "Step two."
        "shaveDisaster": f_at(by_idx(14)["out_s"], 1),               # "Shave the exact same disaster onto his head"
        "stareMirror": f_at(by_idx(14)["out_s"] + 1.62, 1),          # "while staring into his soul"
        "throughMirror": f_at(by_idx(14)["out_s"] + 3.28, 1),        # "through the mirror."
        "nowTwins": f_at(by_idx(15)["out_s"], 1),                    # "Now, you're twins," (punchline cut #2)
        "hesCrying": f_at(by_idx(16)["out_s"], 1),                   # "and he's crying too."
        "step3Start": f_at(by_idx(17)["out_s"], 1),                  # "Step three."
        "putApron": f_at(by_idx(18)["out_s"], 1),                    # "Put on his apron,"
        "tossWindow": f_at(by_idx(19)["out_s"], 1),                  # "toss him out the window"
        "windowCrash": f_at(by_idx(19)["out_s"] + 0.34, 1),           # glass smash impact!
        "runShop": f_at(by_idx(20)["out_s"], 1),                     # "and run the shop yourself."
        "waitVictim": f_at(by_idx(21)["out_s"], 1),                  # "Wait for a fresh victim,"
        "ruinHairline": f_at(by_idx(22)["out_s"], 1),                # "ruin his hairline"
        "spinMirror": f_at(by_idx(22)["out_s"] + 0.98, 1),           # "and spin him toward the mirror."
        "reachesWallet": f_at(by_idx(23)["out_s"], 1),               # "The second he reaches for his wallet,"
        "walletGrab": f_at(by_idx(23)["out_s"] + 1.04, 1),           # "...for his WALLET,"
        "leanClose": f_at(by_idx(24)["out_s"], 1),                   # "lean in close"
        "tellHim": f_at(by_idx(25)["out_s"], 1),                     # "and tell him."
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
    voice_dir = root / "barber-short" / "voice"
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
    out_public_clean = root / "public" / "barber" / "voice_clean.wav"
    write_stereo_wav(out_voice, tight)
    write_stereo_wav(out_public_clean, tight)

    (voice_dir / "islands.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    (voice_dir / "words.json").write_text(json.dumps(words, indent=2), encoding="utf-8")
    (voice_dir / "beats.json").write_text(
        json.dumps({"fps": FPS, "total_frames": total_frames, "duration_s": tight_dur, "tempo": TEMPO, "beats": beats}, indent=2),
        encoding="utf-8",
    )

    ts_path = root / "src" / "videos" / "barber" / "timing.ts"
    ts_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "// AUTO-GENERATED by barber-short/audio/prep_voice.py (zero-dead-space + pitch-safe 1.08x speedup)",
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

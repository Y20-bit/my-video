"""
Zero-Dead-Space, Pitch-Preserved Speedup Voice Processor & Beat Mapper for TeacherMomShort.
- Reads raw voiceover from teacher-short/voice/raw_voice.mp3
- Applies pitch-preserved tempo increase (atempo=1.08) via FFmpeg WSOLA (zero pitch shift!)
- Strips 100% of leading & trailing dead space for an instant Frame-0 hook
- Compresses all internal pauses > 48 ms down to 10 ms (clause) or 22 ms (sentence break)
  with 6 ms raised-cosine crossfades
- Masters voice cleanly to -14.6 LUFS (-1.5 dBTP ceiling)
- Writes:
  - public/teacher/voice_clean.wav
  - teacher-short/voice/voice.wav
  - teacher-short/voice/words.json
  - teacher-short/voice/beats.json
  - teacher-short/voice/speech_env.json  (per-frame normalized voice RMS 0..1 for lip-sync!)
  - src/videos/teacher/timing.ts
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

    if not islands:
        raise RuntimeError("No speech detected in audio file!")

    merged: list[list[int]] = [islands[0]]
    min_cut_gap = int(0.048 * SR)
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
            target_gap_s = 0.022 if raw_gap_s >= 0.20 else 0.010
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

    chunks.append(np.zeros(int(0.006 * SR), dtype=np.float64))
    out = np.concatenate(chunks)
    rem = len(out) % SPF
    if rem != 0:
        out = np.concatenate([out, np.zeros(SPF - rem, dtype=np.float64)])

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
    def f_at(t_s: float, lead_frames: int = 1) -> int:
        return max(0, min(total_frames - 4, int(round(t_s * FPS)) - lead_frames))

    def by_idx(idx: int) -> dict:
        return meta[min(len(meta) - 1, max(0, idx))]

    beats = {
        "hookStart": 0,
        "teacherMomWord": f_at(by_idx(0)["out_s"] + 1.55, 1),       # "call your teacher MOM"
        "apologizeMistake": f_at(by_idx(1)["out_s"], 1),              # "apologizing is the worst mistake..."
        "youSee": f_at(by_idx(2)["out_s"], 1),                        # "You see,"
        "provesAccident": f_at(by_idx(3)["out_s"], 1),                # "apologizing proves it was an accident,"
        "socialLifeDies": f_at(by_idx(4)["out_s"], 1),                # "and your social life dies right there."
        "diesHit": f_at(by_idx(4)["out_s"] + 1.25, 1),                # "DIES right there"
        "fourSteps": f_at(by_idx(5)["out_s"], 1),                     # "There are four crucial steps."
        "step1First": f_at(by_idx(6)["out_s"], 1),                    # "First,"
        "dontBlink": f_at(by_idx(7)["out_s"], 1),                     # "don't blink."
        "sighLoudly": f_at(by_idx(8)["out_s"], 1),                    # "Sigh loudly and say,"
        "sorryMom": f_at(by_idx(9)["out_s"], 1),                      # "Sorry, mom,"
        "heroSigh": f_at(by_idx(9)["out_s"] + 0.92, 1),               # audible sigh + "I forgot..."
        "secretSchool": f_at(by_idx(9)["out_s"] + 1.95, 1),           # "...secret at school."
        "secretChild": f_at(by_idx(10)["out_s"], 1),                  # "Now the whole class thinks she's hiding a secret child."
        "secretChildPop": f_at(by_idx(10)["out_s"] + 1.80, 1),        # "...secret child."
        "step2Second": f_at(by_idx(11)["out_s"], 1),                  # "Second,"
        "turnToBully": f_at(by_idx(12)["out_s"], 1),                  # "slowly turn to the biggest bully in the back row and say,"
        "bullyReveal": f_at(by_idx(12)["out_s"] + 1.05, 1),           # "biggest bully in the back row"
        "cleanYourRoom": f_at(by_idx(13)["out_s"], 1),                # "She's still mad you didn't clean your room."
        "tooConfused": f_at(by_idx(14)["out_s"], 1),                  # "He'll be too confused to hit you,"
        "hitFreeze": f_at(by_idx(14)["out_s"] + 0.90, 1),             # "to hit you"
        "hesYourBrother": f_at(by_idx(15)["out_s"], 1),               # "and suddenly, everyone thinks he's your brother."
        "brotherReveal": f_at(by_idx(15)["out_s"] + 1.00, 1),         # "he's your brother"
        "step3Third": f_at(by_idx(16)["out_s"], 1),                   # "Third,"
        "strollToDesk": f_at(by_idx(17)["out_s"], 1),                 # "stroll up to her desk,"
        "loudSip": f_at(by_idx(19)["out_s"], 1),                      # "take a loud sip from her coffee mug,"
        "sipSlurp": f_at(by_idx(19)["out_s"] + 0.45, 1),              # mug sip peak
        "divorceLine": f_at(by_idx(20)["out_s"], 1),                  # "and tell the room she's been really stressed since the divorce."
        "divorceHit": f_at(by_idx(20)["out_s"] + 1.98, 1),            # "the DIVORCE."
        "watchSitDown": f_at(by_idx(21)["out_s"], 1),                 # "Watch her sit down and genuinely question her own memories."
        "chairImpact": f_at(by_idx(21)["out_s"] + 0.50, 1),           # teacher collapses into swivel chair
        "questionMemories": f_at(by_idx(21)["out_s"] + 1.50, 1),      # "question her own memories"
        "step4Finally": f_at(by_idx(22)["out_s"], 1),                 # "Finally,"
        "raiseHand": f_at(by_idx(23)["out_s"], 1),                    # "raise your hand politely and ask,"
        "waitInCar": f_at(by_idx(24)["out_s"], 1),                    # "Can I just wait in the car?"
        "snatchKeys": f_at(by_idx(25)["out_s"], 1),                   # "Then snatch your keys off the desk,"
        "keysGrab": f_at(by_idx(25)["out_s"] + 0.52, 1),              # exact hand grab off desk
        "sprintLot": f_at(by_idx(26)["out_s"], 1),                    # "sprint to the parking lot,"
        "doorBurst": f_at(by_idx(26)["out_s"] + 0.42, 1),             # burst out school door into sun
        "driveHome": f_at(by_idx(27)["out_s"], 1),                    # "and drive yourself home."
        "carPeelOut": f_at(by_idx(27)["out_s"] + 0.35, 1),            # tires peel out
        "becauseLoop": f_at(by_idx(28)["out_s"], 1),                  # "Because,"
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
    voice_dir = root / "teacher-short" / "voice"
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

    # Per-frame normalized speech envelope (0..1) for crisp mouth lip-sync on ones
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
    out_public_clean = root / "public" / "teacher" / "voice_clean.wav"
    write_stereo_wav(out_voice, tight)
    write_stereo_wav(out_public_clean, tight)

    (voice_dir / "words.json").write_text(json.dumps(words, indent=2), encoding="utf-8")
    (voice_dir / "beats.json").write_text(
        json.dumps({"fps": FPS, "total_frames": total_frames, "duration_s": tight_dur, "tempo": TEMPO, "beats": beats}, indent=2),
        encoding="utf-8",
    )

    ts_path = root / "src" / "videos" / "teacher" / "timing.ts"
    ts_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "// AUTO-GENERATED by teacher-short/audio/prep_voice.py (zero-dead-space + pitch-safe 1.08x speedup)",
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

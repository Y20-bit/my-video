"""Prepare tightened, pitch-preserved voiceover + timing metadata for SantaShort.

Usage:
    python santa-short/audio/prep_voice.py

Reads raw voiceover MP3 (if present locally) -> applies pitch-preserved 1.09x tempo ->
trims all dead spaces and overly long silences -> normalizes cleanly -> writes:
  - santa-short/voice/voice.wav
  - public/santa/voice_clean.wav
  - santa-short/voice/islands.json
  - santa-short/voice/beats.json
  - src/videos/santa/timing.ts
"""
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import dsp

SR = dsp.SR
FPS = 30
TARGET_FRAMES = 1150
TARGET_SAMPLES = int(round(TARGET_FRAMES / FPS * SR))  # 1,840,000 samples (38.333333 s)

RAW_MP3_CANDIDATES = [
    r"C:\Users\yoges\.gemini\antigravity\brain\bb527a2d-8ce1-4893-83c1-f467b388a117\.user_uploaded\uploaded_media_1797096676894.mp3",
    os.path.join(ROOT, "santa-short", "voice", "raw_voice.mp3"),
]
VOICE_WAV = os.path.join(ROOT, "santa-short", "voice", "voice.wav")
PUBLIC_VOICE = os.path.join(ROOT, "public", "santa", "voice_clean.wav")
ISLANDS_JSON = os.path.join(ROOT, "santa-short", "voice", "islands.json")
BEATS_JSON = os.path.join(ROOT, "santa-short", "voice", "beats.json")
TIMING_TS = os.path.join(ROOT, "src", "videos", "santa", "timing.ts")

ISLAND_TEXTS = [
    "If you catch Santa eating your cookies,",
    "most people run back to bed.",
    "That's a mistake.",
    "You see,",
    "he's already holding the milk.",
    "There are three important steps.",
    "First,",
    "flip on the lights,",
    "drop to your knees and cry,",
    "'Dad,'",
    "'you finally came back.'",
    "Watch him panic.",
    "He's too nice to break your heart twice.",
    "Make him sit on the couch and apologize for missing six birthdays.",
    "Second,",
    "while he's sweating,",
    "sneak onto the roof and hand Rudolph one single carrot.",
    "That reindeer has worked unpaid overtime for 200 years.",
    "He'll betray Santa in two seconds.",
    "Third,",
    "steal the sleigh, fly to the North Pole and lock the front door.",
    "You run Christmas now.",
    "Until next December,",
    "when you grab a glass of milk in some kid's kitchen",
    "and hear a tiny voice whisper,",
    "'Dad?'",
    "Because.",
]

# Sentence-ending islands get 12ms breath; mid-sentence clauses get 6ms breath
SENTENCE_END_INDICES = {1, 2, 4, 5, 10, 11, 12, 13, 16, 17, 18, 20, 21, 25, 26}


def find_raw_mp3():
    for p in RAW_MP3_CANDIDATES:
        if os.path.isfile(p):
            return p
    return None


def decode_and_speedup(mp3_path):
    """Pitch-preserved 1.09x tempo via ffmpeg WSOLA prior to exact RMS island slicing."""
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp = tf.name
    try:
        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", mp3_path,
            "-af", "atempo=1.09",
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le",
            tmp,
        ]
        subprocess.run(cmd, check=True)
        arr, sr = dsp.read_wav(tmp)
        assert sr == SR
        return arr[0]
    finally:
        if os.path.isfile(tmp):
            os.remove(tmp)


def polish_voice(x):
    """Studio clarity & warmth EQ + gentle leveling while preserving zero deadspaces."""
    y = dsp.hp(x, 78.0, order=2)
    y = dsp.peq(y, 230.0, -1.3, q=1.1)
    y = dsp.peq(y, 3100.0, 1.5, q=1.3)
    # Soft crest control above 0.55 so whisper & normal voice stay well balanced
    env = np.abs(y)
    gain = np.where(env > 0.45, (0.45 + 0.55 * (env - 0.45)) / (env + 1e-12), 1.0)
    return y * gain


def tighten_pauses(x):
    """Strip all deadspaces and tighten inter-clause silences while preserving breathiness."""
    hop = int(0.005 * SR)
    win = int(0.010 * SR)
    n_hops = max(1, (len(x) - win) // hop)
    rms = np.array([
        np.sqrt(np.mean(x[i * hop : i * hop + win] ** 2) + 1e-12)
        for i in range(n_hops)
    ])
    thr = rms.max() * 0.011
    active = rms > thr

    raw_iv = []
    i = 0
    while i < len(active):
        if active[i]:
            j = i
            while j < len(active) and active[j]:
                j += 1
            pad_a = max(0, (i - 3) * hop)
            pad_b = min(len(x), (j + 5) * hop)
            if raw_iv and (pad_a - raw_iv[-1][1]) / SR <= 0.045:
                raw_iv[-1][1] = pad_b
            else:
                raw_iv.append([pad_a, pad_b])
            i = j
        else:
            i += 1

    pieces = []
    islands_meta = []
    cur_sample = 0
    fade_n = int(0.003 * SR)

    for idx, (a, b) in enumerate(raw_iv):
        seg = np.array(x[a:b], dtype=np.float64, copy=True)
        if len(seg) > 2 * fade_n:
            r = dsp.ramp(fade_n, "cos")
            seg[:fade_n] *= r
            seg[-fade_n:] *= r[::-1]
        start_s = cur_sample / SR
        pieces.append(seg)
        cur_sample += len(seg)
        end_s = cur_sample / SR
        islands_meta.append({
            "index": idx,
            "start": round(start_s, 4),
            "end": round(end_s, 4),
            "dur": round(end_s - start_s, 4),
            "frameStart": int(round(start_s * FPS)),
            "frameEnd": int(round(end_s * FPS)),
            "text": ISLAND_TEXTS[idx] if idx < len(ISLAND_TEXTS) else "",
        })
        if idx < len(raw_iv) - 1:
            gap_s = 0.012 if idx in SENTENCE_END_INDICES else 0.006
            gap_n = int(round(gap_s * SR))
            pieces.append(np.zeros(gap_n, dtype=np.float64))
            cur_sample += gap_n

    out = np.concatenate(pieces)
    # Match exact video length (38.333333 s = 1150 frames @ 30fps)
    if len(out) < TARGET_SAMPLES:
        out = np.pad(out, (0, TARGET_SAMPLES - len(out)))
    else:
        out = out[:TARGET_SAMPLES]
        out[-fade_n:] *= dsp.ramp(fade_n, "cos")[::-1]
    return out, islands_meta


def compute_env(x):
    """Per-frame 0..1 vocal activity envelope at 30 fps (peaks ~1.0)."""
    spf = SR // FPS  # 1600
    env = []
    for f in range(TARGET_FRAMES):
        seg = x[f * spf : (f + 1) * spf]
        r = float(np.sqrt(np.mean(seg ** 2) + 1e-12)) if len(seg) else 0.0
        env.append(r)
    arr = np.array(env, dtype=np.float64)
    p95 = float(np.percentile(arr, 95)) or 1.0
    arr = np.clip(arr / (p95 * 1.05), 0.0, 1.0)
    return [round(float(v), 3) for v in arr]


def build_beats(islands):
    """Map exact key story cues onto tightened timeline timestamps."""
    def t_of(idx, offset=0.0):
        return round(islands[idx]["start"] + offset, 3)

    # Verified sub-clause offsets inside multi-clause islands from RMS syllable valleys
    beats = {
        "hookCaught": 0.0,
        "cookies": 0.98,
        "runBack": t_of(1),
        "mistakeCut": t_of(2),          # Hard Cut #1 (~3.26s, f=98)
        "youSee": t_of(3),
        "holdMilk": t_of(4),
        "threeSteps": t_of(5),
        "step1First": t_of(6),
        "flipLights": t_of(7),          # Switch flip inside I07 (~8.45s, f=254)
        "lightsOnSnap": round(t_of(7) + 0.08, 3),
        "dropKnees": t_of(8),
        "dadWord": t_of(9),
        "finallyBack": t_of(10),
        "watchPanic": t_of(11),
        "breakHeart": t_of(12),
        "sitCouch": t_of(13),           # "Make him sit on the couch"
        "couchLand": round(t_of(13) + 0.22, 3),
        "apologize": round(t_of(13) + 0.70, 3),
        "sixBirthdays": round(t_of(13) + 2.52, 3),
        "step2": t_of(14),
        "sweating": t_of(15),
        "sneakRoof": t_of(16),
        "handRudolph": round(t_of(16) + 1.05, 3),
        "oneCarrot": round(t_of(16) + 1.88, 3),
        "unpaidReindeer": t_of(17),
        "twoHundredYears": round(t_of(17) + 2.15, 3),
        "betraySanta": t_of(18),
        "step3": t_of(19),
        "stealSleigh": t_of(20),
        "flyNorthPole": round(t_of(20) + 0.95, 3),
        "lockDoor": round(t_of(20) + 2.05, 3),
        "padlockSnap": round(t_of(20) + 2.55, 3),
        "runChristmas": t_of(21),       # Hard Cut #2 (~31.43s, f=943)
        "nextDec": t_of(22),
        "grabMilk": t_of(23),
        "tinyVoice": t_of(24),
        "tinyDad": t_of(25),
        "because": t_of(26),
    }
    return beats


def write_timing_ts(beats, env, islands):
    os.makedirs(os.path.dirname(TIMING_TS), exist_ok=True)
    beat_lines = "\n".join(
        f"  {k}: {v:.3f}, // f {int(round(v * FPS))}"
        for k, v in beats.items()
    )
    frame_lines = "\n".join(
        f"  {k}: {int(round(v * FPS))},"
        for k, v in beats.items()
    )
    island_lines = "\n".join(
        f"  {{ s: {it['start']:.3f}, e: {it['end']:.3f}, fs: {it['frameStart']}, fe: {it['frameEnd']} }},"
        for it in islands
    )
    env_chunks = [
        "  " + ", ".join(f"{v:.3f}" for v in env[i : i + 15]) + ","
        for i in range(0, len(env), 15)
    ]
    ts = f"""// Auto-generated by santa-short/audio/prep_voice.py — DO NOT HAND-EDIT
export const FPS = {FPS};
export const TOTAL_FRAMES = {TARGET_FRAMES};
export const DURATION = TOTAL_FRAMES / FPS; // {TARGET_FRAMES / FPS:.6f}s

/** Hard cuts are used strictly for the two punchlines only. */
export const HARD_CUT_FRAMES = [
  {int(round(beats["mistakeCut"] * FPS))}, // "That's a mistake."
  {int(round(beats["runChristmas"] * FPS))}, // "You run Christmas now."
] as const;

export const BEATS = {{
{beat_lines}
}} as const;

export const F = {{
{frame_lines}
}} as const;

export const ISLANDS: ReadonlyArray<{{ s: number; e: number; fs: number; fe: number }}> = [
{island_lines}
];

export const VOICE_ENV: ReadonlyArray<number> = [
{chr(10).join(env_chunks)}
];

export function voiceAt(frame: number): number {{
  const i = ((Math.round(frame) % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
  return VOICE_ENV[i] ?? 0;
}}
"""
    with open(TIMING_TS, "w", encoding="utf-8") as f:
        f.write(ts)


def main():
    os.makedirs(os.path.dirname(VOICE_WAV), exist_ok=True)
    os.makedirs(os.path.dirname(PUBLIC_VOICE), exist_ok=True)

    raw_mp3 = find_raw_mp3()
    if raw_mp3:
        print(f"Processing raw MP3: {raw_mp3}")
        x_fast = decode_and_speedup(raw_mp3)
        x_tight, islands = tighten_pauses(x_fast)
        x_polished = polish_voice(x_tight)
        x_norm = dsp.norm_to(x_polished, -15.0, mode="integrated")
        peak = np.abs(x_norm).max()
        if peak > 0.89:
            x_norm *= 0.89 / peak
        dsp.write_wav(VOICE_WAV, x_norm[np.newaxis, :], bits=16)
    elif os.path.isfile(VOICE_WAV):
        print(f"Using committed voice WAV: {VOICE_WAV}")
        arr, sr = dsp.read_wav(VOICE_WAV)
        assert sr == SR
        x_norm = arr[0][:TARGET_SAMPLES]
        if len(x_norm) < TARGET_SAMPLES:
            x_norm = np.pad(x_norm, (0, TARGET_SAMPLES - len(x_norm)))
        with open(ISLANDS_JSON, "r", encoding="utf-8") as f:
            islands = json.load(f)
    else:
        raise FileNotFoundError("Neither raw voiceover MP3 nor santa-short/voice/voice.wav found")

    # Save clean stereo/mono voice copy to public/santa/voice_clean.wav for reference/CI
    dsp.write_wav(PUBLIC_VOICE, x_norm[np.newaxis, :], bits=16)

    with open(ISLANDS_JSON, "w", encoding="utf-8") as f:
        json.dump(islands, f, indent=2)

    beats = build_beats(islands)
    with open(BEATS_JSON, "w", encoding="utf-8") as f:
        json.dump(beats, f, indent=2)

    env = compute_env(x_norm)
    write_timing_ts(beats, env, islands)

    # Measure active voice RMS (> -45 dBFS blocks) for Foley 80% calibration
    hop = int(0.02 * SR)
    rms_blocks = [
        float(np.sqrt(np.mean(x_norm[i : i + hop] ** 2)))
        for i in range(0, len(x_norm) - hop + 1, hop)
    ]
    active_blocks = [r for r in rms_blocks if r > dsp.dbg(-45.0)]
    active_rms = float(np.sqrt(np.mean(np.square(active_blocks)))) if active_blocks else 0.0
    print(f"Voice saved -> {VOICE_WAV} ({len(x_norm)/SR:.4f}s, {TARGET_FRAMES}f @ {FPS}fps)")
    print(f"Integrated: {dsp.integrated(x_norm):.2f} LUFS | True peak: {dsp.true_peak(x_norm):.2f} dBTP")
    print(f"Active Voice RMS: {active_rms:.5f} ({20*np.log10(active_rms+1e-12):.2f} dBFS) | Islands: {len(islands)}")
    print("Key beats (frames):", {k: int(round(v * FPS)) for k, v in list(beats.items())[:12]})


if __name__ == "__main__":
    main()

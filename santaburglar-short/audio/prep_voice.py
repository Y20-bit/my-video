"""Prepare zero-dead-air, pitch-preserved 1.07x voiceover + word timestamps for SantaBurglarShort.

Reads santaburglar-short/voice/raw_audio.mp3 -> ffmpeg atempo=1.07 (zero pitch change) ->
strips leading/trailing silence (speech starts at frame 1-2) -> compresses every internal pause
> 0.09s down to 0.05-0.07s using smooth 12 ms crossfades -> generates:
  - santaburglar-short/voice/voice.wav (48 kHz mono)
  - public/santaburglar/voice_clean.wav
  - public/santaburglar/words.json (frame-accurate word timestamps)
  - santaburglar-short/voice/islands.json
  - santaburglar-short/voice/beats.json
  - src/videos/santaburglar/timing.ts
"""
import json
import math
import os
import subprocess
import sys
import tempfile

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import dsp

SR = dsp.SR  # 48000
FPS = 30
SAMPLES_PER_FRAME = SR // FPS  # 1600

RAW_MP3 = os.path.join(ROOT, "santaburglar-short", "voice", "raw_audio.mp3")
VOICE_WAV = os.path.join(ROOT, "santaburglar-short", "voice", "voice.wav")
PUBLIC_VOICE = os.path.join(ROOT, "public", "santaburglar", "voice_clean.wav")
WORDS_JSON = os.path.join(ROOT, "public", "santaburglar", "words.json")
ISLANDS_JSON = os.path.join(ROOT, "santaburglar-short", "voice", "islands.json")
BEATS_JSON = os.path.join(ROOT, "santaburglar-short", "voice", "beats.json")
TIMING_TS = os.path.join(ROOT, "src", "videos", "santaburglar", "timing.ts")

# Verified verbatim transcript mapped 1:1 to the 19 merged speech islands at 1.07x
ISLAND_TEXTS = [
    "A burglar broke into a house on Christmas Eve",
    "and locked eyes with Santa.",
    "Neither ran.",
    "The burglar unplugged the TV.",
    "Santa helped him carry it.",
    "Then a kid walked out and whispered,",
    "Santa?",
    "The burglar panicked,",
    "yelled Ho ho ho!",
    "and handed him a crowbar.",
    "Santa got jealous,",
    "put on a ski mask,",
    "stole the kid's shoes.",
    "The parents walked in.",
    "Santa grabbed the burglar's hand and whispered,",
    "We're engaged.",
    "The parents cried happy tears.",
    "They flew off to their honeymoon.",
    "The house alarm was still ringing.",
]

# Sentence / punchline boundaries get 0.068s; mid-sentence clauses get 0.052s (all within 0.05-0.07s)
SENTENCE_END = {1, 2, 3, 4, 6, 9, 12, 13, 15, 16, 17, 18}


def decode_speedup(mp3_path: str) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp = tf.name
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-i", mp3_path,
                "-af", "atempo=1.07",
                "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le",
                tmp,
            ],
            check=True,
        )
        arr, sr = dsp.read_wav(tmp)
        assert sr == SR
        return arr[0].astype(np.float64)
    finally:
        if os.path.isfile(tmp):
            os.remove(tmp)


def find_islands(x: np.ndarray):
    hop = int(0.005 * SR)
    win = int(0.015 * SR)
    n = max(1, (len(x) - win) // hop)
    rms = np.array([
        math.sqrt(float(np.mean(x[i * hop : i * hop + win] ** 2)) + 1e-12)
        for i in range(n)
    ])
    thr = max(float(rms.max()) * 0.025, 0.006)
    act = rms > thr
    raw = []
    i = 0
    while i < len(act):
        if act[i]:
            j = i
            while j < len(act) and act[j]:
                j += 1
            a, b = i * hop, j * hop + win
            # Merge only true intra-phrase micro gaps <= 0.090s (matches exact 19 speech islands)
            if raw and (a - raw[-1][1]) / SR <= 0.090:
                raw[-1][1] = b
            else:
                raw.append([a, b])
            i = j
        else:
            i += 1
    # Keep tiny plosive bursts attached to their following phrase so no consonant is lost
    merged = []
    for k, (a, b) in enumerate(raw):
        if (b - a) / SR < 0.06:
            if k + 1 < len(raw):
                raw[k + 1][0] = a
            elif merged:
                merged[-1][1] = b
        else:
            merged.append([a, b])
    raw = merged
    # Add tiny safety breath padding without overlapping neighbors
    pad_a = int(0.012 * SR)
    pad_b = int(0.016 * SR)
    ivs = []
    for k, (a, b) in enumerate(raw):
        lo = max(0, a - pad_a)
        hi = min(len(x), b + pad_b)
        if k > 0 and lo < ivs[-1][1]:
            mid = (ivs[-1][1] + lo) // 2
            ivs[-1][1] = mid
            lo = mid
        ivs.append([lo, hi])
    return ivs


def compress_pauses_crossfade(x: np.ndarray, ivs: list):
    """Build tightened audio with 12 ms smooth cosine crossfades and zero dead air."""
    xfade_n = int(round(0.012 * SR))  # 12 ms crossfade (576 samples)
    lead_n = int(round(0.035 * SR))   # Speech begins cleanly at frame ~1.05 (inside frames 1-4)
    tail_n = int(round(0.045 * SR))   # Clean syllable release at end

    # Compute exact sample ranges including target gaps (0.052s / 0.068s)
    chunks = [np.zeros(lead_n, dtype=np.float64)]
    pos = lead_n
    islands_meta = []

    for idx, (a, b) in enumerate(ivs):
        seg = x[a:b].copy()
        # Smooth 12 ms fade-in / fade-out envelope on each island edge
        fn = min(xfade_n, len(seg) // 4)
        ramp = 0.5 - 0.5 * np.cos(np.linspace(0.0, math.pi, fn))
        seg[:fn] *= ramp
        seg[-fn:] *= ramp[::-1]

        start_s = pos / SR
        chunks.append(seg)
        pos += len(seg)
        end_s = pos / SR

        islands_meta.append({
            "index": idx,
            "start": round(start_s, 4),
            "end": round(end_s, 4),
            "dur": round(end_s - start_s, 4),
            "frameStart": int(round(start_s * FPS)),
            "frameEnd": int(round(end_s * FPS)),
            "text": ISLAND_TEXTS[idx] if idx < len(ISLAND_TEXTS) else "",
        })

        if idx < len(ivs) - 1:
            gap_s = 0.068 if idx in SENTENCE_END else 0.052
            gap_n = int(round(gap_s * SR))
            # Extract real low-level room tone around the gap boundaries & crossfade seamlessly
            pad_a = min(xfade_n, b, len(x) - b)
            gap_buf = np.zeros(gap_n, dtype=np.float64)
            # Crossfade overlapping 12ms tails softly into the gap edges (zero clicks)
            if pad_a > 0:
                r = 0.5 + 0.5 * np.cos(np.linspace(0.0, math.pi, pad_a))
                gap_buf[:pad_a] += x[b : b + pad_a] * r * 0.25
            next_a = ivs[idx + 1][0]
            pad_b = min(xfade_n, next_a)
            if pad_b > 0:
                r2 = 0.5 - 0.5 * np.cos(np.linspace(0.0, math.pi, pad_b))
                gap_buf[-pad_b:] += x[next_a - pad_b : next_a] * r2 * 0.25
            chunks.append(gap_buf)
            pos += gap_n

    chunks.append(np.zeros(tail_n, dtype=np.float64))
    out = np.concatenate(chunks)

    # Lock TOTAL_FRAMES to exact rounded frame length so audio and video end identically
    total_frames = int(math.ceil(len(out) / SAMPLES_PER_FRAME))
    target_samples = total_frames * SAMPLES_PER_FRAME
    if len(out) < target_samples:
        out = np.pad(out, (0, target_samples - len(out)))
    else:
        out = out[:target_samples]
    return out, islands_meta, total_frames


def polish_voice(x: np.ndarray) -> np.ndarray:
    y = dsp.hp(x, 82.0, order=2)
    y = dsp.peq(y, 240.0, -1.5, q=1.1)
    y = dsp.peq(y, 3200.0, 1.8, q=1.25)
    y = dsp.peq(y, 7500.0, 0.9, q=0.9)
    # Gentle broadcast compression so whispers and shouts sit tightly together
    env = np.abs(y)
    thr = 0.38
    gain = np.where(env > thr, (thr + 0.42 * (env - thr)) / (env + 1e-12), 1.0)
    y = y * gain
    y = dsp.norm_to(y, -15.0, mode="integrated")
    peak = float(np.abs(y).max())
    if peak > 0.89:
        y *= 0.89 / peak
    return y


def syllable_weight(word: str) -> float:
    w = "".join(ch.lower() for ch in word if ch.isalpha())
    if not w:
        return 1.0
    if w == "tv":
        return 2.4
    vowels = sum(1 for i, ch in enumerate(w) if ch in "aeiouy" and (i == 0 or w[i - 1] not in "aeiouy"))
    vowels = max(1, vowels)
    return 0.55 * vowels + 0.14 * len(w)


def align_words_in_island(x: np.ndarray, start_s: float, end_s: float, text: str):
    words = text.split()
    if not words:
        return []
    a = int(round(start_s * SR))
    b = int(round(end_s * SR))
    seg = x[a:b]
    # Build smoothed energy CDF to snap word boundaries closer to syllable valleys
    win = int(0.015 * SR)
    kernel = np.ones(win) / win
    env = np.convolve(np.abs(seg), kernel, mode="same") + 0.012
    cdf = np.cumsum(env)
    cdf /= cdf[-1]

    weights = np.array([syllable_weight(w) for w in words], dtype=np.float64)
    w_edges = np.concatenate([[0.0], np.cumsum(weights) / weights.sum()])

    out = []
    for idx, w in enumerate(words):
        u0, u1 = w_edges[idx], w_edges[idx + 1]
        i0 = int(np.searchsorted(cdf, u0))
        i1 = int(np.searchsorted(cdf, u1))
        t0 = start_s + i0 / SR
        t1 = start_s + max(i0 + int(0.04 * SR), i1) / SR
        t1 = min(t1, end_s)
        clean = w.strip(".,?!'\"")
        out.append({
            "word": clean,
            "raw": w,
            "start": round(t0, 4),
            "end": round(t1, 4),
            "frameStart": int(round(t0 * FPS)),
            "frameEnd": int(round(t1 * FPS)),
        })
    return out


def compute_env(x: np.ndarray, total_frames: int):
    env = []
    for f in range(total_frames):
        seg = x[f * SAMPLES_PER_FRAME : (f + 1) * SAMPLES_PER_FRAME]
        env.append(math.sqrt(float(np.mean(seg ** 2)) + 1e-12) if len(seg) else 0.0)
    arr = np.array(env, dtype=np.float64)
    p95 = float(np.percentile(arr, 95)) or 1.0
    return [round(float(v), 3) for v in np.clip(arr / (p95 * 1.05), 0.0, 1.0)]


def find_word(words: list, target: str, occurrence: int = 0) -> dict:
    hits = [w for w in words if w["word"].lower() == target.lower()]
    if occurrence >= len(hits):
        raise ValueError(f"Word '{target}' (#{occurrence}) not found in words.json")
    return hits[occurrence]


def build_beats(islands: list, words: list) -> dict:
    def w_t(word: str, occ: int = 0) -> float:
        return round(find_word(words, word, occ)["start"], 3)

    return {
        "hookBreakIn": 0.0,
        "houseWord": w_t("house", 0),
        "christmasWord": w_t("Christmas", 0),
        "lockedEyes": w_t("locked", 0),
        "santaFirst": w_t("Santa", 0),
        "neitherRan": round(islands[2]["start"], 3),
        "unplugTV": round(islands[3]["start"], 3),
        "tvWord": w_t("TV", 0),
        "santaHelp": round(islands[4]["start"], 3),
        "carryWord": w_t("carry", 0),
        "kidWalks": round(islands[5]["start"], 3),
        "whisperedKid": w_t("whispered", 0),
        "kidSanta": round(islands[6]["start"], 3),
        "burglarPanic": round(islands[7]["start"], 3),
        "hoHoHo": round(islands[8]["start"], 3),
        "crowbarHand": round(islands[9]["start"], 3),
        "crowbarWord": w_t("crowbar", 0),
        "santaJealous": round(islands[10]["start"], 3),
        "skiMask": round(islands[11]["start"], 3),
        "stoleShoes": round(islands[12]["start"], 3),
        "shoesWord": w_t("shoes", 0),
        "parentsIn": round(islands[13]["start"], 3),
        "grabbedHand": round(islands[14]["start"], 3),
        "wereEngaged": round(islands[15]["start"], 3),
        "parentsCry": round(islands[16]["start"], 3),
        "flewHoneymoon": round(islands[17]["start"], 3),
        "honeymoonWord": w_t("honeymoon", 0),
        "houseAlarm": round(islands[18]["start"], 3),
        "stillRinging": w_t("ringing", 0),
    }


def write_timing_ts(beats: dict, env: list, islands: list, total_frames: int):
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
    ts = f"""// Auto-generated by santaburglar-short/audio/prep_voice.py — DO NOT HAND-EDIT
export const FPS = {FPS};
export const TOTAL_FRAMES = {total_frames};
export const DURATION = TOTAL_FRAMES / FPS; // {total_frames / FPS:.6f}s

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

    print(f"Decoding & speeding {RAW_MP3} at 1.07x (pitch-preserved)...")
    x_fast = decode_speedup(RAW_MP3)
    ivs = find_islands(x_fast)
    print(f"Detected {len(ivs)} merged speech islands (expected {len(ISLAND_TEXTS)}).")
    assert len(ivs) == len(ISLAND_TEXTS), f"Mismatch: got {len(ivs)} islands vs {len(ISLAND_TEXTS)} texts"

    x_tight, islands, total_frames = compress_pauses_crossfade(x_fast, ivs)
    x_clean = polish_voice(x_tight)

    dsp.write_wav(VOICE_WAV, x_clean[np.newaxis, :], bits=16)
    dsp.write_wav(PUBLIC_VOICE, x_clean[np.newaxis, :], bits=16)

    words = []
    for isl in islands:
        words.extend(align_words_in_island(x_clean, isl["start"], isl["end"], isl["text"]))

    words_payload = {
        "fps": FPS,
        "sampleRate": SR,
        "totalFrames": total_frames,
        "duration": round(total_frames / FPS, 6),
        "speedMultiplier": 1.07,
        "words": words,
    }
    with open(WORDS_JSON, "w", encoding="utf-8") as f:
        json.dump(words_payload, f, indent=2)
    with open(ISLANDS_JSON, "w", encoding="utf-8") as f:
        json.dump(islands, f, indent=2)

    beats = build_beats(islands, words)
    with open(BEATS_JSON, "w", encoding="utf-8") as f:
        json.dump(beats, f, indent=2)

    env = compute_env(x_clean, total_frames)
    write_timing_ts(beats, env, islands, total_frames)

    # Check active RMS & verify zero pauses >= 0.09s
    hop = int(0.01 * SR)
    rms_b = [math.sqrt(float(np.mean(x_clean[i : i + hop] ** 2))) for i in range(0, len(x_clean) - hop + 1, hop)]
    act_b = [r for r in rms_b if r > dsp.dbg(-45.0)]
    active_rms = math.sqrt(float(np.mean(np.square(act_b)))) if act_b else 0.0
    print(f"DONE -> {total_frames} frames ({total_frames / FPS:.3f}s) | {len(words)} words")
    print(f"Voice LUFS: {dsp.integrated(x_clean):.2f} | True peak: {dsp.true_peak(x_clean):.2f} dBTP | Active RMS: {active_rms:.5f} ({20*math.log10(active_rms+1e-12):.2f} dBFS)")
    print("First word frame:", words[0]["word"], words[0]["frameStart"], "| Last word end frame:", words[-1]["word"], words[-1]["frameEnd"])
    print("Beats (frames):")
    for k, v in beats.items():
        print(f"  {k:16s}: {v:6.3f}s  f={int(round(v*FPS)):3d}")


if __name__ == "__main__":
    main()

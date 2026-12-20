"""Prepare snappy, pitch-preserved 1.06x voiceover + anime action pockets + word timestamps for ToeTableShort.

Reads toetable-short/voice/raw_audio.mp3 -> ffmpeg atempo=1.06 (zero pitch change) ->
strips 100% of leading/trailing silence (speech starts at frame 2 = 0.06s) ->
compresses filler pauses (0.12-0.45s) down to 0.06-0.08s with smooth 12 ms crossfades ->
preserves/inserts crisp 0.55-1.10s anime action pockets at power-ups, clashes, and punchlines ->
writes:
  - toetable-short/voice/voice.wav (48 kHz mono)
  - public/toetable/voice_clean.wav
  - public/toetable/words.json
  - toetable-short/voice/islands.json
  - toetable-short/voice/beats.json
  - src/videos/toetable/timing.ts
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

RAW_MP3 = os.path.join(ROOT, "toetable-short", "voice", "raw_audio.mp3")
VOICE_WAV = os.path.join(ROOT, "toetable-short", "voice", "voice.wav")
PUBLIC_VOICE = os.path.join(ROOT, "public", "toetable", "voice_clean.wav")
WORDS_JSON = os.path.join(ROOT, "public", "toetable", "words.json")
ISLANDS_JSON = os.path.join(ROOT, "toetable-short", "voice", "islands.json")
BEATS_JSON = os.path.join(ROOT, "toetable-short", "voice", "beats.json")
TIMING_TS = os.path.join(ROOT, "src", "videos", "toetable", "timing.ts")

# Verbatim transcript mapped 1:1 to the 25 detected speech islands at atempo=1.06
ISLAND_TEXTS = [
    "I challenged a wooden coffee table to a fight to the death because it clipped my pinky toe at 2 a.m.",
    "Normal people hop around and whisper a bad word.",
    "I set my coffee down gently.",
    "It didn't even apologize.",
    "It just sat there,",
    "mocking me.",
    "So I powered up to 300%.",
    "My goggles flared gold,",
    "the floor shattered, and I vanished at light speed.",
    "50 punches in one second.",
    "Every window on the block exploded.",
    "When the smoke cleared,",
    "the table didn't have a scratch.",
    "Now it was personal.",
    "I jumped above the roof,",
    "summoned a glowing energy sword, and sliced the entire house in half.",
    "The house is gone.",
    "My coffee didn't spill a drop.",
    "And right in the crater sits the table,",
    "completely untouched.",
    "I stepped forward,",
    "clipped my other toe.",
    "So tell me,",
    "am I crazy,",
    "or does it make sense why?",
]

# Gap BEFORE island index i (in seconds).
# Filler gaps: 0.06-0.08s (tight, snappy).
# Action/comedy pockets: 0.55-1.10s so anime impacts & deadpan stares land cleanly.
GAP_BEFORE = {
    0: 0.055,  # speech starts cleanly at frame ~2
    1: 0.075,
    2: 0.078,
    3: 0.078,
    4: 0.065,
    5: 0.140,  # tiny deadpan pause before "mocking me."
    6: 0.650,  # PRESERVED (raw 0.61s): goggles pull down & gleam beat
    7: 0.580,  # ACTION POCKET: Super Saiyan 300% power-up bass drop & aura ignite
    8: 0.065,
    9: 0.560,  # ACTION POCKET: Instant Transmission ZWOOP teleport
    10: 0.660, # ACTION POCKET: 50-punch barrage flurry + impact flash
    11: 0.078,
    12: 0.068,
    13: 0.580, # COMEDY/DEADPAN POCKET: smoke clears, unscratched table, music cut
    14: 0.078,
    15: 0.065,
    16: 1.080, # CLIMAX ACTION POCKET: energy sword slash + 2f B&W impact + house splits!
    17: 0.078,
    18: 0.078,
    19: 0.065,
    20: 0.560, # DEADPAN POCKET: stare at untouched table in crater
    21: 0.065,
    22: 0.680, # PUNCHLINE POCKET: hollow wood *THWACK* + silent shock freeze!
    23: 0.068,
    24: 0.068,
}
TAIL_PAD = 0.220  # short crisp loop pad so frame N matches frame 0 seamlessly


def decode_speedup(mp3_path: str) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp = tf.name
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-i", mp3_path,
                "-af", "atempo=1.06",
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
    thr = max(float(rms.max()) * 0.022, 0.005)
    act = rms > thr
    raw = []
    i = 0
    while i < len(act):
        if act[i]:
            j = i
            while j < len(act) and act[j]:
                j += 1
            a, b = i * hop, j * hop + win
            if raw and (a - raw[-1][1]) / SR <= 0.115:
                raw[-1][1] = b
            else:
                raw.append([a, b])
            i = j
        else:
            i += 1
    return raw


def syllable_weight(w: str) -> float:
    w_clean = "".join(ch.lower() for ch in w if ch.isalnum())
    if not w_clean:
        return 0.5
    if w_clean == "300":
        return 4.0
    if w_clean == "50":
        return 2.0
    if w_clean in ("2", "am"):
        return 1.6
    vowels = sum(1 for ch in w_clean if ch in "aeiouy")
    return max(0.85, vowels * 1.15 + len(w_clean) * 0.14)


def main():
    os.makedirs(os.path.dirname(VOICE_WAV), exist_ok=True)
    os.makedirs(os.path.dirname(PUBLIC_VOICE), exist_ok=True)
    os.makedirs(os.path.dirname(TIMING_TS), exist_ok=True)

    print("Decoding raw_audio.mp3 at 1.06x (pitch-preserved)...")
    x = decode_speedup(RAW_MP3)
    raw = find_islands(x)
    print(f"Detected {len(raw)} speech islands (expected {len(ISLAND_TEXTS)})")
    assert len(raw) == len(ISLAND_TEXTS), f"Mismatch: {len(raw)} vs {len(ISLAND_TEXTS)}"

    # Pad each island slightly so consonants aren't clipped, then apply 12 ms smooth fade edges
    fade_n = int(0.012 * SR)
    pad_l = int(0.014 * SR)
    pad_r = int(0.020 * SR)
    cos_in = 0.5 - 0.5 * np.cos(np.linspace(0, math.pi, fade_n))
    cos_out = cos_in[::-1]

    chunks = []
    islands_out = []
    words_out = []
    cur = 0

    for idx, ((a, b), text) in enumerate(zip(raw, ISLAND_TEXTS)):
        gap_s = GAP_BEFORE.get(idx, 0.070)
        gap_n = int(round(gap_s * SR))
        if gap_n > 0:
            chunks.append(np.zeros(gap_n, dtype=np.float64))
            cur += gap_n

        s0 = max(0, a - pad_l)
        s1 = min(len(x), b + pad_r)
        seg = x[s0:s1].copy()
        if len(seg) > 2 * fade_n:
            seg[:fade_n] *= cos_in
            seg[-fade_n:] *= cos_out

        t0 = cur / SR
        t1 = (cur + len(seg)) / SR
        islands_out.append({
            "index": idx,
            "start": round(t0, 4),
            "end": round(t1, 4),
            "dur": round(t1 - t0, 4),
            "text": text,
        })

        # Proportional syllable-weighted word timestamps inside the island (tight within speech)
        speech_t0 = (cur + (a - s0)) / SR
        speech_t1 = (cur + (b - s0)) / SR
        toks = text.split()
        weights = [syllable_weight(w) for w in toks]
        wsum = sum(weights)
        wt = speech_t0
        for tok, wt_k in zip(toks, weights):
            wdur = (speech_t1 - speech_t0) * (wt_k / wsum)
            words_out.append({
                "word": tok,
                "start": round(wt, 4),
                "end": round(wt + wdur, 4),
                "island": idx,
            })
            wt += wdur

        chunks.append(seg)
        cur += len(seg)

    # Short loop tail pad, rounded up cleanly to exact integer frames!
    tail_n = int(round(TAIL_PAD * SR))
    chunks.append(np.zeros(tail_n, dtype=np.float64))
    cur += tail_n
    total_frames = int(math.ceil(cur / SAMPLES_PER_FRAME))
    target_samples = total_frames * SAMPLES_PER_FRAME
    if target_samples > cur:
        chunks.append(np.zeros(target_samples - cur, dtype=np.float64))
    y = np.concatenate(chunks)[:target_samples]

    # Gentle high-pass + broadcast voice clarity (zero harshness, preserve natural warmth)
    y = dsp.hp(y, 75, order=2)
    y = dsp.peq(y, 260, -1.2, q=1.1)   # clean subtle mud
    y = dsp.peq(y, 3200, +1.8, q=1.0)  # gentle presence
    pk = float(np.max(np.abs(y)))
    if pk > 1e-5:
        y = y / pk * 0.88

    dsp.write_wav(VOICE_WAV, y[None, :], bits=16)
    dsp.write_wav(PUBLIC_VOICE, y[None, :], bits=16)

    with open(ISLANDS_JSON, "w", encoding="utf-8") as f:
        json.dump(islands_out, f, indent=2)
    with open(WORDS_JSON, "w", encoding="utf-8") as f:
        json.dump(words_out, f, indent=2)

    # Named beat helper: search first matching word (lowercased, punctuation stripped)
    def find_w(needle: str, after: float = 0.0, island: int = None) -> float:
        nd = needle.lower()
        for w in words_out:
            if w["start"] < after:
                continue
            if island is not None and w["island"] != island:
                continue
            clean = "".join(ch for ch in w["word"].lower() if ch.isalnum())
            if clean == nd:
                return w["start"]
        raise ValueError(f"Word not found: {needle} (after={after}, island={island})")

    def isl_start(i: int) -> float:
        return islands_out[i]["start"]

    def isl_end(i: int) -> float:
        return islands_out[i]["end"]

    beats = {
        "hookStart": isl_start(0),
        "coffeeTable": find_w("table", island=0),
        "fightDeath": find_w("fight", island=0),
        "clippedToe": find_w("clipped", island=0),
        "pinkyToe": find_w("pinky", island=0),
        "at2am": find_w("2", island=0),
        "normalPeople": isl_start(1),
        "hopAround": find_w("hop", island=1),
        "badWord": find_w("bad", island=1),
        "setCoffee": isl_start(2),
        "coffeeDown": find_w("down", island=2),
        "noApology": isl_start(3),
        "satThere": isl_start(4),
        "mockingMe": isl_start(5),
        "goggleGleam": round(isl_end(5) + 0.14, 4), # right inside the preserved pocket!
        "poweredUp": isl_start(6),
        "threeHundred": find_w("300", island=6),
        "auraBurst": round(isl_end(6) + 0.06, 4),   # bass drop & SSJ golden ignition
        "gogglesFlared": isl_start(7),
        "flaredGold": find_w("gold", island=7),
        "floorShattered": isl_start(8),
        "vanished": find_w("vanished", island=8),
        "lightSpeed": find_w("light", island=8),
        "teleportZwoop": round(isl_end(8) + 0.08, 4),
        "fiftyPunches": isl_start(9),
        "barragePeak": round(isl_end(9) + 0.04, 4), # 50-punch fury + B&W impact flash
        "windowsExplode": isl_start(10),
        "explodedWord": find_w("exploded", island=10),
        "smokeCleared": isl_start(11),
        "tableUnscratched": isl_start(12),
        "scratchWord": find_w("scratch", island=12),
        "deadpanSilence": round(isl_end(12) + 0.06, 4),
        "nowPersonal": isl_start(13),
        "personalWord": find_w("personal", island=13),
        "jumpedRoof": isl_start(14),
        "summonedSword": isl_start(15),
        "swordWord": find_w("sword", island=15),
        "slicedHouse": find_w("sliced", island=15),
        "slashImpact": round(isl_end(15) + 0.12, 4), # 2f B&W impact + 4f hitstop + house splits!
        "houseSplit": round(isl_end(15) + 0.42, 4),
        "houseGone": isl_start(16),
        "coffeeSafe": isl_start(17),
        "dropWord": find_w("drop", island=17),
        "craterTable": isl_start(18),
        "untouched": isl_start(19),
        "craterStare": round(isl_end(19) + 0.06, 4),
        "steppedForward": isl_start(20),
        "clippedOther": isl_start(21),
        "otherToe": find_w("other", island=21),
        "toeThwack": round(isl_end(21) - 0.12, 4),
        "shockFreeze": round(isl_end(21) + 0.08, 4),
        "soTellMe": isl_start(22),
        "amICrazy": isl_start(23),
        "makesSense": isl_start(24),
        "endSec": round(target_samples / SR, 4),
    }

    with open(BEATS_JSON, "w", encoding="utf-8") as f:
        json.dump(beats, f, indent=2)

    # Emit exact frame-locked TypeScript timing constants
    def to_f(sec: float) -> int:
        return int(round(sec * FPS))

    lines = [
        "/** AUTO-GENERATED from toetable-short/audio/prep_voice.py — locked to public/toetable/mix.wav */",
        f"export const FPS = {FPS};",
        f"export const TOTAL_FRAMES = {total_frames};",
        f"export const TOTAL_SEC = {target_samples / SR:.4f};",
        "",
        "export const BEATS_SEC = {",
    ]
    for k, v in beats.items():
        lines.append(f"  {k}: {v:.4f},")
    lines.append("} as const;")
    lines.append("")
    lines.append("/** Frame index for every named story/action beat (30 fps). */")
    lines.append("export const F = {")
    for k, v in beats.items():
        if k != "endSec":
            lines.append(f"  {k}: {to_f(v)},")
    lines.append("} as const;")
    lines.append("")
    with open(TIMING_TS, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    print(f"DONE! Total duration: {target_samples / SR:.3f}s ({total_frames} frames @ {FPS} fps)")
    print("Key action beats (frames):")
    for k in [
        "hookStart", "clippedToe", "at2am", "setCoffee", "mockingMe",
        "goggleGleam", "poweredUp", "auraBurst", "flaredGold",
        "floorShattered", "teleportZwoop", "fiftyPunches", "barragePeak",
        "explodedWord", "smokeCleared", "deadpanSilence", "nowPersonal",
        "jumpedRoof", "swordWord", "slashImpact", "houseGone",
        "coffeeSafe", "craterTable", "clippedOther", "shockFreeze",
        "soTellMe", "makesSense",
    ]:
        print(f"  {k:18s}: f{to_f(beats[k]):4d} ({beats[k]:6.3f}s)")


if __name__ == "__main__":
    main()

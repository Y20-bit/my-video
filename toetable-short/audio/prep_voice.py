"""Prepare FAST, snappy, pitch-preserved 1.12x voiceover + punchy action pockets for ToeTableShort.

Uses the NEW uploaded voiceover (toetable-short/voice/raw_audio.mp3) ->
ffmpeg atempo=1.12 (zero pitch change!) -> strips leading/trailing silence (speech at frame 1-2) ->
tight filler gaps (0.045-0.060s) -> crisp punchy action pockets (0.32-0.68s) ->
exact integer-frame length locked to public/toetable/mix.wav!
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
WORDS_JSON = os.path.join(ROOT, "public", "toetable", "words.json")
ISLANDS_JSON = os.path.join(ROOT, "toetable-short", "voice", "islands.json")
BEATS_JSON = os.path.join(ROOT, "toetable-short", "voice", "beats.json")
TIMING_TS = os.path.join(ROOT, "src", "videos", "toetable", "timing.ts")

# Verbatim transcript mapped 1:1 to the 24 detected speech islands of the NEW audio at 1.12x
ISLAND_TEXTS = [
    "I challenged a wooden coffee table to a fight to the death",
    "because it clipped my pinky toe at 2 a.m.",
    "Normal people hop around and whisper a bad word.",
    "I set my coffee down gently.",
    "It didn't even apologize.",
    "It just sat there, mocking me.",
    "So I powered up to 300%.",
    "My goggles flared gold, the floor shattered,",
    "and I vanished at light speed.",
    "50 punches in one second.",
    "Every window on the block exploded.",
    "When the smoke cleared,",
    "the table didn't have a scratch.",
    "Now it was personal.",
    "I jumped above the roof, summoned a glowing energy sword, and sliced the entire house in half.",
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

# Tight viral pacing! Filler pauses 0.045-0.06s; punchy anime/comedy action pockets 0.30-0.68s!
GAP_BEFORE = {
    0: 0.040,   # Instant hook — speech hits on frame ~1!
    1: 0.048,
    2: 0.058,
    3: 0.055,
    4: 0.055,
    5: 0.055,
    6: 0.360,   # crisp goggle drop + SHING gleam pocket!
    7: 0.440,   # snappy bass drop + level-up aura ignition!
    8: 0.045,
    9: 0.340,   # Instant Transmission ZWOOP teleport!
    10: 0.480,  # fierce rapid punch barrage flurry + impact flash!
    11: 0.058,
    12: 0.050,
    13: 0.360,  # deadpan unscratched table silence beat
    14: 0.055,
    15: 0.720,  # CLIMAX ANIME SLASH arc + 2f B&W impact + house splits!
    16: 0.058,
    17: 0.058,
    18: 0.048,
    19: 0.320,  # deadpan crater stare beat
    20: 0.048,
    21: 0.440,  # hollow wood toe THWACK + shock freeze!
    22: 0.050,
    23: 0.050,
}
TAIL_PAD = 0.140


def decode_speedup(mp3_path: str) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp = tf.name
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-i", mp3_path,
                "-af", "atempo=1.12",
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
            if raw and (a - raw[-1][1]) / SR <= 0.110:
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
    os.makedirs(os.path.dirname(WORDS_JSON), exist_ok=True)
    os.makedirs(os.path.dirname(TIMING_TS), exist_ok=True)

    print("Decoding NEW raw_audio.mp3 at 1.12x (pitch-preserved)...")
    x = decode_speedup(RAW_MP3)
    raw = find_islands(x)
    print(f"Detected {len(raw)} speech islands (expected {len(ISLAND_TEXTS)})")
    assert len(raw) == len(ISLAND_TEXTS), f"Mismatch: {len(raw)} vs {len(ISLAND_TEXTS)}"

    fade_n = int(0.012 * SR)
    pad_l = int(0.012 * SR)
    pad_r = int(0.018 * SR)
    cos_in = 0.5 - 0.5 * np.cos(np.linspace(0, math.pi, fade_n))
    cos_out = cos_in[::-1]

    chunks = []
    islands_out = []
    words_out = []
    cur = 0

    for idx, ((a, b), text) in enumerate(zip(raw, ISLAND_TEXTS)):
        gap_s = GAP_BEFORE.get(idx, 0.055)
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

    tail_n = int(round(TAIL_PAD * SR))
    chunks.append(np.zeros(tail_n, dtype=np.float64))
    cur += tail_n
    total_frames = int(math.ceil(cur / SAMPLES_PER_FRAME))
    target_samples = total_frames * SAMPLES_PER_FRAME
    if target_samples > cur:
        chunks.append(np.zeros(target_samples - cur, dtype=np.float64))
    y = np.concatenate(chunks)[:target_samples]

    y = dsp.hp(y, 75, order=2)
    y = dsp.peq(y, 260, -1.2, q=1.1)
    y = dsp.peq(y, 3200, +1.8, q=1.0)
    pk = float(np.max(np.abs(y)))
    if pk > 1e-5:
        y = y / pk * 0.88

    dsp.write_wav(VOICE_WAV, y[None, :], bits=16)

    with open(ISLANDS_JSON, "w", encoding="utf-8") as f:
        json.dump(islands_out, f, indent=2)
    with open(WORDS_JSON, "w", encoding="utf-8") as f:
        json.dump(words_out, f, indent=2)

    def find_w(needle: str, island: int) -> float:
        nd = needle.lower()
        for w in words_out:
            if w["island"] != island:
                continue
            clean = "".join(ch for ch in w["word"].lower() if ch.isalnum())
            if clean == nd:
                return w["start"]
        raise ValueError(f"Word not found: {needle} in island {island}")

    def isl_start(i: int) -> float:
        return islands_out[i]["start"]

    def isl_end(i: int) -> float:
        return islands_out[i]["end"]

    beats = {
        "hookStart": isl_start(0),
        "coffeeTable": find_w("table", 0),
        "fightDeath": find_w("fight", 0),
        "clippedToe": find_w("clipped", 1),
        "pinkyToe": find_w("pinky", 1),
        "at2am": find_w("2", 1),
        "normalPeople": isl_start(2),
        "hopAround": find_w("hop", 2),
        "badWord": find_w("bad", 2),
        "setCoffee": isl_start(3),
        "coffeeDown": find_w("down", 3),
        "noApology": isl_start(4),
        "satThere": isl_start(5),
        "mockingMe": find_w("mocking", 5),
        "goggleGleam": round(isl_end(5) + 0.08, 4),
        "poweredUp": isl_start(6),
        "threeHundred": find_w("300", 6),
        "auraBurst": round(isl_end(6) + 0.05, 4),
        "gogglesFlared": isl_start(7),
        "flaredGold": find_w("gold", 7),
        "floorShattered": find_w("shattered", 7),
        "vanished": find_w("vanished", 8),
        "lightSpeed": find_w("light", 8),
        "teleportZwoop": round(isl_end(8) + 0.05, 4),
        "fiftyPunches": isl_start(9),
        "barragePeak": round(isl_end(9) + 0.03, 4),
        "windowsExplode": isl_start(10),
        "explodedWord": find_w("exploded", 10),
        "smokeCleared": isl_start(11),
        "tableUnscratched": isl_start(12),
        "scratchWord": find_w("scratch", 12),
        "deadpanSilence": round(isl_end(12) + 0.04, 4),
        "nowPersonal": isl_start(13),
        "personalWord": find_w("personal", 13),
        "jumpedRoof": isl_start(14),
        "summonedSword": find_w("summoned", 14),
        "swordWord": find_w("sword", 14),
        "slicedHouse": find_w("sliced", 14),
        "slashImpact": round(isl_end(14) + 0.08, 4),
        "houseSplit": round(isl_end(14) + 0.30, 4),
        "houseGone": isl_start(15),
        "coffeeSafe": isl_start(16),
        "dropWord": find_w("drop", 16),
        "craterTable": isl_start(17),
        "untouched": isl_start(18),
        "craterStare": round(isl_end(18) + 0.04, 4),
        "steppedForward": isl_start(19),
        "clippedOther": isl_start(20),
        "otherToe": find_w("other", 20),
        "toeThwack": round(isl_end(20) - 0.10, 4),
        "shockFreeze": round(isl_end(20) + 0.06, 4),
        "soTellMe": isl_start(21),
        "amICrazy": isl_start(22),
        "makesSense": isl_start(23),
        "endSec": round(target_samples / SR, 4),
    }

    with open(BEATS_JSON, "w", encoding="utf-8") as f:
        json.dump(beats, f, indent=2)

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
    for k in [
        "hookStart", "clippedToe", "at2am", "setCoffee", "mockingMe",
        "goggleGleam", "poweredUp", "auraBurst", "flaredGold",
        "floorShattered", "teleportZwoop", "fiftyPunches", "barragePeak",
        "windowsExplode", "explodedWord", "smokeCleared", "nowPersonal",
        "jumpedRoof", "swordWord", "slicedHouse", "slashImpact", "houseGone",
        "coffeeSafe", "craterTable", "steppedForward", "toeThwack",
        "soTellMe", "makesSense",
    ]:
        print(f"  {k:16s}: f{to_f(beats[k]):4d} ({beats[k]:6.3f}s)")


if __name__ == "__main__":
    main()

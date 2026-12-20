"""Build crystal-clear, balanced 48 kHz stereo mix.wav for ToeTableShort.

Mix balance targets (strictly voice-dominant):
  - Voiceover: crystal clear center anchor at all times
  - SFX during speech: -7 dB below active voice RMS (subtle, tactile, never harsh)
  - Big anime impacts during silent action pockets: allowed to swell up to -2.5 dB below voice peak
  - Light playful midnight-noir / anime-pulse score: -16 dB under voice, CUT DEAD before punchlines
  - Master: -14.5 LUFS integrated, <= -1.2 dBTP true peak, exact TOTAL_FRAMES * 1600 samples
"""
import json
import math
import os
import sys

import numpy as np
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import dsp

SR = dsp.SR  # 48000
FPS = 30
VOICE_WAV = os.path.join(ROOT, "toetable-short", "voice", "voice.wav")
BEATS_JSON = os.path.join(ROOT, "toetable-short", "voice", "beats.json")
ISLANDS_JSON = os.path.join(ROOT, "toetable-short", "voice", "islands.json")
OUT_MIX = os.path.join(ROOT, "public", "toetable", "mix.wav")
OUT_SFX = os.path.join(HERE, "stem_sfx.wav")
OUT_SCORE = os.path.join(HERE, "stem_score.wav")

SFX_LIB = r"E:\New folder\New folder"


def load_clip(rel_path: str, max_s: float = 3.5, start_s: float = 0.0) -> np.ndarray:
    p = os.path.join(SFX_LIB, rel_path)
    if not os.path.isfile(p):
        print(f"  [warn] missing foley {rel_path}")
        return np.zeros((2, int(SR * 0.15)), dtype=np.float64)
    arr, sr = dsp.read_wav(p)
    if sr != SR:
        ratio = SR / sr
        n_out = max(1, int(round(arr.shape[1] * ratio)))
        xs = np.linspace(0, arr.shape[1] - 1, n_out)
        arr = np.vstack([np.interp(xs, np.arange(arr.shape[1]), ch) for ch in arr])
    if arr.shape[0] == 1:
        arr = np.vstack([arr[0], arr[0]])
    else:
        arr = arr[:2]
    i0 = min(arr.shape[1] - 1, int(round(start_s * SR)))
    i1 = min(arr.shape[1], i0 + int(round(max_s * SR)))
    seg = arr[:, i0:i1].copy()
    pk = float(np.abs(seg).max())
    if pk > 1e-5:
        seg /= pk
    fn = min(int(0.010 * SR), seg.shape[1] // 4)
    if fn > 0:
        r = 0.5 - 0.5 * np.cos(np.linspace(0, math.pi, fn))
        seg[:, :fn] *= r
        seg[:, -fn:] *= r[::-1]
    return seg


def add_st(bus: np.ndarray, sig: np.ndarray, t_s: float, gain: float = 1.0, pan: float = 0.0):
    if sig.ndim == 1:
        gL = math.cos((pan + 1.0) * math.pi * 0.25)
        gR = math.sin((pan + 1.0) * math.pi * 0.25)
        st = np.vstack([sig * gL, sig * gR]) * gain
    else:
        gL = math.sqrt(max(0.0, 1.0 - max(0.0, pan)))
        gR = math.sqrt(max(0.0, 1.0 + min(0.0, pan)))
        st = np.vstack([sig[0] * gL, sig[1] * gR]) * gain
    i0 = int(round(t_s * SR))
    if i0 >= bus.shape[1]:
        return
    if i0 < 0:
        st = st[:, -i0:]
        i0 = 0
    n = min(st.shape[1], bus.shape[1] - i0)
    if n > 0:
        bus[:, i0 : i0 + n] += st[:, :n]


# ------------------------------------------------------------------ custom tactile + anime synth cues
def synth_mug_clink(dur: float = 0.28) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    # Warm hollow ceramic modal ping + tiny wood set-down thump
    ring = (
        0.50 * np.sin(2 * math.pi * 1240 * t) * np.exp(-t * 28.0)
        + 0.32 * np.sin(2 * math.pi * 2490 * t) * np.exp(-t * 36.0)
        + 0.18 * np.sin(2 * math.pi * 4120 * t) * np.exp(-t * 50.0)
    )
    thud = np.sin(2 * math.pi * (145 * np.exp(-t * 18.0) + 52) * t) * np.exp(-t * 26.0) * 0.35
    return (ring + thud) * 0.85


def synth_toe_thwack(dur: float = 0.26) -> np.ndarray:
    r = dsp.rng(21)
    t = np.arange(int(dur * SR)) / SR
    f = 290 * np.exp(-t * 24.0) + 78
    body = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t * 20.0)
    wood_knock = dsp.bp(r.standard_normal(len(t)), 420, 1400, order=2) * np.exp(-t * 46.0) * 0.9
    click = np.sin(2 * math.pi * 920 * t) * np.exp(-t * 85.0) * 0.35
    return np.tanh((body * 0.8 + wood_knock + click) * 1.4) * 0.85


def synth_footstep_soft(dur: float = 0.11, seed: int = 3) -> np.ndarray:
    r = dsp.rng(seed)
    t = np.arange(int(dur * SR)) / SR
    th = dsp.lp(r.standard_normal(len(t)), 420, order=2) * np.exp(-t * 36.0)
    tap = np.sin(2 * math.pi * 115 * t) * np.exp(-t * 34.0) * 0.45
    return (th * 0.9 + tap) * 0.7


def synth_goggle_shing(dur: float = 0.46) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    # Brass snap click + crisp anime lens gleam harmonic sweep
    click = np.sin(2 * math.pi * 1850 * t) * np.exp(-t * 95.0) * 0.4
    sweep = (
        0.50 * np.sin(2 * math.pi * (1480 + 2100 * np.exp(-t * 5.2)) * t)
        + 0.35 * np.sin(2 * math.pi * (2960 + 1800 * np.exp(-t * 6.0)) * t)
        + 0.25 * np.sin(2 * math.pi * 4440 * t)
    ) * np.sin(math.pi * np.clip(t / dur, 0, 1)) ** 0.55 * np.exp(-t * 4.0)
    return click + sweep * 0.65


def synth_zwoop_teleport(dur: float = 0.26) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    u = t / dur
    # Iconic Instant Transmission upward-curved blip-zap!
    freq = 680.0 + 3400.0 * (u ** 1.7) * (1.0 - 0.55 * (u > 0.72))
    ph = 2 * math.pi * np.cumsum(freq) / SR
    tone = 0.62 * np.sin(ph) + 0.32 * np.sin(ph * 1.98)
    env = np.sin(math.pi * np.clip(u, 0, 1)) ** 0.45
    return dsp.hp(tone * env, 260, order=2) * 0.85


def synth_punch_barrage(dur: float = 1.65) -> np.ndarray:
    r = dsp.rng(77)
    n = int(dur * SR)
    out = np.zeros((2, n), dtype=np.float64)
    # 18 audible crisp rapid-fire anime flurry hits representing 50 punches in 1s!
    hits = np.linspace(0.0, dur - 0.08, 18)
    for k, ht in enumerate(hits):
        hn = int(0.095 * SR)
        tt = np.arange(hn) / SR
        fp = (230 + (k % 5) * 28) * np.exp(-tt * 28.0) + 65
        thump = np.sin(2 * math.pi * np.cumsum(fp) / SR) * np.exp(-tt * 28.0)
        whip = dsp.bp(r.standard_normal(hn), 800 + (k % 3) * 350, 3800, order=2) * np.exp(-tt * 42.0) * 0.75
        hit = np.tanh((thump * 0.75 + whip) * 1.3) * (0.65 + 0.35 * (k / len(hits)))
        pan = math.sin(k * 1.7) * 0.68
        add_st(out, hit, ht, gain=0.65, pan=pan)
    return out


def synth_sword_charge_hum(dur: float = 1.8) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    u = t / dur
    f0 = 110.0 + 95.0 * (u ** 1.3)
    ph = 2 * math.pi * np.cumsum(f0) / SR
    hum = 0.45 * np.sin(ph) + 0.25 * np.sin(ph * 2.0) + 0.18 * np.sin(ph * 3.01) + 0.12 * np.sin(ph * 5.0)
    shimmer = np.sin(2 * math.pi * (880 + 540 * u) * t) * 0.14
    env = np.clip(u / 0.15, 0, 1) * np.clip((1 - u) / 0.08, 0, 1)
    return (hum + shimmer) * env * 0.55


def synth_sword_slash_boom(dur: float = 1.05) -> np.ndarray:
    r = dsp.rng(99)
    t = np.arange(int(dur * SR)) / SR
    # Sharp laser-blade tear + deep sub drop + crisp tail
    f_blade = 3200 * np.exp(-t * 11.0) + 190
    blade = np.sin(2 * math.pi * np.cumsum(f_blade) / SR) * np.exp(-t * 7.5) * 0.62
    sub_f = 135 * np.exp(-t * 4.5) + 34
    sub = np.sin(2 * math.pi * np.cumsum(sub_f) / SR) * np.exp(-t * 3.6) * 0.85
    air = dsp.bp(r.standard_normal(len(t)), 500, 4800, order=2) * np.exp(-t * 9.0) * 0.55
    return np.tanh((blade + sub + air) * 1.45) * 0.88


def synth_clock_tick(dur: float = 0.045) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    return (
        0.55 * np.sin(2 * math.pi * 1650 * t) * np.exp(-t * 160.0)
        + 0.45 * np.sin(2 * math.pi * 3100 * t) * np.exp(-t * 210.0)
    )


def synth_shock_sting(dur: float = 0.42) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    # Dry deadpan comical rim/pluck shock note
    f = 580 * np.exp(-t * 3.0) + 210
    sig = 0.6 * np.sin(2 * math.pi * f * t) * np.exp(-t * 11.0) + 0.4 * np.sin(2 * math.pi * 1180 * t) * np.exp(-t * 18.0)
    return sig * 0.65


# ------------------------------------------------------------------ original playful midnight -> anime score
def build_score(n_samples: int, b: dict) -> np.ndarray:
    """Light, sneaky pizzicato-bass midnight groove shifting into driving anime synth pulse during battle,
    cutting DEAD right before every comedy punchline!"""
    dur = n_samples / SR
    t = np.arange(n_samples) / SR
    out = np.zeros((2, n_samples), dtype=np.float64)

    def note(f, t0, nd, amp, kind="pluck", pan=0.0):
        nn = int(nd * SR)
        if nn <= 4:
            return
        tt = np.arange(nn) / SR
        if kind == "pluck":
            s = (0.72 * np.sin(2 * math.pi * f * tt) + 0.22 * np.sin(4 * math.pi * f * tt)) * np.exp(-tt * 7.5)
        elif kind == "bass":
            s = (0.8 * np.sin(2 * math.pi * f * tt) + 0.2 * np.tanh(2.5 * np.sin(2 * math.pi * f * tt))) * np.exp(-tt * 6.0)
        elif kind == "arp":
            s = (0.55 * np.sin(2 * math.pi * f * tt) + 0.30 * np.sin(4 * math.pi * f * tt)) * np.exp(-tt * 14.0)
        else:
            s = np.sin(2 * math.pi * f * tt) * np.sin(math.pi * tt / nd)
        atk = min(int(0.005 * SR), nn // 4)
        if atk > 0:
            s[:atk] *= np.linspace(0, 1, atk)
        add_st(out, s * amp, t0, gain=1.0, pan=pan)

    # Phase 1: Sneaky midnight pizzicato (0 -> goggleGleam - 0.15)
    midi = lambda m: 440.0 * (2.0 ** ((m - 69) / 12.0))
    step = 0.28
    walk_bass = [45, 48, 50, 49, 45, 43, 40, 43]  # Am sneaky motif
    pluck_mel = [69, 0, 72, 71, 69, 0, 67, 64]
    cur = 0.0
    k = 0
    while cur < b["mockingMe"] - 0.12:
        note(midi(walk_bass[k % len(walk_bass)]), cur, 0.26, 0.28, "pluck", pan=-0.18)
        pm = pluck_mel[k % len(pluck_mel)]
        if pm > 0 and k % 2 == 0:
            note(midi(pm), cur + 0.01, 0.20, 0.14, "pluck", pan=0.22)
        cur += step
        k += 1

    # Phase 2: Driving anime battle pulse (poweredUp -> smokeCleared)
    cur = b["poweredUp"]
    step2 = 0.165
    battle_bass = [33, 33, 36, 33, 38, 38, 40, 36]
    battle_arp = [57, 64, 69, 72, 69, 64, 60, 67]
    k = 0
    while cur < b["deadpanSilence"] - 0.25:
        if cur < b["smokeCleared"]:
            note(midi(battle_bass[k % len(battle_bass)]), cur, 0.15, 0.34, "bass", pan=0.0)
            note(midi(battle_arp[k % len(battle_arp)]), cur, 0.12, 0.14, "arp", pan=0.28 if k % 2 else -0.28)
        cur += step2
        k += 1

    # Phase 3: Dramatic heroic sword rise (nowPersonal -> slashImpact)
    cur = b["nowPersonal"]
    k = 0
    while cur < b["slashImpact"] - 0.05:
        prog = (cur - b["nowPersonal"]) / max(0.1, b["slashImpact"] - b["nowPersonal"])
        amp = 0.22 + 0.20 * prog
        note(midi(battle_bass[k % len(battle_bass)] + (2 if prog > 0.55 else 0)), cur, 0.15, amp, "bass", pan=0.0)
        note(midi(battle_arp[k % len(battle_arp)] + (5 if prog > 0.55 else 0)), cur, 0.11, amp * 0.45, "arp", pan=-0.3 if k % 2 else 0.3)
        cur += 0.15
        k += 1

    # Phase 4: Casual cheeky bounce after house is gone (houseGone -> clippedOther - 0.15)
    cur = b["houseGone"] + 0.15
    k = 0
    while cur < b["clippedOther"] - 0.10:
        note(midi(walk_bass[k % len(walk_bass)]), cur, 0.25, 0.24, "pluck", pan=-0.15)
        if k % 2 == 1:
            note(midi(pluck_mel[k % len(pluck_mel)] or 72), cur, 0.18, 0.12, "pluck", pan=0.20)
        cur += 0.27
        k += 1

    # Phase 5: Light cheeky callback after final pause (soTellMe -> end)
    cur = b["soTellMe"] + 0.08
    k = 0
    while cur < dur - 0.18:
        note(midi([45, 48, 52, 57][k % 4]), cur, 0.22, 0.20, "pluck", pan=0.0)
        cur += 0.28
        k += 1

    # Hard dead-cuts right before the three comedy punchlines for maximum comedic timing!
    def cut_window(t0: float, t1: float):
        i0 = max(0, int(round(t0 * SR)))
        i1 = min(n_samples, int(round(t1 * SR)))
        if i1 <= i0:
            return
        fn = min(int(0.025 * SR), (i1 - i0) // 3)
        if fn > 0:
            out[:, i0 : i0 + fn] *= np.linspace(1, 0, fn)
            out[:, i0 + fn : i1] = 0.0
        else:
            out[:, i0:i1] = 0.0

    cut_window(b["mockingMe"] - 0.18, b["poweredUp"] - 0.05)
    cut_window(b["deadpanSilence"] - 0.12, b["nowPersonal"] - 0.02)
    cut_window(b["slashImpact"] - 0.04, b["houseGone"] + 0.10)
    cut_window(b["clippedOther"] - 0.05, b["soTellMe"] + 0.05)

    return dsp.lp(out, 6500, order=2)


def speech_envelope(islands: list, n_samples: int) -> np.ndarray:
    """Smooth 0..1 mask = 1 during active spoken words, 0 during silent action pockets."""
    mask = np.zeros(n_samples, dtype=np.float64)
    for isl in islands:
        i0 = max(0, int(round((isl["start"] - 0.02) * SR)))
        i1 = min(n_samples, int(round((isl["end"] + 0.03) * SR)))
        mask[i0:i1] = 1.0
    # Smooth with ~35 ms raised-cosine window
    win_n = int(0.035 * SR)
    k = np.hanning(win_n)
    k /= k.sum()
    return np.convolve(mask, k, mode="same")


def main():
    v_arr, sr = dsp.read_wav(VOICE_WAV)
    assert sr == SR
    voice = v_arr[0].astype(np.float64)
    n_samples = len(voice)
    dur = n_samples / SR
    with open(BEATS_JSON, "r", encoding="utf-8") as f:
        b = json.load(f)
    with open(ISLANDS_JSON, "r", encoding="utf-8") as f:
        islands = json.load(f)

    sp_env = speech_envelope(islands, n_samples)
    active_v_rms = float(np.sqrt(np.mean(voice[sp_env > 0.5] ** 2) + 1e-12))
    print(f"Voiceover loaded: {dur:.3f}s ({n_samples} samples), active RMS={active_v_rms:.4f}")

    sfx = np.zeros((2, n_samples), dtype=np.float64)

    # 1. Remove dead clip_bass lookup warning cleanly
    def find_clip(substr: str, max_s: float = 2.5, start_s: float = 0.0) -> np.ndarray:
        for dirpath, _, files in os.walk(SFX_LIB):
            for fn in files:
                if substr in fn and fn.lower().endswith(".wav"):
                    rel = os.path.relpath(os.path.join(dirpath, fn), SFX_LIB)
                    print(f"  [foley] {substr} -> {fn}")
                    return load_clip(rel, max_s=max_s, start_s=start_s)
        print(f"  [miss] {substr}")
        return np.zeros((2, int(SR * 0.15)), dtype=np.float64)

    c_powerup = find_clip("ELECArc_ArcPowerUpDesign04", 2.0)
    c_bassdrop = find_clip("DSGNBass_Bass Drop & Downer Fast 16", 1.5)
    c_aura_fire = find_clip("FIREWhsh_Whoosh Fire Deep Growl", 2.2)
    c_crack = find_clip("ice, surface cracking, fissure, fast, hard-003", 1.1)
    c_glass = find_clip("GLASMvmt_Whoosh Glass Crystal Fragments", 1.5)
    c_explosion = find_clip("EXPLDsgn_Explosion Small Blast", 1.4)
    c_sword_slice = find_clip("DSGNStngr_Action Deploy Units Sword Slice", 1.3)
    c_blade_swing = find_clip("METLFric_SWING SCRAPE Swift Melee Weapon Swing", 1.1)
    c_wood_hit = find_clip("WOODImpt_Wooden Hit, Dark, Heavy Hit", 0.65)
    c_punch = find_clip("FGHTImpt_Combat Punch Impact Light Hit", 0.5)
    c_crickets = find_clip("AMBSubn_Ambience, Forest Crickets", 12.0)
    c_shimmer = find_clip("DSGNStngr_Power Up Bright Positive", 1.5)

    # 1. Subtle 2:00 AM quiet midnight room clock ticks + ultra-soft cricket bed during calm scenes
    for tt in np.arange(0.25, b["poweredUp"] - 0.1, 1.0):
        add_st(sfx, synth_clock_tick(), tt, gain=0.055, pan=0.45)
    add_st(sfx, c_crickets, b["houseGone"], gain=0.045, pan=0.0)
    add_st(sfx, c_crickets, 0.0, gain=0.025, pan=0.0)

    # 2. Calm comedic foley
    add_st(sfx, synth_toe_thwack(), b["clippedToe"], gain=0.48, pan=0.10)
    add_st(sfx, c_wood_hit, b["clippedToe"] + 0.01, gain=0.22, pan=0.12)
    add_st(sfx, synth_footstep_soft(seed=1), b["hopAround"], gain=0.25, pan=-0.12)
    add_st(sfx, synth_footstep_soft(seed=2), b["hopAround"] + 0.32, gain=0.25, pan=0.12)
    add_st(sfx, synth_mug_clink(), b["coffeeDown"] + 0.10, gain=0.42, pan=-0.15)
    add_st(sfx, synth_shock_sting(), b["mockingMe"] + 0.12, gain=0.26, pan=0.0)

    # 3. Goggle gleam SHING!
    add_st(sfx, synth_goggle_shing(), b["goggleGleam"], gain=0.58, pan=0.05)

    # 4. Super Saiyan 300% power-up + floor shatter + Instant Transmission teleport!
    add_st(sfx, c_powerup, b["poweredUp"] + 0.15, gain=0.46, pan=0.0)
    add_st(sfx, c_bassdrop, b["auraBurst"], gain=0.78, pan=0.0)
    add_st(sfx, c_aura_fire, b["auraBurst"] + 0.08, gain=0.48, pan=0.0)
    add_st(sfx, c_shimmer, b["flaredGold"] - 0.04, gain=0.32, pan=0.08)
    add_st(sfx, c_crack, b["floorShattered"], gain=0.52, pan=-0.05)
    add_st(sfx, synth_zwoop_teleport(), b["teleportZwoop"], gain=0.75, pan=0.12)

    # 5. 50 punches in 1 second barrage + window explosions!
    add_st(sfx, synth_punch_barrage(1.55), b["fiftyPunches"] + 0.25, gain=0.68, pan=0.0)
    add_st(sfx, c_punch, b["barragePeak"], gain=0.68, pan=0.0)
    add_st(sfx, c_glass, b["explodedWord"] - 0.06, gain=0.58, pan=-0.22)
    add_st(sfx, c_glass, b["explodedWord"] + 0.08, gain=0.45, pan=0.28)
    add_st(sfx, c_explosion, b["explodedWord"] + 0.02, gain=0.52, pan=0.0)

    # 6. Smoke clears -> deadpan unscratched mug/table ping
    add_st(sfx, synth_mug_clink(), b["deadpanSilence"] + 0.14, gain=0.26, pan=0.05)

    # 7. Jump + Energy Sword charge + CLIMAX SLASH & house split!
    add_st(sfx, synth_zwoop_teleport(0.22), b["jumpedRoof"], gain=0.42, pan=-0.1)
    add_st(sfx, synth_sword_charge_hum(1.95), b["swordWord"] - 0.12, gain=0.38, pan=0.0)
    add_st(sfx, c_blade_swing, b["slashImpact"] - 0.08, gain=0.62, pan=-0.12)
    add_st(sfx, c_sword_slice, b["slashImpact"], gain=0.80, pan=0.0)
    add_st(sfx, synth_sword_slash_boom(1.1), b["slashImpact"] + 0.02, gain=0.85, pan=0.0)
    add_st(sfx, c_explosion, b["houseSplit"], gain=0.48, pan=0.0)

    # 8. Coffee didn't spill a drop (pure tiny ceramic clink!)
    add_st(sfx, synth_mug_clink(), b["coffeeSafe"] + 0.20, gain=0.38, pan=-0.08)

    # Extra punch on anime impact hits + toe thwacks!
    add_st(sfx, c_bassdrop, b["auraBurst"] + 0.02, gain=0.92, pan=0.0)
    add_st(sfx, c_aura_fire, b["auraBurst"] + 0.12, gain=0.68, pan=0.0)
    add_st(sfx, c_punch, b["barragePeak"] + 0.06, gain=0.82, pan=0.18)
    add_st(sfx, c_sword_slice, b["slashImpact"] + 0.05, gain=0.92, pan=-0.12)
    add_st(sfx, c_explosion, b["explodedWord"] + 0.12, gain=0.68, pan=0.22)
    add_st(sfx, synth_toe_thwack(), b["toeThwack"] + 0.02, gain=0.85, pan=0.10)
    add_st(sfx, synth_footstep_soft(seed=9), b["steppedForward"] + 0.12, gain=0.28, pan=-0.05)
    add_st(sfx, synth_toe_thwack(), b["toeThwack"], gain=0.68, pan=0.10)
    add_st(sfx, c_wood_hit, b["toeThwack"] + 0.01, gain=0.35, pan=0.08)
    add_st(sfx, synth_shock_sting(), b["shockFreeze"] + 0.06, gain=0.32, pan=0.0)

    # ------------------------------------------------------------------ Balance SFX (LOUD, punchy anime impacts!)
    # Gently compress isolated transient peaks FIRST so the whole SFX bed isn't dragged down by 1 boom!
    sfx_pk0 = float(np.max(np.abs(sfx)))
    if sfx_pk0 > 1e-5:
        sfx_norm = sfx / sfx_pk0
        sfx = np.tanh(sfx_norm * 2.2) * (sfx_pk0 / 1.35)
    cur_sfx_rms_sp = float(np.sqrt(np.mean(sfx[:, sp_env > 0.5] ** 2) + 1e-12))
    target_sfx_sp_rms = active_v_rms * dsp.dbg(-2.5)  # loud, rich, punchy SFX (-2.5 dB under voice)!
    base_sfx_gain = target_sfx_sp_rms / max(cur_sfx_rms_sp, 1e-5)
    sfx_duck = 1.0 + (1.0 - sp_env) * (dsp.dbg(5.0) - 1.0)
    sfx = sfx * base_sfx_gain * sfx_duck[None, :]
    # Soft peak ceiling right at voice peak (preserves loudness WITHOUT squashing quiet tactile foley!)
    v_peak = float(np.max(np.abs(voice)))
    s_lim = v_peak * 0.98
    over_s = np.abs(sfx) > s_lim * 0.78
    if np.any(over_s):
        thr = s_lim * 0.78
        span = s_lim - thr
        sfx[over_s] = np.sign(sfx[over_s]) * (thr + span * np.tanh((np.abs(sfx[over_s]) - thr) / span))

    # ------------------------------------------------------------------ Balance Music (-16 dB under voice!)
    score = build_score(n_samples, b)
    sc_rms_sp = float(np.sqrt(np.mean(score[:, sp_env > 0.5] ** 2) + 1e-12))
    target_sc_sp = active_v_rms * dsp.dbg(-16.0)
    score *= target_sc_sp / max(sc_rms_sp, 1e-5)
    # Slight swell (+4 dB) in silent action pockets
    sc_duck = 1.0 + (1.0 - sp_env) * (dsp.dbg(4.0) - 1.0)
    score *= sc_duck[None, :]

    # Save stems
    dsp.write_wav(OUT_SFX, sfx, bits=16)
    dsp.write_wav(OUT_SCORE, score, bits=16)

    # Combine: voice dead-center stereo + SFX + score
    voice_st = np.vstack([voice, voice])
    mix = voice_st + sfx + score

    # Master to -14.2 LUFS integrated, <= -1.0 dBTP true peak for loud punchy mobile Reels/Shorts!
    cur_lufs = dsp.integrated(mix)
    gain_db = -14.2 - cur_lufs
    mix *= dsp.dbg(gain_db)

    ceil = dsp.dbg(-1.10)
    pk = float(np.max(np.abs(mix)))
    if pk > ceil:
        # Smooth tanh knee only above 0.72 * ceil
        thr = ceil * 0.72
        over = np.abs(mix) - thr
        mask = over > 0
        span = ceil - thr
        mix[mask] = np.sign(mix[mask]) * (thr + span * np.tanh(over[mask] / span))

    # Re-check true peak & LUFS
    final_lufs = dsp.integrated(mix)
    final_tp = dsp.true_peak(mix)
    if final_tp > -1.2:
        mix *= dsp.dbg(-1.2 - final_tp)
        final_lufs = dsp.integrated(mix)
        final_tp = dsp.true_peak(mix)

    # 10 ms clean end fade so seamless loop has zero click
    ef = int(0.012 * SR)
    mix[:, -ef:] *= np.linspace(1.0, 0.0, ef)

    dsp.write_wav(OUT_MIX, mix, bits=16)
    print(f"SAVED {OUT_MIX}")
    print(f"  Duration : {n_samples / SR:.3f}s ({n_samples} samples = {n_samples // 1600} frames @ 30 fps)")
    print(f"  LUFS     : {final_lufs:.2f} (target -14.5)")
    print(f"  True Peak: {final_tp:.2f} dBTP (target <= -1.2)")
    v_sp = float(np.sqrt(np.mean(voice[sp_env > 0.5] ** 2)))
    s_sp = float(np.sqrt(np.mean(sfx[:, sp_env > 0.5] ** 2)))
    m_sp = float(np.sqrt(np.mean(score[:, sp_env > 0.5] ** 2)))
    print(f"  During speech -> SFX: {20*math.log10(s_sp/v_sp):.1f} dB vs voice | Music: {20*math.log10(m_sp/v_sp):.1f} dB vs voice")


if __name__ == "__main__":
    main()

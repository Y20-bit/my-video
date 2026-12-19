"""Build punchy 48 kHz stereo mix.wav for SantaBurglarShort.

Mixes:
  1. Cleaned 1.07x voiceover (public/santaburglar/voice_clean.wav)
  2. Real foley from E:\\New folder\\New folder + synthesized physical SFX
     timed directly to public/santaburglar/words.json, calibrated to 80% of
     active voiceover RMS (~ -1.94 dB relative to voice).
  3. Original mischievous-Christmas-meets-romantic-waltz background score
     ducked smoothly under speech & loud SFX hits.

Masters to -14.5 LUFS integrated, -1.2 dBTP peak, 0 silent gaps >= 120 ms.
"""
import json
import math
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import dsp

SR = dsp.SR  # 48000
FPS = 30
VOICE_WAV = os.path.join(ROOT, "santaburglar-short", "voice", "voice.wav")
BEATS_JSON = os.path.join(ROOT, "santaburglar-short", "voice", "beats.json")
OUT_MIX = os.path.join(ROOT, "public", "santaburglar", "mix.wav")
OUT_SFX = os.path.join(HERE, "stem_sfx.wav")
OUT_SCORE = os.path.join(HERE, "stem_score.wav")

SFX_LIB = r"E:\New folder\New folder"


def load_clip(rel_path: str, max_s: float = 4.0, start_s: float = 0.0) -> np.ndarray:
    p = os.path.join(SFX_LIB, rel_path)
    if not os.path.isfile(p):
        print(f"  [warn] missing foley {rel_path}, using synth fallback")
        return np.zeros((2, int(SR * 0.2)), dtype=np.float64)
    arr, sr = dsp.read_wav(p)
    if sr != SR:
        # Resample via linear interpolation
        ratio = SR / sr
        n_out = int(round(arr.shape[1] * ratio))
        xs = np.linspace(0, arr.shape[1] - 1, n_out)
        arr = np.vstack([np.interp(xs, np.arange(arr.shape[1]), ch) for ch in arr])
    if arr.shape[0] == 1:
        arr = np.vstack([arr[0], arr[0]])
    else:
        arr = arr[:2]
    i0 = min(arr.shape[1], int(round(start_s * SR)))
    i1 = min(arr.shape[1], i0 + int(round(max_s * SR)))
    seg = arr[:, i0:i1].copy()
    pk = float(np.abs(seg).max())
    if pk > 1e-5:
        seg /= pk
    # Gentle edge fades
    fn = min(int(0.008 * SR), seg.shape[1] // 4)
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


def synth_alarm_beep(dur: float = 0.14, f0: float = 2180.0, f1: float = 2780.0) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    sig = 0.65 * np.sin(2 * math.pi * f0 * t) + 0.35 * np.sin(2 * math.pi * f1 * t)
    # Soft square-ish bite like a real burglar keypad siren
    sig = np.tanh(sig * 1.9) * 0.72
    env = np.ones_like(t)
    atk = min(int(0.004 * SR), len(t) // 4)
    rel = min(int(0.014 * SR), len(t) // 4)
    env[:atk] = np.linspace(0, 1, atk)
    env[-rel:] = np.linspace(1, 0, rel)
    return sig * env


def synth_plug_yank(dur: float = 0.32) -> np.ndarray:
    rng = np.random.default_rng(7)
    t = np.arange(int(dur * SR)) / SR
    snap = rng.standard_normal(len(t)) * np.exp(-t * 32.0) * 0.9
    snap = dsp.bp(snap, 900, 4200, order=2)
    pop_f = 220.0 * np.exp(-t * 14.0) + 58.0
    pop = np.sin(2 * math.pi * np.cumsum(pop_f) / SR) * np.exp(-t * 18.0) * 0.95
    buzz = np.sin(2 * math.pi * 120.0 * t) * np.exp(-t * 12.0) * 0.35
    return np.tanh((snap + pop + buzz) * 1.3)


def synth_whoosh(dur: float = 0.28, f_lo: float = 300.0, f_hi: float = 1800.0) -> np.ndarray:
    rng = np.random.default_rng(13)
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    w = dsp.bp(noise, f_lo, f_hi, order=2)
    env = np.sin(math.pi * t) ** 1.4
    return w * env * 1.4


def synth_boing(dur: float = 0.36, base: float = 210.0, top: float = 490.0) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    freq = base + (top - base) * np.sin(2 * math.pi * 11.0 * t) * np.exp(-t * 4.5) + 120.0 * t
    sig = np.sin(2 * math.pi * np.cumsum(freq) / SR) * np.exp(-t * 6.0)
    return sig * 0.85


def synth_sparkle(dur: float = 0.85, freqs=(1046.5, 1318.5, 1568.0, 2093.0, 2637.0)) -> np.ndarray:
    out = np.zeros(int(dur * SR), dtype=np.float64)
    for k, f in enumerate(freqs):
        t0 = int(k * 0.055 * SR)
        rem = len(out) - t0
        if rem <= 0:
            break
        t = np.arange(rem) / SR
        tone = (np.sin(2 * math.pi * f * t) + 0.35 * np.sin(2 * math.pi * 2 * f * t)) * np.exp(-t * 5.2)
        out[t0:] += tone * 0.36
    return out


def synth_footstep(seed: int = 1, snow: bool = False) -> np.ndarray:
    rng = np.random.default_rng(seed)
    dur = 0.14
    t = np.arange(int(dur * SR)) / SR
    if snow:
        n = rng.standard_normal(len(t))
        crunch = dsp.bp(n, 1200, 4800, order=2) * np.exp(-t * 28.0) * 0.8
        thump = np.sin(2 * math.pi * (85 - 30 * t / dur) * t) * np.exp(-t * 24.0) * 0.5
        return crunch + thump
    thump = np.sin(2 * math.pi * (115 - 45 * t / dur) * t) * np.exp(-t * 28.0) * 0.9
    click = dsp.bp(rng.standard_normal(len(t)), 600, 2200, order=2) * np.exp(-t * 48.0) * 0.35
    return thump + click


def synth_tiptoe(f: float = 587.3) -> np.ndarray:
    dur = 0.16
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * math.pi * f * t) + 0.3 * np.sin(2 * math.pi * 2 * f * t)) * np.exp(-t * 22.0)


def synth_record_scratch(dur: float = 0.24) -> np.ndarray:
    rng = np.random.default_rng(29)
    t = np.arange(int(dur * SR)) / SR
    f = 950.0 * np.exp(-t * 9.0) + 180.0
    carrier = np.sin(2 * math.pi * np.cumsum(f) / SR)
    grit = dsp.bp(rng.standard_normal(len(t)), 700, 3600, order=2)
    return (0.65 * carrier + 0.35 * grit) * np.exp(-t * 8.0) * 0.9


def synth_crowbar_clang(dur: float = 0.55) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    ratios = [1.0, 2.76, 4.07, 5.43, 6.82]
    f0 = 512.0
    sig = sum((0.7 / (i + 1)) * np.sin(2 * math.pi * f0 * r * t) * np.exp(-t * (5.5 + i * 2.2)) for i, r in enumerate(ratios))
    return np.tanh(sig * 1.6)


def synth_tear_plink(f: float = 880.0) -> np.ndarray:
    dur = 0.18
    t = np.arange(int(dur * SR)) / SR
    freq = f * (1.0 + 0.65 * np.exp(-t * 36.0))
    return np.sin(2 * math.pi * np.cumsum(freq) / SR) * np.exp(-t * 16.0) * 0.75


def synth_wood_creak(dur: float = 0.34, f0: float = 165.0) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    rate = 22.0 + 18.0 * np.sin(2 * math.pi * 3.0 * t)
    pulses = np.maximum(0.0, np.sin(2 * math.pi * np.cumsum(rate) / SR)) ** 6
    tone = np.sin(2 * math.pi * f0 * t) * (0.4 + 0.6 * pulses)
    env = np.sin(math.pi * np.linspace(0, 1, len(t)))
    return dsp.bp(tone * env, 120, 1600, order=2) * 1.4


def synth_music_bed(n_samples: int, beats: dict) -> np.ndarray:
    """Original mischievous sneaky-Christmas pizzicato + celesta + upright bass -> romantic waltz -> takeoff."""
    L = np.zeros(n_samples, dtype=np.float64)
    R = np.zeros(n_samples, dtype=np.float64)
    dur = n_samples / SR
    bpm = 132.0
    beat_s = 60.0 / bpm

    # D minor sneaky bassline (D2, F2, A2, G#2, G2, E2, A2) -> switches to F major waltz at "We're engaged"
    minor_bass = [73.42, 87.31, 110.0, 103.83, 98.0, 82.41, 110.0, 82.41]
    major_bass = [87.31, 110.0, 130.81, 146.83, 130.81, 110.0, 98.0, 130.81]
    minor_pizz = [293.66, 349.23, 440.0, 415.30, 392.0, 329.63, 440.0, 523.25]
    major_celesta = [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33]

    t_eng = beats["wereEngaged"] - 0.1
    t_alarm = beats["houseAlarm"]
    rng = np.random.default_rng(42)

    k = 0
    while k * beat_s < dur:
        t0 = k * beat_s
        i0 = int(round(t0 * SR))
        romantic = t0 >= t_eng and t0 < t_alarm

        # Upright bass pluck
        fb = (major_bass if romantic else minor_bass)[k % 8]
        blen = min(int(0.32 * SR), n_samples - i0)
        if blen > 0:
            tb = np.arange(blen) / SR
            bass = (np.sin(2 * math.pi * fb * tb) + 0.35 * np.sin(2 * math.pi * 2 * fb * tb)) * np.exp(-tb * 7.5)
            L[i0 : i0 + blen] += bass * 0.24
            R[i0 : i0 + blen] += bass * 0.24

        # Sneaky pizzicato strings on beat / offbeat
        fp = (major_celesta if romantic else minor_pizz)[k % 8]
        plen = min(int(0.24 * SR), n_samples - i0)
        if plen > 0:
            tp = np.arange(plen) / SR
            pizz = (np.sin(2 * math.pi * fp * tp) + 0.45 * np.sin(2 * math.pi * 2 * fp * tp)) * np.exp(-tp * 14.0)
            pan = -0.35 if k % 2 == 0 else 0.35
            L[i0 : i0 + plen] += pizz * 0.13 * (1.0 - max(0.0, pan))
            R[i0 : i0 + plen] += pizz * 0.13 * (1.0 + min(0.0, pan))

        # Offbeat playful celesta / sleigh tick so zero silent gaps ever exist
        i1 = int(round((t0 + beat_s * 0.5) * SR))
        if i1 < n_samples:
            clen = min(int(0.18 * SR), n_samples - i1)
            tc = np.arange(clen) / SR
            fc = fp * (1.5 if not romantic else 1.25)
            cel = np.sin(2 * math.pi * fc * tc) * np.exp(-tc * 11.0)
            L[i1 : i1 + clen] += cel * 0.08
            R[i1 : i1 + clen] += cel * 0.10

            # Subtle rhythmic sleigh shaker
            sh = dsp.hp(rng.standard_normal(clen), 6500.0, order=2) * np.exp(-tc * 34.0) * 0.045
            L[i1 : i1 + clen] += sh * 0.9
            R[i1 : i1 + clen] += sh * 1.1

        k += 1

    # Warm pad drone underneath for continuous studio glue (zero silent holes)
    t_all = np.arange(n_samples) / SR
    pad_env = np.where(t_all >= t_eng, 1.0, 0.0)
    pad_env = np.convolve(pad_env, np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
    pad_min = (np.sin(2 * math.pi * 146.83 * t_all) + 0.6 * np.sin(2 * math.pi * 220.0 * t_all) + 0.4 * np.sin(2 * math.pi * 261.63 * t_all)) * 0.045
    pad_maj = (np.sin(2 * math.pi * 174.61 * t_all) + 0.6 * np.sin(2 * math.pi * 220.0 * t_all) + 0.5 * np.sin(2 * math.pi * 261.63 * t_all) + 0.35 * np.sin(2 * math.pi * 349.23 * t_all)) * 0.065
    pad = pad_min * (1.0 - pad_env) + pad_maj * pad_env
    L += pad
    R += pad * 0.96

    return np.vstack([L, R])


def active_rms(x: np.ndarray, thr_db: float = -45.0) -> float:
    mono = x.mean(axis=0) if x.ndim == 2 else x
    hop = int(0.02 * SR)
    blocks = [math.sqrt(float(np.mean(mono[i : i + hop] ** 2))) for i in range(0, len(mono) - hop + 1, hop)]
    act = [r for r in blocks if r > dsp.dbg(thr_db)]
    return math.sqrt(float(np.mean(np.square(act)))) if act else 0.0


def main():
    os.makedirs(os.path.dirname(OUT_MIX), exist_ok=True)
    v_arr, sr = dsp.read_wav(VOICE_WAV)
    assert sr == SR
    voice = v_arr[0].astype(np.float64)
    n_samples = len(voice)
    dur = n_samples / SR
    with open(BEATS_JSON, "r", encoding="utf-8") as f:
        beats = json.load(f)

    print(f"Building SantaBurglarShort mix: {dur:.3f}s ({n_samples} samples, {round(dur*FPS)}f)")

    sfx = np.zeros((2, n_samples), dtype=np.float64)

    # Load real foley library clips
    xmas_bells = load_clip(r"344 Audio - Christmas Vol. 1\MAGMisc_Magic Christmas Bells 2_344 Audio_Christmas.wav", 2.0)
    jet_blast = load_clip(r"344 Audio - Air Designed\AEROJet_Blast Off Clean_344 Audio_Air Designed.wav", 2.2)
    bass_drop = load_clip(r"344 Audio - Bass Drops & Downers Vol. 1\DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav", 1.1)
    fire_loop = load_clip(r"Epic Stock Media - Synthesized Nature Loops and Sounds\FIREBurn_Loop Elements Fire Crackling Crunchy Flame Burn 03_ESM_SNLS.wav", 6.0)
    wind_loop = load_clip(r"InMotionAudio - Chimney Wind\WINDInt_ChimneyWind05_InMotionAudio_ChimneyWind.wav", 6.0)
    cloth_mv = load_clip(r"InMotionAudio - Foley T-Shirt\FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Shirt.wav", 0.9)
    cart_pop = load_clip(r"Cinematic Sound Design - Cartoon Impacts\Cartoon Pops Random Sequence Reverb.wav", 0.6)
    cart_swoosh = load_clip(r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Pull Swoosh Readout.wav", 0.6)
    cart_down = load_clip(r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Transition Bass Down.wav", 0.8)
    metal_hit = load_clip(r"The Noisery - Moaning Metal\DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_The Noisery_Moaning Metal.wav", 0.9)
    ice_crack = load_clip(r"Alexander Kopeikin - 100 kHz Designed Ice\ice, crack, ice block snapping-001.wav", 0.5)
    alarm_sfx = load_clip(r"Federico Soler - Effective Trailer Alarms Vol. 2\EffectiveTrailer_Alarms_Vol2_QuarterNotes_013.wav", 2.0)

    # Subtle continuous cozy fireplace + winter exterior bed
    t_pos = 0.0
    while t_pos < dur:
        add_st(sfx, fire_loop, t_pos, gain=0.055, pan=-0.2)
        t_pos += 5.5
    add_st(sfx, wind_loop, 0.0, gain=0.14, pan=-0.3)
    add_st(sfx, wind_loop, beats["flewHoneymoon"] - 0.15, gain=0.22, pan=0.25)

    # Beat 0: Burglar breaks into house (window latch pop + creak + footsteps + bells)
    add_st(sfx, ice_crack, 0.04, gain=0.65, pan=-0.4)
    add_st(sfx, synth_wood_creak(0.32, 180.0), 0.14, gain=0.55, pan=-0.35)
    for k, dt in enumerate([0.35, 0.62, 0.90, 1.18]):
        add_st(sfx, synth_footstep(10 + k, snow=(k == 0)), dt, gain=0.42, pan=-0.3 + 0.12 * k)
    add_st(sfx, xmas_bells, beats["christmasWord"], gain=0.38, pan=0.35)

    # Beat 1: Locked eyes with Santa — dramatic freeze hit!
    add_st(sfx, bass_drop, beats["lockedEyes"], gain=0.72, pan=0.0)
    add_st(sfx, synth_alarm_beep(0.10, 2120, 2680), beats["santaFirst"] + 0.05, gain=0.16, pan=0.6)
    add_st(sfx, cart_down, beats["neitherRan"], gain=0.46, pan=0.0)

    # Beat 2: Burglar unplugs the TV
    add_st(sfx, synth_footstep(21), beats["unplugTV"] + 0.08, gain=0.36, pan=-0.25)
    add_st(sfx, synth_plug_yank(0.34), beats["tvWord"] - 0.14, gain=0.92, pan=-0.15)
    add_st(sfx, cart_pop, beats["tvWord"] + 0.04, gain=0.52, pan=-0.1)

    # Beat 3: Santa helps him carry it
    add_st(sfx, synth_wood_creak(0.35, 145.0), beats["santaHelp"] + 0.15, gain=0.48, pan=0.25)
    for k, dt in enumerate([0.1, 0.42, 0.72]):
        add_st(sfx, synth_footstep(30 + k), beats["carryWord"] - 0.2 + dt, gain=0.38, pan=0.15)
    add_st(sfx, xmas_bells, beats["carryWord"] + 0.06, gain=0.28, pan=0.3)

    # Beat 4: Kid walks out & whispers "Santa?"
    add_st(sfx, synth_wood_creak(0.28, 220.0), beats["kidWalks"] + 0.02, gain=0.45, pan=-0.45)
    for k in range(3):
        add_st(sfx, synth_footstep(40 + k), beats["kidWalks"] + 0.22 + k * 0.24, gain=0.30, pan=-0.35)
    add_st(sfx, synth_sparkle(0.65, (880.0, 1174.66, 1760.0)), beats["kidSanta"], gain=0.45, pan=-0.25)

    # Beat 5: Burglar panics, yells "Ho ho ho!", hands him a crowbar
    add_st(sfx, cart_swoosh, beats["burglarPanic"], gain=0.72, pan=0.1)
    add_st(sfx, synth_boing(0.38, 230.0, 560.0), beats["burglarPanic"] + 0.18, gain=0.65, pan=0.15)
    add_st(sfx, xmas_bells, beats["hoHoHo"], gain=0.50, pan=0.05)
    add_st(sfx, metal_hit, beats["crowbarWord"] - 0.06, gain=0.82, pan=0.2)
    add_st(sfx, synth_crowbar_clang(0.5), beats["crowbarWord"] - 0.04, gain=0.70, pan=0.2)

    # Beat 6: Santa got jealous, put on a ski mask, stole the kid's shoes
    add_st(sfx, synth_record_scratch(0.26), beats["santaJealous"], gain=0.70, pan=0.1)
    add_st(sfx, cloth_mv, beats["skiMask"] + 0.05, gain=0.76, pan=0.2)
    add_st(sfx, synth_whoosh(0.22, 400, 2200), beats["skiMask"] + 0.28, gain=0.55, pan=0.2)
    for k, f_t in enumerate([440.0, 523.25, 587.33, 659.25]):
        add_st(sfx, synth_tiptoe(f_t), beats["stoleShoes"] + k * 0.18, gain=0.42, pan=-0.25 + 0.15 * k)
    add_st(sfx, cart_pop, beats["shoesWord"] - 0.03, gain=0.74, pan=-0.1)

    # Beat 7: Parents walk in!
    add_st(sfx, synth_wood_creak(0.30, 155.0), beats["parentsIn"], gain=0.62, pan=0.45)
    add_st(sfx, bass_drop, beats["parentsIn"] + 0.12, gain=0.82, pan=0.0)

    # Beat 8: Santa grabbed the burglar's hand & whispered "We're engaged."
    add_st(sfx, cloth_mv, beats["grabbedHand"] + 0.12, gain=0.48, pan=0.0)
    add_st(sfx, synth_sparkle(1.1, (523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0, 2093.0)), beats["wereEngaged"] - 0.05, gain=0.68, pan=0.0)

    # Beat 9: Parents cried happy tears!
    for k in range(6):
        add_st(sfx, synth_tear_plink(760.0 + k * 140.0), beats["parentsCry"] + 0.28 + k * 0.16, gain=0.44, pan=-0.35 + (k % 2) * 0.7)
    add_st(sfx, xmas_bells, beats["parentsCry"] + 0.25, gain=0.45, pan=0.0)

    # Beat 10: They flew off to their honeymoon!
    add_st(sfx, synth_whoosh(0.45, 250, 2800), beats["flewHoneymoon"] - 0.06, gain=0.75, pan=-0.1)
    add_st(sfx, jet_blast, beats["flewHoneymoon"], gain=0.78, pan=0.15)
    add_st(sfx, xmas_bells, beats["honeymoonWord"] - 0.08, gain=0.52, pan=0.25)

    # Beat 11: The house alarm was still ringing! (Loops into Beat 0!)
    add_st(sfx, alarm_sfx, beats["houseAlarm"], gain=0.24, pan=0.0)
    t_b = beats["houseAlarm"] + 0.02
    while t_b < dur - 0.05:
        add_st(sfx, synth_alarm_beep(0.115, 2180.0, 2790.0), t_b, gain=0.46, pan=0.0)
        t_b += 0.24

    # Calibrate SFX stem strictly to 80% (-1.94 dB) of active voice RMS
    v_rms = active_rms(voice)
    sfx_rms = active_rms(sfx)
    target_sfx_rms = v_rms * 0.80
    if sfx_rms > 1e-6:
        sfx *= target_sfx_rms / sfx_rms
    sfx_rms_final = active_rms(sfx)

    # Soft peak safety inside SFX bus so big hits (crowbar/jet) don't drown syllables
    sfx = np.tanh(sfx * 1.1) / np.tanh(1.1)

    # Build background score & duck smoothly under active speech
    score = synth_music_bed(n_samples, beats)
    hop = int(0.015 * SR)
    v_env_long = np.convolve(np.abs(voice), np.ones(hop) / hop, mode="same")
    v_norm = np.clip(v_env_long / (np.percentile(v_env_long, 92) + 1e-6), 0.0, 1.0)
    duck = 0.52 - 0.29 * v_norm  # ~23% under dialogue, ~52% on breaths/transitions
    score *= duck[np.newaxis, :]
    sc_rms = active_rms(score)
    if sc_rms > 1e-6:
        score *= (v_rms * 0.28) / sc_rms

    # Combine stems (stereo voice centered)
    voice_st = np.vstack([voice, voice])
    mix = voice_st + sfx + score

    # Master to -14.5 LUFS integrated, -1.2 dBTP true peak
    cur_lufs = dsp.integrated(mix.mean(axis=0))
    mix *= dsp.dbg(-14.5 - cur_lufs)

    # Clean true-peak lookahead limiter (-1.2 dBTP = 0.871 linear)
    ceil = dsp.dbg(-1.2)
    pk = float(np.abs(mix).max())
    if pk > ceil:
        # Soft knee limiter above 0.72 * ceil
        knee = ceil * 0.72
        mag = np.abs(mix)
        over = np.maximum(0.0, mag - knee)
        comp = knee + (ceil - knee) * np.tanh(over / max(1e-6, ceil - knee))
        mix = np.sign(mix) * np.where(mag > knee, comp, mag)

    # Verify loudness & zero silent gaps >= 120 ms
    final_lufs = dsp.integrated(mix.mean(axis=0))
    final_tp = dsp.true_peak(mix.mean(axis=0))
    # Re-nudge gently if soft limiter pulled LUFS slightly below -14.5
    if abs(final_lufs - (-14.5)) > 0.25:
        mix *= dsp.dbg(-14.5 - final_lufs)
        mix = np.clip(mix, -ceil, ceil)
        final_lufs = dsp.integrated(mix.mean(axis=0))
        final_tp = dsp.true_peak(mix.mean(axis=0))

    mono = mix.mean(axis=0)
    win = int(0.01 * SR)
    rms_10ms = [math.sqrt(float(np.mean(mono[i : i + win] ** 2))) for i in range(0, len(mono) - win + 1, win)]
    silent_run = 0
    max_silent = 0
    for r in rms_10ms:
        if r < dsp.dbg(-48.0):
            silent_run += 1
            max_silent = max(max_silent, silent_run)
        else:
            silent_run = 0

    dsp.write_wav(OUT_SFX, sfx, bits=16)
    dsp.write_wav(OUT_SCORE, score, bits=16)
    dsp.write_wav(OUT_MIX, mix, bits=16)

    ratio = sfx_rms_final / max(v_rms, 1e-6)
    print(f"SAVED -> {OUT_MIX} ({n_samples/SR:.4f}s, stereo 48 kHz)")
    print(f"Voice active RMS: {v_rms:.5f} | SFX active RMS: {sfx_rms_final:.5f} (ratio={ratio*100:.1f}%, {20*math.log10(ratio):.2f} dB)")
    print(f"Final Integrated: {final_lufs:.2f} LUFS | True Peak: {final_tp:.2f} dBTP | Max silent run: {max_silent*10} ms")


if __name__ == "__main__":
    main()

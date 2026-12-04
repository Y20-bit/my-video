"""
Soundtrack, Foley & Dynamic Score Builder for ParachuteShort.
- Loads zero-dead-space, pitch-safe 1.08x voice from public/audio/voice_clean.wav
- Layers studio WAV foley (when available in E:\\New folder) + bespoke procedural DSP SFX (dsp.py)
- Calibrates SFX active loudness to EXACTLY 80% of the script voice (-1.938 dB)
- Generates original multi-act adventure score (instruments.py) ducked cleanly under speech
- Outputs 48 kHz 16-bit stereo WAV: public/audio/mix.wav
"""
from __future__ import annotations
import json
import os
import shutil
import subprocess
import sys
import numpy as np
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import dsp
import instruments as inst

SR = dsp.SR
TAU = dsp.TAU

ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
VOICE_PATH = os.path.join(ROOT, "public", "audio", "voice_clean.wav")
if not os.path.exists(VOICE_PATH):
    VOICE_PATH = os.path.join(ROOT, "parachute-short", "voice", "voice.wav")
WORDS_PATH = os.path.join(ROOT, "parachute-short", "voice", "words.json")
BEATS_PATH = os.path.join(ROOT, "parachute-short", "voice", "beats.json")
OUT_MIX = os.path.join(ROOT, "public", "audio", "mix.wav")
FOLEY_DIR = r"E:\New folder"


def load_mono_voice(path: str, total_samples: int) -> np.ndarray:
    x, sr = dsp.read_wav(path)
    if x.ndim == 2:
        x = x.mean(axis=0)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr)
    if len(x) < total_samples:
        x = np.pad(x, (0, total_samples - len(x)))
    return x[:total_samples]


def load_studio_sfx(rel_path: str, max_dur: float | None = None, trim_start: float = 0.0) -> np.ndarray | None:
    """Decode any studio WAV file from E:\\New folder via ffmpeg to 48 kHz stereo float64."""
    full = None
    for base in [os.path.join(FOLEY_DIR, "New folder"), FOLEY_DIR]:
        cand = os.path.join(base, rel_path)
        if os.path.exists(cand):
            full = cand
            break
    if full is None:
        return None
    ff = shutil.which("ffmpeg")
    if not ff:
        return None
    cmd = [ff, "-v", "error"]
    if trim_start > 0:
        cmd += ["-ss", f"{trim_start:.3f}"]
    cmd += ["-i", full]
    if max_dur is not None:
        cmd += ["-t", f"{max_dur:.3f}"]
    cmd += ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    try:
        proc = subprocess.run(cmd, capture_output=True, check=True)
        arr = np.frombuffer(proc.stdout, dtype=np.float32).astype(np.float64)
        if len(arr) < 400:
            return None
        y = arr.reshape(-1, 2).T
        pk = float(np.max(np.abs(y)))
        if pk > 1e-6:
            y /= pk
        return dsp.fades(y, 0.008, 0.04)
    except Exception:
        return None


def f_to_t(frame: float, fps: float) -> float:
    return frame / fps


def make_duck_env(n: int, words: list, duck_db: float = -4.8) -> np.ndarray:
    """Smooth ducking gain envelope driven by active speech islands."""
    mask = np.zeros(n, dtype=float)
    att_s = int(0.050 * SR)
    rel_s = int(0.140 * SR)
    for w in words:
        s = max(0, int(w["s"] * SR) - att_s)
        e = min(n, int(w["e"] * SR) + rel_s)
        mask[s:e] = 1.0
    b, a = signal.butter(2, 12.0 / (SR * 0.5))
    sm = np.clip(signal.filtfilt(b, a, mask), 0.0, 1.0)
    gain_speech = dsp.dbg(duck_db)
    return 1.0 - sm * (1.0 - gain_speech)


def build_music(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(2026)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    bpm = 118.0
    spb = 60.0 / bpm
    step_dur = spb * 0.5
    total_steps = int(dur_s / step_dur)

    t_prize = f_to_t(beats["prizeCut"], fps)
    t_copy = f_to_t(beats["copyCut"], fps)
    t_night = f_to_t(beats["nightCut"], fps)
    t_rock_thud = f_to_t(beats["rockThud"], fps)
    t_morning = f_to_t(beats["morningCut"], fps)
    t_shock = f_to_t(beats["heroShockCut"], fps)
    t_bowl = f_to_t(beats["bowlCut"], fps)
    t_whip = f_to_t(beats["rivalWhipCut"], fps)
    t_steady = f_to_t(beats["heroSteadyCut"], fps)
    t_land = f_to_t(beats["landingCut"], fps)
    t_mud = f_to_t(beats["mudHit"], fps)
    t_outro = f_to_t(beats["outroCut"], fps)

    prog_day = [
        (48, [60, 64, 67, 72]),  # C
        (53, [65, 69, 72, 77]),  # F
        (50, [62, 65, 69, 74]),  # Dm
        (55, [67, 71, 74, 79]),  # G
    ]
    prog_night = [
        (45, [60, 64, 69, 72]),  # Am
        (41, [60, 65, 69, 72]),  # F
        (40, [59, 64, 68, 71]),  # E
        (45, [60, 64, 69, 72]),  # Am
    ]
    prog_dock = [
        (48, [64, 67, 71, 74]),  # Cmaj9
        (53, [65, 69, 72, 76]),  # Fmaj7
        (50, [62, 67, 69, 74]),  # Dsus/G
        (55, [64, 67, 71, 76]),  # G6
    ]

    mel_day = [72, 76, 79, 76, 74, 77, 81, 79, 76, 72, 74, 79, 77, 76, 74, 72]
    mel_night = [69, 72, 76, 74, 72, 71, 69, 68, 69, 72, 76, 81, 79, 77, 76, 72]
    mel_dock = [76, 79, 81, 79, 74, 76, 79, 76, 72, 74, 76, 79, 83, 81, 79, 76]
    mel_hero = [72, 74, 76, 79, 84, 83, 81, 79, 76, 79, 81, 83, 84, 86, 88, 84]

    for s_idx in range(total_steps):
        t = s_idx * step_dur
        if t >= dur_s - 0.10:
            break
        bar_idx = (s_idx // 8) % 4
        sub = s_idx % 8

        is_hook = t < t_prize
        is_night = t_night <= t < t_morning
        is_dock = t_bowl <= t < t_whip
        is_sky_tension = t_shock <= t < t_bowl
        is_hero_glide = t_steady <= t < t_land
        is_finale = t >= t_land

        if is_night:
            bass_m, ch = prog_night[bar_idx]
            mel_line = mel_night
        elif is_dock:
            bass_m, ch = prog_dock[bar_idx]
            mel_line = mel_dock
        elif is_hero_glide or is_finale:
            bass_m, ch = prog_day[bar_idx]
            mel_line = mel_hero
        else:
            bass_m, ch = prog_day[bar_idx]
            mel_line = mel_day

        note_m = mel_line[s_idx % len(mel_line)]

        if sub in (0, 4):
            bm = bass_m if sub == 0 else bass_m + 7
            if is_night or is_dock:
                y_b = inst.pluck(inst.m2f(bm), vel=0.55, r=r, dur=step_dur * 1.5, bright=0.35)
                dsp.place(buf, dsp.pan(y_b, -0.08), t, 0.48)
            else:
                v = 0.68 if (is_finale or t >= t_whip) else 0.54
                y_b = inst.brass(inst.m2f(bm - 12), step_dur * 1.3, vel=v, r=r, kind="tuba")
                dsp.place(buf, dsp.pan(y_b, -0.05), t, 0.40)

        if sub in (2, 6) and not is_night:
            chord_notes = ch[:3]
            if is_dock or is_sky_tension:
                for ci, cm in enumerate(chord_notes):
                    yv = inst.vibes(inst.m2f(cm), vel=0.32, r=r, dur=0.55)
                    dsp.place(buf, dsp.pan(yv, -0.35 + ci * 0.35), t, 0.22)
            else:
                for ci, cm in enumerate(chord_notes):
                    yh = inst.brass(inst.m2f(cm), step_dur * 0.65, vel=0.36, r=r, kind="horn")
                    dsp.place(buf, dsp.pan(yh, -0.28 + ci * 0.28), t, 0.16)

        if not is_night and not is_sky_tension:
            if sub in (2, 6):
                ys = inst.snare(vel=0.44 if is_finale else 0.28, r=r, dur=0.20, snappy=0.8)
                dsp.place(buf, dsp.pan(ys, 0.14), t, 0.22)
            elif sub % 2 == 1:
                yb = inst.brush(vel=0.28, r=r, dur=0.14)
                dsp.place(buf, dsp.pan(yb, -0.18), t, 0.18)

        if is_hook and sub % 2 == 0:
            yf = inst.fife(inst.m2f(note_m), step_dur * 0.9, vel=0.42, r=r)
            dsp.place(buf, dsp.pan(yf, 0.12), t, 0.24)
        elif (t_prize <= t < t_copy or is_finale) and sub in (0, 2, 3, 5):
            yg = inst.glock(inst.m2f(note_m + 12), vel=0.36, r=r, dur=0.72)
            dsp.place(buf, dsp.pan(yg, 0.25), t, 0.18)
        elif t_copy <= t < t_night and sub in (0, 3, 6):
            yp = inst.pluck(inst.m2f(note_m), vel=0.48, r=r, dur=0.45, bright=0.65)
            dsp.place(buf, dsp.pan(yp, -0.22), t, 0.28)
        elif is_night and sub in (0, 2, 4, 6):
            ymb = inst.musicbox(inst.m2f(note_m + 12), vel=0.40, r=r, dur=0.85)
            dsp.place(buf, dsp.pan(ymb, 0.28 * ((s_idx % 2) * 2 - 1)), t, 0.24)
        elif is_dock and sub in (0, 2, 4, 5):
            yv = inst.vibes(inst.m2f(note_m), vel=0.45, r=r, dur=0.70)
            dsp.place(buf, dsp.pan(yv, -0.20), t, 0.26)
        elif (is_hero_glide or is_finale) and sub in (0, 3, 4, 6):
            yf = inst.fife(inst.m2f(note_m + (12 if is_finale else 0)), step_dur * 1.1, vel=0.42, r=r)
            dsp.place(buf, dsp.pan(yf, 0.10), t, 0.22)

    for t0, dur, freqs, g in [
        (t_night, t_morning - t_night - 0.4, [220.0, 261.63, 329.63], 0.16),
        (t_shock, t_bowl - t_shock - 0.3, [220.0, 277.18, 329.63], 0.14),
        (t_steady, t_land - t_steady - 0.25, [261.63, 329.63, 392.0], 0.18),
    ]:
        if dur > 1.0:
            ypad = inst.pad(freqs, dur - 0.3, vel=0.45, r=r, att=0.35, rel=0.5, warm=780.0)
            dsp.place(buf, ypad, t0, g)

    t_wh = t_morning + 0.35
    w_notes = [
        (t_wh + 0.0, 0.22, 79, 0.5),
        (t_wh + 0.24, 0.22, 81, 0.55),
        (t_wh + 0.48, 0.38, 84, 0.65),
        (t_wh + 0.96, 0.22, 81, 0.55),
        (t_wh + 1.22, 0.48, 79, 0.6),
    ]
    ws_t, yw = inst.whistle(w_notes, r)
    dsp.place(buf, dsp.pan(yw, -0.15), ws_t, 0.20)

    dsp.place(buf, dsp.pan(inst.timpani(98.0, 0.72, r, 1.3), 0.0), t_prize, 0.44)
    dsp.place(buf, dsp.pan(inst.timpani(73.4, 0.80, r, 1.4), 0.0), t_rock_thud, 0.48)
    dsp.place(buf, dsp.pan(inst.cymbal(0.55, r, 1.8), 0.18), t_land, 0.24)
    dsp.place(buf, dsp.pan(inst.timpani(65.4, 0.85, r, 1.4), 0.0), t_mud, 0.48)
    dsp.place(buf, dsp.pan(inst.cymbal(0.65, r, 2.0), -0.15), t_outro, 0.26)
    dsp.place(buf, dsp.pan(inst.triangle(0.60, r, 1.6), 0.22), t_outro + 0.06, 0.28)

    if dur_s > 2.0:
        for bm in [60, 64, 67, 72]:
            yb = inst.brass(inst.m2f(bm), 0.85, vel=0.56, r=r, kind="stab")
            dsp.place(buf, dsp.pan(yb, 0.0), max(0.0, dur_s - 1.05), 0.16)

    return dsp.lp(buf, 11500.0, 1)


def sfx_whoosh(dur: float, f0: float, f1: float, r: np.random.Generator, slope: float = 0.8) -> np.ndarray:
    t = dsp.tt(dur)
    nz = dsp.colored(len(t), r, slope=slope)
    y = np.zeros_like(t)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.3
    for frac, w in [(0.3, 0.35), (0.6, 0.45), (0.9, 0.35)]:
        fc = np.clip(f0 + (f1 - f0) * frac, 120.0, 9000.0)
        y += dsp.reson(nz, fc, 1.8) * w
    return dsp.fades(y * env, 0.015, 0.035)


def sfx_snip(r: np.random.Generator) -> np.ndarray:
    dur = 0.28
    t = dsp.tt(dur)
    clang = dsp.modal(dur, [(2850, 0.65, 0.06), (4320, 0.55, 0.045), (6800, 0.40, 0.025)], r)
    slice_nz = dsp.bp(r.standard_normal(len(t)), 2400, 9500, 2) * np.exp(-t / 0.032) * 0.95
    snap = dsp.hp(r.standard_normal(len(t)), 4200) * np.exp(-t / 0.004) * 1.45
    return dsp.fades(clang + slice_nz + snap, 0.0005, 0.03)


def sfx_thud(r: np.random.Generator) -> np.ndarray:
    dur = 0.46
    t = dsp.tt(dur)
    body = np.sin(dsp.phase(115 * np.exp(-t / 0.045) + 42.0)) * np.exp(-t / 0.095)
    knock = dsp.modal(dur, [(165, 0.65, 0.06), (290, 0.4, 0.04)], r)
    grit = dsp.lp(r.standard_normal(len(t)), 620, 2) * np.exp(-t / 0.035) * 0.85
    return dsp.fades(body * 1.1 + knock + grit, 0.001, 0.05)


def sfx_bubbles(dur: float, r: np.random.Generator, count: int, chaotic: bool) -> np.ndarray:
    n = dsp.ns(dur)
    out = np.zeros((2, n), dtype=float)
    for i in range(count):
        ts = (i / max(1, count)) * (dur - 0.14) + r.uniform(0, 0.03)
        bd = r.uniform(0.045, 0.085)
        bt = dsp.tt(bd)
        f_start = r.uniform(280, 520) if chaotic else r.uniform(440, 760)
        f_end = f_start * r.uniform(1.8, 2.5)
        f_inst = np.linspace(f_start, f_end, len(bt))
        bub = np.sin(dsp.phase(f_inst)) * np.sin(np.pi * np.linspace(0, 1, len(bt))) ** 1.1
        pan_p = r.uniform(-0.65, 0.65) if chaotic else r.uniform(-0.12, 0.12)
        dsp.place(out, dsp.pan(bub, pan_p), ts, r.uniform(0.28, 0.58))
    return out


def sfx_mud_splat(r: np.random.Generator) -> np.ndarray:
    dur = 0.72
    t = dsp.tt(dur)
    slap = dsp.bp(r.standard_normal(len(t)), 220, 2400, 2) * np.exp(-t / 0.09)
    squelch = dsp.lp(dsp.colored(len(t), r, 0.6), 950, 2) * np.sin(np.pi * np.clip(t / 0.35, 0, 1)) * 0.95
    sub = np.sin(dsp.phase(92 * np.exp(-t / 0.08) + 38)) * np.exp(-t / 0.12) * 1.25
    globs = sfx_bubbles(0.45, r, 10, True).mean(axis=0)
    globs_pad = np.pad(globs, (0, max(0, len(t) - len(globs))))[: len(t)]
    return dsp.fades(slap * 0.95 + squelch + sub + globs_pad * 0.85, 0.001, 0.08)


def sfx_crowd_cheer(dur: float, r: np.random.Generator) -> np.ndarray:
    t = dsp.tt(dur)
    nz = dsp.colored(len(t), r, 0.5)
    crowd = dsp.bp(nz, 420, 1800, 2) * 0.7 + dsp.bp(nz, 1800, 4200, 1) * 0.35
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.75
    return dsp.widen(crowd * env * 0.45, r, ms=14.0, amount=0.65)


def build_sfx(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(909)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    t_hook_open = f_to_t(beats["hookOpen"], fps)
    t_hole = f_to_t(beats["holeReveal"], fps)
    t_prize = f_to_t(beats["prizeCut"], fps)
    t_grand = f_to_t(beats["grandPrizeBeat"], fps)
    t_copy = f_to_t(beats["copyCut"], fps)
    t_night = f_to_t(beats["nightCut"], fps)
    t_snip = f_to_t(beats["snipHit"], fps)
    t_laugh = f_to_t(beats["rockLaugh"], fps)
    t_thud = f_to_t(beats["rockThud"], fps)
    t_morning = f_to_t(beats["morningCut"], fps)
    t_rise = f_to_t(beats["balloonRise"], fps)
    t_leap = f_to_t(beats["leapMoment"], fps)
    t_riv_open = f_to_t(beats["rivalOpenCut"], fps)
    t_shock = f_to_t(beats["heroShockCut"], fps)
    t_lookup = f_to_t(beats["lookUpHole"], fps)
    t_bluesky = f_to_t(beats["blueSkyHole"], fps)
    t_bowl = f_to_t(beats["bowlCut"], fps)
    t_brock = f_to_t(beats["bowlRock"], fps)
    t_whip = f_to_t(beats["rivalWhipCut"], fps)
    t_steady = f_to_t(beats["heroSteadyCut"], fps)
    t_land = f_to_t(beats["landingCut"], fps)
    t_rswing = f_to_t(beats["rivalSwingBeat"], fps)
    t_mud = f_to_t(beats["mudHit"], fps)
    t_outro = f_to_t(beats["outroCut"], fps)

    def place_studio_or(rel_wav: str, t_at: float, gain: float, fallback_fn, max_dur: float | None = None, pan: float = 0.0):
        st = load_studio_sfx(rel_wav, max_dur=max_dur)
        if st is not None:
            dsp.place(buf, st, t_at, gain)
        else:
            fb = fallback_fn()
            dsp.place(buf, fb if fb.ndim == 2 else dsp.pan(fb, pan), t_at, gain)

    # 1. Hook sky wind rush, chute pop-bloom & vented jet whoosh
    place_studio_or(
        r"344 Audio - Elemental Palette Designed Vol. 1\WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audio_Elemental Palette Designed Vol 1.wav",
        0.02, 0.55, lambda: dsp.widen(sfx_whoosh(3.5, 280, 950, r, 1.0), r), max_dur=3.7
    )
    place_studio_or(
        r"Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms\CLOTHFlp_Action Inventory Open Flip Cloth Canvas Bag Slide Light 02_ESM_FG2.wav",
        t_hook_open, 0.78, lambda: sfx_whoosh(0.40, 260, 1200, r), max_dur=0.6
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.45, 360, 1500, r), -0.15), max(0.0, t_hole - 0.10), 0.72)

    # 2. Prize Plaza flash swoosh, fairground crowd & coin shimmer
    dsp.place(buf, dsp.pan(sfx_whoosh(0.32, 800, 2600, r), 0.0), max(0.0, t_prize - 0.04), 0.58)
    place_studio_or(
        r"Epic Stock Media - Public Spaces - Crowds Walla and Everyday Ambiences\AMBPubl_Cruise Ship Walla Distant Adults Children Laughing Screaming 4_ESM_CPS.wav",
        t_prize + 0.08, 0.36, lambda: sfx_crowd_cheer(2.4, r), max_dur=3.8
    )
    place_studio_or(
        r"Cinematic Sound Design - UI Interaction Elements\Ting Coins.wav",
        t_grand, 0.72, lambda: dsp.modal(0.42, [(3400, 0.8, 0.12), (5600, 0.6, 0.08)], r), max_dur=0.8
    )

    # 3. Copy Booth paper/blueprint movement & sketching scritch
    place_studio_or(
        r"Cinematic Sound Design - Paper Foley\A4 Printing Paper Rattle Page Turn Tail.wav",
        t_copy + 0.08, 0.62, lambda: dsp.hp(r.standard_normal(dsp.ns(0.30)), 1800) * np.exp(-dsp.tt(0.30) / 0.1), max_dur=0.7
    )
    for k in range(5):
        sc = dsp.bp(r.standard_normal(dsp.ns(0.08)), 2200, 5600, 1) * np.exp(-dsp.tt(0.08) / 0.024)
        dsp.place(buf, dsp.pan(sc, 0.2), t_copy + 0.35 + k * 0.30, 0.42)

    # 4. Workshop Night: stealth creak footsteps, real barbershop scissors snip + cloth shear, cartoon drop & thud
    for k in range(3):
        place_studio_or(
            r"Cinematic Sound Design - Cartoon Impacts\Cartoon Airy Impact Creaks.wav",
            t_night + 0.35 + k * 0.48, 0.42, lambda: sfx_thud(r) * 0.45, max_dur=0.35
        )
    place_studio_or(
        r"344 Audio - Barbershop Vol. 2\OBJMisc_Hair Scissor, Snips 4_344 Audio_Barbershop Vol 2.wav",
        max(0.0, t_snip - 0.08), 0.92, lambda: sfx_snip(r), max_dur=0.95
    )
    dsp.place(buf, dsp.pan(sfx_snip(r), 0.10), t_snip, 0.88)
    place_studio_or(
        r"InMotionAudio - Foley T-Shirt\FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Shirt.wav",
        t_snip + 0.12, 0.68, lambda: sfx_whoosh(0.35, 800, 2200, r), max_dur=0.7
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.55, 1100, 240, r), 0.12), t_laugh + 0.4, 0.56)
    dsp.place(buf, dsp.pan(sfx_thud(r), 0.14), t_thud, 0.95)

    # 5. Morning Launch: festive crowd, roaring balloon propane burner, ascent breeze & jump whoosh
    place_studio_or(
        r"Sonik Sound Library - Spanish Crowds\CRWDCheer_Small Club, 50 People, Crowd, Spanish, Cheering and Applause-Surround_KSL_KS015.wav",
        t_morning + 0.12, 0.48, lambda: sfx_crowd_cheer(2.4, r), max_dur=2.6
    )
    place_studio_or(
        r"Epic Stock Media - Elemental Mutation Whooshes and Impacts\FIREWhsh_Whoosh Fire Deep Growl Monster Saturated Crisp 03_ESM_EMWI.wav",
        t_rise - 0.10, 0.78, lambda: dsp.lp(dsp.colored(dsp.ns(1.8), r, 1.1), 520, 2), max_dur=1.9
    )
    place_studio_or(
        r"Epic Stock Media - Synthesized Nature Loops and Sounds\FIREBurn_Loop Elements Fire Crackling Crunchy Flame Burn 03_ESM_SNLS.wav",
        t_rise + 0.45, 0.45, lambda: dsp.lp(dsp.colored(dsp.ns(1.5), r, 1.0), 650, 2), max_dur=2.2
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.45, 720, 240, r), 0.08), t_leap, 0.76)

    # 6. Rival Canopy Snap Open (taut whip snap + canvas pop)
    place_studio_or(
        r"David Dumais Audio - Melee Weapons Sound Effects Pack 2\WEAPWhip_WHIP Snap Crack 05_DDUMAIS_MWP2.wav",
        t_riv_open + 0.06, 0.95, lambda: sfx_thud(r), max_dur=0.85
    )
    place_studio_or(
        r"Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms\CLOTHFlp_Action Inventory Open Flip Cloth Canvas Bag Slide Light 02_ESM_FG2.wav",
        t_riv_open + 0.08, 0.85, lambda: sfx_whoosh(0.40, 280, 1250, r), max_dur=0.8
    )

    # 7. Hero Cord Pull, Pack Rip, Canopy Unfurl & Hole Reveal Sting
    dsp.place(buf, dsp.pan(sfx_whoosh(0.85, 1100, 320, r), -0.15), t_shock, 0.65)
    place_studio_or(
        r"InMotionAudio - Velcro\OBJTape_VelcroRip29_InMotionAudio_Velcro.wav",
        t_shock + 0.18, 0.74, lambda: sfx_snip(r), max_dur=0.45
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.48, 320, 1400, r), 0.0), t_lookup, 0.68)
    place_studio_or(
        r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Transition Bass Down.wav",
        t_bluesky, 0.72, lambda: sfx_whoosh(0.65, 900, 220, r), max_dur=1.4
    )

    # 8. Underwater Bowl Demo: splash plunge + chaotic turbulent bubbles + steady vertical vent bubbles
    place_studio_or(
        r"344 Audio - Elemental Palette Designed Vol. 1\WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, Hit 04_344 Audio_Elemental Palette Designed Vol 1.wav",
        t_bowl + 0.25, 0.68, lambda: sfx_whoosh(0.65, 220, 620, r, 1.3), max_dur=1.4
    )
    place_studio_or(
        r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Bubbles Short.wav",
        t_brock - 0.15, 0.82, lambda: sfx_bubbles(3.0, r, 24, True), max_dur=3.2
    )
    dsp.place(buf, sfx_bubbles(3.0, r, 24, True), t_brock - 0.1, 0.76)

    # 9. Rival Violent Whipping Wind & Canvas Snaps vs Hero Steady Laminar Breeze
    place_studio_or(
        r"Epic Stock Media - Synthesized Nature Loops and Sounds\WINDInt_Loop Weather Wind Whipping Constricted Flow Turbulent 01_ESM_SNLS.wav",
        t_whip, 0.62, lambda: sfx_whoosh(3.2, 320, 1180, r), max_dur=max(1.5, t_steady - t_whip)
    )
    for k in range(5):
        side = -0.58 if k % 2 == 0 else 0.58
        dsp.place(buf, dsp.pan(sfx_whoosh(0.40, 320, 1280, r), side), t_whip + 0.20 + k * 0.60, 0.74)
    dsp.place(buf, dsp.widen(sfx_whoosh(2.6, 260, 520, r, 1.4), r), t_steady + 0.15, 0.36)
    place_studio_or(
        r"CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX\GAMEMisc_Magic Creation 23_CB Sounddesign_APPlicable Sounds.wav",
        t_steady + 1.4, 0.55, lambda: dsp.modal(0.5, [(1100, 0.5, 0.2), (2200, 0.4, 0.15)], r), max_dur=1.4
    )

    # 10. Landing Cheer, Incoming Swing Swoosh, Huge Wet Mud Splat & Trophy Celebration
    dsp.place(buf, dsp.pan(sfx_thud(r) * 0.65, 0.0), t_land + 0.70, 0.58)
    place_studio_or(
        r"Sonik Sound Library - Spanish Crowds\CRWDCheer_Small Club, 50 People, Crowd, Spanish, Cheering and Applause-Surround_KSL_KS015.wav",
        t_land + 0.75, 0.46, lambda: sfx_crowd_cheer(2.0, r), max_dur=2.1
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.75, 1050, 260, r), 0.35), t_rswing, 0.68)
    place_studio_or(
        r"Epic Stock Media - Tower Defense Game\WOODImpt_Hit Blood Spill Splat Wood Impact Light Hit Squelch Small Thump 03_ESM_TDG.wav",
        t_mud, 0.96, lambda: sfx_mud_splat(r), max_dur=1.0
    )
    dsp.place(buf, dsp.pan(sfx_mud_splat(r), 0.28), t_mud, 0.92)
    place_studio_or(
        r"344 Audio - Christmas Vol. 1\MAGMisc_Magic Christmas Bells 2_344 Audio_Christmas.wav",
        t_outro + 0.10, 0.58, lambda: dsp.modal(0.8, [(1320, 0.6, 0.3), (2640, 0.4, 0.2)], r), max_dur=2.0
    )
    place_studio_or(
        r"Sonik Sound Library - Spanish Crowds\CRWDCheer_Small Club, 50 People, Crowd, Spanish, Cheering and Applause-Surround_KSL_KS015.wav",
        t_outro + 0.20, 0.50, lambda: sfx_crowd_cheer(3.0, r), max_dur=3.2
    )

    return buf


def limit_4x_oversampled(x: np.ndarray, ceil_db: float = -1.2) -> np.ndarray:
    ceil = dsp.dbg(ceil_db)
    up = signal.resample_poly(x, 4, 1, axis=-1)
    peak = np.abs(up).max()
    if peak > ceil:
        gain = np.where(np.abs(up) > ceil * 0.82, ceil * np.tanh(np.abs(up) / ceil) / (np.abs(up) + 1e-12), 1.0)
        up = up * gain
        y = signal.resample_poly(up, 1, 4, axis=-1)[:, : x.shape[1]]
        tp = dsp.true_peak(y)
        if tp > ceil_db:
            y *= dsp.dbg(ceil_db - tp)
        return y
    return x


def main() -> None:
    with open(WORDS_PATH, "r", encoding="utf-8") as f:
        words = json.load(f)
    with open(BEATS_PATH, "r", encoding="utf-8") as f:
        bdata = json.load(f)

    fps = float(bdata["fps"])
    total_frames = int(bdata["total_frames"])
    beats = bdata["beats"]
    dur_s = total_frames / fps
    n = dsp.ns(dur_s)

    print(f"Building soundtrack for {total_frames} frames ({dur_s:.3f} s @ {fps} fps, {n} samples)")

    voice_m = load_mono_voice(VOICE_PATH, n)
    voice_st = dsp.st(voice_m)
    v_lufs = dsp.integrated(voice_st)
    v_act_rms = float(np.sqrt(np.mean(voice_m[np.abs(voice_m) > 0.01] ** 2)))

    music_raw = build_music(dur_s, beats, fps)
    sfx_raw = build_sfx(dur_s, beats, fps)

    ir = dsp.make_ir(rt60=0.82, seed=707, length=1.05, pre=0.012, hf=1.4, density_lp=6800.0)
    music_wet = music_raw + dsp.convolve_st(music_raw, ir) * 0.14
    sfx_wet = sfx_raw + dsp.convolve_st(sfx_raw, ir) * 0.16

    # Calibrate Music bed under voice (-25.5 LUFS integrated before ducking)
    music_cal = dsp.norm_to(music_wet, -25.5, mode="integrated")

    # Calibrate SFX to EXACTLY 80% (-1.938 dB) of the voice active level!
    sfx_mono = sfx_wet.mean(axis=0)
    sfx_mask = np.abs(sfx_mono) > (float(np.max(np.abs(sfx_mono))) * 0.04)
    cur_sfx_rms = float(np.sqrt(np.mean(sfx_mono[sfx_mask] ** 2)) + 1e-12)
    target_sfx_rms = v_act_rms * 0.80
    sfx_cal = sfx_wet * (target_sfx_rms / cur_sfx_rms)

    duck = make_duck_env(n, words, duck_db=-4.8)
    mix = voice_st + music_cal * duck[None, :] + sfx_cal

    mix = dsp.fades(mix, 0.0, 0.025)
    mix = limit_4x_oversampled(mix, ceil_db=-1.2)

    sfx_ratio_pct = (float(np.sqrt(np.mean(sfx_cal.mean(axis=0)[sfx_mask] ** 2))) / v_act_rms) * 100.0
    print(f"Voice Integrated: {v_lufs:.2f} LUFS | Active RMS: {20 * np.log10(v_act_rms):.2f} dBFS")
    print(f"SFX Active Ratio vs Script: {sfx_ratio_pct:.1f}% ({20 * np.log10(sfx_ratio_pct / 100):.2f} dB) | Momentary Max: {dsp.momentary_max(sfx_cal):.2f} LUFS")
    print(f"Music Integrated: {dsp.integrated(music_cal):.2f} LUFS")
    print(f"Final Mix -> Integrated: {dsp.integrated(mix):.2f} LUFS | True Peak: {dsp.true_peak(mix):.2f} dBTP | LRA: {dsp.lra(mix):.2f} LU")

    dsp.write_wav(OUT_MIX, mix, bits=16)
    print(f"Wrote {OUT_MIX} ({mix.shape[1]} samples = {mix.shape[1] / SR:.3f} s)")


if __name__ == "__main__":
    main()

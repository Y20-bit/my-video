import json
import os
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


def load_mono_voice(path: str, total_samples: int) -> np.ndarray:
    x, sr = dsp.read_wav(path)
    if x.ndim == 2:
        x = x.mean(axis=0)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr)
    if len(x) < total_samples:
        x = np.pad(x, (0, total_samples - len(x)))
    else:
        x = x[:total_samples]
    return x


def f_to_t(frame: float, fps: float) -> float:
    return frame / fps


def make_duck_env(n: int, words: list, duck_db: float = -4.8) -> np.ndarray:
    """Smooth ducking gain envelope driven by active speech islands."""
    mask = np.zeros(n, dtype=float)
    att_s = int(0.055 * SR)
    rel_s = int(0.160 * SR)
    for w in words:
        s = max(0, int(w["s"] * SR) - att_s)
        e = min(n, int(w["e"] * SR) + rel_s)
        mask[s:e] = 1.0
    # Two-pole smooth curve
    b, a = signal.butter(2, 12.0 / (SR * 0.5))
    sm = np.clip(signal.filtfilt(b, a, mask), 0.0, 1.0)
    gain_speech = dsp.dbg(duck_db)
    return 1.0 - sm * (1.0 - gain_speech)


def build_music(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(2026)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    bpm = 116.0
    spb = 60.0 / bpm  # ~0.5172 s per quarter beat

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

    # Chord & groove schedule over beat grid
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

    step_dur = spb * 0.5  # eighth-note grid
    total_steps = int(dur_s / step_dur)

    for s_idx in range(total_steps):
        t = s_idx * step_dur
        if t >= dur_s - 0.12:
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

        # 1. Bass / Tuba or Pizzicato Bass on downbeats (0, 4)
        if sub in (0, 4):
            bm = bass_m if sub == 0 else bass_m + 7
            if is_night or is_dock:
                y_b = inst.pluck(inst.m2f(bm), vel=0.55, r=r, dur=step_dur * 1.5, bright=0.35)
                dsp.place(buf, dsp.pan(y_b, -0.08), t, 0.50)
            else:
                v = 0.68 if (is_finale or t >= t_whip) else 0.55
                y_b = inst.brass(inst.m2f(bm - 12), step_dur * 1.3, vel=v, r=r, kind="tuba")
                dsp.place(buf, dsp.pan(y_b, -0.05), t, 0.42)

        # 2. Carnival After-beat Horns / Plucks on offbeats (2, 6)
        if sub in (2, 6) and not is_night:
            chord_notes = ch[:3]
            if is_dock or is_sky_tension:
                for ci, cm in enumerate(chord_notes):
                    yv = inst.vibes(inst.m2f(cm), vel=0.32, r=r, dur=0.55)
                    dsp.place(buf, dsp.pan(yv, -0.35 + ci * 0.35), t, 0.22)
            else:
                for ci, cm in enumerate(chord_notes):
                    yh = inst.brass(inst.m2f(cm), step_dur * 0.65, vel=0.38, r=r, kind="horn")
                    dsp.place(buf, dsp.pan(yh, -0.28 + ci * 0.28), t, 0.16)

        # 3. Light Field Snare & Brushes
        if not is_night and not is_sky_tension:
            if sub in (2, 6):
                ys = inst.snare(vel=0.45 if is_finale else 0.30, r=r, dur=0.22, snappy=0.8)
                dsp.place(buf, dsp.pan(ys, 0.14), t, 0.24)
            elif sub % 2 == 1:
                yb = inst.brush(vel=0.30, r=r, dur=0.14)
                dsp.place(buf, dsp.pan(yb, -0.18), t, 0.20)

        # 4. Lead Colors per Story Act
        if is_hook and sub % 2 == 0:
            yf = inst.fife(inst.m2f(note_m), step_dur * 0.9, vel=0.42, r=r)
            dsp.place(buf, dsp.pan(yf, 0.12), t, 0.26)
        elif (t_prize <= t < t_copy or is_finale) and sub in (0, 2, 3, 5):
            yg = inst.glock(inst.m2f(note_m + 12), vel=0.36, r=r, dur=0.75)
            dsp.place(buf, dsp.pan(yg, 0.25), t, 0.18)
        elif t_copy <= t < t_night and sub in (0, 3, 6):
            yp = inst.pluck(inst.m2f(note_m), vel=0.48, r=r, dur=0.45, bright=0.65)
            dsp.place(buf, dsp.pan(yp, -0.22), t, 0.30)
        elif is_night and sub in (0, 2, 4, 6):
            ymb = inst.musicbox(inst.m2f(note_m + 12), vel=0.40, r=r, dur=0.9)
            dsp.place(buf, dsp.pan(ymb, 0.28 * ((s_idx % 2) * 2 - 1)), t, 0.26)
        elif is_dock and sub in (0, 2, 4, 5):
            yv = inst.vibes(inst.m2f(note_m), vel=0.45, r=r, dur=0.72)
            dsp.place(buf, dsp.pan(yv, -0.20), t, 0.28)
        elif (is_hero_glide or is_finale) and sub in (0, 3, 4, 6):
            yf = inst.fife(inst.m2f(note_m + (12 if is_finale else 0)), step_dur * 1.1, vel=0.42, r=r)
            dsp.place(buf, dsp.pan(yf, 0.10), t, 0.22)

    # Warm pad swells at Hook, Night Workshop, and Hero Steady Sky
    for t0, dur, freqs, g in [
        (t_night, t_morning - t_night - 0.5, [220.0, 261.63, 329.63], 0.16),
        (t_shock, t_bowl - t_shock - 0.4, [220.0, 277.18, 329.63], 0.14),
        (t_steady, t_land - t_steady - 0.3, [261.63, 329.63, 392.0], 0.18),
    ]:
        if dur > 1.0:
            ypad = inst.pad(freqs, dur - 0.4, vel=0.45, r=r, att=0.4, rel=0.6, warm=780.0)
            dsp.place(buf, ypad, t0, g)

    # Jaunty whistled signature phrase over morning march (600..680 f = 20..22.7 s)
    t_wh = t_morning + 0.4
    w_notes = [
        (t_wh + 0.0, 0.24, 79, 0.5),
        (t_wh + 0.26, 0.24, 81, 0.55),
        (t_wh + 0.52, 0.42, 84, 0.65),
        (t_wh + 1.05, 0.24, 81, 0.55),
        (t_wh + 1.32, 0.55, 79, 0.6),
    ]
    ws_t, yw = inst.whistle(w_notes, r)
    dsp.place(buf, dsp.pan(yw, -0.15), ws_t, 0.22)

    # Timpani & Cymbal punctuation
    dsp.place(buf, dsp.pan(inst.timpani(98.0, 0.72, r, 1.4), 0.0), t_prize, 0.45)
    dsp.place(buf, dsp.pan(inst.timpani(73.4, 0.80, r, 1.5), 0.0), t_rock_thud, 0.50)
    dsp.place(buf, dsp.pan(inst.cymbal(0.55, r, 1.8), 0.18), t_land, 0.24)
    dsp.place(buf, dsp.pan(inst.timpani(65.4, 0.85, r, 1.4), 0.0), t_mud, 0.48)
    dsp.place(buf, dsp.pan(inst.cymbal(0.65, r, 2.2), -0.15), t_outro, 0.28)
    dsp.place(buf, dsp.pan(inst.triangle(0.60, r, 1.8), 0.22), t_outro + 0.08, 0.30)

    # Final victory cadence hit
    if dur_s > 2.0:
        for bm in [60, 64, 67, 72]:
            yb = inst.brass(inst.m2f(bm), 0.9, vel=0.58, r=r, kind="stab")
            dsp.place(buf, dsp.pan(yb, 0.0), dur_s - 1.15, 0.16)

    return dsp.lp(buf, 11500.0, 1)


def sfx_whoosh(dur: float, f0: float, f1: float, r: np.random.Generator, slope: float = 0.8) -> np.ndarray:
    t = dsp.tt(dur)
    nz = dsp.colored(len(t), r, slope=slope)
    freqs = np.linspace(f0, f1, len(t))
    y = np.zeros_like(t)
    # Time-varying resonant filter bank approx by 3 bands
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.3
    for frac, w in [(0.3, 0.35), (0.6, 0.45), (0.9, 0.35)]:
        fc = np.clip(f0 + (f1 - f0) * frac, 120.0, 9000.0)
        y += dsp.reson(nz, fc, 1.8) * w
    return dsp.fades(y * env, 0.02, 0.04)


def sfx_snip(r: np.random.Generator) -> np.ndarray:
    dur = 0.28
    t = dsp.tt(dur)
    # High metallic steel ring + fast crisp cloth shear slice
    clang = dsp.modal(dur, [(2850, 0.6, 0.06), (4320, 0.5, 0.045), (6800, 0.35, 0.025)], r)
    slice_nz = dsp.bp(r.standard_normal(len(t)), 2400, 9500, 2) * np.exp(-t / 0.032) * 0.9
    snap = dsp.hp(r.standard_normal(len(t)), 4200) * np.exp(-t / 0.004) * 1.4
    return dsp.fades(clang + slice_nz + snap, 0.0005, 0.03)


def sfx_thud(r: np.random.Generator) -> np.ndarray:
    dur = 0.48
    t = dsp.tt(dur)
    body = np.sin(dsp.phase(115 * np.exp(-t / 0.045) + 42.0)) * np.exp(-t / 0.095)
    knock = dsp.modal(dur, [(165, 0.65, 0.06), (290, 0.4, 0.04)], r)
    grit = dsp.lp(r.standard_normal(len(t)), 620, 2) * np.exp(-t / 0.035) * 0.85
    return dsp.fades(body * 1.1 + knock + grit, 0.001, 0.05)


def sfx_bubbles(dur: float, r: np.random.Generator, count: int, chaotic: bool) -> np.ndarray:
    n = dsp.ns(dur)
    out = np.zeros((2, n), dtype=float)
    for i in range(count):
        ts = (i / count) * (dur - 0.16) + r.uniform(0, 0.04)
        bd = r.uniform(0.045, 0.085)
        bt = dsp.tt(bd)
        f_start = r.uniform(280, 520) if chaotic else r.uniform(440, 760)
        f_end = f_start * r.uniform(1.8, 2.5)
        f_inst = np.linspace(f_start, f_end, len(bt))
        bub = np.sin(dsp.phase(f_inst)) * np.sin(np.pi * np.linspace(0, 1, len(bt))) ** 1.1
        pan_p = r.uniform(-0.65, 0.65) if chaotic else r.uniform(-0.12, 0.12)
        dsp.place(out, dsp.pan(bub, pan_p), ts, r.uniform(0.25, 0.55))
    return out


def sfx_mud_splat(r: np.random.Generator) -> np.ndarray:
    dur = 0.72
    t = dsp.tt(dur)
    # Wet splat noise + resonant squelch + comical boing
    slap = dsp.bp(r.standard_normal(len(t)), 220, 2400, 2) * np.exp(-t / 0.09)
    squelch = dsp.lp(dsp.colored(len(t), r, 0.6), 950, 2) * np.sin(np.pi * np.clip(t / 0.35, 0, 1)) * 0.9
    sub = np.sin(dsp.phase(92 * np.exp(-t / 0.08) + 38)) * np.exp(-t / 0.12) * 1.2
    globs = sfx_bubbles(0.45, r, 10, True).mean(axis=0)
    globs_pad = np.pad(globs, (0, max(0, len(t) - len(globs))))[:len(t)]
    return dsp.fades(slap * 0.9 + squelch + sub + globs_pad * 0.8, 0.001, 0.08)


def sfx_crowd_cheer(dur: float, r: np.random.Generator) -> np.ndarray:
    t = dsp.tt(dur)
    nz = dsp.colored(len(t), r, 0.5)
    crowd = (dsp.bp(nz, 420, 1800, 2) * 0.7 + dsp.bp(nz, 1800, 4200, 1) * 0.35)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.75
    return dsp.widen(crowd * env * 0.45, r, ms=14.0, amount=0.65)


def build_sfx(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(909)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    t_hole = f_to_t(beats["holeReveal"], fps)
    t_prize = f_to_t(beats["prizeCut"], fps)
    t_copy = f_to_t(beats["copyCut"], fps)
    t_night = f_to_t(beats["nightCut"], fps)
    t_snip = f_to_t(beats["snipHit"], fps)
    t_thud = f_to_t(beats["rockThud"], fps)
    t_morning = f_to_t(beats["morningCut"], fps)
    t_rise = f_to_t(beats["balloonRise"], fps)
    t_leap = f_to_t(beats["leapMoment"], fps)
    t_riv_open = f_to_t(beats["rivalOpenCut"], fps)
    t_shock = f_to_t(beats["heroShockCut"], fps)
    t_lookup = f_to_t(beats["lookUpHole"], fps)
    t_bowl = f_to_t(beats["bowlCut"], fps)
    t_brock = f_to_t(beats["bowlRock"], fps)
    t_whip = f_to_t(beats["rivalWhipCut"], fps)
    t_steady = f_to_t(beats["heroSteadyCut"], fps)
    t_land = f_to_t(beats["landingCut"], fps)
    t_rswing = f_to_t(beats["rivalSwingBeat"], fps)
    t_mud = f_to_t(beats["mudHit"], fps)
    t_outro = f_to_t(beats["outroCut"], fps)

    # Hook wind & snap
    dsp.place(buf, dsp.widen(sfx_whoosh(3.9, 280, 950, r, 1.0), r), 0.15, 0.34)
    dsp.place(buf, dsp.pan(sfx_whoosh(0.45, 340, 1400, r), -0.2), t_hole - 0.12, 0.55)

    # Prize Flash Swoosh & Sparkle
    dsp.place(buf, dsp.pan(sfx_whoosh(0.32, 800, 2600, r), 0.0), t_prize - 0.04, 0.42)
    dsp.place(buf, sfx_crowd_cheer(2.4, r), t_prize + 0.15, 0.25)

    # Copy Drafting Scritch
    for k in range(5):
        sc = dsp.bp(r.standard_normal(dsp.ns(0.08)), 2200, 5600, 1) * np.exp(-dsp.tt(0.08) / 0.025)
        dsp.place(buf, dsp.pan(sc, 0.2), t_copy + 0.25 + k * 0.28, 0.28)

    # Workshop Snip & Rock Thud
    dsp.place(buf, dsp.pan(sfx_snip(r), 0.08), t_snip, 0.85)
    dsp.place(buf, dsp.pan(sfx_thud(r), 0.14), t_thud, 0.92)

    # Morning Burner Roar, Crowd Cheer & Leap
    burner = dsp.lp(dsp.colored(dsp.ns(1.8), r, 1.1), 520, 2) * np.sin(np.pi * dsp.tt(1.8) / 1.8)
    dsp.place(buf, dsp.widen(burner, r), t_rise, 0.48)
    dsp.place(buf, sfx_crowd_cheer(2.2, r), t_morning + 0.2, 0.28)
    dsp.place(buf, dsp.pan(sfx_whoosh(0.42, 650, 240, r), 0.1), t_leap, 0.48)

    # Rival Open Snap & Hero Shock Plunge + Chute Bloom
    dsp.place(buf, dsp.pan(sfx_thud(r), 0.0), t_riv_open + 0.06, 0.42)
    dsp.place(buf, dsp.pan(sfx_whoosh(0.38, 280, 1200, r), 0.0), t_riv_open + 0.08, 0.65)
    dsp.place(buf, dsp.pan(sfx_whoosh(0.95, 1100, 320, r), -0.15), t_shock, 0.52)
    dsp.place(buf, dsp.pan(sfx_whoosh(0.45, 320, 1350, r), 0.0), t_lookup, 0.55)

    # Dock Water Bowl Push & Bubbling
    dsp.place(buf, dsp.widen(sfx_whoosh(0.65, 220, 620, r, 1.3), r), t_bowl + 0.25, 0.35)
    dsp.place(buf, sfx_bubbles(3.2, r, 22, True), t_brock - 0.2, 0.72)
    dsp.place(buf, sfx_bubbles(2.0, r, 14, False), t_brock + 3.1, 0.55)

    # Rival Whip Canvas Flaps vs Hero Steady Breeze
    for k in range(5):
        side = -0.55 if k % 2 == 0 else 0.55
        dsp.place(buf, dsp.pan(sfx_whoosh(0.42, 320, 1180, r), side), t_whip + 0.25 + k * 0.62, 0.52)
    dsp.place(buf, dsp.widen(sfx_whoosh(2.6, 260, 520, r, 1.4), r), t_steady + 0.2, 0.24)

    # Landing Cheer, Rival Mud Splat, Confetti Cheer
    dsp.place(buf, dsp.pan(sfx_thud(r) * 0.6, 0.0), t_land + 0.75, 0.42)
    dsp.place(buf, sfx_crowd_cheer(2.2, r), t_land + 0.8, 0.30)
    dsp.place(buf, dsp.pan(sfx_whoosh(0.75, 950, 260, r), 0.35), t_rswing, 0.45)
    dsp.place(buf, dsp.pan(sfx_mud_splat(r), 0.32), t_mud, 0.95)
    dsp.place(buf, sfx_crowd_cheer(3.2, r), t_outro + 0.2, 0.34)

    return buf


def limit_4x_oversampled(x: np.ndarray, ceil_db: float = -1.2) -> np.ndarray:
    ceil = dsp.dbg(ceil_db)
    up = signal.resample_poly(x, 4, 1, axis=-1)
    peak = np.abs(up).max()
    if peak > ceil:
        # Soft-knee limiter preserving transients cleanly below true peak ceiling
        ratio = peak / ceil
        gain = np.where(np.abs(up) > ceil * 0.82, ceil * np.tanh(np.abs(up) / ceil) / (np.abs(up) + 1e-12), 1.0)
        up = up * gain
        y = signal.resample_poly(up, 1, 4, axis=-1)[:, :x.shape[1]]
        tp = dsp.true_peak(y)
        if tp > ceil_db:
            y *= dsp.dbg(ceil_db - tp)
        return y
    return x


def main():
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
    print(f"Voice clean integrated: {v_lufs:.2f} LUFS (left at 0 dB untouched)")

    music_raw = build_music(dur_s, beats, fps)
    sfx_raw = build_sfx(dur_s, beats, fps)

    # Warm stereo room send on music + SFX (never on dry crisp narration voice!)
    ir = dsp.make_ir(rt60=0.85, seed=707, length=1.1, pre=0.012, hf=1.4, density_lp=6800.0)
    music_wet = music_raw + dsp.convolve_st(music_raw, ir) * 0.14
    sfx_wet = sfx_raw + dsp.convolve_st(sfx_raw, ir) * 0.18

    # Normalize beds cleanly to standard mix targets:
    # Music baseline -28.0 LUFS + 3.0 dB = -25.0 LUFS (before speech ducking)
    # SFX reference -18.0 LUFS - 6.0 dB = -24.0 LUFS momentary peaks
    music_cal = dsp.norm_to(music_wet, -25.0, mode="integrated")
    sfx_cal = dsp.norm_to(sfx_wet, -22.5, mode="momentary")

    duck = make_duck_env(n, words, duck_db=-4.5)
    mix = voice_st + music_cal * duck[None, :] + sfx_cal * (0.75 + 0.25 * duck[None, :])

    # Fade end cleanly over 45 ms so zero click at boundary
    mix = dsp.fades(mix, 0.0, 0.045)
    mix = limit_4x_oversampled(mix, ceil_db=-1.2)

    out_lufs = dsp.integrated(mix)
    out_tp = dsp.true_peak(mix)
    out_lra = dsp.lra(mix)
    print(f"Final Mix -> Integrated: {out_lufs:.2f} LUFS | True Peak: {out_tp:.2f} dBTP | LRA: {out_lra:.2f} LU")

    dsp.write_wav(OUT_MIX, mix, bits=16)
    print(f"Wrote {OUT_MIX} ({mix.shape[1]} samples = {mix.shape[1] / SR:.3f} s)")


if __name__ == "__main__":
    main()

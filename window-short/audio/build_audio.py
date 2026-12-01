"""
Industry-Grade Multi-Layered Procedural SFX + Dynamic Score + Master Mixer for WindowShort.
48 kHz 16-bit stereo, exact 60.000 s duration, seamless 40 ms loop crossfade.
Standard mix gains: voice 0.0 dB, music +3.0 dB (ducked dynamically under voice), sfx -6.0 dB.
Uses only numpy & scipy (runs locally or automatically inside GitHub Actions).
"""
from __future__ import annotations
import math, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, resample_poly, sosfilt

FPS, SR, TOTAL_FRAMES = 30, 48_000, 1800
DURATION_S = TOTAL_FRAMES / FPS
MIX_GAINS_DB = (0.0, +3.0, -6.0)
f2s = lambda fr: fr / FPS

def _t(d: float) -> np.ndarray:
    return np.arange(max(1, int(round(d * SR))), dtype=np.float64) / SR

def _bp(x: np.ndarray, lo: float, hi: float, o: int = 2) -> np.ndarray:
    ny = SR * 0.5
    return sosfilt(butter(o, [max(20.0, lo) / ny, min(ny * 0.96, hi) / ny], btype="bandpass", output="sos"), x)

def _lp(x: np.ndarray, c: float, o: int = 3) -> np.ndarray:
    return sosfilt(butter(o, min(SR * 0.48, max(20.0, c)) / (SR * 0.5), btype="lowpass", output="sos"), x)

def _hp(x: np.ndarray, c: float, o: int = 2) -> np.ndarray:
    return sosfilt(butter(o, max(20.0, min(SR * 0.48, c)) / (SR * 0.5), btype="highpass", output="sos"), x)

def _fade(x: np.ndarray, a: float = 0.006, r: float = 0.025) -> np.ndarray:
    y = x.copy(); na, nr = min(len(y), int(a * SR)), min(len(y), int(r * SR))
    if na > 1: y[:na] *= np.linspace(0, 1, na)
    if nr > 1: y[-nr:] *= np.linspace(1, 0, nr)
    return y

def _norm(x: np.ndarray, pk: float = 0.94) -> np.ndarray:
    m = float(np.max(np.abs(x))) if len(x) else 0.0
    return (x / m * pk) if m > 1e-9 else x

def _sweep(n_sig: np.ndarray, f0: float, f1: float, bw: float = 0.42, blocks: int = 26) -> np.ndarray:
    n = len(n_sig); out = np.zeros(n); hop = max(128, n // blocks); wl = hop * 2; win = np.hanning(wl)
    for i in range(blocks + 1):
        i0 = i * hop
        if i0 >= n: break
        seg = n_sig[i0:min(n, i0 + wl)]
        if len(seg) < 64: break
        fc = f0 * ((f1 / f0) ** min(1.0, i / max(1, blocks)))
        out[i0:i0 + len(seg)] += _bp(seg, fc * (1 - bw), fc * (1 + bw)) * win[:len(seg)]
    return out

def _short_reverb(stereo: np.ndarray, wet: float = 0.16) -> np.ndarray:
    """Crisp multi-tap early reflections + warm tail for cinema-grade spatial depth."""
    out = stereo.copy()
    taps = [(0.017, 0.42, 0.30), (0.029, 0.28, 0.40), (0.047, 0.32, 0.22), (0.073, 0.18, 0.24), (0.112, 0.12, 0.14)]
    for dt, gl, gr in taps:
        d = int(dt * SR)
        if d < len(stereo):
            out[d:, 0] += stereo[:-d, 0] * gl * wet
            out[d:, 1] += stereo[:-d, 1] * gr * wet
    return out

def synth_sfx(kind: str, dur: float, rng: np.random.Generator) -> np.ndarray:
    """Returns stereo (N, 2) high-detail multi-layered sound design element."""
    t = _t(dur); nL = rng.standard_normal(len(t)); nR = rng.standard_normal(len(t))
    mono = np.zeros_like(t)

    if kind == "jet_roar_flyby":
        # Massive exterior twin-turbofan Doppler flyby + sub rumble + metallic fan whine
        env = np.sin(np.pi * t / dur) ** 0.75
        sub = _lp(nL, 145, 3) * 0.85
        roar = _sweep(nL, 280, 920, 0.5, 28) * 0.75
        whine_f = 960.0 * (1.0 - 0.18 * (t / dur))
        whine = (np.sin(2 * np.pi * np.cumsum(whine_f) / SR) * 0.14 + np.sin(4 * np.pi * np.cumsum(whine_f) / SR) * 0.06)
        L = _fade((sub + roar + whine) * env, 0.08, 0.15)
        R = _fade((_lp(nR, 145, 3) * 0.85 + _sweep(nR, 260, 880, 0.5, 28) * 0.75 + whine) * env, 0.08, 0.15)
        return _norm(np.stack([L, R], axis=1), 0.92)

    if kind == "cabin_hum":
        L = _fade(_lp(nL, 165) * 0.72 + _bp(nL, 300, 980) * 0.20 + 0.10 * np.sin(2 * np.pi * 86 * t), 0.15, 0.2)
        R = _fade(_lp(nR, 165) * 0.72 + _bp(nR, 300, 980) * 0.20 + 0.10 * np.sin(2 * np.pi * 86.3 * t), 0.15, 0.2)
        return _norm(np.stack([L, R], axis=1), 0.84)

    if kind == "whoosh_impact":
        env = np.sin(np.pi * t / dur) ** 1.2
        sub = np.sin(2 * np.pi * np.cumsum(135 * np.exp(-t * 10) + 42) / SR) * np.exp(-t * 6.5) * 0.85
        air = _sweep(nL, 240, 2600, 0.48, 24) * env * 0.95
        glass = np.sin(2 * np.pi * 1640 * t) * np.exp(-((t - dur * 0.45) / (dur * 0.14)) ** 2) * 0.18
        mono = _fade(sub + air + glass, 0.015, 0.06)

    elif kind == "foil_crinkle":
        y = np.zeros_like(t)
        for _ in range(24):
            i0 = int(rng.uniform(0.0, max(0.02, dur - 0.03)) * SR)
            gl = min(len(t) - i0, int(0.022 * SR))
            gt = np.arange(gl) / SR
            y[i0:i0 + gl] += _bp(rng.standard_normal(gl) * np.exp(-gt * 140), 2800, 8800) * rng.uniform(0.4, 1.0)
        mono = _fade(y, 0.005, 0.03)

    elif kind == "pretzel_crunch":
        y = np.zeros_like(t)
        for i, off in enumerate([0.0, 0.015, 0.032, 0.052, 0.078, 0.108, 0.142]):
            i0 = int(off * SR); gl = min(len(t) - i0, int(0.028 * SR))
            if gl > 16:
                gt = np.arange(gl) / SR
                grain = rng.standard_normal(gl) * np.exp(-gt * (105 + i * 14))
                y[i0:i0 + gl] += (_bp(grain, 1100, 6200) * 0.85 + _bp(grain, 350, 950) * 0.35) * (1 - i * 0.09)
        mono = _fade(y, 0.002, 0.02)

    elif kind == "alert_stinger":
        # Crisp cinematic discovery shimmer + high glassy harmonic ping
        f0 = 1567.98
        bell = (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 6.5) + 0.45 * np.sin(2 * np.pi * f0 * 2.005 * t) * np.exp(-t * 11.0))
        riser = _sweep(nL, 800, 4200, 0.25, 16) * np.exp(-t * 4.5) * 0.32
        mono = _fade(bell + riser, 0.002, 0.05)

    elif kind == "stratosphere_freeze":
        # Wide stereo howling -55C wind + cascading crystalline ice chimes
        wL = _bp(nL, 240, 840) * 0.42 + _sweep(nL, 850, 2200, 0.16, 22) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.45 * t)) * 0.78
        wR = _bp(nR, 240, 840) * 0.42 + _sweep(nR, 920, 2050, 0.16, 22) * (0.6 + 0.4 * np.cos(2 * np.pi * 0.45 * t)) * 0.78
        iceL, iceR = np.zeros_like(t), np.zeros_like(t)
        for k in range(36):
            i0 = int(rng.uniform(0.04, max(0.08, dur - 0.08)) * SR)
            gl = min(len(t) - i0, int(0.032 * SR))
            gt = np.arange(gl) / SR
            tick = _hp(np.sin(2 * np.pi * rng.uniform(3400, 8600) * gt) * np.exp(-gt * 175), 2400) * rng.uniform(0.35, 0.95)
            if k % 2 == 0: iceL[i0:i0 + gl] += tick
            else: iceR[i0:i0 + gl] += tick
        return _norm(np.stack([_fade(wL + iceL * 0.65, 0.1, 0.18), _fade(wR + iceR * 0.65, 0.1, 0.18)], axis=1), 0.92)

    elif kind == "soda_pressure_shake":
        # Metallic can tab snap + pressurized fizz spray + rhythmic aluminum rattle + tension sub swell
        tab = _bp(nL, 1900, 6800) * np.exp(-t * 48) * 1.0 + np.sin(2 * np.pi * 2780 * t) * np.exp(-t * 62) * 0.55
        hiss = _hp(nL, 3600) * np.where(t > 0.04, np.exp(-(t - 0.04) * 1.45), 0.0) * 0.65
        rattle = np.sin(2 * np.pi * 1120 * t) * (np.abs(np.sin(2 * np.pi * 12.5 * t)) ** 3) * 0.24
        sub_swell = np.sin(2 * np.pi * (55 + 40 * (t / dur)) * t) * ((t / dur) ** 1.3) * 0.45
        mono = _fade(tab + hiss + rattle + sub_swell, 0.002, 0.08)

    elif kind == "comedy_snatch":
        # Ultra-punchy YouTube Shorts comedy whip-crack + snare slap + woodblock pop + record-brake pitch drop!
        whip = _sweep(nL, 900, 5200, 0.4, 10) * np.exp(-t * 28) * 0.95
        wood = np.sin(2 * np.pi * 820 * t) * np.exp(-t * 36) * 0.85
        brake_f = 580.0 * np.exp(-t * 14.0) + 95.0
        brake = np.sin(2 * np.pi * np.cumsum(brake_f) / SR) * np.exp(-t * 11.0) * 0.72
        paper = _bp(nL, 1800, 7200) * np.exp(-t * 58) * 0.95
        mono = _fade(whip + wood + brake + paper, 0.001, 0.03)

    elif kind == "mech_3pane_open":
        # Precision Blender-style titanium hydraulic hiss + 3 staggered crystalline glass lock clicks
        y = np.zeros_like(t)
        for k, st in enumerate([0.0, 0.24, 0.48]):
            i0 = int(st * SR); ln = min(len(t) - i0, int(0.56 * SR))
            if ln > 64:
                tt = np.arange(ln) / SR; env = np.sin(np.pi * tt / (ln / SR))
                servo = np.sin(2 * np.pi * (220 + k * 95 + 140 * (tt / (ln / SR))) * tt) * env * 0.24
                air = _bp(nL[i0:i0 + ln], 600 + k * 250, 2200 + k * 400) * env * 0.55
                # Sharp machined click near end
                ci = int(ln * 0.82); cl = min(ln - ci, int(0.025 * SR)); ct = np.arange(cl) / SR
                clk = np.zeros(ln)
                clk[ci:ci + cl] = (np.sin(2 * np.pi * (1750 + k * 340) * ct) * 0.7 + _hp(rng.standard_normal(cl), 2400) * 0.45) * np.exp(-ct * 145)
                y[i0:i0 + ln] += servo + air + clk
        mono = _fade(y, 0.01, 0.06)

    elif kind == "club_bass_bed":
        y = np.zeros_like(t); bs = 60.0 / 125.0
        for b in range(int(dur / bs) + 1):
            i0 = int(b * bs * SR); ln = min(len(t) - i0, int(0.24 * SR))
            if ln > 0:
                bt = np.arange(ln) / SR
                y[i0:i0 + ln] += np.sin(2 * np.pi * np.cumsum(98 * np.exp(-bt * 15) + 46) / SR) * np.exp(-bt * 10)
        mono = _fade(_lp(y + _lp(nL, 260) * 0.22, 210, 4), 0.06, 0.14)

    elif kind == "club_door_slam":
        # Heavy oak door thud + brass handle rattle + crowd pressure push
        sub = np.sin(2 * np.pi * np.cumsum(138 * np.exp(-t * 22) + 48) / SR) * np.exp(-t * 13) * 0.95
        wood = _bp(nL, 170, 580) * np.exp(-t * 26) * 0.72
        brass = np.sin(2 * np.pi * 2450 * t) * np.exp(-((t - 0.035) / 0.025) ** 2) * 0.22
        mono = _fade(sub + wood + brass, 0.001, 0.03)

    elif kind == "bleed_air_jet":
        # Wide stereo laminar airflow gliding cleanly through pinhole + subtle crystalline shimmer
        env = np.sin(np.pi * t / dur) ** 0.85
        L = _fade(_sweep(nL, 620, 3600, 0.34, 30) * env + _bp(nL, 160, 480) * env * 0.32, 0.08, 0.18)
        R = _fade(_sweep(nR, 680, 3400, 0.34, 30) * env + _bp(nR, 160, 480) * env * 0.32, 0.08, 0.18)
        wh = np.sin(2 * np.pi * (1180 + 360 * (t / dur)) * t) * np.exp(-((t - dur * 0.45) / (dur * 0.18)) ** 2) * 0.11
        return _norm(np.stack([L + wh, R + wh], axis=1), 0.90)

    elif kind == "mist_clear_chimes":
        L, R = np.zeros_like(t), np.zeros_like(t)
        notes = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0, 2349.3, 2637.0]
        for i in range(26):
            i0 = int((i / 26.0) * dur * 0.82 * SR); ln = min(len(t) - i0, int(0.32 * SR))
            if ln > 32:
                gt = np.arange(ln) / SR
                ch = np.sin(2 * np.pi * notes[i % len(notes)] * gt) * np.exp(-gt * 10.5) * 0.38
                if i % 2 == 0: L[i0:i0 + ln] += ch; R[i0:i0 + ln] += ch * 0.45
                else: R[i0:i0 + ln] += ch; L[i0:i0 + ln] += ch * 0.45
        breeze = _bp(nL, 2600, 6800) * np.sin(np.pi * t / dur) * 0.24
        return _norm(np.stack([_fade(L + breeze, 0.06, 0.22), _fade(R + breeze, 0.06, 0.22)], axis=1), 0.88)

    elif kind == "hail_shatter_boom":
        # BLOCKBUSTER IMPACT: Sub-bass pressure boom + fierce acrylic fracture + 28 stereo-panned falling crystal shards!
        sub = np.sin(2 * np.pi * np.cumsum(180 * np.exp(-t * 16) + 36) / SR) * np.exp(-t * 5.8) * 0.98
        crack = _hp(nL, 1200) * np.exp(-t * 40) * 1.0 + _bp(nL, 420, 1600) * np.exp(-t * 32) * 0.7
        sL, sR = sub + crack, sub + _hp(nR, 1200) * np.exp(-t * 40) * 1.0
        for k in range(28):
            off = 0.014 + (k ** 1.28) * 0.012
            i0 = int(off * SR); ln = min(len(t) - i0, int(0.055 * SR))
            if ln > 24:
                gt = np.arange(ln) / SR
                fc = rng.uniform(2400, 7800)
                sh = (np.sin(2 * np.pi * fc * gt) * 0.65 + _hp(rng.standard_normal(ln), 2200) * 0.4) * np.exp(-gt * 95) * (0.88 - k * 0.022)
                pan = rng.uniform(0.15, 0.85)
                sL[i0:i0 + ln] += sh * pan; sR[i0:i0 + ln] += sh * (1.0 - pan)
        return _norm(np.stack([_fade(sL, 0.001, 0.08), _fade(sR, 0.001, 0.08)], axis=1), 0.96)

    elif kind == "backup_lock_chord":
        # Heroic resonant C-major/add9 harmonic swell + precision lock click
        chord = (0.45 * np.sin(2 * np.pi * 523.25 * t) * np.exp(-t * 2.8)
                 + 0.35 * np.sin(2 * np.pi * 659.25 * t) * np.exp(-t * 3.1)
                 + 0.30 * np.sin(2 * np.pi * 783.99 * t) * np.exp(-t * 3.4)
                 + 0.22 * np.sin(2 * np.pi * 1174.66 * t) * np.exp(-t * 4.2))
        latch = _bp(nL, 900, 3200) * np.exp(-t * 85) * 0.35
        mono = _fade(chord + latch, 0.004, 0.14)

    elif kind == "plastic_boing":
        poke = _bp(nL, 650, 2200) * np.exp(-t * 145) * 0.72
        wf = 172 + 54 * np.sin(2 * np.pi * 12.2 * t) * np.exp(-t * 4.4)
        ph = 2 * np.pi * np.cumsum(wf) / SR
        body = (np.sin(ph) + 0.38 * np.sin(2.03 * ph)) * np.exp(-t * 5.8) * 0.92
        mono = _fade(poke + body, 0.002, 0.05)

    elif kind == "tech_bed":
        mono = _fade(0.32 * np.sin(2 * np.pi * 130.81 * t) + 0.22 * np.sin(2 * np.pi * 196.0 * t) + _bp(nL, 520, 1500) * 0.10, 0.2, 0.3)

    else:  # seamless loop riser
        u = t / dur
        mono = _fade(_sweep(nL, 200, 740, 0.48, 18) * (u ** 1.35) + np.sin(2 * np.pi * 88 * t) * (u ** 1.2) * 0.28, 0.12, 0.04)

    mono = _norm(mono, 0.93)
    return np.stack([mono, mono], axis=1)

def build_sfx_stem() -> np.ndarray:
    cues = [
        (0.00, "jet_roar_flyby", 4.00, -9.5, 0.0),
        (f2s(82), "whoosh_impact", 1.25, -3.0, 0.0),
        (f2s(120), "cabin_hum", 6.00, -16.0, 0.0),
        (f2s(132), "foil_crinkle", 0.35, -7.5, -0.25),
        (f2s(142), "pretzel_crunch", 0.24, -4.5, 0.15),
        (f2s(182), "pretzel_crunch", 0.24, -5.0, 0.15),
        (f2s(218), "alert_stinger", 0.65, -3.5, -0.25),
        (f2s(300), "stratosphere_freeze", 2.85, -6.5, 0.0),
        (f2s(385), "soda_pressure_shake", 2.15, -2.5, -0.15),
        (f2s(450), "cabin_hum", 6.00, -16.5, 0.0),
        (f2s(532), "whoosh_impact", 0.28, -6.5, 0.1),
        (f2s(540), "comedy_snatch", 0.42, -1.5, 0.0),
        (f2s(634), "mech_3pane_open", 1.50, -3.0, 0.0),
        (f2s(755), "club_bass_bed", 3.30, -11.0, -0.35),
        *[(f2s(755 + k * 18), "club_door_slam", 0.30, -3.5, -0.45) for k in range(5)],
        (f2s(855), "tech_bed", 14.50, -17.5, 0.0),
        (f2s(940), "bleed_air_jet", 2.80, -3.0, 0.0),
        (f2s(1155), "mist_clear_chimes", 3.40, -5.0, 0.10),
        (f2s(1298), "whoosh_impact", 0.46, -4.5, -0.2),
        (f2s(1312), "hail_shatter_boom", 1.15, -0.5, 0.0),
        (f2s(1385), "backup_lock_chord", 1.35, -3.5, 0.0),
        (f2s(1530), "whoosh_impact", 0.85, -5.5, 0.0),
        (f2s(1615), "plastic_boing", 0.58, -2.0, -0.2),
        (f2s(1705), "riser", 3.15, -6.5, 0.0),
    ]
    n_tot = int(round(DURATION_S * SR)); stem = np.zeros((n_tot, 2))
    for i, (t0, kind, dur, gdb, pan) in enumerate(cues):
        st = synth_sfx(kind, dur, np.random.default_rng(10_000 + i * 97))
        g = 10.0 ** (gdb / 20.0); ang = (pan + 1.0) * (math.pi * 0.25)
        i0 = int(round(t0 * SR)); i1 = min(n_tot, i0 + len(st))
        if i1 > i0:
            seg = st[:i1 - i0]
            stem[i0:i1, 0] += seg[:, 0] * g * math.cos(ang) * 1.414
            stem[i0:i1, 1] += seg[:, 1] * g * math.sin(ang) * 1.414
    return _short_reverb(stem, wet=0.14)

def _hz(m: float) -> float: return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def _pluck(m: float, d: float, v: float = 0.65, marimba: bool = False) -> np.ndarray:
    t = _t(d); f = _hz(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * (7.2 if marimba else 9.2))
         + (0.24 if marimba else 0.42) * np.sin(2 * np.pi * (4 if marimba else 2) * f * t) * np.exp(-t * 22))
    return s * np.minimum(1.0, t / 0.0035) * v

def _perc(kind: str, rng: np.random.Generator, v: float = 0.4) -> np.ndarray:
    if kind == "kick":
        t = _t(0.18); return np.sin(2 * np.pi * np.cumsum(105 * np.exp(-t * 22) + 46) / SR) * np.exp(-t * 13) * v
    t = _t(0.055); return _bp(rng.standard_normal(len(t)), 4400, 9600) * np.exp(-t * 58) * v

def build_music_stem() -> np.ndarray:
    sections = [
        (0.0, f2s(120), "hook", 122.0, -25.0), (f2s(120), f2s(300), "pizz", 116.0, -25.6),
        (f2s(300), f2s(540), "climb", 122.0, -24.6), (f2s(540), f2s(630), "drop", 116.0, -48.0),
        (f2s(630), f2s(1290), "tech", 118.0, -26.2), (f2s(1290), f2s(1385), "hit", 122.0, -28.8),
        (f2s(1385), f2s(1530), "warm", 116.0, -25.8), (f2s(1530), DURATION_S, "hook", 122.0, -25.2),
    ]
    n_tot = int(round(DURATION_S * SR)); stem = np.zeros((n_tot, 2))
    for idx, (t0, t1, mood, bpm, lufs) in enumerate(sections):
        if mood == "drop": continue
        rng = np.random.default_rng(50_000 + idx * 131)
        dur = t1 - t0; n = int(round(dur * SR)); buf = np.zeros((n, 2)); step = 60.0 / bpm / 2.0
        arp = [60, 67, 72, 67, 63, 70, 75, 70] if mood == "tech" else [60, 63, 67, 63, 62, 65, 67, 70]
        bass = [48, 51, 53, 50] if mood in ("tech", "warm") else [48, 48, 46, 43]
        for s in range(int(dur / step) + 1):
            i0 = int(round(s * step * SR))
            if i0 >= n: break
            note = _pluck(arp[s % len(arp)], 0.30, 0.58, marimba=(mood in ("tech", "warm")))
            i1 = min(n, i0 + len(note)); pan = 0.22 if s % 2 == 0 else -0.22
            buf[i0:i1, 0] += note[:i1 - i0] * math.cos((pan + 1) * math.pi / 4)
            buf[i0:i1, 1] += note[:i1 - i0] * math.sin((pan + 1) * math.pi / 4)
            if s % 4 == 0:
                bn = _pluck(bass[(s // 4) % len(bass)], 0.42, 0.72) + _perc("kick", rng, 0.36)[:min(int(0.42*SR), int(0.18*SR))].tolist() if False else _pluck(bass[(s // 4) % len(bass)], 0.42, 0.72)
                kk = _perc("kick", rng, 0.35)
                j1 = min(n, i0 + len(bn)); buf[i0:j1, 0] += bn[:j1 - i0] * 0.7; buf[i0:j1, 1] += bn[:j1 - i0] * 0.7
                k1 = min(n, i0 + len(kk)); buf[i0:k1, 0] += kk[:k1 - i0]; buf[i0:k1, 1] += kk[:k1 - i0]
            elif s % 2 == 1 and mood in ("hook", "climb"):
                sh = _perc("shaker", rng, 0.22)
                k1 = min(n, i0 + len(sh)); buf[i0:k1, 0] += sh[:k1 - i0] * 0.6; buf[i0:k1, 1] += sh[:k1 - i0] * 0.85
        rms = float(np.sqrt(np.mean(buf ** 2))) + 1e-9
        buf *= min(4.0, (10.0 ** (lufs / 20.0)) / rms)
        fn = min(n // 4, int(0.06 * SR))
        if fn > 1:
            r = np.linspace(0, 1, fn)[:, None]; buf[:fn] *= r; buf[-fn:] *= (1 - r)
        a0 = int(round(t0 * SR)); a1 = min(n_tot, a0 + n)
        stem[a0:a1] += buf[:a1 - a0]
    return stem

def read_voice(path: Path, n_tot: int) -> np.ndarray | None:
    if not path.exists(): return None
    with wave.open(str(path), "rb") as wf:
        ch, sw, sr = wf.getnchannels(), wf.getsampwidth(), wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    x = np.frombuffer(raw, dtype=np.int16 if sw == 2 else np.int32).astype(np.float64) / (32768.0 if sw == 2 else 2147483648.0)
    x = x.reshape(-1, ch)
    x = np.repeat(x, 2, axis=1) if ch == 1 else x[:, :2]
    if sr != SR:
        g = math.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g, axis=0)
    out = np.zeros((n_tot, 2)); out[:min(n_tot, len(x))] = x[:min(n_tot, len(x))]
    return out

def main():
    root = Path(__file__).resolve().parents[2]
    n_tot = int(round(DURATION_S * SR))
    sfx = build_sfx_stem()
    music = build_music_stem()
    voice = read_voice(root / "voice" / "voice.wav", n_tot)

    gv, gm, gs = (10.0 ** (db / 20.0) for db in MIX_GAINS_DB)
    if voice is not None:
        mono = np.mean(np.abs(voice), axis=1)
        rms = np.sqrt(np.convolve(mono ** 2, np.ones(int(0.04 * SR)) / int(0.04 * SR), mode="same") + 1e-12)
        act = np.clip((rms - 0.01) / 0.03, 0.0, 1.0)
        duck = 1.0 - act * (1.0 - 10.0 ** (-4.5 / 20.0))
        master = voice * gv + (music * gm) * duck[:, None] + sfx * gs
    else:
        master = music * gm + sfx * gs

    # Seamless 40 ms loop wrap + clean -1.2 dBTP soft ceiling
    fn = int(0.04 * SR); r = np.linspace(0, 1, fn)[:, None]
    master[:fn] = master[:fn] * r + master[-fn:] * (1 - r); master[-fn:] *= (1 - r)
    ceil = 10.0 ** (-1.2 / 20.0)
    master = np.where(np.abs(master) <= ceil * 0.88, master, np.sign(master) * ceil * np.tanh(np.abs(master) / ceil))

    out_path = root / "public" / "window" / "mix.wav"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(np.clip(master * 32767.0, -32768, 32767).astype(np.int16).tobytes())
    print(f"Wrote {out_path} ({DURATION_S:.2f}s @ {SR} Hz, voice={'YES' if voice is not None else 'NO'})")

if __name__ == "__main__":
    main()

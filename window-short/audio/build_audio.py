"""
All-in-one procedural SFX + Score + Mixer for WindowShort (48 kHz stereo, 60.0 s exact).
Standard bus gains: voice 0.0 dB, music +3.0 dB (ducked under voice), sfx -6.0 dB.
Reads optional voice/voice.wav and writes public/window/mix.wav.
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

BEATS = {
    "hookFlyStart": 18, "hookFlash": 120, "spotHole": 225, "frostCut": 300, "sodaCanCut": 385,
    "napkinShot": 450, "napkinSnatch": 540, "cutawayStart": 630, "explodeStart": 635,
    "bouncerCut": 755, "cutawayReturn": 855, "holeAlign": 960, "holeFlyThrough": 1020,
    "cavityOrbit": 1120, "climaxCut": 1290, "outerCrackHit": 1320, "middleHoldGlide": 1380,
    "payoffReassemble": 1530, "innerPoke": 1615, "loopReturnGlide": 1720,
}

def _t(d): return np.arange(max(1, int(round(d * SR))), dtype=np.float64) / SR
def _bp(x, lo, hi, o=2):
    ny = SR * 0.5
    return sosfilt(butter(o, [max(20.0, lo) / ny, min(ny * 0.96, hi) / ny], btype="bandpass", output="sos"), x)
def _lp(x, c, o=3): return sosfilt(butter(o, min(SR * 0.48, max(20.0, c)) / (SR * 0.5), btype="lowpass", output="sos"), x)
def _hp(x, c, o=2): return sosfilt(butter(o, max(20.0, min(SR * 0.48, c)) / (SR * 0.5), btype="highpass", output="sos"), x)
def _fade(x, a=0.008, r=0.025):
    y = x.copy(); na, nr = min(len(y), int(a * SR)), min(len(y), int(r * SR))
    if na > 1: y[:na] *= np.linspace(0, 1, na)
    if nr > 1: y[-nr:] *= np.linspace(1, 0, nr)
    return y
def _norm(x, pk=0.92):
    m = float(np.max(np.abs(x))) if len(x) else 0.0
    return (x / m * pk) if m > 1e-9 else x
def _sweep(n_sig, f0, f1, bw=0.45, blocks=22):
    n = len(n_sig); out = np.zeros(n); hop = max(128, n // blocks); wl = hop * 2; win = np.hanning(wl)
    for i in range(blocks + 1):
        i0 = i * hop
        if i0 >= n: break
        seg = n_sig[i0:min(n, i0 + wl)]
        if len(seg) < 64: break
        fc = f0 * ((f1 / f0) ** min(1.0, i / max(1, blocks)))
        out[i0:i0 + len(seg)] += _bp(seg, fc * (1 - bw), fc * (1 + bw)) * win[:len(seg)]
    return out

def synth_sfx(kind: str, dur: float, rng: np.random.Generator) -> np.ndarray:
    t = _t(dur); n = rng.standard_normal(len(t))
    if kind == "cabin_hum":
        return _norm(_fade(_lp(n, 180) * 0.75 + _bp(n, 320, 1100) * 0.22 + 0.12 * np.sin(2 * np.pi * 88 * t), 0.12, 0.18), 0.85)
    if kind == "glass_whoosh":
        env = np.sin(np.pi * t / dur) ** 1.3
        ring = np.sin(2 * np.pi * 1480 * t) * np.exp(-((t - dur * 0.45) / (dur * 0.14)) ** 2) * 0.14
        return _norm(_fade(_sweep(n, 260, 2200) * env + ring, 0.03, 0.08))
    if kind == "flash_pop":
        return _norm(_fade(_hp(n, 1800) * np.exp(-t * 48) * 0.6 + np.sin(2 * np.pi * (140 * np.exp(-t * 16)) * t) * np.exp(-t * 22) * 0.8, 0.002, 0.03))
    if kind == "pretzel":
        y = np.zeros_like(t)
        for i, off in enumerate([0.0, 0.018, 0.038, 0.06, 0.09, 0.13]):
            i0 = int(off * SR); gl = min(len(t) - i0, int(0.026 * SR))
            if gl > 16:
                gt = np.arange(gl) / SR
                y[i0:i0 + gl] += _bp(rng.standard_normal(gl) * np.exp(-gt * 120), 1400, 5600) * (1 - i * 0.1)
        return _norm(_fade(y, 0.002, 0.02))
    if kind == "alert_ping":
        return _norm(_fade(np.sin(2 * np.pi * 1480 * t) * np.exp(-t * 7.5) + 0.4 * np.sin(2 * np.pi * 2975 * t) * np.exp(-t * 14), 0.002, 0.04))
    if kind == "wind":
        return _norm(_fade(_bp(n, 240, 780) * 0.45 + _sweep(n, 900, 1850, 0.2) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.42 * t)) * 0.75, 0.12, 0.2), 0.88)
    if kind == "ice":
        y = np.zeros_like(t)
        for _ in range(26):
            p = int(rng.uniform(0.02, max(0.05, dur - 0.06)) * SR); gl = min(len(t) - p, int(0.018 * SR))
            gt = np.arange(gl) / SR
            y[p:p + gl] += _hp(np.sin(2 * np.pi * rng.uniform(3200, 8000) * gt) * np.exp(-gt * 220), 2200)
        return _norm(_fade(y, 0.01, 0.08))
    if kind == "soda":
        tab = _bp(n, 1800, 6200) * np.exp(-t * 45) * 0.9 + np.sin(2 * np.pi * 2650 * t) * np.exp(-t * 65) * 0.5
        hiss = _hp(n, 3400) * np.where(t > 0.04, np.exp(-(t - 0.04) * 1.9), 0.0) * 0.6
        return _norm(_fade(tab + hiss, 0.002, 0.12))
    if kind == "swish":
        return _norm(_fade(_sweep(n, 700, 2600, 0.55, 12) * (np.sin(np.pi * t / dur) ** 1.4), 0.008, 0.02))
    if kind == "snatch":
        return _norm(_fade(np.sin(2 * np.pi * 760 * t) * np.exp(-t * 36) * 0.75 + _bp(n, 1600, 6400) * np.exp(-t * 52) * 0.95, 0.001, 0.03))
    if kind == "mech_open":
        y = np.zeros_like(t)
        for k, st in enumerate([0.0, 0.24, 0.5]):
            i0 = int(st * SR); ln = min(len(t) - i0, int(0.55 * SR))
            if ln > 64:
                tt = np.arange(ln) / SR; env = np.sin(np.pi * tt / (ln / SR))
                y[i0:i0 + ln] += _bp(n[i0:i0 + ln], 520 + k * 220, 1800 + k * 350) * env * 0.5 + np.sin(2 * np.pi * (240 + k * 90) * tt) * env * 0.18
        return _norm(_fade(y, 0.01, 0.06))
    if kind == "club_bass":
        y = np.zeros_like(t); bs = 60.0 / 125.0
        for b in range(int(dur / bs) + 1):
            i0 = int(b * bs * SR); ln = min(len(t) - i0, int(0.24 * SR))
            if ln > 0:
                bt = np.arange(ln) / SR
                y[i0:i0 + ln] += np.sin(2 * np.pi * np.cumsum(92 * np.exp(-bt * 14) + 46) / SR) * np.exp(-bt * 11)
        return _norm(_fade(_lp(y, 210, 4), 0.08, 0.14), 0.85)
    if kind == "door_thud":
        return _norm(_fade(np.sin(2 * np.pi * np.cumsum(128 * np.exp(-t * 22) + 52) / SR) * np.exp(-t * 14) * 0.9 + _bp(n, 180, 520) * np.exp(-t * 28) * 0.65, 0.002, 0.03))
    if kind == "tech_hum":
        return _norm(_fade(0.35 * np.sin(2 * np.pi * 130.81 * t) + 0.25 * np.sin(2 * np.pi * 196 * t) + _bp(n, 500, 1400) * 0.1, 0.25, 0.35), 0.78)
    if kind == "bleed_air":
        env = np.sin(np.pi * t / dur) ** 0.9
        return _norm(_fade(_sweep(n, 680, 3400, 0.35, 30) * env + _bp(n, 160, 480) * env * 0.35, 0.08, 0.18))
    if kind == "mist":
        y = np.zeros_like(t); notes = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0]
        for i in range(20):
            i0 = int((i / 20.0) * dur * 0.82 * SR); ln = min(len(t) - i0, int(0.3 * SR))
            if ln > 32:
                gt = np.arange(ln) / SR; y[i0:i0 + ln] += np.sin(2 * np.pi * notes[i % len(notes)] * gt) * np.exp(-gt * 11) * 0.35
        return _norm(_fade(y + _bp(n, 2400, 6200) * np.sin(np.pi * t / dur) * 0.25, 0.08, 0.25), 0.85)
    if kind == "crack":
        sub = np.sin(2 * np.pi * np.cumsum(165 * np.exp(-t * 18) + 38) / SR) * np.exp(-t * 7) * 0.85
        snap = _hp(n, 1400) * np.exp(-t * 44)
        web = np.zeros_like(t)
        for k in range(14):
            i0 = int((0.012 + (k ** 1.35) * 0.011) * SR); ln = min(len(t) - i0, int(0.025 * SR))
            if ln > 16:
                gt = np.arange(ln) / SR
                web[i0:i0 + ln] += _hp(rng.standard_normal(ln) * np.exp(-gt * 170), 1800) * (0.9 - k * 0.05)
        return _norm(_fade(sub + snap + web, 0.001, 0.08), 0.96)
    if kind == "lock_chime":
        return _norm(_fade(0.5 * np.sin(2 * np.pi * 523.25 * t) * np.exp(-t * 3.2) + 0.35 * np.sin(2 * np.pi * 783.99 * t) * np.exp(-t * 3.8), 0.005, 0.12), 0.88)
    if kind == "mech_close":
        return _norm(_fade(_sweep(n, 1800, 520, 0.45, 20) * np.sin(np.pi * t / dur) * 0.6, 0.02, 0.06), 0.85)
    if kind == "boing":
        wf = 168 + 48 * np.sin(2 * np.pi * 11.5 * t) * np.exp(-t * 4.5)
        ph = 2 * np.pi * np.cumsum(wf) / SR
        return _norm(_fade((np.sin(ph) + 0.35 * np.sin(2.03 * ph)) * np.exp(-t * 6.2) * 0.9, 0.002, 0.05), 0.92)
    return _norm(_fade(_sweep(n, 180, 620, 0.5, 18) * ((t / dur) ** 1.4), 0.15, 0.04), 0.8)

def build_sfx_stem() -> np.ndarray:
    cues = [
        (0.00, "cabin_hum", 4.00, -14.0, 0.0), (f2s(18), "glass_whoosh", 1.35, -3.5, 0.0),
        (f2s(120), "flash_pop", 0.25, -4.5, 0.0), (f2s(120), "cabin_hum", 6.00, -16.0, 0.0),
        (f2s(138), "pretzel", 0.22, -6.0, 0.2), (f2s(180), "pretzel", 0.22, -6.5, 0.2),
        (f2s(225), "alert_ping", 0.55, -5.0, -0.25), (f2s(300), "wind", 2.85, -8.5, 0.0),
        (f2s(306), "ice", 1.10, -7.0, -0.15), (f2s(385), "soda", 1.80, -4.0, 0.0),
        (f2s(450), "cabin_hum", 6.00, -16.5, 0.0), (f2s(534), "swish", 0.20, -7.0, 0.15),
        (f2s(540), "snatch", 0.35, -2.5, -0.2), (f2s(635), "mech_open", 1.45, -4.0, 0.0),
        (f2s(755), "club_bass", 3.30, -12.0, -0.45),
        *[(f2s(755 + k * 18), "door_thud", 0.28, -4.5, -0.45) for k in range(5)],
        (f2s(855), "tech_hum", 14.50, -17.0, 0.0), (f2s(1020), "bleed_air", 2.40, -3.5, 0.0),
        (f2s(1120), "mist", 3.20, -6.5, 0.15), (f2s(1320), "crack", 0.75, -1.0, -0.1),
        (f2s(1380), "lock_chime", 1.15, -5.0, 0.0), (f2s(1530), "mech_close", 1.05, -5.5, 0.0),
        (f2s(1615), "boing", 0.55, -3.0, -0.2), (f2s(1720), "riser", 2.65, -7.0, 0.0),
    ]
    n_tot = int(round(DURATION_S * SR)); stem = np.zeros((n_tot, 2))
    for i, (t0, kind, dur, gdb, pan) in enumerate(cues):
        mono = synth_sfx(kind, dur, np.random.default_rng(10_000 + i * 97))
        g = 10.0 ** (gdb / 20.0); ang = (pan + 1.0) * (math.pi * 0.25)
        i0 = int(round(t0 * SR)); i1 = min(n_tot, i0 + len(mono))
        if i1 > i0:
            seg = mono[:i1 - i0]; stem[i0:i1, 0] += seg * g * math.cos(ang); stem[i0:i1, 1] += seg * g * math.sin(ang)
    return stem

def _hz(m): return 440.0 * (2.0 ** ((m - 69.0) / 12.0))
def _pluck(m, d, v=0.65, marimba=False):
    t = _t(d); f = _hz(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * (7.5 if marimba else 9.5))
         + (0.24 if marimba else 0.4) * np.sin(2 * np.pi * (4 if marimba else 2) * f * t) * np.exp(-t * 22))
    return s * np.minimum(1.0, t / 0.004) * v

def build_music_stem() -> np.ndarray:
    sections = [
        (0.0, f2s(120), "hook", 122.0, -25.2), (f2s(120), f2s(300), "pizz", 116.0, -25.8),
        (f2s(300), f2s(540), "climb", 122.0, -24.8), (f2s(540), f2s(630), "drop", 116.0, -48.0),
        (f2s(630), f2s(1290), "tech", 118.0, -26.4), (f2s(1290), f2s(1380), "hit", 122.0, -29.0),
        (f2s(1380), f2s(1530), "warm", 116.0, -26.0), (f2s(1530), DURATION_S, "hook", 122.0, -25.6),
    ]
    n_tot = int(round(DURATION_S * SR)); stem = np.zeros((n_tot, 2))
    for idx, (t0, t1, mood, bpm, lufs) in enumerate(sections):
        if mood == "drop": continue
        dur = t1 - t0; n = int(round(dur * SR)); buf = np.zeros((n, 2)); step = 60.0 / bpm / 2.0
        arp = [60, 67, 72, 67, 63, 70, 75, 70] if mood == "tech" else [60, 63, 67, 63, 62, 65, 67, 70]
        bass = [48, 51, 53, 50] if mood in ("tech", "warm") else [48, 48, 46, 43]
        for s in range(int(dur / step) + 1):
            ts = s * step; i0 = int(round(ts * SR))
            if i0 >= n: break
            note = _pluck(arp[s % len(arp)], 0.30, 0.58, marimba=(mood in ("tech", "warm")))
            i1 = min(n, i0 + len(note)); pan = 0.2 if s % 2 == 0 else -0.2
            buf[i0:i1, 0] += note[:i1 - i0] * math.cos((pan + 1) * math.pi / 4)
            buf[i0:i1, 1] += note[:i1 - i0] * math.sin((pan + 1) * math.pi / 4)
            if s % 4 == 0:
                bn = _pluck(bass[(s // 4) % len(bass)], 0.42, 0.72)
                j1 = min(n, i0 + len(bn))
                buf[i0:j1, 0] += bn[:j1 - i0] * 0.7; buf[i0:j1, 1] += bn[:j1 - i0] * 0.7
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

    # Seamless 40 ms loop crossfade + -1.2 dBTP soft ceiling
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

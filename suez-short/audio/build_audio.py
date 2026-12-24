import json
import os
import subprocess
import numpy as np
import scipy.io.wavfile as wavfile
from scipy import signal

SR = 48000
DUR = 60.0
N = int(SR * DUR)

ROOT = r"e:\my-video"
SEG_JSON = os.path.join(ROOT, "suez-short", "voice", "segments.json")
VO_WAV = os.path.join(ROOT, "suez-short", "voice", "voice.wav")
AUDIO_DIR = os.path.join(ROOT, "suez-short", "audio")
PUB_DIR = os.path.join(ROOT, "public", "suez")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(PUB_DIR, exist_ok=True)


def biquad_peaking(x, f0, gain_db, Q=1.2):
    A = 10 ** (gain_db / 40.0)
    w0 = 2 * np.pi * f0 / SR
    alpha = np.sin(w0) / (2 * Q)
    b0 = 1 + alpha * A
    b1 = -2 * np.cos(w0)
    b2 = 1 - alpha * A
    a0 = 1 + alpha / A
    a1 = -2 * np.cos(w0)
    a2 = 1 - alpha / A
    b = np.array([b0, b1, b2]) / a0
    a = np.array([1.0, a1 / a0, a2 / a0])
    return signal.lfilter(b, a, x).astype(np.float32)


def soft_compress(x, thresh_db=-18.0, ratio=3.8, makeup_db=3.5):
    # Smooth envelope follower (attack 6ms, release 110ms) for broadcast LRA ~2.2 LU
    env_abs = np.abs(x)
    att = np.exp(-1.0 / (SR * 0.006))
    rel = np.exp(-1.0 / (SR * 0.110))
    # Fast vectorized approximation via low-pass smoothed rectified signal
    win = int(SR * 0.025)
    kern = np.ones(win, dtype=np.float32) / win
    rms_env = np.sqrt(np.convolve(x ** 2, kern, mode="same") + 1e-10)
    db = 20.0 * np.log10(rms_env + 1e-9)
    over = np.maximum(0.0, db - thresh_db)
    gain_red_db = -over * (1.0 - 1.0 / ratio)
    gain = 10.0 ** ((gain_red_db + makeup_db) / 20.0)
    # Soft tanh ceiling prevents hard clipping
    y = x * gain
    return (np.tanh(y * 1.1) / 1.1).astype(np.float32)


def make_boom(dur=1.9, f_start=92.0, f_end=34.0, amp=0.85):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    f = f_end + (f_start - f_end) * np.exp(-t * 4.8)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 2.2)
    punch = np.sin(2 * np.pi * (f * 2.1) * t) * np.exp(-t * 9.0) * 0.35
    rng = np.random.default_rng(7)
    n = rng.standard_normal(len(t)).astype(np.float32)
    b, a = signal.butter(2, 260 / (SR / 2), btype="low")
    thump = signal.lfilter(b, a, n) * np.exp(-t * 6.5) * 0.55
    env = np.minimum(1.0, t / 0.006)
    return ((sub + punch + thump) * env * amp).astype(np.float32)


def make_pop(freq=880.0, dur=0.09, amp=0.16):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    f = freq * (1.0 + 0.35 * np.exp(-t * 60.0))
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = np.sin(ph) * np.exp(-t * 36.0) * np.minimum(1.0, t / 0.003)
    return (sig * amp).astype(np.float32)


def make_whoosh(dur=0.65, f_lo=220, f_hi=1800, amp=0.22, seed=11):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(seed)
    n = rng.standard_normal(len(t)).astype(np.float32)
    b, a = signal.butter(3, [f_lo / (SR / 2), f_hi / (SR / 2)], btype="band")
    w = signal.lfilter(b, a, n)
    env = np.sin(np.pi * t / dur) ** 1.6
    pan = np.linspace(0.15, 0.85, len(t), dtype=np.float32)
    L = w * env * (1.0 - pan * 0.6) * amp
    R = w * env * (0.4 + pan * 0.6) * amp
    return np.stack([L, R], axis=1).astype(np.float32)


def make_ship_horn(dur=2.4, amp=0.18):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    # Deep resonant cargo ship dual-tone horn (C2 + G2)
    s = (
        0.55 * np.sin(2 * np.pi * 65.4 * t)
        + 0.30 * np.sin(2 * np.pi * 98.0 * t)
        + 0.22 * np.sin(2 * np.pi * 130.8 * t)
        + 0.14 * np.sin(2 * np.pi * 196.0 * t)
        + 0.08 * np.sin(2 * np.pi * 261.6 * t)
    )
    b, a = signal.butter(2, 520 / (SR / 2), btype="low")
    s = signal.lfilter(b, a, s)
    env = np.minimum(1.0, t / 0.22) * np.exp(-np.maximum(0.0, t - 1.1) * 1.9)
    return (s * env * amp).astype(np.float32)


def place_mono(buf, sig, t0, pan=0.5):
    i0 = int(t0 * SR)
    if i0 < 0 or i0 >= N:
        return
    n = min(len(sig), N - i0)
    buf[i0:i0 + n, 0] += sig[:n] * (1.0 - 0.35 * pan)
    buf[i0:i0 + n, 1] += sig[:n] * (0.65 + 0.35 * pan)


def place_stereo(buf, sig, t0):
    i0 = int(t0 * SR)
    if i0 < 0 or i0 >= N:
        return
    n = min(len(sig), N - i0)
    buf[i0:i0 + n] += sig[:n]


def build_score():
    t = np.arange(N, dtype=np.float32) / SR
    L = np.zeros(N, dtype=np.float32)
    R = np.zeros(N, dtype=np.float32)

    # 1. D-minor evolving documentary pulse (120 BPM = 0.5s beat, 0.25s 8th-note tick)
    # Chord progression: Dm -> Bb -> Gm -> A -> (payoff) F -> C -> Dm -> A
    bar_freqs = [
        (73.42, 146.83, 174.61, 220.00),  # Dm (0-4s)
        (58.27, 116.54, 146.83, 174.61),  # Bb (4-8s)
        (73.42, 146.83, 174.61, 220.00),  # Dm
        (55.00, 110.00, 138.59, 164.81),  # A
    ]
    prog_len = 4.0
    for i in range(int(DUR / prog_len)):
        t0 = i * prog_len
        t1 = min(DUR, t0 + prog_len)
        m = (t >= t0) & (t < t1)
        lt = t[m] - t0
        chord = bar_freqs[i % len(bar_freqs)]
        # Open slightly on payoff (49.9s+)
        if t0 >= 48.0:
            chord = [(87.31, 174.61, 220.00, 261.63), (65.41, 130.81, 164.81, 196.00), (73.42, 146.83, 174.61, 220.00)][(i - 12) % 3]
        # Warm low pad bed with slow breathing motion
        pad_env = np.minimum(1.0, lt / 0.35) * np.minimum(1.0, (prog_len - lt) / 0.35)
        pad_L = 0.0
        pad_R = 0.0
        for j, f in enumerate(chord):
            det = 1.0 + (0.003 if j % 2 == 0 else -0.003)
            w = np.sin(2 * np.pi * f * lt) + 0.28 * np.sin(2 * np.pi * f * 2 * lt)
            if j % 2 == 0:
                pad_L += w
                pad_R += np.sin(2 * np.pi * f * det * lt) * 0.7
            else:
                pad_R += w
                pad_L += np.sin(2 * np.pi * f * det * lt) * 0.7
        pad_gain = 0.045 if t0 < 48.0 else 0.060
        L[m] += pad_L * pad_env * pad_gain
        R[m] += pad_R * pad_env * pad_gain

    # 2. Pulsing documentary clock / synth ostinato (16th/8th pulse — builds urgency!)
    beat_dt = 0.25  # 8th notes @ 120 BPM
    arp_notes = [146.83, 220.00, 174.61, 220.00, 146.83, 233.08, 174.61, 220.00]
    for k in range(int(DUR / beat_dt)):
        t0 = k * beat_dt
        dur = 0.16
        i0 = int(t0 * SR)
        n = min(int(dur * SR), N - i0)
        if n <= 0:
            break
        lt = np.arange(n, dtype=np.float32) / SR
        f = arp_notes[k % len(arp_notes)]
        # Intensity arc: builds from storm -> climax -> softer payoff resolution
        if t0 < 4.8:
            amp = 0.042
        elif t0 < 16.0:
            amp = 0.056
        elif t0 < 38.0:
            amp = 0.062
        elif t0 < 49.5:
            amp = 0.070
        else:
            amp = 0.048
        pluck = (np.sin(2 * np.pi * f * lt) + 0.35 * np.sin(2 * np.pi * f * 2 * lt)) * np.exp(-lt * 20.0)
        pluck *= np.minimum(1.0, lt / 0.005)
        if k % 2 == 0:
            L[i0:i0 + n] += pluck * amp
            R[i0:i0 + n] += pluck * amp * 0.65
        else:
            L[i0:i0 + n] += pluck * amp * 0.65
            R[i0:i0 + n] += pluck * amp

    # 3. Low rhythmic documentary tom/heartbeat (every 1.0s, doubled during rescue tension)
    kick_times = list(np.arange(0.5, 49.5, 1.0)) + list(np.arange(38.0, 49.0, 0.5))
    kick_times = sorted(set(round(x, 3) for x in kick_times))
    for tk in kick_times:
        dur = 0.42
        i0 = int(tk * SR)
        n = min(int(dur * SR), N - i0)
        if n <= 0:
            break
        lt = np.arange(n, dtype=np.float32) / SR
        f = 46.0 + 48.0 * np.exp(-lt * 26.0)
        ph = 2 * np.pi * np.cumsum(f) / SR
        tom = np.sin(ph) * np.exp(-lt * 10.5) * np.minimum(1.0, lt / 0.004)
        amp = 0.14 if tk < 38.0 else 0.18
        L[i0:i0 + n] += tom * amp
        R[i0:i0 + n] += tom * amp

    # Gentle low-pass so music never crowds voice presence (2–5 kHz)
    b, a = signal.butter(3, 1800 / (SR / 2), btype="low")
    L = signal.lfilter(b, a, L).astype(np.float32)
    R = signal.lfilter(b, a, R).astype(np.float32)

    # Smooth fade-in (0.12s) and loop tail taper (58.8s -> 60s)
    fi = int(0.12 * SR)
    L[:fi] *= np.linspace(0, 1, fi)
    R[:fi] *= np.linspace(0, 1, fi)
    fo = int(1.1 * SR)
    L[-fo:] *= np.linspace(1, 0.15, fo)
    R[-fo:] *= np.linspace(1, 0.15, fo)
    return np.stack([L, R], axis=1)


def build_sfx(segs):
    buf = np.zeros((N, 2), dtype=np.float32)
    # Hook sub-drop + resonant distant ship horn
    place_mono(buf, make_boom(1.8, 88, 34, 0.42), 0.02)
    place_mono(buf, make_ship_horn(2.3, 0.14), 0.55, 0.35)

    # Storm beat (4.99 - 16.10s): swirling desert sandstorm wind + gust whooshes
    t0_s = 4.8
    dur_s = 11.4
    n_s = int(dur_s * SR)
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n_s).astype(np.float32)
    b, a = signal.butter(3, [180 / (SR / 2), 950 / (SR / 2)], btype="band")
    wind = signal.lfilter(b, a, noise)
    lt = np.linspace(0, dur_s, n_s, endpoint=False, dtype=np.float32)
    w_env = np.minimum(1.0, lt / 1.5) * np.minimum(1.0, (dur_s - lt) / 1.0)
    gust = 0.55 + 0.45 * np.sin(2 * np.pi * lt * 0.42)
    pan_w = 0.5 + 0.35 * np.sin(2 * np.pi * lt * 0.28)
    wind_st = np.stack([wind * w_env * gust * (1.0 - 0.5 * pan_w), wind * w_env * gust * (0.5 + 0.5 * pan_w)], axis=1) * 0.14
    place_stereo(buf, wind_st, t0_s)
    place_stereo(buf, make_whoosh(0.8, 250, 1900, 0.18, 12), 10.6)

    # Whip-swoop grounding impact @ ~15.8s–16.3s (bow slams into East sandbank!)
    place_stereo(buf, make_whoosh(0.55, 180, 2200, 0.24, 15), 15.65)
    place_mono(buf, make_boom(2.1, 105, 30, 0.58), 16.05)

    # Subtle UI pops locked to EXACT voice-word 3D callout pill entrances
    for tp, freq in [
        (8.55, 760),   # "400m Ship"
        (11.95, 840),  # "74 km/h Sandstorm"
        (17.45, 860),  # "Sand & Clay Bank"
        (20.15, 790),  # "Stern Wedged"
        (22.65, 820),  # "200m Canal Blocked"
        (25.55, 740),  # "370+ Ships"
        (28.95, 920),  # "$400M / hour"
        (30.70, 1040), # "$9.6B / day"
        (35.35, 880),  # "Eiffel Tower 330m vs 400m"
        (38.15, 780),  # "30,000 m3 Sand"
        (40.80, 840),  # "14 Tugboats"
        (45.95, 960),  # "Spring Tide +46 cm"
    ]:
        place_mono(buf, make_pop(freq, 0.085, 0.12), tp, 0.55)

    # Scale reveal bass accents locked to exact spoken numbers
    place_mono(buf, make_boom(1.6, 80, 32, 0.36), 30.68)
    place_mono(buf, make_boom(1.6, 76, 30, 0.34), 35.35)

    # Rescue dredging rumble (38.0 - 44.0s)
    n_d = int(6.0 * SR)
    dn = rng.standard_normal(n_d).astype(np.float32)
    bd, ad = signal.butter(3, 180 / (SR / 2), btype="low")
    dredge = signal.lfilter(bd, ad, dn)
    dt_l = np.linspace(0, 6.0, n_d, endpoint=False, dtype=np.float32)
    d_env = np.minimum(1.0, dt_l / 0.8) * np.minimum(1.0, (6.0 - dt_l) / 0.8)
    place_mono(buf, dredge * d_env * 0.18, 38.0, 0.45)

    # Tide swell + ship breaking free boom (45.0s - 50.0s)
    place_stereo(buf, make_whoosh(2.2, 160, 1200, 0.16, 21), 45.0)
    place_mono(buf, make_boom(2.4, 96, 34, 0.48), 49.75)
    place_mono(buf, make_ship_horn(2.6, 0.18), 50.15, 0.5)

    # Loop return swoop (58.2 - 59.9s)
    place_stereo(buf, make_whoosh(1.4, 240, 2100, 0.20, 33), 58.3)
    return buf


def main():
    segs = json.load(open(SEG_JSON, encoding="utf-8"))
    sr, vo_raw = wavfile.read(VO_WAV)
    assert sr == SR
    vo = vo_raw.astype(np.float32) / 32768.0
    if len(vo) < N:
        vo = np.pad(vo, (0, N - len(vo)))
    else:
        vo = vo[:N]

    # Voice EQ + compression matching Nitish Rajput's warm, tight baritone (LRA ~2.0-2.5 LU)
    b_hp, a_hp = signal.butter(2, 80 / (SR / 2), btype="high")
    vo = signal.lfilter(b_hp, a_hp, vo).astype(np.float32)
    vo = biquad_peaking(vo, 185.0, +2.8, Q=0.9)   # chest warmth
    vo = biquad_peaking(vo, 340.0, +1.4, Q=1.1)   # documentary body
    vo = biquad_peaking(vo, 3100.0, +2.2, Q=1.3)  # crisp consonant intelligibility
    vo = biquad_peaking(vo, 7200.0, -1.5, Q=1.8)  # smooth sibilance
    vo = soft_compress(vo, thresh_db=-19.0, ratio=4.2, makeup_db=3.8)
    vo_st = np.stack([vo, vo], axis=1)

    # Score & SFX stems
    score = build_score()
    sfx = build_sfx(segs)

    # Sidechain ducking: music dips ~13 dB smoothly while narrator speaks
    win = int(SR * 0.08)
    kern = np.ones(win, dtype=np.float32) / win
    vo_env = np.sqrt(np.convolve(vo ** 2, kern, mode="same") + 1e-10)
    speaking = np.clip((vo_env - 0.015) / 0.055, 0.0, 1.0)
    # Smooth release
    b_sm, a_sm = signal.butter(1, 3.2 / (SR / 2), btype="low")
    speaking_sm = np.clip(signal.lfilter(b_sm, a_sm, speaking), 0.0, 1.0)
    duck_score = (1.0 - 0.62 * speaking_sm)[:, None]
    duck_sfx = (1.0 - 0.28 * speaking_sm)[:, None]

    # Save stems for inspection
    wavfile.write(os.path.join(AUDIO_DIR, "stem_voice.wav"), SR, np.clip(vo_st * 32767, -32768, 32767).astype(np.int16))
    wavfile.write(os.path.join(AUDIO_DIR, "stem_score.wav"), SR, np.clip(score * 32767, -32768, 32767).astype(np.int16))
    wavfile.write(os.path.join(AUDIO_DIR, "stem_sfx.wav"), SR, np.clip(sfx * 32767, -32768, 32767).astype(np.int16))

    # Mix (voice front-and-center, music pulsing cleanly under, SFX punchy in hits)
    raw_mix = vo_st * 0.92 + score * duck_score * 0.72 + sfx * duck_sfx * 0.78
    peak = float(np.max(np.abs(raw_mix)))
    if peak > 0.95:
        raw_mix *= 0.95 / peak
    raw_wav = os.path.join(AUDIO_DIR, "mix_raw.wav")
    wavfile.write(raw_wav, SR, np.clip(raw_mix * 32767, -32768, 32767).astype(np.int16))

    # Final EBU R128 broadcast loudness master -> -16 LUFS, -1.0 dBTP, LRA 3.0
    out_wav = os.path.join(PUB_DIR, "mix.wav")
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", raw_wav,
        "-af", "loudnorm=I=-16:TP=-1.0:LRA=3.0:linear=false",
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_wav
    ], check=True)

    # Verify loudness & peak
    chk = subprocess.run([
        "ffmpeg", "-hide_banner", "-i", out_wav,
        "-af", "ebur128=peak=true", "-f", "null", "-"
    ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    summary = chk.stderr.split("Summary:")[-1] if "Summary:" in chk.stderr else chk.stderr[-600:]
    print("=== FINAL MASTER EBUR128 ===")
    print(summary.strip())
    print(f"Saved -> {out_wav} ({os.path.getsize(out_wav)/1e6:.2f} MB)")


if __name__ == "__main__":
    main()

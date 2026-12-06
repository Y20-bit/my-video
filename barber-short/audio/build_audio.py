import json
import os
import sys
import numpy as np
from scipy import signal

AUDIO_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(AUDIO_DIR)
REPO_DIR = os.path.dirname(ROOT_DIR)
sys.path.insert(0, AUDIO_DIR)

from dsp import (  # noqa: E402
    SR,
    TAU,
    ns,
    tt,
    rng,
    lp,
    hp,
    bp,
    peq,
    pan,
    st,
    place,
    widen,
    fades,
    make_ir,
    convolve_st,
    integrated,
    true_peak,
    read_wav,
    write_wav,
)
from instruments import (  # noqa: E402
    m2f,
    brass,
    glock,
    pluck,
    snare,
    snare_roll,
    cymbal,
    timpani,
    brush,
    triangle,
)

VOICE_DIR = os.path.join(ROOT_DIR, "voice")
OUT_WAV = os.path.join(REPO_DIR, "public", "barber", "mix.wav")
LIB_ROOT = r"E:\New folder\New folder"

BEATS_PATH = os.path.join(VOICE_DIR, "beats.json")
with open(BEATS_PATH, "r", encoding="utf-8") as fh:
    BINFO = json.load(fh)

FPS = int(BINFO["fps"])
TOTAL_FRAMES = int(BINFO["total_frames"])
T_VID = TOTAL_FRAMES / FPS
N_SAMP = ns(T_VID)
BEATS = BINFO["beats"]


def bt(name: str, frame_off: int = 0) -> float:
    return (BEATS[name] + frame_off) / FPS


def load_sfx(rel_path: str, trim=True, max_dur=None, f_in=0.002, f_out=0.03) -> np.ndarray | None:
    p = os.path.join(LIB_ROOT, rel_path)
    if not os.path.exists(p):
        print(f"WARN missing SFX: {p}")
        return None
    x, sr = read_wav(p)
    if x.ndim == 2:
        x = x.mean(axis=0)
    if sr != SR:
        from math import gcd
        g = gcd(int(sr), int(SR))
        x = signal.resample_poly(x, SR // g, int(sr) // g)
    peak = np.max(np.abs(x)) + 1e-12
    x = x / peak
    if trim:
        idx = np.where(np.abs(x) > 0.025)[0]
        if len(idx) > 0:
            start = max(0, int(idx[0]) - ns(0.004))
            end = min(len(x), int(idx[-1]) + ns(0.03))
            x = x[start:end]
    if max_dur is not None and len(x) > ns(max_dur):
        x = x[: ns(max_dur)]
    return fades(x, f_in, f_out)


def pitch_shift_varispeed(x: np.ndarray, ratio: float) -> np.ndarray:
    new_len = max(16, int(round(len(x) / ratio)))
    return signal.resample(x, new_len)


def synth_whoosh(dur=0.28, f0=220, f1=1100, r=None):
    r = r or rng(9)
    n = ns(dur)
    t = np.arange(n) / SR
    nz = r.standard_normal(n)
    sw = np.sin(np.pi * t / dur) ** 1.4
    fc = f0 * (f1 / f0) ** (t / dur)
    out = np.zeros(n)
    # Time-varying bandpass sweep across 8 overlap windows
    bins = 10
    win_n = n // bins
    for k in range(bins):
        a = max(0, k * win_n - ns(0.015))
        b = min(n, (k + 1) * win_n + ns(0.015))
        f_mid = float(fc[min(n - 1, (a + b) // 2)])
        seg = bp(nz[a:b], max(60, f_mid * 0.65), min(14000, f_mid * 1.45), 2)
        seg = fades(seg, 0.012, 0.012)
        out[a:b] += seg
    return fades(out * sw * 0.65, 0.004, 0.02)


def synth_electric_hum(dur=1.2, freq=120.0):
    t = tt(dur)
    y = 0.55 * np.sin(TAU * freq * t) + 0.35 * np.sin(TAU * freq * 2.0 * t) + 0.25 * np.sin(TAU * freq * 3.0 * t)
    am = 0.8 + 0.2 * np.sin(TAU * 28.0 * t)
    return fades(y * am, 0.03, 0.05) * 0.35


def synth_tear_boing(r, pitch_mult=1.0):
    dur = 0.14
    t = tt(dur)
    f = (460.0 + 380.0 * (t / dur)) * pitch_mult
    ph = TAU * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.045)
    return fades(y * 0.55, 0.002, 0.02)


def build_music_bed(r: np.random.Generator) -> np.ndarray:
    """16-bar playful barbershop heist pizzicato + brass + brushes, strictly quantized for seamless loop."""
    mus = np.zeros((2, N_SAMP))
    n_beats = 64  # 16 bars of 4/4 across exact T_VID
    bd = T_VID / n_beats

    # G minor mischievous walking progression (4-bar cycle x 4 = 16 bars)
    roots = [43, 43, 46, 48, 50, 48, 46, 45]  # G2, G2, Bb2, C3, D3, C3, Bb2, A2
    mel_notes = [67, 70, 74, 72, 70, 69, 67, 66, 67, 70, 75, 74, 72, 70, 69, 62]

    for b in range(n_beats):
        t0 = b * bd
        bar = b // 4
        beat_in_bar = b % 4
        section = bar // 4  # 0..3

        root = roots[(bar * 2 + (1 if beat_in_bar >= 2 else 0)) % len(roots)]
        # Bouncy pizzicato walking bass & tuba punch
        p = pluck(m2f(root), vel=0.55, r=r, dur=min(bd * 0.9, 0.42), bright=0.35)
        place(mus, pan(p, -0.15), t0, 0.45)

        if beat_in_bar in (0, 2):
            tb = brass(m2f(root - 12), min(bd * 0.7, 0.24), vel=0.45, r=r, kind="tuba", scoop=-12, rel=0.05)
            place(mus, pan(tb, 0.08), t0, 0.28)

        # Off-beat barbershop banjo/pizz chords on beats 1 & 3 (+ half beats in busy sections!)
        if beat_in_bar in (1, 3) or (section in (1, 2, 3) and beat_in_bar == 2):
            chord = [root + 12, root + 15, root + 19]
            for ci, mn in enumerate(chord):
                cp = pluck(m2f(mn), vel=0.34, r=r, dur=0.18, bright=0.65)
                place(mus, pan(cp, -0.35 + ci * 0.35), t0 + 0.008 * ci, 0.24)

        # Crisp jazzy brush & wood-tick groove (lighter at start and loop tail so voice shines)
        br = brush(vel=0.42 if beat_in_bar in (1, 3) else 0.24, r=r, dur=0.14)
        place(mus, pan(br, 0.22), t0, 0.28)
        if b < n_beats - 1:
            br_off = brush(vel=0.22, r=r, dur=0.10, swish=True)
            place(mus, pan(br_off, -0.25), t0 + bd * 0.5, 0.20)

        # Cheeky staccato glockenspiel motif on beats 0 and 2
        if beat_in_bar in (0, 2):
            mn = mel_notes[(b // 2) % len(mel_notes)]
            gl = glock(m2f(mn + (12 if section == 3 else 0)), vel=0.42, r=r, dur=0.38)
            place(mus, pan(gl, 0.28 if beat_in_bar == 0 else -0.28), t0, 0.16)

    # Smooth tail-to-head wrap envelope (8 ms edge soften for spotless seamless repeat)
    mus = fades(mus, 0.015, 0.025)
    return mus


def main():
    r = rng(2026)

    # 1. Load clean zero-deadspace voice stem (mono -> stereo centered)
    voice_path = os.path.join(VOICE_DIR, "voice.wav")
    vx, vsr = read_wav(voice_path)
    if vsr != SR:
        from math import gcd
        g = gcd(int(vsr), int(SR))
        vx = signal.resample_poly(vx, SR // g, int(vsr) // g, axis=-1)
    v_mono = vx.mean(axis=0) if vx.ndim == 2 else vx
    if len(v_mono) < N_SAMP:
        v_mono = np.pad(v_mono, (0, N_SAMP - len(v_mono)))
    else:
        v_mono = v_mono[:N_SAMP]
    v_mono = hp(v_mono, 75, 2)
    v_mono = peq(v_mono, 2600, 1.8, 0.9)
    v_mono = fades(v_mono, 0.004, 0.012)
    v_buf = st(v_mono)

    # Measure active voice RMS (the benchmark target for 80% SFX calibration!)
    v_act = v_mono[np.abs(v_mono) > 0.008]
    v_rms = float(np.sqrt(np.mean(v_act ** 2)))

    # 2. Load studio Foley WAVs from E:\New folder\New folder
    w_scissors = load_sfx(r"344 Audio - Barbershop Vol. 2\OBJMisc_Hair Scissor, Snips 4_344 Audio_Barbershop Vol 2.wav", max_dur=1.4)
    w_trimmer = load_sfx(r"344 Audio - Barbershop Vol. 2\OBJMisc_Wahl Sterling Trimmer, On, Idle, Off_344 Audio_Barbershop Vol 2.wav", max_dur=4.5)
    w_pump = load_sfx(r"344 Audio - Barbershop Vol. 1\OBJFurn_Barber Chair, Foot Pump 4_344 Audio_Barbershop Vol 1.wav", max_dur=0.9)
    w_spray = load_sfx(r"344 Audio - Barbershop Vol. 1\OBJMisc_Spray Bottle, Spray 1_344 Audio_Barbershop Vol 1.wav", max_dur=0.45)
    w_brush = load_sfx(r"344 Audio - Barbershop Vol. 2\OBJMisc_Hair Brush, Plastic Bristles, Brushing Hair_344 Audio_Barbershop Vol 2.wav", max_dur=0.7)
    w_squeak = load_sfx(r"344 Audio - Cinema Experience Vol. 1\FOLYProp_Sitting Down, Creaky Seat, Squeaks 3_344 Audio_CInema Experience.wav", max_dur=0.8)
    w_glass = load_sfx(r"Epic Stock Media - Elemental Mutation Whooshes and Impacts\GLASMvmt_Whoosh Glass Crystal Fragments Sharp Shards Dry 05_ESM_EMWI.wav", max_dur=1.4)
    w_bassdrop = load_sfx(r"344 Audio - Bass Drops & Downers Vol. 1\DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav", max_dur=1.1)
    w_cloth = load_sfx(r"InMotionAudio - Foley T-Shirt\FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Shirt.wav", max_dur=0.55)
    w_pop = load_sfx(r"Cinematic Sound Design - Interface & Infographics\Interface Pop High Short.wav", max_dur=0.35)
    w_snap = load_sfx(r"Cinematic Sound Design - Interface & Infographics\Interface Accept Glassy Snap.wav", max_dur=0.45)
    w_whoosh = load_sfx(r"Cinematic Sound Design - Hybrid Game & UI Elements\Cofetti Whoosh Pluck Spill.wav", max_dur=0.75)
    w_spin = load_sfx(r"Cinematic Sound Design - Cartoon Impacts\Vibrato Impact Snap Spin Transition.wav", max_dur=0.95)
    w_dizzy = load_sfx(r"Cinematic Sound Design - Cartoon Bloopers\Cartoon Confused Dizzy.wav", max_dur=1.35)
    w_bell = load_sfx(r"344 Audio - Christmas Vol. 1\MAGMisc_Magic Christmas Bells 2_344 Audio_Christmas.wav", max_dur=0.85)
    w_twinkle = load_sfx(r"CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX\UIMisc_Kalimba 3 Up_CB Sounddesign_APPlicable Sounds.wav", max_dur=0.8)
    w_cymbal_shimmer = load_sfx(r"Epic Stock Media - Anime Game\DSGNStngr_Power Up Bright Positive Successful Light Saturation Crash Shimmer 05_ESM_AG.wav", max_dur=1.1)

    # 3. Choreograph rich SFX bus synced frame-accurately to every beat!
    sfx = np.zeros((2, N_SAMP))

    # Hook: scissors snipping & barber holding hand mirror!
    if w_scissors is not None:
        place(sfx, pan(w_scissors[: ns(0.65)], -0.32), bt("hookStart", 4), 0.72)
        place(sfx, pan(w_scissors[: ns(0.75)], -0.25), bt("ruinsHaircut"), 0.85)
    if w_spray is not None:
        place(sfx, pan(w_spray, 0.35), bt("asksHowLooks", 2), 0.75)
    if w_twinkle is not None:
        place(sfx, pan(w_twinkle, 0.15), bt("iLoveIt"), 0.85)

    # Hard cut punchline #1 ("That's a MISTAKE!") -> massive bass drop + snare/glassy crack
    if w_bassdrop is not None:
        place(sfx, st(w_bassdrop), bt("mistakeHit"), 1.05)
    place(sfx, pan(snare(0.95, r=r, dur=0.35), 0.0), bt("mistakeHit"), 0.90)
    place(sfx, pan(brass(m2f(43), 0.38, 0.85, r=r, kind="stab", fall=-3.5), -0.15), bt("mistakeHit"), 0.75)

    # Paying cash ("paying him proves you're weak") -> cloth/paper crisp snap + comical sad tuba slide
    if w_cloth is not None:
        place(sfx, pan(w_cloth, -0.2), bt("payingProvesWeak"), 0.78)
    if w_pop is not None:
        place(sfx, pan(w_pop, -0.25), bt("weakHit"), 0.88)
    place(sfx, pan(brass(m2f(50), 0.45, 0.8, r=r, kind="tuba", fall=-4.0), 0.12), bt("weakHit"), 0.65)

    # "Now he thinks he's a god" -> golden crown reveal shimmer + brass chord
    if w_cymbal_shimmer is not None:
        place(sfx, widen(w_cymbal_shimmer, r), bt("godReveal"), 0.80)
    for gi, mn in enumerate([67, 71, 74, 79]):
        place(sfx, pan(glock(m2f(mn), 0.85, r=r, dur=0.75), -0.3 + gi * 0.2), bt("godReveal") + gi * 0.045, 0.55)

    # "There are three important steps" -> military field snare roll into Step 1!
    for st_t, st_v in snare_roll(bt("threeSteps", 10), bt("step1Start", -2), 0.18, 0.82, r, rate=26.0):
        place(sfx, pan(snare(st_v, r=r, dur=0.14, buzz=True), 0.0), st_t, 0.55)
    place(sfx, pan(snare(0.92, r=r, dur=0.32), 0.0), bt("step1Start"), 0.85)
    if w_pop is not None:
        place(sfx, pan(w_pop, 0.0), bt("step1Start"), 0.80)

    # Step 1: Stand up (cape rip!), grab clippers (trimmer ON!), point at chair (whip!), do not blink (eye-lock hum!), sits (creak + pump!)
    if w_cloth is not None:
        place(sfx, pan(w_cloth, 0.25), bt("standUp"), 0.95)
    place(sfx, pan(synth_whoosh(0.26, 220, 950, r), 0.25), bt("standUp"), 0.80)

    if w_trimmer is not None:
        # Take initial crisp ON click + buzz segment of Wahl trimmer
        trim_grab = fades(w_trimmer[: ns(1.15)], 0.005, 0.12)
        place(sfx, pan(trim_grab, 0.30), bt("grabClippers"), 0.92)
    if w_whoosh is not None:
        place(sfx, pan(w_whoosh, -0.2), bt("pointChair"), 0.88)

    # Laser stare pulse during "do not blink until he sits"
    hum_dur = max(0.3, bt("sitsDown") - bt("doNotBlink"))
    place(sfx, widen(synth_electric_hum(hum_dur, 138.0), r), bt("doNotBlink"), 0.65)
    for k in range(3):
        place(sfx, pan(triangle(0.65, r=r, dur=0.35, f=1650 + k * 240), -0.1 + k * 0.1), bt("doNotBlink") + k * 0.34, 0.38)

    if w_squeak is not None:
        place(sfx, pan(w_squeak, 0.0), bt("sitsDown"), 0.95)
    if w_pump is not None:
        place(sfx, pan(w_pump, 0.15), bt("sitsDown", 3), 0.90)

    # Step 2: Shave disaster onto his head while staring into mirror -> continuous Wahl trimmer buzz + hair brushes + suspense timpani roll!
    if w_pop is not None:
        place(sfx, pan(w_pop, 0.0), bt("step2Start"), 0.82)
    if w_trimmer is not None:
        # Middle active buzzing body of Wahl trimmer spanning shaveDisaster..nowTwins!
        shave_dur = bt("nowTwins") - bt("shaveDisaster")
        off = min(ns(0.35), len(w_trimmer) // 4)
        seg = w_trimmer[off: min(len(w_trimmer), off + ns(shave_dur + 0.15))]
        seg = fades(seg, 0.04, 0.06)
        place(sfx, widen(seg, r, ms=8.0, amount=0.4), bt("shaveDisaster"), 0.95)
    if w_brush is not None:
        place(sfx, pan(w_brush, -0.25), bt("shaveDisaster", 18), 0.72)
    if w_scissors is not None:
        place(sfx, pan(w_scissors[: ns(0.65)], 0.25), bt("stareMirror"), 0.82)

    # Tense timpani build into "Now you're twins!"
    for k in range(8):
        u = k / 7.0
        place(sfx, st(timpani(110.0 + u * 25.0, 0.35 + u * 0.45, r=r, dur=0.32)), bt("throughMirror") + u * (bt("nowTwins") - bt("throughMirror") - 0.08), 0.48)

    # Hard cut Punchline #2 ("Now, you're twins, and he's crying too")
    if w_snap is not None:
        place(sfx, st(w_snap), bt("nowTwins"), 0.95)
    place(sfx, pan(cymbal(0.65, r=r, dur=1.2), 0.0), bt("nowTwins"), 0.55)
    # Comical cartoon teardrop blips!
    for ti in range(6):
        t_blip = bt("hesCrying") + ti * 0.14
        place(sfx, pan(synth_tear_boing(r, 1.0 + (ti % 3) * 0.12), -0.35 + (ti % 2) * 0.7), t_blip, 0.72)

    # Step 3: Put on apron (cloth snap!), toss out window (whoosh -> HUGE glass smash -> dizzy!)
    if w_cloth is not None:
        place(sfx, pan(w_cloth, -0.2), bt("putApron"), 0.92)
    place(sfx, pan(synth_whoosh(0.36, 260, 1450, r), 0.0), bt("tossWindow"), 0.95)
    if w_glass is not None:
        place(sfx, widen(w_glass, r, ms=14.0, amount=0.65), bt("windowCrash"), 1.10)
    place(sfx, st(timpani(78.0, 0.95, r=r, dur=0.85)), bt("windowCrash"), 0.80)
    if w_dizzy is not None:
        place(sfx, pan(w_dizzy, -0.18), bt("windowCrash", 10), 0.92)

    # Wait for fresh victim: brass shop door bell ding-a-ling + cheerful entrance!
    if w_bell is not None:
        place(sfx, pan(w_bell, 0.45), bt("waitVictim", -8), 0.85)
    else:
        place(sfx, pan(triangle(0.85, r=r, dur=0.7, f=2050), 0.45), bt("waitVictim", -8), 0.85)

    # Ruin victim's hairline: fast trimmer buzz + snip!
    if w_trimmer is not None:
        quick_buzz = fades(w_trimmer[ns(0.45): ns(1.35)], 0.02, 0.04)
        place(sfx, widen(quick_buzz, r), bt("ruinHairline"), 0.92)
    if w_scissors is not None:
        place(sfx, pan(w_scissors[: ns(0.5)], -0.2), bt("ruinHairline", 10), 0.88)

    # Spin him toward mirror: Vibrato Spin Transition + hydraulic chair whirl!
    if w_spin is not None:
        place(sfx, widen(w_spin, r), bt("spinMirror"), 0.98)
    if w_pump is not None:
        place(sfx, pan(w_pump, 0.15), bt("spinMirror", 8), 0.72)

    # Reaches for wallet + lean in close ("and tell him..." -> loops into Hook!)
    if w_cloth is not None:
        place(sfx, pan(w_cloth[: ns(0.35)], 0.18), bt("reachesWallet"), 0.82)
    if w_pop is not None:
        place(sfx, pan(w_pop, 0.0), bt("walletGrab"), 0.92)
    place(sfx, pan(synth_whoosh(0.30, 320, 880, r), -0.12), bt("leanClose"), 0.72)

    # Light gentle barbershop tile slapback reverb on SFX bus
    room_ir = make_ir(rt60=0.38, seed=77, length=0.55, pre=0.010, hf=1.4, density_lp=6500)
    sfx_wet = convolve_st(sfx, room_ir)
    sfx_mix = sfx * 0.88 + sfx_wet * 0.18

    # 4. Calibrate active SFX RMS to EXACT 80.0% (-1.94 dB) of active voice RMS!
    sfx_cal = sfx_mix.copy()
    for _ in range(6):
        sfx_mono_c = sfx_cal.mean(axis=0)
        sfx_act_c = sfx_mono_c[np.abs(sfx_mono_c) > 0.004]
        sfx_rms_c = float(np.sqrt(np.mean(sfx_act_c ** 2))) if len(sfx_act_c) else 1e-6
        sfx_cal *= (0.80 * v_rms) / max(sfx_rms_c, 1e-9)

    sfx_mono_cal = sfx_cal.mean(axis=0)
    sfx_act_cal = sfx_mono_cal[np.abs(sfx_mono_cal) > 0.004]
    sfx_cal_rms = float(np.sqrt(np.mean(sfx_act_cal ** 2)))

    # 5. Build and duck playful music bed cleanly behind voice & SFX
    mus = build_music_bed(r)
    mus_mono_rms = float(np.sqrt(np.mean(mus.mean(axis=0) ** 2))) + 1e-9
    # Keep music bed supportive (-12 dB below active voice) with gentle envelope ducking on speech
    mus_target = v_rms * 0.24
    mus *= mus_target / mus_mono_rms
    # Smooth speech-follower ducking (reduces music by ~3.5 dB during dense speech, lifts in pauses)
    env_v = lp(np.abs(v_mono), 8.0, 2)
    env_v /= np.max(env_v) + 1e-9
    duck = 1.0 - 0.32 * env_v
    mus *= duck[None, :]

    # 6. Sum stems + master limiter to broadcast loudness (-14.0 LUFS target, TP <= -1.0 dBTP)
    raw_mix = v_buf + sfx_cal + mus
    cur_lufs = integrated(raw_mix)
    gain_master = 10.0 ** ((-14.0 - cur_lufs) / 20.0)
    mix = raw_mix * gain_master

    # Brickwall lookahead soft saturation if peaks exceed -1.0 dBTP (~0.891)
    lim = 0.891
    pk = float(np.max(np.abs(mix)))
    if pk > lim:
        mix = np.tanh(mix / lim) * lim
    mix = fades(mix, 0.004, 0.010)

    os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)
    write_wav(OUT_WAV, mix, bits=24)

    out_lufs = integrated(mix)
    out_tp = true_peak(mix)
    ratio = sfx_cal_rms / max(v_rms, 1e-9)
    print(f"OUT: {OUT_WAV}")
    print(f"Duration: {T_VID:.3f}s ({TOTAL_FRAMES}f @ {FPS}fps)")
    print(f"Active Voice RMS: {v_rms:.5f}")
    print(f"Calibrated SFX Active RMS: {sfx_cal_rms:.5f} (Ratio to Voice: {ratio * 100:.2f}%, {20 * np.log10(ratio):.2f} dB)")
    print(f"Master Integrated LUFS: {out_lufs:.2f} LUFS | True Peak: {out_tp:.2f} dBTP")


if __name__ == "__main__":
    main()

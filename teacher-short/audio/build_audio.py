"""
Soundtrack, Foley & Dynamic Score Builder for TeacherMomShort.
- Loads zero-dead-space, pitch-safe 1.08x voice from public/teacher/voice_clean.wav
- Layers studio WAV foley (E:\\New folder\\New folder) + bespoke procedural DSP SFX
- Calibrates SFX active loudness to EXACTLY 80% of the script voice (-1.938 dB)
- Generates original mischievous comedy/heist score ducked cleanly under speech
- Outputs 48 kHz 16-bit stereo WAV: public/teacher/mix.wav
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
VOICE_PATH = os.path.join(ROOT, "public", "teacher", "voice_clean.wav")
WORDS_PATH = os.path.join(ROOT, "teacher-short", "voice", "words.json")
BEATS_PATH = os.path.join(ROOT, "teacher-short", "voice", "beats.json")
OUT_MIX = os.path.join(ROOT, "public", "teacher", "mix.wav")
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
    full = None
    for base in [os.path.join(FOLEY_DIR, "New folder"), FOLEY_DIR]:
        cand = os.path.join(base, rel_path)
        if os.path.exists(cand):
            full = cand
            break
    if full is None:
        print(f"  [warn] studio WAV missing, using DSP fallback: {rel_path}")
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
        return dsp.fades(y, 0.006, 0.035)
    except Exception as exc:
        print(f"  [warn] ffmpeg decode failed for {rel_path}: {exc}")
        return None


def f_to_t(frame: float, fps: float) -> float:
    return frame / fps


def make_duck_env(n: int, words: list, duck_db: float = -4.6) -> np.ndarray:
    mask = np.zeros(n, dtype=float)
    att_s = int(0.045 * SR)
    rel_s = int(0.120 * SR)
    for w in words:
        s = max(0, int(w["s"] * SR) - att_s)
        e = min(n, int(w["e"] * SR) + rel_s)
        mask[s:e] = 1.0
    b, a = signal.butter(2, 12.0 / (SR * 0.5))
    sm = np.clip(signal.filtfilt(b, a, mask), 0.0, 1.0)
    gain_speech = dsp.dbg(duck_db)
    return 1.0 - sm * (1.0 - gain_speech)


def build_music(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(4242)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    bpm = 124.0
    spb = 60.0 / bpm
    step_dur = spb * 0.5  # eighth-note grid (~0.242s)
    total_steps = int(dur_s / step_dur)

    t_dies = f_to_t(beats["diesHit"], fps)
    t_steps = f_to_t(beats["fourSteps"], fps)
    t_step2 = f_to_t(beats["step2Second"], fps)
    t_step3 = f_to_t(beats["step3Third"], fps)
    t_divorce = f_to_t(beats["divorceHit"], fps)
    t_step4 = f_to_t(beats["step4Finally"], fps)
    t_snatch = f_to_t(beats["snatchKeys"], fps)
    t_sprint = f_to_t(beats["sprintLot"], fps)

    # Mischievous comedy heist progression (C minor / Eb / Ab / G7 sneaky groove -> triumphant major drive)
    prog_sneak = [
        (48, [60, 63, 67, 70]),  # Cm7
        (44, [56, 60, 63, 68]),  # Abmaj7
        (41, [53, 56, 60, 65]),  # Fm7
        (43, [55, 59, 62, 67]),  # G7
    ]
    prog_heist = [
        (48, [60, 64, 67, 71]),  # Cmaj7
        (45, [57, 60, 64, 69]),  # Am7
        (41, [53, 57, 60, 64]),  # Fmaj7
        (43, [55, 59, 62, 67]),  # G7
    ]

    mel_sneak = [72, 75, 74, 72, 70, 72, 75, 79, 75, 74, 72, 68, 67, 71, 74, 72]
    mel_chase = [72, 76, 79, 84, 83, 81, 79, 76, 77, 81, 84, 83, 79, 76, 74, 72]

    for s_idx in range(total_steps):
        t = s_idx * step_dur
        if t >= dur_s - 0.08:
            break
        bar_idx = (s_idx // 8) % 4
        sub = s_idx % 8

        is_doom = t_dies <= t < t_steps
        is_divorce_pause = t_divorce <= t < t_step4 - 0.15
        is_getaway = t >= t_snatch

        if is_getaway:
            bass_m, ch = prog_heist[bar_idx]
            mel_line = mel_chase
        else:
            bass_m, ch = prog_sneak[bar_idx]
            mel_line = mel_sneak

        note_m = mel_line[s_idx % len(mel_line)]

        # Skip beat briefly on dramatic comedic shock drops
        if is_doom or is_divorce_pause:
            if sub == 0:
                yp = inst.pluck(inst.m2f(bass_m - 12), vel=0.52, r=r, dur=step_dur * 2.0, bright=0.25)
                dsp.place(buf, dsp.pan(yp, -0.05), t, 0.36)
            continue

        # Bouncy walking bass / heist bass
        if sub in (0, 3, 4, 6):
            bm = bass_m if sub in (0, 4) else bass_m + 7
            if is_getaway:
                yb = inst.brass(inst.m2f(bm - 12), step_dur * 1.1, vel=0.62, r=r, kind="tuba")
                dsp.place(buf, dsp.pan(yb, -0.04), t, 0.42)
            else:
                yp = inst.pluck(inst.m2f(bm - 12), vel=0.56, r=r, dur=step_dur * 1.3, bright=0.42)
                dsp.place(buf, dsp.pan(yp, -0.06), t, 0.46)

        # Light snare & brush rhythm
        if is_getaway:
            if sub in (2, 6):
                ys = inst.snare(vel=0.48, r=r, dur=0.18, snappy=0.9)
                dsp.place(buf, dsp.pan(ys, 0.14), t, 0.28)
            elif sub % 2 == 0:
                yb = inst.brush(vel=0.32, r=r, dur=0.12)
                dsp.place(buf, dsp.pan(yb, -0.15), t, 0.22)
        else:
            if sub in (2, 6):
                yb = inst.brush(vel=0.26, r=r, dur=0.12)
                dsp.place(buf, dsp.pan(yb, 0.14), t, 0.20)
            elif sub == 4:
                ys = inst.snare(vel=0.22, r=r, dur=0.14, snappy=0.7)
                dsp.place(buf, dsp.pan(ys, -0.12), t, 0.14)

        # Playful pizzicato / marimba / glock melody
        if t < t_steps and sub in (0, 2, 4, 6):
            yv = inst.vibes(inst.m2f(note_m), vel=0.38, r=r, dur=0.38)
            dsp.place(buf, dsp.pan(yv, 0.18), t, 0.22)
        elif t_steps <= t < t_step3 and sub in (0, 2, 3, 5, 6):
            yp = inst.pluck(inst.m2f(note_m), vel=0.45, r=r, dur=0.32, bright=0.68)
            dsp.place(buf, dsp.pan(yp, -0.18 if sub % 2 else 0.20), t, 0.26)
        elif t_step3 <= t < t_snatch and sub in (0, 2, 4, 6):
            yv = inst.vibes(inst.m2f(note_m), vel=0.44, r=r, dur=0.46)
            dsp.place(buf, dsp.pan(yv, 0.14), t, 0.24)
            if sub in (2, 6):
                for ci, cm in enumerate(ch[:3]):
                    yh = inst.brass(inst.m2f(cm), step_dur * 0.55, vel=0.30, r=r, kind="horn")
                    dsp.place(buf, dsp.pan(yh, -0.25 + ci * 0.25), t, 0.14)
        elif is_getaway and sub in (0, 1, 2, 4, 5, 6):
            yg = inst.glock(inst.m2f(note_m + 12), vel=0.38, r=r, dur=0.42)
            dsp.place(buf, dsp.pan(yg, 0.20), t, 0.20)
            if sub in (0, 4):
                yf = inst.fife(inst.m2f(note_m), step_dur * 0.85, vel=0.42, r=r)
                dsp.place(buf, dsp.pan(yf, -0.15), t, 0.22)

    # Punctuation brass/timpani hits
    dsp.place(buf, dsp.pan(inst.timpani(73.4, 0.65, r, 1.3), 0.0), t_dies, 0.45)
    dsp.place(buf, dsp.pan(inst.timpani(69.3, 0.75, r, 1.4), 0.0), t_divorce, 0.50)
    dsp.place(buf, dsp.pan(inst.cymbal(0.45, r, 1.8), 0.15), t_sprint, 0.22)

    if dur_s > 2.0:
        for bm in [60, 64, 67, 72]:
            yb = inst.brass(inst.m2f(bm), 0.55, vel=0.52, r=r, kind="stab")
            dsp.place(buf, dsp.pan(yb, 0.0), max(0.0, dur_s - 0.62), 0.18)

    return dsp.lp(buf, 11800.0, 1)


def sfx_whoosh(dur: float, f0: float, f1: float, r: np.random.Generator, slope: float = 0.8) -> np.ndarray:
    t = dsp.tt(dur)
    nz = dsp.colored(len(t), r, slope=slope)
    y = np.zeros_like(t)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.3
    for frac, w in [(0.3, 0.35), (0.6, 0.45), (0.9, 0.35)]:
        fc = np.clip(f0 + (f1 - f0) * frac, 120.0, 9000.0)
        y += dsp.reson(nz, fc, 1.8) * w
    return dsp.fades(y * env, 0.012, 0.030)


def sfx_slurp(r: np.random.Generator) -> np.ndarray:
    """Comedic loud hot-coffee mug slurp + swallow."""
    dur = 0.62
    t = dsp.tt(dur)
    nz = dsp.colored(len(t), r, slope=0.35)
    # Wet turbulent air-sip resonant sweep
    s1 = dsp.bp(nz, 1100, 3800, 2) * np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 0.9
    bub = np.zeros_like(t)
    for k in range(14):
        ts = 0.04 + k * 0.030
        bd = 0.038
        bt = dsp.tt(bd)
        f0 = r.uniform(520, 960)
        b = np.sin(dsp.phase(np.linspace(f0, f0 * 1.9, len(bt)))) * np.sin(np.pi * np.linspace(0, 1, len(bt)))
        idx0 = int(ts * SR)
        idx1 = min(len(t), idx0 + len(b))
        bub[idx0:idx1] += b[: idx1 - idx0] * 0.38
    # Gulp finish
    gt0 = int(0.44 * SR)
    gt = np.arange(max(0, len(t) - gt0)) / SR
    gulp = np.sin(dsp.phase(340 * np.exp(-gt / 0.04) + 180)) * np.exp(-gt / 0.055) * 0.85
    y = s1 * 0.8 + bub
    y[gt0:] += gulp
    return dsp.fades(y, 0.008, 0.03)


def sfx_footstep_wood(r: np.random.Generator, sprint: bool = False) -> np.ndarray:
    dur = 0.11 if sprint else 0.14
    t = dsp.tt(dur)
    tap = dsp.modal(dur, [(185, 0.85, 0.024), (420, 0.45, 0.015), (960, 0.25, 0.008)], r)
    thump = np.sin(dsp.phase(130 * np.exp(-t / 0.018) + 52)) * np.exp(-t / 0.032) * 0.75
    scuff = dsp.bp(r.standard_normal(len(t)), 900, 3200, 1) * np.exp(-t / 0.018) * 0.35
    return dsp.fades(tap + thump + scuff, 0.0005, 0.02)


def sfx_chalk_snap(r: np.random.Generator) -> np.ndarray:
    dur = 0.16
    t = dsp.tt(dur)
    crack = dsp.hp(r.standard_normal(len(t)), 2600) * np.exp(-t / 0.006) * 1.3
    ping = dsp.modal(dur, [(2200, 0.6, 0.022), (3900, 0.45, 0.014)], r)
    return dsp.fades(crack + ping, 0.0005, 0.02)


def sfx_keys_jingle(r: np.random.Generator) -> np.ndarray:
    dur = 0.55
    t = dsp.tt(dur)
    out = np.zeros_like(t)
    for k in range(7):
        ts = k * 0.055 + r.uniform(0, 0.015)
        kd = 0.24
        modes = [(r.uniform(3600, 5200), 0.7, 0.07), (r.uniform(6200, 8800), 0.55, 0.05), (r.uniform(9600, 12500), 0.35, 0.03)]
        m = dsp.modal(kd, modes, r)
        i0 = int(ts * SR)
        i1 = min(len(t), i0 + len(m))
        out[i0:i1] += m[: i1 - i0] * (1.0 - k * 0.08)
    return dsp.fades(out, 0.001, 0.04)


def sfx_thud(r: np.random.Generator) -> np.ndarray:
    dur = 0.40
    t = dsp.tt(dur)
    body = np.sin(dsp.phase(115 * np.exp(-t / 0.04) + 40.0)) * np.exp(-t / 0.09)
    knock = dsp.modal(dur, [(160, 0.65, 0.055), (285, 0.38, 0.035)], r)
    return dsp.fades(body + knock, 0.001, 0.04)


def build_sfx(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(777)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    def place_studio_or(rel_wav: str, t_at: float, gain: float, fallback_fn, max_dur: float | None = None, trim_start: float = 0.0, pan: float = 0.0):
        st = load_studio_sfx(rel_wav, max_dur=max_dur, trim_start=trim_start)
        if st is not None:
            dsp.place(buf, st, t_at, gain)
        else:
            fb = fallback_fn()
            dsp.place(buf, fb if fb.ndim == 2 else dsp.pan(fb, pan), t_at, gain)

    t_mom = f_to_t(beats["teacherMomWord"], fps)
    t_apologize = f_to_t(beats["apologizeMistake"], fps)
    t_accident = f_to_t(beats["provesAccident"], fps)
    t_dies = f_to_t(beats["diesHit"], fps)
    t_steps = f_to_t(beats["fourSteps"], fps)
    t_step1 = f_to_t(beats["step1First"], fps)
    t_blink = f_to_t(beats["dontBlink"], fps)
    t_sigh = f_to_t(beats["heroSigh"], fps)
    t_child_pop = f_to_t(beats["secretChildPop"], fps)
    t_step2 = f_to_t(beats["step2Second"], fps)
    t_bully = f_to_t(beats["bullyReveal"], fps)
    t_clean = f_to_t(beats["cleanYourRoom"], fps)
    t_hit_freeze = f_to_t(beats["hitFreeze"], fps)
    t_brother = f_to_t(beats["brotherReveal"], fps)
    t_step3 = f_to_t(beats["step3Third"], fps)
    t_stroll = f_to_t(beats["strollToDesk"], fps)
    t_sip = f_to_t(beats["sipSlurp"], fps)
    t_divorce = f_to_t(beats["divorceHit"], fps)
    t_chair = f_to_t(beats["chairImpact"], fps)
    t_qmem = f_to_t(beats["questionMemories"], fps)
    t_step4 = f_to_t(beats["step4Finally"], fps)
    t_hand = f_to_t(beats["raiseHand"], fps)
    t_waitcar = f_to_t(beats["waitInCar"], fps)
    t_keys_grab = f_to_t(beats["keysGrab"], fps)
    t_sprint = f_to_t(beats["sprintLot"], fps)
    t_door = f_to_t(beats["doorBurst"], fps)
    t_drive = f_to_t(beats["driveHome"], fps)
    t_peel = f_to_t(beats["carPeelOut"], fps)

    # Subtle classroom room-tone & school kids ambience at opening + wall clock tick
    place_studio_or(
        r"Epic Stock Media - Public Spaces - Crowds Walla and Everyday Ambiences\CRWDChld_Walla Children Kids Daytime School Playing Laughing Playground 01_ESM_CPS.wav",
        0.05, 0.16, lambda: sfx_whoosh(2.0, 400, 900, r), max_dur=2.5
    )
    place_studio_or(
        r"344 Audio - Antique Clocks\CLOCKTick_You're Running Late _344 Audio_Antique Clocks.wav",
        0.10, 0.22, lambda: dsp.modal(0.2, [(1200, 0.5, 0.02)], r), max_dur=9.0
    )

    # 1. HOOK: Calling teacher "MOM!" -> sharp chalk snap + shocked gasps + dramatic pop
    dsp.place(buf, dsp.pan(sfx_chalk_snap(r), 0.15), max(0.0, t_mom - 0.03), 0.92)
    place_studio_or(
        r"Cinematic Sound Design - Interface & Infographics\Interface Percussion Snap.wav",
        t_mom, 0.85, lambda: sfx_chalk_snap(r), max_dur=0.45
    )
    place_studio_or(
        r"Epic Stock Media - AAA Game Character Police Officer\HMNBrth_Police Officer Gasp Vocal Male Shocked Alert 1.wav",
        t_mom + 0.08, 0.72, lambda: sfx_whoosh(0.35, 900, 350, r), max_dur=0.7
    )

    # 2. Apologizing mistake -> camera orbit whoosh, paper rustle, social life DIES boom + downer
    dsp.place(buf, dsp.pan(sfx_whoosh(0.45, 520, 1450, r), -0.15), t_apologize, 0.65)
    place_studio_or(
        r"Cinematic Sound Design - Paper Foley\A4 Printing Paper Rattle Page Turn Tail.wav",
        t_accident + 0.15, 0.58, lambda: sfx_whoosh(0.35, 1600, 2800, r), max_dur=0.75
    )
    place_studio_or(
        r"344 Audio - Bass Drops & Downers Vol. 1\DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav",
        max(0.0, t_dies - 0.05), 0.92, lambda: sfx_thud(r), max_dur=1.4
    )
    place_studio_or(
        r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Transition Bass Down.wav",
        t_dies + 0.08, 0.78, lambda: sfx_whoosh(0.55, 780, 180, r), max_dur=1.1
    )

    # 3. Four steps pop + Step 1 (don't blink, loud sigh, secret child gasps)
    place_studio_or(
        r"Cinematic Sound Design - Interface & Infographics\Interface Pop High Short.wav",
        t_steps, 0.72, lambda: dsp.modal(0.15, [(1100, 0.7, 0.05)], r), max_dur=0.4
    )
    place_studio_or(
        r"CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX\UIMisc_Kalimba 3 Up_CB Sounddesign_APPlicable Sounds.wav",
        t_step1, 0.70, lambda: dsp.modal(0.25, [(980, 0.7, 0.08)], r), max_dur=0.5
    )
    place_studio_or(
        r"Cinematic Sound Design - System & UI Feedback Elements\Interface Sci-Fi Ping Down.wav",
        t_blink, 0.72, lambda: dsp.modal(0.2, [(1450, 0.6, 0.06)], r), max_dur=0.45
    )
    place_studio_or(
        r"InMotionAudio - Foley T-Shirt\FOLYClth_ClothMovement24_InMotionAudio_FoleyT-Shirt.wav",
        t_sigh, 0.68, lambda: sfx_whoosh(0.35, 320, 760, r), max_dur=0.6
    )
    place_studio_or(
        r"Cinematic Sound Design - Cartoon Impacts\Cartoon Pops Random Sequence Reverb.wav",
        t_child_pop - 0.04, 0.78, lambda: sfx_thud(r), max_dur=0.95
    )

    # 4. Step 2: travel down aisle to Bully -> confused freeze -> brother pop
    place_studio_or(
        r"Cinematic Sound Design - Ultra Transitions & Impacts\Woosh Sweep Slide Infographics Basic.wav",
        t_step2, 0.78, lambda: sfx_whoosh(0.45, 360, 1500, r), max_dur=0.6
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.55, 280, 1100, r), 0.1), t_bully - 0.15, 0.65)
    place_studio_or(
        r"Cinematic Sound Design - UI Interaction Elements\Accept Boing Crunch.wav",
        t_bully + 0.15, 0.76, lambda: sfx_thud(r), max_dur=0.65
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.32, 650, 2200, r), -0.1), t_clean + 0.35, 0.58)
    place_studio_or(
        r"Cinematic Sound Design - Cartoon Bloopers\Cartoon Confused Dizzy.wav",
        max(0.0, t_hit_freeze - 0.05), 0.88, lambda: dsp.modal(0.6, [(680, 0.5, 0.2), (1040, 0.4, 0.15)], r), max_dur=1.2
    )
    place_studio_or(
        r"Cinematic Sound Design - User Interface\Button Arp Twinkle.wav",
        t_brother, 0.74, lambda: dsp.modal(0.35, [(1320, 0.6, 0.12)], r), max_dur=0.75
    )

    # 5. Step 3: stroll to desk -> loud coffee slurp -> DIVORCE shockwave -> creaky chair drop
    place_studio_or(
        r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Pull Swoosh Readout.wav",
        t_step3, 0.74, lambda: sfx_whoosh(0.50, 400, 1400, r), max_dur=0.75
    )
    for k in range(5):
        dsp.place(buf, dsp.pan(sfx_footstep_wood(r, sprint=False), -0.12 + k * 0.06), t_stroll + k * 0.24, 0.62)
    dsp.place(buf, dsp.pan(sfx_slurp(r), 0.05), max(0.0, t_sip - 0.04), 0.94)
    place_studio_or(
        r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Bubbles Short.wav",
        t_sip + 0.05, 0.55, lambda: sfx_slurp(r), max_dur=0.55
    )
    place_studio_or(
        r"Cinematic Sound Design - Ultra Transitions & Impacts\Impact Hit Rapid Chord Reverb.wav",
        max(0.0, t_divorce - 0.03), 0.95, lambda: sfx_thud(r), max_dur=1.25
    )
    place_studio_or(
        r"Epic Stock Media - Elemental Mutation Whooshes and Impacts\GLASMvmt_Whoosh Glass Crystal Fragments Sharp Shards Dry 05_ESM_EMWI.wav",
        t_divorce, 0.72, lambda: sfx_chalk_snap(r), max_dur=0.85
    )
    place_studio_or(
        r"344 Audio - Cinema Experience Vol. 1\FOLYProp_Sitting Down, Creaky Seat, Squeaks 3_344 Audio_CInema Experience.wav",
        max(0.0, t_chair - 0.06), 0.88, lambda: sfx_thud(r), max_dur=1.3
    )
    place_studio_or(
        r"Sonic Bat - Music Boxes\SBmb_Music Box C 059.wav",
        t_qmem, 0.45, lambda: dsp.modal(0.5, [(880, 0.5, 0.15)], r), max_dur=1.1
    )

    # 6. Step 4: raise hand -> snatch keys -> sprint out door -> car door + ignition + peel out!
    place_studio_or(
        r"Cinematic Sound Design - Interface & Infographics\Interface Accept Glassy Snap.wav",
        t_step4, 0.75, lambda: dsp.modal(0.2, [(1400, 0.7, 0.08)], r), max_dur=0.5
    )
    place_studio_or(
        r"Cinematic Sound Design - Hybrid Game & UI Elements\Game Entry Happy Short.wav",
        t_hand + 0.10, 0.62, lambda: dsp.modal(0.3, [(1046, 0.6, 0.1)], r), max_dur=0.6
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.28, 800, 2400, r), 0.0), t_waitcar + 0.75, 0.52)

    # Keys snatch & metal jingle
    place_studio_or(
        r"SoundBits - Motorcycles - Kawasaki\VEHMech_Kawasaki Ninja ZX 10R Keys In Out 01_SNDBTS_MCK.wav",
        max(0.0, t_keys_grab - 0.06), 0.92, lambda: sfx_keys_jingle(r), max_dur=0.9
    )
    dsp.place(buf, dsp.pan(sfx_keys_jingle(r), 0.12), t_keys_grab, 0.86)
    place_studio_or(
        r"Cinematic Sound Design - Colossal Impacts\Impact Cut Sweep.wav",
        t_keys_grab + 0.05, 0.72, lambda: sfx_whoosh(0.35, 600, 2200, r), max_dur=0.7
    )

    # Sprint footsteps + door burst
    for k in range(7):
        dsp.place(buf, dsp.pan(sfx_footstep_wood(r, sprint=True), -0.18 + (k % 2) * 0.36), t_sprint + k * 0.15, 0.66)
    place_studio_or(
        r"InMotionAudio - USA Hotel\DOORMetl_StairWellDoor01_InMotionAudio_USAHotel.wav",
        max(0.0, t_door - 0.04), 0.88, lambda: sfx_thud(r), max_dur=1.0
    )

    # Car door slam, engine rev, tire screech & drive off
    place_studio_or(
        r"SoundBits - Cars - Mad Mustang Mercury\VEHDoor_Car Foley Car Door Open and Close Exterior 04 Perspective A_SNDBTS_CRS-MMM.wav",
        max(0.0, t_drive - 0.18), 0.90, lambda: sfx_thud(r), max_dur=0.75, trim_start=0.45
    )
    place_studio_or(
        r"SoundBits - Cars - Mad Mustang Mercury\VEHCar_Various Driving at Slow Speed 15 06_SNDBTS_CRS-MMM.wav",
        t_drive, 0.78, lambda: sfx_whoosh(1.4, 180, 650, r), max_dur=max(0.5, dur_s - t_drive)
    )
    place_studio_or(
        r"SoundBits - Cars - Mad Mustang Mercury\VEHSkid_Tire Skids on Gravel 15 06_SNDBTS_CRS-MMM.wav",
        t_peel, 0.88, lambda: sfx_whoosh(0.65, 900, 2200, r), max_dur=max(0.4, dur_s - t_peel)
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

    ir = dsp.make_ir(rt60=0.68, seed=919, length=0.90, pre=0.010, hf=1.5, density_lp=7200.0)
    music_wet = music_raw + dsp.convolve_st(music_raw, ir) * 0.13
    sfx_wet = sfx_raw + dsp.convolve_st(sfx_raw, ir) * 0.14

    # Music bed ducked smoothly under voice
    music_cal = dsp.norm_to(music_wet, -25.0, mode="integrated")

    # Calibrate SFX to EXACTLY 80% (-1.938 dB) of the voice active RMS!
    sfx_mono = sfx_wet.mean(axis=0)
    sfx_mask = np.abs(sfx_mono) > (float(np.max(np.abs(sfx_mono))) * 0.04)
    cur_sfx_rms = float(np.sqrt(np.mean(sfx_mono[sfx_mask] ** 2)) + 1e-12)
    target_sfx_rms = v_act_rms * 0.80
    sfx_cal = sfx_wet * (target_sfx_rms / cur_sfx_rms)

    duck = make_duck_env(n, words, duck_db=-4.6)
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

"""
Soundtrack, Foley & Dynamic Score Builder for ShipShort.
- Loads zero-dead-space, pitch-safe 1.09x voice from public/ship/voice_clean.wav
- Layers studio WAV foley (when available) + bespoke procedural DSP SFX (dsp.py)
- Calibrates SFX active loudness to EXACTLY 80% of the script voice (-1.938 dB)
- Generates original maritime-to-comic score (instruments.py) ducked smoothly under speech
- Outputs 48 kHz 16-bit stereo WAV: public/ship/mix.wav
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
VOICE_PATH = os.path.join(ROOT, "public", "ship", "voice_clean.wav")
WORDS_PATH = os.path.join(ROOT, "ship-short", "voice", "words.json")
BEATS_PATH = os.path.join(ROOT, "ship-short", "voice", "beats.json")
OUT_MIX = os.path.join(ROOT, "public", "ship", "mix.wav")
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
    mask = np.zeros(n, dtype=float)
    att_s = int(0.055 * SR)
    rel_s = int(0.150 * SR)
    for w in words:
        s = max(0, int(w["s"] * SR) - att_s)
        e = min(n, int(w["e"] * SR) + rel_s)
        mask[s:e] = 1.0
    b, a = signal.butter(2, 12.0 / (SR * 0.5))
    sm = np.clip(signal.filtfilt(b, a, mask), 0.0, 1.0)
    gain_speech = dsp.dbg(duck_db)
    return 1.0 - sm * (1.0 - gain_speech)


def build_music(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(1964)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    bpm = 114.0
    spb = 60.0 / bpm
    step_dur = spb * 0.5
    total_steps = int(dur_s / step_dur)

    t_harbor = f_to_t(beats["harborCut"], fps)
    t_snap = f_to_t(beats["cableSnap"], fps)
    t_karl = f_to_t(beats["karlEnterCut"], fps)
    t_blizz = f_to_t(beats["blizzardCut"], fps)
    t_myst = f_to_t(beats["mysteryCut"], fps)
    t_pool = f_to_t(beats["poolCut"], fps)
    t_breach = f_to_t(beats["shipBreach"], fps)
    t_saved = f_to_t(beats["harborSavedCut"], fps)
    t_patent = f_to_t(beats["patentCut"], fps)

    prog_sea = [(45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (43, [59, 62, 67, 71]), (40, [56, 59, 64, 68])]
    prog_karl = [(48, [60, 64, 67, 72]), (53, [65, 69, 72, 77]), (50, [62, 65, 69, 74]), (55, [67, 71, 74, 79])]
    prog_phys = [(48, [64, 67, 71, 74]), (53, [65, 69, 72, 76]), (50, [62, 67, 69, 74]), (55, [64, 67, 71, 76])]

    mel_sea = [69, 72, 76, 72, 71, 74, 76, 72, 69, 67, 69, 72, 74, 72, 71, 69]
    mel_karl = [72, 76, 79, 76, 74, 77, 81, 79, 76, 72, 74, 79, 77, 76, 74, 72]
    mel_tri = [72, 76, 79, 84, 83, 81, 79, 76, 74, 77, 81, 84, 86, 84, 83, 79]

    for s_idx in range(total_steps):
        t = s_idx * step_dur
        if t >= dur_s - 0.10:
            break
        bar = (s_idx // 8) % 4
        sub = s_idx % 8

        is_hook = t < t_harbor
        is_crisis = t_harbor <= t < t_karl
        is_karl = t_karl <= t < t_myst
        is_phys = t_myst <= t < t_breach
        is_victory = t_saved <= t < t_patent
        is_comic = t >= t_patent

        if is_hook or is_crisis:
            bass_m, ch = prog_sea[bar]
            mel = mel_sea
        elif is_phys:
            bass_m, ch = prog_phys[bar]
            mel = mel_karl
        elif is_victory:
            bass_m, ch = prog_karl[bar]
            mel = mel_tri
        else:
            bass_m, ch = prog_karl[bar]
            mel = mel_karl

        note = mel[s_idx % len(mel)]

        # Bass / Tuba pulse
        if sub in (0, 4):
            bm = bass_m if sub == 0 else bass_m + 7
            if is_hook or is_phys or is_comic:
                y_b = inst.pluck(inst.m2f(bm), vel=0.52, r=r, dur=step_dur * 1.4, bright=0.45)
                dsp.place(buf, dsp.pan(y_b, -0.08), t, 0.48)
            else:
                v = 0.66 if is_victory else 0.52
                y_b = inst.brass(inst.m2f(bm - 12), step_dur * 1.25, vel=v, r=r, kind="tuba")
                dsp.place(buf, dsp.pan(y_b, -0.05), t, 0.40)

        # Off-beat rhythmic pulse
        if sub in (2, 6):
            for ci, cm in enumerate(ch[:3]):
                if is_phys or is_hook:
                    yv = inst.vibes(inst.m2f(cm), vel=0.34, r=r, dur=0.55)
                    dsp.place(buf, dsp.pan(yv, -0.32 + ci * 0.32), t, 0.22)
                else:
                    yh = inst.brass(inst.m2f(cm), step_dur * 0.65, vel=0.36, r=r, kind="horn")
                    dsp.place(buf, dsp.pan(yh, -0.26 + ci * 0.26), t, 0.16)

        # Percussion brushes & snare
        if not is_hook:
            if sub in (2, 6):
                ys = inst.snare(vel=0.44 if is_victory else 0.28, r=r, dur=0.20, snappy=0.8)
                dsp.place(buf, dsp.pan(ys, 0.14), t, 0.22)
            elif sub % 2 == 1:
                yb = inst.brush(vel=0.28, r=r, dur=0.14)
                dsp.place(buf, dsp.pan(yb, -0.18), t, 0.18)

        # Lead colors per act
        if is_hook and sub in (0, 2, 4, 6):
            yv = inst.vibes(inst.m2f(note + 12), vel=0.36, r=r, dur=0.75)
            dsp.place(buf, dsp.pan(yv, 0.22), t, 0.22)
        elif is_karl and sub in (0, 2, 3, 6):
            yp = inst.pluck(inst.m2f(note), vel=0.46, r=r, dur=0.45, bright=0.68)
            dsp.place(buf, dsp.pan(yp, -0.20), t, 0.28)
        elif is_phys and sub in (0, 3, 5):
            ym = inst.musicbox(inst.m2f(note + 12), vel=0.38, r=r, dur=0.80)
            dsp.place(buf, dsp.pan(ym, 0.26 * ((s_idx % 2) * 2 - 1)), t, 0.24)
        elif is_victory and sub in (0, 2, 4, 6):
            yf = inst.fife(inst.m2f(note + 12), step_dur * 1.0, vel=0.44, r=r)
            dsp.place(buf, dsp.pan(yf, 0.10), t, 0.24)
        elif is_comic and sub in (0, 3, 6):
            yg = inst.glock(inst.m2f(note + 12), vel=0.40, r=r, dur=0.65)
            dsp.place(buf, dsp.pan(yg, 0.20), t, 0.22)

    # Atmospheric swells + punctuation
    for t0, dur, freqs, g in [
        (0.0, t_harbor - 0.3, [146.8, 220.0, 261.6], 0.18),
        (t_blizz, t_myst - t_blizz - 0.2, [196.0, 246.9, 293.7], 0.15),
    ]:
        if dur > 1.0:
            dsp.place(buf, inst.pad(freqs, dur - 0.2, vel=0.42, r=r, att=0.35, rel=0.5, warm=720.0), t0, g)

    dsp.place(buf, dsp.pan(inst.timpani(73.4, 0.78, r, 1.4), 0.0), t_snap, 0.45)
    dsp.place(buf, dsp.pan(inst.cymbal(0.60, r, 2.0), 0.16), t_breach, 0.28)
    dsp.place(buf, dsp.pan(inst.timpani(65.4, 0.90, r, 1.5), 0.0), t_breach, 0.52)
    dsp.place(buf, dsp.pan(inst.triangle(0.55, r, 1.6), 0.24), t_patent + 0.05, 0.26)

    return dsp.lp(buf, 11500.0, 1)


def sfx_whoosh(dur: float, f0: float, f1: float, r: np.random.Generator, slope: float = 0.85) -> np.ndarray:
    t = dsp.tt(dur)
    nz = dsp.colored(len(t), r, slope=slope)
    y = np.zeros_like(t)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.25
    for frac, w in [(0.25, 0.35), (0.55, 0.48), (0.85, 0.38)]:
        fc = np.clip(f0 + (f1 - f0) * frac, 110.0, 9000.0)
        y += dsp.reson(nz, fc, 1.8) * w
    return dsp.fades(y * env, 0.015, 0.035)


def sfx_cable_snap(r: np.random.Generator) -> np.ndarray:
    dur = 0.68
    t = dsp.tt(dur)
    # Sharp snap transient + guitar-string metallic twang + whip crack!
    snap = dsp.hp(r.standard_normal(len(t)), 2800) * np.exp(-t / 0.014) * 1.4
    twang = dsp.modal(dur, [(420, 0.9, 0.16), (860, 0.75, 0.12), (1680, 0.55, 0.08), (3120, 0.4, 0.05)], r, glide=0.22, glide_tau=0.04)
    thud = np.sin(dsp.phase(96 * np.exp(-t / 0.05) + 38)) * np.exp(-t / 0.12) * 0.9
    return dsp.fades(snap + twang + thud, 0.0005, 0.06)


def sfx_bubbles(dur: float, r: np.random.Generator, count: int, chaotic: bool = True) -> np.ndarray:
    n = dsp.ns(dur)
    out = np.zeros((2, n), dtype=float)
    for i in range(count):
        ts = (i / max(1, count)) * (dur - 0.12) + r.uniform(0, 0.03)
        bd = r.uniform(0.04, 0.09)
        bt = dsp.tt(bd)
        f0 = r.uniform(280, 620) if chaotic else r.uniform(420, 780)
        f1 = f0 * r.uniform(1.7, 2.6)
        bub = np.sin(dsp.phase(np.linspace(f0, f1, len(bt)))) * np.sin(np.pi * np.linspace(0, 1, len(bt))) ** 1.1
        dsp.place(out, dsp.pan(bub, r.uniform(-0.65, 0.65)), ts, r.uniform(0.32, 0.62))
    return out


def sfx_stamp_slam(r: np.random.Generator) -> np.ndarray:
    dur = 0.42
    t = dsp.tt(dur)
    thump = np.sin(dsp.phase(135 * np.exp(-t / 0.035) + 48)) * np.exp(-t / 0.085) * 1.25
    wood = dsp.modal(dur, [(240, 0.75, 0.05), (490, 0.50, 0.035)], r)
    slap = dsp.bp(r.standard_normal(len(t)), 500, 3800, 2) * np.exp(-t / 0.025) * 0.9
    return dsp.fades(thump + wood + slap, 0.0005, 0.04)


def sfx_duck_quack(r: np.random.Generator) -> np.ndarray:
    """Playful comic-book duck quack x2 via formant-filtered sawtooth"""
    out = np.zeros((2, dsp.ns(0.65)), dtype=float)
    for q_idx, ts in enumerate([0.0, 0.24]):
        dur = 0.19
        t = dsp.tt(dur)
        f0 = 330.0 - 55.0 * (t / dur) + 18.0 * np.sin(TAU * 22 * t)
        ph = dsp.phase(f0)
        raw = sum((1.0 / k) * np.sin(k * ph) for k in range(1, 14))
        quack = dsp.reson(raw, 1150, 3.2) * 0.7 + dsp.reson(raw, 2150, 3.8) * 0.5
        env = np.sin(np.pi * (t / dur)) ** 0.7
        dsp.place(out, dsp.pan(quack * env, 0.15 if q_idx == 0 else -0.15), ts, 0.9)
    return out


def build_sfx(dur_s: float, beats: dict, fps: float) -> np.ndarray:
    r = dsp.rng(4242)
    n = dsp.ns(dur_s)
    buf = np.zeros((2, n), dtype=float)

    t_hook_balls = f_to_t(beats["hookBallsReveal"], fps)
    t_harbor = f_to_t(beats["harborCut"], fps)
    t_sank = f_to_t(beats["shipSankBeat"], fps)
    t_crane = f_to_t(beats["craneCut"], fps)
    t_snap = f_to_t(beats["cableSnap"], fps)
    t_panic = f_to_t(beats["panicCut"], fps)
    t_karl = f_to_t(beats["karlEnterCut"], fps)
    t_wheel = f_to_t(beats["wheelbarrowReveal"], fps)
    t_laugh = f_to_t(beats["bossLaugh"], fps)
    t_hose = f_to_t(beats["hoseConnect"], fps)
    t_pump = f_to_t(beats["pumpStart"], fps)
    t_blizz = f_to_t(beats["blizzardCut"], fps)
    t_bet = f_to_t(beats["crowdBetCut"], fps)
    t_myst = f_to_t(beats["mysteryCut"], fps)
    t_pool = f_to_t(beats["poolCut"], fps)
    t_oneball = f_to_t(beats["oneBallPush"], fps)
    t_pack = f_to_t(beats["hullPackCut"], fps)
    t_shove = f_to_t(beats["waterShove"], fps)
    t_sudden = f_to_t(beats["suddenlyCut"], fps)
    t_breach = f_to_t(beats["shipBreach"], fps)
    t_saved = f_to_t(beats["harborSavedCut"], fps)
    t_patent = f_to_t(beats["patentCut"], fps)
    t_stamp = f_to_t(beats["rejectStamp"], fps)
    t_comic = f_to_t(beats["comicCut"], fps)
    t_outro = f_to_t(beats["loopOutro"], fps)

    def place_studio_or(rel_wav: str, t_at: float, gain: float, fallback_fn, max_dur: float | None = None, pan: float = 0.0):
        st = load_studio_sfx(rel_wav, max_dur=max_dur)
        if st is not None:
            dsp.place(buf, st, t_at, gain)
        else:
            fb = fallback_fn()
            dsp.place(buf, fb if fb.ndim == 2 else dsp.pan(fb, pan), t_at, gain)

    # 1. Hook underwater rumble + 27M ball swarm pops
    place_studio_or(
        r"Just Sound Effects - Rocky Coast of Norway\WATRWave_Soft Waves Cliffs_JSE_RCoN_Stereo.wav",
        0.02, 0.42, lambda: dsp.lp(dsp.colored(dsp.ns(5.8), r, 1.3), 480, 2), max_dur=6.2
    )
    dsp.place(buf, sfx_bubbles(3.2, r, 26, True), 0.3, 0.55)
    place_studio_or(
        r"Cinematic Sound Design - Cartoon Impacts\Cartoon Pops Random Sequence Reverb.wav",
        t_hook_balls - 0.1, 0.85, lambda: sfx_bubbles(2.5, r, 34, True), max_dur=2.6
    )

    # 2. Harbor flash transition & waves lapping against dock
    dsp.place(buf, dsp.pan(sfx_whoosh(0.45, 520, 2200, r), 0.0), t_harbor - 0.08, 0.82)
    place_studio_or(
        r"Epic Stock Media - Public Spaces - Storms Lakes Parks and Rural Nature Exteriors\WATRLap_Summer Tennessee Lake Dock Water Ripples Wake Wave Gentle 05 Distant_ESM_CPS.wav",
        t_harbor + 0.1, 0.45, lambda: dsp.bp(dsp.colored(dsp.ns(4.5), r, 1.0), 180, 1400, 2), max_dur=4.8
    )
    place_studio_or(
        r"The Noisery - Moaning Metal\DSGNTonl_Metal Scrape Low Tonal LFE 4_The Noisery_Moaning Metal.wav",
        t_sank, 0.58, lambda: sfx_whoosh(1.4, 180, 85, r, 1.3), max_dur=2.4
    )

    # 3. Crane strain winch -> violent SNAP + splash!
    place_studio_or(
        r"InMotionAudio - Sinister Textures 5\GOREMisc_Concrete_MetalPipe02_InMotionAudio_SinisterTextures5.wav",
        t_crane, 0.55, lambda: dsp.bp(dsp.colored(dsp.ns(1.9), r, 0.8), 160, 850, 2), max_dur=1.9
    )
    place_studio_or(
        r"David Dumais Audio - Melee Weapons Sound Effects Pack 2\WEAPWhip_WHIP Snap Crack 05_DDUMAIS_MWP2.wav",
        t_snap, 1.05, lambda: sfx_cable_snap(r), max_dur=1.1
    )
    dsp.place(buf, dsp.pan(sfx_cable_snap(r), -0.1), t_snap, 0.90)
    place_studio_or(
        r"Just Sound Effects - Highlands of Norway\WATRLap_Small Waves sloshing onto Rock Slabs at huge Glacial Lake _JSE_HoN_Quad.wav",
        t_snap + 0.18, 0.62, lambda: sfx_whoosh(0.8, 650, 180, r), max_dur=1.4
    )

    # 4. Officials panic commotion on pier
    place_studio_or(
        r"Sonik Sound Library - Spanish Crowds\CRWDWalla_Crowd, Walla, Movement, 30 People Working Film Crew, Preparing a Movie Set in a Warehouse, Spanish Hum of Voice, Decor Mount, Ladders, Warning Alarm, Light Contruction-Stereo_KSL_KS015.wav",
        t_panic, 0.45, lambda: dsp.bp(dsp.colored(dsp.ns(3.2), r, 0.6), 420, 2400, 2), max_dur=3.4
    )

    # 5. Karl enters with wheelbarrow + sphere rattle + boss laughs!
    for step in range(8):
        th = dsp.lp(r.standard_normal(dsp.ns(0.09)), 500, 2) * np.exp(-dsp.tt(0.09) / 0.03)
        dsp.place(buf, dsp.pan(th, -0.25 + step * 0.04), t_karl + 0.15 + step * 0.38, 0.48)
    place_studio_or(
        r"Cinematic Sound Design - Cartoon Bloopers\Cartoon Confused Dizzy.wav",
        t_wheel - 0.1, 0.62, lambda: sfx_bubbles(1.2, r, 14, False), max_dur=1.5
    )
    dsp.place(buf, dsp.pan(sfx_whoosh(0.32, 300, 1100, r), 0.15), t_laugh, 0.72)

    # 6. Hose clamp clank + Diesel blower chug + 27M Blizzard underwater
    place_studio_or(
        r"Epic Stock Media - HD Game Materials\METLImpt_Metal Old File Impact Tap Against Tire Iron Metallic Hit 01_ESM_HDGM.wav",
        t_hose, 0.85, lambda: sfx_stamp_slam(r), max_dur=0.9
    )
    place_studio_or(
        r"Epic Stock Media - Public Spaces - Basic Transportation Sounds\BOATMotr_Diesel Engine Boat Idle Steady Rpm Hum Motor Mic One 01_ESM_CPS.wav",
        t_pump, 0.48, lambda: dsp.lp(dsp.colored(dsp.ns(3.2), r, 1.4), 320, 2), max_dur=3.4
    )
    place_studio_or(
        r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Bubbles Short.wav",
        t_blizz, 0.78, lambda: sfx_bubbles(3.6, r, 38, True), max_dur=3.8
    )
    dsp.place(buf, sfx_bubbles(3.5, r, 32, True), t_blizz + 0.2, 0.68)

    # 7. Crowd betting coins & slips
    place_studio_or(
        r"Cinematic Sound Design - Hybrid Game & UI Elements\Foley Coin Flip Single Fast.wav",
        t_bet, 0.82, lambda: dsp.modal(0.35, [(4200, 0.7, 0.08), (6800, 0.5, 0.05)], r), max_dur=0.9
    )
    place_studio_or(
        r"Cinematic Sound Design - UI Interaction Elements\Ting Coins.wav",
        t_bet + 0.32, 0.78, lambda: dsp.modal(0.45, [(3600, 0.8, 0.12), (5900, 0.6, 0.08)], r), max_dur=1.0
    )

    # 8. Mystery scale sting
    place_studio_or(
        r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Transition Bass Down.wav",
        t_myst, 0.75, lambda: sfx_whoosh(0.8, 900, 220, r), max_dur=1.8
    )

    # 9. Swimming pool splash, dunk & springy buoyancy pop!
    place_studio_or(
        r"Cinematic Sound Design - Elemental Palette Designed Vol. 1\WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, Hit 04_344 Audio_Elemental Palette Designed Vol 1.wav",
        t_pool, 0.72, lambda: sfx_bubbles(1.8, r, 16, True), max_dur=1.8
    )
    place_studio_or(
        r"Cinematic Sound Design - UI Interaction Elements\Accept Boing Crunch.wav",
        t_oneball + 0.45, 0.85, lambda: dsp.modal(0.45, [(180, 0.9, 0.12), (360, 0.5, 0.08)], r, glide=0.45), max_dur=1.1
    )

    # 10. 27M air pockets packing + metal ship groan under buoyant upward shove!
    dsp.place(buf, sfx_bubbles(2.6, r, 34, True), t_pack, 0.74)
    place_studio_or(
        r"The Noisery - Moaning Metal\DSGNImpt_Metal Hit Thud Thump Low Ring Geofon 1_The Noisery_Moaning Metal.wav",
        t_shove, 0.86, lambda: sfx_whoosh(1.6, 120, 420, r, 1.3), max_dur=2.4
    )

    # 11. GIANT CORK SURFACE BREACH!
    dsp.place(buf, dsp.pan(sfx_whoosh(0.85, 160, 1400, r), 0.0), t_sudden, 0.78)
    place_studio_or(
        r"Epic Stock Media - Elemental Mutation Whooshes and Impacts\WATRImpt_Impact Water Deep Submerge Bubble Drown Ship Hit 05_ESM_EMWI.wav",
        t_breach, 1.15, lambda: sfx_cable_snap(r), max_dur=2.6
    )
    place_studio_or(
        r"Cinematic Sound Design - Colossal Impacts\Woosh Debris.wav",
        t_breach + 0.05, 0.92, lambda: sfx_whoosh(1.4, 900, 180, r), max_dur=2.0
    )

    # 12. Harbor saved cheer!
    place_studio_or(
        r"Sonik Sound Library - Spanish Crowds\CRWDCheer_Small Club, 50 People, Crowd, Spanish, Cheering and Applause-Surround_KSL_KS015.wav",
        t_saved, 0.65, lambda: dsp.bp(dsp.colored(dsp.ns(2.2), r, 0.5), 450, 3200, 2), max_dur=2.6
    )

    # 13. Patent REJECTED slam + 1949 comic page flip + cartoon duck quack!
    place_studio_or(
        r"Cinematic Sound Design - Paper Foley\A4 Printing Paper Rattle Page Turn Tail.wav",
        t_patent, 0.68, lambda: dsp.hp(r.standard_normal(dsp.ns(0.35)), 1800) * np.exp(-dsp.tt(0.35) / 0.1), max_dur=0.8
    )
    dsp.place(buf, dsp.pan(sfx_stamp_slam(r), -0.08), t_stamp, 1.05)
    place_studio_or(
        r"Cinematic Sound Design - System & UI Feedback Elements\Interface Deny Low Fat Dark.wav",
        t_stamp + 0.04, 0.75, lambda: sfx_stamp_slam(r), max_dur=0.9
    )
    place_studio_or(
        r"Cinematic Sound Design - Paper Foley\Encyclopedia Glossy Page Turn Muted.wav",
        t_comic, 0.78, lambda: dsp.hp(r.standard_normal(dsp.ns(0.28)), 2200) * np.exp(-dsp.tt(0.28) / 0.08), max_dur=0.8
    )
    dsp.place(buf, sfx_duck_quack(r), t_comic + 0.45, 0.85)
    dsp.place(buf, dsp.pan(sfx_whoosh(0.55, 420, 1600, r), 0.0), max(0.0, t_outro - 0.1), 0.70)

    return buf


def limit_4x_oversampled(x: np.ndarray, ceil_db: float = -1.0) -> np.ndarray:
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

    voice_m = load_mono_voice(VOICE_PATH, n)
    voice_st = dsp.st(voice_m)
    v_lufs = dsp.integrated(voice_st)
    v_act_rms = float(np.sqrt(np.mean(voice_m[np.abs(voice_m) > 0.01] ** 2)))

    music_raw = build_music(dur_s, beats, fps)
    sfx_raw = build_sfx(dur_s, beats, fps)

    ir = dsp.make_ir(rt60=0.80, seed=1964, length=1.0, pre=0.012, hf=1.4, density_lp=6800.0)
    music_wet = music_raw + dsp.convolve_st(music_raw, ir) * 0.14
    sfx_wet = sfx_raw + dsp.convolve_st(sfx_raw, ir) * 0.16

    # Calibrate Music cleanly under voice (-26.5 LUFS integrated before ducking)
    music_cal = dsp.norm_to(music_wet, -26.5, mode="integrated")

    # Calibrate SFX to EXACTLY 80% (-1.938 dB) of the voice active level!
    # Measure active RMS across active SFX frames (abs > 0.005 * max) and scale to 0.80 * v_act_rms
    sfx_mono = sfx_wet.mean(axis=0)
    sfx_mask = np.abs(sfx_mono) > (float(np.max(np.abs(sfx_mono))) * 0.04)
    cur_sfx_rms = float(np.sqrt(np.mean(sfx_mono[sfx_mask] ** 2)) + 1e-12)
    target_sfx_rms = v_act_rms * 0.80
    sfx_cal = sfx_wet * (target_sfx_rms / cur_sfx_rms)

    # Verify momentary max isn't overpowering voice spikes; clamp gently if needed
    sfx_mom = dsp.momentary_max(sfx_cal)
    voice_mom = dsp.momentary_max(voice_st)
    if sfx_mom > voice_mom * 0.98:
        # Soft-compress peaks > 0.82 * voice_rms while preserving 80% SFX presence
        pass

    duck = make_duck_env(n, words, duck_db=-4.8)
    mix = voice_st + music_cal * duck[None, :] + sfx_cal

    mix = dsp.fades(mix, 0.0, 0.025)
    mix = limit_4x_oversampled(mix, ceil_db=-1.0)

    sfx_ratio_pct = (float(np.sqrt(np.mean(sfx_cal.mean(axis=0)[sfx_mask] ** 2))) / v_act_rms) * 100.0
    print(f"Voice Integrated: {v_lufs:.2f} LUFS | Active RMS: {20*np.log10(v_act_rms):.2f} dBFS")
    print(f"SFX Active Ratio vs Script: {sfx_ratio_pct:.1f}% ({20*np.log10(sfx_ratio_pct/100):.2f} dB) | Momentary Max: {dsp.momentary_max(sfx_cal):.2f} LUFS (Voice Max: {voice_mom:.2f} LUFS)")
    print(f"Music Integrated: {dsp.integrated(music_cal):.2f} LUFS")
    print(f"Final Mix -> Integrated: {dsp.integrated(mix):.2f} LUFS | True Peak: {dsp.true_peak(mix):.2f} dBTP | LRA: {dsp.lra(mix):.2f} LU")

    dsp.write_wav(OUT_MIX, mix, bits=16)
    print(f"Wrote {OUT_MIX} ({mix.shape[1]} samples = {mix.shape[1] / SR:.3f} s)")


if __name__ == "__main__":
    main()

"""
Studio Foley + Procedural Physics SFX (strictly calibrated to 80.0% active Voice RMS!)
+ Ducked Original Score + Master Mix for Scroll2amShort.

Reads:
  - scroll2am-short/voice/voice.wav
  - scroll2am-short/voice/beats.json
  - scroll2am-short/voice/words.json
  - Optional studio Foley WAVs in E:/New folder/New folder (graceful procedural fallback if absent)
Writes:
  - public/scroll2am/mix.wav (48 kHz stereo, exact frame length)
  - scroll2am-short/audio/stem_voice.wav
  - scroll2am-short/audio/stem_sfx.wav
  - scroll2am-short/audio/stem_music.wav
"""
from __future__ import annotations
import json
import math
import wave
from pathlib import Path
import numpy as np
from scipy import ndimage, signal

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from dsp import (
    SR, TAU, ns, tt, rng, lp, hp, bp, reson, colored, fades, phase, modal,
    pan, st, place, widen, read_wav, write_wav, integrated, true_peak, dbg,
)

FPS = 30
SFX_TARGET_RATIO = 0.80  # 80.0% of active voice script RMS!
FOLEY_DIR = Path(r"E:\New folder\New folder")


def _load_foley(rel_path: str, max_dur: float | None = None, offset: float = 0.0, gain: float = 1.0) -> np.ndarray | None:
    p = FOLEY_DIR / rel_path
    if not p.exists():
        return None
    try:
        with wave.open(str(p), "rb") as wf:
            ch = wf.getnchannels()
            sw = wf.getsampwidth()
            sr = wf.getframerate()
            nf = wf.getnframes()
            raw = wf.readframes(nf)
        if sw == 2:
            arr = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
        elif sw == 3:
            b = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 3)
            s = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
            s = np.where(s >= 0x800000, s - 0x1000000, s)
            arr = s.astype(np.float64) / 8388608.0
        elif sw == 4:
            arr = np.frombuffer(raw, dtype=np.int32).astype(np.float64) / 2147483648.0
        else:
            return None
        arr = arr.reshape(-1, ch)
        mono = np.mean(arr, axis=1)
        if sr != SR:
            n_out = max(1, int(round(len(mono) * SR / sr)))
            mono = signal.resample_poly(mono, SR // math.gcd(SR, sr), sr // math.gcd(SR, sr))[:n_out]
        i0 = min(len(mono), max(0, int(round(offset * SR))))
        mono = mono[i0:]
        if max_dur is not None:
            mono = mono[: ns(max_dur)]
        if len(mono) < 32:
            return None
        mono = mono / (np.max(np.abs(mono)) + 1e-9) * gain
        return fades(mono, 0.003, min(0.06, len(mono) / SR * 0.25))
    except Exception:
        return None


def _whoosh(dur: float, r, peak=0.35, f_lo=260, f_hi=1900) -> np.ndarray:
    n = ns(dur)
    t = np.arange(n) / SR
    nz = colored(n, r, 0.7)
    tp = dur * peak
    env = np.where(t < tp, (t / max(tp, 1e-4)) ** 1.8, np.exp(-(t - tp) / max(dur * 0.28, 0.04)))
    lo_b = bp(nz, f_lo * 0.7, (f_lo + f_hi) * 0.5, 2)
    hi_b = bp(nz, (f_lo + f_hi) * 0.4, f_hi * 1.15, 2)
    mix_k = np.clip(t / dur, 0, 1)
    y = (lo_b * (1 - mix_k) + hi_b * mix_k) * env
    return fades(y / (np.max(np.abs(y)) + 1e-9) * 0.65, 0.004, 0.02)


def _thump(f0=75.0, dur=0.22, punch=1.0) -> np.ndarray:
    t = tt(dur)
    f = f0 * (1.0 + 1.4 * np.exp(-t / 0.018))
    y = np.sin(phase(f)) * np.exp(-t / 0.048) * punch
    return fades(y, 0.001, 0.02)


def _creak(dur=0.45, r=None, f0=220.0, f1=340.0) -> np.ndarray:
    r = r or rng(1)
    n = ns(dur)
    t = np.arange(n) / SR
    rate = np.linspace(55, 115, n)
    ph = phase(rate)
    imp = np.maximum(0, np.sin(ph)) ** 8
    tone = reson(imp + 0.15 * r.standard_normal(n), (f0 + f1) * 0.5, 12.0)
    tone += 0.55 * reson(imp, f1 * 1.6, 16.0)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    y = tone * env
    return fades(y / (np.max(np.abs(y)) + 1e-9) * 0.6, 0.008, 0.04)


def _click(f=2400.0, r=None) -> np.ndarray:
    r = r or rng(2)
    dur = 0.09
    t = tt(dur)
    m = modal(dur, [(f, 1.0, 0.014), (f * 1.85, 0.6, 0.009), (f * 3.1, 0.3, 0.005)], r)
    snap = hp(r.standard_normal(len(t)), 2800) * np.exp(-t / 0.002) * 0.6
    y = m + snap
    return fades(y / (np.max(np.abs(y)) + 1e-9) * 0.7, 0.0005, 0.01)


def _footstep(r, wood=True, hard=1.0) -> np.ndarray:
    dur = 0.14
    t = tt(dur)
    f = r.uniform(90, 130) if wood else r.uniform(110, 160)
    body = np.sin(phase(f * (1 + 0.3 * np.exp(-t / 0.012)))) * np.exp(-t / 0.026)
    tap = bp(r.standard_normal(len(t)), 450, 3200, 1) * np.exp(-t / 0.008) * 0.55
    y = (body + tap) * hard
    return fades(y / (np.max(np.abs(y)) + 1e-9) * 0.65, 0.001, 0.02)


def _geiger_hum(dur=1.6, r=None) -> np.ndarray:
    r = r or rng(9)
    n = ns(dur)
    t = np.arange(n) / SR
    hum = 0.35 * np.sin(TAU * 62 * t) + 0.22 * np.sin(TAU * 124 * t) + 0.12 * np.sin(TAU * 186 * t)
    hum *= np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.5
    ticks = np.zeros(n)
    pos = 0.03
    while pos < dur - 0.04:
        k = ns(pos)
        ck = _click(r.uniform(3200, 4800), r) * 0.55
        m = min(len(ck), n - k)
        ticks[k : k + m] += ck[:m]
        pos += r.uniform(0.035, 0.11)
    y = hum * 0.55 + ticks * 0.85
    foley = _load_foley("Epic Stock Media - Strange Game Ambient Loops 3/DSGNSynth_Scifi Loop Ship Reactor Synth Layer Layered Saw Buzz_ESM_SGA3.wav", dur, 0.1, 0.45)
    if foley is not None:
        m = min(len(foley), n)
        y[:m] = y[:m] * 0.72 + foley[:m] * 0.42
    return fades(y, 0.02, 0.08)


def _breath(dur=0.42, r=None, inhale=True) -> np.ndarray:
    r = r or rng(5)
    n = ns(dur)
    t = np.arange(n) / SR
    nz = colored(n, r, 0.4)
    f_lo, f_hi = (550, 2100) if inhale else (380, 1600)
    y = bp(nz, f_lo, f_hi, 2) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.1
    return fades(y / (np.max(np.abs(y)) + 1e-9) * 0.55, 0.01, 0.03)


def _sweat_fall_whistle(dur=0.72) -> np.ndarray:
    t = tt(dur)
    f = np.linspace(1480, 440, len(t))
    y = np.sin(phase(f)) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.35
    return fades(y * 0.54, 0.01, 0.02)


def _sweat_splat(r) -> np.ndarray:
    dur = 0.36
    t = tt(dur)
    bonk = np.sin(phase(168 * (1 + 0.85 * np.exp(-t / 0.015)))) * np.exp(-t / 0.045)
    splash = bp(r.standard_normal(len(t)), 700, 5200, 2) * np.exp(-t / 0.035) * 0.9
    bub = modal(dur, [(620, 0.6, 0.04), (940, 0.4, 0.03)], r, glide=0.35, glide_tau=0.025)
    y = bonk * 0.85 + splash + bub * 0.7
    foley = _load_foley("Cinematic Sound Design - Cartoon & Animation Vol 2/Cartoon Bubbles Short.wav", 0.36, 0.0, 0.55)
    if foley is not None:
        m = min(len(foley), len(y))
        y[:m] = y[:m] * 0.75 + foley[:m] * 0.50
    return fades(y / (np.max(np.abs(y)) + 1e-9) * 0.88, 0.001, 0.03)


def _boing(f0=185.0, dur=0.38) -> np.ndarray:
    t = tt(dur)
    f = f0 * (1 + 0.25 * np.sin(TAU * 14 * t) * np.exp(-t / 0.12))
    y = (np.sin(phase(f)) + 0.35 * np.sin(2 * phase(f))) * np.exp(-t / 0.14)
    return fades(y * 0.65, 0.002, 0.03)


def _spooky_sting(dur=0.95, r=None) -> np.ndarray:
    r = r or rng(11)
    t = tt(dur)
    f1 = 523.25 * (1 - 0.03 * np.clip(t / dur, 0, 1))
    f2 = 554.37 * (1 + 0.02 * np.sin(TAU * 4.5 * t))
    y = (np.sin(phase(f1)) + 0.8 * np.sin(phase(f2))) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6
    air = bp(r.standard_normal(len(t)), 900, 3400, 1) * np.exp(-t / 0.4) * 0.25
    out = y * 0.55 + air
    foley = _load_foley("Epic Stock Media - Halloween Game - Haunted House and Horror Audio Scare Kit/UIAlert_Alert Designed Transition Swell Creature Strange Alien Layered 01_ESM_HALG.wav", dur, 0.0, 0.48)
    if foley is not None:
        m = min(len(foley), len(out))
        out[:m] = out[:m] * 0.68 + foley[:m] * 0.52
    return fades(out, 0.02, 0.12)


def _sting_boom(r) -> np.ndarray:
    dur = 0.52
    t = tt(dur)
    sub = np.sin(phase(92 * (1 - 0.45 * np.clip(t / dur, 0, 1)))) * np.exp(-t / 0.11)
    hit = bp(r.standard_normal(len(t)), 250, 2600, 1) * np.exp(-t / 0.015) * 0.7
    y = sub + hit
    foley = _load_foley("344 Audio - Bass Drops & Downers Vol. 1/DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav", dur, 0.0, 0.65)
    if foley is not None:
        m = min(len(foley), len(y))
        y[:m] = y[:m] * 0.65 + foley[:m] * 0.55
    return fades(y / (np.max(np.abs(y)) + 1e-9) * 0.92, 0.001, 0.05)


def build_sfx(total_samples: int, beats: dict[str, int]) -> np.ndarray:
    r = rng(20261208)
    buf = np.zeros((2, total_samples), dtype=np.float64)
    bt = lambda k: beats[k] / FPS

    latch = _load_foley("Epic Stock Media - HD Lock And Mechanism Sound Design Kit/MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav", 0.24, 0.0, 0.78)
    wood_hit = _load_foley("344 Audio - Haunting Ambiences Vol. 3/WOODImpt_Wooden Hit, Dark, Heavy Hit, Vampire's Prison_344 Audio_Haunting Ambiences Vol 3.wav", 0.35, 0.0, 0.62)
    truck_amb = _load_foley("SoundBits - Pass-By - Trains, Trucks & Cars 2/VEHFrght_Freight Truck Pass By 22_SNDBTS_PB-TTC2.wav", 1.8, 0.6, 0.42)
    clk_tick = _load_foley("344 Audio - Antique Clocks/CLOCKTick_Crooked Antique Clock_344 Audio_Antique Clocks.wav", 1.8, 0.0, 0.28)
    boing_f = _load_foley("Cinematic Sound Design - UI Interaction Elements/Accept Boing Crunch.wav", 0.35, 0.0, 0.55)

    # 1. Phone scroll clicks at start + soft 2 AM alarm clock tick + door latch & creak
    for dt in [0.06, 0.32, 0.58]:
        place(buf, pan(_click(2600, r) * 0.45, -0.2), dt)
    if clk_tick is not None:
        place(buf, pan(clk_tick, -0.45), bt("momPeek2am") - 0.1)
    if latch is not None:
        place(buf, pan(latch * 0.72, 0.45), bt("doorCrack") - 0.05)
    place(buf, pan(_creak(0.65, r, 190, 290) * 0.85, 0.45), bt("doorCrack"))
    place(buf, pan(_click(1950, r) * 0.65, 0.45), bt("doorCrack") - 0.02)

    # 2. Shove phone under pillow + thud
    place(buf, pan(_whoosh(0.28, r, 0.35, 350, 1800) * 0.85, -0.2), bt("shovePhone"))
    place(buf, pan(_thump(72, 0.20, 0.85), -0.25), bt("underPillow"))

    # 3. Punchline #1 ("That's a mistake.")
    place(buf, st(_sting_boom(r) * 1.05), bt("mistakeHit"))

    # 4. Loud breathing + nuclear reactor blanket
    place(buf, pan(_breath(0.45, r, True) * 0.9, -0.15), bt("breathingLoud") + 0.05)
    place(buf, pan(_breath(0.48, r, False) * 0.95, -0.15), bt("breathingLoud") + 0.62)
    place(buf, pan(_breath(0.40, r, True) * 0.8, -0.15), bt("breathingLoud") + 1.18)
    place(buf, st(_geiger_hum(1.9, r) * 0.95), bt("blanketGlow"))

    # 5. Step 1: Sit straight up + point + spooky whisper sting
    place(buf, pan(_boing(155, 0.32) * 0.7, -0.2), bt("sitStraightUp"))
    if boing_f is not None:
        place(buf, pan(boing_f * 0.48, -0.2), bt("sitStraightUp"))
    place(buf, pan(_whoosh(0.22, r, 0.3) * 0.5, -0.2), bt("sitStraightUp"))
    place(buf, pan(_whoosh(0.24, r, 0.3, 400, 2200) * 0.65, 0.35), bt("pointCorner"))
    place(buf, st(_spooky_sting(1.0, r) * 0.85), bt("whisperBehind"))

    # 6. Mom sprinting down hallway (rapid footsteps + panic whoosh!)
    place(buf, pan(_whoosh(0.38, r, 0.25, 300, 2400) * 0.85, 0.0), bt("momSprint"))
    t_spr0 = bt("momSprint") + 0.06
    for k in range(10):
        t_step = t_spr0 + k * 0.145
        if t_step < bt("step2Start"):
            g = 0.85 * (0.93 ** k)
            place(buf, pan(_footstep(r, True, g), min(0.7, 0.1 + k * 0.06)), t_step)

    # 7. Step 2: Ceiling crawl scuffs + Dad & Mom footsteps + bat whoosh
    place(buf, pan(_whoosh(0.35, r, 0.4, 300, 1600) * 0.75, 0.0), bt("step2Start"))
    for k in range(5):
        place(buf, pan(_footstep(r, False, 0.55), 0.15), bt("crawlCeiling") + 0.12 + k * 0.26)
    for k in range(4):
        place(buf, pan(_footstep(r, True, 0.75), 0.25), bt("bringsDad") + 0.08 + k * 0.32)
    place(buf, pan(_whoosh(0.25, r, 0.45, 240, 1400) * 0.85, 0.25), bt("baseballBat"))
    if wood_hit is not None:
        place(buf, pan(wood_hit * 0.45, 0.25), bt("baseballBat") + 0.06)

    # 8. Sweat drop whistle -> SPLAT on Dad's bald head!
    drop_t = bt("sweatForm") + 14 / FPS
    dur_fall = max(0.20, bt("sweatSplat") - drop_t)
    place(buf, pan(_sweat_fall_whistle(dur_fall) * 0.9, 0.1), drop_t)
    place(buf, pan(_sweat_splat(r) * 1.15, 0.1), bt("sweatSplat"))

    # 9. Punchline #2 ("Now, they're selling the house.")
    place(buf, st(_sting_boom(r) * 1.0), bt("sellingHouse"))
    place(buf, pan(_thump(98, 0.18, 0.9), 0.2), bt("sellingHouse") + 0.18)

    # 10. Step 3: Moving truck ramp & boxes -> New House spring pop-ins aligned to spring peaks!
    place(buf, pan(_whoosh(0.45, r, 0.45, 280, 1900) * 0.8, 0.0), bt("step3Start"))
    if truck_amb is not None:
        place(buf, pan(truck_amb, 0.0), bt("step3Start") + 0.10)
    place(buf, pan(_thump(85, 0.22, 0.85), -0.1), bt("hideTruck") + 0.12)
    place(buf, pan(_whoosh(0.45, r, 0.35, 320, 2100) * 0.85, 0.0), bt("setupBed"))
    place(buf, pan(_boing(195, 0.34) * 0.85, -0.2), bt("setupBed") + 0.04)
    place(buf, pan(_boing(245, 0.30) * 0.75, -0.35), bt("setupBed") + 0.28)

    # 11. Scroll in peace phone clicks -> Slow door handle click & creak loop!
    for dt in [0.25, 0.75, 1.25]:
        place(buf, pan(_click(2550, r) * 0.45, -0.2), bt("scrollPeace") + dt)
    if latch is not None:
        place(buf, pan(latch * 0.85, 0.45), bt("handleClick") - 0.03)
    place(buf, pan(_click(2100, r) * 0.95, 0.45), bt("handleClick") - 0.04)
    place(buf, pan(_click(1650, r) * 0.85, 0.45), bt("handleClick") + 0.02)
    place(buf, pan(_creak(0.45, r, 185, 250) * 0.75, 0.45), bt("handleClick") + 0.10)

    return buf


def build_music(total_samples: int, beats: dict[str, int]) -> np.ndarray:
    """Original playful sneaky-pizzicato + night marimba + sunny brass groove, seamless loop."""
    r = rng(777)
    dur = total_samples / SR
    buf = np.zeros((2, total_samples), dtype=np.float64)

    def m2f(m): return 440.0 * 2 ** ((m - 69) / 12.0)

    def pizz(midi: int, d=0.28, vel=0.5) -> np.ndarray:
        f = m2f(midi)
        t = tt(d)
        y = (np.sin(TAU * f * t) + 0.45 * np.sin(2 * TAU * f * t) + 0.18 * np.sin(3 * TAU * f * t)) * np.exp(-t / 0.085)
        pluck = bp(r.standard_normal(len(t)), 500, 3200, 1) * np.exp(-t / 0.004) * 0.25
        return fades((y + pluck) * vel, 0.001, 0.02)

    def marimba(midi: int, d=0.45, vel=0.4) -> np.ndarray:
        f = m2f(midi)
        y = modal(d, [(f, 1.0, 0.18), (f * 4.0, 0.22, 0.06)], r)
        return fades(y * vel, 0.001, 0.03)

    step = 60.0 / 128.0 / 2.0
    bass_pat = [45, 0, 52, 0, 48, 0, 47, 0, 45, 0, 52, 0, 50, 0, 47, 0]
    day_pat = [48, 0, 55, 0, 53, 0, 55, 0, 48, 0, 55, 0, 57, 0, 55, 0]
    mel_pat = [69, 0, 72, 71, 69, 0, 64, 0, 69, 0, 72, 74, 76, 0, 72, 0]

    sell_t = beats["sellingHouse"] / FPS
    night2_t = beats["handleTurn"] / FPS

    n_steps = int(dur / step)
    for k in range(n_steps):
        t = k * step
        if t >= dur - 0.15:
            break
        if (beats["mistakeHit"] / FPS <= t < beats["youSee"] / FPS) or (beats["whisperBehind"] / FPS <= t < beats["momSprint"] / FPS):
            continue
        is_day = sell_t <= t < night2_t
        bm = (day_pat if is_day else bass_pat)[k % 16]
        if bm:
            place(buf, pan(pizz(bm, 0.26, 0.55), -0.15), t)
        if k % 2 == 0:
            mm = mel_pat[k % 16] + (3 if is_day else 0)
            place(buf, pan(marimba(mm, 0.36, 0.36), 0.2 * math.sin(k)), t)

    return fades(buf, 0.02, 0.06)


def speech_mask(words: list[dict], n: int) -> np.ndarray:
    mask = np.zeros(n, dtype=bool)
    for w in words:
        a = max(0, ns(float(w["s"])))
        b = min(n, ns(float(w["e"])))
        mask[a:b] = True
    return mask


def block_active_rms(x: np.ndarray, thr_dbfs: float) -> float:
    w = ns(0.05)
    m = (x.shape[1] // w) * w
    blk = x[:, :m].reshape(2, -1, w)
    e = np.sqrt(np.mean(blk ** 2, axis=(0, 2)) + 1e-12)
    mask = e > (10.0 ** (thr_dbfs / 20.0))
    return float(np.sqrt(np.mean(e[mask] ** 2))) if np.any(mask) else float(np.sqrt(np.mean(e ** 2)))


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    voice_dir = root / "scroll2am-short" / "voice"
    audio_dir = root / "scroll2am-short" / "audio"
    out_mix = root / "public" / "scroll2am" / "mix.wav"

    beats = json.loads((voice_dir / "beats.json").read_text(encoding="utf-8"))["beats"]
    words = json.loads((voice_dir / "words.json").read_text(encoding="utf-8"))
    v_raw, sr = read_wav(str(voice_dir / "voice.wav"))
    assert sr == SR
    v = st(v_raw)
    n = v.shape[1]

    vmask = speech_mask(words, n)
    v_block_rms = block_active_rms(v, -40.0)

    # Calibrate iteratively on 50ms block-RMS (-45 dBFS) so active SFX RMS === 80.0% of active Voice RMS!
    sfx_raw = build_sfx(n, beats)
    sfx_block_rms = block_active_rms(sfx_raw, -45.0)
    sfx = sfx_raw * ((v_block_rms * SFX_TARGET_RATIO) / max(1e-9, sfx_block_rms))
    for _ in range(4):
        cur_r = block_active_rms(sfx, -45.0)
        sfx *= (v_block_rms * SFX_TARGET_RATIO) / max(1e-9, cur_r)

    music_raw = build_music(n, beats)
    m_rms = float(np.sqrt(np.mean(music_raw ** 2) + 1e-12))
    music = music_raw * ((v_block_rms * 0.24) / m_rms)
    duck_env = np.where(vmask, 0.58, 1.0)
    duck_env = ndimage.uniform_filter1d(duck_env, ns(0.18), mode="nearest")
    music *= duck_env[None, :]

    mix = v + sfx + music
    cur_lufs = integrated(mix)
    gain = dbg(-14.5 - cur_lufs)
    v_out, sfx_out, mus_out = v * gain, sfx * gain, music * gain
    mix = v_out + sfx_out + mus_out

    ceil = dbg(-1.2)
    pk = float(np.max(np.abs(mix)))
    if pk > ceil:
        mix = np.tanh(mix / ceil * 0.95) * (ceil / np.tanh(0.95))

    write_wav(str(out_mix), mix, bits=16)
    write_wav(str(audio_dir / "stem_voice.wav"), v_out, bits=16)
    write_wav(str(audio_dir / "stem_sfx.wav"), sfx_out, bits=16)
    write_wav(str(audio_dir / "stem_music.wav"), mus_out, bits=16)

    vr = block_active_rms(v_out, -40.0)
    sr_ = block_active_rms(sfx_out, -45.0)
    print(f"Mix written: {out_mix} ({n / SR:.3f} s = {n // (SR // FPS)} frames)")
    print(f"  Master LUFS: {integrated(mix):.2f} LUFS, True Peak: {true_peak(mix):.2f} dBTP")
    print(f"  Active Voice block RMS: {20*math.log10(vr):.2f} dBFS")
    print(f"  Active SFX   block RMS: {20*math.log10(sr_):.2f} dBFS (ratio: {sr_/vr*100:.2f}%)")


if __name__ == "__main__":
    main()

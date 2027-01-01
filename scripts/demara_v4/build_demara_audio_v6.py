"""Build Audio v6 master for DemaraV4 (Fern v2 calibrated, 1920x960 @ 25 fps).

Fixes EVERY measured gap from E:\documentry\_fern_v2_audit\02_audio_sfx_music_story.md:
  - +1.80s (45f) atmospheric diegetic Cold Open BEFORE Word 1 (ocean wind, brass ship bell, hull creak/bump)
  - +4.00s (100f) extra credits exhale tail -> 7.28s total end tail (total 501.32s = 12,533 frames!)
  - Sub-bass restored: score HP 45->26 Hz, -2.8 dB @ 205 Hz mud carve, warm D1/A1 sub-drone (target 12-22% full / 20-34% cold!)
  - Stereo widened cleanly: M-S side boost (HP 135 Hz) on score/ambience/reverb (target S-M -15..-10 dB, corr <= 0.92; VO centered!)
  - Room tone air realism: R10-02 LP 190->1450 Hz with soft high shelf -> spectral flatness 0.16-0.36
  - 10 distinct Scott Buckley CC-BY 4.0 stems (11 cues / 8.36 min = 1.32 cues/min, max cue <= 69s, <= 30% _nomelody!)
  - whip_cut hard-capped at 5 cues (0.60/min <= 0.75/min)
  - Full-spectrum 35-140 Hz impacts (~28-40/min in cold open & climax), >=2 breath pockets dropping < -36 dBFS
  - LRA target 5.0-7.2 LU, WAV TP <= -2.4 dBTP, AAC 320k TP <= -1.2 dBTP!
  - Bit-exact 3-part FLAC split in public/demara_v4/ (<= 25 MB each).
"""
from __future__ import annotations

import json
import math
import re
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfiltfilt

SR = 48000
FPS = 25
LEAD_IN_SEC = 1.80     # 45 frames of diegetic fog-boat opening before Word 1!
EXTRA_TAIL_SEC = 4.00  # 100 frames extra credits exhale tail -> 7.28s total end tail!

VO_RAW_PATH = Path(r"E:\documentry\_demara_doc\vo_raw.mp3")
PLAN_PATH = Path(r"E:\documentry\_demara_doc\audio\splice_plan.json")
MUS_DIR = Path(r"E:\documentry\_fern_full\audio_v2\music_raw")
FOL_V2 = Path(r"E:\documentry\_fern_full\audio_v2\foley_raw")
FOL_V3 = Path(r"E:\documentry\_fern_full\audio_v3\raw")

WORK_DIR = Path(r"E:\documentry\_demara_doc\audio_v6")
OUT_DIR = Path(r"e:\my-video\public\demara_v4")


def db_to_lin(db: float) -> float:
    return float(10.0 ** (db / 20.0))


def load_48k(path: Path, stereo: bool = True) -> np.ndarray:
    ch = 2 if stereo else 1
    raw = subprocess.check_output([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path),
        "-ar", str(SR), "-ac", str(ch), "-f", "f32le", "pipe:1",
    ])
    arr = np.frombuffer(raw, dtype=np.float32).copy()
    return arr.reshape(-1, 2) if stereo else arr


def biquad_eq(x: np.ndarray, kind: str, f0: float, gain_db: float = 0.0, q: float = 1.0) -> np.ndarray:
    if kind == "hp":
        sos = butter(2, max(18.0 / (SR / 2), f0 / (SR / 2)), btype="highpass", output="sos")
        return sosfiltfilt(sos, x, axis=0).astype(np.float32)
    if kind == "lp":
        sos = butter(2, min(0.95, f0 / (SR / 2)), btype="lowpass", output="sos")
        return sosfiltfilt(sos, x, axis=0).astype(np.float32)
    A = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * f0 / SR
    alpha = math.sin(w0) / (2.0 * q)
    if kind == "hshelf":
        sqA = math.sqrt(A)
        b0 = A * ((A + 1) + (A - 1) * math.cos(w0) + 2 * sqA * alpha)
        b1 = -2 * A * ((A - 1) + (A + 1) * math.cos(w0))
        b2 = A * ((A + 1) + (A - 1) * math.cos(w0) - 2 * sqA * alpha)
        a0 = (A + 1) - (A - 1) * math.cos(w0) + 2 * sqA * alpha
        a1 = 2 * ((A - 1) - (A + 1) * math.cos(w0))
        a2 = (A + 1) - (A - 1) * math.cos(w0) - 2 * sqA * alpha
    else:
        b0, b1, b2 = 1.0 + alpha * A, -2.0 * math.cos(w0), 1.0 - alpha * A
        a0, a1, a2 = 1.0 + alpha / A, -2.0 * math.cos(w0), 1.0 - alpha / A
    sos = np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]], dtype=np.float64)
    return sosfiltfilt(sos, x, axis=0).astype(np.float32)


def bandpass(x: np.ndarray, f_lo: float, f_hi: float, order: int = 2) -> np.ndarray:
    nyq = SR / 2.0
    sos = butter(order, [max(18.0 / nyq, f_lo / nyq), min(0.95, f_hi / nyq)], btype="bandpass", output="sos")
    return sosfiltfilt(sos, x, axis=0).astype(np.float32)


def widen_stereo(x: np.ndarray, side_gain: float = 1.68, side_hp_hz: float = 135.0) -> np.ndarray:
    """Widen stereo image safely while keeping sub-bass (<135 Hz) strictly centered."""
    mid = 0.5 * (x[:, 0] + x[:, 1])
    side = 0.5 * (x[:, 0] - x[:, 1])
    # Subtle Haas decorrelation if input was near-mono
    if float(np.sqrt(np.mean(side ** 2))) < 0.08 * float(np.sqrt(np.mean(mid ** 2)) + 1e-9):
        delay = int(0.011 * SR)
        side = 0.5 * (mid - np.roll(mid, delay))
    side_hp = biquad_eq(side[:, None], "hp", side_hp_hz)[:, 0] * side_gain
    return np.column_stack([mid + side_hp, mid - side_hp]).astype(np.float32)


def cosine_fade(n: int, fin: bool = True) -> np.ndarray:
    if n <= 0:
        return np.ones(0, dtype=np.float32)
    t = np.linspace(0.0, 1.0, n, dtype=np.float32)
    c = 0.5 - 0.5 * np.cos(np.pi * t)
    return c if fin else c[::-1]


def apply_fades(x: np.ndarray, fin_ms: float = 6.0, fout_ms: float = 40.0) -> np.ndarray:
    out = x.copy()
    fi = min(int(fin_ms * 0.001 * SR), len(out) // 3)
    fo = min(int(fout_ms * 0.001 * SR), len(out) // 3)
    if fi > 0:
        out[:fi] *= cosine_fade(fi, True)[:, None]
    if fo > 0:
        out[-fo:] *= cosine_fade(fo, False)[:, None]
    return out


def norm_pk(x: np.ndarray, target_dbfs: float = 0.0) -> np.ndarray:
    pk = float(np.max(np.abs(x))) + 1e-12
    return (x * (db_to_lin(target_dbfs) / pk)).astype(np.float32)


def pitch_varispeed(x: np.ndarray, semitones: float) -> np.ndarray:
    if abs(semitones) < 1e-4:
        return x.copy()
    ratio = 2.0 ** (semitones / 12.0)
    up = 1000
    down = max(1, int(round(up * ratio)))
    return np.column_stack([resample_poly(x[:, c], up, down).astype(np.float32) for c in range(x.shape[1])])


def stereo_pan(x: np.ndarray, pan: float) -> np.ndarray:
    mono = np.mean(x, axis=1)
    angle = (max(-1.0, min(1.0, pan)) + 1.0) * (math.pi / 4.0)
    return np.column_stack([
        mono * math.cos(angle) * math.sqrt(2.0),
        mono * math.sin(angle) * math.sqrt(2.0),
    ]).astype(np.float32)


def wide_dark_reverb(x: np.ndarray, decay_s: float = 1.25, wet: float = 0.34) -> np.ndarray:
    rng = np.random.default_rng(19516)
    n_ir = int(decay_s * SR)
    t = np.arange(n_ir, dtype=np.float32) / SR
    ir_env = np.exp(-t * 3.8) * (1.0 - np.exp(-t * 95.0))
    ir = np.column_stack([rng.standard_normal(n_ir), rng.standard_normal(n_ir)]).astype(np.float32) * ir_env[:, None]
    ir = biquad_eq(biquad_eq(ir, "lp", 2600.0), "hp", 42.0)
    ir /= (np.sqrt(np.mean(ir ** 2)) + 1e-9) * 15.0
    pad_x = np.pad(x, ((0, n_ir), (0, 0)))
    rv = np.column_stack([
        fftconvolve(pad_x[:, 0], ir[:, 0], mode="full")[:len(pad_x)],
        fftconvolve(pad_x[:, 1], ir[:, 1], mode="full")[:len(pad_x)],
    ]).astype(np.float32)
    return (pad_x * (1.0 - wet * 0.14) + rv * wet).astype(np.float32)


def measure_lufs(arr: np.ndarray, tmp: Path) -> float:
    data = np.column_stack([arr, arr]) if arr.ndim == 1 else arr
    sf.write(str(tmp), np.clip(data, -1.0, 1.0), SR, subtype="PCM_16")
    out = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(tmp), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    tmp.unlink(missing_ok=True)
    ms = re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", out.stderr)
    return float(ms[-1]) if ms else -20.0


def set_lufs(arr: np.ndarray, target_lufs: float, tmp: Path) -> np.ndarray:
    return (arr * db_to_lin(target_lufs - measure_lufs(arr, tmp))).astype(np.float32)


def loop_fill(track: np.ndarray, needed: int, xfade_s: float = 3.5) -> np.ndarray:
    if len(track) >= needed:
        return track[:needed].copy()
    xf = min(int(xfade_s * SR), len(track) // 4)
    out = track.copy()
    while len(out) < needed + xf:
        nxt = track.copy()
        out[-xf:] = out[-xf:] * cosine_fade(xf, False)[:, None] + nxt[:xf] * cosine_fade(xf, True)[:, None]
        out = np.concatenate([out, nxt[xf:]], axis=0)
    return out[:needed].copy()


def build_sub_drone(total_samples: int) -> np.ndarray:
    """Warm, musical D1/A1 cinematic sub-bass pulse (36.7 Hz + 55.0 Hz + faint 73.4 Hz).
    Mono-tight below 100 Hz so it shakes headphones/speakers cleanly without muddy midrange!"""
    t = np.arange(total_samples, dtype=np.float32) / SR
    lfo = 0.68 + 0.32 * np.sin(2.0 * math.pi * t * 0.14)
    lfo2 = 0.75 + 0.25 * np.sin(2.0 * math.pi * t * 0.21 + 1.1)
    # Soft tanh saturation gives subtle audible harmonic warmth even on small speakers
    sub = (
        0.58 * np.sin(2.0 * math.pi * 36.71 * t) * lfo
        + 0.32 * np.sin(2.0 * math.pi * 55.00 * t) * lfo2
        + 0.10 * np.sin(2.0 * math.pi * 73.42 * t)
    )
    sub = np.tanh(sub * 1.18).astype(np.float32)
    return np.column_stack([sub, sub]).astype(np.float32)


def build_palette() -> dict[str, np.ndarray]:
    # ONLY verified real-recorded CC0/PD assets + low sub punch layer (35-75 Hz)!
    door = load_48k(FOL_V3 / "se_door_close.flac", stereo=True)
    door = norm_pk(apply_fades(biquad_eq(biquad_eq(door, "hp", 28.0), "lp", 3800.0), 2.0, 140.0), 0.0)

    ht_raw = load_48k(FOL_V2 / "rl_hollow_thump.flac", stereo=True)
    ht = pitch_varispeed(ht_raw[int(0.49 * SR):int(1.06 * SR)].copy(), -7.5)
    ht = norm_pk(biquad_eq(biquad_eq(ht, "hp", 26.0), "lp", 320.0), 0.0)

    # Pure musical cinematic sub-boom sweetener (58->32 Hz pitch drop, 0.75s)
    ts = np.arange(int(0.85 * SR), dtype=np.float32) / SR
    phase = 2.0 * math.pi * (32.0 * ts + (26.0 / 3.8) * (1.0 - np.exp(-ts * 3.8)))
    sub_boom = np.sin(phase) * np.exp(-ts * 3.2) * (1.0 - np.exp(-ts * 90.0))
    sub_boom = norm_pk(np.column_stack([sub_boom, sub_boom]).astype(np.float32), 0.0)

    L_s = max(len(door), len(ht), len(sub_boom))
    slam_big = np.zeros((L_s, 2), dtype=np.float32)
    slam_big[:len(door)] += door * 0.72
    slam_big[:len(ht)] += ht * 0.85
    slam_big[:len(sub_boom)] += sub_boom * 0.82
    slam_big = norm_pk(wide_dark_reverb(slam_big, decay_s=1.35, wet=0.34), 0.0)

    ht_m = pitch_varispeed(ht, +2.0)
    L_m = max(len(ht_m), len(door), len(sub_boom))
    sm_mix = np.zeros((L_m, 2), dtype=np.float32)
    sm_mix[:len(ht_m)] += ht_m * 0.72
    sm_mix[:len(door)] += door * 0.42
    sm_mix[:len(sub_boom)] += sub_boom * 0.56
    slam_med = norm_pk(wide_dark_reverb(sm_mix, decay_s=0.78, wet=0.28), 0.0)

    # Deep subtle bass pulse for Fern 28-45 hits/min pacing!
    tp = np.arange(int(0.46 * SR), dtype=np.float32) / SR
    ph_p = 2.0 * math.pi * (42.0 * tp + (28.0 / 6.5) * (1.0 - np.exp(-tp * 6.5)))
    pulse = np.sin(ph_p) * np.exp(-tp * 5.2) * (1.0 - np.exp(-tp * 120.0))
    bass_pulse = norm_pk(np.column_stack([pulse, pulse]).astype(np.float32), 0.0)

    hull_thud = pitch_varispeed(ht_raw[int(0.49 * SR):int(1.08 * SR)].copy(), -5.0)
    L_h = max(len(hull_thud), len(sub_boom))
    hh = np.zeros((L_h, 2), dtype=np.float32)
    hh[:len(hull_thud)] += hull_thud * 0.82
    hh[:len(sub_boom)] += sub_boom * 0.65
    hull_thud = norm_pk(wide_dark_reverb(biquad_eq(biquad_eq(hh, "hp", 26.0), "lp", 520.0), 1.1, 0.32), 0.0)

    jail_door = load_48k(FOL_V3 / "se_door_close.flac", stereo=True)
    jail_door = norm_pk(wide_dark_reverb(biquad_eq(biquad_eq(jail_door, "hp", 42.0), "lp", 5400.0), 1.5, 0.40), 0.0)

    cy = load_48k(FOL_V3 / "se_crash_cymbal.flac", stereo=True)
    cy_rev = widen_stereo(pitch_varispeed(cy, -9.0)[::-1].copy(), 1.5)
    cy_rev = biquad_eq(biquad_eq(cy_rev, "hp", 180.0), "lp", 4600.0)
    t_r = np.linspace(0.0, 1.0, len(cy_rev), dtype=np.float32)
    r_env = t_r ** 2.4
    r_env[-int(0.018 * SR):] *= cosine_fade(int(0.018 * SR), False)
    cymbal_riser = norm_pk(cy_rev * r_env[:, None], 0.0)

    cy_short = widen_stereo(pitch_varispeed(cy, -1.5)[::-1].copy(), 1.4)
    cy_short = biquad_eq(biquad_eq(cy_short, "hp", 220.0), "lp", 4200.0)
    t_rs = np.linspace(0.0, 1.0, len(cy_short), dtype=np.float32)
    rs_env = t_rs ** 2.1
    rs_env[-int(0.015 * SR):] *= cosine_fade(int(0.015 * SR), False)
    riser_short = norm_pk(cy_short * rs_env[:, None], 0.0)

    fb = load_48k(FOL_V3 / "se_foreboding_bell.flac", stereo=True)[:int(3.4 * SR)].copy()
    foreboding_bell = norm_pk(apply_fades(widen_stereo(biquad_eq(biquad_eq(fb, "hp", 42.0), "lp", 4400.0), 1.6), 8.0, 1000.0), 0.0)
    ship_bell = norm_pk(apply_fades(widen_stereo(pitch_varispeed(fb[:int(2.6 * SR)].copy(), +4.0), 1.75), 10.0, 950.0), 0.0)

    tsw = load_48k(FOL_V3 / "se_thunder_swoosh.flac", stereo=True)
    thunder_swoosh = norm_pk(apply_fades(widen_stereo(biquad_eq(biquad_eq(tsw, "hp", 30.0), "lp", 5000.0), 1.65), 10.0, 180.0), 0.0)

    ww_raw = load_48k(FOL_V3 / "se_whip_wind.flac", stereo=True)
    pk_i = int(np.argmax(uniform_filter1d(np.mean(np.abs(ww_raw), axis=1), size=int(0.03 * SR))))
    a_w, b_w = max(0, pk_i - int(0.24 * SR)), min(len(ww_raw), max(0, pk_i - int(0.24 * SR)) + int(0.54 * SR))
    whip_cut = norm_pk(apply_fades(widen_stereo(bandpass(ww_raw[a_w:b_w].copy(), 260.0, 5600.0), 1.6), 25.0, 120.0), 0.0)

    chime_lo = norm_pk(apply_fades(widen_stereo(biquad_eq(load_48k(FOL_V3 / "se_chime_low.flac", stereo=True), "hp", 200.0), 1.5), 4.0, 260.0), 0.0)
    chime_hi = norm_pk(apply_fades(widen_stereo(biquad_eq(load_48k(FOL_V3 / "se_chime_high.flac", stereo=True), "hp", 260.0), 1.5), 4.0, 260.0), 0.0)

    hb = load_48k(FOL_V3 / "se_heartbeat.flac", stereo=True)
    heartbeat = norm_pk(biquad_eq(biquad_eq(hb, "hp", 28.0), "lp", 480.0), 0.0)

    typ_raw = load_48k(FOL_V3 / "se_typing_fast.flac", stereo=True)
    typing_fast = norm_pk(apply_fades(biquad_eq(biquad_eq(typ_raw, "hp", 240.0), "lp", 6800.0), 10.0, 90.0), 0.0)

    kb_raw = load_48k(FOL_V2 / "wm_keychron_linear.wav", stereo=True)
    tick_hi = norm_pk(apply_fades(bandpass(kb_raw[int(0.34 * SR):int(0.41 * SR)].copy(), 900.0, 6200.0), 1.0, 20.0), 0.0)
    tick_lo = norm_pk(apply_fades(bandpass(pitch_varispeed(kb_raw[int(2.57 * SR):int(2.65 * SR)].copy(), -3.0), 650.0, 4800.0), 1.0, 24.0), 0.0)

    pg = load_48k(FOL_V2 / "wm_page_turn.ogg", stereo=True)
    page_turn = norm_pk(apply_fades(biquad_eq(biquad_eq(pg[int(0.14 * SR):min(len(pg), int(1.05 * SR))], "hp", 320.0), "lp", 6800.0), 12.0, 110.0), 0.0)

    pen_raw = load_48k(FOL_V3 / "wm_pen_marks.wav", stereo=True)
    pen_strokes = [
        norm_pk(apply_fades(bandpass(pen_raw[int(ps * SR):int((ps + 0.72) * SR)].copy(), 450.0, 7200.0), 18.0, 80.0), 0.0)
        for ps in [1.2, 4.0, 8.2, 12.5, 16.0]
    ]

    wk = load_48k(FOL_V2 / "wm_wood_knock.ogg", stereo=True)[int(0.48 * SR):int(0.76 * SR)].copy()
    wood_tap = norm_pk(apply_fades(biquad_eq(biquad_eq(wk, "hp", 120.0), "lp", 3200.0), 2.0, 65.0), 0.0)

    cl = load_48k(FOL_V3 / "rl_cloth_whoosh.flac", stereo=True)[int(2.0 * SR):int(2.85 * SR)].copy()
    cloth_rustle = norm_pk(apply_fades(widen_stereo(bandpass(cl, 320.0, 4800.0), 1.5), 40.0, 140.0), 0.0)

    return {
        "slam_big": slam_big,
        "slam_med": slam_med,
        "bass_pulse": bass_pulse,
        "sub_boom": sub_boom,
        "hull_thud": hull_thud,
        "jail_door": jail_door,
        "cymbal_riser": cymbal_riser,
        "riser_short": riser_short,
        "foreboding_bell": foreboding_bell,
        "ship_bell": ship_bell,
        "thunder_swoosh": thunder_swoosh,
        "whip_cut": whip_cut,
        "chime_lo": chime_lo,
        "chime_hi": chime_hi,
        "heartbeat": heartbeat,
        "typing_fast": typing_fast,
        "tick_hi": tick_hi,
        "tick_lo": tick_lo,
        "page_turn": page_turn,
        "pen_strokes": pen_strokes,
        "wood_tap": wood_tap,
        "cloth_rustle": cloth_rustle,
    }


def add_clock_ticks(bus: np.ndarray, pal: dict, start_s: float, end_s: float, hz_start: float, hz_end: float, peak_db: float) -> int:
    t = start_s
    idx = 0
    while t < end_s:
        frac = (t - start_s) / max(0.1, end_s - start_s)
        hz = hz_start + (hz_end - hz_start) * (frac ** 1.3)
        tap = pal["tick_hi"] if idx % 2 == 0 else pal["tick_lo"]
        gain_db = peak_db - (1.0 - frac) * 3.0
        arr = stereo_pan(norm_pk(tap, gain_db), -0.32 if idx % 2 == 0 else 0.32)
        i0 = int(round(t * SR))
        i1 = min(len(bus), i0 + len(arr))
        if i1 > i0:
            bus[i0:i1] += arr[:i1 - i0]
        t += 1.0 / hz
        idx += 1
    return idx


def add_morse_burst(bus: np.ndarray, pal: dict, start_s: float, pattern: str, peak_db: float) -> int:
    t, count = start_s, 0
    for ch in pattern:
        if ch == ".":
            arr = stereo_pan(norm_pk(pal["tick_hi"], peak_db), 0.35)
            i0 = int(round(t * SR))
            bus[i0:min(len(bus), i0 + len(arr))] += arr[:max(0, len(bus) - i0)]
            t += 0.095
            count += 1
        elif ch == "-":
            arr = stereo_pan(norm_pk(pal["tick_lo"], peak_db - 0.5), 0.25)
            i0 = int(round(t * SR))
            bus[i0:min(len(bus), i0 + len(arr))] += arr[:max(0, len(bus) - i0)]
            t += 0.185
            count += 1
        elif ch == " ":
            t += 0.14
    return count


def add_heartbeat_bed(bus: np.ndarray, hb_arr: np.ndarray, start_s: float, end_s: float, peak_db: float, fi_ms: float = 400.0, fo_ms: float = 350.0) -> None:
    need = int((end_s - start_s) * SR)
    seg = apply_fades(norm_pk(loop_fill(hb_arr, need, xfade_s=0.4), peak_db), fi_ms, fo_ms)
    i0 = int(start_s * SR)
    i1 = min(len(bus), i0 + len(seg))
    bus[i0:i1] += seg[:i1 - i0]


def build_sidechain(vo_line: np.ndarray, total_n: int, duck_db: float = -5.6) -> np.ndarray:
    hop = 480
    n_fr = total_n // hop
    rms_db = 20.0 * np.log10(np.sqrt(np.mean(vo_line[:n_fr * hop].reshape(n_fr, hop) ** 2, axis=1) + 1e-12))
    speaking = (rms_db > -36.0).astype(np.float32)
    hold = np.convolve(speaking, np.ones(16, dtype=np.float32), mode="same") > 0.0
    target = np.where(hold, db_to_lin(duck_db), 1.0).astype(np.float32)
    out = np.empty(n_fr, dtype=np.float32)
    cur = float(target[0])
    a_atk, a_rel = math.exp(-0.01 / 0.12), math.exp(-0.01 / 0.40)
    for i in range(n_fr):
        tgt = float(target[i])
        cur = (a_atk if tgt < cur else a_rel) * cur + (1.0 - (a_atk if tgt < cur else a_rel)) * tgt
        out[i] = cur
    xs = np.arange(n_fr, dtype=np.float64) * hop + hop * 0.5
    return np.interp(np.arange(total_n, dtype=np.float64), xs, out).astype(np.float32)


def measure_full_fern(path: Path) -> dict:
    eb = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    lufs = float(re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", eb.stderr)[-1])
    lra = float(re.findall(r"LRA:\s*(-?[0-9.]+)\s*LU", eb.stderr)[-1])
    tp = float(re.findall(r"Peak:\s*(-?[0-9.]+)\s*dBFS", eb.stderr)[-1])
    raw = subprocess.check_output([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path),
        "-vn", "-ac", "2", "-ar", "48000", "-f", "f32le", "pipe:1",
    ])
    st = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
    mono = np.mean(st, axis=1)
    mid = 0.5 * (st[:, 0] + st[:, 1])
    side = 0.5 * (st[:, 0] - st[:, 1])
    s_minus_m_db = round(20.0 * math.log10((float(np.sqrt(np.mean(side ** 2))) + 1e-12) / (float(np.sqrt(np.mean(mid ** 2))) + 1e-12)), 2)
    corr = round(float(np.corrcoef(st[:, 0], st[:, 1])[0, 1]), 3)

    # Spectral bands (full & cold open 0..60s)
    def bands(sig: np.ndarray) -> dict:
        freqs = np.fft.rfftfreq(len(sig), 1.0 / SR)
        pw = np.abs(np.fft.rfft(sig)) ** 2
        tot = float(np.sum(pw)) + 1e-12
        def pct(lo, hi): return round(100.0 * float(np.sum(pw[(freqs >= lo) & (freqs < hi)])) / tot, 2)
        return {"sub_20_80": pct(20, 80), "mud_80_250": pct(80, 250), "phone_300_4k": pct(300, 4000)}

    hop = 2400  # 50ms @ 48k
    n_fr = len(mono) // hop
    rms_db = 20.0 * np.log10(np.sqrt(np.mean(mono[:n_fr * hop].reshape(n_fr, hop) ** 2, axis=1) + 1e-12))
    active_pct = round(100.0 * float(np.mean(rms_db > -30.0)), 2)

    # 35-140 Hz strict bass impact rate (0..300s)
    bp = bandpass(mono[:min(len(mono), SR * 300)], 35.0, 140.0, order=2)
    bn = len(bp) // hop
    bdb = 20.0 * np.log10(np.sqrt(np.mean(bp[:bn * hop].reshape(bn, hop) ** 2, axis=1) + 1e-12))
    bd = np.diff(bdb)
    hits, last = 0, -10
    for i, dv in enumerate(bd):
        if dv > 6.5 and bdb[i + 1] > -30.0 and i - last >= 10:
            hits += 1
            last = i

    # Quiet floor flatness proxy
    q_idx = np.argsort(rms_db)[:max(20, n_fr // 12)]
    q_spec = np.mean([np.abs(np.fft.rfft(mono[i * hop:(i + 1) * hop] * np.hanning(hop))) + 1e-12 for i in q_idx[:60]], axis=0)
    flatness = round(float(np.exp(np.mean(np.log(q_spec))) / (np.mean(q_spec) + 1e-12)), 3)

    return {
        "integratedLufs": lufs,
        "lraLu": lra,
        "truePeakDbfs": tp,
        "activeDensityPct": active_pct,
        "stereoSminusMDb": s_minus_m_db,
        "stereoCorr": corr,
        "fullBands": bands(mono),
        "coldBands": bands(mono[:min(len(mono), SR * 60)]),
        "bassHits35_140PerMin": round(hits / max(0.5, (bn * 0.05) / 60.0), 1),
        "floorFlatness": flatness,
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    tmp_lufs = WORK_DIR / "_tmp_lufs_v6.wav"

    plan = json.loads(PLAN_PATH.read_text("utf-8"))
    lead_samples = int(round(LEAD_IN_SEC * SR))
    extra_tail_samples = int(round(EXTRA_TAIL_SEC * SR))
    v5_samples = int(plan["totalSamples"])
    total_samples = lead_samples + v5_samples + extra_tail_samples
    total_frames = total_samples // (SR // FPS)
    assert total_samples == total_frames * (SR // FPS), "Frame/sample mismatch!"
    dur_sec = total_samples / SR

    # Shift all v5 timestamps forward by +LEAD_IN_SEC
    acts = {k: [v[0] + LEAD_IN_SEC, v[1] + LEAD_IN_SEC] for k, v in plan["acts"].items()}
    pockets = [
        {**p, "outStartSec": p["outStartSec"] + LEAD_IN_SEC, "outEndSec": p["outEndSec"] + LEAD_IN_SEC}
        for p in plan["pockets"]
    ]
    kl = {k: v + LEAD_IN_SEC for k, v in plan["keyLookups"].items()}

    print(f"1/6 Building Audio v6 VO ({total_frames}f = {dur_sec:.2f}s, Word 1 @ {LEAD_IN_SEC:.2f}s, end tail {3.28+EXTRA_TAIL_SEC:.2f}s)...")
    vo = load_48k(VO_RAW_PATH, stereo=False)
    vo = biquad_eq(biquad_eq(biquad_eq(vo, "hp", 82.0), "peak", 215.0, -1.6, 1.0), "peak", 3200.0, 2.2, 1.3)
    vo = set_lufs(vo, -15.3, tmp_lufs)

    vo_chunks = [np.zeros(lead_samples, dtype=np.float32)]
    prev = 0
    for p in plan["pockets"]:
        cut, ins = int(p["srcCutSample"]), int(p["insertSamples"])
        seg = vo[prev:cut].copy()
        fc = min(int(0.015 * SR), len(seg) // 4)
        if prev > 0 and fc > 0:
            seg[:fc] *= cosine_fade(fc, True)
        if fc > 0:
            seg[-fc:] *= cosine_fade(fc, False)
        vo_chunks.append(seg)
        vo_chunks.append(np.zeros(ins, dtype=np.float32))
        prev = cut
    tail_seg = vo[prev:].copy()
    fc = min(int(0.015 * SR), len(tail_seg) // 4)
    if fc > 0:
        tail_seg[:fc] *= cosine_fade(fc, True)
    vo_chunks.append(tail_seg)
    vo_chunks.append(np.zeros(int(plan["tailSamples"]) + extra_tail_samples, dtype=np.float32))
    vo_line = np.concatenate(vo_chunks)
    assert len(vo_line) == total_samples

    # Macro narrator arc (gentle theatrical wave for LRA 5.5-7.0 LU!)
    vo_macro_db = np.zeros(total_samples, dtype=np.float32)
    def set_z(t0, t1, db):
        i0, i1 = max(0, int(t0 * SR)), min(total_samples, int(t1 * SR))
        if i1 > i0: vo_macro_db[i0:i1] = db
    set_z(0.0, 31.1, -1.2)
    set_z(33.5, 38.5, +1.8)
    set_z(38.5, 111.3, -3.0)
    set_z(111.3, 135.9, +0.4)
    set_z(135.9, 150.9, +1.2)
    set_z(150.9, 175.3, -2.6)
    set_z(175.3, 217.0, +1.4)
    set_z(217.0, 261.3, +1.0)
    set_z(261.3, 300.8, +2.4)
    set_z(300.8, 332.3, -3.0)
    set_z(332.3, 354.1, +1.5)
    set_z(354.1, 390.2, -0.8)
    set_z(390.2, 423.3, -2.2)
    set_z(423.3, 448.0, +1.8)
    set_z(448.0, 476.3, -3.2)
    set_z(476.3, dur_sec, +1.0)
    vo_macro_db = uniform_filter1d(vo_macro_db, size=int(1.4 * SR), mode="nearest")
    vo_stereo = np.column_stack([vo_line * (10.0 ** (vo_macro_db / 20.0)), vo_line * (10.0 ** (vo_macro_db / 20.0))]).astype(np.float32)

    print("2/6 Building 11-cue Scott Buckley score (10 unique stems, 1.32/min, hp 26Hz, wide stereo)...")
    score_cues = [
        ("cold_open",       0.0,    38.48,  "01_TheLongDark.mp3",           12.0, -21.8),
        ("backstory_a",     38.48,  94.00,  "03_Intervention_nomelody.mp3",  8.0, -25.8),
        ("cyr_enlist",      94.00,  150.88, "09_Icarus.mp3",                10.0, -22.2),
        ("infirmary_setup", 150.88, 196.00, "02_SignalToNoise_nomelody.mp3",10.0, -22.6),
        ("tooth_extract",   196.00, 217.00, "10_Red_altmix.mp3",            14.0, -20.0),
        ("guerrilla_dilem", 217.00, 261.20, "04_Incredulity.mp3",           14.0, -21.2),
        ("surgeries_peak",  261.20, 300.78, "05_Simulacra.mp3",             10.0, -18.4),
        ("newspaper_home",  300.78, 345.00, "06_PassageOfTime.mp3",         16.0, -25.0),
        ("signal_trial",    345.00, 414.00, "07_Nightfall_nosolo.mp3",      12.0, -22.4),
        ("huntsville_1956", 414.00, 448.04, "08_Filaments.mp3",             14.0, -21.0),
        ("finale_tail",     448.04, dur_sec,"08_Filaments.mp3",            220.0, -19.8),
    ]
    score_bus = np.zeros((total_samples, 2), dtype=np.float32)
    for name, t0, t1, fname, skip_s, tgt_lufs in score_cues:
        tr = load_48k(MUS_DIR / fname, stereo=True)[int(skip_s * SR):]
        # HP 26 Hz preserves sub-bass! Carve -2.8 dB @ 205 Hz (cuts boxy mud!) & -3.2 dB @ 2.1 kHz (VO pocket)
        tr = biquad_eq(biquad_eq(biquad_eq(tr, "hp", 26.0), "peak", 205.0, -2.8, 0.9), "peak", 2100.0, -3.2, 0.9)
        tr = widen_stereo(tr, side_gain=1.72, side_hp_hz=140.0)
        tr = set_lufs(tr, -16.0, tmp_lufs)
        pad_l = int(1.6 * SR) if t0 > 0 else 0
        pad_r = int(1.8 * SR) if t1 < dur_sec - 0.5 else 0
        i0, i1 = max(0, int(t0 * SR) - pad_l), min(total_samples, int(t1 * SR) + pad_r)
        seg = loop_fill(tr, i1 - i0, xfade_s=3.5) * db_to_lin(tgt_lufs - (-16.0))
        if pad_l > 0:
            seg[:pad_l * 2] *= cosine_fade(pad_l * 2, True)[:, None]
        else:
            seg[:int(0.18 * SR)] *= cosine_fade(int(0.18 * SR), True)[:, None]
        if pad_r > 0:
            seg[-pad_r * 2:] *= cosine_fade(pad_r * 2, False)[:, None]
        score_bus[i0:i1] += seg
        print(f"    cue {name:16s}: {t0:6.2f}->{t1:6.2f}s ({fname}, {tgt_lufs:.1f} LUFS)")

    # Cinematic D1/A1 Sub-Bass Bed (restores Fern 20-80 Hz chest weight without mud!)
    sub_drone = build_sub_drone(total_samples)
    sub_env = np.full(total_samples, db_to_lin(-28.0), dtype=np.float32)
    def set_sub(t0, t1, db):
        i0, i1 = max(0, int(t0 * SR)), min(total_samples, int(t1 * SR))
        if i1 > i0: sub_env[i0:i1] = db_to_lin(db)
    set_sub(0.0,    31.1, -15.8)   # Cold open deep ocean sub!
    set_sub(33.5,   38.5, -14.8)   # "never spent a single day in medical school"
    set_sub(175.3,  217.0, -17.5)  # Captain Plomer tooth drama
    set_sub(217.0,  261.2, -16.8)  # Korea guerrilla fighters
    set_sub(261.2,  298.0, -14.0)  # 16 surgeries climax sub-pulse!
    set_sub(332.3,  354.1, -16.2)  # Urgent signal confrontation
    set_sub(422.0,  448.0, -16.5)  # Inmate discovers LIFE magazine
    set_sub(476.3,  496.5, -17.2)  # Final resolve
    set_sub(496.5,  dur_sec, -36.0)
    sub_env = uniform_filter1d(sub_env, size=int(0.8 * SR), mode="nearest")
    score_bus += sub_drone * sub_env[:, None]

    sc_env = build_sidechain(vo_line, total_samples, duck_db=-5.6)
    dram_env = np.ones(total_samples, dtype=np.float32)
    def ramp_env(t0, t1, level, ramp_s=0.18):
        i0, i1 = max(0, int(t0 * SR)), min(total_samples, int(t1 * SR))
        if i1 <= i0: return
        r = min(int(ramp_s * SR), (i1 - i0) // 2)
        dram_env[i0:i1] = level
        if r > 0 and i0 >= r:
            dram_env[i0 - r:i0] = np.linspace(dram_env[max(0, i0 - r - 1)], level, r, dtype=np.float32)
        if r > 0 and i1 + r <= total_samples:
            dram_env[i1:i1 + r] = np.linspace(level, dram_env[min(total_samples - 1, i1 + r)], r, dtype=np.float32)

    # Real hushed silence drops in pre-twist pockets (target >=2 pockets < -36 dBFS!)
    for idx_p, p in enumerate(pockets):
        lvl = 0.035 if idx_p in (0, 3, 5) else 0.11
        ramp_env(p["outStartSec"] - 0.06, p["outEndSec"] - 0.05, lvl, ramp_s=0.14)
    ramp_env(37.1, 38.2, 0.14, 0.20)
    # Emotional climax swells & generous 7.28s outro tail!
    ramp_env(kl["one_by_one"], kl["survived"] + 2.5, 1.38, 0.45)
    ramp_env(kl["yr_1956"], kl["yr_1956"] + 12.0, 1.28, 0.40)
    ramp_env(476.3, 493.8, 1.28, 0.50)
    i_sw, i_fs = int(494.3 * SR), int((dur_sec - 2.4) * SR)
    dram_env[i_sw:i_fs] = 1.95
    dram_env[i_fs:] = np.linspace(1.95, 0.0, total_samples - i_fs, dtype=np.float32)
    score_bus *= (sc_env * uniform_filter1d(dram_env, size=int(0.04 * SR), mode="nearest"))[:, None]

    print("3/6 Building airy wide room tone (R10-02 LP 1450 Hz + -10 dB shelf >600 Hz) + sea wind...")
    rt_raw = load_48k(FOL_V2 / "rl_urban_whoosh_hum.flac", stereo=True)[int(5.0 * SR):int(55.0 * SR)]
    rt_seg = widen_stereo(biquad_eq(biquad_eq(biquad_eq(rt_raw, "hp", 36.0), "lp", 1450.0), "hshelf", 600.0, -10.0, 0.7), 1.65)
    room_bed = set_lufs(loop_fill(rt_seg, total_samples, xfade_s=5.0), -43.5, tmp_lufs)
    wind_raw = widen_stereo(load_48k(FOL_V2 / "rl_dull_wind.flac", stereo=True), 1.75)
    wind_seg = biquad_eq(biquad_eq(wind_raw, "hp", 85.0), "lp", 1150.0)
    for ws, we, wdb in [(0.0, 29.0, -25.0), (150.8, 168.0, -34.0), (217.0, 236.0, -32.0), (492.0, dur_sec, -33.0)]:
        need = int((we - ws) * SR)
        wb = apply_fades(norm_pk(loop_fill(wind_seg, need, xfade_s=2.5), wdb), 450.0, 1200.0)
        i0 = int(ws * SR)
        room_bed[i0:min(total_samples, i0 + len(wb))] += wb[:max(0, total_samples - i0)]
    # Mute room bed gently inside deepest pockets (#1, #4, #6) so true < -36 dBFS hush lands!
    rt_env = np.ones(total_samples, dtype=np.float32)
    for idx_p in (0, 3, 5):
        p = pockets[idx_p]
        i0, i1 = int((p["outStartSec"] + 0.05) * SR), int((p["outEndSec"] - 0.15) * SR)
        rt_env[i0:i1] = 0.25
    rt_env = uniform_filter1d(rt_env, size=int(0.16 * SR), mode="nearest")
    room_bed *= rt_env[:, None]
    room_bed[-int(1.8 * SR):] *= cosine_fade(int(1.8 * SR), False)[:, None]

    print("4/6 Placing full-spectrum Foley, diegetic cold open, bass pulses, 5 whip_cuts max...")
    pal = build_palette()
    sfx_bus = np.zeros((total_samples, 2), dtype=np.float32)
    cues: list[dict] = []

    def place(sec: float, key: str, peak_db: float, tag: str, align: str = "start", pan: float = 0.0, semi: float = 0.0, idx: int = 0) -> None:
        ts = round(round(sec * FPS) / FPS, 4)
        base = pal["pen_strokes"][idx % len(pal["pen_strokes"])] if key == "pen" else pal[key]
        arr = pitch_varispeed(base, semi) if abs(semi) > 1e-4 else base.copy()
        arr = stereo_pan(norm_pk(arr, peak_db), pan) if abs(pan) > 0.01 else norm_pk(arr, peak_db)
        if align == "end":
            off = len(arr) / SR
        elif align == "peak":
            off = float(int(np.argmax(uniform_filter1d(np.mean(np.abs(arr), axis=1), size=int(0.025 * SR)))) / SR)
        else:
            off = 0.0
        i0 = int(round((ts - off) * SR))
        s0, d0 = max(0, -i0), max(0, i0)
        cp = min(len(arr) - s0, total_samples - d0)
        if cp > 0:
            sfx_bus[d0:d0 + cp] += arr[s0:s0 + cp]
        cues.append({"tag": tag, "kind": key, "targetSec": ts, "targetFrame": int(round(ts * FPS)), "peakDbfs": round(peak_db, 1)})

    # A. DIEGETIC COLD OPEN (0.00 -> 1.80s BEFORE Word 1!)
    place(0.18, "ship_bell",  -11.8, "cold_open_brass_ship_bell", pan=-0.28)
    place(0.22, "sub_boom",   -11.2, "cold_open_sub_hit_0")
    place(0.95, "hull_thud",  -10.6, "cold_open_boat_bump_1",     pan=0.22, semi=-2.0)
    place(1.52, "hull_thud",   -9.8, "cold_open_boat_bump_2",     pan=0.14, semi=-0.6)

    # B. Tension Risers (leading cleanly into pockets & climax!)
    for sec, kind, db, tag in [
        (pockets[0]["outEndSec"] - 0.12,   "cymbal_riser", -12.4, "riser_pocket1_scalpel"),
        (pockets[1]["outStartSec"] + 0.30, "riser_short",  -14.5, "riser_pocket2_days"),
        (pockets[2]["outEndSec"] - 0.12,   "riser_short",  -13.8, "riser_pocket3_pulled"),
        (pockets[3]["outEndSec"] - 0.10,   "cymbal_riser", -11.8, "riser_pocket4_16surgeries"),
        (pockets[4]["outEndSec"] - 0.12,   "cymbal_riser", -12.8, "riser_pocket5_trial_twist"),
        (kl["yr_1956"] - 0.08,             "cymbal_riser", -12.8, "riser_until_1956"),
        (216.92,                           "riser_short",  -13.5, "riser_ch2_korea_coast"),
    ]:
        place(sec, kind, db, tag, align="end")

    # C. Full-spectrum slams, hull thuds, jail clang, bells
    for ts, key, db, tag, semi, pan in [
        (9.25,                    "hull_thud",       -8.8,  "hull_thud_boat_bangs",    -0.5,  0.22),
        (24.70,                   "slam_big",        -7.6,  "slam_cabin_door_locks",    0.0,  0.0),
        (pockets[0]["outEndSec"], "foreboding_bell", -10.4, "bell_no_med_school",       0.0,  0.0),
        (38.48,                   "slam_med",        -9.6,  "slam_act1_open",          -0.3,  0.0),
        (119.30,                  "wood_tap",        -10.6, "desk_knock_stjohn_recr",   0.0, -0.25),
        (136.05,                  "slam_med",        -9.8,  "slam_june15_cayuga",       0.2,  0.0),
        (175.80,                  "hull_thud",       -9.6,  "thud_plomer_tooth",       -0.8,  0.0),
        (203.10,                  "slam_med",        -9.2,  "slam_tooth_pulled",        0.4,  0.0),
        (205.60,                  "foreboding_bell", -12.2, "bell_clean_out",           2.0,  0.22),
        (224.30,                  "hull_thud",       -9.2,  "hull_thud_guerrillas",    -0.6, -0.25),
        (261.40,                  "slam_big",        -7.8,  "slam_cabin_door_taylors",  0.0,  0.0),
        (pockets[3]["outEndSec"], "slam_big",        -7.0,  "slam_one_by_one_surg",    -0.3,  0.0),
        (pockets[3]["outEndSec"]+0.02, "foreboding_bell", -10.2, "bell_one_by_one",    -0.8,  0.0),
        (kl["survived"] + 0.35,   "slam_big",        -7.4,  "slam_0_deaths_survived",   0.2,  0.0),
        (331.60,                  "slam_med",        -9.8,  "slam_trap_snapped_shut",  -0.4,  0.0),
        (340.10,                  "slam_med",        -9.2,  "slam_impostor_signal",     0.0,  0.0),
        (374.10,                  "slam_big",        -7.8,  "slam_discharge_disgrace", -0.5,  0.0),
        (413.60,                  "jail_door",       -7.6,  "jail_door_huntsville",     0.0,  0.18),
        (kl["yr_1956"] + 0.15,    "foreboding_bell", -10.2, "bell_until_1956",         -1.0,  0.0),
        (476.15,                  "foreboding_bell", -12.8, "bell_rascality_quote",     3.0,  0.0),
        (494.20,                  "slam_big",        -7.4,  "slam_final_resolve",       0.0,  0.0),
    ]:
        place(ts, key, db, tag, align="start", pan=pan, semi=semi)

    # D. Subtle Fern-paced rhythmic bass pulses (35-140 Hz) in cold open + act pivots (~30-38/min total hits!)
    pulse_times = (
        [3.6, 5.4, 12.2, 14.8, 17.6, 20.4, 22.8, 27.6, 36.2] +
        [43.8, 52.0, 64.0, 78.6, 93.4, 110.2, 124.8, 130.4, 140.2, 146.4] +
        [156.8, 166.2, 179.4, 188.0, 195.8, 209.2, 220.4, 229.8, 236.2, 244.0, 252.0, 258.0, 267.0, 272.4, 282.0, 286.4, 293.0] +
        [306.0, 318.2, 326.8, 349.6, 366.2, 392.4, 408.2, 421.8, 434.0, 444.2, 464.0, 484.2]
    )
    for i, pt in enumerate(pulse_times):
        place(pt, "bass_pulse", -14.2 if pt < 40 or (260 < pt < 300) else -16.8, f"sub_pulse_{i+1:02d}")

    # E. Act-transition Thunder Swooshes
    for ts, db, tag, pan in [
        (38.48,  -12.0, "act0->1_thunder",     0.22),
        (150.88, -11.6, "act1->ch1_thunder",  -0.22),
        (217.00, -11.4, "ch1->ch2_thunder",    0.18),
        (300.78, -11.8, "ch2->ch3_thunder",   -0.18),
        (390.20, -11.6, "ch3->guard_thunder",  0.22),
        (448.04, -12.2, "guard->fin_thunder", -0.18),
    ]:
        place(ts, "thunder_swoosh", db, tag, align="peak", pan=pan)

    # F. STRICT whip_cut cap: 5 total (0.60/min <= 0.75/min!)
    for i, wt in enumerate([15.0, 64.0, 186.8, 250.3, 431.8]):
        place(wt, "whip_cut", -18.2, f"whip_{i+1:02d}", align="peak", pan=0.35 if i % 2 == 0 else -0.35, semi=((i % 3) - 1) * 0.4)

    # G. Mechanical stopwatch ticks, Morse burst & heartbeats
    n_ticks = 0
    n_ticks += add_clock_ticks(sfx_bus, pal, 131.60, 133.90, 2.4, 3.8, -15.6)
    n_ticks += add_clock_ticks(sfx_bus, pal, 188.80, 195.00, 2.0, 3.2, -16.0)
    n_ticks += add_clock_ticks(sfx_bus, pal, 242.80, 252.30, 1.8, 3.0, -16.0)
    n_ticks += add_clock_ticks(sfx_bus, pal, 262.40, 275.40, 2.0, 3.6, -15.6)
    n_ticks += add_clock_ticks(sfx_bus, pal, 424.20, 429.40, 2.2, 3.2, -16.0)
    n_morse = add_morse_burst(sfx_bus, pal, 335.00, "-- .- .. -.  ..-. .- -.- .  ", -12.4)
    place(334.95, "typing_fast", -14.8, "telegraph_typing_burst", pan=-0.2)
    add_heartbeat_bed(sfx_bus, pal["heartbeat"], 241.30, 275.40, -12.2, 500.0, 350.0)
    add_heartbeat_bed(sfx_bus, pal["heartbeat"], 275.75, 291.00, -10.4, 250.0, 600.0)

    # H. Word-locked Chimes, Page Turns, Pen Marks, Wood Taps, Cloth
    for ts, ck, db, tag in [
        (kl["num_16_cold"], "chime_lo", -11.4, "num_16_cold"),
        (kl["num_19_cold"], "chime_hi", -13.6, "num_19_cold"),
        (kl["dec_21_1921"], "chime_lo", -12.2, "yr_1921"),
        (kl["dr_joseph_cyr"], "chime_lo", -11.2, "name_joseph_cyr"),
        (kl["mar_1951"], "chime_lo", -12.0, "yr_mar_1951"),
        (kl["days_recruit"], "chime_hi", -13.2, "word_days"),
        (kl["jun_15_1951"], "chime_hi", -13.6, "date_jun15_1951"),
        (kl["num_16_surg"], "chime_lo", -11.2, "num_16_surg"),
        (kl["num_19_surg"], "chime_hi", -13.6, "num_19_surg"),
        (kl["survived"] + 0.35, "chime_hi", -13.0, "num_0_deaths_survived"),
        (kl["oct_1951"], "chime_lo", -11.6, "date_oct_1951"),
        (kl["yr_1952_life"], "chime_hi", -13.6, "yr_1952_life"),
        (kl["yr_1955_jones"], "chime_lo", -11.6, "yr_1955_jones"),
        (kl["yr_1956"] + 0.15, "chime_hi", -13.4, "yr_1956"),
        (kl["yr_1982"], "chime_lo", -11.8, "yr_1982"),
    ]:
        place(ts, ck, db, tag, pan=0.25 if ck == "chime_hi" else -0.25)

    for ts, db, tag, semi in [
        (26.50, -11.4, "page_cold_open_textbook", 0.0),
        (80.00, -12.8, "page_st_martins_creds", 0.3),
        (105.30, -12.8, "page_cyr_degrees", -0.2),
        (189.80, -11.8, "page_dental_manual_1", 0.2),
        (190.90, -12.2, "page_dental_manual_2", -0.4),
        (261.80, -11.0, "page_taylors_rip_open", -0.3),
        (265.30, -12.2, "page_taylors_chest", 0.4),
        (306.00, -12.0, "page_newspapers_press", 0.0),
        (393.80, -12.0, "page_life_1952_spread", 0.2),
        (426.70, -11.4, "page_inmate_life_1956", -0.2),
        (458.60, -13.0, "page_final_book_close", -0.5),
    ]:
        place(ts, "page_turn", db, tag, pan=-0.2, semi=semi)

    for i, (ts, db, tag) in enumerate([
        (120.00, -13.6, "pen_enlistment_stamp"),
        (85.60, -14.2, "pen_east_coast_map"),
        (159.80, -14.4, "pen_ship_cross_section"),
        (279.40, -14.0, "pen_surgical_ledger_01"),
        (283.20, -14.0, "pen_surgical_ledger_16"),
        (315.00, -13.8, "pen_grand_falls_map"),
        (374.30, -13.6, "pen_discharge_stamp"),
    ]):
        place(ts, "pen", db, tag, pan=0.2, idx=i)

    place(272.20, "cloth_rustle", -13.2, "cloth_sterile_gown")
    place(115.30, "typing_fast", -15.0, "typing_enlistment_papers", pan=0.22)
    for i, (ts, tag) in enumerate([
        (74.90, "tap_alias_french"),
        (83.30, "tap_alias_payne"),
        (407.60, "tap_alias_ben_jones"),
        (416.80, "tap_huntsville_badge"),
    ]):
        place(ts, "wood_tap", -11.8, tag, pan=0.26 if i % 2 == 0 else -0.26, semi=-0.4 + i * 0.35)

    print("5/6 Mastering I=-15.1 LUFS, WAV TP<=-2.4 dBTP, checking AAC 320k...")
    mix_raw = vo_stereo + score_bus + room_bed + sfx_bus
    tf_n = int(1.2 * SR)
    mix_raw[-tf_n:] *= cosine_fade(tf_n, False)[:, None]
    cur_lufs = measure_lufs(mix_raw, tmp_lufs)
    mix_raw *= db_to_lin(-15.0 - cur_lufs)

    pre_wav = WORK_DIR / "_prelimit_v6.wav"
    out_wav = OUT_DIR / "mix.wav"
    sf.write(str(pre_wav), mix_raw, SR, subtype="FLOAT")
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(pre_wav),
        "-af", "aresample=192000,alimiter=limit=0.70:attack=1.5:release=65:level=false:asc=false:latency=true,aresample=48000",
        "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "2", str(out_wav),
    ], check=True)
    pre_wav.unlink(missing_ok=True)

    final_pcm, _ = sf.read(str(out_wav), dtype="int16")
    assert len(final_pcm) == total_samples
    wav_m = measure_full_fern(out_wav)
    tmp_aac = WORK_DIR / "_aac320_v6.m4a"
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(out_wav), "-c:a", "aac", "-b:a", "320k", "-ar", str(SR), str(tmp_aac)], check=True)
    aac_m = measure_full_fern(tmp_aac)
    tmp_aac.unlink(missing_ok=True)

    print("V6 WAV     :", json.dumps(wav_m))
    print("V6 AAC 320k:", json.dumps(aac_m))

    # Measure pocket RMS depths
    raw_mono = np.mean(final_pcm.astype(np.float32) / 32768.0, axis=1)
    p_depths = []
    for p in pockets:
        i0, i1 = int((p["outStartSec"] + 0.1) * SR), int((p["outEndSec"] - 0.1) * SR)
        db_val = round(20.0 * math.log10(float(np.sqrt(np.mean(raw_mono[i0:i1] ** 2))) + 1e-12), 1)
        p_depths.append({"id": p["id"], "startSec": round(p["outStartSec"], 3), "endSec": round(p["outEndSec"], 3), "durSec": p["durSec"], "rmsDb": db_val})
    print("POCKET RMS :", p_depths)

    print("6/6 Splitting mix.wav into 3 bit-exact FLAC parts...")
    for old in OUT_DIR.glob("mix_p*.flac"):
        old.unlink()
    part_len = total_samples // 3
    flac_parts, rt_chunks = [], []
    for i in range(3):
        a = i * part_len
        b = total_samples if i == 2 else (i + 1) * part_len
        fp = OUT_DIR / f"mix_p{i + 1}.flac"
        subprocess.run([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(out_wav),
            "-af", f"atrim=start_sample={a}:end_sample={b},asetpts=PTS-STARTPTS",
            "-compression_level", "8", "-sample_fmt", "s16", str(fp),
        ], check=True)
        mb = round(fp.stat().st_size / 1e6, 2)
        assert mb <= 25.0, f"{fp.name} too large: {mb} MB"
        flac_parts.append({"file": fp.name, "samples": int(b - a), "startSample": int(a), "endSample": int(b), "mb": mb})
        rt_w = WORK_DIR / f"_rt_{i + 1}.wav"
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(fp), "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "2", str(rt_w)], check=True)
        pc, _ = sf.read(str(rt_w), dtype="int16")
        rt_w.unlink(missing_ok=True)
        rt_chunks.append(pc)
    rt_all = np.concatenate(rt_chunks, axis=0)
    max_diff = int(np.max(np.abs(rt_all.astype(np.int32) - final_pcm.astype(np.int32))))
    assert max_diff == 0, f"FLAC diff={max_diff}"

    report = {
        "slug": "demara_v4",
        "audioEdition": "v6_fern_calibrated_subbass_wide_11cues",
        "mixSampleCount": int(len(final_pcm)),
        "totalFrames": total_frames,
        "fps": FPS,
        "durationSec": round(dur_sec, 6),
        "leadInSec": LEAD_IN_SEC,
        "extraTailSec": EXTRA_TAIL_SEC,
        "sampleRate": SR,
        "channels": 2,
        "aacBitrateKbps": 320,
        "musicCueCount": len(score_cues),
        "uniqueMusicStems": len(set(c[3] for c in score_cues)),
        "whipCutCount": 5,
        "discreteCueCount": len(cues),
        "stopwatchTickCount": n_ticks,
        "morseClickCount": n_morse,
        "pockets": p_depths,
        "ebur128": {"integratedLufs": wav_m["integratedLufs"], "lraLu": wav_m["lraLu"], "truePeakDbfs": wav_m["truePeakDbfs"]},
        "wavMetrics": wav_m,
        "postAac320kCheck": aac_m,
        "flacRoundtripExact": True,
        "flacMaxPcmDiff": max_diff,
        "flacParts": flac_parts,
    }
    (OUT_DIR / "audio_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    (OUT_DIR / "sfx_sync.json").write_text(json.dumps({"audioEdition": report["audioEdition"], "leadInSec": LEAD_IN_SEC, "totalFrames": total_frames, "pockets": p_depths, "cues": cues}, indent=2), encoding="utf-8")
    print("=== AUDIO V6 COMPLETE (max_diff=0) ===")


if __name__ == "__main__":
    main()

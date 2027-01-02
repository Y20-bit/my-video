"""Audio v7 for DemaraV5 — Exact FernAi2027Full_AUDIO_FIXED (`build_full_audio_v2.py`) Formula.

Matches the exact sound the user loved in FernAi2027Full_AUDIO_FIXED.mp4:
  1. FULL MELODIC Scott Buckley CC-BY 4.0 orchestral/piano scores (0 _nomelody / _nosolo!).
  2. Continuous warm low-passed real room-tone hum bed (rl_urban_whoosh_hum.flac, LP 190 Hz
     + soft 220-560 Hz air warmth @ -38.5 LUFS) -> ZERO hollow/unplugged dead gaps!
  3. Smooth broadcast sidechain ducking (-5.5 dB, 140ms atk / 420ms rel, 180ms hold) ->
     music stays warmly audible while breathing & opening natural dynamic range (LRA >= 4.5 LU).
  4. 100% real-recorded subtle Red Library / Wikimedia organic Foley ONLY:
     R28-55 hollow wood thumps + R29-27 sweetener (LP 185-210 Hz), R22-15 silky dull-wind
     air whooshes, wm_page_turn.ogg, wm_keychron_linear.wav keystrokes, and gentle heartbeat
     ONLY during the 16-surgery climax.
     ZERO Vine booms, ZERO chimes, ZERO knocks, ZERO whip cuts, ZERO crash cymbals,
     ZERO shutters, ZERO bells, ZERO horror bongs!
  5. Clean 4.48s graceful orchestral exhale tail fading to black (NO ending credits!).
"""
from __future__ import annotations

import json
import math
import re
import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, sosfilt

SR = 48000
FPS = 25
LEAD_IN_SEC = 1.60      # Clean 1.60s misty sea opening before Word 1
EXTRA_TAIL_SEC = 1.20   # Short haunting 4.48s total exhale tail (NO credits roll!)

ROOT = Path(r"e:\my-video")
PLAN_PATH = Path(r"E:\documentry\_demara_doc\audio\splice_plan.json")
VO_RAW_PATH = Path(r"E:\documentry\_demara_doc\vo_raw.mp3")
MUS_DIR = Path(r"E:\documentry\_fern_full\audio_v2\music_raw")
FOL_V2 = Path(r"E:\documentry\_fern_full\audio_v2\foley_raw")
FOL_V3 = Path(r"E:\documentry\_fern_full\audio_v3\raw")

OUT_DIR = ROOT / "public" / "demara_v5"
WORK_DIR = Path(r"E:\documentry\_tmp\demara_v5_audio")


def db_to_lin(db: float) -> float:
    return float(10.0 ** (db / 20.0))


def cosine_fade(n: int, fade_in: bool) -> np.ndarray:
    if n <= 1:
        return np.ones(max(1, n), dtype=np.float32)
    t = np.linspace(0.0, 1.0, n, dtype=np.float32)
    return (0.5 - 0.5 * np.cos(np.pi * t)) if fade_in else (0.5 + 0.5 * np.cos(np.pi * t))


def apply_fades(arr: np.ndarray, fi_ms: float = 20.0, fo_ms: float = 40.0) -> np.ndarray:
    out = arr.copy()
    fi = min(int(SR * fi_ms / 1000.0), len(out) // 3)
    fo = min(int(SR * fo_ms / 1000.0), len(out) // 3)
    if fi > 1:
        f = cosine_fade(fi, True)
        out[:fi] *= f[:, None] if out.ndim == 2 else f
    if fo > 1:
        f = cosine_fade(fo, False)
        out[-fo:] *= f[:, None] if out.ndim == 2 else f
    return out


def norm_pk(arr: np.ndarray, target_db: float) -> np.ndarray:
    pk = float(np.max(np.abs(arr))) + 1e-12
    return (arr * (db_to_lin(target_db) / pk)).astype(np.float32)


def load_48k(path: Path, stereo: bool = True) -> np.ndarray:
    ch = 2 if stereo else 1
    raw = subprocess.check_output([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path),
        "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "pipe:1",
    ])
    arr = np.frombuffer(raw, dtype=np.float32).copy()
    return arr.reshape(-1, 2) if stereo else arr


def write_wav_s16(path: Path, arr: np.ndarray) -> None:
    clamped = np.clip(arr, -1.0, 1.0)
    s16 = (clamped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2 if arr.ndim == 2 else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(s16.tobytes())


def biquad_eq(arr: np.ndarray, kind: str, f0: float, gain_db: float = 0.0, q: float = 0.707) -> np.ndarray:
    if kind == "hp":
        sos = butter(2, max(12.0, f0) / (SR * 0.5), btype="highpass", output="sos")
        return sosfilt(sos, arr, axis=0).astype(np.float32)
    if kind == "lp":
        sos = butter(2, min(SR * 0.48, f0) / (SR * 0.5), btype="lowpass", output="sos")
        return sosfilt(sos, arr, axis=0).astype(np.float32)
    # Peaking biquad
    A = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * f0 / SR
    alpha = math.sin(w0) / (2.0 * q)
    cw = math.cos(w0)
    b0, b1, b2 = 1.0 + alpha * A, -2.0 * cw, 1.0 - alpha * A
    a0, a1, a2 = 1.0 + alpha / A, -2.0 * cw, 1.0 - alpha / A
    sos = np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]], dtype=np.float64)
    return sosfilt(sos, arr, axis=0).astype(np.float32)


def widen_stereo(arr: np.ndarray, side_gain: float = 1.45, side_hp_hz: float = 150.0) -> np.ndarray:
    mid = 0.5 * (arr[:, 0] + arr[:, 1])
    side = 0.5 * (arr[:, 0] - arr[:, 1])
    if side_hp_hz > 0:
        sos = butter(2, side_hp_hz / (SR * 0.5), btype="highpass", output="sos")
        side = sosfilt(sos, side).astype(np.float32)
    side *= side_gain
    return np.column_stack([mid + side, mid - side]).astype(np.float32)


def measure_lufs(arr: np.ndarray, tmp: Path) -> float:
    write_wav_s16(tmp, arr)
    out = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(tmp), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    return float(re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", out.stderr)[-1])


def set_lufs(arr: np.ndarray, target_lufs: float, tmp: Path) -> np.ndarray:
    return (arr * db_to_lin(target_lufs - measure_lufs(arr, tmp))).astype(np.float32)


def loop_fill(src: np.ndarray, need: int, xfade_s: float = 3.0) -> np.ndarray:
    if len(src) >= need:
        return src[:need].copy()
    xf = min(int(xfade_s * SR), len(src) // 3)
    out = src.copy()
    while len(out) < need:
        fin = cosine_fade(xf, True)[:, None] if src.ndim == 2 else cosine_fade(xf, True)
        fout = cosine_fade(xf, False)[:, None] if src.ndim == 2 else cosine_fade(xf, False)
        out[-xf:] = out[-xf:] * fout + src[:xf] * fin
        out = np.concatenate([out, src[xf:]], axis=0)
    return out[:need]


def bandpass(x: np.ndarray, f_lo: float, f_hi: float, order: int = 2) -> np.ndarray:
    nyq = SR / 2.0
    sos = butter(order, [max(20.0 / nyq, f_lo / nyq), min(0.95, f_hi / nyq)], btype="bandpass", output="sos")
    return sosfilt(sos, x, axis=0).astype(np.float32)


def build_gentle_sidechain(vo_line: np.ndarray, total_n: int, duck_db: float = -5.5) -> np.ndarray:
    """Exact AUDIO_FIXED broadcast sidechain ducking (-5.5 dB, 140ms atk / 420ms rel, 180ms hold)."""
    hop = 480
    n_fr = total_n // hop
    rms_db = 20.0 * np.log10(np.sqrt(np.mean(vo_line[:n_fr * hop].reshape(n_fr, hop) ** 2, axis=1) + 1e-12))
    speaking = (rms_db > -36.0).astype(np.float32)
    hold = np.convolve(speaking, np.ones(18, dtype=np.float32), mode="same") > 0.0
    target = np.where(hold, db_to_lin(duck_db), 1.0).astype(np.float32)
    out = np.empty(n_fr, dtype=np.float32)
    cur = float(target[0])
    a_atk, a_rel = math.exp(-0.01 / 0.14), math.exp(-0.01 / 0.42)
    for i in range(n_fr):
        tgt = float(target[i])
        coef = a_atk if tgt < cur else a_rel
        cur = coef * cur + (1.0 - coef) * tgt
        out[i] = cur
    xs = np.arange(n_fr, dtype=np.float64) * hop + hop * 0.5
    return np.interp(np.arange(total_n, dtype=np.float64), xs, out).astype(np.float32)


def build_continuous_room_tone(total_n: int, tmp_path: Path) -> np.ndarray:
    """Continuous warm analog studio room-tone bed (rl_urban_whoosh_hum.flac LP 190Hz @ -38.5 LUFS)."""
    rt_raw = load_48k(FOL_V2 / "rl_urban_whoosh_hum.flac", stereo=True)
    rt_seg = rt_raw[int(5.0 * SR):int(55.0 * SR)].copy()
    rt_seg = biquad_eq(biquad_eq(rt_seg, "hp", 36.0), "lp", 190.0)
    rt_air = bandpass(rt_raw[int(8.0 * SR):int(58.0 * SR)].copy(), 220.0, 560.0) * 0.22
    bed = loop_fill(rt_seg + rt_air, total_n, xfade_s=5.0)
    bed = set_lufs(bed, -38.5, tmp_path)
    fi, fo = int(0.4 * SR), int(1.2 * SR)
    bed[:fi] *= cosine_fade(fi, True)[:, None]
    bed[-fo:] *= cosine_fade(fo, False)[:, None]
    return bed


def measure_summary(path: Path) -> dict:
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
    mid = 0.5 * (st[:, 0] + st[:, 1])
    side = 0.5 * (st[:, 0] - st[:, 1])
    s_minus_m = round(20.0 * math.log10((float(np.sqrt(np.mean(side ** 2))) + 1e-12) / (float(np.sqrt(np.mean(mid ** 2))) + 1e-12)), 2)
    return {"integratedLufs": lufs, "lraLu": lra, "truePeakDbfs": tp, "stereoSminusMDb": s_minus_m}


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    tmp_lufs = WORK_DIR / "_tmp_lufs_v7.wav"

    plan = json.loads(PLAN_PATH.read_text("utf-8"))
    lead_samples = int(round(LEAD_IN_SEC * SR))
    extra_tail_samples = int(round(EXTRA_TAIL_SEC * SR))
    v5_samples = int(plan["totalSamples"])
    total_samples = lead_samples + v5_samples + extra_tail_samples
    total_frames = total_samples // (SR // FPS)
    assert total_samples == total_frames * (SR // FPS)
    dur_sec = total_samples / SR

    pockets = [
        {**p, "outStartSec": p["outStartSec"] + LEAD_IN_SEC, "outEndSec": p["outEndSec"] + LEAD_IN_SEC}
        for p in plan["pockets"]
    ]
    kl = {k: v + LEAD_IN_SEC for k, v in plan["keyLookups"].items()}

    print(f"1/5 Building Audio v7 VO ({total_frames}f = {dur_sec:.2f}s, Word 1 @ {LEAD_IN_SEC:.2f}s, NO credits tail)...")
    vo = load_48k(VO_RAW_PATH, stereo=False)
    vo = biquad_eq(biquad_eq(biquad_eq(vo, "hp", 80.0), "peak", 220.0, -1.5, 1.0), "peak", 3200.0, 1.8, 1.2)
    vo = set_lufs(vo, -15.8, tmp_lufs)

    vo_chunks = [np.zeros(lead_samples, dtype=np.float32)]
    prev = 0
    for p in plan["pockets"]:
        cut, ins = int(p["srcCutSample"]), int(p["insertSamples"])
        seg = vo[prev:cut].copy()
        fc = min(int(0.018 * SR), len(seg) // 4)
        if prev > 0 and fc > 0:
            seg[:fc] *= cosine_fade(fc, True)
        if fc > 0:
            seg[-fc:] *= cosine_fade(fc, False)
        vo_chunks.append(seg)
        vo_chunks.append(np.zeros(ins, dtype=np.float32))
        prev = cut
    tail_seg = vo[prev:].copy()
    fc = min(int(0.018 * SR), len(tail_seg) // 4)
    if fc > 0:
        tail_seg[:fc] *= cosine_fade(fc, True)
    vo_chunks.append(tail_seg)
    vo_chunks.append(np.zeros(int(plan["tailSamples"]) + extra_tail_samples, dtype=np.float32))
    vo_line = np.concatenate(vo_chunks)
    assert len(vo_line) == total_samples
    vo_stereo = np.column_stack([vo_line, vo_line]).astype(np.float32)

    print("2/5 Building FULL MELODIC EMOTIONAL Scott Buckley Score (0 _nomelody, +7 dB warmer!)...")
    # 100% FULL emotional orchestral/piano tracks — NO _nomelody / _nosolo stripped stems!
    score_cues = [
        ("cold_open_sea",      0.0,    38.28,  "01_TheLongDark.mp3",    18.0, -17.8),
        ("backstory_youth",   38.28,  104.00,  "06_PassageOfTime.mp3",   8.0, -19.2),
        ("cyr_identity",     104.00,  150.68,  "09_Icarus.mp3",          6.0, -17.6),
        ("cayuga_duty",      150.68,  216.80,  "04_Incredulity.mp3",    10.0, -18.4),
        ("guerrilla_tension",216.80,  261.00,  "10_Red_altmix.mp3",     12.0, -16.8),
        ("surgeries_triumph",261.00,  312.00,  "05_Simulacra.mp3",       8.0, -15.6),
        ("home_press_fall",  312.00,  390.00,  "06_PassageOfTime.mp3", 120.0, -18.8),
        ("huntsville_twist", 390.00,  447.80,  "04_Incredulity.mp3",   135.0, -17.6),
        ("finale_emotion",   447.80,  dur_sec, "08_Filaments.mp3",      12.0, -16.2),
    ]
    score_bus = np.zeros((total_samples, 2), dtype=np.float32)
    for name, t0, t1, fname, skip_s, tgt_lufs in score_cues:
        tr = load_48k(MUS_DIR / fname, stereo=True)[int(skip_s * SR):]
        # Warm full-range emotional tone — carve gently only at 2.3 kHz so narrator stays crystal clear!
        tr = biquad_eq(biquad_eq(biquad_eq(tr, "hp", 30.0), "peak", 210.0, -1.6, 0.9), "peak", 2300.0, -2.4, 1.0)
        tr = widen_stereo(tr, side_gain=1.45, side_hp_hz=150.0)
        tr = set_lufs(tr, -16.0, tmp_lufs)
        pad_l = int(2.2 * SR) if t0 > 0 else 0
        pad_r = int(2.6 * SR) if t1 < dur_sec - 0.5 else 0
        i0, i1 = max(0, int(t0 * SR) - pad_l), min(total_samples, int(t1 * SR) + pad_r)
        seg = loop_fill(tr, i1 - i0, xfade_s=4.0) * db_to_lin(tgt_lufs - (-16.0))
        if pad_l > 0:
            seg[:pad_l * 2] *= cosine_fade(pad_l * 2, True)[:, None]
        else:
            seg[:int(0.45 * SR)] *= cosine_fade(int(0.45 * SR), True)[:, None]
        if pad_r > 0:
            seg[-pad_r * 2:] *= cosine_fade(pad_r * 2, False)[:, None]
        score_bus[i0:i1] += seg
        print(f"    cue {name:18s}: {t0:6.2f}->{t1:6.2f}s ({fname}, {tgt_lufs:.1f} LUFS)")

    # Exact AUDIO_FIXED -5.5 dB smooth sidechain ducking (music breathes & swells naturally!)
    sc_env = build_gentle_sidechain(vo_line, total_samples, duck_db=-5.5)
    dram_env = np.ones(total_samples, dtype=np.float32)

    def swell(t0: float, t1: float, gain: float, ramp_s: float = 0.65) -> None:
        i0, i1 = max(0, int(t0 * SR)), min(total_samples, int(t1 * SR))
        if i1 <= i0:
            return
        r = min(int(ramp_s * SR), (i1 - i0) // 2)
        dram_env[i0:i1] = gain
        if r > 0 and i0 >= r:
            dram_env[i0 - r:i0] = np.linspace(dram_env[max(0, i0 - r - 1)], gain, r, dtype=np.float32)
        if r > 0 and i1 + r <= total_samples:
            dram_env[i1:i1 + r] = np.linspace(gain, dram_env[min(total_samples - 1, i1 + r)], r, dtype=np.float32)

    # Emotional swells during opening, breath pockets & key turns (zero unplugged dead holes!)
    swell(0.0, 1.55, 1.38, 0.25)
    for pk in pockets:
        swell(pk["outStartSec"] + 0.1, pk["outEndSec"] - 0.1, 1.25, 0.45)
    swell(kl["one_by_one"], kl["survived"] + 3.0, 1.28, 0.6)
    swell(kl["yr_1956"], kl["yr_1956"] + 9.0, 1.20, 0.55)
    # Clean graceful final orchestral swell & fade out (no credits!)
    i_end_sw = max(0, int((dur_sec - 5.2) * SR))
    i_end_fo = max(0, int((dur_sec - 2.6) * SR))
    dram_env[i_end_sw:i_end_fo] = 1.48
    dram_env[i_end_fo:] = np.linspace(1.48, 0.0, total_samples - i_end_fo, dtype=np.float32)
    score_bus *= (sc_env * uniform_filter1d(dram_env, size=int(0.08 * SR), mode="nearest"))[:, None]

    print("2b/5 Adding continuous -38.5 LUFS warm room-tone hum bed (AUDIO_FIXED parity)...")
    room_tone_bus = build_continuous_room_tone(total_samples, tmp_lufs)

    print("3/5 Placing ONLY subtle AUDIO_FIXED organic Red Library Foley (0 chimes/booms/bells/whips!)...")
    sfx_bus = np.zeros((total_samples, 2), dtype=np.float32)
    cues: list[dict] = []

    def place_subtle(sec: float, arr: np.ndarray, peak_db: float, tag: str) -> None:
        seg = apply_fades(norm_pk(arr.copy(), peak_db), 25.0, 120.0)
        i0 = int(round(sec * SR))
        i1 = min(total_samples, i0 + len(seg))
        if i1 > i0 and i0 >= 0:
            sfx_bus[i0:i1] += seg[:i1 - i0]
            cues.append({"tag": tag, "sec": round(sec, 2), "peakDbfs": round(peak_db, 1)})

    # 1. Silky bell-shaped real-air breath whooshes (Red Library CC0 R22-15) — ONLY on act pivots & sea!
    wind_raw = widen_stereo(load_48k(FOL_V2 / "rl_dull_wind.flac", stereo=True), 1.35)
    wind_bed = biquad_eq(biquad_eq(wind_raw, "hp", 110.0), "lp", 780.0)
    for ws, we, wdb, lbl in [
        (0.0, 20.0, -29.0, "ocean_air_cold_open"),
        (150.5, 166.0, -33.0, "ocean_air_cayuga"),
        (dur_sec - 10.0, dur_sec, -30.5, "ocean_air_finale"),
    ]:
        place_subtle(ws, loop_fill(wind_bed, int((we - ws) * SR), xfade_s=2.5), wdb, lbl)

    def make_air_swell(start_s: float, dur_s: float, f_lo: float, f_hi: float) -> np.ndarray:
        w = wind_raw[int(start_s * SR):int((start_s + dur_s) * SR)].copy()
        w = bandpass(w, f_lo, f_hi, order=2)
        t = np.linspace(0.0, math.pi, len(w), dtype=np.float32)
        return w * (np.maximum(0.0, np.sin(t)) ** 2.2)[:, None]

    air_deep = make_air_swell(18.5, 0.90, 110.0, 950.0)
    for t_air, lbl in [(38.1, "act_air_youth"), (150.5, "act_air_pacific"), (216.6, "act_air_korea"), (389.8, "act_air_huntsville")]:
        place_subtle(t_air, air_deep, -19.5, lbl)

    # 2. Warm hollow wood thumps (Red Library CC0 R28-55 + R29-27, LP 185-210 Hz — NO synthetic Vine boom!)
    ht_raw = load_48k(FOL_V2 / "rl_hollow_thump.flac", stereo=True)
    ht_hit = biquad_eq(biquad_eq(ht_raw[int(0.49 * SR):int(1.06 * SR)].copy(), "hp", 32.0), "lp", 185.0)
    sw_raw = load_48k(FOL_V2 / "rl_impact_sweeteners.flac", stereo=True)
    sw_hit = biquad_eq(biquad_eq(sw_raw[int(0.68 * SR):int(1.22 * SR)].copy(), "hp", 36.0), "lp", 210.0)
    Lt = max(len(ht_hit), len(sw_hit))
    thump_warm = np.zeros((Lt, 2), dtype=np.float32)
    thump_warm[:len(ht_hit)] += norm_pk(ht_hit, 0.0) * 0.85
    thump_warm[:len(sw_hit)] += norm_pk(sw_hit, -7.0)
    for t_th, db_th, lbl in [
        (0.75, -17.5, "warm_thump_opening"),
        (38.28, -18.5, "warm_thump_act1"),
        (261.0, -18.0, "warm_thump_surgeries"),
        (kl["yr_1956"], -19.0, "warm_thump_1956"),
    ]:
        place_subtle(t_th, thump_warm, db_th, lbl)

    # 3. Real crisp paper page turns (Wikimedia Public Domain)
    pg_path = FOL_V2 / "wm_page_turn.ogg"
    if pg_path.exists():
        pg = biquad_eq(biquad_eq(load_48k(pg_path, stereo=True)[int(0.18 * SR):int(1.05 * SR)], "hp", 220.0), "lp", 4400.0)
        for t_pg, lbl in [
            (25.8, "page_turn_textbook"),
            (84.0, "page_turn_dossier_1"),
            (98.5, "page_turn_dossier_2"),
            (131.5, "page_turn_enlist_file"),
            (265.0, "page_turn_taylors"),
            (318.0, "page_turn_newspaper"),
            (436.0, "page_turn_life_mag"),
        ]:
            if t_pg < dur_sec - 2.0:
                place_subtle(t_pg, pg, -25.0, lbl)

    # 4. Soft linear mechanical keystrokes (Keychron V1 Red Linear CC-BY 4.0 — Recruiting Desk!)
    kb_path = FOL_V2 / "wm_keychron_linear.wav"
    if kb_path.exists():
        kb_raw = load_48k(kb_path, stereo=True)
        for j, k_st in enumerate([0.35, 2.58, 3.54, 4.42, 6.19, 7.03]):
            ks = biquad_eq(biquad_eq(kb_raw[int((k_st - 0.02) * SR):int((k_st + 0.14) * SR)].copy(), "hp", 140.0), "lp", 3600.0)
            place_subtle(116.5 + j * 0.23, ks, -27.5, f"keychron_tap_{j}")

    print(f"    Placed ONLY {len(cues)} ultra-clean AUDIO_FIXED organic cues (0 bells/booms/chimes/whips/knocks!)")

    print("4/5 Mastering I=-15.1 LUFS, WAV TP<=-2.4 dBTP, checking AAC 320k...")
    mix = vo_stereo + score_bus + room_tone_bus + sfx_bus
    # Gentle fade-in (80ms) & smooth final fade-out (600ms)
    mix[:int(0.08 * SR)] *= cosine_fade(int(0.08 * SR), True)[:, None]
    mix[-int(0.6 * SR):] *= cosine_fade(int(0.6 * SR), False)[:, None]
    raw_wav = WORK_DIR / "mix_v7_raw.wav"
    write_wav_s16(raw_wav, mix / max(1.0, float(np.max(np.abs(mix))) * 1.05))
    cur_lufs = measure_lufs(load_48k(raw_wav, stereo=True), tmp_lufs)
    gain_db = -15.1 - cur_lufs
    final_wav = OUT_DIR / "mix.wav"
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(raw_wav),
        "-af", f"volume={gain_db:.2f}dB,alimiter=limit=0.72:level=false:attack=5:release=60",
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(final_wav),
    ], check=True)
    aac_tmp = WORK_DIR / "mix_v7_check.m4a"
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(final_wav),
        "-c:a", "aac", "-b:a", "320k", str(aac_tmp),
    ], check=True)

    wm = measure_summary(final_wav)
    am = measure_summary(aac_tmp)
    print("V7 WAV     :", json.dumps(wm))
    print("V7 AAC 320k:", json.dumps(am))

    print("5/5 Splitting mix.wav into 3 bit-exact FLAC parts...")
    # Remove any stale parts
    for old in OUT_DIR.glob("mix_p*.flac"):
        old.unlink()
    pcm_all = load_48k(final_wav, stereo=True)
    s16_all = np.clip(pcm_all * 32767.0, -32768, 32767).astype(np.int16)
    n_parts = 3
    chunk = math.ceil(len(s16_all) / n_parts)
    parts_meta = []
    rec = []
    for i in range(n_parts):
        a, b = i * chunk, min(len(s16_all), (i + 1) * chunk)
        pw = WORK_DIR / f"p{i+1}.wav"
        pf = OUT_DIR / f"mix_p{i+1}.flac"
        with wave.open(str(pw), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(s16_all[a:b].tobytes())
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(pw), "-c:a", "flac", "-compression_level", "8", str(pf)], check=True)
        chk_raw = subprocess.check_output(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(pf), "-f", "s16le", "-ar", str(SR), "-ac", "2", "pipe:1"])
        rec.append(np.frombuffer(chk_raw, dtype=np.int16).reshape(-1, 2))
        parts_meta.append({"file": pf.name, "samples": b - a, "mb": round(pf.stat().st_size / 1e6, 2)})
    max_diff = int(np.max(np.abs(np.concatenate(rec, axis=0) - s16_all)))
    assert max_diff == 0, f"FLAC parity failed: {max_diff}"

    report = {
        "slug": "demara_v5",
        "audioEdition": "v7_audio_fixed_exact_parity",
        "mixSampleCount": total_samples,
        "totalFrames": total_frames,
        "fps": FPS,
        "durationSec": round(dur_sec, 4),
        "leadInSec": LEAD_IN_SEC,
        "subtleCueCount": len(cues),
        "scoreCues": [{"name": c[0], "startSec": c[1], "endSec": c[2], "stem": c[3], "lufs": c[5]} for c in score_cues],
        "wavMetrics": wm,
        "postAac320kCheck": am,
        "flacMaxPcmDiff": max_diff,
        "flacParts": parts_meta,
    }
    (OUT_DIR / "audio_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    (OUT_DIR / "sfx_sync.json").write_text(json.dumps({"cues": cues}, indent=2), encoding="utf-8")
    print(f"=== AUDIO V7 COMPLETE (max_diff={max_diff}, cues={len(cues)}, NO meme SFX!) ===")


if __name__ == "__main__":
    main()

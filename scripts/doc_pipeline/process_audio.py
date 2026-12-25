#!/usr/bin/env python3
"""
Repeatable Documentary Audio & Timeline Pipeline (Nitish-Rajput 60 fps standard).

Usage:
  1) Inspect speech chunks and pauses deterministically:
     python scripts/doc_pipeline/process_audio.py \
       --input path/to/voiceover.mp3 --inspect-pauses

  2) Process VO, tighten dead space, synthesize score & SFX, master & emit timeline:
     python scripts/doc_pipeline/process_audio.py \
       --input path/to/voiceover.mp3 \
       --beats slug-short/audio/beats.json \
       --out-dir public/slug \
       --work-dir slug-short/audio \
       --slug slug \
       --fps 60
"""

import argparse
import json
import math
import os
import re
import subprocess
import sys
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import scipy.io.wavfile as wavfile
from scipy import signal

SR = 48000


@dataclass
class Chunk:
    idx: int
    start_sec: float
    end_sec: float
    dur_sec: float


@dataclass
class Pause:
    after_chunk_idx: Optional[int]
    start_sec: float
    end_sec: float
    dur_sec: float


def decode_audio_mono(input_path: str, sr: int = SR) -> np.ndarray:
    cmd = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        input_path,
        "-ar",
        str(sr),
        "-ac",
        "1",
        "-f",
        "f32le",
        "pipe:1",
    ]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).copy()


def biquad_peaking(sig: np.ndarray, f0: float, gain_db: float, q: float = 1.2, sr: int = SR) -> np.ndarray:
    a_amp = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * np.pi * f0 / sr
    alpha = np.sin(w0) / (2.0 * q)
    a0 = 1.0 + alpha / a_amp
    b = np.array([1.0 + alpha * a_amp, -2.0 * np.cos(w0), 1.0 - alpha * a_amp], dtype=np.float64) / a0
    a = np.array([1.0, -2.0 * np.cos(w0) / a0, (1.0 - alpha / a_amp) / a0], dtype=np.float64)
    return signal.lfilter(b, a, sig).astype(np.float32)


def smooth_rms_compressor(
    sig: np.ndarray,
    thresh_db: float = -20.0,
    ratio: float = 3.2,
    attack_ms: float = 8.0,
    release_ms: float = 120.0,
    makeup_db: float = 2.4,
    sr: int = SR,
) -> np.ndarray:
    """Smooth attack/release RMS compressor preserving vocal dynamics (avoiding LRA brickwall)."""
    hop = int(sr * 0.002)  # 2 ms control grid for smooth, fast envelope
    n_blocks = max(1, len(sig) // hop)
    trimmed = sig[: n_blocks * hop].reshape(n_blocks, hop)
    block_rms = np.sqrt(np.mean(trimmed ** 2, axis=1) + 1e-12)

    dt = hop / sr
    att_coeff = math.exp(-dt / max(1e-4, attack_ms / 1000.0))
    rel_coeff = math.exp(-dt / max(1e-4, release_ms / 1000.0))

    env = np.empty(n_blocks, dtype=np.float64)
    cur = float(block_rms[0])
    for i in range(n_blocks):
        v = float(block_rms[i])
        coeff = att_coeff if v > cur else rel_coeff
        cur = coeff * cur + (1.0 - coeff) * v
        env[i] = cur

    env_db = 20.0 * np.log10(env + 1e-10)
    over = np.maximum(0.0, env_db - thresh_db)
    # Soft-knee 3 dB transition
    knee = 3.0
    knee_mask = (env_db > (thresh_db - knee / 2.0)) & (env_db < (thresh_db + knee / 2.0))
    soft_over = over.copy()
    if np.any(knee_mask):
        soft_over[knee_mask] = ((env_db[knee_mask] - thresh_db + knee / 2.0) ** 2) / (2.0 * knee)

    gain_db = -soft_over * (1.0 - 1.0 / ratio) + makeup_db
    # Never boost noise floor below -38 dB with extra gain beyond makeup
    block_gain = 10.0 ** (gain_db / 20.0)

    x_centers = (np.arange(n_blocks) + 0.5) * hop
    x_samples = np.arange(len(sig), dtype=np.float64)
    sample_gain = np.interp(x_samples, x_centers, block_gain).astype(np.float32)

    out = sig * sample_gain
    # Soft safety ceiling only near 0 dBFS
    peak = float(np.max(np.abs(out)))
    if peak > 0.92:
        out = np.tanh(out * (0.92 / peak)) / np.tanh(0.92) * 0.92
    return out.astype(np.float32)


def condition_voice(sig: np.ndarray, sr: int = SR) -> np.ndarray:
    """Apply subtle documentary voice polish per SPEC."""
    bh, ah = signal.butter(2, 80.0 / (sr / 2.0), btype="high")
    y = signal.lfilter(bh, ah, sig).astype(np.float32)
    y = biquad_peaking(y, 185.0, 2.4, q=0.95, sr=sr)
    y = biquad_peaking(y, 350.0, 1.2, q=1.10, sr=sr)
    y = biquad_peaking(y, 3100.0, 2.2, q=1.25, sr=sr)
    y = biquad_peaking(y, 7200.0, -1.5, q=1.20, sr=sr)
    y = smooth_rms_compressor(
        y,
        thresh_db=-20.0,
        ratio=3.2,
        attack_ms=8.0,
        release_ms=120.0,
        makeup_db=2.4,
        sr=sr,
    )
    return y


def detect_pauses_and_chunks(
    sig: np.ndarray,
    silence_db: float = -40.0,
    min_pause_sec: float = 0.14,
    sr: int = SR,
) -> Tuple[List[Chunk], List[Pause], float, float]:
    """
    Detect pauses < silence_db of duration >= min_pause_sec on a 10 ms RMS envelope,
    consistent with ffmpeg silencedetect. Returns (chunks, internal_pauses, lead_sec, tail_sec).
    """
    win = int(sr * 0.010)  # 10 ms
    n_win = len(sig) // win
    if n_win == 0:
        return [], [], 0.0, 0.0

    rms = np.sqrt(np.mean(sig[: n_win * win].reshape(n_win, win) ** 2, axis=1) + 1e-12)
    db = 20.0 * np.log10(rms)
    is_sil = db < silence_db

    raw_silences: List[Tuple[float, float]] = []
    in_sil = False
    s_idx = 0
    for i, val in enumerate(is_sil):
        if val and not in_sil:
            in_sil = True
            s_idx = i
        elif not val and in_sil:
            in_sil = False
            dur = (i - s_idx) * 0.010
            if dur >= min_pause_sec:
                raw_silences.append((s_idx * 0.010, i * 0.010))
    total_dur = len(sig) / sr
    if in_sil:
        dur = total_dur - s_idx * 0.010
        if dur >= min_pause_sec:
            raw_silences.append((s_idx * 0.010, total_dur))

    lead_sec = 0.0
    tail_sec = 0.0
    internal_silences: List[Tuple[float, float]] = []

    for s0, s1 in raw_silences:
        if s0 <= 0.02:
            lead_sec = s1
        elif s1 >= total_dur - 0.02:
            tail_sec = total_dur - s0
        else:
            internal_silences.append((s0, s1))

    # Also trim any sub-threshold (< min_pause_sec) true silence at very start/end so tail never stacks
    idx_start = 0
    while idx_start < len(is_sil) and is_sil[idx_start]:
        idx_start += 1
    lead_sec = max(lead_sec, idx_start * 0.010)

    idx_end = len(is_sil)
    while idx_end > idx_start and is_sil[idx_end - 1]:
        idx_end -= 1
    tail_sec = max(tail_sec, total_dur - idx_end * 0.010)

    # Build speech chunks between lead_sec, internal_silences, and (total_dur - tail_sec)
    speech_start = lead_sec
    speech_end = total_dur - tail_sec

    chunks: List[Chunk] = []
    pauses: List[Pause] = []
    cursor = speech_start
    for s0, s1 in internal_silences:
        if s0 > cursor + 0.04:
            idx = len(chunks)
            chunks.append(Chunk(idx=idx, start_sec=round(cursor, 4), end_sec=round(s0, 4), dur_sec=round(s0 - cursor, 4)))
            pauses.append(Pause(after_chunk_idx=idx, start_sec=round(s0, 4), end_sec=round(s1, 4), dur_sec=round(s1 - s0, 4)))
        cursor = s1

    if speech_end > cursor + 0.04:
        idx = len(chunks)
        chunks.append(Chunk(idx=idx, start_sec=round(cursor, 4), end_sec=round(speech_end, 4), dur_sec=round(speech_end - cursor, 4)))

    return chunks, pauses, round(lead_sec, 4), round(tail_sec, 4)


def raised_cosine_fade(n: int, fade_in: bool = True) -> np.ndarray:
    if n <= 0:
        return np.empty(0, dtype=np.float32)
    t = np.linspace(0.0, np.pi, n, dtype=np.float32)
    curve = 0.5 * (1.0 - np.cos(t))
    return curve if fade_in else (1.0 - curve)


def assign_chunks_to_beats(beats_cfg: List[Dict[str, Any]], chunks: List[Chunk]) -> List[List[Chunk]]:
    """
    Deterministic mapping from speech chunks -> beats.
    Supports explicit `chunkIndices`, `sourceRangeSec: [s, e]`, or proportional `autoMerge` fallback.
    """
    n_beats = len(beats_cfg)
    n_chunks = len(chunks)
    if n_beats == 0:
        raise ValueError("beats.json must contain at least one beat")
    if n_chunks == 0:
        raise ValueError("No speech chunks detected in input audio")

    has_explicit = any("chunkIndices" in b or "sourceRangeSec" in b for b in beats_cfg)
    assigned: List[List[Chunk]] = [[] for _ in range(n_beats)]

    if has_explicit:
        used = set()
        for bi, b in enumerate(beats_cfg):
            if "chunkIndices" in b and b["chunkIndices"] is not None:
                for ci in b["chunkIndices"]:
                    if ci < 0 or ci >= n_chunks:
                        raise ValueError(f"Beat '{b.get('id', bi)}' references out-of-range chunkIndex {ci} (0..{n_chunks-1})")
                    assigned[bi].append(chunks[ci])
                    used.add(ci)
            elif "sourceRangeSec" in b and b["sourceRangeSec"] is not None:
                r0, r1 = float(b["sourceRangeSec"][0]), float(b["sourceRangeSec"][1])
                for c in chunks:
                    mid = 0.5 * (c.start_sec + c.end_sec)
                    if r0 <= mid <= r1 and c.idx not in used:
                        assigned[bi].append(c)
                        used.add(c.idx)
            # If a beat in mixed mode omitted both, allow auto-fill later
        # Check if any beat is still empty (e.g. mixed beats)
        if any(len(a) == 0 for a in assigned):
            remaining = [c for c in chunks if c.idx not in used]
            empty_idxs = [i for i, a in enumerate(assigned) if len(a) == 0]
            if len(remaining) >= len(empty_idxs):
                for k, bi in enumerate(empty_idxs):
                    start_i = round(k * len(remaining) / len(empty_idxs))
                    end_i = round((k + 1) * len(remaining) / len(empty_idxs))
                    assigned[bi] = remaining[start_i:end_i]
            else:
                raise ValueError("Some beats have 0 mapped chunks and insufficient remaining chunks for fallback")
        return assigned

    # Full autoMerge proportional fallback based on transcript length
    weights = [max(1.0, float(len(b.get("transcript", "").strip()))) for b in beats_cfg]
    total_w = sum(weights)

    if n_chunks >= n_beats:
        # Allocate at least 1 chunk per beat, remainder proportionally
        counts = [1] * n_beats
        rem = n_chunks - n_beats
        raw_extra = [rem * (w / total_w) for w in weights]
        floors = [int(math.floor(x)) for x in raw_extra]
        for i in range(n_beats):
            counts[i] += floors[i]
        leftover = rem - sum(floors)
        order = sorted(range(n_beats), key=lambda i: raw_extra[i] - floors[i], reverse=True)
        for i in order[:leftover]:
            counts[i] += 1
        cur = 0
        for bi in range(n_beats):
            assigned[bi] = chunks[cur : cur + counts[bi]]
            cur += counts[bi]
    else:
        # Fewer chunks than beats: split proportionally by sub-slices
        cur = 0
        for bi in range(n_beats):
            c = chunks[min(n_chunks - 1, int(bi * n_chunks / n_beats))]
            assigned[bi] = [c]
    return assigned


def split_transcript_clauses(transcript: str, n_cues: int) -> List[str]:
    if n_cues <= 1:
        return [transcript.strip()]
    words = transcript.strip().split()
    if len(words) <= n_cues:
        out = words + [""] * (n_cues - len(words))
        return out[:n_cues]
    res: List[str] = []
    for i in range(n_cues):
        a = round(i * len(words) / n_cues)
        b = round((i + 1) * len(words) / n_cues)
        res.append(" ".join(words[a:b]))
    return res


def assemble_tight_voice(
    vo_cond: np.ndarray,
    beats_cfg: List[Dict[str, Any]],
    beat_chunks: List[List[Chunk]],
    lead_sec_cfg: float,
    tail_sec_cfg: float,
    max_gap: float,
    sr: int = SR,
) -> Tuple[np.ndarray, List[Dict[str, Any]], Dict[int, Tuple[float, float]]]:
    """
    Assemble tightened voiceover with 12 ms raised-cosine crossfades.
    Intra-beat pauses clamped to 0.07–0.12s; inter-beat pauses clamped to 0.13–max_gap (<= 0.16s).
    """
    fade_len = int(round(0.012 * sr))  # 12 ms raised-cosine
    pad_edge = 0.010  # 10 ms natural consonant breath margin from raw audio around chunk boundaries

    lead_gap = min(max(0.03, float(lead_sec_cfg)), 0.08)
    tail_gap = min(max(0.04, float(tail_sec_cfg)), 0.10)

    segments: List[np.ndarray] = []
    if lead_gap > 0:
        segments.append(np.zeros(int(round(lead_gap * sr)), dtype=np.float32))

    cursor_sec = lead_gap
    beat_meta: List[Dict[str, Any]] = []
    chunk_timings: Dict[int, Tuple[float, float]] = {}

    for bi, (b_cfg, ch_list) in enumerate(zip(beats_cfg, beat_chunks)):
        beat_voice_start = cursor_sec
        cues_meta: List[Dict[str, Any]] = []
        custom_cues = b_cfg.get("cueTexts")
        if isinstance(custom_cues, list) and len(custom_cues) == len(ch_list):
            cue_texts = [str(x) for x in custom_cues]
        else:
            cue_texts = split_transcript_clauses(b_cfg.get("transcript", ""), len(ch_list))

        for ci_local, ch in enumerate(ch_list):
            # Extract chunk audio with tiny edge margin so transients/tails aren't clipped
            s_sample = max(0, int(round((ch.start_sec - pad_edge) * sr)))
            e_sample = min(len(vo_cond), int(round((ch.end_sec + pad_edge) * sr)))
            piece = vo_cond[s_sample:e_sample].copy()
            if len(piece) > 2 * fade_len:
                piece[:fade_len] *= raised_cosine_fade(fade_len, fade_in=True)
                piece[-fade_len:] *= raised_cosine_fade(fade_len, fade_in=False)

            piece_start = cursor_sec
            piece_dur = len(piece) / sr
            piece_end = piece_start + piece_dur

            segments.append(piece)
            cursor_sec = piece_end

            # Effective speech bounds (excluding soft edge padding)
            eff_start = piece_start + (pad_edge if s_sample > 0 else 0.0)
            eff_end = piece_end - (pad_edge if e_sample < len(vo_cond) else 0.0)
            eff_end = max(eff_start + 0.05, eff_end)
            chunk_timings[ch.idx] = (eff_start, eff_end)

            cues_meta.append(
                {
                    "index": ch.idx,
                    "text": cue_texts[ci_local],
                    "startSec": round(eff_start, 4),
                    "endSec": round(eff_end, 4),
                }
            )

            # Pause after this chunk
            is_last_in_beat = ci_local == len(ch_list) - 1
            is_last_overall = bi == len(beats_cfg) - 1 and is_last_in_beat

            if not is_last_overall:
                if not is_last_in_beat:
                    next_ch = ch_list[ci_local + 1]
                    orig_gap = max(0.0, next_ch.start_sec - ch.end_sec)
                    # Subtract the two 10 ms margins already included around chunks so actual silence matches [0.07, 0.12]
                    target_sil = float(np.clip(0.07 + 0.05 * min(1.0, orig_gap / 0.55), 0.07, 0.12))
                    gap_dur = max(0.055, target_sil - 2 * pad_edge * 0.5)
                else:
                    raw_inter = float(b_cfg.get("gapAfterSec", 0.15))
                    target_sil = float(np.clip(raw_inter, 0.13, min(0.16, max_gap)))
                    gap_dur = max(0.11, target_sil - 2 * pad_edge * 0.5)

                gap_samples = int(round(gap_dur * sr))
                if gap_samples > 0:
                    segments.append(np.zeros(gap_samples, dtype=np.float32))
                    cursor_sec += gap_samples / sr

        beat_voice_end = cursor_sec - (pad_edge if len(ch_list) > 0 else 0.0)
        beat_meta.append(
            {
                "id": b_cfg["id"],
                "label": b_cfg.get("label", b_cfg["id"]),
                "transcript": b_cfg.get("transcript", ""),
                "transitionIn": b_cfg.get("transitionIn", "cut"),
                "voiceStartSec": round(beat_voice_start + pad_edge, 4),
                "voiceEndSec": round(beat_voice_end, 4),
                "cues": cues_meta,
            }
        )

    if tail_gap > 0:
        segments.append(np.zeros(int(round(tail_gap * sr)), dtype=np.float32))
        cursor_sec += tail_gap

    vo_tight = np.concatenate(segments).astype(np.float32)
    return vo_tight, beat_meta, chunk_timings


# =============================================================================
# Procedural Documentary Score & SFX Synthesis
# =============================================================================

def make_boom(dur: float = 1.6, f0: float = 98.0, f1: float = 30.0, amp: float = 0.60) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    f = f1 + (f0 - f1) * np.exp(-t * 5.0)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 2.4)
    punch = np.sin(2.0 * np.pi * (f * 2.0) * t) * np.exp(-t * 9.5) * 0.35
    rng = np.random.default_rng(19)
    noise = rng.standard_normal(n).astype(np.float32)
    b, a = signal.butter(2, 240.0 / (SR / 2.0), btype="low")
    thump = signal.lfilter(b, a, noise) * np.exp(-t * 7.5) * 0.55
    mono = (sub + punch + thump) * np.minimum(1.0, t / 0.005) * amp
    return np.stack([mono, mono], axis=1).astype(np.float32)


def make_sub_drop(dur: float = 1.3, f0: float = 125.0, f1: float = 28.0, amp: float = 0.55) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    f = f1 + (f0 - f1) * np.exp(-t * 3.8)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 2.2)
    harm = np.sin(2.0 * ph) * np.exp(-t * 4.5) * 0.22
    mono = (sub + harm) * np.minimum(1.0, t / 0.006) * amp
    return np.stack([mono, mono], axis=1).astype(np.float32)


def make_whoosh(dur: float = 0.42, flo: float = 220.0, fhi: float = 2500.0, amp: float = 0.25, seed: int = 5) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n).astype(np.float32)
    b, a = signal.butter(3, [flo / (SR / 2.0), fhi / (SR / 2.0)], btype="band")
    w = signal.lfilter(b, a, noise) * (np.sin(np.pi * t / dur) ** 1.4) * amp
    pan = np.linspace(0.15, 0.85, n, dtype=np.float32)
    return np.stack([w * (1.0 - pan * 0.55), w * (0.45 + pan * 0.55)], axis=1).astype(np.float32)


def make_paper_rip(dur: float = 0.45, amp: float = 0.24) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(77)
    noise = rng.standard_normal(n).astype(np.float32)
    b, a = signal.butter(3, [900.0 / (SR / 2.0), 5400.0 / (SR / 2.0)], btype="band")
    env = (np.sin(np.pi * t / dur) ** 0.7) * (0.65 + 0.35 * np.sin(2.0 * np.pi * 26.0 * t))
    mono = signal.lfilter(b, a, noise) * env * amp
    return np.stack([mono, mono * 0.94], axis=1).astype(np.float32)


def make_marker_swipe(dur: float = 0.40, amp: float = 0.14) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(88)
    noise = rng.standard_normal(n).astype(np.float32)
    b, a = signal.butter(3, [1800.0 / (SR / 2.0), 4800.0 / (SR / 2.0)], btype="band")
    env = np.sin(np.pi * t / dur) ** 1.1
    chirp = np.sin(2.0 * np.pi * (2400.0 + 900.0 * t / dur) * t) * env * 0.08
    mono = (signal.lfilter(b, a, noise) * env + chirp) * amp
    pan = np.linspace(0.25, 0.75, n, dtype=np.float32)
    return np.stack([mono * (1.0 - pan * 0.4), mono * (0.6 + pan * 0.4)], axis=1).astype(np.float32)


def make_ink_draw(dur: float = 0.34, amp: float = 0.14) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(91)
    noise = rng.standard_normal(n).astype(np.float32)
    b, a = signal.butter(3, [2200.0 / (SR / 2.0), 6200.0 / (SR / 2.0)], btype="band")
    flutter = 0.5 + 0.5 * np.sin(2.0 * np.pi * 42.0 * t)
    env = (np.sin(np.pi * t / dur) ** 0.9) * flutter
    mono = signal.lfilter(b, a, noise) * env * amp
    return np.stack([mono * 0.95, mono], axis=1).astype(np.float32)


def make_bell_ring(dur: float = 1.8, amp: float = 0.28) -> np.ndarray:
    """Resonant brass NYSE opening bell chime."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    partials = [
        (880.0, 1.0, 2.2),
        (1318.5, 0.62, 2.8),
        (1760.0, 0.44, 3.6),
        (2489.0, 0.28, 4.8),
        (3136.0, 0.16, 6.2),
    ]
    sig = np.zeros(n, dtype=np.float32)
    for freq, w, dec in partials:
        sig += w * np.sin(2.0 * np.pi * freq * t) * np.exp(-t * dec)
    # Brass clapper strike transient
    strike = np.sin(2.0 * np.pi * 3800.0 * t) * np.exp(-t * 45.0) * 0.35
    mono = (sig + strike) * np.minimum(1.0, t / 0.003) * amp
    return np.stack([mono, mono * 0.97], axis=1).astype(np.float32)


def make_server_ok(dur: float = 0.22, amp: float = 0.18) -> np.ndarray:
    """Crisp digital server-lock confirmation chime."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    split = int(0.065 * SR)
    mono = np.zeros(n, dtype=np.float32)
    t1 = t[:split]
    mono[:split] = np.sin(2.0 * np.pi * 1046.5 * t1) * np.exp(-t1 * 28.0) * 0.7
    t2 = t[split:] - t[split]
    mono[split:] = (
        np.sin(2.0 * np.pi * 1567.98 * t2) + 0.25 * np.sin(2.0 * np.pi * 3135.96 * t2)
    ) * np.exp(-t2 * 18.0)
    mono *= np.minimum(1.0, t / 0.002) * amp
    return np.stack([mono, mono], axis=1).astype(np.float32)


def make_server_err(dur: float = 0.55, amp: float = 0.32) -> np.ndarray:
    """Warning digital glitch + dissonant error buzz."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    # Harsh dual-tone dissonant warning
    buzz = (
        0.55 * np.sign(np.sin(2.0 * np.pi * 220.0 * t))
        + 0.45 * np.sin(2.0 * np.pi * 233.08 * t)
    ) * np.exp(-t * 5.2)
    b, a = signal.butter(2, 1800.0 / (SR / 2.0), btype="low")
    buzz = signal.lfilter(b, a, buzz).astype(np.float32)
    # Short digital glitch burst at start
    rng = np.random.default_rng(404)
    g_n = int(0.09 * SR)
    glitch = np.zeros(n, dtype=np.float32)
    glitch[:g_n] = np.sign(rng.standard_normal(g_n)) * np.exp(-t[:g_n] * 22.0) * 0.35
    bh, ah = signal.butter(2, [900.0 / (SR / 2.0), 4800.0 / (SR / 2.0)], btype="band")
    glitch = signal.lfilter(bh, ah, glitch).astype(np.float32)
    mono = (buzz + glitch) * np.minimum(1.0, t / 0.003) * amp
    return np.stack([mono, mono * 0.92], axis=1).astype(np.float32)


def make_ticker_burst(dur: float = 0.85, amp: float = 0.16) -> np.ndarray:
    """Rapid accelerating sequence of crisp market-order ticks."""
    n = int(SR * dur)
    out = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(154)
    tick_times = np.cumsum(np.linspace(0.055, 0.024, 20))
    tick_times = tick_times[tick_times < dur - 0.03]
    for i, tk in enumerate(tick_times):
        i0 = int(tk * SR)
        m = min(int(0.028 * SR), n - i0)
        if m <= 0:
            continue
        lt = np.arange(m, dtype=np.float32) / SR
        freq = 2200.0 + (i % 5) * 380.0
        tick = (np.sin(2.0 * np.pi * freq * lt) + 0.4 * rng.standard_normal(m)) * np.exp(-lt * 120.0)
        pan = 0.25 + 0.5 * ((i % 4) / 3.0)
        out[i0 : i0 + m, 0] += tick * (1.0 - pan * 0.5) * amp
        out[i0 : i0 + m, 1] += tick * (0.5 + pan * 0.5) * amp
    return out


def make_alarm_pulse(dur: float = 0.65, amp: float = 0.22) -> np.ndarray:
    """Urgent rhythmic financial control-room alert ping."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    mono = np.zeros(n, dtype=np.float32)
    for k, (tk, f) in enumerate([(0.0, 698.46), (0.24, 587.33)]):
        i0 = int(tk * SR)
        m = min(int(0.22 * SR), n - i0)
        lt = np.arange(m, dtype=np.float32) / SR
        ping = (np.sin(2.0 * np.pi * f * lt) + 0.3 * np.sin(2.0 * np.pi * 2.0 * f * lt)) * np.exp(-lt * 13.0)
        mono[i0 : i0 + m] += ping * np.minimum(1.0, lt / 0.004)
    mono *= amp
    return np.stack([mono, mono], axis=1).astype(np.float32)


def make_mouse_click(dur: float = 0.16, amp: float = 0.42) -> np.ndarray:
    """Solitary crisp mechanical mouse/switch click."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(1)
    # Press click at 0ms
    press = (
        np.sin(2.0 * np.pi * 3200.0 * t) * np.exp(-t * 280.0) * 0.65
        + np.sin(2.0 * np.pi * 1350.0 * t) * np.exp(-t * 160.0) * 0.55
        + rng.standard_normal(n) * np.exp(-t * 320.0) * 0.35
    )
    # Release micro-click at 52ms
    rel_t = np.maximum(0.0, t - 0.052)
    rel_mask = (t >= 0.052).astype(np.float32)
    release = (
        np.sin(2.0 * np.pi * 2700.0 * rel_t) * np.exp(-rel_t * 300.0) * 0.40 * rel_mask
    )
    mono = (press + release) * np.minimum(1.0, t / 0.0008) * amp
    return np.stack([mono, mono], axis=1).astype(np.float32)


def synthesize_sfx_event(kind: str, amp: float = 1.0, cfg: Optional[Dict[str, Any]] = None) -> np.ndarray:
    cfg = cfg or {}
    if kind == "boom":
        return make_boom(dur=float(cfg.get("dur", 1.5)), amp=0.58 * amp)
    if kind == "sub_drop":
        return make_sub_drop(dur=float(cfg.get("dur", 1.3)), amp=0.54 * amp)
    if kind == "whoosh":
        return make_whoosh(dur=float(cfg.get("dur", 0.42)), amp=0.28 * amp, seed=int(cfg.get("seed", 7)))
    if kind == "paper_rip":
        return make_paper_rip(dur=float(cfg.get("dur", 0.46)), amp=0.26 * amp)
    if kind == "marker_swipe":
        return make_marker_swipe(dur=float(cfg.get("dur", 0.40)), amp=0.16 * amp)
    if kind == "ink_draw":
        return make_ink_draw(dur=float(cfg.get("dur", 0.34)), amp=0.16 * amp)
    if kind == "bell_ring":
        return make_bell_ring(dur=float(cfg.get("dur", 1.7)), amp=0.28 * amp)
    if kind == "server_ok":
        return make_server_ok(dur=float(cfg.get("dur", 0.22)), amp=0.22 * amp)
    if kind == "server_err":
        return make_server_err(dur=float(cfg.get("dur", 0.55)), amp=0.34 * amp)
    if kind == "ticker_burst":
        return make_ticker_burst(dur=float(cfg.get("dur", 0.85)), amp=0.20 * amp)
    if kind == "alarm_pulse":
        return make_alarm_pulse(dur=float(cfg.get("dur", 0.65)), amp=0.24 * amp)
    if kind == "mouse_click":
        return make_mouse_click(dur=float(cfg.get("dur", 0.16)), amp=0.48 * amp)
    raise ValueError(f"Unsupported SFX kind: {kind}")


def synthesize_score(
    total_samples: int,
    beat_bounds: List[Tuple[str, float, float]],
    sr: int = SR,
) -> np.ndarray:
    """
    Evolving D-minor documentary score:
    - Pulsing sub-drone throughout
    - Escalating tension arpeggio (drops cleanly right before final beat for dramatic impact)
    - Subtle low taiko pulse percussion
    - Low-passed < 2.1 kHz
    - Final beat keeps low sub-tail / room-tone pad above -38 dB until <= 0.12s from EOF
    """
    dur = total_samples / sr
    t = np.arange(total_samples, dtype=np.float32) / sr
    score = np.zeros((total_samples, 2), dtype=np.float32)

    final_beat_start = beat_bounds[-1][1] if len(beat_bounds) >= 2 else dur
    drop_cutoff = max(0.0, final_beat_start - 0.18)

    # 1. Pulsing D-minor sub-drone (D2=73.42, A2=110.0, D3=146.83)
    pulse = 0.82 + 0.18 * np.sin(2.0 * np.pi * 0.5 * t)
    drone = (
        0.085 * np.sin(2.0 * np.pi * 73.42 * t)
        + 0.045 * np.sin(2.0 * np.pi * 110.0 * t)
        + 0.025 * np.sin(2.0 * np.pi * 146.83 * t)
    ) * pulse

    # On final beat, smoothly transition to a warm low sub-tail / room-tone pad above -38 dB (~0.032 RMS = -30 dB)
    drone_env = np.ones(total_samples, dtype=np.float32)
    i_drop = int(drop_cutoff * sr)
    i_final = int(final_beat_start * sr)
    if len(beat_bounds) >= 2 and i_final > i_drop:
        drone_env[i_drop:i_final] = np.linspace(1.0, 0.48, i_final - i_drop, dtype=np.float32)
        drone_env[i_final:] = 0.48

    # Keep pad active until <= 0.10s from EOF, then smooth 0.08s fade-out
    tail_fade = int(0.08 * sr)
    if total_samples > tail_fade:
        drone_env[-tail_fade:] *= np.linspace(1.0, 0.0, tail_fade, dtype=np.float32)

    score[:, 0] += drone * drone_env
    score[:, 1] += drone * 0.96 * drone_env

    # 2. Escalating D-minor tension arpeggio (drops cleanly before final beat)
    arp_notes = [146.83, 220.0, 174.61, 220.0, 146.83, 233.08, 174.61, 164.81]
    step_sec = 0.25
    n_steps = int(drop_cutoff / step_sec)
    for k in range(n_steps):
        tk = k * step_sec
        progress = tk / max(1.0, drop_cutoff)
        # Escalate density: add 16th-note subdivisions in crisis middle/late beats (progress 0.35..0.95)
        sub_steps = [0.0, 0.125] if (0.38 <= progress <= 0.96) else [0.0]
        for sub_idx, off in enumerate(sub_steps):
            t_hit = tk + off
            if t_hit >= drop_cutoff:
                continue
            i0 = int(t_hit * sr)
            m = min(int(0.16 * sr), total_samples - i0)
            if m <= 0:
                continue
            lt = np.arange(m, dtype=np.float32) / sr
            freq = arp_notes[(k + sub_idx) % len(arp_notes)]
            # Intensity ramps up with story tension
            lvl = (0.032 + 0.034 * progress) * (0.72 if sub_idx == 1 else 1.0)
            if tk > drop_cutoff - 0.5:
                lvl *= max(0.0, (drop_cutoff - tk) / 0.5)
            tone = (
                np.sin(2.0 * np.pi * freq * lt) + 0.28 * np.sin(4.0 * np.pi * freq * lt)
            ) * np.exp(-lt * 19.0) * lvl
            ch_a = 0 if (k + sub_idx) % 2 == 0 else 1
            ch_b = 1 - ch_a
            score[i0 : i0 + m, ch_a] += tone
            score[i0 : i0 + m, ch_b] += tone * 0.58

    # 3. Subtle low taiko pulse percussion (drops before final beat)
    perc_times: List[float] = []
    t_cur = 0.5
    while t_cur < drop_cutoff - 0.15:
        perc_times.append(t_cur)
        prog = t_cur / max(1.0, drop_cutoff)
        t_cur += 0.5 if (0.45 <= prog <= 0.92) else 1.0
    for tk in perc_times:
        i0 = int(tk * sr)
        m = min(int(0.36 * sr), total_samples - i0)
        if m <= 0:
            continue
        lt = np.arange(m, dtype=np.float32) / sr
        f = 46.0 + 50.0 * np.exp(-lt * 24.0)
        tom = np.sin(2.0 * np.pi * np.cumsum(f) / sr) * np.exp(-lt * 9.5) * 0.13
        score[i0 : i0 + m, 0] += tom
        score[i0 : i0 + m, 1] += tom

    # 4. Low-pass < 2.1 kHz (2000 Hz 3rd-order Butterworth)
    bl, al = signal.butter(3, 2000.0 / (sr / 2.0), btype="low")
    score[:, 0] = signal.lfilter(bl, al, score[:, 0]).astype(np.float32)
    score[:, 1] = signal.lfilter(bl, al, score[:, 1]).astype(np.float32)
    return score


def parse_ebur128(wav_path: str) -> Dict[str, float]:
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", wav_path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    txt = proc.stderr
    summary = txt.split("Summary:")[-1] if "Summary:" in txt else txt

    def _grab(pattern: str, default: float = 0.0) -> float:
        m = re.search(pattern, summary)
        return float(m.group(1)) if m else default

    return {
        "integratedLufs": _grab(r"I:\s*([-+]?\d+(?:\.\d+)?)\s*LUFS"),
        "lraLu": _grab(r"LRA:\s*([-+]?\d+(?:\.\d+)?)\s*LU"),
        "truePeakDbfs": _grab(r"Peak:\s*([-+]?\d+(?:\.\d+)?)\s*dBFS"),
    }


def parse_silencedetect(wav_path: str, noise_db: float = -40.0, min_dur: float = 0.25) -> List[Dict[str, float]]:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            wav_path,
            "-af",
            f"silencedetect=noise={noise_db}dB:d={min_dur}",
            "-f",
            "null",
            "-",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    spans: List[Dict[str, float]] = []
    cur_start: Optional[float] = None
    for line in proc.stderr.splitlines():
        m_s = re.search(r"silence_start:\s*([-+]?\d+(?:\.\d+)?)", line)
        if m_s:
            cur_start = float(m_s.group(1))
            continue
        m_e = re.search(r"silence_end:\s*([-+]?\d+(?:\.\d+)?)\s*\|\s*silence_duration:\s*([-+]?\d+(?:\.\d+)?)", line)
        if m_e:
            end_v = float(m_e.group(1))
            dur_v = float(m_e.group(2))
            start_v = cur_start if cur_start is not None else max(0.0, end_v - dur_v)
            spans.append({"startSec": round(start_v, 4), "endSec": round(end_v, 4), "durationSec": round(dur_v, 4)})
            cur_start = None
    return spans


def ffprobe_wav(wav_path: str) -> Dict[str, Any]:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "a:0",
            "-show_entries",
            "stream=sample_rate,channels,codec_name:format=duration",
            "-of",
            "json",
            wav_path,
        ],
        text=True,
    )
    data = json.loads(out)
    stream = data["streams"][0]
    fmt = data["format"]
    return {
        "durationSec": float(fmt["duration"]),
        "sampleRate": int(stream["sample_rate"]),
        "channels": int(stream["channels"]),
        "codec": stream["codec_name"],
    }


def write_pcm16_wav(path: str, data: np.ndarray, sr: int = SR) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    pcm = np.clip(data * 32767.0, -32768.0, 32767.0).astype(np.int16)
    wavfile.write(path, sr, pcm)


def run_inspect_pauses(args: argparse.Namespace) -> int:
    raw = decode_audio_mono(args.input, SR)
    cond = condition_voice(raw, SR)
    chunks, pauses, lead_sec, tail_sec = detect_pauses_and_chunks(
        cond, silence_db=args.silence_db, min_pause_sec=args.min_pause, sr=SR
    )
    report = {
        "input": args.input,
        "durationSec": round(len(raw) / SR, 4),
        "silenceDb": args.silence_db,
        "minPauseSec": args.min_pause,
        "leadSilenceSec": lead_sec,
        "tailSilenceSec": tail_sec,
        "chunkCount": len(chunks),
        "pauseCount": len(pauses),
        "chunks": [[c.idx, c.start_sec, c.end_sec, c.dur_sec] for c in chunks],
        "pauses": [[p.after_chunk_idx, p.start_sec, p.end_sec, p.dur_sec] for p in pauses],
    }
    print(json.dumps(report, indent=2))
    return 0


def run_process(args: argparse.Namespace) -> int:
    if not args.beats or not args.out_dir or not args.work_dir or not args.slug:
        raise SystemExit("--beats, --out-dir, --work-dir, and --slug are required outside --inspect-pauses")

    with open(args.beats, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    fps = int(args.fps or cfg.get("fps", 60))
    silence_db = float(cfg.get("silenceDb", args.silence_db))
    min_pause_sec = float(cfg.get("minPauseSec", args.min_pause))
    lead_sec_cfg = float(cfg.get("leadSec", 0.08))
    tail_sec_cfg = float(cfg.get("tailSec", 0.10))
    beats_cfg = cfg["beats"]

    os.makedirs(args.out_dir, exist_ok=True)
    os.makedirs(args.work_dir, exist_ok=True)

    # 1. Decode & condition voice
    raw = decode_audio_mono(args.input, SR)
    vo_cond = condition_voice(raw, SR)

    # 2. Detect pauses & chunks on conditioned voice
    chunks, pauses, lead_sec, tail_sec = detect_pauses_and_chunks(
        vo_cond, silence_db=silence_db, min_pause_sec=min_pause_sec, sr=SR
    )
    beat_chunks = assign_chunks_to_beats(beats_cfg, chunks)

    # 3. Tighten pauses & assemble voice stem
    vo_tight_mono, beat_meta, chunk_timings = assemble_tight_voice(
        vo_cond=vo_cond,
        beats_cfg=beats_cfg,
        beat_chunks=beat_chunks,
        lead_sec_cfg=lead_sec_cfg,
        tail_sec_cfg=tail_sec_cfg,
        max_gap=args.max_gap,
        sr=SR,
    )

    vo_tight_stereo = np.stack([vo_tight_mono, vo_tight_mono], axis=1).astype(np.float32)
    vo_tight_path = os.path.join(args.work_dir, "stem_voice_tight.wav")
    write_pcm16_wav(vo_tight_path, vo_tight_stereo, SR)

    # Give mix a short tail room (<= 0.12s) for final impact / click decay while voice tail stays <= 0.10s
    total_dur_raw = len(vo_tight_mono) / SR + 0.14
    n_samples = int(math.ceil(total_dur_raw * SR))
    vo_padded = np.zeros(n_samples, dtype=np.float32)
    vo_padded[: len(vo_tight_mono)] = vo_tight_mono
    vo_st_padded = np.stack([vo_padded, vo_padded], axis=1).astype(np.float32)

    # Compute initial second boundaries between beats for score choreography
    beat_bounds_sec: List[Tuple[str, float, float]] = []
    for bi, bm in enumerate(beat_meta):
        s_sec = 0.0 if bi == 0 else 0.5 * (beat_meta[bi - 1]["voiceEndSec"] + bm["voiceStartSec"])
        e_sec = (
            total_dur_raw
            if bi == len(beat_meta) - 1
            else 0.5 * (bm["voiceEndSec"] + beat_meta[bi + 1]["voiceStartSec"])
        )
        beat_bounds_sec.append((bm["id"], s_sec, e_sec))

    # 4. Synthesize documentary score
    score = synthesize_score(n_samples, beat_bounds_sec, SR)
    score_path = os.path.join(args.work_dir, "stem_score.wav")
    write_pcm16_wav(score_path, score, SR)

    # 5. Synthesize story-synced SFX
    sfx = np.zeros((n_samples, 2), dtype=np.float32)
    sfx_events_raw: List[Dict[str, Any]] = []

    for bi, (b_cfg, bm) in enumerate(zip(beats_cfg, beat_meta)):
        for sfx_item in b_cfg.get("sfx", []):
            kind = sfx_item["kind"]
            amp = float(sfx_item.get("amp", 1.0))
            offset = float(sfx_item.get("offsetSec", 0.0))

            if "atChunkIndex" in sfx_item and sfx_item["atChunkIndex"] is not None:
                cidx = int(sfx_item["atChunkIndex"])
                if cidx not in chunk_timings:
                    raise ValueError(f"SFX '{kind}' references unknown chunk index {cidx}")
                t_sec = chunk_timings[cidx][0] + offset
            elif "atChunkEndIndex" in sfx_item and sfx_item["atChunkEndIndex"] is not None:
                cidx = int(sfx_item["atChunkEndIndex"])
                if cidx not in chunk_timings:
                    raise ValueError(f"SFX '{kind}' references unknown chunk end index {cidx}")
                t_sec = chunk_timings[cidx][1] + offset
            elif sfx_item.get("anchor", "voiceStart") == "beatStart":
                t_sec = beat_bounds_sec[bi][1] + offset
            else:
                t_sec = bm["voiceStartSec"] + offset

            t_sec = max(0.0, min(total_dur_raw - 0.05, t_sec))
            wave = synthesize_sfx_event(kind, amp=amp, cfg=sfx_item)
            i0 = int(round(t_sec * SR))
            m = min(len(wave), n_samples - i0)
            if i0 >= 0 and m > 0:
                sfx[i0 : i0 + m] += wave[:m]
            sfx_events_raw.append({"sec": t_sec, "kind": kind})

    sfx_path = os.path.join(args.work_dir, "stem_sfx.wav")
    write_pcm16_wav(sfx_path, sfx, SR)

    # 6. Smooth sidechain ducking & mix
    win = int(SR * 0.060)
    ve = np.sqrt(np.convolve(vo_padded ** 2, np.ones(win, np.float32) / win, mode="same") + 1e-10)
    speaking = np.clip((ve - 0.015) / 0.055, 0.0, 1.0)
    bs, as_ = signal.butter(1, 3.8 / (SR / 2.0), btype="low")
    sp_smooth = np.clip(signal.lfilter(bs, as_, speaking), 0.0, 1.0).astype(np.float32)

    mix = (
        vo_st_padded * 0.94
        + score * (1.0 - 0.60 * sp_smooth)[:, None] * 0.85
        + sfx * (1.0 - 0.25 * sp_smooth)[:, None] * 0.88
    )

    # Gentle 40 ms tail fade on mix so zero digital clicks at EOF while pad stays > -38 dB until <= 0.12s
    fo = int(0.040 * SR)
    if len(mix) > fo:
        mix[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]

    pk = float(np.max(np.abs(mix)))
    if pk > 0.94:
        mix *= 0.94 / pk

    mix_raw_path = os.path.join(args.work_dir, "mix_raw.wav")
    write_pcm16_wav(mix_raw_path, mix, SR)

    # 7. Master with ffmpeg loudnorm -> public/<slug>/mix.wav
    mix_out_path = os.path.join(args.out_dir, "mix.wav")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            mix_raw_path,
            "-af",
            f"loudnorm=I={args.target_lufs}:TP=-1.5:LRA=4.0:linear=false",
            "-ar",
            str(SR),
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            mix_out_path,
        ],
        check=True,
    )

    # 8. Probe post-loudnorm mix.wav for exact duration & build contiguous timeline.json
    probe = ffprobe_wav(mix_out_path)
    duration_sec = probe["durationSec"]
    total_frames = int(math.ceil(duration_sec * fps))

    # Build contiguous beat frame boundaries
    final_beats: List[Dict[str, Any]] = []
    prev_end_frame = 0
    prev_end_sec = 0.0
    for bi, bm in enumerate(beat_meta):
        start_frame = prev_end_frame
        start_sec = prev_end_sec
        if bi == len(beat_meta) - 1:
            end_frame = total_frames
            end_sec = round(duration_sec, 4)
        else:
            raw_end_sec = 0.5 * (bm["voiceEndSec"] + beat_meta[bi + 1]["voiceStartSec"])
            end_frame = int(round(raw_end_sec * fps))
            end_frame = max(start_frame + 1, min(total_frames - (len(beat_meta) - 1 - bi), end_frame))
            end_sec = round(end_frame / fps, 4)

        v_start_f = max(start_frame, min(end_frame, int(round(bm["voiceStartSec"] * fps))))
        v_end_f = max(v_start_f, min(end_frame, int(round(bm["voiceEndSec"] * fps))))

        cues_out = []
        for cue in bm["cues"]:
            cs_f = max(start_frame, min(end_frame, int(round(cue["startSec"] * fps))))
            ce_f = max(cs_f + 1, min(end_frame, int(round(cue["endSec"] * fps))))
            cues_out.append(
                {
                    "index": cue["index"],
                    "text": cue["text"],
                    "startSec": cue["startSec"],
                    "endSec": cue["endSec"],
                    "startFrame": cs_f,
                    "endFrame": ce_f,
                }
            )

        final_beats.append(
            {
                "id": bm["id"],
                "label": bm["label"],
                "startSec": start_sec,
                "endSec": end_sec,
                "startFrame": start_frame,
                "endFrame": end_frame,
                "voiceStartSec": bm["voiceStartSec"],
                "voiceEndSec": bm["voiceEndSec"],
                "voiceStartFrame": v_start_f,
                "voiceEndFrame": v_end_f,
                "transcript": bm["transcript"],
                "transitionIn": bm["transitionIn"],
                "cues": cues_out,
            }
        )
        prev_end_frame = end_frame
        prev_end_sec = end_sec

    sfx_events_raw.sort(key=lambda e: e["sec"])
    sfx_events_out = [
        {
            "frame": max(0, min(total_frames - 1, int(round(e["sec"] * fps)))),
            "sec": round(e["sec"], 4),
            "kind": e["kind"],
        }
        for e in sfx_events_raw
    ]

    timeline = {
        "slug": args.slug,
        "fps": fps,
        "durationSec": round(duration_sec, 6),
        "totalFrames": total_frames,
        "sampleRate": probe["sampleRate"],
        "beats": final_beats,
        "sfxEvents": sfx_events_out,
    }
    timeline_path = os.path.join(args.out_dir, "timeline.json")
    with open(timeline_path, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2)

    # 9. Validate BOTH mix.wav and stem_voice_tight.wav with ebur128 & silencedetect
    mix_ebur = parse_ebur128(mix_out_path)
    vo_ebur = parse_ebur128(vo_tight_path)
    mix_silences = parse_silencedetect(mix_out_path, noise_db=-40.0, min_dur=0.25)
    vo_silences = parse_silencedetect(vo_tight_path, noise_db=-40.0, min_dur=0.25)

    passed = (
        len(mix_silences) == 0
        and len(vo_silences) == 0
        and mix_ebur["truePeakDbfs"] <= -1.0
        and -17.5 <= mix_ebur["integratedLufs"] <= -14.0
        and probe["sampleRate"] == 48000
        and probe["channels"] == 2
    )

    audio_report = {
        "slug": args.slug,
        "passed": passed,
        "sourceAudio": args.input,
        "sourceDurationSec": round(len(raw) / SR, 4),
        "sourceChunkCount": len(chunks),
        "sourcePauseCount": len(pauses),
        "mixPath": mix_out_path,
        "voTightPath": vo_tight_path,
        "mixProbe": probe,
        "mixEbur128": mix_ebur,
        "voTightEbur128": vo_ebur,
        "mixSilencesOver250ms": mix_silences,
        "voTightSilencesOver250ms": vo_silences,
        "totalFrames": total_frames,
        "fps": fps,
    }
    report_path = os.path.join(args.out_dir, "audio_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(audio_report, f, indent=2)

    print(
        f"[{args.slug}] mix={duration_sec:.4f}s ({total_frames}f @ {fps}fps) | "
        f"I={mix_ebur['integratedLufs']:.1f} LUFS LRA={mix_ebur['lraLu']:.1f} LU TP={mix_ebur['truePeakDbfs']:.2f} dBFS | "
        f"mix_silences={len(mix_silences)} vo_silences={len(vo_silences)} | passed={passed}"
    )
    if not passed:
        print("AUDIO GATE FAILED! See:", report_path, file=sys.stderr)
        return 1
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Documentary Audio & Timeline Pipeline")
    parser.add_argument("--input", required=True, help="Input voiceover mp3/wav")
    parser.add_argument("--inspect-pauses", action="store_true", help="Inspect speech chunks & pauses and exit")
    parser.add_argument("--silence-db", type=float, default=-40.0, help="Silence threshold in dBFS (default -40.0)")
    parser.add_argument("--min-pause", type=float, default=0.14, help="Minimum pause duration in sec (default 0.14)")
    parser.add_argument("--beats", help="Path to beats.json")
    parser.add_argument("--out-dir", help="Output directory (e.g. public/knight)")
    parser.add_argument("--work-dir", help="Intermediate working directory (e.g. knight-short/audio)")
    parser.add_argument("--slug", help="Composition slug (e.g. knight)")
    parser.add_argument("--fps", type=int, default=60, help="Video framerate (default 60)")
    parser.add_argument("--target-lufs", type=float, default=-16.0, help="Target integrated LUFS (default -16.0)")
    parser.add_argument("--max-gap", type=float, default=0.16, help="Max inter-beat pause duration (default 0.16)")
    args = parser.parse_args()

    if args.inspect_pauses:
        return run_inspect_pauses(args)
    return run_process(args)


if __name__ == "__main__":
    raise SystemExit(main())

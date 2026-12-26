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
import glob
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import wave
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


def decode_audio_stereo(input_path: str, sr: int = SR) -> np.ndarray:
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
        "2",
        "-f",
        "f32le",
        "pipe:1",
    ]
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.float32).copy()
    return arr.reshape(-1, 2)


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


def condition_voice(sig: np.ndarray, sr: int = SR, comp_ratio: float = 3.2) -> np.ndarray:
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
        ratio=comp_ratio,
        attack_ms=8.0,
        release_ms=120.0,
        makeup_db=2.4 if comp_ratio >= 2.0 else 4.2,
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
    Supports explicit `chunkIndices`, `sourceRangeSec: [s, e]`, dedicated 0-chunk `soundbite` beats,
    or proportional `autoMerge` fallback.
    """
    n_beats = len(beats_cfg)
    n_chunks = len(chunks)
    if n_beats == 0:
        raise ValueError("beats.json must contain at least one beat")
    if n_chunks == 0:
        raise ValueError("No speech chunks detected in input audio")

    def _is_soundbite(b: Dict[str, Any]) -> bool:
        return b.get("soundbite") is not None

    has_explicit = any("chunkIndices" in b or "sourceRangeSec" in b for b in beats_cfg)
    assigned: List[List[Chunk]] = [[] for _ in range(n_beats)]

    if has_explicit:
        used = set()
        for bi, b in enumerate(beats_cfg):
            if _is_soundbite(b):
                if b.get("chunkIndices"):
                    raise ValueError(f"Soundbite beat '{b.get('id', bi)}' must have empty chunkIndices []")
                continue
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
        # Check if any non-soundbite beat is still empty (e.g. mixed beats)
        empty_idxs = [i for i, a in enumerate(assigned) if len(a) == 0 and not _is_soundbite(beats_cfg[i])]
        if empty_idxs:
            remaining = [c for c in chunks if c.idx not in used]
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
    Intra-beat pauses clamped to 0.07–0.12s; inter-beat pauses clamped to 0.13–max_gap
    (up to 0.45s at explicit act boundaries); dedicated 0-chunk soundbite beats reserve
    exact [beatStartSec, beatEndSec] silence windows for real-world soundbite audio.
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
        sb_cfg = b_cfg.get("soundbite")
        if sb_cfg is not None:
            sb_path = sb_cfg["path"]
            if not os.path.isfile(sb_path):
                raise FileNotFoundError(f"Soundbite WAV not found for beat '{b_cfg['id']}': {sb_path}")
            sb_dur = ffprobe_wav(sb_path)["durationSec"]
            pre_pad = max(0.0, float(sb_cfg.get("prePadSec", 0.22)))
            post_pad = max(0.0, float(sb_cfg.get("postPadSec", 0.25)))
            beat_start_sec = cursor_sec
            total_sb_sec = pre_pad + sb_dur + post_pad
            sb_samples = int(round(total_sb_sec * sr))
            if sb_samples > 0:
                segments.append(np.zeros(sb_samples, dtype=np.float32))
                cursor_sec += sb_samples / sr
            beat_end_sec = cursor_sec
            speech_start_sec = beat_start_sec + pre_pad
            speech_end_sec = speech_start_sec + sb_dur

            sb_meta = dict(sb_cfg)
            sb_meta["soundbiteDurSec"] = round(sb_dur, 4)
            sb_meta["prePadSec"] = pre_pad
            sb_meta["postPadSec"] = post_pad

            beat_entry: Dict[str, Any] = {
                "id": b_cfg["id"],
                "label": b_cfg.get("label", b_cfg["id"]),
                "transcript": b_cfg.get("transcript", ""),
                "transitionIn": b_cfg.get("transitionIn", "cut"),
                "beatStartSec": round(beat_start_sec, 4),
                "beatEndSec": round(beat_end_sec, 4),
                "voiceStartSec": round(speech_start_sec, 4),
                "voiceEndSec": round(speech_end_sec, 4),
                "cues": [],
                "soundbite": sb_meta,
            }
            if "act" in b_cfg and b_cfg["act"] is not None:
                beat_entry["act"] = b_cfg["act"]
            beat_meta.append(beat_entry)
            continue

        beat_voice_start = cursor_sec
        cues_meta: List[Dict[str, Any]] = []
        custom_cues = b_cfg.get("cueTexts")
        if isinstance(custom_cues, list) and len(custom_cues) == len(ch_list):
            cue_texts = [str(x) for x in custom_cues]
        else:
            cue_texts = split_transcript_clauses(b_cfg.get("transcript", ""), len(ch_list))

        next_cfg = beats_cfg[bi + 1] if bi + 1 < len(beats_cfg) else None
        next_is_soundbite = next_cfg is not None and next_cfg.get("soundbite") is not None
        is_act_boundary = (
            next_cfg is not None
            and b_cfg.get("act") is not None
            and next_cfg.get("act") is not None
            and next_cfg.get("act") != b_cfg.get("act")
        )
        last_speech_end = cursor_sec
        act_pause_window: Optional[Tuple[float, float]] = None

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
            last_speech_end = eff_end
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
                    if next_is_soundbite:
                        target_sil = float(np.clip(raw_inter, 0.04, min(0.10, max_gap)))
                        gap_dur = max(0.02, target_sil - 2 * pad_edge * 0.5)
                    elif is_act_boundary and raw_inter > max_gap:
                        target_sil = float(np.clip(raw_inter, 0.13, 0.45))
                        gap_dur = max(0.11, target_sil - 2 * pad_edge * 0.5)
                        if target_sil >= 0.24:
                            act_pause_window = (eff_end, eff_end + target_sil)
                    else:
                        target_sil = float(np.clip(raw_inter, 0.13, max_gap))
                        gap_dur = max(0.11, target_sil - 2 * pad_edge * 0.5)

                gap_samples = int(round(gap_dur * sr))
                if gap_samples > 0:
                    segments.append(np.zeros(gap_samples, dtype=np.float32))
                    cursor_sec += gap_samples / sr

        beat_voice_end = last_speech_end if next_is_soundbite else (cursor_sec - (pad_edge if len(ch_list) > 0 else 0.0))
        beat_entry = {
            "id": b_cfg["id"],
            "label": b_cfg.get("label", b_cfg["id"]),
            "transcript": b_cfg.get("transcript", ""),
            "transitionIn": b_cfg.get("transitionIn", "cut"),
            "voiceStartSec": round(beat_voice_start + pad_edge, 4),
            "voiceEndSec": round(beat_voice_end, 4),
            "cues": cues_meta,
        }
        if act_pause_window is not None:
            beat_entry["actPauseWindow"] = [round(act_pause_window[0], 4), round(act_pause_window[1], 4)]
        if "act" in b_cfg and b_cfg["act"] is not None:
            beat_entry["act"] = b_cfg["act"]
        beat_meta.append(beat_entry)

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


def prepare_voice_inputs(
    voice_inputs: List[str],
    work_dir: Optional[str] = None,
    sr: int = SR,
) -> Tuple[np.ndarray, List[Dict[str, Any]]]:
    """
    Decode multiple ordered VO files, measure per-part EBU R128 loudness,
    apply constant per-part gain offsets so all parts match within <= 0.1 LU,
    and concatenate cleanly with preserved ~0.28 s boundary pauses so chunk
    boundaries across files stay intact.
    """
    parts_raw: List[np.ndarray] = []
    part_metrics: List[Dict[str, Any]] = []

    for p in voice_inputs:
        sig = decode_audio_mono(p, sr)
        eb = parse_ebur128(p)
        parts_raw.append(sig)
        part_metrics.append({"path": p, "rawLufs": eb["integratedLufs"], "durationSec": round(len(sig) / sr, 4)})

    ref_lufs = float(np.median([m["rawLufs"] for m in part_metrics]))
    leveled_parts: List[np.ndarray] = []
    fade_n = int(round(0.012 * sr))
    join_pad = np.zeros(int(round(0.28 * sr)), dtype=np.float32)

    for idx, (sig, meta) in enumerate(zip(parts_raw, part_metrics)):
        gain_db = ref_lufs - meta["rawLufs"]
        gain_lin = 10.0 ** (gain_db / 20.0)
        y = (sig * gain_lin).astype(np.float32)
        pk = float(np.max(np.abs(y)))
        if pk > 0.94:
            y = (np.tanh(y * (0.94 / pk)) / np.tanh(0.94) * 0.94).astype(np.float32)
        if len(y) > 2 * fade_n:
            y[:fade_n] *= raised_cosine_fade(fade_n, fade_in=True)
            y[-fade_n:] *= raised_cosine_fade(fade_n, fade_in=False)
        meta["gainDb"] = round(gain_db, 3)
        meta["targetLufs"] = round(ref_lufs, 3)
        leveled_parts.append(y)
        if idx < len(parts_raw) - 1:
            leveled_parts.append(join_pad)

    concat_mono = np.concatenate(leveled_parts).astype(np.float32)
    if work_dir:
        os.makedirs(work_dir, exist_ok=True)
        write_pcm16_wav(os.path.join(work_dir, "vo_concat_raw.wav"), concat_mono, sr)
    return concat_mono, part_metrics


def strip_silence_edges(stereo: np.ndarray, thresh_db: float = -45.0, sr: int = SR) -> np.ndarray:
    """Strip leading and trailing silence below thresh_db (< -45 dBFS)."""
    win = int(0.020 * sr)
    n_win = len(stereo) // win
    if n_win < 2:
        return stereo
    trimmed_len = n_win * win
    rms = np.sqrt(np.mean(stereo[:trimmed_len].reshape(n_win, win, 2) ** 2, axis=(1, 2)) + 1e-12)
    db = 20.0 * np.log10(rms)
    active = np.where(db >= thresh_db)[0]
    if len(active) == 0:
        return stereo
    s0 = max(0, int(active[0]) * win)
    s1 = min(len(stereo), int(active[-1] + 1) * win)
    out = stereo[s0:s1].copy()
    fade = min(int(0.015 * sr), len(out) // 4)
    if fade > 0:
        fi = raised_cosine_fade(fade, fade_in=True)[:, None]
        fo = raised_cosine_fade(fade, fade_in=False)[:, None]
        out[:fade] *= fi
        out[-fade:] *= fo
    return out


def loop_with_crossfade(track: np.ndarray, needed_samples: int, xfade_sec: float = 1.8, sr: int = SR) -> np.ndarray:
    """Loop stereo track to at least needed_samples with >= 1.5s equal-power crossfades."""
    if needed_samples <= 0:
        return np.zeros((0, 2), dtype=np.float32)
    if len(track) >= needed_samples:
        return track[:needed_samples].copy()
    xfade_n = min(max(int(1.5 * sr), int(round(xfade_sec * sr))), len(track) // 3)
    if xfade_n <= 0:
        reps = int(math.ceil(needed_samples / max(1, len(track))))
        return np.tile(track, (reps, 1))[:needed_samples]

    theta = np.linspace(0.0, 0.5 * np.pi, xfade_n, dtype=np.float32)[:, None]
    fade_out = np.cos(theta)
    fade_in = np.sin(theta)

    buf = track.copy()
    while len(buf) < needed_samples:
        nxt = track.copy()
        overlap = buf[-xfade_n:] * fade_out + nxt[:xfade_n] * fade_in
        buf = np.concatenate([buf[:-xfade_n], overlap, nxt[xfade_n:]], axis=0)
    return buf[:needed_samples].astype(np.float32)


def _measure_stereo_lufs(stereo: np.ndarray, sr: int = SR) -> float:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_path = tf.name
    try:
        write_pcm16_wav(tmp_path, stereo, sr)
        return parse_ebur128(tmp_path)["integratedLufs"]
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def build_music_from_manifest(
    manifest_path: str,
    total_samples: int,
    beat_meta: List[Dict[str, Any]],
    beat_bounds_sec: List[Tuple[str, float, float]],
    sr: int = SR,
) -> Tuple[np.ndarray, np.ndarray]:
    """
    Build multi-track documentary music bed from real audio files:
    - Strips leading/trailing silences (< -45 dBFS)
    - Normalizes each track to -18.0 LUFS then applies per-track gainDb
    - Loops seamlessly with >= 1.5s equal-power crossfades
    - Crossfades >= 1.5s between consecutive tracks
    - Maintains continuous ambient music floor until <= 0.10s from EOF
    """
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    manifest_dir = os.path.dirname(os.path.abspath(manifest_path))
    xfade_sec = max(1.5, float(manifest.get("crossfadeSec", 1.8)))
    loop_xfade_sec = max(1.5, float(manifest.get("loopCrossfadeSec", xfade_sec)))
    trim_db = float(manifest.get("silenceTrimDb", -45.0))
    tracks = manifest.get("tracks", [])
    if not tracks:
        raise ValueError(f"Music manifest {manifest_path} contains no tracks")

    beat_idx_map = {bm["id"]: idx for idx, bm in enumerate(beat_meta)}
    total_dur = total_samples / sr
    score = np.zeros((total_samples, 2), dtype=np.float32)
    duck_curve = np.full(total_samples, float(manifest.get("defaultDuckDepth", 0.60)), dtype=np.float32)
    xfade_n = int(round(xfade_sec * sr))

    for ti, tr in enumerate(tracks):
        rel_path = tr["path"]
        src_path = rel_path if os.path.isabs(rel_path) or os.path.isfile(rel_path) else os.path.join(manifest_dir, rel_path)
        if not os.path.isfile(src_path):
            raise FileNotFoundError(f"Music track not found: {rel_path}")

        if "startBeatId" in tr:
            sb = beat_idx_map[tr["startBeatId"]]
            t0 = 0.0 if ti == 0 else beat_bounds_sec[sb][1]
        else:
            t0 = float(tr.get("startSec", 0.0))

        if "endBeatId" in tr:
            eb = beat_idx_map[tr["endBeatId"]]
            t1 = total_dur if ti == len(tracks) - 1 else beat_bounds_sec[eb][2]
        else:
            t1 = float(tr.get("endSec", total_dur))

        seg_start_s = 0.0 if ti == 0 else max(0.0, t0 - 0.5 * xfade_sec)
        seg_end_s = total_dur if ti == len(tracks) - 1 else min(total_dur, t1 + 0.5 * xfade_sec)
        i0 = max(0, int(round(seg_start_s * sr)))
        i1 = min(total_samples, int(round(seg_end_s * sr)))
        if i1 <= i0:
            continue

        raw_st = decode_audio_stereo(src_path, sr)
        clean_st = strip_silence_edges(raw_st, thresh_db=trim_db, sr=sr)

        # Normalize track loudness to -18.0 LUFS so gainDb is consistent across tracks
        tr_lufs = _measure_stereo_lufs(clean_st, sr)
        norm_gain = 10.0 ** ((-18.0 - tr_lufs) / 20.0)
        clean_st = (clean_st * norm_gain).astype(np.float32)

        lp_hz = float(tr.get("lowpassHz", 4200.0))
        if 200.0 < lp_hz < sr * 0.45:
            bl, al = signal.butter(2, lp_hz / (sr / 2.0), btype="low")
            clean_st[:, 0] = signal.lfilter(bl, al, clean_st[:, 0]).astype(np.float32)
            clean_st[:, 1] = signal.lfilter(bl, al, clean_st[:, 1]).astype(np.float32)

        seg_len = i1 - i0
        offset_s = float(tr.get("trimStartSec", 0.0))
        if offset_s > 0 and int(offset_s * sr) < len(clean_st) - int(4.0 * sr):
            clean_st = clean_st[int(offset_s * sr) :]

        looped = loop_with_crossfade(clean_st, seg_len, xfade_sec=loop_xfade_sec, sr=sr)
        gain_lin = 10.0 ** (float(tr.get("gainDb", -6.0)) / 20.0)
        looped *= gain_lin

        env = np.ones(seg_len, dtype=np.float32)
        if ti > 0:
            fi_n = min(xfade_n, seg_len // 2)
            theta = np.linspace(0.0, 0.5 * np.pi, fi_n, dtype=np.float32)
            env[:fi_n] *= np.sin(theta)
        if ti < len(tracks) - 1:
            fo_n = min(xfade_n, seg_len // 2)
            theta = np.linspace(0.0, 0.5 * np.pi, fo_n, dtype=np.float32)
            env[-fo_n:] *= np.cos(theta)

        score[i0:i1] += looped * env[:, None]

        # Interpolate per-track duckDepth
        d_val = float(tr.get("duckDepth", manifest.get("defaultDuckDepth", 0.60)))
        c0 = max(0, int(round(t0 * sr)))
        c1 = min(total_samples, int(round(t1 * sr)))
        if c1 > c0:
            duck_curve[c0:c1] = d_val

    # Optional hook/climax swells
    for sw in manifest.get("swells", []):
        bid = sw.get("beatId")
        if bid not in beat_idx_map:
            continue
        b_idx = beat_idx_map[bid]
        sw_t = beat_meta[b_idx]["voiceStartSec"] + float(sw.get("offsetSec", 0.0))
        sw_dur = max(0.3, float(sw.get("durSec", 1.5)))
        sw_gain = 10.0 ** (float(sw.get("gainDb", 2.5)) / 20.0)
        s0 = max(0, int(round(sw_t * sr)))
        s1 = min(total_samples, int(round((sw_t + sw_dur) * sr)))
        if s1 > s0:
            bell = 0.5 * (1.0 - np.cos(2.0 * np.pi * np.linspace(0.0, 1.0, s1 - s0, dtype=np.float32)))
            score[s0:s1] *= (1.0 + (sw_gain - 1.0) * bell)[:, None]

    # Ensure continuous ambient floor through <= 0.10 s before EOF, then smooth 60 ms fade-out
    tail_fade = int(round(0.060 * sr))
    if total_samples > tail_fade:
        score[-tail_fade:] *= raised_cosine_fade(tail_fade, fade_in=False)[:, None]

    return score.astype(np.float32), duck_curve


def load_sfx_manifest(manifest_path: str, sr: int = SR) -> Dict[str, np.ndarray]:
    """Load real CC0/CC-BY Foley/SFX samples mapped by kind."""
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    manifest_dir = os.path.dirname(os.path.abspath(manifest_path))
    items = manifest.get("sfx", manifest)
    out: Dict[str, np.ndarray] = {}
    for kind, cfg in items.items():
        if not isinstance(cfg, dict) or "path" not in cfg:
            continue
        rel = cfg["path"]
        src_path = rel if os.path.isabs(rel) or os.path.isfile(rel) else os.path.join(manifest_dir, rel)
        if not os.path.isfile(src_path):
            raise FileNotFoundError(f"SFX file for '{kind}' not found: {rel}")
        st = decode_audio_stereo(src_path, sr)
        st = strip_silence_edges(st, thresh_db=-45.0, sr=sr)
        max_dur = float(cfg.get("maxDurSec", 2.5))
        max_n = int(round(max_dur * sr))
        if len(st) > max_n:
            st = st[:max_n].copy()
            fo = min(int(0.040 * sr), len(st) // 3)
            if fo > 0:
                st[-fo:] *= raised_cosine_fade(fo, fade_in=False)[:, None]
        pk = float(np.max(np.abs(st)))
        if pk > 1e-6:
            st = st * (0.85 / pk)
        gain_lin = 10.0 ** (float(cfg.get("gainDb", 0.0)) / 20.0)
        out[kind] = (st * gain_lin).astype(np.float32)
    return out


def loudnorm_master(mix_raw_path: str, mix_out_path: str, target_lufs: float, linear_two_pass: bool = False, sr: int = SR) -> None:
    if not linear_two_pass:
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
                f"loudnorm=I={target_lufs}:TP=-1.5:LRA=4.0:linear=false",
                "-ar",
                str(sr),
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                mix_out_path,
            ],
            check=True,
        )
        return

    # Pass 1: measure loudness parameters
    p1 = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            mix_raw_path,
            "-af",
            f"loudnorm=I={target_lufs}:TP=-1.5:LRA=4.0:print_format=json",
            "-f",
            "null",
            "-",
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        check=True,
    )
    m = re.search(r"\{[\s\S]*?\"input_i\"[\s\S]*?\}", p1.stderr)
    if not m:
        raise RuntimeError(f"Failed to parse 2-pass loudnorm JSON from ffmpeg output:\n{p1.stderr[-600:]}")
    stats = json.loads(m.group(0))
    af_pass2 = (
        f"loudnorm=I={target_lufs}:TP=-1.5:LRA=4.0:linear=true:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}"
    )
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
            af_pass2,
            "-ar",
            str(sr),
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            mix_out_path,
        ],
        check=True,
    )


def split_mix_to_flac(mix_wav_path: str, out_dir: str, max_mb: float = 44.0) -> Tuple[int, List[str], Dict[str, int]]:
    """
    Split 48kHz 16-bit stereo WAV on exact PCM sample boundaries into lossless
    mix_p1.flac, mix_p2.flac, ... each strictly < max_mb MB, and verify exact
    sample-count and PCM byte parity on decode.
    """
    with wave.open(mix_wav_path, "rb") as w:
        n_ch = w.getnchannels()
        sw = w.getsampwidth()
        fr = w.getframerate()
        n_frames = w.getnframes()
        if n_ch != 2 or sw != 2 or fr != SR:
            raise ValueError(f"Expected 48kHz 16-bit stereo WAV, got {fr}Hz {n_ch}ch {sw*8}-bit")
        raw_bytes = w.readframes(n_frames)

    pcm = np.frombuffer(raw_bytes, dtype=np.int16).reshape(n_frames, 2)
    max_bytes = int(max_mb * 1024 * 1024)
    # Initial conservative part estimate assuming ~72% FLAC size ratio
    k = max(1, int(math.ceil((len(raw_bytes) * 0.72) / max_bytes)))

    while True:
        for old_p in glob.glob(os.path.join(out_dir, "mix_p*.flac")):
            os.remove(old_p)

        boundaries = [round(i * n_frames / k) for i in range(k + 1)]
        part_names: List[str] = []
        part_sizes: Dict[str, int] = {}
        oversized = False

        for idx in range(k):
            s_idx, e_idx = boundaries[idx], boundaries[idx + 1]
            part_name = f"mix_p{idx + 1}.flac"
            part_path = os.path.join(out_dir, part_name)
            slice_bytes = pcm[s_idx:e_idx].tobytes()
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-f",
                    "s16le",
                    "-ar",
                    str(SR),
                    "-ac",
                    "2",
                    "-i",
                    "pipe:0",
                    "-c:a",
                    "flac",
                    "-compression_level",
                    "8",
                    part_path,
                ],
                input=slice_bytes,
                check=True,
            )
            sz = os.path.getsize(part_path)
            part_names.append(part_name)
            part_sizes[part_name] = sz
            if sz >= max_bytes or sz >= 45 * 1024 * 1024:
                oversized = True

        if not oversized:
            # Verify exact sample-count and PCM byte parity on reconstruction
            decoded_chunks: List[bytes] = []
            for pn in part_names:
                dec = subprocess.check_output(
                    [
                        "ffmpeg",
                        "-hide_banner",
                        "-loglevel",
                        "error",
                        "-i",
                        os.path.join(out_dir, pn),
                        "-f",
                        "s16le",
                        "-ar",
                        str(SR),
                        "-ac",
                        "2",
                        "pipe:1",
                    ]
                )
                decoded_chunks.append(dec)
            reconstructed = b"".join(decoded_chunks)
            if len(reconstructed) != len(raw_bytes) or reconstructed != raw_bytes:
                raise RuntimeError(
                    f"FLAC split parity mismatch: expected {len(raw_bytes)} PCM bytes, got {len(reconstructed)}"
                )
            return n_frames, part_names, part_sizes

        k += 1
        if k > 64:
            raise RuntimeError("Exceeded 64 FLAC split parts without falling under size limit")


def run_inspect_pauses(args: argparse.Namespace) -> int:
    voice_inputs = args.voice_inputs or ([args.input] if args.input else [])
    if not voice_inputs:
        raise SystemExit("Either --input or --voice-inputs is required")

    part_metrics: List[Dict[str, Any]] = []
    if len(voice_inputs) == 1:
        raw = decode_audio_mono(voice_inputs[0], SR)
    else:
        raw, part_metrics = prepare_voice_inputs(voice_inputs, work_dir=args.work_dir, sr=SR)

    cond = condition_voice(raw, SR, comp_ratio=args.vo_comp_ratio)
    chunks, pauses, lead_sec, tail_sec = detect_pauses_and_chunks(
        cond, silence_db=args.silence_db, min_pause_sec=args.min_pause, sr=SR
    )
    report: Dict[str, Any] = {
        "input": voice_inputs[0] if len(voice_inputs) == 1 else voice_inputs,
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
    if part_metrics:
        report["voicePartMetrics"] = part_metrics
    print(json.dumps(report, indent=2))
    return 0


def run_process(args: argparse.Namespace) -> int:
    if not args.beats or not args.out_dir or not args.work_dir or not args.slug:
        raise SystemExit("--beats, --out-dir, --work-dir, and --slug are required outside --inspect-pauses")

    voice_inputs = args.voice_inputs or ([args.input] if args.input else [])
    if not voice_inputs:
        raise SystemExit("Either --input or --voice-inputs is required")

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

    # 1. Decode, level-match (if multiple), & condition voice
    part_metrics: List[Dict[str, Any]] = []
    if len(voice_inputs) == 1:
        raw = decode_audio_mono(voice_inputs[0], SR)
    else:
        raw, part_metrics = prepare_voice_inputs(voice_inputs, work_dir=args.work_dir, sr=SR)
    vo_cond = condition_voice(raw, SR, comp_ratio=args.vo_comp_ratio)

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

    # Compute exact beat boundaries (preserving exact [beatStartSec, beatEndSec] around soundbite beats)
    def _boundary_sec(bi_left: int, bi_right: int) -> float:
        bm_l = beat_meta[bi_left]
        bm_r = beat_meta[bi_right]
        if "soundbite" in bm_l:
            return float(bm_l["beatEndSec"])
        if "soundbite" in bm_r:
            return float(bm_r["beatStartSec"])
        return 0.5 * (float(bm_l["voiceEndSec"]) + float(bm_r["voiceStartSec"]))

    beat_bounds_sec: List[Tuple[str, float, float]] = []
    for bi, bm in enumerate(beat_meta):
        s_sec = 0.0 if bi == 0 else _boundary_sec(bi - 1, bi)
        e_sec = total_dur_raw if bi == len(beat_meta) - 1 else _boundary_sec(bi, bi + 1)
        beat_bounds_sec.append((bm["id"], s_sec, e_sec))

    # Pre-compute frame-aligned startFrame for every beat so stem_soundbite placement matches timeline.json
    est_total_frames = int(math.ceil(total_dur_raw * fps))
    pre_beat_frames: List[Tuple[int, int]] = []
    prev_f = 0
    for bi in range(len(beat_meta)):
        sf = prev_f
        if bi == len(beat_meta) - 1:
            ef = est_total_frames
        else:
            raw_end_sec = _boundary_sec(bi, bi + 1)
            ef = int(round(raw_end_sec * fps))
            ef = max(sf + 1, min(est_total_frames - (len(beat_meta) - 1 - bi), ef))
        pre_beat_frames.append((sf, ef))
        prev_f = ef

    # 4. Documentary score (real multi-track music manifest OR legacy procedural fallback)
    if args.music_manifest:
        score, duck_curve = build_music_from_manifest(
            args.music_manifest, n_samples, beat_meta, beat_bounds_sec, sr=SR
        )
    else:
        score = synthesize_score(n_samples, beat_bounds_sec, SR)
        duck_curve = np.full(n_samples, 0.60, dtype=np.float32)
    score_path = os.path.join(args.work_dir, "stem_score.wav")
    write_pcm16_wav(score_path, score, SR)

    # 4b. Dedicated real-world soundbite stem (frame-aligned to (beat.startFrame / fps) + prePadSec)
    soundbite = np.zeros((n_samples, 2), dtype=np.float32)
    soundbite_placements: List[Dict[str, Any]] = []
    for bi, bm in enumerate(beat_meta):
        if "soundbite" not in bm:
            continue
        sb = bm["soundbite"]
        sb_st = decode_audio_stereo(sb["path"], SR)
        gain_lin = 10.0 ** (float(sb.get("gainDb", 0.0)) / 20.0)
        sb_st = (sb_st * gain_lin).astype(np.float32)

        sf, ef = pre_beat_frames[bi]
        pre_pad = float(sb.get("prePadSec", 0.22))
        onset_sec = (sf / fps) + pre_pad
        sb_dur = len(sb_st) / SR
        speech_end_sec = onset_sec + sb_dur

        i0 = max(0, int(round(onset_sec * SR)))
        m = min(len(sb_st), n_samples - i0)
        if m > 0:
            soundbite[i0 : i0 + m] += sb_st[:m]

        soundbite_placements.append(
            {
                "id": sb.get("id", bm["id"]),
                "beatId": bm["id"],
                "beatIndex": bi,
                "startFrame": sf,
                "endFrame": ef,
                "beatStartSec": float(bm["beatStartSec"]),
                "beatEndSec": float(bm["beatEndSec"]),
                "speechStartSec": round(onset_sec, 4),
                "speechEndSec": round(speech_end_sec, 4),
                "prePadSec": pre_pad,
                "postPadSec": float(sb.get("postPadSec", 0.25)),
                "duckMusicDepth": float(sb.get("duckMusicDepth", 0.78)),
                "videoSrc": sb.get("videoSrc", ""),
                "speaker": sb.get("speaker", ""),
                "sourceLabel": sb.get("sourceLabel", ""),
            }
        )

    soundbite_path: Optional[str] = None
    if soundbite_placements:
        soundbite_path = os.path.join(args.work_dir, "stem_soundbite.wav")
        write_pcm16_wav(soundbite_path, soundbite, SR)

    # 5. Story-synced SFX (real Foley/SFX manifest OR legacy procedural fallback)
    sfx_library = load_sfx_manifest(args.sfx_manifest, sr=SR) if args.sfx_manifest else None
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
            if sfx_library is not None:
                if kind not in sfx_library:
                    raise ValueError(f"SFX kind '{kind}' missing from sfx-manifest {args.sfx_manifest}")
                wave_st = sfx_library[kind] * amp
            else:
                wave_st = synthesize_sfx_event(kind, amp=amp, cfg=sfx_item)
            i0 = int(round(t_sec * SR))
            m = min(len(wave_st), n_samples - i0)
            if i0 >= 0 and m > 0:
                sfx[i0 : i0 + m] += wave_st[:m]
            sfx_events_raw.append({"sec": t_sec, "kind": kind})

    sfx_path = os.path.join(args.work_dir, "stem_sfx.wav")
    write_pcm16_wav(sfx_path, sfx, SR)

    # 6. Smooth sidechain ducking (VO + soundbites) & mix
    detector_sig = vo_padded + 0.5 * (soundbite[:, 0] + soundbite[:, 1])
    win = int(SR * 0.060)
    ve = np.sqrt(np.convolve(detector_sig ** 2, np.ones(win, np.float32) / win, mode="same") + 1e-10)
    speaking = np.clip((ve - 0.015) / 0.055, 0.0, 1.0)
    bs, as_ = signal.butter(1, 3.8 / (SR / 2.0), btype="low")
    sp_smooth = np.clip(signal.lfilter(bs, as_, speaking), 0.0, 1.0).astype(np.float32)

    if soundbite_placements:
        sb_hold = np.zeros(n_samples, dtype=np.float32)
        for p in soundbite_placements:
            bs_s = float(p["beatStartSec"])
            be_s = float(p["beatEndSec"])
            onset_s = float(p["speechStartSec"])
            se_s = float(p["speechEndSec"])
            sb_depth = float(p.get("duckMusicDepth", 0.78))

            r_in0 = max(0.0, bs_s - 0.10)
            h0 = max(r_in0, min(onset_s - 0.04, bs_s + 0.02))
            h1 = min(total_dur_raw, max(se_s + 0.04, be_s - 0.02))
            r_out1 = min(total_dur_raw, be_s + 0.12)

            i_in0 = max(0, int(round(r_in0 * SR)))
            i_h0 = min(n_samples, max(i_in0, int(round(h0 * SR))))
            i_h1 = min(n_samples, max(i_h0, int(round(h1 * SR))))
            i_out1 = min(n_samples, max(i_h1, int(round(r_out1 * SR))))
            if i_out1 <= i_in0:
                continue

            env = np.zeros(i_out1 - i_in0, dtype=np.float32)
            if i_h0 > i_in0:
                env[: i_h0 - i_in0] = raised_cosine_fade(i_h0 - i_in0, fade_in=True)
            if i_h1 > i_h0:
                env[i_h0 - i_in0 : i_h1 - i_in0] = 1.0
            if i_out1 > i_h1:
                env[i_h1 - i_in0 :] = raised_cosine_fade(i_out1 - i_h1, fade_in=False)

            sb_hold[i_in0:i_out1] = np.maximum(sb_hold[i_in0:i_out1], env)
            duck_curve[i_in0:i_out1] = np.maximum(
                duck_curve[i_in0:i_out1],
                duck_curve[i_in0:i_out1] * (1.0 - env) + sb_depth * env,
            )

        sp_smooth = np.maximum(sp_smooth, sb_hold)

    score_gain = 1.0 if args.music_manifest else 0.85
    sfx_duck = 0.35 if soundbite_placements else 0.25
    mix = (
        vo_st_padded * 0.94
        + soundbite * 0.94
        + score * (1.0 - duck_curve * sp_smooth)[:, None] * score_gain
        + sfx * (1.0 - sfx_duck * sp_smooth)[:, None] * 0.88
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
    loudnorm_master(
        mix_raw_path,
        mix_out_path,
        target_lufs=args.target_lufs,
        linear_two_pass=args.loudnorm_linear,
        sr=SR,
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
            raw_end_sec = _boundary_sec(bi, bi + 1)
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

        beat_out: Dict[str, Any] = {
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
        if "act" in bm:
            beat_out["act"] = bm["act"]
        if "soundbite" in bm:
            sb = bm["soundbite"]
            beat_out["soundbite"] = {
                "id": sb.get("id", bm["id"]),
                "videoSrc": sb.get("videoSrc", ""),
                "speaker": sb.get("speaker", ""),
                "sourceLabel": sb.get("sourceLabel", ""),
                "prePadSec": float(sb.get("prePadSec", 0.22)),
                "postPadSec": float(sb.get("postPadSec", 0.25)),
                "soundbiteDurSec": float(sb.get("soundbiteDurSec", 0.0)),
            }
        final_beats.append(beat_out)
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

    timeline: Dict[str, Any] = {
        "slug": args.slug,
        "fps": fps,
        "durationSec": round(duration_sec, 6),
        "totalFrames": total_frames,
        "sampleRate": probe["sampleRate"],
        "beats": final_beats,
        "sfxEvents": sfx_events_out,
    }
    if soundbite_placements:
        timeline["soundbiteInserts"] = [
            {
                "id": p["id"],
                "beatId": p["beatId"],
                "startFrame": final_beats[p["beatIndex"]]["startFrame"],
                "endFrame": final_beats[p["beatIndex"]]["endFrame"],
                "speechStartSec": p["speechStartSec"],
                "speechEndSec": p["speechEndSec"],
                "prePadSec": p["prePadSec"],
                "postPadSec": p["postPadSec"],
                "videoSrc": p["videoSrc"],
                "speaker": p["speaker"],
                "sourceLabel": p["sourceLabel"],
            }
            for p in soundbite_placements
        ]
    timeline_path = os.path.join(args.out_dir, "timeline.json")
    with open(timeline_path, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2)

    # 9. Optional exact-sample-boundary split FLAC export
    mix_sample_count: Optional[int] = None
    split_parts: Optional[List[str]] = None
    split_part_sizes: Optional[Dict[str, int]] = None
    if args.split_flac_mb and args.split_flac_mb > 0:
        mix_sample_count, split_parts, split_part_sizes = split_mix_to_flac(
            mix_out_path, args.out_dir, max_mb=args.split_flac_mb
        )

    # 10. Validate BOTH mix.wav and stem_voice_tight.wav with ebur128 & silencedetect
    mix_ebur = parse_ebur128(mix_out_path)
    vo_ebur = parse_ebur128(vo_tight_path)
    mix_silences = parse_silencedetect(mix_out_path, noise_db=-40.0, min_dur=0.25)
    vo_silences = parse_silencedetect(vo_tight_path, noise_db=-40.0, min_dur=0.25)

    declared_vo_pause_windows: List[Dict[str, Any]] = []
    soundbite_windows_ok = True
    for p in soundbite_placements:
        s0 = max(0, int(round(p["speechStartSec"] * SR)))
        s1 = min(n_samples, int(round(p["speechEndSec"] * SR)))
        sb_slice = soundbite[s0:s1]
        if len(sb_slice) < int(0.5 * SR):
            soundbite_windows_ok = False
            sb_lufs = -99.0
            sb_max_int_sil = 99.0
        else:
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
                tmp_sb_wav = tf.name
            try:
                write_pcm16_wav(tmp_sb_wav, sb_slice, SR)
                sb_lufs = parse_ebur128(tmp_sb_wav)["integratedLufs"]
                sb_sils = parse_silencedetect(tmp_sb_wav, noise_db=-40.0, min_dur=0.15)
                sb_dur_s = len(sb_slice) / SR
                int_sils = [s for s in sb_sils if s["startSec"] > 0.08 and s["endSec"] < sb_dur_s - 0.08]
                sb_max_int_sil = max((s["durationSec"] for s in int_sils), default=0.0)
            finally:
                if os.path.exists(tmp_sb_wav):
                    os.remove(tmp_sb_wav)
            if not (-24.0 <= sb_lufs <= -13.0) or sb_max_int_sil > 0.70:
                soundbite_windows_ok = False

        declared_vo_pause_windows.append(
            {
                "kind": "soundbite",
                "id": p["id"],
                "beatId": p["beatId"],
                "startSec": round(p["beatStartSec"], 4),
                "endSec": round(p["beatEndSec"], 4),
                "speechStartSec": p["speechStartSec"],
                "speechEndSec": p["speechEndSec"],
                "integratedLufs": round(sb_lufs, 2),
                "maxInternalSilenceSec": round(sb_max_int_sil, 4),
            }
        )

    act_pauses_ok = True
    for bm in beat_meta:
        if "actPauseWindow" not in bm:
            continue
        ps0, ps1 = bm["actPauseWindow"]
        i0 = max(0, int(round(ps0 * SR)))
        i1 = min(n_samples, int(round(ps1 * SR)))
        if i1 > i0:
            rms_val = float(np.sqrt(np.mean(score[i0:i1] ** 2) + 1e-12))
            music_db = 20.0 * math.log10(rms_val)
        else:
            music_db = -99.0
        if music_db < -35.0:
            act_pauses_ok = False
        declared_vo_pause_windows.append(
            {
                "kind": "actPause",
                "beatId": bm["id"],
                "startSec": round(ps0, 4),
                "endSec": round(ps1, 4),
                "musicRmsDbfs": round(music_db, 2),
            }
        )

    undeclared_vo_silences = [
        s
        for s in vo_silences
        if not any(
            s["startSec"] >= w["startSec"] - 0.15 and s["endSec"] <= w["endSec"] + 0.15
            for w in declared_vo_pause_windows
        )
    ]

    if declared_vo_pause_windows:
        vo_gate_ok = len(undeclared_vo_silences) == 0 and soundbite_windows_ok and act_pauses_ok
    else:
        vo_gate_ok = len(vo_silences) == 0

    passed = (
        len(mix_silences) == 0
        and vo_gate_ok
        and mix_ebur["truePeakDbfs"] <= -1.0
        and -17.5 <= mix_ebur["integratedLufs"] <= -14.0
        and probe["sampleRate"] == 48000
        and probe["channels"] == 2
    )

    audio_report: Dict[str, Any] = {
        "slug": args.slug,
        "passed": passed,
        "sourceAudio": voice_inputs[0] if len(voice_inputs) == 1 else voice_inputs,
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
        "declaredVoPauseWindows": declared_vo_pause_windows,
        "undeclaredVoSilencesOver250ms": undeclared_vo_silences,
        "totalFrames": total_frames,
        "fps": fps,
    }
    if soundbite_path:
        audio_report["soundbitePath"] = soundbite_path
    if part_metrics:
        audio_report["voicePartMetrics"] = part_metrics
    if mix_sample_count is not None:
        audio_report["mixSampleCount"] = mix_sample_count
        audio_report["splitParts"] = split_parts
        audio_report["splitPartSizes"] = split_part_sizes

    report_path = os.path.join(args.out_dir, "audio_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(audio_report, f, indent=2)

    print(
        f"[{args.slug}] mix={duration_sec:.4f}s ({total_frames}f @ {fps}fps) | "
        f"I={mix_ebur['integratedLufs']:.1f} LUFS LRA={mix_ebur['lraLu']:.1f} LU TP={mix_ebur['truePeakDbfs']:.2f} dBFS | "
        f"mix_silences={len(mix_silences)} vo_silences={len(vo_silences)} undeclared={len(undeclared_vo_silences)} | passed={passed}"
    )
    if not passed:
        print("AUDIO GATE FAILED! See:", report_path, file=sys.stderr)
        return 1
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Documentary Audio & Timeline Pipeline")
    parser.add_argument("--input", help="Input voiceover mp3/wav")
    parser.add_argument("--voice-inputs", nargs="+", help="Ordered list of input voiceover mp3/wav files to level-match & concatenate")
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
    parser.add_argument("--music-manifest", help="Optional JSON manifest of real multi-track music beds")
    parser.add_argument("--sfx-manifest", help="Optional JSON manifest of real Foley/SFX wav files")
    parser.add_argument("--loudnorm-linear", action="store_true", help="Use 2-pass linear FFmpeg loudnorm (recommended for long-form)")
    parser.add_argument("--split-flac-mb", type=float, default=0.0, help="If >0, split mix.wav into lossless FLAC parts < N MB each")
    parser.add_argument("--vo-comp-ratio", type=float, default=3.2, help="Voice compressor ratio (default 3.2)")
    args = parser.parse_args()

    if args.inspect_pauses:
        return run_inspect_pauses(args)
    return run_process(args)


if __name__ == "__main__":
    raise SystemExit(main())

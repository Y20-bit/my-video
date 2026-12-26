#!/usr/bin/env python3
"""
Extract and condition real-world documentary soundbites for Ai2027Doc.

Reads verified source video clips from ai2027-short/audio/soundbites_src/,
extracts clean full-clause excerpts, trims leading/trailing dead air (< -42 dBFS),
applies 90 Hz HPF + 10 kHz LPF, normalizes to -16.5 LUFS (+/- 0.5 LU, TP <= -2.0 dBFS),
applies 25 ms raised-cosine fades, verifies active audio & max internal silence <= 0.70s,
and writes ai2027-short/audio/soundbites/<id>.wav + soundbites_meta.json.
"""

import json
import os
import re
import subprocess
import tempfile
import wave
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from scipy import signal

SR = 48000
AUDIO_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(AUDIO_DIR, "soundbites_src")
OUT_DIR = os.path.join(AUDIO_DIR, "soundbites")

SOUNDBITE_SPECS: List[Dict[str, Any]] = [
    {
        "id": "sb_01_imf_warning",
        "beatId": "a1_04b_sb_imf_warning",
        "act": 1,
        "afterBeatId": "a1_04_imf_tsunami",
        "srcFile": "imf_HnYc5QGElKE.mp4",
        "rawStartSec": 4.08,
        "rawEndSec": 10.45,
        "prePadSec": 0.22,
        "postPadSec": 0.25,
        "duckMusicDepth": 0.78,
        "speaker": "Kristalina Georgieva · IMF Managing Director",
        "sourceLabel": "COURTESY: IMF / WEF ARCHIVE",
        "sourceUrl": "https://www.youtube.com/watch?v=HnYc5QGElKE",
        "licenseOrContext": "Brief news/conference excerpt for documentary commentary (fair use / editorial attribution)",
        "transcript": "It is a slow-moving tsunami, but tsunami nonetheless.",
    },
    {
        "id": "sb_02_ai_video_2026",
        "beatId": "a1_11b_sb_ai_video_2026",
        "act": 1,
        "afterBeatId": "a1_11_2026_realism",
        "srcFile": "mCFMn0UkRt0.mp4",
        "rawStartSec": 0.00,
        "rawEndSec": 4.35,
        "prePadSec": 0.20,
        "postPadSec": 0.22,
        "duckMusicDepth": 0.80,
        "speaker": "2026 Generative AI Video Showcase",
        "sourceLabel": "2026 AI VIDEO DEMO · ORIGINAL AUDIO",
        "sourceUrl": "https://www.youtube.com/watch?v=mCFMn0UkRt0",
        "licenseOrContext": "Brief public AI video generation demo excerpt for documentary illustration",
        "transcript": "This ocean, it's a force, a wild, untamed might.",
    },
    {
        "id": "sb_03_robot_piano",
        "beatId": "a2_05b_sb_robot_piano",
        "act": 2,
        "afterBeatId": "a2_05_piano_mastery",
        "srcFile": "FcK1yvQYxwg.mp4",
        "rawStartSec": 0.00,
        "rawEndSec": 4.45,
        "prePadSec": 0.20,
        "postPadSec": 0.22,
        "duckMusicDepth": 0.82,
        "speaker": "Dexterous Robotic Hand Piano Demo",
        "sourceLabel": "ROBOTICS LAB DEMO · ORIGINAL AUDIO",
        "sourceUrl": "https://www.youtube.com/watch?v=FcK1yvQYxwg",
        "licenseOrContext": "Brief public robotics demonstration excerpt for documentary illustration",
        "transcript": "[Robotic hand performing piano melody cleanly]",
    },
    {
        "id": "sb_04_sam_altman",
        "beatId": "a4_02b_sb_sam_altman",
        "act": 4,
        "afterBeatId": "a4_02_agi_doorstep",
        "srcFile": "altman_Pn-W41hC764.mp4",
        "rawStartSec": 23.30,
        "rawEndSec": 26.78,
        "prePadSec": 0.22,
        "postPadSec": 0.25,
        "duckMusicDepth": 0.80,
        "speaker": "Sam Altman · OpenAI CEO",
        "sourceLabel": "COURTESY: C-SPAN / U.S. SENATE HEARING",
        "sourceUrl": "https://www.youtube.com/watch?v=Pn-W41hC764",
        "licenseOrContext": "U.S. Senate Judiciary Subcommittee testimony (public C-SPAN archive / editorial commentary)",
        "transcript": "I think if this technology goes wrong, it can go quite wrong.",
    },
    {
        "id": "sb_05_donald_trump",
        "beatId": "a5_08b_sb_donald_trump",
        "act": 5,
        "afterBeatId": "a5_08_dc_oversight",
        "srcFile": "trump_wh_ebICSW2yVww.mp4",
        "rawStartSec": 29.65,
        "rawEndSec": 33.42,
        "prePadSec": 0.22,
        "postPadSec": 0.25,
        "duckMusicDepth": 0.80,
        "speaker": "Donald Trump · U.S. President",
        "sourceLabel": "COURTESY: WHITE HOUSE ARCHIVE",
        "sourceUrl": "https://www.youtube.com/watch?v=ebICSW2yVww",
        "licenseOrContext": "White House official public remarks (U.S. Federal Government work / public archive)",
        "transcript": "And whoever wins that race is probably going to win, period.",
    },
    {
        "id": "sb_06_control_hearing",
        "beatId": "a5_10b_sb_control_hearing",
        "act": 5,
        "afterBeatId": "a5_10_sandbox_evasion",
        "srcFile": "hearing_Qa5nJwmmQpc.mp4",
        "rawStartSec": 13.66,
        "rawEndSec": 19.12,
        "prePadSec": 0.22,
        "postPadSec": 0.25,
        "duckMusicDepth": 0.80,
        "speaker": "Sen. Josh Hawley · U.S. Senate AI Hearing",
        "sourceLabel": "COURTESY: C-SPAN / U.S. SENATE HEARING",
        "sourceUrl": "https://www.youtube.com/watch?v=Qa5nJwmmQpc",
        "licenseOrContext": "U.S. Senate Judiciary AI hearing remarks (public C-SPAN archive / editorial commentary)",
        "transcript": "Hacking, hacking, hacking. The reports of cyberattacks just continue to metastasize.",
    },
]


def raised_cosine_fade(n: int, fade_in: bool = True) -> np.ndarray:
    if n <= 0:
        return np.empty(0, dtype=np.float32)
    t = np.linspace(0.0, np.pi, n, dtype=np.float32)
    curve = 0.5 * (1.0 - np.cos(t))
    return curve if fade_in else (1.0 - curve)


def decode_excerpt_stereo(src_path: str, t0: float, t1: float, sr: int = SR) -> np.ndarray:
    cmd = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-ss",
        f"{t0:.4f}",
        "-to",
        f"{t1:.4f}",
        "-i",
        src_path,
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


def trim_dead_air(stereo: np.ndarray, thresh_db: float = -42.0, sr: int = SR) -> Tuple[np.ndarray, float, float]:
    """Trim leading and trailing dead air < thresh_db. Returns (trimmed, lead_trimmed_sec, tail_trimmed_sec)."""
    win = int(0.010 * sr)  # 10 ms granularity
    n_win = len(stereo) // win
    if n_win < 4:
        return stereo, 0.0, 0.0
    rms = np.sqrt(np.mean(stereo[: n_win * win].reshape(n_win, win, 2) ** 2, axis=(1, 2)) + 1e-12)
    db = 20.0 * np.log10(rms)
    active = np.where(db >= thresh_db)[0]
    if len(active) == 0:
        return stereo, 0.0, 0.0
    # Keep 20ms pre/post breath pad when trimming so consonant attacks aren't clipped
    pad_w = 2
    w0 = max(0, int(active[0]) - pad_w)
    w1 = min(n_win, int(active[-1]) + 1 + pad_w)
    s0 = w0 * win
    s1 = min(len(stereo), w1 * win)
    lead_trimmed = s0 / sr
    tail_trimmed = (len(stereo) - s1) / sr
    return stereo[s0:s1].copy(), lead_trimmed, tail_trimmed


def write_pcm16_wav(path: str, stereo: np.ndarray, sr: int = SR) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    pcm = np.clip(stereo * 32767.0, -32768.0, 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def parse_ebur128(wav_path: str) -> Dict[str, float]:
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", wav_path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    summary = proc.stderr.split("Summary:")[-1] if "Summary:" in proc.stderr else proc.stderr

    def _grab(pattern: str, default: float = 0.0) -> float:
        m = re.search(pattern, summary)
        return float(m.group(1)) if m else default

    return {
        "integratedLufs": _grab(r"I:\s*([-+]?\d+(?:\.\d+)?)\s*LUFS"),
        "lraLu": _grab(r"LRA:\s*([-+]?\d+(?:\.\d+)?)\s*LU"),
        "truePeakDbfs": _grab(r"Peak:\s*([-+]?\d+(?:\.\d+)?)\s*dBFS"),
    }


def parse_silencedetect(wav_path: str, noise_db: float = -40.0, min_dur: float = 0.15) -> List[Dict[str, float]]:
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


def condition_soundbite(spec: Dict[str, Any]) -> Dict[str, Any]:
    src_path = os.path.join(SRC_DIR, spec["srcFile"])
    if not os.path.isfile(src_path):
        raise FileNotFoundError(f"Missing soundbite source video: {src_path}")

    raw_st = decode_excerpt_stereo(src_path, spec["rawStartSec"], spec["rawEndSec"], SR)

    # 90 Hz 2nd-order Butterworth HPF + 10 kHz gentle de-harsh LPF
    bh, ah = signal.butter(2, 90.0 / (SR / 2.0), btype="high")
    bl, al = signal.butter(2, 10000.0 / (SR / 2.0), btype="low")
    filt = np.empty_like(raw_st)
    for ch in range(2):
        y = signal.lfilter(bh, ah, raw_st[:, ch])
        y = signal.lfilter(bl, al, y)
        filt[:, ch] = y.astype(np.float32)

    # Trim leading/trailing dead air < -42 dBFS
    trimmed, lead_trimmed, _ = trim_dead_air(filt, thresh_db=-42.0, sr=SR)
    src_speech_start_sec = round(float(spec["rawStartSec"]) + lead_trimmed, 4)

    # 25 ms raised-cosine fade-in / fade-out
    fade_n = min(int(round(0.025 * SR)), len(trimmed) // 4)
    if fade_n > 0:
        trimmed[:fade_n] *= raised_cosine_fade(fade_n, fade_in=True)[:, None]
        trimmed[-fade_n:] *= raised_cosine_fade(fade_n, fade_in=False)[:, None]

    # Normalize to -16.5 LUFS (+/- 0.5 LU) with TP <= -2.0 dBFS via FFmpeg loudnorm (two-pass or limiter)
    out_wav = os.path.join(OUT_DIR, f"{spec['id']}.wav")
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = tf.name
    try:
        write_pcm16_wav(tmp_wav, trimmed, SR)
        eb0 = parse_ebur128(tmp_wav)
        gain_db = -16.5 - eb0["integratedLufs"]
        gain_lin = 10.0 ** (gain_db / 20.0)
        normed = (trimmed * gain_lin).astype(np.float32)
        # Soft-clip / ceiling at -2.2 dBFS (0.776) so TP strictly <= -2.0 dBFS
        ceil_lin = 10.0 ** (-2.2 / 20.0)
        pk = float(np.max(np.abs(normed)))
        if pk > ceil_lin:
            normed = (np.tanh(normed / ceil_lin) * ceil_lin).astype(np.float32)
        if fade_n > 0:
            normed[:fade_n] *= raised_cosine_fade(fade_n, fade_in=True)[:, None]
            normed[-fade_n:] *= raised_cosine_fade(fade_n, fade_in=False)[:, None]
        write_pcm16_wav(tmp_wav, normed, SR)
        eb1 = parse_ebur128(tmp_wav)
        # If soft-clipping shifted LUFS slightly outside [-17.0, -16.0], run ffmpeg 2-pass loudnorm to -16.5 LUFS, TP=-2.0
        if not (-17.0 <= eb1["integratedLufs"] <= -16.0) or eb1["truePeakDbfs"] > -2.0:
            p1 = subprocess.run(
                [
                    "ffmpeg",
                    "-hide_banner",
                    "-i",
                    tmp_wav,
                    "-af",
                    "loudnorm=I=-16.5:TP=-2.0:LRA=5.0:print_format=json",
                    "-f",
                    "null",
                    "-",
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            m = re.search(r"\{[\s\S]*?\"input_i\"[\s\S]*?\}", p1.stderr)
            if m:
                st = json.loads(m.group(0))
                af2 = (
                    f"loudnorm=I=-16.5:TP=-2.0:LRA=5.0:linear=true:"
                    f"measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
                    f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:"
                    f"offset={st['target_offset']}"
                )
                subprocess.run(
                    [
                        "ffmpeg",
                        "-y",
                        "-hide_banner",
                        "-loglevel",
                        "error",
                        "-i",
                        tmp_wav,
                        "-af",
                        af2,
                        "-ar",
                        str(SR),
                        "-ac",
                        "2",
                        "-c:a",
                        "pcm_s16le",
                        out_wav,
                    ],
                    check=True,
                )
            else:
                write_pcm16_wav(out_wav, normed, SR)
        else:
            write_pcm16_wav(out_wav, normed, SR)
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)

    # Re-apply exact 25 ms fade on final PCM and verify metrics
    with wave.open(out_wav, "rb") as w:
        n_frames = w.getnframes()
        sr_out = w.getframerate()
        n_ch = w.getnchannels()
        pcm_final = np.frombuffer(w.readframes(n_frames), dtype=np.int16).reshape(n_frames, n_ch).astype(np.float32) / 32767.0
    assert sr_out == SR and n_ch == 2
    if fade_n > 0:
        pcm_final[:fade_n] *= raised_cosine_fade(fade_n, fade_in=True)[:, None]
        pcm_final[-fade_n:] *= raised_cosine_fade(fade_n, fade_in=False)[:, None]
        write_pcm16_wav(out_wav, pcm_final, SR)

    dur_sec = round(n_frames / SR, 4)
    eb_final = parse_ebur128(out_wav)
    sil_spans = parse_silencedetect(out_wav, noise_db=-40.0, min_dur=0.15)
    # Internal silences only (ignore tiny < 0.08s edge fade tails)
    internal_sils = [s for s in sil_spans if s["startSec"] > 0.08 and s["endSec"] < dur_sec - 0.08]
    max_int_sil = max((s["durationSec"] for s in internal_sils), default=0.0)

    if not (-17.0 <= eb_final["integratedLufs"] <= -16.0):
        raise RuntimeError(f"{spec['id']} LUFS {eb_final['integratedLufs']} outside [-17.0, -16.0]")
    if eb_final["truePeakDbfs"] > -2.0:
        raise RuntimeError(f"{spec['id']} TP {eb_final['truePeakDbfs']} > -2.0 dBFS")
    if max_int_sil > 0.70:
        raise RuntimeError(f"{spec['id']} max internal silence {max_int_sil:.3f}s > 0.70s: {internal_sils}")

    rel_wav = f"ai2027-short/audio/soundbites/{spec['id']}.wav"
    rel_src_mp4 = f"ai2027-short/audio/soundbites_src/{spec['srcFile']}"
    return {
        "id": spec["id"],
        "beatId": spec["beatId"],
        "act": spec["act"],
        "afterBeatId": spec["afterBeatId"],
        "wavPath": rel_wav,
        "videoSrc": f"ai2027/video/{spec['id']}.mp4",
        "srcVideoPath": rel_src_mp4,
        "srcSpeechStartSec": src_speech_start_sec,
        "soundbiteDurSec": dur_sec,
        "prePadSec": spec["prePadSec"],
        "postPadSec": spec["postPadSec"],
        "duckMusicDepth": spec["duckMusicDepth"],
        "speaker": spec["speaker"],
        "sourceLabel": spec["sourceLabel"],
        "sourceUrl": spec["sourceUrl"],
        "licenseOrContext": spec["licenseOrContext"],
        "transcript": spec["transcript"],
        "ebur128": eb_final,
        "maxInternalSilenceSec": round(max_int_sil, 4),
    }


def main() -> int:
    os.makedirs(OUT_DIR, exist_ok=True)
    meta_list: List[Dict[str, Any]] = []
    for spec in SOUNDBITE_SPECS:
        info = condition_soundbite(spec)
        meta_list.append(info)
        print(
            f"[soundbite] {info['id']}: dur={info['soundbiteDurSec']:.3f}s "
            f"(srcStart={info['srcSpeechStartSec']:.3f}s) | "
            f"I={info['ebur128']['integratedLufs']:.1f} LUFS TP={info['ebur128']['truePeakDbfs']:.2f} dBFS | "
            f"maxIntSil={info['maxInternalSilenceSec']:.3f}s"
        )

    meta_path = os.path.join(OUT_DIR, "soundbites_meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump({"soundbites": meta_list}, f, indent=2)
    print(f"Wrote {len(meta_list)} conditioned soundbites -> {meta_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

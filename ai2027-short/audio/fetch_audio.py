#!/usr/bin/env python3
"""
Fetch & condition real CC0 / CC-BY / Public-Domain documentary music and Foley/SFX
for Ai2027Doc from unauthenticated endpoints (Incompetech, Internet Archive, Wikimedia Commons).

Usage:
  python ai2027-short/audio/fetch_audio.py
"""

import json
import os
import subprocess
import urllib.parse
import urllib.request

AUDIO_DIR = os.path.dirname(os.path.abspath(__file__))
MUSIC_RAW_DIR = os.path.join(AUDIO_DIR, "music_raw")
MUSIC_DIR = os.path.join(AUDIO_DIR, "music")
SFX_RAW_DIR = os.path.join(AUDIO_DIR, "sfx_raw")
SFX_DIR = os.path.join(AUDIO_DIR, "sfx")

HEADERS = {"User-Agent": "Ai2027DocAudioFetcher/1.0 (https://github.com/Y20-bit/my-video)"}

MUSIC_SOURCES = [
    {
        "id": "act1_dark_pulse",
        "title": "Ethernight Club",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Ethernight%20Club.mp3",
        "filename": "act1_ethernight_club.mp3",
    },
    {
        "id": "act2_driving_pulse",
        "title": "Rising Tide",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Rising%20Tide.mp3",
        "filename": "act2_rising_tide.mp3",
    },
    {
        "id": "act3_minimal_curiosity",
        "title": "Envision",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Envision.mp3",
        "filename": "act3_envision.mp3",
    },
    {
        "id": "act4_thriller_race",
        "title": "I Can Feel it Coming",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/I%20Can%20Feel%20it%20Coming.mp3",
        "filename": "act4_i_can_feel_it_coming.mp3",
    },
    {
        "id": "act5a_factcheck",
        "title": "Half Mystery",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Half%20Mystery.mp3",
        "filename": "act5a_half_mystery.mp3",
    },
    {
        "id": "act5b_road1_hope",
        "title": "Equatorial Complex",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Equatorial%20Complex.mp3",
        "filename": "act5b_equatorial_complex.mp3",
    },
    {
        "id": "act5c_road2_ominous",
        "title": "Deep Noise",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Deep%20Noise.mp3",
        "filename": "act5c_deep_noise.mp3",
    },
    {
        "id": "act6_playbook_modern",
        "title": "Limit 70",
        "artist": "Kevin MacLeod (incompetech.com)",
        "license": "CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "url": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Limit%2070.mp3",
        "filename": "act6_limit_70.mp3",
    },
]

SFX_SOURCES = [
    {
        "kind": "boom",
        "title": "unfa braam (Freesound 647712)",
        "source": "Wikimedia Commons",
        "license": "CC0 1.0",
        "url": "https://upload.wikimedia.org/wikipedia/commons/1/1c/647712_unfa_braam.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 2.2,
    },
    {
        "kind": "sub_drop",
        "title": "Bass Lo (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/Bass%20Lo.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 1.8,
    },
    {
        "kind": "whoosh",
        "title": "Whoosh (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/Whoosh.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 0.85,
    },
    {
        "kind": "paper_rip",
        "title": "Book paper pages assorted",
        "source": "Wikimedia Commons",
        "license": "Public Domain",
        "url": "https://upload.wikimedia.org/wikipedia/commons/7/79/Book_paper_pages_assorted.ogg",
        "raw_ext": ".ogg",
        "trim_ss": 75.6,
        "max_dur": 0.50,
    },
    {
        "kind": "marker_swipe",
        "title": "Swish (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/Swish.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 0.55,
    },
    {
        "kind": "ink_draw",
        "title": "Scratch Hi (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/Scratch%20Hi.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 0.50,
    },
    {
        "kind": "ui_pop",
        "title": "pop 1 (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/pop%201.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 0.35,
    },
    {
        "kind": "mouse_click",
        "title": "typewriter click (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/typewriter%20click.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 0.25,
    },
    {
        "kind": "piano_note",
        "title": "E Piano 13 (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/E%20Piano%2013.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 1.4,
    },
    {
        "kind": "alarm_riser",
        "title": "Mini Crescente Finale",
        "source": "Wikimedia Commons",
        "license": "CC0 1.0",
        "url": "https://upload.wikimedia.org/wikipedia/commons/1/14/Mini_Crescente_Finale.ogg",
        "raw_ext": ".ogg",
        "trim_ss": 0.0,
        "max_dur": 1.6,
    },
    {
        "kind": "shutter",
        "title": "camera (Sound_Effects pack)",
        "source": "Internet Archive (Sound_Effects)",
        "license": "CC0 1.0",
        "url": "https://archive.org/download/Sound_Effects/camera.flac",
        "raw_ext": ".flac",
        "trim_ss": 0.0,
        "max_dur": 0.55,
    },
]


def download_file(url: str, dest: str) -> None:
    if os.path.isfile(dest) and os.path.getsize(dest) > 100:
        print(f"  [cache] {os.path.basename(dest)} ({os.path.getsize(dest)} B)", flush=True)
        return
    print(f"  [download] {url} -> {os.path.basename(dest)}", flush=True)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    tmp_dest = dest + ".part"
    if os.path.exists(tmp_dest):
        os.remove(tmp_dest)
    subprocess.run(
        ["curl.exe", "-sSL", "--fail", "--retry", "2", "--max-time", "60", "-A", HEADERS["User-Agent"], "-o", tmp_dest, url],
        check=True,
    )
    if os.path.getsize(tmp_dest) < 100:
        os.remove(tmp_dest)
        raise RuntimeError(f"curl downloaded tiny payload from {url}")
    os.replace(tmp_dest, dest)


def probe_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path],
        text=True,
    )
    return float(json.loads(out)["format"]["duration"])


def main() -> int:
    os.makedirs(MUSIC_RAW_DIR, exist_ok=True)
    os.makedirs(MUSIC_DIR, exist_ok=True)
    os.makedirs(SFX_RAW_DIR, exist_ok=True)
    os.makedirs(SFX_DIR, exist_ok=True)

    print("=== Downloading Documentary Music Tracks ===")
    for item in MUSIC_SOURCES:
        raw_path = os.path.join(MUSIC_RAW_DIR, item["filename"])
        download_file(item["url"], raw_path)
        wav_path = os.path.join(MUSIC_DIR, f"{item['id']}.wav")
        # Decode to 48kHz stereo WAV, stripping leading/trailing silence < -45 dBFS
        af = (
            "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,"
            "areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,"
            "afade=t=in:st=0:d=0.02"
        )
        if item["id"] == "act5b_road1_hope":
            af += ",atrim=0:160,asetpts=PTS-STARTPTS"
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw_path, "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", wav_path],
            check=True,
        )
        dur = probe_duration(wav_path)
        print(f"    -> {os.path.basename(wav_path)}: {dur:.2f}s")

    print("\n=== Downloading Foley & SFX Samples ===")
    for item in SFX_SOURCES:
        raw_path = os.path.join(SFX_RAW_DIR, f"{item['kind']}{item['raw_ext']}")
        download_file(item["url"], raw_path)
        wav_path = os.path.join(SFX_DIR, f"{item['kind']}.wav")
        # Decode to 48kHz stereo, strip silence < -45 dB, cap duration with smooth fade-out
        ss = float(item.get("trim_ss", 0.0))
        max_d = float(item.get("max_dur", 1.5))
        af = (
            "silenceremove=start_periods=1:start_silence=0.0:start_threshold=-45dB,"
            "areverse,silenceremove=start_periods=1:start_silence=0.0:start_threshold=-45dB,areverse,"
            f"atrim=0:{max_d},asetpts=PTS-STARTPTS"
        )
        cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
        if ss > 0:
            cmd += ["-ss", str(ss)]
        cmd += ["-i", raw_path, "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", wav_path]
        subprocess.run(cmd, check=True)
        dur = probe_duration(wav_path)
        print(f"    -> {os.path.basename(wav_path)}: {dur:.3f}s")

    print("\nAll music and SFX fetched and conditioned successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

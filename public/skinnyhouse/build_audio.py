"""Build cleaned voice.wav, words.json, synthesized SFX + ducked march score, and mix.wav (48 kHz) for SkinnyHouseShort."""
import json
import math
import os
import struct
import subprocess
import wave

SR = 48000
ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, "..", ".."))
VOICE_MP3 = (
    os.path.join(ROOT, "voice.mp3")
    if os.path.exists(os.path.join(ROOT, "voice.mp3"))
    else os.path.join(REPO, "public", "skinnyhouse-voice.mp3")
)
VOICE_WAV = os.path.join(ROOT, "voice.wav")
WORDS_JSON = os.path.join(ROOT, "words.json")
MIX_WAV = os.path.join(ROOT, "mix.wav")

SCRIPT_TEXT = (
    "A man got so mad at his brother that he built a ten-foot-wide house just to ruin his view forever. "
    "You see, back in the 1860s, two brothers inherited a small piece of land in Boston. "
    "While one brother left to fight in the Civil War, the greedy brother stayed home and built a massive mansion "
    "covering almost the entire yard — leaving his sibling just a tiny, useless strip of dirt. "
    "When the soldier finally came back, his brother laughed and told him there was barely enough room left for a shed. "
    "He didn't yell. He didn't sue. He just started building. "
    "Brick by brick, he squeezed a razor-thin, four-story house right in front of his brother's biggest windows — "
    "completely blocking his sunlight and fresh air for good. "
    "Believe it or not, that exact skinny house is still standing in Boston today — and it recently sold for over a million dollars. "
    "Be honest, would you have been this petty too? Because,"
)


def clean_voice():
    cmd = [
        "ffmpeg", "-y", "-i", VOICE_MP3,
        "-af", "silenceremove=start_periods=1:start_silence=0.1:start_threshold=-38dB:stop_periods=-1:stop_duration=0.12:stop_threshold=-38dB",
        "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", VOICE_WAV,
    ]
    subprocess.run(cmd, check=True)


def read_wav_f32(path):
    with wave.open(path, "rb") as w:
        n = w.getnframes()
        raw = w.readframes(n)
    samples = struct.unpack(f"<{n}h", raw)
    return [s / 32768.0 for s in samples]


def write_wav_s16(path, samples):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    clamped = [max(-32767, min(32767, int(round(s * 32767.0)))) for s in samples]
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(struct.pack(f"<{len(clamped)}h", *clamped))


def build_words(dur):
    words = SCRIPT_TEXT.split()
    total_chars = sum(max(1, len(w)) for w in words)
    t = 0.0
    out = []
    for w in words:
        wd = dur * (max(1, len(w)) / total_chars)
        out.append({"word": w, "start": round(t, 3), "end": round(t + wd, 3)})
        t += wd
    with open(WORDS_JSON, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)


def add_sine_burst(buf, t0, dur, f0, f1, amp, decay=6.0):
    i0 = int(t0 * SR)
    n = int(dur * SR)
    phase = 0.0
    for i in range(n):
        idx = i0 + i
        if idx < 0 or idx >= len(buf):
            continue
        u = i / max(1, n)
        freq = f0 + (f1 - f0) * u
        phase += 2.0 * math.pi * freq / SR
        env = math.sin(min(1.0, u * 12.0) * math.pi * 0.5) * math.exp(-decay * u)
        buf[idx] += amp * env * math.sin(phase)


def synthesize_sfx(n_samples):
    sfx = [0.0] * n_samples
    # 1. Mansion thud (t = 20.0s)
    add_sine_burst(sfx, 20.0, 0.55, 110.0, 36.0, 0.85, decay=5.0)
    # 2. Mocking laugh pop (t = 18.2s)
    for k, freq in enumerate([440.0, 554.37, 659.25]):
        add_sine_burst(sfx, 18.2 + k * 0.11, 0.10, freq, freq * 1.15, 0.38, decay=8.0)
    # 3. Brick-stacking clicks (t = 36.0, 40.0, 44.0 and rapid ticks between 34..46)
    for t_click in [34.5, 36.0, 37.8, 40.0, 41.8, 44.0, 45.5]:
        add_sine_burst(sfx, t_click, 0.07, 900.0, 280.0, 0.45, decay=14.0)
    # 4. Dramatic shadow whoosh (t = 47.5s)
    add_sine_burst(sfx, 47.5, 0.70, 380.0, 85.0, 0.50, decay=3.5)
    # 5. Cash-register chime (t = 52.0s)
    add_sine_burst(sfx, 52.0, 0.45, 1318.5, 1318.5, 0.40, decay=4.5)
    add_sine_burst(sfx, 52.08, 0.55, 1975.5, 1975.5, 0.35, decay=4.0)
    return sfx


def synthesize_music(n_samples, voice):
    music = [0.0] * n_samples
    bpm = 112.0
    beat_s = 60.0 / bpm
    bass_notes = [130.81, 146.83, 164.81, 130.81, 174.61, 164.81, 146.83, 196.00]
    lead_notes = [261.63, 329.63, 392.00, 329.63, 349.23, 329.63, 293.66, 392.00]
    for i in range(n_samples):
        t = i / SR
        beat = int(t / beat_s)
        u = (t % beat_s) / beat_s
        bf = bass_notes[beat % len(bass_notes)]
        lf = lead_notes[(beat // 2) % len(lead_notes)]
        b_env = math.exp(-5.0 * u)
        l_env = math.sin(min(1.0, u * 8.0) * math.pi * 0.5) * math.exp(-3.0 * u)
        sig = 0.14 * b_env * math.sin(2.0 * math.pi * bf * t) + 0.08 * l_env * math.sin(2.0 * math.pi * lf * t)
        # Duck under voice
        v_abs = abs(voice[i])
        duck = 0.32 if v_abs > 0.02 else 0.75
        music[i] = sig * duck
    return music


def main():
    clean_voice()
    voice = read_wav_f32(VOICE_WAV)
    dur = len(voice) / SR
    build_words(dur)
    sfx = synthesize_sfx(len(voice))
    music = synthesize_music(len(voice), voice)
    # Mix: voice unchanged (1.0), music +3 dB (~1.4125), sfx -6 dB (~0.5012)
    g_music = 10.0 ** (3.0 / 20.0)
    g_sfx = 10.0 ** (-6.0 / 20.0)
    mixed = [
        max(-0.98, min(0.98, voice[i] + music[i] * g_music + sfx[i] * g_sfx))
        for i in range(len(voice))
    ]
    write_wav_s16(MIX_WAV, mixed)
    print(f"Generated {MIX_WAV} ({dur:.2f}s, {len(voice)} samples @ {SR} Hz)")


if __name__ == "__main__":
    main()

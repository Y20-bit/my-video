import asyncio
import json
import os
import subprocess
import edge_tts

OUT_DIR = r"e:\my-video\suez-short\voice"
os.makedirs(OUT_DIR, exist_ok=True)

# 6 crisp documentary beats — zero fluff, exact verified stats, Nitish Rajput Shorts cadence
SEGMENTS = [
    ("hook", "सिर्फ़ एक जहाज़ ने छह दिन में पूरी दुनिया का अरबों डॉलर का ट्रेड रोक दिया।"),
    ("storm", "मार्च 2021 में इजिप्ट की स्वेज़ कैनाल से चार सौ मीटर लंबा एवर गिवेन गुज़र रहा था, तभी 74 किलोमीटर प्रति घंटे के सैंडस्टॉर्म ने इसे साइड से धकेल दिया।"),
    ("wedged", "इसका अगला हिस्सा रेत और मिट्टी के किनारे में घुस गया, और पिछला हिस्सा दूसरे किनारे से फँस गया — दो सौ मीटर की पूरी नहर लॉक हो गई।"),
    ("scale", "करीब 370 जहाज़ फँस गए। हर घंटे 400 मिलियन और हर दिन 9.6 बिलियन डॉलर का ट्रेड रुक गया। ये जहाज़ पेरिस के एफिल टॉवर से भी 70 मीटर ऊँचा है।"),
    ("rescue", "तीस हज़ार क्यूबिक मीटर रेत खोदी गई और चौदह टगबोट्स ने पूरी ताकत लगाई। पर असली गेम-चेंजर बना पूर्णिमा का हाई टाइड, जिसने पानी 46 सेंटीमीटर ऊपर उठा दिया।"),
    ("payoff", "छह दिन बाद जहाज़ बाहर निकला और ग्लोबल ट्रेड फिर चला — पर एक पतले रास्ते ने दिखा दिया कि पूरी दुनिया कैसे थम सकती है।"),
]

VOICE = "hi-IN-MadhurNeural"
RATE = "+10%"
PITCH = "-4Hz"

async def synth_segment(idx, tag, text):
    mp3_path = os.path.join(OUT_DIR, f"seg_{idx}_{tag}.mp3")
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "offset_s": round(chunk["offset"] / 1e7, 3),
                    "dur_s": round(chunk["duration"] / 1e7, 3),
                })
    # Trim leading/trailing dead air per segment cleanly via ffmpeg & probe exact duration
    wav_path = os.path.join(OUT_DIR, f"seg_{idx}_{tag}.wav")
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", mp3_path,
        "-af", "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse",
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", wav_path
    ], check=True)
    dur_str = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", wav_path
    ], text=True).strip()
    dur = float(dur_str)
    return wav_path, dur, words

async def main():
    meta = []
    t_cursor = 0.20  # tiny punch-in lead before first syllable (matches #1 Short!)
    gaps = [0.22, 0.20, 0.22, 0.24, 0.22, 0.0]
    concat_parts = []

    for idx, (tag, text) in enumerate(SEGMENTS):
        wav_path, dur, words = await synth_segment(idx, tag, text)
        print(f"[{idx}] {tag}: {dur:.2f}s (starts {t_cursor:.2f}s, ends {t_cursor+dur:.2f}s) | {len(words)} words")
        meta.append({
            "idx": idx,
            "tag": tag,
            "text": text,
            "start_s": round(t_cursor, 3),
            "end_s": round(t_cursor + dur, 3),
            "dur_s": round(dur, 3),
            "start_frame": round(t_cursor * 30),
            "end_frame": round((t_cursor + dur) * 30),
            "words": [
                {
                    "text": w["text"],
                    "start_s": round(t_cursor + w["offset_s"], 3),
                    "end_s": round(t_cursor + w["offset_s"] + w["dur_s"], 3),
                }
                for w in words
            ],
        })
        concat_parts.append((wav_path, t_cursor, dur))
        t_cursor += dur + gaps[idx]

    total_vo_end = meta[-1]["end_s"]
    print(f"TOTAL VO SPAN: {total_vo_end:.2f}s (target: 55-59.5s)")

    # Assemble exact 60.000s mono 48kHz voice.wav using numpy so timing is sample-exact
    import numpy as np
    import scipy.io.wavfile as wavfile
    sr = 48000
    total_len = int(sr * max(60.0, total_vo_end + 0.5))
    canvas = np.zeros(total_len, dtype=np.float32)
    for wav_path, t0, _ in concat_parts:
        s_sr, x = wavfile.read(wav_path)
        assert s_sr == sr
        xf = x.astype(np.float32) / 32768.0
        i0 = int(t0 * sr)
        n = min(len(xf), total_len - i0)
        canvas[i0:i0 + n] += xf[:n]

    # Save exact 60s trimmed/fitted voice (or keep natural length if <= 60s)
    canvas = canvas[:int(sr * 60.0)] if total_vo_end <= 59.8 else canvas
    final_wav = os.path.join(OUT_DIR, "voice.wav")
    wavfile.write(final_wav, sr, np.clip(canvas * 32767.0, -32768, 32767).astype(np.int16))

    # Also save JSON timeline
    out_json = os.path.join(OUT_DIR, "segments.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump({
            "voice": VOICE,
            "rate": RATE,
            "pitch": PITCH,
            "total_duration_s": round(len(canvas) / sr, 3),
            "vo_end_s": round(total_vo_end, 3),
            "segments": meta,
        }, f, ensure_ascii=False, indent=2)

    print(f"Saved {final_wav} ({len(canvas)/sr:.2f}s) and {out_json}")

if __name__ == "__main__":
    asyncio.run(main())

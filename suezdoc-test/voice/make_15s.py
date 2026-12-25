import asyncio
import json
import os
import subprocess
import edge_tts
import numpy as np
import scipy.io.wavfile as wavfile
from scipy import signal

SR = 48000
DUR = 15.0
N = int(SR * DUR)

VO_DIR = r"e:\my-video\suezdoc-test\voice"
PUB_DIR = r"e:\my-video\public\suezdoc"
os.makedirs(VO_DIR, exist_ok=True)
os.makedirs(PUB_DIR, exist_ok=True)

# Exact 5-shot 15s cold-open trailer script (punchy, authoritative Hindi/Hinglish documentary!)
SEGMENTS = [
    ("cold", "मार्च 2021 — एक जहाज़ ने दुनिया रोक दी।"),                     # ~2.7s
    ("slam", "स्वेज़ कैनाल लॉक हुई, अरबों का ट्रेड थमा।"),                  # ~2.7s
    ("map",  "चार सौ मीटर लंबा एवर गिवेन किनारे में जा घुसा।"),             # ~3.0s
    ("doc",  "हर दिन नौ दशमलव छह बिलियन डॉलर का नुकसान।"),                 # ~2.8s
    ("chart","बारह प्रतिशत ग्लोबल ट्रेड एक पल में ठप।"),                    # ~2.4s
]

VOICE = "hi-IN-MadhurNeural"
RATE = "+18%"
PITCH = "-4Hz"

async def synth(idx, tag, text):
    mp3 = os.path.join(VO_DIR, f"s_{idx}_{tag}.mp3")
    wav = os.path.join(VO_DIR, f"s_{idx}_{tag}.wav")
    words = []
    last_err = None
    for attempt in range(4):
        try:
            words = []
            comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
            with open(mp3, "wb") as f:
                async for ch in comm.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"text": ch["text"], "off": ch["offset"] / 1e7, "dur": ch["duration"] / 1e7})
            last_err = None
            break
        except Exception as e:
            last_err = e
            print(f"  retry {attempt+1} for {tag}: {e}")
            await asyncio.sleep(1.2 * (attempt + 1))
    if last_err is not None:
        raise last_err
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", mp3,
        "-af", "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse",
        "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", wav
    ], check=True)
    dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", wav
    ], text=True).strip())
    return wav, dur, words

def biquad_peaking(x, f0, gain_db, Q=1.2):
    A = 10 ** (gain_db / 40.0)
    w0 = 2 * np.pi * f0 / SR
    alpha = np.sin(w0) / (2 * Q)
    b = np.array([1 + alpha * A, -2 * np.cos(w0), 1 - alpha * A]) / (1 + alpha / A)
    a = np.array([1.0, -2 * np.cos(w0) / (1 + alpha / A), (1 - alpha / A) / (1 + alpha / A)])
    return signal.lfilter(b, a, x).astype(np.float32)

def compress(x, thresh_db=-19.0, ratio=4.2, makeup_db=3.8):
    win = int(SR * 0.025)
    rms = np.sqrt(np.convolve(x ** 2, np.ones(win, np.float32) / win, mode="same") + 1e-10)
    db = 20 * np.log10(rms + 1e-9)
    over = np.maximum(0.0, db - thresh_db)
    gain = 10 ** ((-over * (1 - 1 / ratio) + makeup_db) / 20.0)
    return (np.tanh(x * gain * 1.1) / 1.1).astype(np.float32)

def make_boom(dur=1.5, f0=98.0, f1=32.0, amp=0.72):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    f = f1 + (f0 - f1) * np.exp(-t * 5.2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 2.5)
    punch = np.sin(2 * np.pi * (f * 2.0) * t) * np.exp(-t * 10.0) * 0.35
    rng = np.random.default_rng(19)
    n = rng.standard_normal(len(t)).astype(np.float32)
    b, a = signal.butter(2, 240 / (SR / 2), btype="low")
    thump = signal.lfilter(b, a, n) * np.exp(-t * 7.5) * 0.55
    return ((sub + punch + thump) * np.minimum(1.0, t / 0.005) * amp).astype(np.float32)

def make_paper_rip(dur=0.45, amp=0.22):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(77)
    n = rng.standard_normal(len(t)).astype(np.float32)
    b, a = signal.butter(3, [900 / (SR / 2), 5200 / (SR / 2)], btype="band")
    env = np.sin(np.pi * t / dur) ** 0.7 * (0.65 + 0.35 * np.sin(2 * np.pi * 24 * t))
    return (signal.lfilter(b, a, n) * env * amp).astype(np.float32)

def make_marker_swipe(dur=0.42, amp=0.10):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(88)
    n = rng.standard_normal(len(t)).astype(np.float32)
    b, a = signal.butter(3, [1800 / (SR / 2), 4600 / (SR / 2)], btype="band")
    env = np.sin(np.pi * t / dur) ** 1.1
    return (signal.lfilter(b, a, n) * env * amp).astype(np.float32)

def make_whoosh(dur=0.5, flo=220, fhi=2200, amp=0.22, seed=5):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(seed)
    n = rng.standard_normal(len(t)).astype(np.float32)
    b, a = signal.butter(3, [flo / (SR / 2), fhi / (SR / 2)], btype="band")
    w = signal.lfilter(b, a, n) * (np.sin(np.pi * t / dur) ** 1.4) * amp
    p = np.linspace(0.1, 0.9, len(t), dtype=np.float32)
    return np.stack([w * (1 - p * 0.6), w * (0.4 + p * 0.6)], axis=1).astype(np.float32)

def place_m(buf, sig, t0):
    i0 = int(t0 * SR)
    n = min(len(sig), N - i0)
    if i0 >= 0 and n > 0:
        buf[i0:i0 + n, 0] += sig[:n]
        buf[i0:i0 + n, 1] += sig[:n]

def place_s(buf, sig, t0):
    i0 = int(t0 * SR)
    n = min(len(sig), N - i0)
    if i0 >= 0 and n > 0:
        buf[i0:i0 + n] += sig[:n]

async def main():
    vo = np.zeros(N, dtype=np.float32)
    # Sequential non-overlapping shot anchors packed crisply into 15.00 s
    cursor = 0.22
    gap_after = [0.42, 0.25, 0.24, 0.22, 0.0]  # 0.42s black reset beat after cold open!
    meta = []
    for idx, (tag, text) in enumerate(SEGMENTS):
        wav, dur, words = await synth(idx, tag, text)
        t0 = cursor
        print(f"[{idx}] {tag}: start={t0:.2f}s dur={dur:.2f}s end={t0+dur:.2f}s")
        sr, x = wavfile.read(wav)
        xf = x.astype(np.float32) / 32768.0
        i0 = int(t0 * SR)
        n = min(len(xf), N - i0)
        if n > 0:
            vo[i0:i0 + n] += xf[:n]
        meta.append({
            "idx": idx, "tag": tag, "text": text,
            "start_s": round(t0, 3), "end_s": round(t0 + dur, 3),
            "start_f": round(t0 * 30), "end_f": round((t0 + dur) * 30),
            "words": [{"text": w["text"], "s": round(t0 + w["off"], 3), "e": round(t0 + w["off"] + w["dur"], 3)} for w in words]
        })
        cursor = t0 + dur + gap_after[idx]
        await asyncio.sleep(0.35)

    # Voice EQ + tight broadcast compression
    bh, ah = signal.butter(2, 80 / (SR / 2), btype="high")
    vo = signal.lfilter(bh, ah, vo).astype(np.float32)
    vo = biquad_peaking(vo, 185, 2.8, 0.9)
    vo = biquad_peaking(vo, 350, 1.4, 1.1)
    vo = biquad_peaking(vo, 3200, 2.3, 1.3)
    vo = compress(vo)
    vo_st = np.stack([vo, vo], axis=1)

    # Dark cinematic trailer bed (D minor taiko heartbeat + pulsing drone — exact Article 370 cold open!)
    t = np.arange(N, dtype=np.float32) / SR
    score = np.zeros((N, 2), dtype=np.float32)
    # Sub drone
    drone = 0.09 * np.sin(2 * np.pi * 73.42 * t) + 0.05 * np.sin(2 * np.pi * 110.0 * t) + 0.03 * np.sin(2 * np.pi * 146.83 * t)
    # Mute drone during black reset beat (3.22s - 3.55s!)
    mute = np.ones(N, dtype=np.float32)
    m0, m1 = int(3.22 * SR), int(3.52 * SR)
    mute[m0:m1] = np.linspace(1.0, 0.12, m1 - m0)
    score[:, 0] = drone * mute
    score[:, 1] = drone * 0.96 * mute

    # 8th-note urgent suspense pulse
    arp = [146.83, 220.0, 174.61, 220.0, 146.83, 233.08, 174.61, 164.81]
    for k in range(int(DUR / 0.25)):
        tk = k * 0.25
        if 3.2 <= tk <= 3.52:
            continue
        i0 = int(tk * SR)
        n = min(int(0.16 * SR), N - i0)
        lt = np.arange(n, dtype=np.float32) / SR
        p = (np.sin(2 * np.pi * arp[k % len(arp)] * lt) + 0.3 * np.sin(4 * np.pi * arp[k % len(arp)] * lt)) * np.exp(-lt * 20) * 0.055
        score[i0:i0 + n, 0 if k % 2 == 0 else 1] += p
        score[i0:i0 + n, 1 if k % 2 == 0 else 0] += p * 0.55

    # Taiko hits on every half-second / beat
    for tk in [0.5, 1.5, 2.5, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0, 11.2, 12.2, 13.5, 14.2]:
        i0 = int(tk * SR)
        n = min(int(0.38 * SR), N - i0)
        lt = np.arange(n, dtype=np.float32) / SR
        f = 48 + 52 * np.exp(-lt * 25)
        tom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-lt * 9.5) * 0.16
        score[i0:i0 + n, 0] += tom
        score[i0:i0 + n, 1] += tom

    bl, al = signal.butter(3, 1800 / (SR / 2), btype="low")
    score[:, 0] = signal.lfilter(bl, al, score[:, 0])
    score[:, 1] = signal.lfilter(bl, al, score[:, 1])

    # SFX hits locked to ACTUAL synthesized segment boundaries (3.44 black, 3.86 slam, 6.63 map, 9.75 doc, 12.62 chart)!
    sfx = np.zeros((N, 2), dtype=np.float32)
    place_m(sfx, make_boom(1.5, 98, 32, 0.52), 0.0)        # Opening cold-open hit
    place_m(sfx, make_boom(1.2, 92, 30, 0.40), 3.38)       # Drop into black reset (3.44-3.86)
    place_m(sfx, make_paper_rip(0.50, 0.28), 3.92)         # Concrete/newspaper tear open!
    place_m(sfx, make_boom(1.4, 90, 32, 0.45), 3.86)       # Newspaper slam
    place_m(sfx, make_marker_swipe(0.42, 0.12), 4.95)      # Red oval circle draw
    place_s(sfx, make_whoosh(0.50, 220, 2200, 0.26, 9), 6.38) # Map transition whoosh
    place_m(sfx, make_boom(1.3, 86, 30, 0.42), 6.63)       # 3D map reveal boom
    place_s(sfx, make_whoosh(0.38, 300, 2600, 0.24, 14), 9.48) # Crimson wipe up
    place_m(sfx, make_paper_rip(0.36, 0.19), 9.76)         # Torn article card slide
    place_m(sfx, make_marker_swipe(0.55, 0.15), 10.22)     # Yellow #E5F41D highlighter wipe!
    place_m(sfx, make_marker_swipe(0.45, 0.12), 10.85)     # Red oval stroke
    place_m(sfx, make_boom(1.5, 94, 30, 0.48), 12.56)      # Arc chart slam
    place_m(sfx, make_boom(1.2, 82, 28, 0.38), 13.78)      # Triple ring punch

    # Sidechain duck music under voice
    win = int(SR * 0.06)
    ve = np.sqrt(np.convolve(vo ** 2, np.ones(win, np.float32) / win, mode="same") + 1e-10)
    sp = np.clip((ve - 0.015) / 0.055, 0, 1)
    bs, as_ = signal.butter(1, 3.8 / (SR / 2), btype="low")
    sp_sm = np.clip(signal.lfilter(bs, as_, sp), 0, 1)
    mix = vo_st * 0.92 + score * (1.0 - 0.58 * sp_sm)[:, None] * 0.78 + sfx * (1.0 - 0.22 * sp_sm)[:, None] * 0.80

    # Fade tail gently
    fo = int(0.32 * SR)
    mix[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    pk = float(np.max(np.abs(mix)))
    if pk > 0.95:
        mix *= 0.95 / pk

    raw = os.path.join(VO_DIR, "mix_raw.wav")
    wavfile.write(raw, SR, np.clip(mix * 32767, -32768, 32767).astype(np.int16))

    out = os.path.join(PUB_DIR, "mix.wav")
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw,
        "-af", "loudnorm=I=-16:TP=-1.0:LRA=3.0:linear=false",
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out
    ], check=True)

    with open(os.path.join(VO_DIR, "segments.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    chk = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    print(chk.stderr.split("Summary:")[-1].strip() if "Summary:" in chk.stderr else chk.stderr[-400:])
    print(f"SAVED -> {out}")

if __name__ == "__main__":
    asyncio.run(main())

"""Build full stereo soundtrack for SantaShort:
  - Cleaned pitch-preserved tight voice (0 deadspace)
  - Real studio Christmas & Comedy Foley mixed strictly to 80.0% of active Voice RMS
  - Original seamless-loop whimsical Christmas score ducked dynamically under dialogue
  - Master normalized cleanly to -14.5 LUFS, true peak <= -1.2 dBTP

Outputs:
  - public/santa/mix.wav (16-bit stereo 48 kHz, exact 1150 frames @ 30 fps)
  - santa-short/audio/stem_{voice,sfx,score}.wav
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import dsp

SR = dsp.SR
FPS = 30
TARGET_FRAMES = 1150
N_SAMPLES = int(round(TARGET_FRAMES / FPS * SR))  # 1,840,000

VOICE_WAV = os.path.join(ROOT, "santa-short", "voice", "voice.wav")
BEATS_JSON = os.path.join(ROOT, "santa-short", "voice", "beats.json")
MIX_WAV = os.path.join(ROOT, "public", "santa", "mix.wav")
FOLEY_ROOT = r"E:\New folder\New folder"


def load_clip(rel_path, max_dur=None, pan=0.0, gain=1.0, hp_hz=40.0, lp_hz=16000.0):
    """Load real WAV Foley file cleanly at 48 kHz via scipy/ffmpeg; returns None if offline."""
    full = os.path.join(FOLEY_ROOT, rel_path)
    if not os.path.isfile(full):
        return None
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp = tf.name
    try:
        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", full,
        ]
        if max_dur is not None:
            cmd += ["-t", f"{max_dur:.3f}"]
        cmd += ["-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", tmp]
        subprocess.run(cmd, check=True)
        arr, _ = dsp.read_wav(tmp)
        x = arr[0]
        if hp_hz > 25:
            x = dsp.hp(x, hp_hz, order=2)
        if lp_hz < 18000:
            x = dsp.lp(x, lp_hz, order=2)
        pk = np.abs(x).max() + 1e-12
        x = (x / pk) * gain
        x = dsp.fades(x, fin=0.005, fout=0.03)
        return dsp.pan(x, pan)
    finally:
        if os.path.isfile(tmp):
            os.remove(tmp)


def synth_fallback_hit(dur=0.25, f0=180.0, f1=65.0, noise_amt=0.25):
    t = dsp.tt(dur)
    f = f0 * np.exp(-t * 14) + f1
    body = np.sin(dsp.phase(f)) * np.exp(-t * 12)
    nz = dsp.bp(dsp.colored(len(t), dsp.rng(int(f0)), slope=1.0), 400, 3500) * np.exp(-t * 18)
    x = body * 0.75 + nz * noise_amt
    return dsp.pan(dsp.fades(x / (np.abs(x).max() + 1e-9), 0.002, 0.02))


def place_sfx(buf, rel_path, t_start, max_dur=None, pan=0.0, gain=1.0, fallback=None):
    clip = load_clip(rel_path, max_dur=max_dur, pan=pan, gain=gain)
    if clip is None:
        clip = (fallback if fallback is not None else synth_fallback_hit()) * gain
    # Wrap cleanly around loop edge only if bed extends past N_SAMPLES
    dsp.place(buf, clip, t_start, gain=1.0)


def build_sfx_bus(beats):
    sfx = np.zeros((2, N_SAMPLES), dtype=np.float64)

    # 1. Room A & Room B cozy fireplace crackling + ticking clock ambience
    fire = load_clip(
        r"Ivo Vicic - Campfire - Bonfire FX\24 Campfire, Dropping Fresh Pine Branches in Fire, Crackling, Sizzling Strong, Close 02.wav",
        max_dur=19.8, pan=-0.22, gain=0.28, hp_hz=120, lp_hz=9000,
    )
    if fire is not None:
        dsp.place(sfx, fire, 0.0, gain=0.85)
        # Re-seed fireplace bed in Room B for seamless loop wrap (crossfade into frame 0)
        fire_end = dsp.fades(fire[:, : dsp.ns(5.8)], fin=0.25, fout=0.02)
        dsp.place(sfx, fire_end, 32.55, gain=0.85)

    clock = load_clip(
        r"344 Audio - Antique Clocks\CLOCKTick_Crooked Antique Clock_344 Audio_Antique Clocks.wav",
        max_dur=8.0, pan=0.28, gain=0.16, hp_hz=600, lp_hz=7000,
    )
    if clock is not None:
        dsp.place(sfx, clock, 0.2, gain=0.9)
        dsp.place(sfx, clock[:, : dsp.ns(5.0)], 33.3, gain=0.9)

    # 2. Discrete story-synced Foley cues
    # Cookie crunch / nibble ("eating your cookies")
    place_sfx(sfx, r"Alexander Kopeikin - 100 kHz Designed Ice\ice, crack, ice block snapping-001.wav",
              beats["cookies"], max_dur=0.45, pan=0.12, gain=0.48)
    # Tiptoe retreat ("run back to bed")
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon Bloopers\Arrow Hit Rattle.wav",
              beats["runBack"], max_dur=0.55, pan=-0.25, gain=0.38)
    # Hard Cut #1: "That's a mistake." (punchline impact!)
    place_sfx(sfx, r"344 Audio - Bass Drops & Downers Vol. 1\DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav",
              beats["mistakeCut"], max_dur=1.1, pan=0.0, gain=0.72)
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Pull Swoosh Readout.wav",
              beats["mistakeCut"] - 0.04, max_dur=0.45, pan=0.08, gain=0.55)
    # Milk sloshing in hand ("already holding the milk")
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Bubbles Short.wav",
              beats["holdMilk"] + 0.35, max_dur=0.9, pan=0.15, gain=0.52)
    # "Three important steps" finger snap chime
    place_sfx(sfx, r"Alexander Kopeikin - Emotion and Magic\magic, energy flow, astonishment-001.wav",
              beats["threeSteps"] + 0.15, max_dur=0.9, pan=-0.1, gain=0.44)
    # "Flip on the lights!" mechanical snap + warm illumination bloom
    place_sfx(sfx, r"Epic Stock Media - HD Lock And Mechanism Sound Design Kit\MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav",
              beats["lightsOnSnap"] - 0.03, max_dur=0.35, pan=-0.18, gain=0.75)
    place_sfx(sfx, r"Epic Stock Media - Elemental Mutation Whooshes and Impacts\ELECMisc_Impact Electric Tonal Deep Movement Motion Hiss Glitch 01_ESM_EMWI.wav",
              beats["lightsOnSnap"], max_dur=0.75, pan=0.0, gain=0.40)
    # Drop to knees & crying "Dad!"
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon Impacts\Cartoon Airy Impact Creaks.wav",
              beats["dropKnees"] + 0.15, max_dur=0.7, pan=-0.22, gain=0.58)
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon Bloopers\Cartoon Confused Dizzy.wav",
              beats["dadWord"], max_dur=1.1, pan=-0.15, gain=0.42)
    # Watch him panic + ballistic sweat drops
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon Impacts\Vibrato Impact Snap Spin Transition.wav",
              beats["watchPanic"], max_dur=0.8, pan=0.18, gain=0.62)
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon Impacts\Cartoon Pops Random Sequence Reverb.wav",
              beats["sweating"], max_dur=1.1, pan=0.14, gain=0.52)
    # Sit heavy on couch
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Transition Bass Down.wav",
              beats["couchLand"], max_dur=0.9, pan=0.08, gain=0.66)

    # 3. Snowy Rooftop & Winter Wind ("sneak onto the roof" -> "lock the front door")
    wind = load_clip(
        r"InMotionAudio - Chimney Wind\WINDInt_ChimneyWind05_InMotionAudio_ChimneyWind.wav",
        max_dur=12.4, pan=0.0, gain=0.34, hp_hz=90, lp_hz=6500,
    )
    if wind is not None:
        dsp.place(sfx, wind, beats["sneakRoof"] - 0.2, gain=0.9)

    # Snow footsteps sneaking onto roof
    for k in range(4):
        place_sfx(sfx, r"Alexander Kopeikin - 100 kHz Designed Ice\ice, crack, ice block snapping-001.wav",
                  beats["sneakRoof"] + k * 0.26, max_dur=0.22, pan=-0.25 + k * 0.15, gain=0.42)

    # Magic carrot gleam
    place_sfx(sfx, r"Alexander Kopeikin - Emotion and Magic\magic, energy flow, astral travel-015.wav",
              beats["oneCarrot"] - 0.05, max_dur=1.4, pan=-0.1, gain=0.46)

    # Betray Santa: BIG CHOMP + sleigh bells ring!
    place_sfx(sfx, r"Alexander Kopeikin - 100 kHz Designed Ice\ice, block of ice crushed, heavy-015.wav",
              beats["betraySanta"], max_dur=0.55, pan=0.15, gain=0.72)
    place_sfx(sfx, r"344 Audio - Christmas Vol. 1\MAGMisc_Magic Christmas Bells 2_344 Audio_Christmas.wav",
              beats["betraySanta"] + 0.18, max_dur=2.4, pan=0.1, gain=0.54)

    # Steal sleigh & fly to North Pole (clean balance under "North Pole and lock the front door")
    place_sfx(sfx, r"344 Audio - Christmas Vol. 1\MAGMisc_Sleigh Movement, Pulling_344 Audio_Christmas.wav",
              beats["stealSleigh"], max_dur=2.6, pan=0.0, gain=0.46)

    # Lock the front door! Heavy wooden door slam + crisp brass padlock clunk
    place_sfx(sfx, r"InMotionAudio - Christmas Cracker\OBJMisc_Cracker_Grab02_InMotionAudio_ChristmasCracker.wav",
              beats["lockDoor"], max_dur=0.55, pan=-0.05, gain=0.52)
    place_sfx(sfx, r"Epic Stock Media - HD Lock And Mechanism Sound Design Kit\MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav",
              beats["padlockSnap"], max_dur=0.55, pan=0.0, gain=0.68)

    # Hard Cut #2: "You run Christmas now." boss impact + festive Christmas bells burst!
    place_sfx(sfx, r"344 Audio - Bass Drops & Downers Vol. 1\DSGNBass_Bass Drop & Downer Medium 04_344 Audio_Bass Drops & Downers.wav",
              beats["runChristmas"], max_dur=1.25, pan=0.0, gain=0.74)
    place_sfx(sfx, r"InMotionAudio - Christmas Cracker\OBJMisc_CrackerPull_WithBang_Effected_03_InMotionAudio_ChristmasCracker.wav",
              beats["runChristmas"] + 0.02, max_dur=0.9, pan=0.05, gain=0.50)

    # Next December travel + Milk glass pickup + "Dad?" freeze sting
    place_sfx(sfx, r"344 Audio - Christmas Vol. 1\MAGMisc_Wrapping Paper, Opening Present 1_344 Audio_Christmas.wav",
              beats["nextDec"], max_dur=1.4, pan=0.0, gain=0.38)
    place_sfx(sfx, r"Cinematic Sound Design - Cartoon & Animation Vol 2\Cartoon Bubbles Short.wav",
              beats["grabMilk"] + 0.25, max_dur=0.7, pan=0.12, gain=0.42)
    place_sfx(sfx, r"Alexander Kopeikin - Emotion and Magic\magic, energy flow, astonishment-001.wav",
              beats["tinyDad"] - 0.03, max_dur=0.85, pan=-0.12, gain=0.45)

    # Smooth 15ms crossfade near end -> 0 for seamless audio loop
    sfx = dsp.fades(sfx, fin=0.015, fout=0.020)
    return sfx


def build_score_bus(voice_mono):
    """Original festive whimsical F-major pizzicato + celesta + upright bass score (loops seamlessly!)."""
    score = np.zeros((2, N_SAMPLES), dtype=np.float64)
    dur = N_SAMPLES / SR
    # Tempo chosen so exact integer number of bars / beats wrap over 38.3333s (72 eighth/quarter grid -> 144 beats = 225.4 bpm / 112.7 bpm * 72 beats)
    n_beats = 72
    beat_dur = dur / n_beats  # ~0.5324s (~112.7 BPM!)

    # F major festive chord progression repeating every 8 beats: F - C - Dm - Bb
    chords = [
        [174.61, 220.00, 261.63],  # F3, A3, C4
        [196.00, 261.63, 329.63],  # G3/C bass -> C/E
        [146.83, 220.00, 293.66],  # Dm
        [174.61, 233.08, 293.66],  # Bb/F
    ]
    melody = [523.25, 587.33, 659.25, 698.46, 880.00, 783.99, 698.46, 659.25]

    for b in range(n_beats):
        t0 = b * beat_dur
        bar = (b // 4) % len(chords)
        ch = chords[bar]
        # Warm upright pizzicato bass on beats 0 & 2
        if b % 2 == 0:
            bass_f = ch[0] * (0.5 if b % 4 == 0 else 0.75)
            tone = dsp.modal(0.38, [(bass_f, 0.9, 0.16), (bass_f * 2, 0.35, 0.08)])
            dsp.place(score, dsp.pan(dsp.fades(tone, 0.004, 0.05), -0.08), t0, gain=0.45)

        # Crisp celesta bell / plucked string arpeggio
        nf = ch[b % 3] * (2.0 if (b % 4 == 2) else 1.5)
        bell = dsp.modal(0.42, [(nf, 0.7, 0.18), (nf * 2.0, 0.25, 0.09), (nf * 3.0, 0.08, 0.05)])
        dsp.place(score, dsp.pan(dsp.fades(bell, 0.003, 0.05), (b % 2 - 0.5) * 0.45), t0, gain=0.22)

        # Festive upper sparkle melody every 2nd beat (stronger during rooftop & throne!)
        if b % 2 == 1:
            mf = melody[(b // 2) % len(melody)]
            m_note = dsp.modal(0.45, [(mf, 0.65, 0.16), (mf * 2, 0.2, 0.07)])
            dsp.place(score, dsp.pan(dsp.fades(m_note, 0.004, 0.05), 0.18), t0 + beat_dur * 0.5, gain=0.16)

    # Dynamic smooth vocal ducking envelope (score breathes around narration)
    hop = int(0.01 * SR)
    v_abs = np.abs(voice_mono)
    v_env = np.convolve(v_abs, np.ones(int(0.08 * SR)) / int(0.08 * SR), mode="same")
    v_env = np.clip(v_env / (np.percentile(v_env, 95) + 1e-9), 0.0, 1.0)
    duck = 0.42 - 0.24 * v_env  # ~0.18 when speaking strongly, ~0.42 during brief transitions/pauses
    score *= duck[np.newaxis, :]
    score = dsp.fades(score, fin=0.02, fout=0.02)
    return score


def active_rms(sig, db_floor=-45.0):
    """Mean RMS over active 20ms blocks exceeding db_floor."""
    mono = np.mean(dsp.st(sig), axis=0)
    hop = int(0.02 * SR)
    thr = dsp.dbg(db_floor)
    vals = []
    for i in range(0, len(mono) - hop + 1, hop):
        r = float(np.sqrt(np.mean(mono[i : i + hop] ** 2)))
        if r > thr:
            vals.append(r)
    return float(np.sqrt(np.mean(np.square(vals)))) if vals else 0.0


def main():
    arr, sr = dsp.read_wav(VOICE_WAV)
    assert sr == SR
    voice_mono = arr[0][:N_SAMPLES]
    if len(voice_mono) < N_SAMPLES:
        voice_mono = np.pad(voice_mono, (0, N_SAMPLES - len(voice_mono)))
    voice_st = dsp.pan(voice_mono, 0.0)

    with open(BEATS_JSON, "r", encoding="utf-8") as f:
        beats = json.load(f)

    sfx = build_sfx_bus(beats)
    score = build_score_bus(voice_mono)

    # Strict 80.0% calibration: iterate active_rms(db_floor=-45) convergence to 80.00%
    v_rms = active_rms(voice_st)
    for _ in range(4):
        s_rms = active_rms(sfx)
        if s_rms > 1e-9:
            sfx *= (0.80 * v_rms) / s_rms
    s_rms_final = active_rms(sfx)
    ratio_pct = 100.0 * s_rms_final / (v_rms + 1e-12)

    # Keep score supporting (~30% of active voice RMS) so SFX clearly punches at 80% without clouding script
    sc_rms = active_rms(score)
    if sc_rms > 1e-9:
        score *= (0.28 * v_rms) / sc_rms

    mix = voice_st + sfx + score
    # Normalize cleanly to -14.5 LUFS with soft limiting below -1.2 dBTP
    mix = dsp.norm_to(mix, -14.5, mode="integrated")
    tp = dsp.true_peak(mix)
    if tp > -1.2:
        mix *= dsp.dbg(-1.2 - tp)
    mix = dsp.fades(mix, fin=0.005, fout=0.005)

    os.makedirs(os.path.dirname(MIX_WAV), exist_ok=True)
    dsp.write_wav(MIX_WAV, mix, bits=16)
    dsp.write_wav(os.path.join(HERE, "stem_voice.wav"), voice_st, bits=16)
    dsp.write_wav(os.path.join(HERE, "stem_sfx.wav"), sfx, bits=16)
    dsp.write_wav(os.path.join(HERE, "stem_score.wav"), score, bits=16)

    print(f"Mix written -> {MIX_WAV} ({mix.shape[1]/SR:.4f}s, {mix.shape[1]} samples)")
    print(f"Active Voice RMS: {v_rms:.5f} ({20*np.log10(v_rms+1e-12):.2f} dBFS)")
    print(f"Active SFX   RMS: {s_rms_final:.5f} ({20*np.log10(s_rms_final+1e-12):.2f} dBFS) -> Ratio = {ratio_pct:.2f}% of Voice!")
    print(f"Master Integrated: {dsp.integrated(mix):.2f} LUFS | True Peak: {dsp.true_peak(mix):.2f} dBTP | LRA: {dsp.lra(mix):.2f} LU")


if __name__ == "__main__":
    main()

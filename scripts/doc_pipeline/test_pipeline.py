#!/usr/bin/env python3
"""
Deterministic regression & boundary tests for scripts/doc_pipeline/ and KnightCapitalDoc contracts.
Run: python scripts/doc_pipeline/test_pipeline.py
"""

import glob
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import unittest
import wave
import numpy as np
from PIL import Image

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PIPELINE_DIR = os.path.dirname(os.path.abspath(__file__))
PROCESS_AUDIO = os.path.join(PIPELINE_DIR, "process_audio.py")

sys.path.insert(0, PIPELINE_DIR)
import validate_doc  # noqa: E402


def _write_synth_vo_wav(path: str, sr: int = 48000) -> None:
    rng = np.random.default_rng(42)

    def _speech(dur: float) -> np.ndarray:
        n = int(dur * sr)
        t = np.arange(n) / sr
        f0 = 130.0 + 18.0 * np.sin(2 * np.pi * 2.5 * t)
        sig = (
            0.35 * np.sin(2 * np.pi * f0 * t)
            + 0.15 * np.sin(2 * np.pi * 2 * f0 * t)
            + 0.05 * rng.standard_normal(n)
        )
        env = np.minimum(1.0, t / 0.02) * np.minimum(1.0, (dur - t) / 0.02)
        return (sig * env * 0.45).astype(np.float32)

    parts = [
        np.zeros(int(0.4 * sr), dtype=np.float32),
        _speech(1.1),
        np.zeros(int(0.8 * sr), dtype=np.float32),
        _speech(1.4),
        np.zeros(int(1.1 * sr), dtype=np.float32),
        _speech(0.9),
        np.zeros(int(0.6 * sr), dtype=np.float32),
        _speech(1.0),
        np.zeros(int(0.5 * sr), dtype=np.float32),
    ]
    pcm = np.clip(np.concatenate(parts) * 32767.0, -32768.0, 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


class TestDocPipeline(unittest.TestCase):
    def test_01_inspect_pauses_and_determinism(self) -> None:
        report_path = os.path.join(REPO_ROOT, "public", "knight", "audio_report.json")
        self.assertTrue(os.path.isfile(report_path), f"Missing {report_path}")
        with open(report_path, encoding="utf-8") as f:
            report = json.load(f)

        vo_mp3 = report.get("sourceAudio", "")
        self.assertTrue(vo_mp3 and os.path.isfile(vo_mp3), f"Knight VO MP3 not found: {vo_mp3}")

        cmd = [
            sys.executable,
            PROCESS_AUDIO,
            "--input",
            vo_mp3,
            "--inspect-pauses",
            "--silence-db",
            "-40.0",
            "--min-pause",
            "0.14",
        ]
        run_a = subprocess.run(cmd, capture_output=True, text=True, check=True)
        run_b = subprocess.run(cmd, capture_output=True, text=True, check=True)

        self.assertEqual(run_a.stdout, run_b.stdout, "--inspect-pauses output must be deterministic")

        insp = json.loads(run_a.stdout)
        self.assertEqual(insp["chunkCount"], 27)
        self.assertEqual(insp["pauseCount"], 26)
        self.assertEqual(len(insp["chunks"]), 27)
        self.assertEqual(len(insp["pauses"]), 26)
        self.assertGreater(insp["durationSec"], 50.0)

        chunks = insp["chunks"]
        pauses = insp["pauses"]
        for i, ch in enumerate(chunks):
            idx, start_s, end_s, dur_s = ch
            self.assertEqual(idx, i)
            self.assertGreaterEqual(start_s, 0.0)
            self.assertGreater(end_s, start_s)
            self.assertLessEqual(end_s, insp["durationSec"] + 1e-4)
            self.assertAlmostEqual(dur_s, round(end_s - start_s, 4), places=4)
            if i > 0:
                self.assertGreater(start_s, chunks[i - 1][2])

        for i, p in enumerate(pauses):
            after_idx, p_start, p_end, p_dur = p
            self.assertEqual(after_idx, i)
            self.assertGreaterEqual(p_dur, 0.14)
            self.assertAlmostEqual(p_start, chunks[i][2], places=4)
            self.assertAlmostEqual(p_end, chunks[i + 1][1], places=4)

    def test_02_knight_capital_audio_and_timeline_invariants(self) -> None:
        old_cwd = os.getcwd()
        try:
            os.chdir(REPO_ROOT)

            vo_tight = os.path.join("knight-short", "audio", "stem_voice_tight.wav")
            self.assertEqual(validate_doc.check_timeline_and_assets("knight"), [])
            self.assertEqual(validate_doc.check_audio("knight", vo_tight), [])
            self.assertEqual(validate_doc.check_audio("knight", None), [])

            mix_path = os.path.join("public", "knight", "mix.wav")
            # Zero dead-space > 0.25s at both -40 dB and stricter -38 dB
            self.assertEqual(validate_doc.parse_silencedetect(mix_path, noise_db=-40.0, min_dur=0.25), [])
            self.assertEqual(validate_doc.parse_silencedetect(mix_path, noise_db=-38.0, min_dur=0.25), [])
            self.assertEqual(validate_doc.parse_silencedetect(vo_tight, noise_db=-40.0, min_dur=0.25), [])

            ebur = validate_doc.parse_ebur128(mix_path)
            self.assertGreaterEqual(ebur["integratedLufs"], -17.5)
            self.assertLessEqual(ebur["integratedLufs"], -14.0)
            self.assertLessEqual(ebur["truePeakDbfs"], -1.0)

            probe = validate_doc.ffprobe_wav(mix_path)
            self.assertEqual(probe["sampleRate"], 48000)
            self.assertEqual(probe["channels"], 2)

            with open(os.path.join("public", "knight", "audio_report.json"), encoding="utf-8") as f:
                rep = json.load(f)
            self.assertTrue(rep["passed"])
            self.assertEqual(rep["mixSilencesOver250ms"], [])
            self.assertEqual(rep["voTightSilencesOver250ms"], [])

            with open(os.path.join("public", "knight", "timeline.json"), encoding="utf-8") as f:
                tl = json.load(f)
            self.assertEqual(tl["slug"], "knight")
            self.assertEqual(tl["fps"], 60)
            self.assertEqual(tl["sampleRate"], 48000)
            self.assertEqual(tl["totalFrames"], 2966)
            beats = tl["beats"]
            self.assertEqual(len(beats), 8)
            self.assertEqual(
                [b["transitionIn"] for b in beats],
                ["cut", "whip-slide", "zoom-punch", "crimson-wipe", "flash-cut", "whip-slide", "paper-tear", "crimson-wipe"],
            )

            expected_cue = 0
            for bi, b in enumerate(beats):
                if bi == 0:
                    self.assertEqual(b["startFrame"], 0)
                else:
                    self.assertEqual(b["startFrame"], beats[bi - 1]["endFrame"])
                self.assertGreater(b["endFrame"], b["startFrame"])
                for cue in b["cues"]:
                    self.assertEqual(cue["index"], expected_cue)
                    expected_cue += 1
                    self.assertGreaterEqual(cue["startFrame"], b["startFrame"])
                    self.assertLessEqual(cue["endFrame"], b["endFrame"])
            self.assertEqual(expected_cue, 27)
            self.assertEqual(beats[-1]["endFrame"], tl["totalFrames"])

            sfx_frames = [e["frame"] for e in tl["sfxEvents"]]
            self.assertEqual(sfx_frames, sorted(sfx_frames))
            self.assertTrue(all(0 <= fr < tl["totalFrames"] for fr in sfx_frames))

            # Check all staticFile("...") and literal "knight/..." asset props in src/videos/knight exist in public/
            knight_refs = set()
            static_pat = re.compile(r'staticFile\(\s*["\']([^"\']+)["\']\s*\)')
            prop_pat = re.compile(r'["\'](knight/[^"\']+)["\']')
            for root, _, files in os.walk(os.path.join("src", "videos", "knight")):
                for fn in files:
                    if fn.endswith((".ts", ".tsx")):
                        with open(os.path.join(root, fn), encoding="utf-8") as f:
                            txt = f.read()
                        for pat in (static_pat, prop_pat):
                            for m in pat.finditer(txt):
                                knight_refs.add(m.group(1))
            self.assertGreaterEqual(len(knight_refs), 9)
            for rel in knight_refs:
                fp = os.path.join("public", rel)
                self.assertTrue(os.path.isfile(fp) and os.path.getsize(fp) > 0, f"Missing asset: {fp}")

            # Verify workflow has push + workflow_dispatch and zero inputs.* outside job-level env:
            with open(os.path.join(".github", "workflows", "render-1080p.yml"), encoding="utf-8") as f:
                wf_txt = f.read()
            self.assertIn("push:", wf_txt)
            self.assertIn("workflow_dispatch:", wf_txt)
            in_env = False
            bad_inputs = []
            for idx, ln in enumerate(wf_txt.splitlines(), 1):
                if re.match(r"^\s{4}env:\s*$", ln):
                    in_env = True
                    continue
                if in_env and re.match(r"^\s{4}\S", ln):
                    in_env = False
                if "inputs." in ln and not in_env:
                    bad_inputs.append((idx, ln))
            self.assertEqual(bad_inputs, [])
        finally:
            os.chdir(old_cwd)

    def test_03_repeatable_r3_synthetic_vo_auto_merge_and_single_beat(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            vo_wav = os.path.join(tmp, "vo.wav")
            _write_synth_vo_wav(vo_wav)

            insp = subprocess.run(
                [sys.executable, PROCESS_AUDIO, "--input", vo_wav, "--inspect-pauses"],
                capture_output=True,
                text=True,
                check=True,
            )
            insp_j = json.loads(insp.stdout)
            self.assertEqual(insp_j["chunkCount"], 4)
            self.assertEqual(insp_j["pauseCount"], 3)

            # Proportional autoMerge fallback (no chunkIndices)
            beats_auto = {
                "slug": "synth_auto",
                "fps": 60,
                "beats": [
                    {
                        "id": "b1",
                        "label": "B1",
                        "transcript": "Short hook.",
                        "transitionIn": "cut",
                        "sfx": [{"kind": "boom"}],
                    },
                    {
                        "id": "b2",
                        "label": "B2",
                        "transcript": "Longer middle narration clause.",
                        "transitionIn": "whip-slide",
                        "sfx": [{"kind": "whoosh", "anchor": "beatStart"}],
                    },
                    {
                        "id": "b3",
                        "label": "B3",
                        "transcript": "Final beat.",
                        "transitionIn": "crimson-wipe",
                        "gapAfterSec": 0.0,
                        "sfx": [{"kind": "mouse_click", "offsetSec": 0.1}],
                    },
                ],
            }
            beats_path = os.path.join(tmp, "beats_auto.json")
            with open(beats_path, "w", encoding="utf-8") as f:
                json.dump(beats_auto, f)

            out_dir = os.path.join(tmp, "public", "synth_auto")
            work_dir = os.path.join(tmp, "work_auto")
            subprocess.run(
                [
                    sys.executable,
                    PROCESS_AUDIO,
                    "--input",
                    vo_wav,
                    "--beats",
                    beats_path,
                    "--out-dir",
                    out_dir,
                    "--work-dir",
                    work_dir,
                    "--slug",
                    "synth_auto",
                    "--fps",
                    "60",
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            with open(os.path.join(out_dir, "audio_report.json"), encoding="utf-8") as f:
                rep = json.load(f)
            self.assertTrue(rep["passed"])
            self.assertEqual(rep["mixSilencesOver250ms"], [])
            self.assertEqual(rep["voTightSilencesOver250ms"], [])
            self.assertLessEqual(rep["mixEbur128"]["truePeakDbfs"], -1.0)
            self.assertGreaterEqual(rep["mixEbur128"]["integratedLufs"], -17.5)
            self.assertLessEqual(rep["mixEbur128"]["integratedLufs"], -14.0)
            self.assertEqual(
                validate_doc.parse_silencedetect(os.path.join(out_dir, "mix.wav"), noise_db=-38.0, min_dur=0.25),
                [],
            )

            with open(os.path.join(out_dir, "timeline.json"), encoding="utf-8") as f:
                tl_auto = json.load(f)
            self.assertEqual(len(tl_auto["beats"]), 3)
            self.assertEqual(sum(len(b["cues"]) for b in tl_auto["beats"]), 4)
            self.assertEqual(tl_auto["beats"][0]["startFrame"], 0)
            self.assertEqual(tl_auto["beats"][-1]["endFrame"], tl_auto["totalFrames"])

            # Single-beat edge case
            beats_one = {
                "slug": "synth_one",
                "fps": 60,
                "beats": [
                    {
                        "id": "only",
                        "label": "Only",
                        "transcript": "Single beat.",
                        "transitionIn": "cut",
                        "chunkIndices": [0, 1, 2, 3],
                    }
                ],
            }
            beats_one_path = os.path.join(tmp, "beats_one.json")
            with open(beats_one_path, "w", encoding="utf-8") as f:
                json.dump(beats_one, f)
            out_one = os.path.join(tmp, "public", "synth_one")
            work_one = os.path.join(tmp, "work_one")
            subprocess.run(
                [
                    sys.executable,
                    PROCESS_AUDIO,
                    "--input",
                    vo_wav,
                    "--beats",
                    beats_one_path,
                    "--out-dir",
                    out_one,
                    "--work-dir",
                    work_one,
                    "--slug",
                    "synth_one",
                    "--fps",
                    "60",
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            with open(os.path.join(out_one, "audio_report.json"), encoding="utf-8") as f:
                rep_one = json.load(f)
            self.assertTrue(rep_one["passed"])
            with open(os.path.join(out_one, "timeline.json"), encoding="utf-8") as f:
                tl_one = json.load(f)
            self.assertEqual(len(tl_one["beats"]), 1)
            self.assertEqual(tl_one["beats"][0]["startFrame"], 0)
            self.assertEqual(tl_one["beats"][0]["endFrame"], tl_one["totalFrames"])

            # Positive & negative validate_doc.check_timeline_and_assets checks
            old_cwd = os.getcwd()
            try:
                os.chdir(tmp)
                src_dir = os.path.join("src", "videos", "synth_auto")
                os.makedirs(src_dir, exist_ok=True)
                self.assertEqual(validate_doc.check_timeline_and_assets("synth_auto"), [])
                self.assertEqual(
                    validate_doc.check_audio("synth_auto", os.path.join(work_dir, "stem_voice_tight.wav")),
                    [],
                )

                # 1) Mismatched totalFrames must fail
                tl_p = os.path.join("public", "synth_auto", "timeline.json")
                with open(tl_p, encoding="utf-8") as f:
                    tl_orig = json.load(f)
                tl_bad = dict(tl_orig)
                tl_bad["totalFrames"] += 5
                with open(tl_p, "w", encoding="utf-8") as f:
                    json.dump(tl_bad, f)
                self.assertGreaterEqual(len(validate_doc.check_timeline_and_assets("synth_auto")), 2)

                # 2) Restore timeline.json and verify both staticFile("...") and literal "<slug>/..." prop missing assets fail
                with open(tl_p, "w", encoding="utf-8") as f:
                    json.dump(tl_orig, f)
                with open(os.path.join(src_dir, "Sample.tsx"), "w", encoding="utf-8") as f:
                    f.write(
                        'import { staticFile } from "remotion";\n'
                        'export const x = staticFile("synth_auto/missing_static.png");\n'
                        'export const y = <MapDiorama3D mapTexSrc="synth_auto/missing_prop.jpg" />;\n'
                    )
                asset_errs = validate_doc.check_timeline_and_assets("synth_auto")
                self.assertEqual(len(asset_errs), 2)
                self.assertTrue(any("missing_static.png" in e for e in asset_errs))
                self.assertTrue(any("missing_prop.jpg" in e for e in asset_errs))
            finally:
                os.chdir(old_cwd)

    def test_04_preexisting_untracked_files_preserved(self) -> None:
        preexisting_untracked = [
            "midnight-short/audio/build_audio.py",
            "midnight-short/audio/dsp.py",
            "midnight-short/audio/instruments.py",
            "midnight-short/audio/prep_voice.py",
            "midnight-short/voice/beats.json",
            "midnight-short/voice/islands.json",
            "midnight-short/voice/raw_voice.mp3",
            "midnight-short/voice/voice.wav",
            "midnight-short/voice/words.json",
            "parachute-short/voice/voice.wav",
            "public/midnight/mix.wav",
            "public/midnight/voice_clean.wav",
            "public/scroll2am/voice_clean.wav",
            "santa-short/audio/stem_score.wav",
            "santa-short/audio/stem_sfx.wav",
            "santa-short/audio/stem_voice.wav",
            "santa-short/voice/voice.wav",
            "santaburglar-short/audio/stem_score.wav",
            "santaburglar-short/audio/stem_sfx.wav",
            "santaburglar-short/voice/raw_audio.mp3",
            "santaburglar-short/voice/voice.wav",
            "scroll2am-short/audio/stem_music.wav",
            "scroll2am-short/audio/stem_sfx.wav",
            "scroll2am-short/audio/stem_voice.wav",
            "scroll2am-short/voice/voice.wav",
            "src/videos/fart/SCRIPT.md",
            "src/videos/midnight/Midnight.tsx",
            "src/videos/midnight/story.ts",
            "src/videos/midnight/timing.ts",
            "suez-short/audio/mix_raw.wav",
            "suez-short/audio/stem_score.wav",
            "suez-short/audio/stem_sfx.wav",
            "suez-short/audio/stem_voice.wav",
            "suez-short/voice/voice.wav",
            "suezdoc-test/voice/mix_raw.wav",
            "toetable-short/audio/stem_score.wav",
            "toetable-short/audio/stem_sfx.wav",
            "toetable-short/voice/raw_audio.mp3",
            "toetable-short/voice/voice.wav",
        ]

        for rel in preexisting_untracked:
            fp = os.path.join(REPO_ROOT, rel)
            self.assertTrue(os.path.isfile(fp) and os.path.getsize(fp) > 0, f"Pre-existing file missing/empty: {rel}")

        staged = subprocess.run(
            ["git", "diff", "--cached", "--name-only"],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
        self.assertEqual(staged.stdout.strip(), "", f"Expected nothing staged in git index, got: {staged.stdout}")

        status = subprocess.run(
            ["git", "status", "--porcelain", "-u"],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
        status_map = {}
        for line in status.stdout.splitlines():
            if len(line) >= 4:
                code = line[:2]
                path = line[3:].replace("\\", "/")
                status_map[path] = code

        for rel in preexisting_untracked:
            self.assertEqual(
                status_map.get(rel),
                "??",
                f"Pre-existing untracked file {rel} must remain untracked ('??'), got {status_map.get(rel)!r}",
            )

        preexisting_dirs = (
            "midnight-short/",
            "parachute-short/",
            "public/midnight/",
            "public/scroll2am/",
            "santa-short/",
            "santaburglar-short/",
            "scroll2am-short/",
            "src/videos/fart/",
            "src/videos/midnight/",
            "suez-short/",
            "suezdoc-test/",
            "toetable-short/",
        )
        for p, code in status_map.items():
            if p.startswith(preexisting_dirs):
                self.assertEqual(code, "??", f"Pre-existing path {p} modified or staged ({code})")

    def test_05_split_flac_reconstruction_and_parity(self) -> None:
        sr = 48000
        total_samples = 120000  # 2.5 s stereo
        t = np.arange(total_samples, dtype=np.float32) / sr
        left = (0.30 * np.sin(2 * np.pi * 220.0 * t) * 32767.0).astype(np.int16)
        right = (0.25 * np.sin(2 * np.pi * 330.0 * t) * 32767.0).astype(np.int16)
        pcm = np.column_stack([left, right])
        raw_bytes = pcm.tobytes()

        with tempfile.TemporaryDirectory() as tmp:
            pub_dir = os.path.join(tmp, "public", "synth_flac")
            os.makedirs(pub_dir, exist_ok=True)
            boundaries = [0, 40000, 80000, 120000]
            for i in range(3):
                part_path = os.path.join(pub_dir, f"mix_p{i + 1}.flac")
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
                        str(sr),
                        "-ac",
                        "2",
                        "-i",
                        "pipe:0",
                        "-c:a",
                        "flac",
                        part_path,
                    ],
                    input=pcm[boundaries[i] : boundaries[i + 1]].tobytes(),
                    check=True,
                )

            rep_path = os.path.join(pub_dir, "audio_report.json")
            with open(rep_path, "w", encoding="utf-8") as f:
                json.dump({"slug": "synth_flac", "passed": True, "mixSampleCount": total_samples}, f)

            old_cwd = os.getcwd()
            try:
                os.chdir(tmp)
                reconstructed, errs = validate_doc.reconstruct_mix_from_flacs("synth_flac")
                self.assertTrue(reconstructed)
                self.assertEqual(errs, [])
                mix_wav = os.path.join(pub_dir, "mix.wav")
                self.assertTrue(os.path.isfile(mix_wav))
                with wave.open(mix_wav, "rb") as w:
                    self.assertEqual(w.getnchannels(), 2)
                    self.assertEqual(w.getsampwidth(), 2)
                    self.assertEqual(w.getframerate(), sr)
                    self.assertEqual(w.getnframes(), total_samples)
                    self.assertEqual(w.readframes(total_samples), raw_bytes)

                # Negative check: mismatched mixSampleCount must fail cleanly without writing mix.wav
                os.remove(mix_wav)
                with open(rep_path, "w", encoding="utf-8") as f:
                    json.dump({"slug": "synth_flac", "passed": True, "mixSampleCount": total_samples - 1}, f)
                ok2, errs2 = validate_doc.reconstruct_mix_from_flacs("synth_flac")
                self.assertFalse(ok2)
                self.assertTrue(any("mixSampleCount" in e for e in errs2))
                self.assertFalse(os.path.isfile(mix_wav))
            finally:
                os.chdir(old_cwd)

        # Read-only parity verification on committed public/ai2027/mix_p*.flac if present
        ai_flacs = glob.glob(os.path.join(REPO_ROOT, "public", "ai2027", "mix_p*.flac"))
        if ai_flacs:
            old_cwd = os.getcwd()
            try:
                os.chdir(REPO_ROOT)
                ok_ai, errs_ai = validate_doc.reconstruct_mix_from_flacs("ai2027", verify_only=True)
                self.assertTrue(ok_ai)
                self.assertEqual(errs_ai, [])
            finally:
                os.chdir(old_cwd)

    def test_06_render_stills_max_stills_and_motion_pairs(self) -> None:
        render_stills = os.path.join(PIPELINE_DIR, "render_stills.mjs")

        # 1) Default omitted --max-stills preserves KnightCapitalDoc 18..26 stills
        knight_plan = json.loads(
            subprocess.check_output(
                ["node", render_stills, "--slug", "knight", "--plan-only"],
                cwd=REPO_ROOT,
                text=True,
            )
        )
        self.assertGreaterEqual(knight_plan["count"], 18)
        self.assertLessEqual(knight_plan["count"], 26)
        self.assertEqual(knight_plan["count"], 23)

        # 2) Synthetic 90-beat, 9-act, 59303-frame timeline with --max-stills 48
        total_frames = 59303
        n_beats = 90
        transitions_cycle = ["whip-slide", "zoom-punch", "crimson-wipe", "flash-cut", "paper-tear", "cut"]
        beats = []
        for i in range(n_beats):
            sf = round(i * total_frames / n_beats)
            ef = round((i + 1) * total_frames / n_beats)
            beats.append(
                {
                    "id": f"b_{i:02d}",
                    "act": (i // 10) + 1,
                    "startFrame": sf,
                    "endFrame": ef,
                    "transitionIn": "cut" if i == 0 else transitions_cycle[i % len(transitions_cycle)],
                }
            )
        synth_tl = {"slug": "synth90", "fps": 60, "totalFrames": total_frames, "beats": beats}

        with tempfile.TemporaryDirectory() as tmp:
            tl_path = os.path.join(tmp, "timeline.json")
            with open(tl_path, "w", encoding="utf-8") as f:
                json.dump(synth_tl, f)

            out_a = subprocess.check_output(
                ["node", render_stills, "--timeline", tl_path, "--max-stills", "48", "--plan-only"],
                cwd=REPO_ROOT,
                text=True,
            )
            out_b = subprocess.check_output(
                ["node", render_stills, "--timeline", tl_path, "--max-stills", "48", "--plan-only"],
                cwd=REPO_ROOT,
                text=True,
            )
            self.assertEqual(out_a, out_b, "--max-stills planning must be deterministic")

            plan = json.loads(out_a)
            stills = plan["stills"]
            self.assertGreaterEqual(len(stills), 40)
            self.assertLessEqual(len(stills), 48)
            frames = [s["frame"] for s in stills]
            self.assertEqual(frames, sorted(set(frames)), "Frames must be strictly ascending and unique")
            self.assertEqual(stills[0]["beatId"], "b_00")
            self.assertEqual(stills[-1]["beatId"], "b_89")
            self.assertTrue(any(s["kind"] == "keyframe" for s in stills))
            self.assertTrue(any(s["kind"].startswith("transition:") for s in stills))

            beat_to_act = {b["id"]: b["act"] for b in beats}
            covered_acts = {beat_to_act[s["beatId"]] for s in stills}
            self.assertEqual(covered_acts, set(range(1, 10)), "Downsampled stills must span all acts")

            # 3) Motion pair selection & RGB L1 diff math
            pairs = validate_doc.select_motion_pairs(synth_tl, num_pairs=14, delta_frames=30)
            self.assertGreaterEqual(len(pairs), 12)
            self.assertLessEqual(len(pairs), 16)
            self.assertEqual({p["act"] for p in pairs}, set(range(1, 10)))
            for p in pairs:
                self.assertEqual(p["frameB"] - p["frameA"], 30)
                self.assertGreaterEqual(p["frameA"], 0)
                self.assertLess(p["frameB"], total_frames)

            img_a = os.path.join(tmp, "a.png")
            img_b = os.path.join(tmp, "b.png")
            arr_a = np.zeros((180, 320, 3), dtype=np.uint8)
            arr_a[:, :160, :] = 220
            arr_b = np.zeros((180, 320, 3), dtype=np.uint8)
            arr_b[:, 160:, :] = 220
            Image.fromarray(arr_a).save(img_a)
            Image.fromarray(arr_b).save(img_b)
            self.assertAlmostEqual(validate_doc.compute_rgb_l1_mean_diff(img_a, img_a), 0.0, places=5)
            self.assertGreater(validate_doc.compute_rgb_l1_mean_diff(img_a, img_b), 0.5)

    def test_07_workflow_chunked_render_invariants(self) -> None:
        wf_path = os.path.join(REPO_ROOT, ".github", "workflows", "render-1080p.yml")
        with open(wf_path, encoding="utf-8") as f:
            wf_txt = f.read()

        # Triggers & zero inputs.* outside 4-space job-level env:
        self.assertIn("push:", wf_txt)
        self.assertIn("workflow_dispatch:", wf_txt)
        in_env = False
        bad_inputs = []
        for idx, ln in enumerate(wf_txt.splitlines(), 1):
            if re.match(r"^\s{4}env:\s*$", ln):
                in_env = True
                continue
            if in_env and re.match(r"^\s{4}\S", ln):
                in_env = False
            if "inputs." in ln and not in_env:
                bad_inputs.append((idx, ln))
        self.assertEqual(bad_inputs, [])

        # Legacy + new composition targets preserved
        for comp in (
            "Ai2027Doc",
            "KnightCapitalDoc",
            "SuezDocTest",
            "SuezShort",
            "ToeTableShort",
            "SantaBurglarShort",
            "SantaShort",
        ):
            self.assertIn(comp, wf_txt, f"Workflow missing target {comp}")

        # 3-job chunked architecture markers
        for marker in (
            "  prepare:",
            "  render_chunk:",
            "  assemble:",
            "--concurrency=2",
            "--gl=swangle",
            "h264_mp4toannexb",
            "nb_read_frames",
        ):
            self.assertIn(marker, wf_txt, f"Workflow missing required marker: {marker}")

        # Verify contiguous inclusive chunk range math for Ai2027Doc (59303 frames)
        total_frames = 59303
        for n_chunks in (12, 16):
            ranges = [
                (math.floor(i * total_frames / n_chunks), math.floor((i + 1) * total_frames / n_chunks) - 1)
                for i in range(n_chunks)
            ]
            self.assertEqual(ranges[0][0], 0)
            self.assertEqual(ranges[-1][1], total_frames - 1)
            covered = 0
            for idx, (s, e) in enumerate(ranges):
                self.assertGreaterEqual(e, s)
                covered += e - s + 1
                if idx > 0:
                    self.assertEqual(s, ranges[idx - 1][1] + 1)
            self.assertEqual(covered, total_frames)

    def test_08_ai2027_act_metadata_and_layout_guards(self) -> None:
        beats_path = os.path.join(REPO_ROOT, "ai2027-short", "audio", "beats.json")
        tl_path = os.path.join(REPO_ROOT, "public", "ai2027", "timeline.json")
        self.assertTrue(os.path.isfile(beats_path), f"Missing {beats_path}")
        self.assertTrue(os.path.isfile(tl_path), f"Missing {tl_path}")

        with open(beats_path, encoding="utf-8") as f:
            beats_src = json.load(f).get("beats", [])
        with open(tl_path, encoding="utf-8") as f:
            beats_tl = json.load(f).get("beats", [])

        self.assertGreater(len(beats_tl), 0)
        self.assertEqual([b["id"] for b in beats_src], [b["id"] for b in beats_tl])

        for label, beat_list in (("beats.json", beats_src), ("timeline.json", beats_tl)):
            prev_act = 0
            seen_acts = set()
            for b in beat_list:
                bid = b["id"]
                m = re.match(r"^a([1-6])_", bid)
                self.assertIsNotNone(m, f"{label}: unexpected beat id {bid!r}")
                expected_act = int(m.group(1))
                act = b.get("act")
                self.assertIsInstance(act, int, f"{label}: beat {bid} missing integer act")
                self.assertEqual(act, expected_act, f"{label}: beat {bid} act={act} != {expected_act}")
                self.assertGreaterEqual(act, prev_act, f"{label}: non-monotonic act before {bid}")
                prev_act = act
                seen_acts.add(act)
            self.assertEqual(seen_acts, {1, 2, 3, 4, 5, 6}, f"{label}: missing acts")

        chart_path = os.path.join(REPO_ROOT, "src", "videos", "ai2027", "components", "ChartMotion2D.tsx")
        with open(chart_path, encoding="utf-8") as f:
            chart_txt = f.read()

        self.assertRegex(
            chart_txt,
            r'hasPip\s*\?[^:\n]*(?:padding|marginRight)[^\n]*590px|padding:\s*hasPip\s*\?\s*"[^"]*590px',
            "ChartMotion2D must reserve right-column space (590px) when hasPip is true",
        )
        pip_top_m = re.search(r"<CutawayPipCard[\s\S]*?top=\{(\d+)\}[\s\S]*?height=\{(\d+)\}", chart_txt)
        self.assertIsNotNone(pip_top_m, "ChartMotion2D must define explicit CutawayPipCard top and height")
        pip_bottom = int(pip_top_m.group(1)) + int(pip_top_m.group(2))
        stamp_tops = [int(v) for v in re.findall(r"hasPip\s*\?\s*\{\s*right:\s*\d+,\s*top:\s*(\d+)\s*\}", chart_txt)]
        self.assertGreaterEqual(len(stamp_tops), 2, "ChartMotion2D StampSlam positions for hasPip missing")
        for st in stamp_tops:
            self.assertGreater(st, pip_bottom, f"StampSlam top={st} must clear CutawayPipCard bottom={pip_bottom}")

        ai_src_dir = os.path.join(REPO_ROOT, "src", "videos", "ai2027")
        offenders = []
        for root, _, files in os.walk(ai_src_dir):
            for fn in files:
                fp = os.path.join(root, fn)
                with open(fp, encoding="utf-8", errors="ignore") as f:
                    if "ever_moving_city.mp4" in f.read():
                        offenders.append(os.path.relpath(fp, REPO_ROOT))
        self.assertEqual(offenders, [], f"Watermarked ever_moving_city.mp4 still referenced in: {offenders}")


if __name__ == "__main__":
    unittest.main(verbosity=2)

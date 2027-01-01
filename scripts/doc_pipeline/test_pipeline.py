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

    def test_09_soundbite_sidechain_and_pause_windows(self) -> None:
        sr = 48000

        def _write_stereo_tone_with_gap_wav(path: str, freq: float, amp: float = 0.22) -> None:
            # 0.55s speech + 0.30s internal silence + 0.55s speech + 0.30s internal silence + 0.55s speech (2.25s total)
            def _seg(dur_s: float) -> np.ndarray:
                n = int(round(dur_s * sr))
                t = np.arange(n, dtype=np.float32) / sr
                env = np.minimum(1.0, t / 0.02) * np.minimum(1.0, (dur_s - t) / 0.02)
                l = (amp * np.sin(2.0 * np.pi * freq * t) + 0.08 * np.sin(2.0 * np.pi * freq * 1.5 * t)) * env
                r = (amp * np.sin(2.0 * np.pi * (freq * 1.01) * t) + 0.08 * np.sin(2.0 * np.pi * freq * 1.5 * t)) * env
                return np.column_stack([l, r]).astype(np.float32)

            gap = np.zeros((int(round(0.30 * sr)), 2), dtype=np.float32)
            st = np.concatenate([_seg(0.55), gap, _seg(0.55), gap, _seg(0.55)], axis=0)
            pcm = np.clip(st * 32767.0, -32768.0, 32767.0).astype(np.int16)
            with wave.open(path, "wb") as w:
                w.setnchannels(2)
                w.setsampwidth(2)
                w.setframerate(sr)
                w.writeframes(pcm.tobytes())

        def _write_stereo_tone_wav(path: str, dur_s: float, freq: float, amp: float = 0.22) -> None:
            n = int(round(dur_s * sr))
            t = np.arange(n, dtype=np.float32) / sr
            env = np.minimum(1.0, t / 0.02) * np.minimum(1.0, (dur_s - t) / 0.02)
            l = (amp * np.sin(2.0 * np.pi * freq * t) + 0.08 * np.sin(2.0 * np.pi * freq * 1.5 * t)) * env
            r = (amp * np.sin(2.0 * np.pi * (freq * 1.01) * t) + 0.08 * np.sin(2.0 * np.pi * freq * 1.5 * t)) * env
            pcm = np.clip(np.column_stack([l, r]) * 32767.0, -32768.0, 32767.0).astype(np.int16)
            with wave.open(path, "wb") as w:
                w.setnchannels(2)
                w.setsampwidth(2)
                w.setframerate(sr)
                w.writeframes(pcm.tobytes())

        with tempfile.TemporaryDirectory() as tmp:
            vo_wav = os.path.join(tmp, "vo.wav")
            _write_synth_vo_wav(vo_wav, sr=sr)

            sb_wav = os.path.join(tmp, "sb_synth.wav")
            _write_stereo_tone_with_gap_wav(sb_wav, freq=195.0, amp=0.22)

            music_wav = os.path.join(tmp, "music_bed.wav")
            _write_stereo_tone_wav(music_wav, dur_s=12.0, freq=110.0, amp=0.18)

            music_manifest = os.path.join(tmp, "music_manifest.json")
            with open(music_manifest, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "crossfadeSec": 1.6,
                        "defaultDuckDepth": 0.60,
                        "tracks": [
                            {
                                "id": "bed_main",
                                "path": music_wav,
                                "startBeatId": "a1_01_host",
                                "endBeatId": "a2_01_after",
                                "gainDb": -8.0,
                                "duckDepth": 0.60,
                            }
                        ],
                    },
                    f,
                )

            pub_dir = os.path.join(tmp, "public", "synth_sb")
            vid_dir = os.path.join(pub_dir, "video")
            os.makedirs(vid_dir, exist_ok=True)
            sb_mp4 = os.path.join(vid_dir, "sb_synth.mp4")
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-f",
                    "lavfi",
                    "-i",
                    "color=c=#224466:s=320x180:r=30:d=3.2",
                    "-c:v",
                    "libx264",
                    "-pix_fmt",
                    "yuv420p",
                    sb_mp4,
                ],
                check=True,
            )
            with open(os.path.join(pub_dir, "media_manifest.json"), "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "synth_sb/video/sb_synth.mp4": {
                            "type": "video",
                            "width": 320,
                            "height": 180,
                            "fps": 30.0,
                            "durationSec": 3.2,
                            "frames": 96,
                        }
                    },
                    f,
                )

            beats_cfg = {
                "slug": "synth_sb",
                "fps": 60,
                "beats": [
                    {
                        "id": "a1_01_host",
                        "act": 1,
                        "label": "Host Intro",
                        "transcript": "Opening host narration before clip.",
                        "transitionIn": "cut",
                        "chunkIndices": [0, 1],
                        "gapAfterSec": 0.06,
                    },
                    {
                        "id": "a1_01b_sb_synth",
                        "act": 1,
                        "label": "Soundbite Insert",
                        "transcript": "",
                        "transitionIn": "cut",
                        "chunkIndices": [],
                        "cueTexts": [],
                        "gapAfterSec": 0.0,
                        "soundbite": {
                            "id": "sb_synth",
                            "path": sb_wav,
                            "videoSrc": "synth_sb/video/sb_synth.mp4",
                            "speaker": "Synthetic Speaker · Test",
                            "sourceLabel": "TEST ARCHIVE",
                            "prePadSec": 0.22,
                            "postPadSec": 0.25,
                            "gainDb": 0.0,
                            "duckMusicDepth": 0.80,
                        },
                    },
                    {
                        "id": "a2_01_after",
                        "act": 2,
                        "label": "After Soundbite",
                        "transcript": "Closing narration after clip.",
                        "transitionIn": "whip-slide",
                        "chunkIndices": [2, 3],
                        "gapAfterSec": 0.0,
                    },
                ],
            }
            beats_path = os.path.join(tmp, "beats_sb.json")
            with open(beats_path, "w", encoding="utf-8") as f:
                json.dump(beats_cfg, f)

            work_dir = os.path.join(tmp, "work_sb")
            subprocess.run(
                [
                    sys.executable,
                    PROCESS_AUDIO,
                    "--input",
                    vo_wav,
                    "--beats",
                    beats_path,
                    "--out-dir",
                    pub_dir,
                    "--work-dir",
                    work_dir,
                    "--slug",
                    "synth_sb",
                    "--fps",
                    "60",
                    "--music-manifest",
                    music_manifest,
                ],
                capture_output=True,
                text=True,
                check=True,
            )

            with open(os.path.join(pub_dir, "audio_report.json"), encoding="utf-8") as f:
                rep = json.load(f)
            self.assertTrue(rep["passed"])
            self.assertEqual(rep["mixSilencesOver250ms"], [])
            self.assertEqual(rep["undeclaredVoSilencesOver250ms"], [])
            self.assertGreater(len(rep["voTightSilencesOver250ms"]), 0)
            sb_windows = [w for w in rep["declaredVoPauseWindows"] if w.get("kind") == "soundbite"]
            self.assertEqual(len(sb_windows), 1)
            self.assertGreaterEqual(sb_windows[0]["integratedLufs"], -24.0)
            self.assertLessEqual(sb_windows[0]["integratedLufs"], -13.0)
            self.assertLessEqual(sb_windows[0]["maxInternalSilenceSec"], 0.70)

            sb_stem_path = os.path.join(work_dir, "stem_soundbite.wav")
            self.assertTrue(os.path.isfile(sb_stem_path))
            with wave.open(sb_stem_path, "rb") as w_sb:
                sb_arr = np.frombuffer(w_sb.readframes(w_sb.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32767.0
            s0 = int(round(sb_windows[0]["speechStartSec"] * sr))
            s1 = int(round(sb_windows[0]["speechEndSec"] * sr))
            inside_rms = float(np.sqrt(np.mean(sb_arr[s0:s1] ** 2)))
            outside_rms = float(np.sqrt(np.mean(sb_arr[: max(1, s0 - int(0.05 * sr))] ** 2)))
            self.assertGreater(inside_rms, 0.05)
            self.assertLess(outside_rms, 1e-4)

            # Verify steady raised-cosine sb_hold music ducking >= 10.0 dB across entire soundbite window (including internal 0.30s pause)
            def _read_stereo_f32(path: str) -> np.ndarray:
                with wave.open(path, "rb") as w_r:
                    return np.frombuffer(w_r.readframes(w_r.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32767.0

            mix_raw_arr = _read_stereo_f32(os.path.join(work_dir, "mix_raw.wav"))
            score_arr = _read_stereo_f32(os.path.join(work_dir, "stem_score.wav"))
            sfx_arr = _read_stereo_f32(os.path.join(work_dir, "stem_sfx.wav"))
            vo_arr = _read_stereo_f32(os.path.join(work_dir, "stem_voice_tight.wav"))
            vo_pad = np.zeros_like(mix_raw_arr)
            vo_pad[: len(vo_arr)] = vo_arr
            music_res = mix_raw_arr - vo_pad * 0.94 - sb_arr * 0.94 - sfx_arr * 0.88

            win_res = music_res[s0:s1]
            win_sc = score_arr[s0:s1]
            mean_atten_db = 20.0 * math.log10(
                float(np.sqrt(np.mean(win_sc ** 2) + 1e-12)) / float(np.sqrt(np.mean(win_res ** 2) + 1e-12))
            )
            self.assertGreaterEqual(
                mean_atten_db,
                10.0,
                f"Expected >= 10.0 dB soundbite music ducking across window, got {mean_atten_db:.2f} dB",
            )
            w_100ms = int(round(0.10 * sr))
            stride_50ms = int(round(0.05 * sr))
            min_100ms_atten_db = min(
                20.0
                * math.log10(
                    float(np.sqrt(np.mean(win_sc[i : i + w_100ms] ** 2) + 1e-12))
                    / float(np.sqrt(np.mean(win_res[i : i + w_100ms] ** 2) + 1e-12))
                )
                for i in range(0, max(1, len(win_res) - w_100ms + 1), stride_50ms)
            )
            self.assertGreaterEqual(
                min_100ms_atten_db,
                9.5,
                f"Expected min 100ms attenuation >= 9.5 dB (including internal silence), got {min_100ms_atten_db:.2f} dB",
            )

            with open(os.path.join(pub_dir, "timeline.json"), encoding="utf-8") as f:
                tl = json.load(f)
            inserts = tl.get("soundbiteInserts", [])
            self.assertEqual(len(inserts), 1)
            self.assertEqual(inserts[0]["beatId"], "a1_01b_sb_synth")
            sb_beat = next(b for b in tl["beats"] if b["id"] == "a1_01b_sb_synth")
            self.assertEqual(sb_beat["cues"], [])
            self.assertGreaterEqual(sb_beat["voiceStartFrame"], sb_beat["startFrame"])
            self.assertLessEqual(sb_beat["voiceEndFrame"], sb_beat["endFrame"])

            old_cwd = os.getcwd()
            try:
                os.chdir(tmp)
                os.makedirs(os.path.join("src", "videos", "synth_sb"), exist_ok=True)
                vo_tight = os.path.join(work_dir, "stem_voice_tight.wav")
                self.assertEqual(validate_doc.check_timeline_and_assets("synth_sb"), [])
                self.assertEqual(validate_doc.check_audio("synth_sb", vo_tight), [])

                # Graceful skip when untracked stem_soundbite.wav is absent
                sb_bak = sb_stem_path + ".bak"
                os.replace(sb_stem_path, sb_bak)
                self.assertEqual(validate_doc.check_audio("synth_sb", vo_tight), [])
                os.replace(sb_bak, sb_stem_path)

                # Negative check: short videoSrc duration in media_manifest must fail
                mm_p = os.path.join(pub_dir, "media_manifest.json")
                with open(mm_p, encoding="utf-8") as f:
                    mm_orig = json.load(f)
                mm_bad = json.loads(json.dumps(mm_orig))
                mm_bad["synth_sb/video/sb_synth.mp4"]["durationSec"] = 1.0
                with open(mm_p, "w", encoding="utf-8") as f:
                    json.dump(mm_bad, f)
                self.assertTrue(any("duration" in e for e in validate_doc.check_timeline_and_assets("synth_sb")))
                with open(mm_p, "w", encoding="utf-8") as f:
                    json.dump(mm_orig, f)

                # Negative check: undeclared silence inside host speech must fail check_audio
                with wave.open(vo_tight, "rb") as w_vo:
                    vo_pcm = np.frombuffer(w_vo.readframes(w_vo.getnframes()), dtype=np.int16).reshape(-1, 2).copy()
                vo_pcm[int(0.3 * sr) : int(0.8 * sr)] = 0
                with wave.open(vo_tight, "wb") as w_vo:
                    w_vo.setnchannels(2)
                    w_vo.setsampwidth(2)
                    w_vo.setframerate(sr)
                    w_vo.writeframes(vo_pcm.tobytes())
                self.assertTrue(any("undeclared" in e.lower() for e in validate_doc.check_audio("synth_sb", vo_tight)))
            finally:
                os.chdir(old_cwd)

        # Verify committed public/ai2027/audio_report.json pause-window contract
        ai_rep_p = os.path.join(REPO_ROOT, "public", "ai2027", "audio_report.json")
        with open(ai_rep_p, encoding="utf-8") as f:
            ai_rep = json.load(f)
        self.assertTrue(ai_rep["passed"])
        self.assertEqual(ai_rep["mixSilencesOver250ms"], [])
        self.assertEqual(ai_rep["undeclaredVoSilencesOver250ms"], [])
        self.assertGreaterEqual(len(ai_rep.get("declaredVoPauseWindows", [])), 5)

        # When untracked ai2027-short/audio stems exist locally, empirically verify >= 10.0 dB music ducking on all 6 soundbites
        ai_audio_dir = os.path.join(REPO_ROOT, "ai2027-short", "audio")
        ai_mix_raw = os.path.join(ai_audio_dir, "mix_raw.wav")
        ai_score = os.path.join(ai_audio_dir, "stem_score.wav")
        ai_sb = os.path.join(ai_audio_dir, "stem_soundbite.wav")
        ai_vo = os.path.join(ai_audio_dir, "stem_voice_tight.wav")
        ai_sfx = os.path.join(ai_audio_dir, "stem_sfx.wav")
        if all(os.path.isfile(p) for p in (ai_mix_raw, ai_score, ai_sb, ai_vo, ai_sfx)):
            def _read_wav_slice(path: str, f0: int, f1: int) -> np.ndarray:
                with wave.open(path, "rb") as w_r:
                    n_total = w_r.getnframes()
                    if f0 >= n_total:
                        return np.zeros((f1 - f0, 2), dtype=np.float32)
                    w_r.setpos(f0)
                    take = min(f1 - f0, n_total - f0)
                    arr = np.frombuffer(w_r.readframes(take), dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32767.0
                    if len(arr) < f1 - f0:
                        pad = np.zeros((f1 - f0 - len(arr), 2), dtype=np.float32)
                        arr = np.concatenate([arr, pad], axis=0)
                    return arr

            ai_sb_windows = [w for w in ai_rep.get("declaredVoPauseWindows", []) if w.get("kind") == "soundbite"]
            self.assertEqual(len(ai_sb_windows), 6)
            for w in ai_sb_windows:
                f0 = int(round(float(w["speechStartSec"]) * sr))
                f1 = int(round(float(w["speechEndSec"]) * sr))
                m_sl = _read_wav_slice(ai_mix_raw, f0, f1)
                sc_sl = _read_wav_slice(ai_score, f0, f1)
                sb_sl = _read_wav_slice(ai_sb, f0, f1)
                vo_sl = _read_wav_slice(ai_vo, f0, f1)
                sfx_sl = _read_wav_slice(ai_sfx, f0, f1)
                res_sl = m_sl - vo_sl * 0.94 - sb_sl * 0.94 - sfx_sl * 0.88
                atten_db = 20.0 * math.log10(
                    float(np.sqrt(np.mean(sc_sl ** 2) + 1e-12)) / float(np.sqrt(np.mean(res_sl ** 2) + 1e-12))
                )
                self.assertGreaterEqual(
                    atten_db,
                    10.0,
                    f"ai2027 soundbite {w['id']} music attenuation {atten_db:.2f} dB < 10.0 dB",
                )

    def test_10_ai2027_soundbite_inserts_invariants(self) -> None:
        tl_p = os.path.join(REPO_ROOT, "public", "ai2027", "timeline.json")
        beats_p = os.path.join(REPO_ROOT, "ai2027-short", "audio", "beats.json")
        mm_p = os.path.join(REPO_ROOT, "public", "ai2027", "media_manifest.json")

        with open(tl_p, encoding="utf-8") as f:
            tl = json.load(f)
        with open(beats_p, encoding="utf-8") as f:
            beats_cfg = json.load(f).get("beats", [])
        with open(mm_p, encoding="utf-8") as f:
            mm = json.load(f)

        inserts = tl.get("soundbiteInserts", [])
        self.assertGreaterEqual(len(inserts), 5, "Expected >= 5 soundbiteInserts in public/ai2027/timeline.json")

        cfg_sb_beats = [b for b in beats_cfg if b.get("soundbite") is not None]
        tl_sb_beats = [b for b in tl.get("beats", []) if b.get("soundbite") is not None]
        self.assertEqual(len(inserts), len(cfg_sb_beats))
        self.assertEqual(len(inserts), len(tl_sb_beats))
        self.assertEqual([x["beatId"] for x in inserts], [b["id"] for b in cfg_sb_beats])
        self.assertEqual([x["beatId"] for x in inserts], [b["id"] for b in tl_sb_beats])

        fps = float(tl["fps"])
        prev_end = -1
        for ins, cfg_b, tl_b in zip(inserts, cfg_sb_beats, tl_sb_beats):
            self.assertEqual(cfg_b.get("chunkIndices"), [])
            self.assertEqual(tl_b.get("cues"), [])
            sf = int(ins["startFrame"])
            ef = int(ins["endFrame"])
            self.assertEqual(sf, int(tl_b["startFrame"]))
            self.assertEqual(ef, int(tl_b["endFrame"]))
            self.assertGreater(ef, sf)
            self.assertGreaterEqual(sf, prev_end, f"Non-monotonic soundbiteInsert at {ins['beatId']}")
            prev_end = ef

            v_src = ins.get("videoSrc", "")
            self.assertTrue(v_src, f"soundbiteInsert {ins['id']} missing videoSrc")
            pub_vid = os.path.join(REPO_ROOT, "public", v_src)
            self.assertTrue(os.path.isfile(pub_vid) and os.path.getsize(pub_vid) > 0, f"Missing soundbite video: {pub_vid}")
            self.assertIn(v_src, mm, f"soundbite video '{v_src}' missing from media_manifest.json")
            needed_sec = (ef - sf) / fps
            self.assertGreaterEqual(
                float(mm[v_src]["durationSec"]),
                needed_sec,
                f"soundbite video '{v_src}' duration {mm[v_src]['durationSec']}s < beat {needed_sec:.3f}s",
            )

    def test_11_map_flyover_camera_and_bounds(self) -> None:
        js_eval = r"""
import { buildSync } from 'esbuild';
const res = buildSync({
  entryPoints: ['src/videos/ai2027/components/MapFlyover2D.tsx'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  write: false,
});
const m = { exports: {} };
new Function('exports', 'require', 'module', res.outputFiles[0].text)(m.exports, (id) => import(id), m);
const { computeMapCameraState, projectLonLat } = m.exports;

const twoStops = [
  { id: 'a', label: 'A', sublabel: '', lat: 37.43, lon: -122.17, x: 340, y: 450, zoom: 2.85 },
  { id: 'b', label: 'B', sublabel: '', lat: 40.82, lon: -74.29, x: 1520, y: 340, zoom: 2.75 },
];
const threeStops = [
  { id: 'ny', label: 'NY', sublabel: '', lat: 40.71, lon: -74.0, x: 565, y: 295, zoom: 2.65 },
  { id: 'lon', label: 'LON', sublabel: '', lat: 51.5, lon: -0.12, x: 960, y: 230, zoom: 2.70 },
  { id: 'tok', label: 'TOK', sublabel: '', lat: 35.68, lon: 139.69, x: 1705, y: 325, zoom: 2.65 },
];

const ts = [0.08, 0.40, 0.68, 0.96];
const twoOut = Object.fromEntries(ts.map((t) => [t, computeMapCameraState(twoStops, t)]));
const threeOut = Object.fromEntries([0.08, 0.30, 0.50, 0.68, 0.96].map((t) => [t, computeMapCameraState(threeStops, t)]));

const regions = {
  world_ny: projectLonLat(-74.0, 40.71, 'ai2027/img/world_satellite.jpg'),
  world_lon: projectLonLat(-0.12, 51.5, 'ai2027/img/world_satellite.jpg'),
  world_tok: projectLonLat(139.69, 35.68, 'ai2027/img/world_satellite.jpg'),
  us_stanford: projectLonLat(-122.17, 37.43, 'ai2027/img/us_map_relief.jpg'),
  us_adp: projectLonLat(-74.29, 40.82, 'ai2027/img/us_map_relief.jpg'),
  ne_nyfed: projectLonLat(-74.01, 40.71, 'ai2027/img/us_northeast_map.jpg'),
  ne_yale: projectLonLat(-72.92, 41.31, 'ai2027/img/us_northeast_map.jpg'),
  pac_sv: projectLonLat(-122.08, 37.38, 'ai2027/img/pacific_asia_map.jpg'),
  pac_bj: projectLonLat(116.4, 39.9, 'ai2027/img/pacific_asia_map.jpg'),
  tr_ank: projectLonLat(32.86, 39.93, 'ai2027/img/turkey_europe_map.jpg'),
  tr_ist: projectLonLat(28.98, 41.01, 'ai2027/img/turkey_europe_map.jpg'),
};
console.log(JSON.stringify({ twoOut, threeOut, regions }));
"""
        raw = subprocess.check_output(
            ["node", "--input-type=module", "-e", js_eval],
            cwd=REPO_ROOT,
            text=True,
        )
        data = json.loads(raw)
        two = data["twoOut"]
        three = data["threeOut"]
        reg = data["regions"]

        # 2-stop 4-stage camera checks
        s1 = two["0.08"]
        self.assertEqual(s1["stage"], 1)
        self.assertAlmostEqual(s1["focusX"], 340.0, places=3)
        self.assertAlmostEqual(s1["focusY"], 450.0, places=3)
        self.assertGreaterEqual(s1["camZoom"], 2.60)
        self.assertFalse(s1["pointBPulseActive"])
        self.assertFalse(s1["overviewAllVisible"])

        # t = 0.40 -> u = easeInOutCubic(0.5) = 0.5 -> exact quadratic Bezier midpoint 0.25*A + 0.5*C + 0.25*B
        s2 = two["0.4"] if "0.4" in two else two["0.40"]
        self.assertEqual(s2["stage"], 2)
        dist = math.hypot(1520.0 - 340.0, 340.0 - 450.0)
        cx = (340.0 + 1520.0) / 2.0
        cy = (450.0 + 340.0) / 2.0 - min(220.0, dist * 0.24)
        exp_fx = 0.25 * 340.0 + 0.5 * cx + 0.25 * 1520.0
        exp_fy = 0.25 * 450.0 + 0.5 * cy + 0.25 * 340.0
        self.assertAlmostEqual(s2["focusX"], exp_fx, places=3)
        self.assertAlmostEqual(s2["focusY"], exp_fy, places=3)
        self.assertGreaterEqual(s2["camZoom"], 1.60)
        self.assertGreater(s2["routeReveal"], 0.0)
        self.assertLess(s2["routeReveal"], 1.0)

        s3 = two["0.68"]
        self.assertEqual(s3["stage"], 3)
        self.assertAlmostEqual(s3["focusX"], 1520.0, places=3)
        self.assertAlmostEqual(s3["focusY"], 340.0, places=3)
        self.assertGreaterEqual(s3["camZoom"], 2.55)
        self.assertTrue(s3["pointBPulseActive"])
        self.assertFalse(s3["overviewAllVisible"])

        s4 = two["0.96"]
        self.assertEqual(s4["stage"], 4)
        self.assertGreaterEqual(s4["camZoom"], 1.04)
        self.assertLessEqual(s4["camZoom"], 1.75)
        self.assertEqual(s4["routeReveal"], 1.0)
        self.assertTrue(s4["pointBPulseActive"])
        self.assertTrue(s4["overviewAllVisible"])

        # 3-stop piecewise Bezier checks (leg 0 at t=0.30, leg 1 at t=0.50)
        self.assertEqual(three["0.08"]["stage"], 1)
        self.assertEqual(three["0.3"]["stage"] if "0.3" in three else three["0.30"]["stage"], 2)
        t30 = three.get("0.3") or three["0.30"]
        t50 = three.get("0.5") or three["0.50"]
        self.assertLess(t30["focusX"], 960.0)
        self.assertGreater(t50["focusX"], 960.0)
        self.assertLess(t30["routeReveal"], t50["routeReveal"])
        self.assertEqual(three["0.68"]["stage"], 3)
        self.assertAlmostEqual(three["0.68"]["focusX"], 1705.0, places=3)
        self.assertEqual(three["0.96"]["stage"], 4)
        self.assertEqual(three["0.96"]["routeReveal"], 1.0)

        # Map bounds interior checks
        for key in ("world_ny", "world_lon", "world_tok"):
            u = reg[key]["x"] / 1920.0
            self.assertGreaterEqual(u, 0.10, f"{key} u={u:.3f} < 0.10")
            self.assertLessEqual(u, 0.90, f"{key} u={u:.3f} > 0.90")
        for key in ("us_stanford", "us_adp", "ne_nyfed", "ne_yale", "pac_sv", "pac_bj", "tr_ank", "tr_ist"):
            u = reg[key]["x"] / 1920.0
            v = reg[key]["y"] / 1080.0
            self.assertGreaterEqual(u, 0.16, f"{key} u={u:.3f} < 0.16")
            self.assertLessEqual(u, 0.84, f"{key} u={u:.3f} > 0.84")
            self.assertGreaterEqual(v, 0.14, f"{key} v={v:.3f} < 0.14")
            self.assertLessEqual(v, 0.86, f"{key} v={v:.3f} > 0.86")

        # Validate non-overlapping 480x294 contact sheet tile geometry
        sample_img = Image.new("RGB", (960, 540), (30, 120, 180))
        tile = validate_doc._build_labeled_tile(sample_img, "f1234 a1_05 [s1_pointA t=0.08]")
        self.assertEqual(tile.size, (480, 294))
        arr = np.asarray(tile)
        # Bottom 480x270 must remain pure thumbnail color (no header overlay on top-left frame pixels)
        self.assertTrue(np.all(arr[24:, :, 2] >= 170))

        # Map beat discovery check in acts/*.tsx
        old_cwd = os.getcwd()
        try:
            os.chdir(REPO_ROOT)
            map_beats = validate_doc.find_map_flyover_beat_ids("ai2027")
            self.assertEqual(
                set(map_beats),
                {
                    "a1_05_next_12_months",
                    "a2_07_stanford_adp",
                    "a2_13_yale_adjusting",
                    "a4_06_openbrain_vs_deepcent",
                    "a6_02_wharton_turkey_study",
                },
            )
        finally:
            os.chdir(old_cwd)

    def test_12_r1_stock_clip_reuse_guard(self) -> None:
        acts_dir = os.path.join(REPO_ROOT, "src", "videos", "ai2027", "acts")
        case_pat = re.compile(r'case\s+["\']([^"\']+)["\']\s*:')
        vid_pat = re.compile(r'["\'](ai2027/video/[^"\']+\.mp4)["\']')
        img_pat = re.compile(r'["\'](ai2027/img/[^"\']+\.(?:jpg|jpeg|png))["\']')

        callback_beats = {
            "a1_06_phone_clip_one",
            "a1_07_phone_clip_two",
            "a1_08_100pct_ai",
            "a1_09_real_vs_fake",
        }
        callback_viral_clips = {
            "ai2027/video/scooter_street.mp4",
            "ai2027/video/living_room_home.mp4",
        }
        exempt_img_assets = {
            "ai2027/img/dark_grid_bg.jpg",
            "ai2027/img/crimson_desk.jpg",
            "ai2027/img/paper_tex.jpg",
            "ai2027/img/pond_water.jpg",
            "ai2027/img/pond_day1.jpg",
            "ai2027/img/pond_day15.jpg",
            "ai2027/img/pond_day28.jpg",
            "ai2027/img/pond_day29.jpg",
            "ai2027/img/pond_day30.jpg",
            "ai2027/img/lily_cluster.png",
            "ai2027/img/phone_frame.png",
            "ai2027/img/film_grain.png",
            "ai2027/img/world_satellite.jpg",
            "ai2027/img/us_map_relief.jpg",
            "ai2027/img/us_northeast_map.jpg",
            "ai2027/img/pacific_asia_map.jpg",
            "ai2027/img/turkey_europe_map.jpg",
        }

        vid_beats: dict[str, set[str]] = {}
        img_beats: dict[str, set[str]] = {}
        retired_hits: list[str] = []

        for fn in sorted(os.listdir(acts_dir)):
            if not fn.endswith(".tsx"):
                continue
            with open(os.path.join(acts_dir, fn), encoding="utf-8") as f:
                txt = f.read()
            for retired in ("supercomputer_sim.mp4", "office_workspace.mp4", "ever_moving_city.mp4"):
                if retired in txt:
                    retired_hits.append(f"{fn}:{retired}")

            matches = list(case_pat.finditer(txt))
            for idx, m in enumerate(matches):
                bid = m.group(1)
                start = m.end()
                end = matches[idx + 1].start() if idx + 1 < len(matches) else len(txt)
                body = txt[start:end]
                for v in vid_pat.findall(body):
                    vid_beats.setdefault(v, set()).add(bid)
                for im in img_pat.findall(body):
                    if im not in exempt_img_assets:
                        img_beats.setdefault(im, set()).add(bid)

        self.assertEqual(retired_hits, [], f"Retired clips still referenced in acts/*.tsx: {retired_hits}")

        overused_videos = {}
        for v, beats_set in vid_beats.items():
            counted_beats = (beats_set - callback_beats) if v in callback_viral_clips else beats_set
            if len(counted_beats) > 2:
                overused_videos[v] = sorted(beats_set)
        self.assertEqual(overused_videos, {}, f"Stock video clips used in >2 beats (outside 2 viral phone clips): {overused_videos}")

        overused_images = {im: sorted(bset) for im, bset in img_beats.items() if len(bset) > 3}
        self.assertEqual(overused_images, {}, f"Generic stock photos used in >3 beats: {overused_images}")

    def test_13_r4_defect_regression_guards(self) -> None:
        # 1) a3_03 pondStage="day28_locked" and computeLilyPondReadout locked at Day 28 / 25.0%
        act3_path = os.path.join(REPO_ROOT, "src", "videos", "ai2027", "acts", "Act3PondMetr.tsx")
        with open(act3_path, encoding="utf-8") as f:
            act3_txt = f.read()

        m_a3_03 = re.search(r'case\s+"a3_03_day28_three_quarters":([\s\S]*?)case\s+"a3_04_', act3_txt)
        self.assertIsNotNone(m_a3_03)
        self.assertIn('pondStage="day28_locked"', m_a3_03.group(1))

        # 2) a3_06 single "50%" via quoteAfter without duplicate "50%" in highlightText
        m_a3_06 = re.search(r'case\s+"a3_06_metr_horizon_def":([\s\S]*?)case\s+"a3_07_', act3_txt)
        self.assertIsNotNone(m_a3_06)
        a3_06_body = m_a3_06.group(1)
        self.assertIn('circleWord="50%"', a3_06_body)
        self.assertIn("quoteAfter=", a3_06_body)
        hl_m = re.search(r'highlightText="([^"]*)"', a3_06_body)
        if hl_m:
            self.assertNotIn("50%", hl_m.group(1), "a3_06 highlightText must not duplicate 50% alongside circleWord")

        # Evaluate computeLilyPondReadout("day28_locked", t) across t=0, 0.5, 1.0
        pond_eval = r"""
import { buildSync } from 'esbuild';
const res = buildSync({
  entryPoints: ['src/videos/ai2027/components/Metaphor2DScene.tsx'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  write: false,
});
const m = { exports: {} };
new Function('exports', 'require', 'module', res.outputFiles[0].text)(m.exports, (id) => import(id), m);
const fn = m.exports.computeLilyPondReadout;
console.log(JSON.stringify([0, 0.5, 1.0].map((t) => fn('day28_locked', t))));
"""
        pond_readouts = json.loads(
            subprocess.check_output(["node", "--input-type=module", "-e", pond_eval], cwd=REPO_ROOT, text=True)
        )
        for ro in pond_readouts:
            self.assertEqual(ro["dayInt"], 28)
            self.assertAlmostEqual(ro["coveragePct"], 25.0, places=3)
            self.assertEqual(ro["headlineTag"], "DAY 28 / 30")

        # 3) ChartMotion2D & MapFlyover2D top >= 88
        chart_path = os.path.join(REPO_ROOT, "src", "videos", "ai2027", "components", "ChartMotion2D.tsx")
        with open(chart_path, encoding="utf-8") as f:
            chart_txt = f.read()
        pad_m = re.search(r'padding:\s*hasPip\s*\?\s*"(\d+)px\s+590px[^"]*"\s*:\s*"(\d+)px', chart_txt)
        self.assertIsNotNone(pad_m)
        self.assertGreaterEqual(int(pad_m.group(1)), 88)
        self.assertGreaterEqual(int(pad_m.group(2)), 88)
        pip_m = re.search(r"<CutawayPipCard[\s\S]*?top=\{(\d+)\}", chart_txt)
        self.assertIsNotNone(pip_m)
        self.assertGreaterEqual(int(pip_m.group(1)), 88)

        map_path = os.path.join(REPO_ROOT, "src", "videos", "ai2027", "components", "MapFlyover2D.tsx")
        with open(map_path, encoding="utf-8") as f:
            map_txt = f.read()
        map_tops = [int(v) for v in re.findall(r"top:\s*(\d+)", map_txt)]
        # Exclude container top: 0 and label anchor top: hub.y (non-numeric) -> all numeric overlay tops >= 88
        overlay_tops = [v for v in map_tops if v > 0]
        self.assertGreaterEqual(len(overlay_tops), 2)
        for tv in overlay_tops:
            self.assertGreaterEqual(tv, 88, f"MapFlyover2D overlay top={tv} < 88")

        # 4) Metaphor2DScene has no 8x8 circle grid
        metaphor_path = os.path.join(REPO_ROOT, "src", "videos", "ai2027", "components", "Metaphor2DScene.tsx")
        with open(metaphor_path, encoding="utf-8") as f:
            metaphor_txt = f.read()
        self.assertNotIn("length: 64", metaphor_txt)
        self.assertNotIn("50% 50% 48% 52%", metaphor_txt)

        # 5) BrollMotionScene default wash is "none"
        broll_path = os.path.join(REPO_ROOT, "src", "videos", "ai2027", "components", "BrollMotionScene.tsx")
        with open(broll_path, encoding="utf-8") as f:
            broll_txt = f.read()
        self.assertIn('washGradient = (wash: BrollCutItem["wash"] = "none")', broll_txt)
        self.assertIn('activeCut.wash ?? "none"', broll_txt)

    def test_14_validate_fern_10video_gates_and_compat(self) -> None:
        import validate_fern  # noqa: E402

        # 1) Backward-compat positive checks on FernAi2027Full & FernAiPilotV2 (0 errors, JSON stats populated)
        for bs_rel, comp_rel, expect_bible in (
            ("public/fern_full/fern_beatsheet.json", "src/videos/fern_full", "fern_pilot_v2/worldBible.ts"),
            ("public/fern_pilot_v2/fern_beatsheet.json", "src/videos/fern_pilot_v2", "fern_pilot_v2/worldBible.ts"),
        ):
            bs_path = os.path.join(REPO_ROOT, bs_rel)
            comp_path = os.path.join(REPO_ROOT, comp_rel)
            proc = subprocess.run(
                [
                    sys.executable,
                    os.path.join(PIPELINE_DIR, "validate_fern.py"),
                    "--beatsheet",
                    bs_path,
                    "--composition-dir",
                    comp_path,
                    "--json",
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(proc.returncode, 0, f"validate_fern failed on {bs_rel}: {proc.stderr or proc.stdout}")
            rep = json.loads(proc.stdout)
            self.assertTrue(rep["passed"])
            self.assertEqual(rep["errorCount"], 0)
            self.assertIn("fern10", rep["stats"])
            self.assertIn("chapterTitles", rep["stats"]["fern10"])
            self.assertIn("engineMix", rep["stats"]["fern10"])
            self.assertIn("coldOpen", rep["stats"]["fern10"])
            self.assertIn("sourcesAndPackaging", rep["stats"]["fern10"])
            self.assertIn("audioHeadroom", rep["stats"]["fern10"])
            resolved = str(rep["stats"]["palette"].get("worldBibleResolved") or "").replace("\\", "/")
            self.assertTrue(resolved.endswith(expect_bible), f"Expected bible ending with {expect_bible}, got {resolved!r}")

        # 2) Strict negative checks: chapter spam + back-to-back pair, missing sourceVault, missing spatial anchor, bad WAV TP
        with tempfile.TemporaryDirectory() as tmp:
            bad_bs = {
                "projectId": "fern_strict_neg",
                "fps": 60,
                "worldBibleRef": "world_bible.json",
                "totalDurationSec": 180.0,
                "worldSets": [
                    {
                        "worldSetId": "set_void_stage",
                        "description": "Atmospheric obsidian stage for chapter titles.",
                        "primaryEngine": "D_diegetic_rig",
                        "lightingMood": "soft haze",
                        "paletteAccent": "#D98A1E",
                    },
                    {
                        "worldSetId": "set_main_room",
                        "description": "Concrete testing room diorama with desk.",
                        "primaryEngine": "A_threejs",
                        "lightingMood": "tungsten key",
                        "paletteAccent": "#D98A1E",
                    },
                ],
                "beats": [],
            }
            for i in range(60):
                is_ch = i in (10, 11, 20, 30, 40)
                bad_bs["beats"].append(
                    {
                        "id": f"b{i + 1:03d}",
                        "startSec": float(i * 3),
                        "endSec": float((i + 1) * 3),
                        "narrationQuote": "Something dramatic happens next.",
                        "keyNouns": ["dramatic"],
                        "literalSubject": "Dramatic tungsten desk shot inside the concrete room.",
                        "visualEngine": "D_diegetic_rig" if is_ch else "A_threejs",
                        "worldSetId": "set_void_stage" if is_ch else "set_main_room",
                        "kind": "chapter_title" if is_ch else "compute3d_v2",
                        "cameraMove": "Slow dolly forward across concrete desk.",
                        "matchCutFromPrev": "MATCH_PREV",
                        "startFramePrompt": None,
                        "endFramePrompt": None,
                        "sfxCue": "NONE",
                        "bannedStockCheck": {
                            "usesGenericStock": False,
                            "verifiedAgainstRejectedList": True,
                            "semanticAlignmentSelfScore": 5,
                            "rationale": "Synthetic negative test beat.",
                        },
                    }
                )
            bs_p = os.path.join(tmp, "fern_beatsheet.json")
            ar_p = os.path.join(tmp, "audio_report.json")
            with open(bs_p, "w", encoding="utf-8") as f:
                json.dump(bad_bs, f)
            with open(ar_p, "w", encoding="utf-8") as f:
                json.dump({"ebur128": {"integratedLufs": -15.2, "lraLu": 5.3, "truePeakDbfs": -1.2}}, f)

            errs, warns, stats = validate_fern.check_fern_10video_gates(bad_bs, bs_p, audio_report_path=ar_p, strict_fern=True)
            joined = "\n".join(errs)
            self.assertIn("[fern10_chapters]", joined)
            self.assertIn("back-to-back", joined)
            self.assertIn("[fern10_sources]", joined)
            self.assertIn("[fern10_cold_open]", joined)
            self.assertIn("[fern10_audio]", joined)
            self.assertEqual(stats["chapterTitles"]["count"], 5)
            self.assertEqual(stats["chapterTitles"]["backToBackPairs"], [("b011", "b012")])
            self.assertGreaterEqual(len(warns), 0)

    def test_15_benchmark_compare_dual_scdet_and_tp(self) -> None:
        import benchmark_compare  # noqa: E402

        # 1) True-peak gate boundary & headroom advisories
        self.assertFalse(benchmark_compare.check_gate(-0.9, "<=", -1.0))
        self.assertTrue(benchmark_compare.check_gate(-1.0, "<=", -1.0))
        self.assertTrue(benchmark_compare.check_gate(-1.6, "<=", -1.0))
        self.assertTrue(benchmark_compare.assess_true_peak(-0.9).startswith("FAIL"))
        self.assertTrue(benchmark_compare.assess_true_peak(-1.2).startswith("PASS-TIGHT"))
        self.assertTrue(benchmark_compare.assess_true_peak(-1.8).startswith("PASS-SAFE"))

        # 2) Structural beatsheet report on real public/fern_full/fern_beatsheet.json
        st = benchmark_compare.compute_structural_metrics(
            os.path.join(REPO_ROOT, "public", "fern_full", "fern_beatsheet.json")
        )
        self.assertEqual(st["beat_count"], 151)
        self.assertEqual(st["chapter_title_count"], 26)
        self.assertAlmostEqual(st["asl_median_sec"], 3.9, places=1)
        self.assertEqual(st["beats_gt_5s"], 36)

        # 3) Synthetic dark obsidian-to-obsidian MP4: dark-adaptive detects subtle dark cuts missed by scene>0.26
        with tempfile.TemporaryDirectory() as tmp:
            dark_mp4 = os.path.join(tmp, "dark_cuts.mp4")
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-f",
                    "lavfi",
                    "-i",
                    "color=c=#0B0E14:s=160x90:r=10:d=2",
                    "-f",
                    "lavfi",
                    "-i",
                    "color=c=#1E2A3A:s=160x90:r=10:d=2",
                    "-f",
                    "lavfi",
                    "-i",
                    "color=c=#090D12:s=160x90:r=10:d=2",
                    "-filter_complex",
                    "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]",
                    "-map",
                    "[v]",
                    "-c:v",
                    "libx264",
                    "-pix_fmt",
                    "yuv420p",
                    dark_mp4,
                ],
                check=True,
            )
            fc = benchmark_compare.build_dual_scdet_filter("std.txt", "dark.txt", std_thr=0.26, dark_thr=0.14)
            subprocess.run(
                [
                    "ffmpeg",
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-i",
                    dark_mp4,
                    "-filter_complex",
                    fc,
                    "-map",
                    "[s0]",
                    "-an",
                    "-f",
                    "null",
                    "-",
                ],
                cwd=tmp,
                check=True,
            )
            with open(os.path.join(tmp, "std.txt"), encoding="utf-8") as f:
                std_cuts = benchmark_compare.parse_scdet_timestamps(f.read())
            with open(os.path.join(tmp, "dark.txt"), encoding="utf-8") as f:
                dark_cuts = benchmark_compare.parse_scdet_timestamps(f.read())
            self.assertEqual(std_cuts, [], "Expected standard scene>0.26 to miss subtle obsidian-to-slate cuts")
            self.assertGreaterEqual(len(dark_cuts), 2, f"Expected dark-adaptive filter to catch >=2 cuts, got {dark_cuts}")

    def test_16_export_srt_spelling_and_timestamps(self) -> None:
        import export_srt  # noqa: E402

        sample_words = {
            "words": [
                {"word": "AI", "start": 0.0, "end": 0.25},
                {"word": "-controlled", "start": 0.25, "end": 0.70},
                {"word": "hands", "start": 0.72, "end": 1.00},
                {"word": "play", "start": 1.02, "end": 1.25},
                {"word": "Chikovsky.", "start": 1.26, "end": 1.90},
                {"word": "Open", "start": 2.60, "end": 2.85},
                {"word": "brain", "start": 2.86, "end": 3.15},
                {"word": "beats", "start": 3.18, "end": 3.45},
                {"word": "Deep", "start": 3.48, "end": 3.70},
                {"word": "sent", "start": 3.72, "end": 4.00},
                {"word": "on", "start": 4.02, "end": 4.15},
                {"word": "metr", "start": 4.16, "end": 4.55},
                {"word": "and", "start": 4.56, "end": 4.70},
                {"word": "chat", "start": 4.71, "end": 4.95},
                {"word": "GPT", "start": 4.96, "end": 5.30},
                {"word": "near", "start": 5.32, "end": 5.55},
                {"word": "asml", "start": 5.56, "end": 5.95},
                {"word": "euv.", "start": 5.96, "end": 6.40},
                {"word": "Daniel", "start": 7.10, "end": 7.50},
                {"word": "Back", "start": 8.25, "end": 8.55},
                {"word": "in", "start": 8.56, "end": 8.70},
                {"word": "2021.", "start": 8.71, "end": 9.10},
            ]
        }
        with tempfile.TemporaryDirectory() as tmp:
            w_path = os.path.join(tmp, "words.json")
            out_srt = os.path.join(tmp, "out.srt")
            with open(w_path, "w", encoding="utf-8") as f:
                json.dump(sample_words, f)
            res = export_srt.export_srt(out_path=out_srt, words_path=w_path)
            self.assertTrue(res["valid"])
            self.assertEqual(res["mergedHyphenFixes"], 1)
            self.assertGreaterEqual(len(res["suspectGapWarnings"]), 1)
            with open(out_srt, encoding="utf-8") as f:
                txt = f.read()
            self.assertEqual(export_srt.validate_srt_text(txt), [])
            for expected in ("AI-controlled", "Tchaikovsky", "OpenBrain", "DeepCent", "METR", "ChatGPT", "ASML", "EUV"):
                self.assertIn(expected, txt, f"Missing expected corrected term: {expected}")
            for line in txt.splitlines():
                if "-->" not in line and not line.strip().isdigit() and line.strip():
                    self.assertLessEqual(len(line), 42, f"SRT line exceeds 42 chars: {line!r}")

            # Beatsheet fallback mode check
            fb_srt = os.path.join(tmp, "fb.srt")
            res_fb = export_srt.export_srt(
                out_path=fb_srt,
                beatsheet_path=os.path.join(REPO_ROOT, "public", "fern_pilot_v2", "fern_beatsheet.json"),
            )
            self.assertTrue(res_fb["valid"])
            self.assertGreaterEqual(res_fb["cueCount"], 10)
            with open(fb_srt, encoding="utf-8") as f:
                self.assertEqual(export_srt.validate_srt_text(f.read()), [])

    def test_17_no_slideshow_and_blend_seam_gates(self) -> None:
        import validate_fern  # noqa: E402

        with tempfile.TemporaryDirectory() as tmp:
            comp_dir = os.path.join(tmp, "comp")
            os.makedirs(comp_dir, exist_ok=True)
            with open(os.path.join(comp_dir, "BadCard.tsx"), "w", encoding="utf-8") as f:
                f.write(
                    'export const Bad = () => <img style={{ mixBlendMode: "multiply", filter: "contrast(1.1)" }} />;\n'
                )
            bs = {
                "projectId": "slideshow_neg",
                "fps": 25,
                "worldBibleRef": "world_bible.json",
                "totalDurationSec": 180.0,
                "sourceVault": ["https://example.com/source"],
                "worldSets": [
                    {
                        "worldSetId": "set_main",
                        "description": "Flat blue blueprint backdrop.",
                        "primaryEngine": "D_diegetic_rig",
                        "lightingMood": "flat",
                        "paletteAccent": "#D98A1E",
                    }
                ],
                "beats": [],
            }
            for i in range(36):
                is_bare = i in (0, 2, 10)
                bs["beats"].append(
                    {
                        "id": f"b{i + 1:03d}",
                        "startSec": float(i * 5),
                        "endSec": float((i + 1) * 5),
                        "narrationQuote": "Autumn 1951 in the Yellow Sea something moved.",
                        "keyNouns": ["sea"],
                        "literalSubject": "Static flat illustration beat.",
                        "visualEngine": "D_diegetic_rig",
                        "worldSetId": "set_main",
                        "kind": "bare_stamp" if is_bare else "diagram_1px",
                        "props": (
                            {"component": "BareStamp"}
                            if is_bare
                            else {"component": "BlueprintSvg", "preset": "brass_cabin"}
                        ),
                        "cameraMove": "Static hold.",
                        "matchCutFromPrev": "MATCH_PREV",
                        "startFramePrompt": None,
                        "endFramePrompt": None,
                        "sfxCue": "NONE",
                        "bannedStockCheck": {
                            "usesGenericStock": False,
                            "verifiedAgainstRejectedList": True,
                            "semanticAlignmentSelfScore": 5,
                            "rationale": "Synthetic negative slideshow test.",
                        },
                    }
                )
            bs_p = os.path.join(tmp, "fern_beatsheet.json")
            with open(bs_p, "w", encoding="utf-8") as f:
                json.dump(bs, f)

            errs, _, stats = validate_fern.check_fern_10video_gates(
                bs, bs_p, strict_fern=True, composition_dir=comp_dir
            )
            joined = "\n".join(errs)
            self.assertIn("Moving video/3D share", joined)
            self.assertIn("Bare text/chapter-title card share", joined)
            self.assertIn("Frame 0 beat 'b001'", joined)
            self.assertIn("Cold Open 0-30s", joined)
            self.assertIn("Repeated SVG/scene preset", joined)
            self.assertIn("[fern10_blend_seam]", joined)
            self.assertFalse(stats["noSlideshow"]["frame0IsMoving"])
            self.assertEqual(stats["noSlideshow"]["repeatedSvgPresets"], {"brass_cabin": 33})

        # Workflow CI must assert post-mux ebur128 true peak <= -1.0 dBTP
        wf_path = os.path.join(REPO_ROOT, ".github", "workflows", "render-1080p.yml")
        with open(wf_path, encoding="utf-8") as f:
            wf_txt = f.read()
        self.assertIn("ebur128=peak=true", wf_txt)
        self.assertIn("tp_val <= -1.0", wf_txt)

    def test_18_threejs_camera_instancing_and_set_repetition_guards(self) -> None:
        # 1) Production Three.js worlds must use frustumCulled={false} + useLayoutEffect on every <instancedMesh>
        for rel_dir in ("src/videos/demara3d", "src/videos/fern_pilot_v2"):
            abs_dir = os.path.join(REPO_ROOT, rel_dir)
            if os.path.isdir(abs_dir):
                inst_errs = lint_instanced_mesh_dir(abs_dir)
                self.assertEqual(inst_errs, [], f"InstancedMesh lint failed for {rel_dir}: {inst_errs}")

        # 2) Positive synthetic clean diorama + curved camera rig must pass with 0 errors
        with tempfile.TemporaryDirectory() as tmp:
            good_dir = os.path.join(tmp, "good_scene")
            os.makedirs(good_dir, exist_ok=True)
            with open(os.path.join(good_dir, "CleanWorld.tsx"), "w", encoding="utf-8") as f:
                f.write(
                    "import React, { useLayoutEffect, useRef } from 'react';\n"
                    "export const CleanWorld = () => {\n"
                    "  const ref = useRef(null);\n"
                    "  useLayoutEffect(() => { /* populate matrices */ }, []);\n"
                    "  return <instancedMesh ref={ref} args={[undefined, undefined, 16]} frustumCulled={false} />;\n"
                    "};\n"
                )
            self.assertEqual(lint_instanced_mesh_dir(good_dir), [])

            clean_cam_src = (
                "const curve = new THREE.CatmullRomCurve3([p0, pMid, p1]);\n"
                "camera.position.copy(curve.getPointAt(e));\n"
                "camera.fov = 38 + Math.sin(t * Math.PI) * -4;\n"
                "camera.updateProjectionMatrix();\n"
            )
            good_bs = {
                "beats": [
                    {
                        "id": f"b{i + 1:03d}",
                        "visualEngine": "D_diegetic_rig" if i % 4 == 3 else "A_threejs",
                        "worldSetId": f"set_{(i // 2) % 6}",
                        "cameraMove": f"arc_orbit_{i:02d}",
                    }
                    for i in range(16)
                ]
            }
            self.assertEqual(
                lint_threejs_camera_and_repetition(good_bs, scene_src_text=clean_cam_src),
                [],
            )

            # 3) Negative synthetic InstancedMesh (missing frustumCulled={false} & only useEffect)
            bad_dir = os.path.join(tmp, "bad_scene")
            os.makedirs(bad_dir, exist_ok=True)
            with open(os.path.join(bad_dir, "BrokenWorld.tsx"), "w", encoding="utf-8") as f:
                f.write(
                    "import React, { useEffect, useRef } from 'react';\n"
                    "export const BrokenWorld = () => {\n"
                    "  const ref = useRef(null);\n"
                    "  useEffect(() => {}, []);\n"
                    "  return <instancedMesh ref={ref} args={[undefined, undefined, 16]} castShadow />;\n"
                    "};\n"
                )
            bad_inst_errs = "\n".join(lint_instanced_mesh_dir(bad_dir))
            self.assertIn("frustumCulled={false}", bad_inst_errs)
            self.assertIn("useLayoutEffect", bad_inst_errs)

            # 4) Negative synthetic beatsheet + robotic lerp shader must trigger all 5 checks
            bad_cam_src = (
                "const e = t * t * (3 - 2 * t);\n"
                "cam.position.lerpVectors(p0, p1, e);\n"
            )
            bad_beats = [
                {
                    "id": f"b{i + 1:03d}",
                    "visualEngine": "A_threejs",
                    "worldSetId": "set_huntsville_prison",
                    "cameraMove": "cam1",
                }
                for i in range(14)
            ]
            bad_beats[-3]["cameraMove"] = "cam7"
            bad_beats[-2]["cameraMove"] = "cam7"
            bad_beats[-1]["cameraMove"] = "cam7"
            bad_errs = "\n".join(
                lint_threejs_camera_and_repetition({"beats": bad_beats}, scene_src_text=bad_cam_src)
            )
            self.assertIn("consecutive same-world", bad_errs)
            self.assertIn("consecutive 3D", bad_errs)
            self.assertIn("camera reuse", bad_errs)
            self.assertIn("outro camera replay", bad_errs)
            self.assertIn("curved camera path", bad_errs)
            self.assertIn("dynamic FOV", bad_errs)

        # 5) Prove real Demara3D defects are caught by the new lint (read-only verification)
        demara_bs_p = os.path.join(REPO_ROOT, "public", "demara", "fern_beatsheet.json")
        demara_sh_p = os.path.join(REPO_ROOT, "src", "videos", "demara3d", "shadersPro.ts")
        if os.path.isfile(demara_bs_p) and os.path.isfile(demara_sh_p):
            with open(demara_bs_p, encoding="utf-8") as f:
                demara_bs = json.load(f)
            with open(demara_sh_p, encoding="utf-8") as f:
                demara_sh = f.read()
            # Map Demara3D's non-editorial beats to A_threejs just like Demara3DDoc.tsx does
            editorial_kinds = {"map_geo", "press_card", "anatomy_plate", "chapter_title", "surgical_ledger", "fact_ledger"}
            remapped = {
                "beats": [
                    {
                        **b,
                        "visualEngine": "D_diegetic_rig" if b.get("kind") in editorial_kinds else "A_threejs",
                    }
                    for b in demara_bs.get("beats", [])
                ]
            }
            d_errs = "\n".join(lint_threejs_camera_and_repetition(remapped, scene_src_text=demara_sh))
            self.assertIn("consecutive same-world", d_errs)
            self.assertIn("consecutive 3D", d_errs)
            self.assertIn("curved camera path", d_errs)
            self.assertIn("dynamic FOV", d_errs)


def lint_instanced_mesh_dir(src_dir: str) -> list[str]:
    """Static guard: every <instancedMesh> needs frustumCulled={false} and useLayoutEffect in its file."""
    errors: list[str] = []
    tag_pat = re.compile(r"<instancedMesh\b[\s\S]*?(?:/?>)", re.MULTILINE)
    for root, _, files in os.walk(src_dir):
        for fn in sorted(files):
            if not fn.endswith(".tsx"):
                continue
            fp = os.path.join(root, fn)
            with open(fp, encoding="utf-8") as f:
                txt = f.read()
            tags = tag_pat.findall(txt)
            if not tags:
                continue
            rel = os.path.relpath(fp, src_dir).replace("\\", "/")
            if "useLayoutEffect" not in txt:
                errors.append(f"{rel}: uses <instancedMesh> without useLayoutEffect (useEffect blanks on frame 0 swangle)")
            for idx, tag in enumerate(tags, 1):
                if not re.search(r"frustumCulled\s*=\s*\{\s*false\s*\}", tag):
                    errors.append(f"{rel}: <instancedMesh> #{idx} missing frustumCulled={{false}}")
    return errors


def lint_threejs_camera_and_repetition(
    beatsheet: dict,
    scene_src_text: str | None = None,
    max_consecutive_same_world: int = 4,
    max_consecutive_3d: int = 12,
    max_preset_reuse_ratio: float = 0.25,
) -> list[str]:
    """Static guard against robotic linear cameras, preset recycling, set fatigue, and outro replays."""
    errors: list[str] = []
    beats = beatsheet.get("beats", [])
    if not beats:
        return errors

    # 1) Max consecutive same-world beats & consecutive pure-3D beats
    cur_world = None
    cur_world_run = 0
    max_world_run = (0, None)
    cur_3d_run = 0
    max_3d_run = 0
    beats_3d = []
    for b in beats:
        wid = b.get("worldSetId")
        eng = b.get("visualEngine")
        if wid and wid == cur_world:
            cur_world_run += 1
        else:
            cur_world = wid
            cur_world_run = 1 if wid else 0
        if cur_world_run > max_world_run[0]:
            max_world_run = (cur_world_run, wid)
        if eng == "A_threejs":
            cur_3d_run += 1
            beats_3d.append(b)
            max_3d_run = max(max_3d_run, cur_3d_run)
        else:
            cur_3d_run = 0

    if max_world_run[0] > max_consecutive_same_world:
        errors.append(
            f"Max consecutive same-world run = {max_world_run[0]} ({max_world_run[1]}) > {max_consecutive_same_world}"
        )
    if max_3d_run > max_consecutive_3d:
        errors.append(f"Max consecutive 3D run = {max_3d_run} > {max_consecutive_3d} (add editorial/archival break)")

    # 2) Camera preset/move reuse ratio across 3D beats
    moves = [
        (b.get("worldSetId") or "", str(b.get("cameraMove") or "").strip())
        for b in beats_3d
        if str(b.get("cameraMove") or "").strip()
    ]
    if len(moves) >= 4:
        unique_moves = len(set(moves))
        reused_beats = len(moves) - unique_moves
        ratio = reused_beats / len(moves)
        if ratio > max_preset_reuse_ratio:
            errors.append(
                f"3D camera reuse ratio = {ratio:.1%} ({reused_beats}/{len(moves)} duplicate) > {max_preset_reuse_ratio:.0%}"
            )

    # 3) Outro duplicate camera replay check (final 3 beats)
    if len(beats_3d) >= 3:
        tail = [
            (b.get("worldSetId") or "", str(b.get("cameraMove") or "").strip())
            for b in beats_3d[-3:]
            if str(b.get("cameraMove") or "").strip()
        ]
        if len(tail) >= 2 and any(tail[i] == tail[i - 1] for i in range(1, len(tail))):
            errors.append(f"Duplicate back-to-back outro camera replay in final 3D beats: {tail}")

    # 4) Camera rig source-code check: reject pure linear smoothstep lerp lacking curves & dynamic FOV
    if scene_src_text is not None:
        has_curve = bool(
            re.search(r"CatmullRomCurve3|QuadraticBezierCurve3|CubicBezierCurve3", scene_src_text)
        )
        has_smoothstep_lerp = (
            ("lerp" in scene_src_text) and bool(re.search(r"3\s*-\s*2\s*\*\s*t|smoothstep", scene_src_text))
        )
        if not has_curve and has_smoothstep_lerp:
            errors.append("Camera rig lacks curved camera path (CatmullRomCurve3/Bezier) and relies on linear smoothstep lerp")
        if not re.search(r"\bfov\b", scene_src_text, re.IGNORECASE):
            errors.append("Camera rig lacks dynamic FOV adjustment (no 'fov' reference found)")

    return errors


if __name__ == "__main__":
    unittest.main(verbosity=2)

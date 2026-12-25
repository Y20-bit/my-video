#!/usr/bin/env python3
"""
Deterministic regression & boundary tests for scripts/doc_pipeline/ and KnightCapitalDoc contracts.
Run: python scripts/doc_pipeline/test_pipeline.py
"""

import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
import wave
import numpy as np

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


if __name__ == "__main__":
    unittest.main(verbosity=2)

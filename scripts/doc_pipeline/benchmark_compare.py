"""Automated benchmark comparator against Dhruv Rathee's 10-video empirical envelope (2026 Cinema Standard).

Usage:
  python scripts/doc_pipeline/benchmark_compare.py --video E:\\documentry\\Ai2027Doc_v7_final.mp4
  python scripts/doc_pipeline/benchmark_compare.py --metrics-json E:\\documentry\\_dhruv_10_study\\packs\\V6\\metrics.json
"""
import argparse, json, math, os, re, shutil, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image

# Derived directly from Dhruv Rathee 10-video study (R01-R05 Dec 2026 + T04 Jan 2026 cinema envelope + T03/T01-T05)
GATES = [
    ("cold_0_60_cuts",            ">=", 22,    "22-28 (med 24)", "Cold open 0-60s cuts"),
    ("hook2_60_180_cuts_per_min", ">=", 20.0,  "18-30.5 (med 21)", "Hook2 60-180s cuts/min"),
    ("body_cuts_per_min",         ">=", 16.0,  "14.6-22.8 (med 19.6)", "Body cuts/min"),
    ("min_2m_bucket_cpm",         ">=", 14.0,  "no dead <14 cpm valleys", "Slowest 2-min bucket"),
    ("outro_60s_cuts",            ">=", 20,    "16-26 (med 22.5)", "Outro final 60s cuts"),
    ("asl_mean_sec",              "<=", 3.35,  "2.60-3.59 (med 3.20)", "ASL mean (s)"),
    ("asl_median_sec",            "<=", 2.30,  "1.73-2.16 (med 1.85)", "ASL median (s)"),
    ("pct_shots_le_4s",           ">=", 70.0,  "70.9-80.8%", "% shots <= 4s"),
    ("pct_shots_gt_8s",           "<=", 9.0,   "3.5-12.0%", "% shots > 8s"),
    ("motion_diff_median",        "range", (0.025, 0.075), "0.029-0.065 (calm cards!)", "Motion diff median (0.5s)"),
    ("lufs",                      "range", (-16.2, -13.8), "-14.4 to -17.0 LUFS", "Integrated LUFS"),
    ("lra",                       ">=", 4.5,   "4.3-5.8 (target 4.8-7.0)", "Loudness Range (LRA LU)"),
    ("true_peak_db",              "<=", -1.0,  "<=-1.0 dBTP (beat Dhruv clip!)", "True Peak (dBTP)"),
    ("active_density_pct",        "range", (72.0, 86.0), "77.4-88.6% (room to breathe)", "Active audio % (>-30dB)"),
    ("longest_pause_sec",         ">=", 0.45,  "0.47-1.18s pockets", "Longest pause (s)"),
    ("bass_impacts_per_min_5m",   ">=", 2.2,   "1.8-5.6 (med 2.4)", "Bass impacts/min (0-5m)"),
]


def measure_video(src: str) -> dict:
    pr = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height:format=duration", "-of", "json", src
    ], text=True)
    info = json.loads(pr)
    dur = float(info["format"]["duration"])

    # Fast 10fps 160px scene cut detection (catches every cut >= 0.35s)
    r = subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "info", "-threads", "0", "-i", src,
        "-vf", "fps=10,scale=160:-2,select='gt(scene,0.26)',showinfo",
        "-an", "-f", "null", "-"
    ], capture_output=True, text=True, timeout=900)
    cuts = []
    for m in re.finditer(r"pts_time:([0-9.]+)", r.stderr):
        t = float(m.group(1))
        if not cuts or t - cuts[-1] >= 0.35:
            cuts.append(round(t, 2))

    cold_cuts = [t for t in cuts if t < 60.0]
    sec2_cuts = [t for t in cuts if 60.0 <= t < 180.0]
    body_cuts = [t for t in cuts if 180.0 <= t < max(181.0, dur - 60.0)]
    end_cuts = [t for t in cuts if t >= max(0.0, dur - 60.0)]
    gaps = [cuts[i] - cuts[i - 1] for i in range(1, len(cuts))]
    buckets = []
    for bs in range(0, int(dur), 120):
        be = min(dur, bs + 120)
        if be - bs < 45:
            continue
        c_cnt = sum(1 for t in cuts if bs <= t < be)
        buckets.append({"start_s": bs, "cuts_per_min": round(c_cnt / ((be - bs) / 60.0), 1)})

    # Motion diff across 24 0.5s pairs
    tmp = tempfile.mkdtemp(prefix="bench_mot_")
    diffs = []
    try:
        step = max(4.0, (dur - 6.0) / 24)
        a = os.path.join(tmp, "a.jpg")
        b = os.path.join(tmp, "b.jpg")
        for i in range(24):
            t0 = 2.0 + i * step
            t1 = min(dur - 0.5, t0 + 0.5)
            for tp, fp in [(t0, a), (t1, b)]:
                subprocess.run([
                    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-ss", f"{tp:.2f}", "-i", src, "-frames:v", "1",
                    "-vf", "scale=160:90", "-update", "1", "-q:v", "5", fp
                ], timeout=20)
            if os.path.exists(a) and os.path.exists(b):
                aa = np.asarray(Image.open(a).convert("RGB"), dtype=np.float32) / 255.0
                bb = np.asarray(Image.open(b).convert("RGB"), dtype=np.float32) / 255.0
                diffs.append(float(np.mean(np.abs(aa - bb))))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # Audio loudness + silences + DSP
    eb = subprocess.run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", src,
        "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"
    ], capture_output=True, text=True, timeout=240)

    def grab(pat):
        ms = re.findall(pat, eb.stderr)
        return float(ms[-1]) if ms else None

    lufs = grab(r"I:\s*(-?[0-9.]+)\s*LUFS")
    lra = grab(r"LRA:\s*(-?[0-9.]+)\s*LU")
    tp = grab(r"Peak:\s*(-?[0-9.]+)\s*dBFS")

    sd = subprocess.run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", src,
        "-vn", "-af", "silencedetect=noise=-34dB:d=0.25", "-f", "null", "-"
    ], capture_output=True, text=True, timeout=240)
    sil_durs = [float(x) for x in re.findall(r"silence_duration:\s*([0-9.]+)", sd.stderr)]

    tmp_wav = os.path.join(tempfile.gettempdir(), f"bench_{os.getpid()}.wav")
    active_pct, trans_pm, bass_pm = 0.0, 0.0, 0.0
    try:
        subprocess.run([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", src, "-vn", "-ac", "1", "-ar", "16000", "-f", "wav", tmp_wav
        ], timeout=180)
        if os.path.exists(tmp_wav):
            with wave.open(tmp_wav, "rb") as w:
                raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
            hop = 800
            n_fr = len(raw) // hop
            frames = raw[:n_fr * hop].reshape(n_fr, hop)
            rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
            db = 20.0 * np.log10(rms)
            active_pct = round(100.0 * float(np.mean(db > -30.0)), 1)
            delta = np.diff(db)
            peaks, last = [], -10
            for i, dv in enumerate(delta):
                if dv > 8.5 and db[i + 1] > -24.0 and i - last >= 6:
                    peaks.append((i + 1) * 0.05)
                    last = i
            trans_pm = round(len(peaks) / max(0.5, dur / 60.0), 1)
            lpf = np.convolve(raw[:min(len(raw), 16000 * 300)], np.ones(64) / 64, mode="valid")
            lf_n = len(lpf) // hop
            if lf_n > 10:
                lrms = np.sqrt(np.mean(lpf[:lf_n * hop].reshape(lf_n, hop) ** 2, axis=1) + 1e-12)
                ldb = 20.0 * np.log10(lrms)
                ldelta = np.diff(ldb)
                bpeaks, blast = 0, -20
                for i, dv in enumerate(ldelta):
                    if dv > 9.0 and ldb[i + 1] > -22.0 and i - blast >= 12:
                        bpeaks += 1
                        blast = i
                bass_pm = round(bpeaks / max(0.5, (lf_n * 0.05) / 60.0), 1)
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)

    return {
        "title": os.path.basename(src),
        "duration_sec": round(dur, 1),
        "total_cuts": len(cuts),
        "cold_0_60_cuts": len(cold_cuts),
        "hook2_60_180_cuts_per_min": round(len(sec2_cuts) / 2.0, 1),
        "body_cuts_per_min": round(len(body_cuts) / max(0.5, (dur - 240.0) / 60.0), 1),
        "outro_60s_cuts": len(end_cuts),
        "asl_mean_sec": round(dur / max(1, len(cuts)), 2),
        "asl_median_sec": round(float(np.median(gaps)), 2) if gaps else 0.0,
        "pct_shots_le_4s": round(100.0 * sum(1 for g in gaps if g <= 4.0) / max(1, len(gaps)), 1),
        "pct_shots_gt_8s": round(100.0 * sum(1 for g in gaps if g > 8.0) / max(1, len(gaps)), 1),
        "pacing_2m_buckets": buckets,
        "motion_diff_mean": round(float(np.mean(diffs)) if diffs else 0.0, 4),
        "motion_diff_median": round(float(np.median(diffs)) if diffs else 0.0, 4),
        "audio": {
            "lufs": lufs, "lra": lra, "true_peak_db": tp,
            "active_density_pct": active_pct,
            "pauses_gt_250ms": len(sil_durs),
            "longest_pause_sec": round(max(sil_durs), 2) if sil_durs else 0.0,
            "sfx_transients_per_min": trans_pm,
            "bass_impacts_per_min_first5m": bass_pm,
        },
    }


def flatten(m: dict) -> dict:
    a = m["audio"]
    buckets = m.get("pacing_2m_buckets") or []
    min_b = min((b["cuts_per_min"] for b in buckets), default=m["body_cuts_per_min"])
    return {
        "cold_0_60_cuts": m["cold_0_60_cuts"],
        "hook2_60_180_cuts_per_min": m["hook2_60_180_cuts_per_min"],
        "body_cuts_per_min": m["body_cuts_per_min"],
        "min_2m_bucket_cpm": min_b,
        "outro_60s_cuts": m["outro_60s_cuts"],
        "asl_mean_sec": m["asl_mean_sec"],
        "asl_median_sec": m["asl_median_sec"],
        "pct_shots_le_4s": m["pct_shots_le_4s"],
        "pct_shots_gt_8s": m["pct_shots_gt_8s"],
        "motion_diff_median": m["motion_diff_median"],
        "lufs": a["lufs"],
        "lra": a["lra"],
        "true_peak_db": a["true_peak_db"],
        "active_density_pct": a["active_density_pct"],
        "longest_pause_sec": a["longest_pause_sec"],
        "bass_impacts_per_min_5m": a["bass_impacts_per_min_first5m"],
    }


def check_gate(val, op, target):
    if val is None:
        return False
    if op == ">=":
        return val >= target
    if op == "<=":
        return val <= target
    if op == "range":
        return target[0] <= val <= target[1]
    return False


def main():
    ap = argparse.ArgumentParser(description="Compare a rendered documentary MP4 against Dhruv Rathee's 10-video empirical envelope.")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--video", help="Path to MP4 file to measure directly.")
    g.add_argument("--metrics-json", help="Path to pre-measured metrics.json.")
    ap.add_argument("--out-json", help="Optional path to save full comparison JSON.")
    ap.add_argument("--strict", action="store_true", help="Exit code 1 if any gate fails.")
    args = ap.parse_args()

    m = measure_video(args.video) if args.video else json.load(open(args.metrics_json, encoding="utf-8"))
    flat = flatten(m)
    passed = 0
    results = []
    print(f"\n=== DHRUV 10-VIDEO BENCHMARK REPORT: {m.get('title', '?')} ({m.get('duration_sec', 0)}s) ===")
    print(f"{'Metric':28s} | {'Actual':>8s} | {'Gate':>14s} | {'Status':6s} | Dhruv 2026 Ref")
    print("-" * 96)
    for key, op, target, ref, label in GATES:
        val = flat.get(key)
        ok = check_gate(val, op, target)
        passed += int(ok)
        tgt_s = f"[{target[0]}, {target[1]}]" if op == "range" else f"{op} {target}"
        status = "PASS" if ok else "FAIL"
        print(f"{label:28s} | {str(val):>8s} | {tgt_s:>14s} | {status:6s} | {ref}")
        results.append({"metric": key, "label": label, "actual": val, "gate": tgt_s, "pass": ok, "ref": ref})
    total = len(GATES)
    pct = round(100.0 * passed / total, 1)
    print("-" * 96)
    print(f"SCORE: {passed}/{total} gates passed ({pct}%)\n")

    if args.out_json:
        json.dump({"source": m.get("title"), "score": f"{passed}/{total}", "pct": pct, "metrics": m, "gates": results}, open(args.out_json, "w", encoding="utf-8"), indent=2)
    if args.strict and passed < total:
        sys.exit(1)


if __name__ == "__main__":
    main()

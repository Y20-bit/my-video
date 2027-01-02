"""Standalone 6-Cut x 2.5s = 15s LIVING Image-to-3D Three.js Cinema Renderer.

Showcases BOTH bold high-retention camera motion AND live moving elements:
  - Shot 1 (0.0-2.5s): Wide Sickbay — bold forward 3D dolly + live sea/fog porthole + daylight sweep
  - Shot 2 (2.5-5.0s): Low Mayo Tray — fast diagonal glide + animated steel scalpel specular glint
  - Shot 3 (5.0-7.5s): Human Surgeons Working — bold 3D push-in + rising antiseptic mist + ship-roll light
  - Shot 4 (7.5-10.0s): Overhead Dome Crane — dramatic downward crane drop + volumetric haze cone
  - Shot 5 (10.0-12.5s): IV Bottle & Porthole — falling IV drip droplet + meniscus ripple + live rolling sea
  - Shot 6 (12.5-15.0s): Reverse Watertight Door — pull-back reveal + flickering amber sconce + corridor mist
"""
from __future__ import annotations

import functools
import http.server
import json
import pathlib
import re
import shutil
import subprocess
import threading
import time
import urllib.request
import wave

import cv2
import numpy as np
import torch
from PIL import Image
from playwright.sync_api import sync_playwright
from scipy.signal import butter, sosfilt
from transformers import pipeline

ROOT = pathlib.Path(__file__).resolve().parents[2]
SHOTS_SRC = ROOT / "public" / "demara_v6" / "shots"
HTML_SRC = ROOT / "scripts" / "demara_v6" / "scene_multicut_6.html"
OUT_DIR = ROOT / "out" / "demara_v6_living"
WORK_DIR = OUT_DIR / "_work"
SCENE_DIR = WORK_DIR / "scene"

W, H, FPS, TOTAL_FRAMES = 1920, 1080, 25, 375
DUR_SEC = TOTAL_FRAMES / FPS

# Exact 6-shot high-retention 2.5s edit spec (bold CatmullRomCurve3 paths + live FX!)
SHOT_SPECS = [
    {
        "id": "s01", "file": "shot_01.jpg", "fx_type": 0, "ease": "in",
        "cam_p0": [-0.14, 0.04, 0.05], "cam_p1": [0.10, 0.00, -0.22], "cam_p2": [0.22, -0.04, -0.44],
        "tgt_p0": [-0.04, 0.00, -3.2], "tgt_p1": [0.02, -0.02, -3.3], "tgt_p2": [0.06, -0.04, -3.4],
        "fov_delta": -3.5, "roll_deg": 0.9,
        "port_uv": [0.885, 0.345], "port_r": [0.045, 0.110],
    },
    {
        "id": "s02", "file": "shot_02.jpg", "fx_type": 1, "ease": "out",
        "cam_p0": [-0.18, 0.02, -0.04], "cam_p1": [0.02, -0.02, -0.24], "cam_p2": [0.18, -0.05, -0.40],
        "tgt_p0": [-0.06, -0.06, -2.5], "tgt_p1": [0.04, -0.08, -2.7], "tgt_p2": [0.12, -0.05, -2.9],
        "fov_delta": -3.0, "roll_deg": 0.65,
    },
    {
        "id": "s03", "file": "shot_06_humans.jpg", "fx_type": 2, "ease": "mid",
        "cam_p0": [-0.15, 0.03, 0.02], "cam_p1": [0.00, 0.01, -0.22], "cam_p2": [0.14, -0.03, -0.42],
        "tgt_p0": [0.00, -0.02, -2.9], "tgt_p1": [0.02, -0.01, -3.0], "tgt_p2": [0.04, 0.00, -3.1],
        "fov_delta": -4.0, "roll_deg": 0.75,
    },
    {
        "id": "s04", "file": "shot_03.jpg", "fx_type": 3, "ease": "in",
        "cam_p0": [-0.06, 0.08, 0.06], "cam_p1": [0.04, -0.04, -0.28], "cam_p2": [0.14, -0.14, -0.60],
        "tgt_p0": [0.00, -0.02, -3.1], "tgt_p1": [0.02, -0.08, -3.2], "tgt_p2": [0.05, -0.12, -3.3],
        "fov_delta": -4.5, "roll_deg": 0.95,
    },
    {
        "id": "s05", "file": "shot_04.jpg", "fx_type": 4, "ease": "out",
        "cam_p0": [-0.10, 0.01, -0.02], "cam_p1": [0.02, -0.01, -0.22], "cam_p2": [0.12, -0.02, -0.40],
        "tgt_p0": [0.04, 0.00, -2.6], "tgt_p1": [0.06, -0.02, -2.7], "tgt_p2": [0.02, -0.02, -2.8],
        "fov_delta": -3.2, "roll_deg": 0.70,
        "port_uv": [0.818, 0.355], "port_r": [0.092, 0.215],
    },
    {
        "id": "s06", "file": "shot_05.jpg", "fx_type": 5, "ease": "mid",
        "cam_p0": [0.12, -0.04, -0.46], "cam_p1": [0.00, -0.01, -0.22], "cam_p2": [-0.14, 0.03, 0.02],
        "tgt_p0": [0.04, -0.01, -3.2], "tgt_p1": [0.00, 0.00, -3.2], "tgt_p2": [-0.04, 0.01, -3.2],
        "fov_delta": 3.8, "roll_deg": 0.85,
    },
]


def ensure_three_js() -> None:
    dst = SCENE_DIR / "three.module.min.js"
    if not dst.exists():
        urllib.request.urlretrieve(
            "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js",
            str(dst),
        )


def build_all_depths() -> dict:
    shutil.copy2(HTML_SRC, SCENE_DIR / "index.html")
    device = 0 if torch.cuda.is_available() else -1
    model_id = "depth-anything/Depth-Anything-V2-Large-hf" if device == 0 else "depth-anything/Depth-Anything-V2-Base-hf"
    print(f"Loading depth model {model_id}...")
    pipe = pipeline("depth-estimation", model=model_id, device=device)

    manifest_shots = []
    dw, dh = 512, 288
    for spec in SHOT_SPECS:
        src = SHOTS_SRC / spec["file"]
        assert src.exists(), f"Missing shot image: {src}"
        sdir = SCENE_DIR / spec["id"]
        sdir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, sdir / "reference.jpg")

        bgr = cv2.imread(str(src))
        h_i, w_i = bgr.shape[:2]
        t0 = time.time()
        pred = pipe(Image.open(src).convert("RGB"))
        raw_d = np.array(pred["predicted_depth"], dtype=np.float32)
        if raw_d.shape != (h_i, w_i):
            raw_d = cv2.resize(raw_d, (w_i, h_i), interpolation=cv2.INTER_CUBIC)
        lo, hi = np.percentile(raw_d, 1.0), np.percentile(raw_d, 99.5)
        disp = np.clip((raw_d - lo) / max(1e-5, hi - lo), 0.0, 1.0).astype(np.float32)
        disp = cv2.bilateralFilter(disp, d=11, sigmaColor=0.06, sigmaSpace=11)

        z_near, z_far = 1.65, 5.40
        z_m = (1.0 / ((1.0 / z_far) + disp * ((1.0 / z_near) - (1.0 / z_far)))).astype(np.float32)
        gx = cv2.Sobel(z_m, cv2.CV_32F, 1, 0, ksize=3)
        gy = cv2.Sobel(z_m, cv2.CV_32F, 0, 1, ksize=3)
        grad = np.sqrt(gx * gx + gy * gy)
        cliff = (grad > 0.56).astype(np.uint8) * 255
        cliff_dil = cv2.dilate(cliff, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)), iterations=1)

        bg = cv2.inpaint(bgr, cliff_dil, inpaintRadius=13, flags=cv2.INPAINT_TELEA)
        cv2.imwrite(str(sdir / "bg_inpainted.jpg"), bg, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        bg_z = cv2.GaussianBlur(cv2.dilate(z_m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)), iterations=1), (11, 11), 0)
        alpha = cv2.GaussianBlur(np.where(cliff > 0, 0.0, 255.0).astype(np.uint8), (3, 3), 0)
        cv2.imwrite(str(sdir / "edge_alpha.png"), alpha)
        cv2.resize(z_m, (dw, dh), interpolation=cv2.INTER_LINEAR).astype(np.float32).tofile(sdir / "depth_f32.bin")
        cv2.resize(bg_z, (dw, dh), interpolation=cv2.INTER_LINEAR).astype(np.float32).tofile(sdir / "bg_depth_f32.bin")

        gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
        roi = gray[int(0.03 * h_i):int(0.38 * h_i), int(0.22 * w_i):int(0.75 * w_i)]
        ys, xs = np.where(roi >= np.percentile(roi, 96.5))
        lamp_uv = [round((int(0.22 * w_i) + float(xs.mean())) / w_i, 4), round((int(0.03 * h_i) + float(ys.mean())) / h_i, 4)]

        entry = {**spec, "depth_w": dw, "depth_h": dh, "lamp_uv": lamp_uv}
        manifest_shots.append(entry)
        print(f"  {spec['id']} ({spec['file']}) depth done in {time.time() - t0:.1f}s lamp={lamp_uv}")

    manifest = {"shots": manifest_shots}
    (SCENE_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def render_video_and_sheet() -> pathlib.Path:
    silent_mp4 = WORK_DIR / "video_silent.mp4"
    frames_keep = WORK_DIR / "keep"
    frames_keep.mkdir(parents=True, exist_ok=True)
    port = 8766
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(SCENE_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

    t0 = time.time()
    ff = subprocess.Popen(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-r", str(FPS), "-i", "-",
            "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p",
            str(silent_mp4),
        ],
        stdin=subprocess.PIPE,
    )
    assert ff.stdin is not None
    # Grab middle of every single 2.5s shot (6 tiles = 3x2 proof sheet!)
    pick_frames = {30: "s01", 93: "s02", 155: "s03_humans", 218: "s04_crane", 280: "s05_iv", 342: "s06_door"}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--no-sandbox"],
        )
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.on("pageerror", lambda err: print("PAGE ERROR:", err))
        page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
        page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=120000)

        for f in range(TOTAL_FRAMES):
            page.evaluate(f"window.renderFrame({f})")
            jpg = page.screenshot(type="jpeg", quality=93, full_page=False)
            ff.stdin.write(jpg)
            if f in pick_frames:
                (frames_keep / f"{pick_frames[f]}.jpg").write_bytes(jpg)
            if (f + 1) % 75 == 0 or f == 0:
                print(f"  rendered {f + 1:3d}/{TOTAL_FRAMES} ({time.time() - t0:.1f}s)")
        browser.close()

    ff.stdin.close()
    assert ff.wait() == 0
    httpd.shutdown()

    tiles = []
    for key, lbl in [
        ("s01", "1. WIDE (SEA + DAYLIGHT SWEEP)"),
        ("s02", "2. SCALPEL TRAY (GLINT SWEEP)"),
        ("s03_humans", "3. HUMAN SURGEONS (STEAM + ROLL)"),
        ("s04_crane", "4. DOME CRANE DROP (HAZE)"),
        ("s05_iv", "5. IV DRIP + LIVE SEA PORTHOLE"),
        ("s06_door", "6. REVERSE DOOR (SCONCE FLICKER)"),
    ]:
        im = cv2.resize(cv2.imread(str(frames_keep / f"{key}.jpg")), (640, 360))
        cv2.rectangle(im, (8, 8), (470, 38), (10, 14, 20), -1)
        cv2.putText(im, lbl, (16, 29), cv2.FONT_HERSHEY_SIMPLEX, 0.56, (240, 244, 248), 1, cv2.LINE_AA)
        tiles.append(im)
    sheet = np.vstack([np.hstack(tiles[:3]), np.hstack(tiles[3:])])
    cv2.imwrite(str(OUT_DIR / "living_6cuts_sheet.jpg"), sheet, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    return silent_mp4


def synthesize_audio_and_mux(silent_mp4: pathlib.Path) -> None:
    sr = 48000
    n = int(sr * DUR_SEC)
    t = np.arange(n, dtype=np.float64) / sr
    rng = np.random.default_rng(1951)

    # Continuous warm ship-hull ventilation hum + subtle muffled ocean behind steel
    hum = sosfilt(butter(2, 34.0 / (sr * 0.5), btype="highpass", output="sos"),
                  sosfilt(butter(2, 185.0 / (sr * 0.5), btype="lowpass", output="sos"), rng.standard_normal((n, 2)), axis=0), axis=0) * 0.36
    ocean = sosfilt(butter(2, 260.0 / (sr * 0.5), btype="lowpass", output="sos"), rng.standard_normal((n, 2)), axis=0)
    ocean *= (0.14 + 0.10 * np.sin(2 * np.pi * 0.21 * t))[:, None]

    # Deep emotional Scott-Buckley-style cello/pad chord progression across the 6 cuts
    pad = np.zeros((n, 2), dtype=np.float64)
    for freq, amp, det in [(73.42, 0.22, 0.14), (110.0, 0.16, -0.18), (130.81, 0.10, 0.16), (174.61, 0.06, -0.12)]:
        pad[:, 0] += amp * np.sin(2 * np.pi * (freq + det) * t) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.15 * t + freq))
        pad[:, 1] += amp * np.sin(2 * np.pi * (freq - det) * t) * (0.8 + 0.2 * np.cos(2 * np.pi * 0.13 * t + freq))
    pad = sosfilt(butter(2, 460.0 / (sr * 0.5), btype="lowpass", output="sos"), pad, axis=0)

    # Subtle soft organic low-air breath swells right across cuts (zero meme booms!)
    cut_air = np.zeros((n, 2), dtype=np.float64)
    air_n = int(0.45 * sr)
    win = np.sin(np.linspace(0.0, np.pi, air_n)) ** 2.0
    for c_sec in (2.5, 5.0, 7.5, 10.0, 12.5):
        i0 = int((c_sec - 0.18) * sr)
        i1 = min(n, i0 + air_n)
        burst = sosfilt(butter(2, [110.0 / (sr * 0.5), 720.0 / (sr * 0.5)], btype="bandpass", output="sos"), rng.standard_normal((i1 - i0, 2)), axis=0)
        cut_air[i0:i1] += burst * win[:i1 - i0, None] * 0.12

    swell = 0.55 + 0.45 * np.sin(np.pi * np.clip(t / DUR_SEC, 0.0, 1.0))
    audio = hum * 0.34 + ocean * 0.28 + pad * swell[:, None] * 0.30 + cut_air
    audio *= (np.minimum(1.0, t / 0.8) * np.minimum(1.0, (DUR_SEC - t) / 1.4))[:, None]
    pk = float(np.max(np.abs(audio))) + 1e-12
    audio = np.clip(audio * (0.45 / pk), -0.95, 0.95)

    wav = WORK_DIR / "living_15s.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((audio * 32767.0).astype(np.int16).tobytes())

    out_mp4 = OUT_DIR / "Demara_Sickbay_Living6Cuts_15s.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(silent_mp4), "-i", str(wav),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart",
        str(out_mp4),
    ], check=True)
    print(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration", "-of", "default=nw=1", str(out_mp4)], text=True))
    eb = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(out_mp4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    tail = (eb.stderr or eb.stdout).rsplit("Summary:", 1)[-1]
    print(tail)
    tp = float(re.search(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", tail).group(1))
    assert tp <= -1.0, f"TP {tp} > -1.0"
    print(f"FINAL READY: {out_mp4} ({out_mp4.stat().st_size / 1e6:.2f} MB)")


def main() -> None:
    if WORK_DIR.exists(): shutil.rmtree(WORK_DIR)
    SCENE_DIR.mkdir(parents=True, exist_ok=True)
    ensure_three_js()
    build_all_depths()
    silent = render_video_and_sheet()
    synthesize_audio_and_mux(silent)
    shutil.rmtree(WORK_DIR, ignore_errors=True)


if __name__ == "__main__":
    main()

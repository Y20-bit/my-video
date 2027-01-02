"""Standalone Image-to-3D Three.js 15s Cinema Renderer (GitHub Actions / Local / Colab).

Pipeline:
  1. Load clean watermark-free reference photo (`public/demara_v6/sickbay_reference_1951.jpg`).
  2. Estimate crisp monocular depth with Depth Anything V2 Base (falls back to Small if needed).
  3. Apply edge-preserving bilateral smoothing + 2-layer disocclusion inpainting so sideways
     3D camera glides show clean wall/tile behind foreground edges (zero rubber streaks!).
  4. Render 375 frames (15.0s @ 25fps, 1920x1080) of perspective-unprojected Three.js 3D world
     with live 3D volumetric surgical dome & porthole cones, 350 3D dust motes, gentle ballast
     flicker, ship-at-sea roll, and a smooth CatmullRomCurve3 cinema arc (zero hard zoom-in!).
  5. Synthesize subtle AUDIO_FIXED-style warm hull hum + deep cello/pad swell and mux final MP4.
  6. Save proof_ref_vs_3d.jpg + depth_preview.jpg and print pixel MAE at t=0.0s.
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
REF_IMG = ROOT / "public" / "demara_v6" / "sickbay_reference_1951.jpg"
HTML_SRC = ROOT / "scripts" / "demara_v6" / "scene_imageto3d.html"
OUT_DIR = ROOT / "out" / "demara_v6"
WORK_DIR = OUT_DIR / "_work"
SCENE_DIR = WORK_DIR / "scene"
FRAMES_DIR = WORK_DIR / "frames"

W, H, FPS, TOTAL_FRAMES = 1920, 1080, 25, 375
DUR_SEC = TOTAL_FRAMES / FPS


def ensure_three_js() -> None:
    dst = SCENE_DIR / "three.module.min.js"
    if dst.exists() and dst.stat().st_size > 100_000:
        return
    print("Downloading three@0.160.0 single-file module...")
    urllib.request.urlretrieve(
        "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js",
        str(dst),
    )


def build_depth_layers() -> dict:
    ref_bgr = cv2.imread(str(REF_IMG))
    assert ref_bgr is not None, f"Failed to read {REF_IMG}"
    h_img, w_img = ref_bgr.shape[:2]
    shutil.copy2(REF_IMG, SCENE_DIR / "reference.jpg")
    shutil.copy2(HTML_SRC, SCENE_DIR / "index.html")
    pil_img = Image.open(REF_IMG).convert("RGB")

    device = 0 if torch.cuda.is_available() else -1
    print(f"Estimating depth on {'CUDA GPU' if device == 0 else 'CPU'}...")
    t0 = time.time()
    # Base on CPU keeps runtime snappy (~15-35s on GH runner) while preserving sharp tile/prop planes
    model_order = (
        ["depth-anything/Depth-Anything-V2-Large-hf", "depth-anything/Depth-Anything-V2-Base-hf"]
        if device == 0
        else ["depth-anything/Depth-Anything-V2-Base-hf", "depth-anything/Depth-Anything-V2-Small-hf"]
    )
    pipe = None
    used_model = ""
    for mid in model_order:
        try:
            pipe = pipeline("depth-estimation", model=mid, device=device)
            used_model = mid
            break
        except Exception as exc:
            print(f"  Model {mid} failed ({exc}); trying fallback...")
    assert pipe is not None, "No depth model could load"
    pred = pipe(pil_img)
    print(f"Depth complete with {used_model} in {time.time() - t0:.1f}s")

    raw_d = np.array(pred["predicted_depth"], dtype=np.float32)
    if raw_d.shape != (h_img, w_img):
        raw_d = cv2.resize(raw_d, (w_img, h_img), interpolation=cv2.INTER_CUBIC)

    lo, hi = np.percentile(raw_d, 1.0), np.percentile(raw_d, 99.5)
    disp = np.clip((raw_d - lo) / max(1e-5, hi - lo), 0.0, 1.0).astype(np.float32)
    disp_smooth = cv2.bilateralFilter(disp, d=11, sigmaColor=0.06, sigmaSpace=11)

    z_near, z_far = 1.65, 5.40
    inv_near, inv_far = 1.0 / z_near, 1.0 / z_far
    z_m = (1.0 / (inv_far + disp_smooth * (inv_near - inv_far))).astype(np.float32)

    gx = cv2.Sobel(z_m, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(z_m, cv2.CV_32F, 0, 1, ksize=3)
    grad = np.sqrt(gx * gx + gy * gy)
    cliff = (grad > 0.58).astype(np.uint8) * 255
    cliff_dil = cv2.dilate(cliff, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)), iterations=1)

    bg_inpainted = cv2.inpaint(ref_bgr, cliff_dil, inpaintRadius=13, flags=cv2.INPAINT_TELEA)
    cv2.imwrite(str(SCENE_DIR / "bg_inpainted.jpg"), bg_inpainted, [int(cv2.IMWRITE_JPEG_QUALITY), 95])

    bg_z = cv2.dilate(z_m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)), iterations=1)
    bg_z = cv2.GaussianBlur(bg_z, (11, 11), 0)

    edge_alpha = np.where(cliff > 0, 0.0, 255.0).astype(np.uint8)
    edge_alpha = cv2.GaussianBlur(edge_alpha, (3, 3), 0)
    cv2.imwrite(str(SCENE_DIR / "edge_alpha.png"), edge_alpha)

    dw, dh = 512, 288
    cv2.resize(z_m, (dw, dh), interpolation=cv2.INTER_LINEAR).astype(np.float32).tofile(SCENE_DIR / "depth_f32.bin")
    cv2.resize(bg_z, (dw, dh), interpolation=cv2.INTER_LINEAR).astype(np.float32).tofile(SCENE_DIR / "bg_depth_f32.bin")

    gray = cv2.cvtColor(ref_bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)

    def find_hotspot(y0f: float, y1f: float, x0f: float, x1f: float) -> list[float]:
        y0, y1 = int(y0f * h_img), int(y1f * h_img)
        x0, x1 = int(x0f * w_img), int(x1f * w_img)
        roi = gray[y0:y1, x0:x1]
        thr = np.percentile(roi, 96.5)
        ys, xs = np.where(roi >= thr)
        return [round((x0 + float(xs.mean())) / w_img, 4), round((y0 + float(ys.mean())) / h_img, 4)]

    lamp_uv = find_hotspot(0.05, 0.34, 0.32, 0.65)
    port_uv = find_hotspot(0.20, 0.55, 0.78, 0.98)
    meta = {
        "model": used_model,
        "depth_w": dw,
        "depth_h": dh,
        "lamp_uv": lamp_uv,
        "porthole_uv": port_uv,
        "z_near": z_near,
        "z_far": z_far,
    }
    (SCENE_DIR / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    vis = cv2.applyColorMap((disp_smooth * 255).astype(np.uint8), cv2.COLORMAP_INFERNO)
    cv2.circle(vis, (int(lamp_uv[0] * w_img), int(lamp_uv[1] * h_img)), 14, (0, 255, 255), 3)
    cv2.circle(vis, (int(port_uv[0] * w_img), int(port_uv[1] * h_img)), 14, (255, 255, 0), 3)
    cv2.imwrite(str(OUT_DIR / "depth_preview.jpg"), vis, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    print("META:", json.dumps(meta))
    return meta


def render_frames_and_proof() -> pathlib.Path:
    silent_mp4 = WORK_DIR / "video_silent.mp4"
    port = 8765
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

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
                "--enable-unsafe-swiftshader",
                "--no-sandbox",
            ],
        )
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.on("pageerror", lambda err: print("PAGE ERROR:", err))
        page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
        page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=60000)

        proof_ids = {0, 125, 250, 360}
        for f in range(TOTAL_FRAMES):
            page.evaluate(f"window.renderFrame({f})")
            jpg = page.screenshot(type="jpeg", quality=94, full_page=False)
            ff.stdin.write(jpg)
            if f in proof_ids:
                (FRAMES_DIR / f"f{f:03d}.jpg").write_bytes(jpg)
            if (f + 1) % 75 == 0 or f == 0:
                print(f"  rendered {f + 1:3d}/{TOTAL_FRAMES} ({time.time() - t0:.1f}s)")
        browser.close()

    ff.stdin.close()
    rc = ff.wait()
    httpd.shutdown()
    assert rc == 0, f"ffmpeg encode failed with rc={rc}"
    print(f"Video silent ready: {silent_mp4.stat().st_size / 1e6:.2f} MB in {time.time() - t0:.1f}s")

    # Build 2x2 proof sheet comparing reference vs t=0.0s vs t=5.0s vs t=10.0s
    ref_im = cv2.resize(cv2.imread(str(SCENE_DIR / "reference.jpg")), (960, 540))
    f0 = cv2.resize(cv2.imread(str(FRAMES_DIR / "f000.jpg")), (960, 540))
    f125 = cv2.resize(cv2.imread(str(FRAMES_DIR / "f125.jpg")), (960, 540))
    f250 = cv2.resize(cv2.imread(str(FRAMES_DIR / "f250.jpg")), (960, 540))
    mae_0 = float(np.mean(np.abs(ref_im.astype(np.float32) - f0.astype(np.float32))))
    print(f"REFERENCE vs t=0.0s MEAN PIXEL DIFF: {mae_0:.2f} / 255")

    for im, lbl in [
        (ref_im, "REFERENCE IMAGE"),
        (f0, f"3D t=0.0s (MAE {mae_0:.2f}/255)"),
        (f125, "3D t=5.0s (PARALLAX + VOLUMETRICS)"),
        (f250, "3D t=10.0s (CRANE GLIDE)"),
    ]:
        cv2.rectangle(im, (14, 14), (490, 54), (12, 16, 22), -1)
        cv2.putText(im, lbl, (26, 42), cv2.FONT_HERSHEY_SIMPLEX, 0.78, (235, 240, 245), 2, cv2.LINE_AA)

    sheet = np.vstack([np.hstack([ref_im, f0]), np.hstack([f125, f250])])
    cv2.imwrite(str(OUT_DIR / "proof_ref_vs_3d.jpg"), sheet, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    return silent_mp4


def synthesize_ambient_and_mux(silent_mp4: pathlib.Path) -> pathlib.Path:
    sr = 48000
    n = int(sr * DUR_SEC)
    t = np.arange(n, dtype=np.float64) / sr
    rng = np.random.default_rng(1951)

    noise = rng.standard_normal((n, 2))
    hum = sosfilt(
        butter(2, 34.0 / (sr * 0.5), btype="highpass", output="sos"),
        sosfilt(butter(2, 180.0 / (sr * 0.5), btype="lowpass", output="sos"), noise, axis=0),
        axis=0,
    ) * 0.35

    pad = np.zeros((n, 2), dtype=np.float64)
    for freq, amp, det in [(73.42, 0.20, 0.14), (110.00, 0.14, -0.18), (146.83, 0.08, 0.22), (174.61, 0.045, 0.11)]:
        pad[:, 0] += amp * np.sin(2 * np.pi * (freq + det) * t) * (0.82 + 0.18 * np.sin(2 * np.pi * 0.11 * t + freq))
        pad[:, 1] += amp * np.sin(2 * np.pi * (freq - det) * t) * (0.82 + 0.18 * np.cos(2 * np.pi * 0.09 * t + freq))
    pad = sosfilt(butter(2, 420.0 / (sr * 0.5), btype="lowpass", output="sos"), pad, axis=0)

    swell = 0.55 + 0.45 * np.sin(np.pi * np.clip(t / DUR_SEC, 0.0, 1.0))
    audio = hum * 0.35 + pad * swell[:, None] * 0.25
    audio *= (np.minimum(1.0, t / 1.2) * np.minimum(1.0, (DUR_SEC - t) / 1.8))[:, None]
    pk = float(np.max(np.abs(audio))) + 1e-12
    audio = np.clip(audio * (0.38 / pk), -0.95, 0.95)

    wav_path = WORK_DIR / "ambient_15s.wav"
    with wave.open(str(wav_path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((audio * 32767.0).astype(np.int16).tobytes())

    out_mp4 = OUT_DIR / "Demara_Sickbay_ImageTo3D_15s.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(silent_mp4), "-i", str(wav_path),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )

    probe = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-count_frames",
            "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration",
            "-of", "default=nw=1", str(out_mp4),
        ],
        text=True,
    )
    print(probe)
    eb = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(out_mp4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    tail = (eb.stderr or eb.stdout).rsplit("Summary:", 1)[-1]
    print(tail)
    tp = float(re.search(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", tail).group(1))
    assert tp <= -1.0, f"Post-mux TP {tp} > -1.0 dBTP"
    print(f"FINAL READY: {out_mp4} ({out_mp4.stat().st_size / 1e6:.2f} MB)")
    return out_mp4


def main() -> None:
    if WORK_DIR.exists():
        shutil.rmtree(WORK_DIR)
    SCENE_DIR.mkdir(parents=True, exist_ok=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    ensure_three_js()
    build_depth_layers()
    silent_mp4 = render_frames_and_proof()
    synthesize_ambient_and_mux(silent_mp4)
    shutil.rmtree(WORK_DIR, ignore_errors=True)


if __name__ == "__main__":
    main()

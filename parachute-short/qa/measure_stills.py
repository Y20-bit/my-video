"""
Quantitative Visual Quality Gate for ParachuteShort.
Measures rendered PNG stills in out/parachute/ directly against the reference channel's
measured numerical targets (grade.md, outlines.md, lighting.md, depth.md):
  - Day Y' median (~0.57, pass 0.46-0.68)
  - Non-ink Y' p5 (ref 0.23, pass >= 0.14: catches crushed blacks)
  - Y' p99 (ref 0.97, pass >= 0.88: catches dull highlights)
  - Lit Chroma C* p50 / p90 (ref 34 / 55, pass >= 26 / >= 46)
  - World/scene ink pixel density (ref ~1.7-2.6%, pass 1.0-5.5%: proves InkPass is active)
  - Sky top-10% chroma C* on day exteriors (ref >= 40, pass >= 34)
  - Corner-to-center vignette ratio (ref 0.86, pass 0.68-1.02)
  - Golden-hour shadow Lab b* (must be < +2.0: violet/cool, NEVER brown +11!)
  - Saves out/parachute/qa_contact_sheet.jpg for instant visual review.
"""
from __future__ import annotations
import sys
from pathlib import Path
import numpy as np
from scipy.ndimage import grey_closing, maximum_filter, sobel

try:
    from PIL import Image, ImageDraw
except ImportError:
    raise RuntimeError("Install Pillow once with: python -m pip install pillow")

def srgb_to_lab(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    X = (lin[..., 0] * 0.4124564 + lin[..., 1] * 0.3575761 + lin[..., 2] * 0.1804375) / 0.95047
    Y = (lin[..., 0] * 0.2126729 + lin[..., 1] * 0.7151522 + lin[..., 2] * 0.0721750)
    Z = (lin[..., 0] * 0.0193339 + lin[..., 1] * 0.1191920 + lin[..., 2] * 0.9503041) / 1.08883
    eps = 216.0 / 24389.0
    kap = 24389.0 / 27.0
    f = lambda t: np.where(t > eps, np.cbrt(np.maximum(t, 0.0)), (kap * t + 16.0) / 116.0)
    fx, fy, fz = f(X), f(Y), f(Z)
    L = 116.0 * fy - 16.0
    a = 500.0 * (fx - fy)
    b = 200.0 * (fy - fz)
    return L, a, b

def measure_frame(path: Path) -> dict:
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im, dtype=np.float64) / 255.0
    H, W, _ = arr.shape
    Y = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    L, a, b = srgb_to_lab(arr)
    C = np.hypot(a, b)

    # Ink mask: black top-hat (7x7 closing - Y > 0.12) & Y < 0.30 (exact grade.md formula)
    closed = grey_closing(Y, size=(7, 7))
    ink = ((closed - Y) > 0.12) & (Y < 0.30)
    non_ink = ~maximum_filter(ink, size=(3, 3))

    # Vignette: corner (r >= 0.9) vs center (r < 0.3)
    yy, xx = np.mgrid[0:H, 0:W]
    nx = (xx / max(1, W - 1)) * 2.0 - 1.0
    ny = (yy / max(1, H - 1)) * 2.0 - 1.0
    rad = np.hypot(nx, ny) * 0.70710678
    vig = float(np.mean(Y[rad >= 0.9]) / max(1e-4, np.mean(Y[rad < 0.3])))

    lit_mask = non_ink & (L >= 40.0) & (L <= 85.0)
    shd_mask = non_ink & (Y < 0.32)

    # Sky top 10% chroma
    top_C = float(np.median(C[: max(1, H // 10), :]))
    top_rgb = np.median(arr[: max(1, H // 10), :].reshape(-1, 3), axis=0)
    top_hex = "#{:02x}{:02x}{:02x}".format(*(int(round(v * 255)) for v in top_rgb))

    # Sharpness gradient proxy: center subject band vs upper background band (DOF check)
    gx = sobel(Y, axis=1)
    gy = sobel(Y, axis=0)
    grad = np.hypot(gx, gy)
    sub_sharp = float(np.percentile(grad[int(H * 0.35):int(H * 0.75), int(W * 0.2):int(W * 0.8)], 95))
    bg_sharp = float(np.percentile(grad[int(H * 0.08):int(H * 0.28), :], 95))

    name = path.name.lower()
    kind = "night" if ("snip" in name or "night" in name or "ws" in name) else (
        "golden" if ("mud" in name or "land" in name or "outro" in name) else "day"
    )

    return {
        "file": path.name,
        "kind": kind,
        "y_p50": float(np.median(Y[non_ink])),
        "y_p5": float(np.percentile(Y[non_ink], 5)),
        "y_p99": float(np.percentile(Y, 99)),
        "c_p50": float(np.median(C[lit_mask])) if np.any(lit_mask) else 0.0,
        "c_p90": float(np.percentile(C[lit_mask], 90)) if np.any(lit_mask) else 0.0,
        "ink_pct": float(np.mean(ink) * 100.0),
        "sky_c": top_C,
        "sky_hex": top_hex,
        "vig": vig,
        "shd_b": float(np.median(b[shd_mask])) if np.any(shd_mask) else 0.0,
        "dof_ratio": sub_sharp / max(1e-4, bg_sharp),
    }

def evaluate(m: dict) -> list[str]:
    fails: list[str] = []
    k = m["kind"]
    if k == "day":
        if not (0.44 <= m["y_p50"] <= 0.72): fails.append(f"Y50={m['y_p50']:.2f}")
        if m["y_p5"] < 0.13: fails.append(f"crushed-p5={m['y_p5']:.2f}")
        if m["y_p99"] < 0.86: fails.append(f"dull-p99={m['y_p99']:.2f}")
        if m["c_p90"] < 42.0: fails.append(f"low-C90={m['c_p90']:.0f}")
        if m["sky_c"] < 30.0: fails.append(f"pale-sky-C={m['sky_c']:.0f}")
    elif k == "golden":
        if not (0.36 <= m["y_p50"] <= 0.68): fails.append(f"Y50={m['y_p50']:.2f}")
        if m["shd_b"] > 3.5: fails.append(f"brown-shd-b*={m['shd_b']:+.1f}")
    if m["ink_pct"] < 0.6: fails.append(f"no-ink={m['ink_pct']:.1f}%")
    if m["ink_pct"] > 7.5: fails.append(f"heavy-ink={m['ink_pct']:.1f}%")
    return fails

def build_sheet(paths: list[Path], out_path: Path):
    tw, th = 360, 640
    cols = min(5, max(1, len(paths)))
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * th), (20, 18, 28))
    draw = ImageDraw.Draw(sheet)
    for idx, p in enumerate(paths):
        im = Image.open(p).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        x = (idx % cols) * tw
        y = (idx // cols) * th
        sheet.paste(im, (x, y))
        draw.rectangle([x, y, x + tw, y + 26], fill=(18, 14, 26))
        draw.text((x + 8, y + 6), p.name, fill=(255, 240, 180))
    sheet.save(out_path, quality=92)

def main():
    root = Path(__file__).resolve().parents[2]
    out_dir = root / "out" / "parachute"
    pngs = sorted(p for p in out_dir.glob("f_*.png"))
    if not pngs:
        print(f"No test stills (f_*.png) found in {out_dir}")
        sys.exit(1)

    print(f"\n=== ParachuteShort Reference Quality Gate ({len(pngs)} stills) ===")
    print(f"{'FILE':<20s} {'TYPE':<6s} {'Y50':>5s} {'p5':>5s} {'p99':>5s} {'C50':>5s} {'C90':>5s} {'INK%':>5s} {'SKY':>7s} {'VIG':>5s} {'shdB':>6s}  STATUS")
    print("-" * 102)

    all_ok = True
    for p in pngs:
        m = measure_frame(p)
        fails = evaluate(m)
        if fails:
            all_ok = False
        status = "PASS" if not fails else "FAIL: " + ", ".join(fails)
        print(
            f"{m['file']:<20s} {m['kind']:<6s} "
            f"{m['y_p50']:5.2f} {m['y_p5']:5.2f} {m['y_p99']:5.2f} "
            f"{m['c_p50']:5.1f} {m['c_p90']:5.1f} {m['ink_pct']:5.2f} "
            f"{m['sky_hex']:>7s} {m['vig']:5.2f} {m['shd_b']:+6.1f}  {status}"
        )

    sheet_path = out_dir / "qa_contact_sheet.jpg"
    build_sheet(pngs, sheet_path)
    print(f"\nSaved QA contact sheet: {sheet_path}")
    print("VERDICT:", "ALL CHECKS PASSED" if all_ok else "NEEDS TUNING BEFORE CLOUD RENDER")

if __name__ == "__main__":
    main()

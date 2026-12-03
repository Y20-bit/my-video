"""
Quantitative Still Quality Gate for Cartoon 3D Shorts.
Measures rendered preview stills (540x960 or 1080x1920 PNG/JPG) against the
measured reference targets (Y' exposure, non-ink shadow floor, ink fraction,
Hasler-Susstrunk colourfulness, vignette corner/center ratio, and DOF contrast).

Usage:
  python scripts/measure_still.py out/parachute/f_*.png
  python scripts/measure_still.py out/parachute/f_0220_wallet.png --mode day
"""
from __future__ import annotations
import argparse
import glob
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, grey_closing, sobel, uniform_filter

TARGETS = {
    "day": {
        "y_p50": (0.46, 0.66, 0.57),
        "non_ink_p5": (0.14, 0.40, 0.23),
        "y_p99": (0.88, 1.00, 0.97),
        "ink_pct": (1.2, 4.2, 2.6),
        "colourfulness": (60.0, 115.0, 82.8),
        "vignette": (0.65, 1.02, 0.86),
    },
    "golden": {
        "y_p50": (0.40, 0.62, 0.52),
        "non_ink_p5": (0.12, 0.36, 0.21),
        "y_p99": (0.84, 1.00, 0.91),
        "ink_pct": (1.0, 3.8, 1.9),
        "colourfulness": (55.0, 110.0, 71.2),
        "vignette": (0.58, 0.98, 0.75),
    },
    "night": {
        "y_p50": (0.16, 0.48, 0.28),
        "non_ink_p5": (0.05, 0.24, 0.09),
        "y_p99": (0.72, 1.00, 0.85),
        "ink_pct": (0.8, 3.8, 1.8),
        "colourfulness": (45.0, 105.0, 66.6),
        "vignette": (0.38, 0.92, 0.55),
    },
}


def infer_mode(name: str) -> str:
    low = name.lower()
    if any(k in low for k in ("night", "snip", "workshop", "dark", "sneak", "rock")):
        return "night"
    if any(k in low for k in ("gold", "mud", "land", "sunset", "outro", "karma")):
        return "golden"
    return "day"


def hasler_susstrunk(rgb255: np.ndarray) -> float:
    r, g, b = rgb255[:, :, 0], rgb255[:, :, 1], rgb255[:, :, 2]
    rg = r - g
    yb = 0.5 * (r + g) - b
    return float(np.hypot(np.std(rg), np.std(yb)) + 0.3 * np.hypot(np.mean(rg), np.mean(yb)))


def measure_image(path: Path) -> dict[str, float]:
    im = Image.open(path).convert("RGB")
    if im.size != (540, 960):
        im = im.resize((540, 960), Image.Resampling.LANCZOS)
    arr = np.asarray(im, dtype=np.float32) / 255.0
    y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]

    closed = grey_closing(y, size=(7, 7))
    ink = ((closed - y) > 0.12) & (y < 0.30)
    non_ink_y = y[~binary_dilation(ink, iterations=1)]

    h, w = y.shape
    yy, xx = np.mgrid[0:h, 0:w]
    rad = np.hypot((xx - w * 0.5) / (w * 0.5), (yy - h * 0.5) / (h * 0.5)) / np.sqrt(2.0)
    vig = float(np.mean(y[rad >= 0.85])) / max(1e-4, float(np.mean(y[rad < 0.30])))

    grad = np.hypot(sobel(y, axis=1), sobel(y, axis=0))
    center_sharp = float(np.percentile(grad[int(h * 0.30):int(h * 0.72), int(w * 0.18):int(w * 0.82)], 90))
    bg_sharp = float(np.percentile(grad[int(h * 0.05):int(h * 0.25), :], 90))

    return {
        "y_p50": float(np.percentile(y, 50)),
        "non_ink_p5": float(np.percentile(non_ink_y, 5)) if len(non_ink_y) else 0.0,
        "y_p99": float(np.percentile(y, 99)),
        "ink_pct": float(np.mean(ink) * 100.0),
        "colourfulness": hasler_susstrunk(arr * 255.0),
        "vignette": vig,
        "local_contrast": float(np.std(y - uniform_filter(y, size=9))),
        "center_sharp": center_sharp,
        "bg_sharp": bg_sharp,
        "crushed_pct": float(np.mean(non_ink_y < 0.05) * 100.0) if len(non_ink_y) else 0.0,
    }


def evaluate(path: Path, forced_mode: str | None) -> bool:
    mode = forced_mode or infer_mode(path.name)
    m = measure_image(path)
    tgt = TARGETS[mode]

    all_pass = True
    print(f"\n=== {path.name}  [mode={mode}] ===")
    print(f"  {'Metric':<15s} {'Measured':>9s}   {'Pass Range':>14s}   {'Ref Target':>10s}   Result")
    for key, (lo, hi, ref) in tgt.items():
        val = m[key]
        ok = lo <= val <= hi
        if not ok:
            all_pass = False
        print(f"  {key:<15s} {val:9.3f}   [{lo:5.2f}, {hi:6.2f}]   {ref:10.2f}   {'OK' if ok else 'FAIL <--'}")
    print(
        f"  Extras: crushed_black={m['crushed_pct']:.2f}%  "
        f"local_contrast={m['local_contrast']:.3f}  "
        f"sharp(center/top)={m['center_sharp']:.3f}/{m['bg_sharp']:.3f}"
    )
    print(f"  VERDICT: {'PASS' if all_pass else 'NEEDS FIX'}")
    return all_pass


def main() -> int:
    ap = argparse.ArgumentParser(description="Measure cartoon 3D stills against reference targets.")
    ap.add_argument("patterns", nargs="+")
    ap.add_argument("--mode", choices=["day", "golden", "night"], default=None)
    args = ap.parse_args()

    files: list[Path] = []
    for pat in args.patterns:
        matched = sorted(glob.glob(pat))
        if matched:
            files.extend(Path(p) for p in matched)
        elif Path(pat).is_file():
            files.append(Path(pat))

    if not files:
        print("No image files matched.", file=sys.stderr)
        return 2

    passed = sum(1 for p in files if evaluate(p, args.mode))
    print(f"\nSummary: {passed}/{len(files)} stills passed all measured quality gates.")
    return 0 if passed == len(files) else 1


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""
Generate custom 2D motion-graphics textures & editorial plates for Ai2027Doc.
Outputs into public/ai2027/img/:
  - paper_tex.jpg
  - dark_grid_bg.jpg
  - crimson_desk.jpg
  - film_grain.png
  - pond_water.jpg
  - phone_frame.png
  - glitched_spaghetti_2023.jpg
"""

import argparse
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def make_paper_tex(out_path: str, w: int = 1920, h: int = 1080) -> None:
    rng = np.random.default_rng(202701)
    # Warm newsprint base (#EFE9DC)
    base = np.zeros((h, w, 3), dtype=np.float32)
    base[:, :, 0] = 239.0
    base[:, :, 1] = 233.0
    base[:, :, 2] = 220.0

    # Multi-scale paper fiber noise
    fine = rng.normal(0.0, 5.5, (h, w, 1))
    coarse_small = rng.normal(0.0, 7.0, (h // 8, w // 8, 1)).astype(np.float32)
    coarse_img = Image.fromarray(np.clip(coarse_small[:, :, 0] + 128, 0, 255).astype(np.uint8))
    coarse_img = coarse_img.resize((w, h), Image.Resampling.BILINEAR)
    coarse = (np.asarray(coarse_img, dtype=np.float32)[:, :, None] - 128.0) * 1.15

    # Horizontal subtle laid-paper ribbing
    y_idx = np.arange(h, dtype=np.float32)[:, None, None]
    ribbing = np.sin(y_idx * 0.65) * 1.6

    # Soft radial editorial vignette
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w * 0.5) / (w * 0.5)
    ny = (yy - h * 0.5) / (h * 0.5)
    vig = (nx * nx + ny * ny) * 14.0

    arr = base + fine + coarse + ribbing - vig[:, :, None]
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, "RGB")

    # Add subtle paper fiber speckles
    draw = ImageDraw.Draw(img)
    for _ in range(900):
        x0 = int(rng.integers(0, w))
        y0 = int(rng.integers(0, h))
        dx = int(rng.integers(-14, 15))
        dy = int(rng.integers(-4, 5))
        c = int(rng.integers(180, 212))
        draw.line([(x0, y0), (x0 + dx, y0 + dy)], fill=(c, c - 6, c - 14), width=1)

    img.save(out_path, "JPEG", quality=92, optimize=True)


def make_dark_grid_bg(out_path: str, w: int = 1920, h: int = 1080) -> None:
    rng = np.random.default_rng(202702)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w * 0.5) / (w * 0.55)
    ny = (yy - h * 0.45) / (h * 0.55)
    dist = np.sqrt(nx * nx + ny * ny)
    glow = np.clip(1.0 - dist * 0.68, 0.0, 1.0)

    # Rich dark slate blueprint gradient (#0B1018 -> #162235 center)
    r = 11.0 + glow * 16.0
    g = 16.0 + glow * 25.0
    b = 26.0 + glow * 38.0
    noise = rng.normal(0.0, 2.2, (h, w))
    arr = np.stack([r + noise, g + noise, b + noise], axis=-1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")

    draw = ImageDraw.Draw(img)
    # Minor grid every 40px, major grid every 160px
    for x in range(0, w, 40):
        is_major = (x % 160 == 0)
        col = (34, 50, 74) if is_major else (21, 31, 47)
        draw.line([(x, 0), (x, h)], fill=col, width=1)
    for y in range(0, h, 40):
        is_major = (y % 160 == 0)
        col = (34, 50, 74) if is_major else (21, 31, 47)
        draw.line([(0, y), (w, y)], fill=col, width=1)

    # Subtle crosshair nodes on major intersections
    for x in range(160, w, 160):
        for y in range(160, h, 160):
            draw.line([(x - 5, y), (x + 5, y)], fill=(58, 92, 138), width=1)
            draw.line([(x, y - 5), (x, y + 5)], fill=(58, 92, 138), width=1)

    img.save(out_path, "JPEG", quality=92, optimize=True)


def make_crimson_desk(out_path: str, w: int = 1920, h: int = 1080) -> None:
    rng = np.random.default_rng(202703)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w * 0.5) / (w * 0.55)
    ny = (yy - h * 0.42) / (h * 0.55)
    glow = np.clip(1.0 - np.sqrt(nx * nx + ny * ny) * 0.72, 0.0, 1.0)

    # Editorial crimson-mahogany surface
    r = 34.0 + glow * 54.0
    g = 10.0 + glow * 14.0
    b = 14.0 + glow * 16.0

    # Wood/leather micro-texture
    streak = rng.normal(0.0, 3.0, (h // 4, w // 16)).astype(np.float32)
    streak_img = Image.fromarray(np.clip(streak + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR)
    s_arr = (np.asarray(streak_img, dtype=np.float32) - 128.0) * 0.45
    fine = rng.normal(0.0, 2.5, (h, w))

    arr = np.stack([r + s_arr + fine, g + s_arr * 0.3 + fine * 0.5, b + s_arr * 0.3 + fine * 0.5], axis=-1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")

    # Subtle diagonal editorial ruled lines
    draw = ImageDraw.Draw(img)
    for x in range(-h, w + h, 120):
        draw.line([(x, 0), (x + h, h)], fill=(70, 18, 24), width=1)

    img.save(out_path, "JPEG", quality=92, optimize=True)


def make_film_grain(out_path: str, w: int = 960, h: int = 540) -> None:
    rng = np.random.default_rng(202704)
    # Quantized subtle grain so PNG compresses tightly (<400 KB) while scaling cleanly
    val = (rng.integers(0, 6, (h, w), dtype=np.uint8) * 16 + 100)
    alpha = (rng.integers(0, 4, (h, w), dtype=np.uint8) * 5 + 8)
    rgba = np.stack([val, val, val, alpha], axis=-1)
    img = Image.fromarray(rgba, "RGBA")
    img.save(out_path, "PNG", optimize=True, compress_level=9)


def make_pond_water(out_path: str, w: int = 1920, h: int = 1080) -> None:
    rng = np.random.default_rng(202705)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w * 0.5) / (w * 0.5)
    ny = (yy - h * 0.5) / (h * 0.5)
    rad = np.sqrt(nx * nx + ny * ny)

    # Deep teal/emerald water center -> soft mossy shoreline vignette
    shallow = np.clip(1.0 - rad * 0.72, 0.0, 1.0)
    r = 12.0 + shallow * 24.0
    g = 48.0 + shallow * 82.0
    b = 54.0 + shallow * 66.0

    # Multi-frequency organic wave ripples & sunlit caustics
    rip1 = np.sin(xx * 0.022 + np.sin(yy * 0.015) * 2.1)
    rip2 = np.cos(yy * 0.031 - np.cos(xx * 0.018) * 1.8)
    caustic = np.clip((rip1 * rip2), 0.0, 1.0) ** 2.0 * 28.0 * shallow

    # Smooth multi-scale water turbulence
    turb_sm = rng.normal(0.0, 11.0, (h // 16, w // 16)).astype(np.float32)
    turb_img = Image.fromarray(np.clip(turb_sm + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
    turb = (np.asarray(turb_img, dtype=np.float32) - 128.0) * 0.60

    arr = np.stack([
        r + caustic * 0.65 + turb * 0.35,
        g + caustic * 1.15 + turb * 0.55,
        b + caustic * 1.05 + turb * 0.50,
    ], axis=-1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    img = img.filter(ImageFilter.GaussianBlur(radius=0.8))
    img.save(out_path, "JPEG", quality=92, optimize=True)


def make_phone_frame(out_path: str, w: int = 900, h: int = 1800) -> None:
    # Sleek modern smartphone bezel with transparent inner screen cutout
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Outer titanium frame
    pad = 24
    draw.rounded_rectangle([pad, pad, w - pad, h - pad], radius=108, fill=(28, 32, 40, 255), outline=(140, 152, 172, 255), width=6)
    # Inner black glass bezel
    pad2 = 40
    draw.rounded_rectangle([pad2, pad2, w - pad2, h - pad2], radius=92, fill=(10, 12, 16, 255), outline=(52, 58, 70, 255), width=3)

    # Punch out transparent screen area (alpha=0)
    mask = Image.new("L", (w, h), 255)
    mdraw = ImageDraw.Draw(mask)
    scr_x0, scr_y0, scr_x1, scr_y1 = 64, 68, w - 64, h - 68
    mdraw.rounded_rectangle([scr_x0, scr_y0, scr_x1, scr_y1], radius=68, fill=0)

    # Combine alpha so screen interior is completely transparent
    r, g, b, a = img.split()
    new_a = Image.fromarray(np.minimum(np.asarray(a), np.asarray(mask)))
    img = Image.merge("RGBA", (r, g, b, new_a))

    # Draw subtle Dynamic Island pill at top of bezel
    draw = ImageDraw.Draw(img)
    pill_w, pill_h = 190, 42
    px0 = (w - pill_w) // 2
    py0 = 96
    draw.rounded_rectangle([px0, py0, px0 + pill_w, py0 + pill_h], radius=21, fill=(12, 14, 18, 255), outline=(45, 50, 60, 255), width=2)
    # Camera lens dot inside island
    draw.ellipse([px0 + pill_w - 34, py0 + 11, px0 + pill_w - 14, py0 + 31], fill=(24, 38, 66, 255), outline=(65, 95, 140, 255), width=1)
    # Home indicator bar at bottom
    hb_w = 240
    draw.rounded_rectangle([(w - hb_w) // 2, h - 98, (w + hb_w) // 2, h - 88], radius=5, fill=(235, 240, 250, 190))

    img.save(out_path, "PNG", optimize=True)


def make_glitched_spaghetti(out_path: str, w: int = 1280, h: int = 720) -> None:
    rng = np.random.default_rng(202707)
    # Stylized 2023 AI video artifact / mosaic / VHS-glitch editorial plate
    img = Image.new("RGB", (w, h), (38, 24, 18))
    draw = ImageDraw.Draw(img)

    # Warm plate & distorted spaghetti swirl blocks (intentional 2023 AI-glitch aesthetic)
    cx, cy = w // 2, int(h * 0.56)
    draw.ellipse([cx - 310, cy - 190, cx + 310, cy + 190], fill=(224, 214, 196), outline=(170, 156, 136), width=8)
    draw.ellipse([cx - 250, cy - 145, cx + 250, cy + 145], fill=(205, 188, 160))

    # Tangled golden/tomato pasta strands with blocky glitch shifts
    for _ in range(190):
        x0 = int(cx + rng.normal(0, 110))
        y0 = int(cy + rng.normal(0, 62))
        pts = [(x0, y0)]
        for _ in range(5):
            pts.append((pts[-1][0] + int(rng.integers(-55, 56)), pts[-1][1] + int(rng.integers(-35, 36))))
        col = (int(rng.integers(205, 245)), int(rng.integers(145, 195)), int(rng.integers(45, 88)))
        draw.line(pts, fill=col, width=int(rng.integers(5, 11)))

    # Tomato sauce blotches
    for _ in range(28):
        sx = int(cx + rng.normal(0, 85))
        sy = int(cy + rng.normal(0, 48))
        sr = int(rng.integers(12, 34))
        draw.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(182, 42, 28))

    # Apply blocky compression mosaic & RGB chromatic shift bands (2023 glitch look)
    small = img.resize((w // 10, h // 10), Image.Resampling.BILINEAR).resize((w, h), Image.Resampling.NEAREST)
    arr = np.asarray(img, dtype=np.float32) * 0.52 + np.asarray(small, dtype=np.float32) * 0.48

    # Horizontal glitch tear strips + RGB channel desync
    for _ in range(36):
        y_s = int(rng.integers(0, h - 22))
        bh = int(rng.integers(4, 22))
        shift = int(rng.integers(-48, 49))
        arr[y_s:y_s + bh, :, 0] = np.roll(arr[y_s:y_s + bh, :, 0], shift, axis=1)
        arr[y_s:y_s + bh, :, 2] = np.roll(arr[y_s:y_s + bh, :, 2], -shift, axis=1)

    # Scanlines + noise
    scan = (np.arange(h) % 4 == 0).astype(np.float32)[:, None, None] * 18.0
    noise = rng.normal(0.0, 9.0, (h, w, 3))
    arr = np.clip(arr - scan + noise, 0, 255).astype(np.uint8)
    out = Image.fromarray(arr, "RGB")

    # Subtle 2023 artifact badge overlay
    odraw = ImageDraw.Draw(out)
    odraw.rectangle([36, 32, 310, 84], fill=(18, 12, 14), outline=(235, 68, 68), width=2)
    odraw.text((52, 48), "2023 GEN-AI ARTIFACT", fill=(248, 113, 113))

    out.save(out_path, "JPEG", quality=90, optimize=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate custom 2D editorial plates for Ai2027Doc")
    parser.add_argument("--out-dir", default=os.path.join("public", "ai2027", "img"))
    args = parser.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    jobs = [
        ("paper_tex.jpg", make_paper_tex),
        ("dark_grid_bg.jpg", make_dark_grid_bg),
        ("crimson_desk.jpg", make_crimson_desk),
        ("film_grain.png", make_film_grain),
        ("pond_water.jpg", make_pond_water),
        ("phone_frame.png", make_phone_frame),
        ("glitched_spaghetti_2023.jpg", make_glitched_spaghetti),
    ]
    for fn, fn_gen in jobs:
        p = os.path.join(args.out_dir, fn)
        fn_gen(p)
        print(f"Generated {p} ({os.path.getsize(p):,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

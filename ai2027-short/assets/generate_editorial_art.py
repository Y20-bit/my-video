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
from typing import Tuple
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

    # Rich natural pond water: deep emerald-teal center -> shaded mossy edge
    shallow = np.clip(1.0 - rad * 0.58, 0.0, 1.0)
    r = 11.0 + shallow * 15.0
    g = 46.0 + shallow * 52.0
    b = 48.0 + shallow * 42.0

    # Organic wind-dappled surface shimmer (no regular diagonal pill pattern)
    sm1 = rng.normal(0.0, 1.0, (h // 32, w // 32)).astype(np.float32)
    sm2 = rng.normal(0.0, 1.0, (h // 10, w // 10)).astype(np.float32)
    l1 = (np.asarray(Image.fromarray(np.clip(sm1 * 38 + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32) - 128.0) * 0.34
    l2 = (np.asarray(Image.fromarray(np.clip(sm2 * 24 + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32) - 128.0) * 0.22
    ripple = np.sin(yy * 0.055 + l1 * 0.14 + np.sin(xx * 0.012) * 1.8) * 3.2 * shallow

    arr = np.stack([
        r + l1 * 0.32 + l2 * 0.25 + ripple * 0.55,
        g + l1 * 0.62 + l2 * 0.45 + ripple * 0.95,
        b + l1 * 0.54 + l2 * 0.38 + ripple * 0.85,
    ], axis=-1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    img = img.filter(ImageFilter.GaussianBlur(radius=0.7))
    img.save(out_path, "JPEG", quality=92, optimize=True)


def _create_lily_pad_sprite(size: int, seed: int, hue_shift: float = 0.0, with_blossom: bool = False) -> Image.Image:
    """Create a realistic top-down notched botanical water-lily pad sprite (RGBA)."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    c = size * 0.5
    dx = xx - c
    dy = yy - c
    rad = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)

    # Organic slightly ruffled radius + classic V-shaped sinus notch at angle 0
    notch_ang = float(rng.uniform(-np.pi, np.pi))
    da = np.arctan2(np.sin(ang - notch_ang), np.cos(ang - notch_ang))
    wobble = 1.0 + 0.032 * np.sin(ang * 5.0 + seed) + 0.022 * np.cos(ang * 9.0 - seed * 0.7)
    base_r = size * 0.41 * wobble
    # V-notch indentation
    notch_mask = np.clip((np.abs(da) - 0.14) / 0.14, 0.0, 1.0)
    # Also taper near center so notch forms clean V
    r_frac = rad / np.maximum(1.0, base_r)
    in_pad = (r_frac <= 1.0) & ((np.abs(da) > 0.16) | (r_frac < 0.06))

    # Anti-aliased alpha edge
    edge_dist = (1.0 - r_frac) * (size * 0.41)
    alpha_rim = np.clip(edge_dist / 1.8, 0.0, 1.0)
    alpha_notch = np.where(r_frac > 0.05, np.clip((np.abs(da) - 0.13) / 0.07, 0.0, 1.0), 1.0)
    alpha = np.where(r_frac <= 1.02, np.minimum(alpha_rim, alpha_notch), 0.0)

    # Natural leaf chlorophyll palette + mottle + radial veins + reddish rim
    mottle_sm = rng.normal(0.0, 1.0, (max(8, size // 10), max(8, size // 10))).astype(np.float32)
    mottle_img = Image.fromarray(np.clip(mottle_sm * 40 + 128, 0, 255).astype(np.uint8)).resize((size, size), Image.Resampling.BICUBIC)
    mottle = (np.asarray(mottle_img, dtype=np.float32) - 128.0) / 40.0

    vein = np.clip(np.cos(ang * 14.0 + mottle * 0.6) ** 8.0, 0.0, 1.0) * (1.0 - np.abs(r_frac - 0.5) * 0.8)
    rim_tint = np.clip((r_frac - 0.82) / 0.18, 0.0, 1.0)
    center_glow = np.clip(1.0 - r_frac * 1.1, 0.0, 1.0)

    # Sunlit top-left highlight & wet sheen
    light = np.clip(0.96 - (dx + dy) / (size * 1.5), 0.72, 1.18)

    base_r_col = 48.0 + hue_shift * 14.0 + mottle * 9.0 + vein * 22.0 + rim_tint * 34.0 + center_glow * 18.0
    base_g_col = 114.0 + hue_shift * 18.0 + mottle * 14.0 + vein * 28.0 - rim_tint * 12.0 + center_glow * 24.0
    base_b_col = 42.0 + hue_shift * 6.0 + mottle * 6.0 + vein * 12.0 - rim_tint * 8.0 + center_glow * 10.0

    r_ch = np.clip(base_r_col * light, 0, 255)
    g_ch = np.clip(base_g_col * light, 0, 255)
    b_ch = np.clip(base_b_col * light, 0, 255)
    a_ch = np.clip(alpha * 255.0, 0, 255)

    rgba = np.stack([r_ch, g_ch, b_ch, a_ch], axis=-1).astype(np.uint8)
    pad_img = Image.fromarray(rgba, "RGBA")

    # Add soft water shadow beneath pad
    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sh_alpha = Image.fromarray((a_ch * 0.42).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=max(2.0, size * 0.03)))
    sh_rgba = Image.new("RGBA", (size, size), (4, 16, 12, 255))
    sh_rgba.putalpha(sh_alpha)
    shadow.paste(sh_rgba, (max(2, size // 28), max(3, size // 22)))
    out = Image.alpha_composite(shadow, pad_img)

    if with_blossom:
        bd = ImageDraw.Draw(out)
        bx, by = int(c + rng.uniform(-size * 0.10, size * 0.10)), int(c + rng.uniform(-size * 0.10, size * 0.10))
        pr = max(6, int(size * 0.14))
        for k in range(10):
            pa = k * (2 * np.pi / 10) + rng.uniform(-0.1, 0.1)
            px = bx + np.cos(pa) * pr * 0.85
            py = by + np.sin(pa) * pr * 0.85
            bd.polygon(
                [
                    (bx, by),
                    (bx + np.cos(pa - 0.25) * pr * 0.5, by + np.sin(pa - 0.25) * pr * 0.5),
                    (px, py),
                    (bx + np.cos(pa + 0.25) * pr * 0.5, by + np.sin(pa + 0.25) * pr * 0.5),
                ],
                fill=(248, 224, 234, 245),
            )
        ir = max(3, int(pr * 0.34))
        bd.ellipse([bx - ir, by - ir, bx + ir, by + ir], fill=(242, 196, 62, 255))

    return out


def _build_pond_base_and_shoreline(water_path: str, w: int = 1920, h: int = 1080) -> Tuple[Image.Image, np.ndarray]:
    """Build natural aerial pond canvas with grassy/mossy shoreline & return (base_rgb, pond_interior_mask)."""
    rng = np.random.default_rng(202709)
    with Image.open(water_path) as wm:
        water_arr = np.asarray(wm.convert("RGB"), dtype=np.float32)

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # Organic oval pond centered cleanly (spanning ~82% width x ~84% height so water is huge and readable)
    nx = (xx - w * 0.50) / (w * 0.44)
    ny = (yy - h * 0.50) / (h * 0.44)
    ang = np.arctan2(ny, nx)
    rad = np.sqrt(nx * nx + ny * ny)

    # Organic wavy shoreline contour
    contour = 1.0 + 0.055 * np.sin(ang * 3.0 + 0.7) + 0.038 * np.cos(ang * 5.0 - 1.2) + 0.024 * np.sin(ang * 8.0 + 2.1)
    norm_r = rad / contour

    # Pond mask (1 inside pond, 0 on shoreline grass/trees)
    pond_mask = np.clip((1.0 - norm_r) / 0.055, 0.0, 1.0)
    # Shallow muddy/mossy bank transition right along shoreline
    bank_tint = np.clip(1.0 - np.abs(norm_r - 0.99) / 0.06, 0.0, 1.0)

    # Rich mossy grass + earth + foliage texture for shoreline bank (like dhruv_body_360s.jpg)
    grass_sm = rng.normal(0.0, 1.0, (h // 10, w // 10)).astype(np.float32)
    grass_img = Image.fromarray(np.clip(grass_sm * 36 + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
    g_n = (np.asarray(grass_img, dtype=np.float32) - 128.0) / 36.0

    fine_sm = rng.normal(0.0, 1.0, (h // 3, w // 3)).astype(np.float32)
    fine_img = Image.fromarray(np.clip(fine_sm * 28 + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR)
    f_n = (np.asarray(fine_img, dtype=np.float32) - 128.0) / 28.0

    shore_r = np.clip(52.0 + g_n * 18.0 + f_n * 14.0 - bank_tint * 14.0, 16, 130)
    shore_g = np.clip(88.0 + g_n * 24.0 + f_n * 18.0 - bank_tint * 16.0, 28, 165)
    shore_b = np.clip(34.0 + g_n * 10.0 + f_n * 8.0 - bank_tint * 10.0, 14, 90)
    shore_arr = np.stack([shore_r, shore_g, shore_b], axis=-1)

    # Slightly darker shallow edge shadow in water near shoreline
    water_edge_dark = 0.65 + 0.35 * np.clip((1.0 - norm_r) / 0.16, 0.0, 1.0)
    water_shaded = water_arr * water_edge_dark[:, :, None]

    comp = water_shaded * pond_mask[:, :, None] + shore_arr * (1.0 - pond_mask[:, :, None])
    canvas = Image.fromarray(np.clip(comp, 0, 255).astype(np.uint8), "RGB")

    # Add natural overhanging reeds / shoreline bush tufts around the perimeter
    over = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(over)
    for _ in range(115):
        ta = float(rng.uniform(-np.pi, np.pi))
        tc = 1.0 + 0.055 * np.sin(ta * 3.0 + 0.7) + 0.038 * np.cos(ta * 5.0 - 1.2) + 0.024 * np.sin(ta * 8.0 + 2.1)
        tr = tc * float(rng.uniform(0.99, 1.15))
        tx = int(w * 0.50 + np.cos(ta) * tr * w * 0.44)
        ty = int(h * 0.50 + np.sin(ta) * tr * h * 0.44)
        rad_bush = int(rng.integers(18, 48))
        col_g = int(rng.integers(68, 118))
        od.ellipse(
            [tx - rad_bush, ty - rad_bush, tx + rad_bush, ty + rad_bush],
            fill=(int(col_g * 0.56), col_g, int(col_g * 0.38), 165),
        )
    over = over.filter(ImageFilter.GaussianBlur(radius=3.5))
    final = Image.alpha_composite(canvas.convert("RGBA"), over).convert("RGB")
    return final, (norm_r <= 0.96)


def make_pond_stages(out_dir: str, water_path: str) -> None:
    """Generate photorealistic multi-stage pond assets (Day 1, 15, 28, 29, 30) + transparent lily cluster."""
    w, h = 1920, 1080
    base_rgb, pond_bool = _build_pond_base_and_shoreline(water_path, w, h)
    rng = np.random.default_rng(202711)

    # Pre-generate 16 varied realistic lily pad sprites
    sprites = [
        _create_lily_pad_sprite(int(rng.integers(68, 116)), seed=3000 + i, hue_shift=float(rng.uniform(-0.7, 0.7)), with_blossom=(i % 7 == 0))
        for i in range(16)
    ]

    # Sample dense organic candidate points inside pond_bool sorted by warped distance from left cove (0.20W, 0.50H)
    cand_pts = []
    step = 30
    for gy in range(60, h - 60, step):
        for gx in range(100, w - 100, step):
            px = int(gx + rng.integers(-15, 16))
            py = int(gy + rng.integers(-15, 16))
            if 0 <= px < w and 0 <= py < h and pond_bool[py, px]:
                dx = (px - w * 0.20) / (w * 0.66)
                dy = (py - h * 0.50) / (h * 0.48)
                ang = np.arctan2(dy, dx)
                organic_warp = 0.09 * np.sin(px * 0.009 + py * 0.007) + 0.06 * np.cos(ang * 3.0 + 0.5) + float(rng.uniform(-0.03, 0.03))
                dist_score = float(np.sqrt(dx * dx + dy * dy)) + organic_warp
                cand_pts.append((dist_score, px, py))
    cand_pts.sort(key=lambda t: t[0])
    total_pond_pts = len(cand_pts)

    def render_stage(frac: float, out_name: str, single_pad_only: bool = False, ripples: bool = False) -> None:
        canvas = base_rgb.copy().convert("RGBA")
        if ripples:
            rip_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            rd = ImageDraw.Draw(rip_layer)
            rx, ry = int(w * 0.26), int(h * 0.50)
            for rr, al in [(42, 68), (68, 44), (96, 24)]:
                rd.ellipse([rx - rr, ry - rr, rx + rr, ry + rr], outline=(195, 238, 234, al), width=2)
            rip_layer = rip_layer.filter(ImageFilter.GaussianBlur(radius=1.0))
            canvas = Image.alpha_composite(canvas, rip_layer)

        if single_pad_only:
            sp = sprites[2].resize((62, 62), Image.Resampling.LANCZOS)
            rx, ry = int(w * 0.26) - 31, int(h * 0.50) - 31
            canvas.alpha_composite(sp, (rx, ry))
        else:
            count = max(1, int(round(total_pond_pts * frac)))
            chosen = cand_pts[:count]
            # For dense stages (>= 45%), add an extra background layer of slightly larger overlapping pads so zero water gaps remain at 100%
            if frac >= 0.45:
                for idx, (_, px, py) in enumerate(chosen):
                    sp = sprites[(idx * 5 + 3) % len(sprites)]
                    scale = float(rng.uniform(0.95, 1.32))
                    nw = int(sp.width * scale)
                    sp_r = sp.resize((nw, nw), Image.Resampling.LANCZOS).rotate(float(rng.uniform(0, 360)), resample=Image.Resampling.BILINEAR)
                    ox = max(0, min(w - nw, px - nw // 2 + int(rng.integers(-8, 9))))
                    oy = max(0, min(h - nw, py - nw // 2 + int(rng.integers(-8, 9))))
                    canvas.alpha_composite(sp_r, (ox, oy))
            for idx, (_, px, py) in enumerate(chosen):
                sp = sprites[idx % len(sprites)]
                scale = float(rng.uniform(0.74, 1.08))
                nw = int(sp.width * scale)
                sp_r = sp.resize((nw, nw), Image.Resampling.LANCZOS).rotate(float(rng.uniform(0, 360)), resample=Image.Resampling.BILINEAR)
                ox = max(0, min(w - nw, px - nw // 2))
                oy = max(0, min(h - nw, py - nw // 2))
                canvas.alpha_composite(sp_r, (ox, oy))

        out_p = os.path.join(out_dir, out_name)
        canvas.convert("RGB").save(out_p, "JPEG", quality=92, optimize=True)
        print(f"Generated {out_p} ({os.path.getsize(out_p):,} bytes)")

    render_stage(0.0, "pond_day1.jpg", single_pad_only=True, ripples=True)
    render_stage(0.008, "pond_day15.jpg", single_pad_only=False, ripples=True)
    render_stage(0.22, "pond_day28.jpg", single_pad_only=False, ripples=False)
    render_stage(0.47, "pond_day29.jpg", single_pad_only=False, ripples=False)
    render_stage(1.00, "pond_day30.jpg", single_pad_only=False, ripples=False)

    # Transparent isolated organic lily_cluster.png (1024x1024 RGBA)
    cw = 1024
    cl = Image.new("RGBA", (cw, cw), (0, 0, 0, 0))
    for i in range(22):
        ang_c = float(rng.uniform(0, 2 * np.pi))
        rad_c = float(rng.uniform(0, 290)) * (0.4 + 0.6 * float(rng.random()))
        cx = int(cw * 0.5 + np.cos(ang_c) * rad_c)
        cy = int(cw * 0.5 + np.sin(ang_c) * rad_c)
        sp = sprites[i % len(sprites)]
        nw = int(sp.width * float(rng.uniform(1.1, 1.65)))
        sp_r = sp.resize((nw, nw), Image.Resampling.LANCZOS).rotate(float(rng.uniform(0, 360)), resample=Image.Resampling.BILINEAR)
        cl.alpha_composite(sp_r, (max(0, min(cw - nw, cx - nw // 2)), max(0, min(cw - nw, cy - nw // 2))))
    cl_path = os.path.join(out_dir, "lily_cluster.png")
    cl.save(cl_path, "PNG", optimize=True)
    print(f"Generated {cl_path} ({os.path.getsize(cl_path):,} bytes)")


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
    make_pond_stages(args.out_dir, os.path.join(args.out_dir, "pond_water.jpg"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

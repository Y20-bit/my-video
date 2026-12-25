#!/usr/bin/env python3
"""
Curated archival & procedural visual asset generator for KnightCapitalDoc.
Writes verified high-resolution assets into e:/my-video/public/knight/ so CI renders
never depend on external network availability.
"""

import json
import os
import urllib.parse
import urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "knight"))
os.makedirs(OUT, exist_ok=True)
HEADERS = {"User-Agent": "KnightCapitalDocEditorial/1.0 (https://github.com/Y20-bit/my-video)"}


def search_commons(query: str, limit: int = 8, min_w: int = 1000):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {query}",
            "gsrnamespace": 6,
            "gsrlimit": limit,
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "iiurlwidth": 1920,
        }
    )
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=18) as r:
        data = json.loads(r.read().decode("utf-8"))
    pages = list(data.get("query", {}).get("pages", {}).values())
    res = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime") in ("image/jpeg", "image/png") and ii.get("width", 0) >= min_w:
            res.append(
                {
                    "title": p.get("title", ""),
                    "w": ii["width"],
                    "h": ii["height"],
                    "url": ii.get("thumburl") or ii.get("url"),
                }
            )
    res.sort(key=lambda x: x["w"], reverse=True)
    return res


def try_fetch_wikimedia(label: str, queries, dest_name: str, target_size=(1920, 1080), min_w=1000) -> bool:
    dest = os.path.join(OUT, dest_name)
    for q in queries:
        try:
            hits = search_commons(q, limit=10, min_w=min_w)
            land = [h for h in hits if h["w"] >= h["h"] * 1.15]
            if land:
                hits = land
            for h in hits[:3]:
                try:
                    print(f"[{label}] trying {h['w']}x{h['h']} {h['title']}")
                    req = urllib.request.Request(h["url"], headers=HEADERS)
                    with urllib.request.urlopen(req, timeout=25) as r:
                        raw = r.read()
                    tmp = dest + ".tmp"
                    with open(tmp, "wb") as f:
                        f.write(raw)
                    im = Image.open(tmp)
                    im.verify()
                    im = Image.open(tmp).convert("RGB")
                    os.remove(tmp)

                    # Center-crop to target aspect ratio, then resize cleanly
                    tw, th = target_size
                    target_ar = tw / th
                    cur_ar = im.width / im.height
                    if cur_ar > target_ar:
                        new_w = int(im.height * target_ar)
                        left = (im.width - new_w) // 2
                        im = im.crop((left, 0, left + new_w, im.height))
                    else:
                        new_h = int(im.width / target_ar)
                        top = (im.height - new_h) // 2
                        im = im.crop((0, top, im.width, top + new_h))
                    im = im.resize((tw, th), Image.Resampling.LANCZOS)
                    im.save(dest, "JPEG", quality=90)
                    print(f"  OK {dest_name} (Wikimedia {tw}x{th})")
                    return True
                except Exception as ex:
                    print(f"  skip {h.get('title')}: {ex}")
        except Exception as e:
            print(f"  search err ({q}): {e}")
    return False


def _load_font(size: int, bold: bool = True):
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/timesbd.ttf" if bold else "C:/Windows/Fonts/times.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    for path in candidates:
        if os.path.isfile(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()


def make_nyse_floor_fallback(dest_name: str = "nyse_floor.jpg"):
    """Deterministic high-res photographic halftone trading floor artwork."""
    w, h = 1920, 1080
    rng = np.random.default_rng(8012)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)

    # Dramatic architectural hall perspective lighting
    rad = np.exp(-(((xx - 980) / 760) ** 2 + ((yy - 430) / 480) ** 2))
    base = 28.0 + 135.0 * rad

    # Multi-scale ambient depth noise
    n1 = Image.fromarray((rng.random((h // 16, w // 16)) * 255).astype(np.uint8)).resize(
        (w, h), Image.Resampling.BICUBIC
    )
    base += (np.asarray(n1, dtype=np.float32) - 128.0) * 0.25
    base = np.clip(base, 12, 230)
    rgb = np.stack([base, base * 0.98, base * 0.95], axis=2).astype(np.uint8)
    im = Image.fromarray(rgb, "RGB")
    dr = ImageDraw.Draw(im)

    # Classical NYSE colonnade pillars & arched windows in background
    for px in [180, 460, 1460, 1740]:
        dr.rectangle([px - 42, 40, px + 42, 740], fill=(42, 42, 44), outline=(110, 108, 104), width=2)
        for fl in range(-32, 34, 14):
            dr.line([px + fl, 60, px + fl, 720], fill=(64, 62, 60), width=2)

    # Large arched exchange windows with dramatic light shafts
    for wx in [700, 960, 1220]:
        dr.rounded_rectangle([wx - 95, 70, wx + 95, 520], radius=90, fill=(168, 165, 158), outline=(72, 70, 68), width=4)
        for bar in range(-60, 65, 30):
            dr.line([wx + bar, 85, wx + bar, 515], fill=(54, 52, 50), width=3)

    # Central trading floor electronic ticker & post kiosks (2012 era)
    dr.rounded_rectangle([500, 456, 1420, 624], radius=14, fill=(22, 24, 28), outline=(165, 162, 154), width=3)
    f_lg = _load_font(42, bold=True)
    f_sm = _load_font(22, bold=True)
    dr.text((542, 484), "AUGUST 1, 2012  |  09:30:00 EDT", fill=(238, 234, 224), font=f_lg)
    dr.text((544, 554), "NYSE  ·  KCG -62.4%  ·  SMARS ROUTING ALERT  ·  154 SYMBOLS", fill=(198, 194, 186), font=f_sm)

    # Crowd/desk silhouettes along lower trading floor
    for i in range(42):
        sx = int(120 + i * 42 + rng.integers(-12, 12))
        sy = int(660 + rng.integers(10, 160))
        sh = int(rng.integers(120, 220))
        sw = int(rng.integers(32, 54))
        tone = int(rng.integers(18, 52))
        dr.ellipse([sx - sw // 3, sy - 34, sx + sw // 3, sy + 4], fill=(tone, tone, tone))
        dr.rounded_rectangle([sx - sw // 2, sy, sx + sw // 2, sy + sh], radius=12, fill=(tone, tone, tone))

    # Trading floor desks
    dr.rectangle([0, 810, w, h], fill=(24, 24, 26))
    for dx in range(80, 1820, 260):
        dr.rectangle([dx, 760, dx + 210, 850], fill=(38, 38, 42), outline=(110, 108, 104), width=2)
        dr.rectangle([dx + 22, 718, dx + 92, 760], fill=(150, 152, 148), outline=(30, 30, 32), width=2)
        dr.rectangle([dx + 114, 718, dx + 184, 760], fill=(135, 138, 136), outline=(30, 30, 32), width=2)

    # Photographic grain + halftone softness
    im = im.filter(ImageFilter.GaussianBlur(0.8))
    arr = np.asarray(im, dtype=np.float32)
    arr += rng.normal(0, 8.5, arr.shape)
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    Image.fromarray(arr, "RGB").save(os.path.join(OUT, dest_name), "JPEG", quality=90)
    print(f"  GEN {dest_name} (archival halftone fallback)")


def make_hudson_map():
    """
    Crisp 1920x1080 dark editorial cartographic relief map of
    Jersey City, NJ (West) <-> Hudson River <-> Lower Manhattan / Wall Street (East).
    Designed so MapDiorama3D markers align accurately with geography.
    """
    w, h = 1920, 1080
    rng = np.random.default_rng(20120801)

    # Topographic noise terrain base
    terrain = np.zeros((h, w), dtype=np.float32)
    for scale, weight in [(14, 0.45), (5, 0.30), (1.8, 0.25)]:
        sh, sw = max(8, int(h / (scale * 8))), max(8, int(w / (scale * 8)))
        n = rng.random((sh, sw), dtype=np.float32)
        im_n = Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
        terrain += (np.asarray(im_n, dtype=np.float32) / 255.0) * weight
    terrain = np.clip(terrain, 0, 1)

    # Crisp dark slate landmass with lifted contrast for 3D diorama mode
    r = np.clip(52 + terrain * 36, 0, 255)
    g = np.clip(62 + terrain * 40, 0, 255)
    b = np.clip(70 + terrain * 42, 0, 255)
    im = Image.fromarray(np.stack([r, g, b], axis=2).astype(np.uint8), "RGB")
    dr = ImageDraw.Draw(im)

    # Hudson River channel + Upper Bay (x ~ 760..1120 curving gently toward harbor)
    river_poly = [
        (830, 0),
        (1110, 0),
        (1085, 220),
        (1070, 440),
        (1095, 680),
        (1150, 860),
        (1240, 1080),
        (690, 1080),
        (735, 840),
        (770, 580),
        (790, 320),
        (830, 0),
    ]
    dr.polygon(river_poly, fill=(14, 28, 34))

    # East River flanking Manhattan's east side (x ~ 1620..1920)
    east_river_poly = [
        (1660, 0),
        (1920, 0),
        (1920, 1080),
        (1390, 1080),
        (1505, 880),
        (1610, 660),
        (1640, 340),
    ]
    dr.polygon(east_river_poly, fill=(14, 28, 34))

    # Subtle bathymetry glow lines inside river
    for offset in [-14, 0, 14]:
        pts = [(x + offset, y) for (x, y) in [(960, 0), (935, 260), (925, 520), (945, 780), (980, 1080)]]
        dr.line(pts, fill=(24, 58, 68), width=3)

    # Manhattan street grid blocks (Lower Manhattan / Financial District x=1110..1600)
    for gx in range(1120, 1590, 46):
        dr.line([(gx, 60), (gx - 25, 920)], fill=(96, 108, 116), width=2)
    for gy in range(80, 960, 38):
        dr.line([(1090, gy), (1620, gy - 18)], fill=(92, 104, 112), width=2)

    # Jersey City / Hoboken waterfront street grid (x=140..760)
    for gx in range(120, 760, 54):
        dr.line([(gx, 40), (gx + 18, 980)], fill=(92, 104, 112), width=2)
    for gy in range(60, 1020, 44):
        dr.line([(60, gy), (770, gy + 12)], fill=(88, 100, 108), width=2)

    # Coastline outlines & piers
    west_shore = [(830, 0), (790, 320), (770, 580), (735, 840), (690, 1080)]
    manh_west = [(1110, 0), (1085, 220), (1070, 440), (1095, 680), (1150, 860), (1240, 1080)]
    manh_east = [(1660, 0), (1640, 340), (1610, 660), (1505, 880), (1390, 1080)]
    dr.line(west_shore, fill=(156, 178, 188), width=5)
    dr.line(manh_west, fill=(156, 178, 188), width=5)
    dr.line(manh_east, fill=(156, 178, 188), width=5)

    # Piers along Jersey City & Manhattan waterfronts
    for py in range(280, 780, 68):
        dr.line([(760, py), (835, py)], fill=(96, 114, 122), width=4)
        dr.line([(1035, py + 20), (1095, py + 20)], fill=(96, 114, 122), width=4)

    # Subtle Holland Tunnel / cross-river fiber corridor dashed line
    for step in range(0, 10):
        x0 = 755 + step * 35
        x1 = x0 + 20
        y0 = 565 - step * 3
        dr.line([(x0, y0), (x1, y0 - 2)], fill=(45, 135, 142), width=3)

    # Editorial geographic labels
    f_reg = _load_font(30, bold=True)
    f_sub = _load_font(22, bold=True)
    dr.text((290, 320), "NEW JERSEY", fill=(158, 174, 182), font=f_reg)
    dr.text((290, 360), "JERSEY CITY WATERFRONT", fill=(122, 138, 146), font=f_sub)
    dr.text((845, 430), "HUDSON RIVER", fill=(78, 148, 158), font=f_sub)
    dr.text((1205, 320), "MANHATTAN", fill=(166, 178, 184), font=f_reg)
    dr.text((1185, 725), "FINANCIAL DISTRICT", fill=(138, 150, 156), font=f_sub)

    im = im.filter(ImageFilter.GaussianBlur(0.45))
    arr = np.asarray(im, dtype=np.float32)
    arr += rng.normal(0, 4.0, arr.shape)
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    Image.fromarray(arr, "RGB").save(os.path.join(OUT, "hudson_map.jpg"), "JPEG", quality=90)
    print("  GEN hudson_map.jpg")


def make_paper_texture():
    """Aged newsprint fiber texture (1400x900)."""
    w, h = 1400, 900
    rng = np.random.default_rng(202)
    base = np.zeros((h, w), dtype=np.float32)
    for scale, weight in [(10, 0.45), (3, 0.30), (1, 0.25)]:
        sh, sw = max(8, int(h / (scale * 10))), max(8, int(w / (scale * 10)))
        n = rng.random((sh, sw), dtype=np.float32)
        im = Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
        base += (np.asarray(im, dtype=np.float32) / 255.0) * weight
    base += rng.normal(0, 0.025, (h, w)).astype(np.float32)
    base = np.clip(base, 0, 1)
    r = np.clip(218 + (base - 0.5) * 34, 0, 255)
    g = np.clip(213 + (base - 0.5) * 32, 0, 255)
    b = np.clip(202 + (base - 0.5) * 30, 0, 255)
    im = Image.fromarray(np.stack([r, g, b], axis=2).astype(np.uint8), "RGB")
    im.save(os.path.join(OUT, "paper_tex.jpg"), "JPEG", quality=88)
    print("  GEN paper_tex.jpg")


def make_crimson_desk():
    """Textured dark crimson/mahogany documentary table surface (1920x1080)."""
    w, h = 1920, 1080
    rng = np.random.default_rng(404)
    base = np.zeros((h, w), dtype=np.float32)
    for scale, weight in [(12, 0.42), (4, 0.33), (1.2, 0.25)]:
        sh, sw = max(8, int(h / (scale * 8))), max(8, int(w / (scale * 8)))
        n = rng.random((sh, sw), dtype=np.float32)
        im = Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
        base += (np.asarray(im, dtype=np.float32) / 255.0) * weight
    base += rng.normal(0, 0.03, (h, w)).astype(np.float32)
    base = np.clip(base, 0, 1)

    r = np.clip(78 + base * 56, 0, 255)
    g = np.clip(18 + base * 18, 0, 255)
    b = np.clip(20 + base * 20, 0, 255)
    im = Image.fromarray(np.stack([r, g, b], axis=2).astype(np.uint8), "RGB")
    im.save(os.path.join(OUT, "crimson_desk.jpg"), "JPEG", quality=88)
    print("  GEN crimson_desk.jpg")


def make_crash_thumb_fallback(dest_name: str = "crash_thumb.jpg"):
    """Monochrome archival stock crash & trading desk thumbnail (960x640)."""
    w, h = 960, 640
    rng = np.random.default_rng(999)
    arr = np.full((h, w), 34.0, dtype=np.float32)
    n1 = Image.fromarray((rng.random((h // 12, w // 12)) * 255).astype(np.uint8)).resize(
        (w, h), Image.Resampling.BICUBIC
    )
    arr += (np.asarray(n1, dtype=np.float32) - 128.0) * 0.22
    arr = np.clip(arr, 14, 90)
    im = Image.fromarray(np.stack([arr, arr, arr], axis=2).astype(np.uint8), "RGB")
    dr = ImageDraw.Draw(im)

    # Chart grid
    for gx in range(80, 900, 80):
        dr.line([(gx, 60), (gx, 560)], fill=(74, 74, 74), width=1)
    for gy in range(80, 560, 60):
        dr.line([(60, gy), (900, gy)], fill=(74, 74, 74), width=1)

    # Plunging KCG / market curve (framed strictly inside central 160..800 crop-safe zone)
    pts = [
        (175, 130),
        (245, 126),
        (315, 136),
        (375, 132),
        (435, 200),
        (505, 265),
        (585, 325),
        (675, 375),
        (780, 415),
    ]
    dr.line(pts, fill=(238, 238, 238), width=8)
    for px, py in pts[4:]:
        dr.ellipse([px - 7, py - 7, px + 7, py + 7], fill=(255, 255, 255))

    # Crisp label stamp centered inside central 640x640 crop-safe zone [200..760]
    f_lbl = _load_font(26, bold=True)
    dr.rectangle([200, 445, 760, 515], fill=(225, 225, 225))
    dr.text((480, 480), "KCG  -62.4%  09:30-10:15", fill=(18, 18, 18), font=f_lbl, anchor="mm")

    arr2 = np.asarray(im, dtype=np.float32) + rng.normal(0, 7.0, (h, w, 3))
    arr2 = np.clip(arr2, 0, 255).astype(np.uint8)
    Image.fromarray(arr2, "RGB").save(os.path.join(OUT, dest_name), "JPEG", quality=90)
    print(f"  GEN {dest_name} (archival halftone chart)")


def make_market_grid():
    """Textured dark financial market-grid / candlestick backdrop (1920x1080)."""
    w, h = 1920, 1080
    rng = np.random.default_rng(777)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rad = np.exp(-(((xx - 960) / 860) ** 2 + ((yy - 540) / 560) ** 2))
    r = np.clip(10 + 18 * rad, 0, 255)
    g = np.clip(22 + 34 * rad, 0, 255)
    b = np.clip(24 + 32 * rad, 0, 255)
    im = Image.fromarray(np.stack([r, g, b], axis=2).astype(np.uint8), "RGB")
    dr = ImageDraw.Draw(im)

    # Subtle chart grid
    for gx in range(0, w, 64):
        dr.line([(gx, 0), (gx, h)], fill=(20, 56, 54), width=1)
    for gy in range(0, h, 64):
        dr.line([(0, gy), (w, gy)], fill=(20, 56, 54), width=1)

    # Background translucent candlesticks & order-book bars
    y_val = 520.0
    for idx, cx in enumerate(range(80, 1860, 44)):
        delta = float(rng.normal(-4.5 if idx > 18 else 1.5, 28.0))
        y_next = float(np.clip(y_val + delta, 160, 920))
        top = min(y_val, y_next)
        bot = max(y_val, y_next) + 12
        wick_top = max(80, int(top - rng.integers(18, 65)))
        wick_bot = min(1000, int(bot + rng.integers(18, 65)))
        col = (34, 118, 108) if y_next < y_val else (126, 42, 48)
        dr.line([(cx, wick_top), (cx, wick_bot)], fill=col, width=3)
        dr.rectangle([cx - 10, int(top), cx + 10, int(bot)], fill=col)
        y_val = y_next

    im = im.filter(ImageFilter.GaussianBlur(1.0))
    im.save(os.path.join(OUT, "market_grid.png"), "PNG")
    print("  GEN market_grid.png")


def make_cloud_png(name: str, seed: int, w: int = 900, h: int = 420):
    """Volumetric puffy sunlit cumulus cloud RGBA PNG for 3D map foreground/background."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    alpha = np.zeros((h, w), dtype=np.float32)
    for _ in range(18):
        cx = w * (0.18 + 0.64 * rng.random())
        cy = h * (0.35 + 0.28 * rng.random())
        rx = w * (0.09 + 0.13 * rng.random())
        ry = h * (0.14 + 0.18 * rng.random())
        d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
        alpha = np.maximum(alpha, np.exp(-d * 1.45) * (0.75 + 0.25 * rng.random()))

    n1 = Image.fromarray((rng.random((h // 18, w // 18)) * 255).astype(np.uint8)).resize(
        (w, h), Image.Resampling.BICUBIC
    )
    n2 = Image.fromarray((rng.random((h // 6, w // 6)) * 255).astype(np.uint8)).resize(
        (w, h), Image.Resampling.BICUBIC
    )
    nf = 0.65 * (np.asarray(n1, np.float32) / 255.0) + 0.35 * (np.asarray(n2, np.float32) / 255.0)
    alpha = np.clip((alpha * (0.55 + 0.78 * nf) - 0.18) * 1.45, 0, 1)
    edge_x = np.sin(np.pi * xx / w) ** 0.45
    edge_y = np.sin(np.pi * yy / h) ** 0.55
    alpha *= edge_x * edge_y

    shade = np.clip(1.0 - (yy / h) * 0.42 + (nf - 0.5) * 0.18, 0.58, 1.0)
    rgb = np.stack(
        [
            np.clip(248 * shade, 0, 255),
            np.clip(250 * shade, 0, 255),
            np.clip(255 * np.minimum(1.0, shade + 0.03), 0, 255),
        ],
        axis=2,
    )
    rgba = np.concatenate([rgb, (alpha * 255)[:, :, None]], axis=2).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(os.path.join(OUT, name), "PNG")
    print(f"  GEN {name}")


def make_grain_png():
    """Tileable 35mm documentary film grain overlay (512x512)."""
    rng = np.random.default_rng(303)
    g = np.clip(128 + rng.normal(0, 38, (512, 512)), 0, 255).astype(np.uint8)
    rgb = np.stack([g, g, g], axis=2)
    Image.fromarray(rgb, "RGB").save(os.path.join(OUT, "grain.png"), "PNG")
    print("  GEN grain.png")


if __name__ == "__main__":
    print("=== GENERATING KNIGHT CAPITAL DOCUMENTARY ASSETS ===")
    # Deterministic 2012-era archival artwork (zero post-2021 SPAC tickers or facade mismatch)
    make_nyse_floor_fallback("nyse_floor.jpg")
    make_crash_thumb_fallback("crash_thumb.jpg")
    make_hudson_map()
    make_paper_texture()
    make_crimson_desk()
    make_market_grid()
    make_cloud_png("cloud_a.png", 11, 900, 400)
    make_cloud_png("cloud_b.png", 29, 760, 360)
    make_grain_png()

    print("=== PUBLIC/KNIGHT ASSETS SUMMARY ===")
    for fn in sorted(os.listdir(OUT)):
        print(f"  {fn}: {os.path.getsize(os.path.join(OUT, fn)) / 1e3:.1f} KB")

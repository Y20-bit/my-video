import json
import os
import urllib.parse
import urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = r"e:\my-video\public\suezdoc"
os.makedirs(OUT, exist_ok=True)
HEADERS = {"User-Agent": "SuezDocEditorial/1.0 (https://github.com/Y20-bit/my-video)"}


def search_commons(query, limit=8, require_mime=("image/jpeg", "image/png"), min_w=900):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search",
        "gsrsearch": f"filetype:bitmap {query}", "gsrnamespace": 6, "gsrlimit": limit,
        "prop": "imageinfo", "iiprop": "url|size|mime", "iiurlwidth": 1920,
    })
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        data = json.loads(r.read().decode())
    pages = list(data.get("query", {}).get("pages", {}).values())
    res = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime") in require_mime and ii.get("width", 0) >= min_w:
            res.append({
                "title": p["title"],
                "w": ii["width"],
                "h": ii["height"],
                "mime": ii["mime"],
                "url": ii.get("thumburl") or ii.get("url"),
            })
    res.sort(key=lambda x: x["w"], reverse=True)
    return res


def download(url, dest):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=35) as r:
        raw = r.read()
    with open(dest, "wb") as f:
        f.write(raw)
    print(f"  DL {os.path.basename(dest)} ({len(raw)/1e3:.1f} KB)")
    return True


def try_fetch(label, queries, dest_name, min_w=900, prefer_landscape=True):
    dest = os.path.join(OUT, dest_name)
    for q in queries:
        try:
            hits = search_commons(q, 10, min_w=min_w)
            if prefer_landscape:
                land = [h for h in hits if h["w"] >= h["h"] * 1.1]
                if land:
                    hits = land
            for h in hits[:3]:
                try:
                    print(f"[{label}] trying {h['w']}x{h['h']} {h['title']}")
                    download(h["url"], dest)
                    # Verify valid image via PIL
                    im = Image.open(dest)
                    im.verify()
                    # Re-open and clamp max width to 1920 for fast CI bundle
                    im = Image.open(dest).convert("RGB" if dest_name.endswith(".jpg") else "RGBA")
                    if im.width > 1920:
                        nh = int(im.height * 1920 / im.width)
                        im = im.resize((1920, nh), Image.Resampling.LANCZOS)
                    if dest_name.endswith(".jpg"):
                        im.save(dest, "JPEG", quality=90)
                    else:
                        im.save(dest, "PNG")
                    print(f"  OK {dest_name} final={im.size}")
                    return True
                except Exception as ex:
                    print(f"  skip {h['title']}: {ex}")
        except Exception as e:
            print(f"  search err ({q}): {e}")
    return False


def make_cracked_concrete():
    """High-res weathered cracked concrete slab matching seq1_newspaper_slam.jpg."""
    w, h = 1920, 1080
    rng = np.random.default_rng(101)
    # Multi-octave fBm noise using upscaled Gaussian fields
    base = np.zeros((h, w), dtype=np.float32)
    for scale, weight in [(12, 0.35), (4, 0.30), (1.5, 0.20), (0.6, 0.15)]:
        sh, sw = max(8, int(h / (scale * 8))), max(8, int(w / (scale * 8)))
        n = rng.random((sh, sw), dtype=np.float32)
        im = Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
        base += (np.asarray(im, dtype=np.float32) / 255.0) * weight

    # Fine grit
    base += rng.normal(0, 0.045, (h, w)).astype(np.float32)
    base = np.clip(base, 0, 1)
    # Neutral warm-grey cement palette (#8C8982 -> #BEB9AF)
    r = np.clip(115 + base * 95, 0, 255)
    g = np.clip(112 + base * 92, 0, 255)
    b = np.clip(104 + base * 86, 0, 255)
    im = Image.fromarray(np.stack([r, g, b], axis=2).astype(np.uint8), "RGB")

    # Draw realistic branching surface cracks
    dr = ImageDraw.Draw(im)
    for _ in range(16):
        x, y = rng.uniform(80, w - 80), rng.uniform(60, h - 60)
        ang = rng.uniform(0, np.pi * 2)
        pts = [(x, y)]
        for _step in range(int(rng.integers(14, 34))):
            ang += rng.normal(0, 0.38)
            dist = rng.uniform(14, 34)
            x += np.cos(ang) * dist
            y += np.sin(ang) * dist
            pts.append((x, y))
        dr.line(pts, fill=(42, 40, 36), width=int(rng.integers(2, 4)))
        # Highlight bevel edge
        pts2 = [(px + 1.5, py + 1.5) for px, py in pts]
        dr.line(pts2, fill=(195, 190, 180), width=1)

    # Subtle grime speckles
    im = im.filter(ImageFilter.GaussianBlur(0.35))
    im.save(os.path.join(OUT, "concrete_bg.jpg"), "JPEG", quality=88)
    print("  GEN concrete_bg.jpg")


def make_paper_texture():
    """Torn-edge cream editorial newsprint fiber texture (seq3_article_highlight.jpg)."""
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
    r = np.clip(212 + (base - 0.5) * 32, 0, 255)
    g = np.clip(208 + (base - 0.5) * 30, 0, 255)
    b = np.clip(198 + (base - 0.5) * 28, 0, 255)
    im = Image.fromarray(np.stack([r, g, b], axis=2).astype(np.uint8), "RGB")
    im.save(os.path.join(OUT, "paper_tex.jpg"), "JPEG", quality=88)
    print("  GEN paper_tex.jpg")


def make_cloud_png(name, seed, w=900, h=420):
    """Volumetric puffy white cumulus cloud RGBA PNG for 3D map foreground parallax."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    alpha = np.zeros((h, w), dtype=np.float32)
    # Cluster of billowing Gaussian lobes + soft bottom flattening
    n_lobes = 16
    for i in range(n_lobes):
        cx = w * (0.20 + 0.60 * rng.random())
        cy = h * (0.36 + 0.28 * rng.random())
        rx = w * (0.09 + 0.13 * rng.random())
        ry = h * (0.14 + 0.18 * rng.random())
        d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
        alpha = np.maximum(alpha, np.exp(-d * 1.45) * (0.75 + 0.25 * rng.random()))

    # Perturb edges with multi-scale noise for realistic wispy cotton texture
    n1 = Image.fromarray((rng.random((h // 18, w // 18)) * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
    n2 = Image.fromarray((rng.random((h // 6, w // 6)) * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
    nf = 0.65 * (np.asarray(n1, np.float32) / 255.0) + 0.35 * (np.asarray(n2, np.float32) / 255.0)
    alpha = np.clip((alpha * (0.55 + 0.78 * nf) - 0.18) * 1.45, 0, 1)
    # Soft fade edges so zero box clipping
    edge_x = np.sin(np.pi * xx / w) ** 0.45
    edge_y = np.sin(np.pi * yy / h) ** 0.55
    alpha *= edge_x * edge_y

    # Top-lit shading (crisp white sunlit crowns, cool soft slate underside)
    shade = np.clip(1.0 - (yy / h) * 0.42 + (nf - 0.5) * 0.18, 0.58, 1.0)
    rgb = np.stack([
        np.clip(248 * shade, 0, 255),
        np.clip(250 * shade, 0, 255),
        np.clip(255 * np.minimum(1.0, shade + 0.03), 0, 255),
    ], axis=2)
    rgba = np.concatenate([rgb, (alpha * 255)[:, :, None]], axis=2).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(os.path.join(OUT, name), "PNG")
    print(f"  GEN {name}")


def make_grain_png():
    """Tileable 35mm documentary film grain overlay."""
    rng = np.random.default_rng(303)
    g = np.clip(128 + rng.normal(0, 38, (512, 512)), 0, 255).astype(np.uint8)
    rgb = np.stack([g, g, g], axis=2)
    Image.fromarray(rgb, "RGB").save(os.path.join(OUT, "grain.png"), "PNG")
    print("  GEN grain.png")


if __name__ == "__main__":
    print("=== FETCHING REAL WIKIMEDIA / NASA PHOTOGRAPHS ===")
    try_fetch("ever_given_stuck", [
        "Ever Given Suez 2021 satellite",
        "Ever Given stuck Suez Canal",
        "Ever Given 2021",
    ], "ever_given_stuck.jpg", min_w=900)

    try_fetch("ever_given_close", [
        "Ever Given container ship",
        "Ever Given Suez",
    ], "ever_given_close.jpg", min_w=900)

    try_fetch("suez_satellite", [
        "Suez Canal NASA",
        "Sinai Peninsula NASA satellite",
        "Suez Canal ISS",
    ], "suez_satellite.jpg", min_w=1000)

    print("=== GENERATING HIGH-RES EDITORIAL OVERLAY TEXTURES ===")
    make_cracked_concrete()
    make_paper_texture()
    make_cloud_png("cloud_a.png", 11, 900, 400)
    make_cloud_png("cloud_b.png", 29, 760, 360)
    make_grain_png()
    print("=== DONE ===")
    for fn in sorted(os.listdir(OUT)):
        print(f"  {fn}: {os.path.getsize(os.path.join(OUT, fn))/1e3:.1f} KB")

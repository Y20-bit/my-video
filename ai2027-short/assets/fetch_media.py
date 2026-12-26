#!/usr/bin/env python3
"""
Curate & normalize real CC / Public-Domain stock video B-roll, photography,
archival portraits, and NASA/Natural-Earth satellite maps for Ai2027Doc.

Outputs:
  - public/ai2027/video/*.mp4   (CFR 30fps, 1280x720, H.264 yuv420p, crf 24, -an)
  - public/ai2027/img/*.jpg     (<= 1920px wide RGB JPEG)
  - public/ai2027/media_manifest.json
  - public/ai2027/ATTRIBUTION.md
"""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import html
import json
import os
import re
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

UA = "Ai2027DocBot/1.0 (https://github.com/Y20-bit/my-video; documentary-research)"


def http_get_json(url: str, retries: int = 4) -> Any:
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                ra = e.headers.get("Retry-After")
                wait = float(ra) + 1.0 if ra and ra.isdigit() else 5.0 * (attempt + 1)
                time.sleep(wait)
                continue
            if attempt == retries - 1:
                raise
            time.sleep(1.5 * (attempt + 1))
        except Exception:
            if attempt == retries - 1:
                raise
            time.sleep(1.5 * (attempt + 1))


def http_download(url: str, dst: str, retries: int = 4) -> None:
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=180) as r, open(dst, "wb") as f:
                while True:
                    chunk = r.read(1024 * 128)
                    if not chunk:
                        break
                    f.write(chunk)
            return
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                time.sleep(5.0 * (attempt + 1))
                continue
            if attempt == retries - 1:
                raise
            time.sleep(2.0 * (attempt + 1))
        except Exception:
            if attempt == retries - 1:
                raise
            time.sleep(2.0 * (attempt + 1))


def strip_html(s: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def resolve_wikimedia_batch(titles: List[str]) -> Dict[str, Dict[str, Any]]:
    """Batch resolve up to 35 Wikimedia File titles per request to avoid rate limits."""
    out: Dict[str, Dict[str, Any]] = {}
    unique = list(dict.fromkeys(titles))
    for i in range(0, len(unique), 30):
        batch = unique[i:i + 30]
        params = {
            "action": "query",
            "titles": "|".join(batch),
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "format": "json",
        }
        url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
        data = http_get_json(url)
        q = data.get("query", {})
        norm_map = {n["to"]: n["from"] for n in q.get("normalized", [])}
        for p in q.get("pages", {}).values():
            ii = (p.get("imageinfo") or [{}])[0]
            if not ii or not ii.get("url"):
                continue
            meta = ii.get("extmetadata", {})
            dl_url = ii.get("url", "").split("?utm_source=")[0]
            title_canon = p["title"]
            desc_url = ii.get("descriptionurl", f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title_canon)}")
            rec = {
                "url": dl_url,
                "orig_url": dl_url,
                "source_page": desc_url,
                "title": strip_html(meta.get("ObjectName", {}).get("value") or title_canon.replace("File:", "")),
                "author": strip_html(meta.get("Artist", {}).get("value") or "Wikimedia Commons contributor"),
                "license": strip_html(meta.get("LicenseShortName", {}).get("value") or "CC / Public Domain"),
                "width": ii.get("width", 0),
                "height": ii.get("height", 0),
                "duration": ii.get("duration", 0),
            }
            out[title_canon] = rec
            if title_canon in norm_map:
                out[norm_map[title_canon]] = rec
        time.sleep(0.6)
    return out


def resolve_wikimedia_file(title: str, thumb_width: Optional[int] = None) -> Dict[str, Any]:
    params: Dict[str, Any] = {
        "action": "query",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "format": "json",
    }
    if thumb_width:
        params["iiurlwidth"] = thumb_width
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    data = http_get_json(url)
    pages = data.get("query", {}).get("pages", {})
    for p in pages.values():
        ii = (p.get("imageinfo") or [{}])[0]
        if not ii:
            continue
        meta = ii.get("extmetadata", {})
        dl_url = ii.get("thumburl") if (thumb_width and ii.get("thumburl")) else ii.get("url")
        dl_url = dl_url.split("?utm_source=")[0]
        desc_url = ii.get("descriptionurl", f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title)}")
        return {
            "url": dl_url,
            "orig_url": ii.get("url", "").split("?utm_source=")[0],
            "source_page": desc_url,
            "title": strip_html(meta.get("ObjectName", {}).get("value") or title.replace("File:", "")),
            "author": strip_html(meta.get("Artist", {}).get("value") or "Wikimedia Commons contributor"),
            "license": strip_html(meta.get("LicenseShortName", {}).get("value") or "CC / Public Domain"),
            "width": ii.get("width", 0),
            "height": ii.get("height", 0),
            "duration": ii.get("duration", 0),
        }
    raise RuntimeError(f"Wikimedia file not found: {title}")


def resolve_nasa_video(nasa_id: str) -> Dict[str, Any]:
    search_url = "https://images-api.nasa.gov/search?" + urllib.parse.urlencode({"nasa_id": nasa_id})
    sdata = http_get_json(search_url)
    items = sdata.get("collection", {}).get("items", [])
    if not items:
        raise RuntimeError(f"NASA item not found: {nasa_id}")
    it = items[0]
    dat = (it.get("data") or [{}])[0]
    href_url = urllib.parse.quote(it["href"], safe=":/?#[]@!$&'()*+,;=%")
    assets = http_get_json(href_url)
    mp4s = [a for a in assets if a.lower().endswith(".mp4")]
    chosen = None
    for pref in ("~medium.mp4", "~large.mp4", "~orig.mp4"):
        for a in mp4s:
            if a.endswith(pref):
                chosen = a
                break
        if chosen:
            break
    if not chosen and mp4s:
        chosen = mp4s[0]
    if not chosen:
        raise RuntimeError(f"No MP4 found for NASA {nasa_id}")
    chosen = urllib.parse.quote(chosen.replace("http://", "https://"), safe=":/?#[]@!$&'()*+,;=%")
    return {
        "url": chosen,
        "source_page": f"https://images.nasa.gov/details/{nasa_id}",
        "title": dat.get("title") or nasa_id,
        "author": dat.get("center") or "NASA",
        "license": "Public Domain (NASA)",
    }


def resolve_ia_video(identifier: str, prefer_sub: str = ".mp4") -> Dict[str, Any]:
    meta = http_get_json(f"https://archive.org/metadata/{identifier}")
    files = meta.get("files", [])
    md = meta.get("metadata", {})
    chosen = None
    for f in files:
        name = f.get("name", "")
        if name.lower().endswith(prefer_sub) and "ia_" not in name.lower():
            chosen = name
            break
    if not chosen:
        for f in files:
            name = f.get("name", "")
            if name.lower().endswith((".mp4", ".webm", ".ogv", ".mkv")):
                chosen = name
                break
    if not chosen:
        raise RuntimeError(f"No video file in IA item {identifier}")
    return {
        "url": f"https://archive.org/download/{identifier}/{urllib.parse.quote(chosen)}",
        "source_page": f"https://archive.org/details/{identifier}",
        "title": md.get("title") or identifier,
        "author": md.get("creator") or "Internet Archive contributor",
        "license": md.get("licenseurl") or "Creative Commons / Public Domain",
    }


def encode_video_cfr30(src_url_or_path: str, out_mp4: str, start_sec: float, dur_sec: float, is_http: bool, extra_vf: Optional[str] = None) -> None:
    os.makedirs(os.path.dirname(out_mp4), exist_ok=True)
    vf = "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720"
    if extra_vf:
        vf = f"{extra_vf},{vf}"

    last_err = ""
    for attempt in range(4):
        cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
        if is_http:
            cmd += ["-user_agent", UA, "-reconnect", "1", "-reconnect_streamed", "1", "-reconnect_delay_max", "4"]
        if start_sec > 0:
            cmd += ["-ss", f"{start_sec:.2f}"]
        cmd += [
            "-t", f"{dur_sec:.2f}",
            "-i", src_url_or_path,
            "-vf", vf,
            "-r", "30",
            "-fps_mode", "cfr",
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-crf", "24",
            "-g", "30",
            "-an",
            "-movflags", "+faststart",
            out_mp4,
        ]
        proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if proc.returncode == 0 and os.path.isfile(out_mp4) and os.path.getsize(out_mp4) >= 20_000:
            return
        last_err = proc.stderr[-400:]
        if os.path.isfile(out_mp4):
            try:
                os.remove(out_mp4)
            except OSError:
                pass
        if "429" in last_err and attempt < 3:
            time.sleep(12.0 * (attempt + 1))
            continue
        if attempt < 2:
            time.sleep(3.0 * (attempt + 1))
        else:
            break
    raise RuntimeError(f"FFmpeg encode failed for {out_mp4}: {last_err}")


def ffprobe_video(mp4_path: str) -> Dict[str, Any]:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-select_streams", "v:0",
            "-show_entries", "stream=width,height,r_frame_rate,nb_frames,duration",
            "-of", "json", mp4_path,
        ],
        text=True,
    )
    st = json.loads(out)["streams"][0]
    num, den = st["r_frame_rate"].split("/")
    fps = round(float(num) / float(den), 3)
    dur = round(float(st["duration"]), 3)
    frames = int(st.get("nb_frames") or round(dur * fps))
    return {
        "type": "video",
        "width": int(st["width"]),
        "height": int(st["height"]),
        "fps": fps,
        "durationSec": dur,
        "frames": frames,
        "bytes": os.path.getsize(mp4_path),
    }


def normalize_image(raw_path: str, out_jpg: str, max_w: int = 1920, crop_16_9: bool = False) -> Dict[str, Any]:
    os.makedirs(os.path.dirname(out_jpg), exist_ok=True)
    with Image.open(raw_path) as im:
        im = im.convert("RGB")
        if crop_16_9:
            w, h = im.size
            target_ratio = 16 / 9
            cur_ratio = w / h
            if cur_ratio > target_ratio:
                nw = int(h * target_ratio)
                x0 = (w - nw) // 2
                im = im.crop((x0, 0, x0 + nw, h))
            elif cur_ratio < target_ratio:
                nh = int(w / target_ratio)
                y0 = (h - nh) // 2
                im = im.crop((0, y0, w, y0 + nh))
        w, h = im.size
        if w > max_w:
            nh = max(1, int(round(h * (max_w / w))))
            im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
        im.save(out_jpg, "JPEG", quality=90, optimize=True)
        fw, fh = im.size
    return {
        "type": "image",
        "width": fw,
        "height": fh,
        "fps": None,
        "durationSec": None,
        "frames": None,
        "bytes": os.path.getsize(out_jpg),
    }


def _ensure_natural_earth_assets(cache_dir: str) -> Tuple[str, str, str, str, str]:
    """Download/extract 21600x10800 Natural Earth raster + 10m vector GeoJSONs into cache_dir."""
    ne_tif = os.path.join(cache_dir, "NE1_HR_LC_SR_W_DR.tif")
    ne_zip = os.path.join(cache_dir, "NE1_HR_LC_SR_W_DR.zip")
    if not os.path.isfile(ne_tif):
        if not os.path.isfile(ne_zip):
            print("Downloading Natural Earth 21600x10800 physical raster...")
            http_download("https://naciscdn.org/naturalearth/10m/raster/NE1_HR_LC_SR_W_DR.zip", ne_zip)
        with zipfile.ZipFile(ne_zip) as z:
            for name in z.namelist():
                if name.lower().endswith(".tif"):
                    z.extract(name, cache_dir)
                    break

    vec_urls = {
        "ne_10m_admin_0_countries.geojson": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson",
        "ne_10m_admin_1_states_provinces_lines.geojson": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces_lines.geojson",
        "ne_10m_lakes.geojson": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson",
        "ne_10m_coastline.geojson": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_coastline.geojson",
    }
    vec_paths = []
    for fn, url in vec_urls.items():
        p = os.path.join(cache_dir, fn)
        if not os.path.isfile(p):
            print(f"Downloading {fn}...")
            http_download(url, p)
        vec_paths.append(p)
    return ne_tif, vec_paths[0], vec_paths[1], vec_paths[2], vec_paths[3]


def build_regional_maps(cache_dir: str, img_dir: str) -> List[Dict[str, Any]]:
    """
    Build crisp 1920x1080 regional maps from 21600x10800 Natural Earth raster + 10m vector boundaries.
    Exact bounds matching MapFlyover2D Point-A-to-Point-B choreography:
      - us_map_relief.jpg:      [-136, -58] x [20, 52]
      - us_northeast_map.jpg:   [-78, -69]  x [38.5, 43.5]
      - pacific_asia_map.jpg:   [80E, 270E] x [2, 58]
      - turkey_europe_map.jpg:  [24, 40]    x [35.5, 44.5]
    """
    Image.MAX_IMAGE_PIXELS = None
    ne_tif, c_path, a1_path, lk_path, cs_path = _ensure_natural_earth_assets(cache_dir)

    with open(c_path, "r", encoding="utf-8") as f:
        countries_gj = json.load(f)
    with open(a1_path, "r", encoding="utf-8") as f:
        admin1_gj = json.load(f)
    with open(lk_path, "r", encoding="utf-8") as f:
        lakes_gj = json.load(f)
    with open(cs_path, "r", encoding="utf-8") as f:
        coast_gj = json.load(f)

    def iter_rings(geom):
        gt = geom.get("type")
        coords = geom.get("coordinates", [])
        if gt == "Polygon":
            for ring in coords:
                yield ring
        elif gt == "MultiPolygon":
            for poly in coords:
                for ring in poly:
                    yield ring
        elif gt == "LineString":
            yield coords
        elif gt == "MultiLineString":
            for line in coords:
                yield line

    def proj_pt(lon: float, lat: float, bnd: dict, sw: int, sh: int) -> Tuple[float, float]:
        if "lonEastMin" in bnd:
            lon_e = lon + 360.0 if lon < 0 else lon
            u = (lon_e - bnd["lonEastMin"]) / (bnd["lonEastMax"] - bnd["lonEastMin"])
        else:
            u = (lon - bnd["lonMin"]) / (bnd["lonMax"] - bnd["lonMin"])
        v = (bnd["latMax"] - lat) / (bnd["latMax"] - bnd["latMin"])
        return u * sw, v * sh

    def clip_runs(pts: List[Tuple[float, float]], sw: int) -> List[List[Tuple[float, float]]]:
        if len(pts) < 2:
            return []
        runs: List[List[Tuple[float, float]]] = []
        cur = [pts[0]]
        for i in range(1, len(pts)):
            if abs(pts[i][0] - pts[i - 1][0]) > sw * 0.45:
                if len(cur) >= 2:
                    runs.append(cur)
                cur = [pts[i]]
            else:
                cur.append(pts[i])
        if len(cur) >= 2:
            runs.append(cur)
        return runs

    records: List[Dict[str, Any]] = []
    specs = [
        ("us_map_relief.jpg", ["map", "usa", "stanford", "adp"], {"lonMin": -136, "lonMax": -58, "latMin": 20, "latMax": 52}, True, False),
        ("us_northeast_map.jpg", ["map", "northeast", "nyfed", "yale"], {"lonMin": -78, "lonMax": -69, "latMin": 38.5, "latMax": 43.5}, True, False),
        ("pacific_asia_map.jpg", ["map", "pacific", "beijing", "silicon_valley", "openbrain", "deepcent"], {"lonEastMin": 80, "lonEastMax": 270, "latMin": 2, "latMax": 58}, False, True),
        ("turkey_europe_map.jpg", ["map", "turkey", "ankara", "istanbul", "wharton", "education"], {"lonMin": 24, "lonMax": 40, "latMin": 35.5, "latMax": 44.5}, True, False),
    ]

    with Image.open(ne_tif) as base_img:
        base_img = base_img.convert("RGB")
        W, H = base_img.size  # 21600 x 10800

        for fn, tags, bnd, draw_admin1, pixel_water_mask in specs:
            y0 = max(0, int(round(((90.0 - bnd["latMax"]) / 180.0) * H)))
            y1 = min(H, int(round(((90.0 - bnd["latMin"]) / 180.0) * H)))

            if "lonEastMin" in bnd:
                half = W // 2
                x_e0 = int(round((bnd["lonEastMin"] / 360.0) * W))
                x_e1 = int(round((bnd["lonEastMax"] / 360.0) * W))
                strip = Image.new("RGB", (x_e1 - x_e0, y1 - y0))
                orig_x0 = half + x_e0
                strip.paste(base_img.crop((orig_x0, y0, W, y1)), (0, 0))
                strip.paste(base_img.crop((0, y0, x_e1 - half, y1)), (W - orig_x0, 0))
                crop = strip.resize((1920, 1080), Image.Resampling.LANCZOS)
            else:
                x0 = max(0, int(round(((bnd["lonMin"] + 180.0) / 360.0) * W)))
                x1 = min(W, int(round(((bnd["lonMax"] + 180.0) / 360.0) * W)))
                crop = base_img.crop((x0, y0, x1, y1)).resize((1920, 1080), Image.Resampling.LANCZOS)

            SW, SH = 3840, 2160
            arr = np.asarray(crop, dtype=np.float32)

            if pixel_water_mask:
                is_water = (
                    np.clip(((arr[:, :, 2] - arr[:, :, 0]) - 6.0) / 14.0, 0.0, 1.0)
                    * np.clip(((arr[:, :, 2] - arr[:, :, 1]) + 4.0) / 10.0, 0.0, 1.0)
                )
                m = (1.0 - is_water)[:, :, None]
            else:
                land_mask = Image.new("L", (SW, SH), 0)
                ld = ImageDraw.Draw(land_mask)
                for feat in countries_gj.get("features", []):
                    geom = feat.get("geometry")
                    if not geom:
                        continue
                    for ring in iter_rings(geom):
                        if len(ring) < 3:
                            continue
                        lons = [pt[0] for pt in ring]
                        if max(lons) - min(lons) > 180.0:
                            continue
                        pts = [proj_pt(pt[0], pt[1], bnd, SW, SH) for pt in ring]
                        ld.polygon(pts, fill=255)
                for feat in lakes_gj.get("features", []):
                    geom = feat.get("geometry")
                    if not geom:
                        continue
                    for ring in iter_rings(geom):
                        if len(ring) < 3:
                            continue
                        pts = [proj_pt(pt[0], pt[1], bnd, SW, SH) for pt in ring]
                        ld.polygon(pts, fill=0)
                m = (np.asarray(land_mask.resize((1920, 1080), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0)[:, :, None]

            land_arr = np.stack([
                np.clip(arr[:, :, 0] * 0.72 - 14.0, 12, 235),
                np.clip(arr[:, :, 1] * 0.78 - 6.0, 18, 235),
                np.clip(arr[:, :, 2] * 0.68 - 12.0, 14, 225),
            ], axis=-1)
            ocean_arr = np.stack([
                arr[:, :, 0] * 0.07 + 6.0,
                arr[:, :, 1] * 0.13 + 16.0,
                arr[:, :, 2] * 0.26 + 38.0,
            ], axis=-1)
            comp_img = Image.fromarray(np.clip(land_arr * m + ocean_arr * (1.0 - m), 0, 255).astype(np.uint8), "RGB")

            overlay = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
            od = ImageDraw.Draw(overlay)
            if draw_admin1:
                for feat in admin1_gj.get("features", []):
                    geom = feat.get("geometry")
                    if not geom:
                        continue
                    for line in iter_rings(geom):
                        pts = [proj_pt(pt[0], pt[1], bnd, SW, SH) for pt in line]
                        for run in clip_runs(pts, SW):
                            od.line(run, fill=(210, 230, 245, 78), width=2)
            for feat in countries_gj.get("features", []):
                geom = feat.get("geometry")
                if not geom:
                    continue
                for ring in iter_rings(geom):
                    pts = [proj_pt(pt[0], pt[1], bnd, SW, SH) for pt in ring]
                    for run in clip_runs(pts, SW):
                        od.line(run, fill=(235, 245, 255, 130), width=3)
            for feat in coast_gj.get("features", []):
                geom = feat.get("geometry")
                if not geom:
                    continue
                for line in iter_rings(geom):
                    pts = [proj_pt(pt[0], pt[1], bnd, SW, SH) for pt in line]
                    for run in clip_runs(pts, SW):
                        od.line(run, fill=(130, 210, 245, 140), width=3)

            final = Image.alpha_composite(comp_img.convert("RGBA"), overlay.resize((1920, 1080), Image.Resampling.LANCZOS)).convert("RGB")
            out_path = os.path.join(img_dir, fn)
            final.save(out_path, "JPEG", quality=93, optimize=True)
            records.append({"rel": f"ai2027/img/{fn}", "tags": tags, "mapBounds": bnd})

    return records


def build_soundbite_videos(
    meta_path: str,
    timeline_path: str,
    vid_dir: str,
    skip_existing: bool = False,
) -> Tuple[Dict[str, Dict[str, Any]], List[Dict[str, str]]]:
    """
    Trim & normalize real-world soundbite MP4s from soundbites_meta.json + timeline.json.
    Guarantees CFR 30fps 1280x720 yuv420p -an <= 10 MB and duration >= beatDurSec + 0.15s.
    """
    if not os.path.isfile(meta_path):
        return {}, []
    with open(meta_path, "r", encoding="utf-8") as f:
        sb_list = json.load(f).get("soundbites", [])

    beat_dur_by_id: Dict[str, float] = {}
    if os.path.isfile(timeline_path):
        with open(timeline_path, "r", encoding="utf-8") as f:
            tl = json.load(f)
        fps_tl = float(tl.get("fps") or 60.0)
        for ins in tl.get("soundbiteInserts", []):
            beat_dur_by_id[ins["id"]] = (ins["endFrame"] - ins["startFrame"]) / fps_tl

    man_entries: Dict[str, Dict[str, Any]] = {}
    attr_rows: List[Dict[str, str]] = []

    print(f"\n=== Trimming & encoding {len(sb_list)} soundbite MP4s (CRF 22, 1280x720, CFR 30fps) ===")
    for sb in sb_list:
        sb_id = sb["id"]
        src_vid = sb["srcVideoPath"]
        out_rel = sb["videoSrc"]
        out_mp4 = os.path.join("public", out_rel)
        os.makedirs(os.path.dirname(out_mp4), exist_ok=True)

        src_speech_start = float(sb["srcSpeechStartSec"])
        pre_pad = float(sb["prePadSec"])
        post_pad = float(sb["postPadSec"])
        sb_dur = float(sb["soundbiteDurSec"])
        beat_dur = beat_dur_by_id.get(sb_id, pre_pad + sb_dur + post_pad)

        trim_start = max(0.0, src_speech_start - pre_pad)
        missing_pre = max(0.0, pre_pad - src_speech_start)
        target_dur = max(pre_pad + sb_dur + post_pad + 0.22, beat_dur + 0.22)
        src_read_dur = max(0.5, target_dur - missing_pre + 0.15)

        if not (skip_existing and os.path.isfile(out_mp4) and os.path.getsize(out_mp4) > 20_000):
            if not os.path.isfile(src_vid):
                raise FileNotFoundError(f"Missing soundbite source video: {src_vid}")
            vf_parts = ["scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720"]
            if missing_pre > 0.005:
                vf_parts.append(f"tpad=start_duration={missing_pre:.3f}:start_mode=clone")
            vf_parts.append("tpad=stop_duration=0.250:stop_mode=clone")
            vf = ",".join(vf_parts)

            cmd = [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-i", src_vid,
                "-ss", f"{trim_start:.3f}",
                "-t", f"{src_read_dur:.3f}",
                "-vf", vf,
                "-t", f"{target_dur:.3f}",
                "-r", "30",
                "-fps_mode", "cfr",
                "-c:v", "libx264",
                "-pix_fmt", "yuv420p",
                "-crf", "22",
                "-g", "30",
                "-an",
                "-movflags", "+faststart",
                out_mp4,
            ]
            proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            if proc.returncode != 0 or not os.path.isfile(out_mp4):
                raise RuntimeError(f"FFmpeg soundbite trim failed for {sb_id}: {proc.stderr[-400:]}")
            print(f"  Trimmed {out_rel} (start={trim_start:.2f}s, padPre={missing_pre:.2f}s, target={target_dur:.2f}s)")
        else:
            print(f"  SKIP existing {out_rel}")

        probe = ffprobe_video(out_mp4)
        if probe["durationSec"] < beat_dur + 0.149:
            raise RuntimeError(
                f"Soundbite {sb_id} duration {probe['durationSec']}s < required {beat_dur + 0.15:.3f}s"
            )
        if probe["bytes"] > 10 * 1024 * 1024:
            raise RuntimeError(f"Soundbite {sb_id} exceeds 10 MB ({probe['bytes']} bytes)")

        probe["tags"] = ["soundbite", sb["beatId"], f"act{sb['act']}"]
        probe["speaker"] = sb["speaker"]
        probe["sourceLabel"] = sb["sourceLabel"]
        probe["sourceUrl"] = sb["sourceUrl"]
        probe["licenseOrContext"] = sb["licenseOrContext"]
        probe["trimRange"] = {
            "srcStartSec": round(trim_start, 3),
            "missingPrePadSec": round(missing_pre, 3),
            "durationSec": probe["durationSec"],
        }
        man_entries[out_rel] = probe

        attr_rows.append({
            "local": out_rel,
            "title": f"{sb['speaker']} — {sb['sourceLabel']}",
            "author": sb["speaker"],
            "license": sb["licenseOrContext"],
            "source": sb["sourceUrl"],
            "url": sb["sourceUrl"],
        })

    return man_entries, attr_rows


def build_glitched_spaghetti_from_photo(real_spaghetti_jpg: str, out_jpg: str) -> None:
    """Create stylized 2023 AI-artifact glitch comparison card from a real CC spaghetti photograph."""
    rng = np.random.default_rng(202707)
    with Image.open(real_spaghetti_jpg) as im:
        im = im.convert("RGB")
        w, h = 1280, 720
        src_r = im.width / im.height
        dst_r = w / h
        if src_r > dst_r:
            nw = int(im.height * dst_r)
            x0 = (im.width - nw) // 2
            im = im.crop((x0, 0, x0 + nw, im.height))
        else:
            nh = int(im.width / dst_r)
            y0 = (im.height - nh) // 2
            im = im.crop((0, y0, im.width, y0 + nh))
        im = im.resize((w, h), Image.Resampling.LANCZOS)
        im_blur = im.filter(ImageFilter.GaussianBlur(radius=3.5))
        small = im_blur.resize((w // 12, h // 12), Image.Resampling.BILINEAR).resize((w, h), Image.Resampling.NEAREST)
        arr = np.asarray(im_blur, dtype=np.float32) * 0.48 + np.asarray(small, dtype=np.float32) * 0.52

        for _ in range(38):
            y_s = int(rng.integers(0, h - 22))
            bh = int(rng.integers(4, 22))
            shift = int(rng.integers(-54, 55))
            arr[y_s:y_s + bh, :, 0] = np.roll(arr[y_s:y_s + bh, :, 0], shift, axis=1)
            arr[y_s:y_s + bh, :, 2] = np.roll(arr[y_s:y_s + bh, :, 2], -shift, axis=1)

        scan = (np.arange(h) % 4 == 0).astype(np.float32)[:, None, None] * 18.0
        noise = rng.normal(0.0, 8.0, (h, w, 3))
        arr = np.clip(arr - scan + noise, 0, 255).astype(np.uint8)
        Image.fromarray(arr, "RGB").save(out_jpg, "JPEG", quality=90, optimize=True)


# Curated 60+ real stock video clips covering Acts 1-6 (including 28+ new topical B-roll clips)
VIDEO_SPECS: List[Dict[str, Any]] = [
    # Existing core real B-roll
    {"out": "supercomputer_hall.mp4", "src": "nasa", "id": "ARC-20190821-AAV3214-ModularSupercomputer-BRollResource-NASAWeb", "ss": 92, "dur": 11, "tags": ["server", "datacenter", "supercomputer", "act1", "act4"]},
    {"out": "datacenter_corridor.mp4", "src": "nasa", "id": "ARC-20190821-AAV3214-ModularSupercomputer-BRollResource-NASAWeb", "ss": 122, "dur": 11, "tags": ["server", "datacenter", "racks", "act1", "act4", "act5"]},
    {"out": "earth_night_lights.mp4", "src": "nasa", "id": "GSFC_20170412_Lights_m12573_EarthAtNight", "ss": 12, "dur": 11, "tags": ["earth", "global", "imf", "network", "act1", "act4"]},
    {"out": "earth_orbit_4k.mp4", "src": "wm", "id": "File:ISS 4K Crew Earth Observations.webm", "ss": 8, "dur": 11, "tags": ["earth", "space", "global", "act1", "act4"]},
    {"out": "cityscape_dusk.mp4", "src": "wm", "id": "File:Cityscape at dusk.webm", "ss": 4, "dur": 11, "tags": ["city", "skyline", "urban", "act1", "act5"]},
    {"out": "scooter_street.mp4", "src": "wm", "id": "File:Daily Scooter Commute in Ljubljana – Episode 334 - POV Ride Experience.webm", "ss": 25, "dur": 11, "tags": ["scooter", "street", "phone_clip", "act1"]},
    {"out": "spaghetti_cooking.mp4", "src": "wm", "id": "File:Spaghetti with fresh sauce of coppery tomatoes with cuttlefish 2020.webm", "ss": 265, "dur": 10, "extra_vf": "crop=iw:ih*0.80:0:0", "tags": ["spaghetti", "food", "2026_realism", "act1"]},
    {"out": "airport_crowd.mp4", "src": "wm", "id": "File:Airport moving walkway.webm", "ss": 2, "dur": 10, "tags": ["crowd", "people", "modern", "act1", "act2"]},
    {"out": "ever_moving_city.mp4", "src": "wm", "id": "File:Ever-moving city.webm", "ss": 18, "dur": 11, "tags": ["city", "crowd", "traffic", "retired_watermark"]},
    {"out": "typing_keyboard.mp4", "src": "wm", "id": "File:Hunt and peck typing — Monkeytype benchmark.webm", "ss": 3, "dur": 10, "tags": ["typing", "keyboard", "screen", "act2"]},
    {"out": "fast_typing.mp4", "src": "wm", "id": "File:Fast Typing Example.webm", "ss": 3, "dur": 10, "tags": ["typing", "coding", "computer", "act2"]},
    {"out": "office_workspace.mp4", "src": "wm", "id": "File:3D printing on replicator 2.webm", "ss": 3, "dur": 10, "tags": ["retired_from_acts"]},
    {"out": "control_room_screens.mp4", "src": "nasa", "id": "jsc2021m000184__Artemis-1_Flight-Control-Room_Simulation_B-roll_211101", "ss": 14, "dur": 11, "tags": ["screens", "control_room", "agents", "act2", "act4", "act5"]},
    {"out": "robotic_arm.mp4", "src": "wm", "id": "File:Hand-made robotic arm with Arduino.webm", "ss": 2, "dur": 10, "tags": ["robot", "hand", "hardware", "act2"]},
    {"out": "robot_lab_baxter.mp4", "src": "wm", "id": "File:Baxter full.webm", "ss": 15, "dur": 10, "extra_vf": "crop=iw*0.72:ih", "tags": ["robot", "automation", "act2"]},
    {"out": "piano_keys.mp4", "src": "wm", "id": "File:Imanuel - piano.webm", "ss": 12, "dur": 10, "tags": ["piano", "music", "keys", "act2"]},
    {"out": "pond_lake_aerial.mp4", "src": "wm", "id": "File:Drone video of Kakerdi lake and Kakerdaja bog in Estonia, september 2021.webm", "ss": 8, "dur": 11, "tags": ["pond", "water", "aerial", "nature", "act3"]},
    {"out": "river_aerial.mp4", "src": "wm", "id": "File:Aerial imagery of river in Poland.webm", "ss": 15, "dur": 10, "tags": ["water", "aerial", "nature", "act3"]},
    {"out": "supercomputer_sim.mp4", "src": "nasa", "id": "ARC-20211118-AAV3384-SC21-LaunchAbortVisualization-NASAWeb-1080p24", "ss": 12, "dur": 11, "tags": ["retired_from_acts"]},
    {"out": "cleanroom_aerospace.mp4", "src": "wm", "id": "File:Landsat 4 cleanroom.webm", "ss": 0, "dur": 8, "extra_vf": "crop=iw*0.72:ih", "tags": ["cleanroom", "hardware", "chips", "act3", "act6"]},
    {"out": "laser_cleanroom.mp4", "src": "nasa", "id": "GSFC_20171206_Parker_m12795_LaserTesting_BROLL", "ss": 12, "dur": 11, "tags": ["cleanroom", "laser", "lithography", "act3", "act6"]},
    {"out": "snow_forest_aerial.mp4", "src": "wm", "id": "File:Aerial views of a car driving in snow through a forest.webm", "ss": 6, "dur": 10, "tags": ["snow", "snowball", "aerial", "act3"]},
    {"out": "starlink_night_sky.mp4", "src": "wm", "id": "File:003 Starlink satellites passing over the Swiss night sky as seen from Mürren Video by Giles Laurent.webm", "ss": 0, "dur": 10, "tags": ["space", "satellites", "asi", "night", "act4"]},
    {"out": "city_hyperlapse.mp4", "src": "wm", "id": "File:Chicago River time lapse.webm", "ss": 2, "dur": 11, "tags": ["timelapse", "city", "speed", "act4"]},
    {"out": "capitol_dome.mp4", "src": "wm", "id": "File:New U.S. Capitol Dome Cupola Windows.webm", "ss": 15, "dur": 10, "tags": ["capitol", "washington", "government", "act5"]},
    {"out": "protest_washington.mp4", "src": "wm", "id": "File:Inauguration Protests in Washington, DC.webm", "ss": 8, "dur": 10, "tags": ["protest", "crowd", "washington", "act5"]},
    {"out": "medical_robotics_lab.mp4", "src": "wm", "id": "File:Biology Robotics Laboratories in Weizmann Institute MVI 8794.webm", "ss": 1, "dur": 10, "tags": ["lab", "medical", "biology", "act5"]},
    {"out": "microscope_biology.mp4", "src": "wm", "id": "File:Aeolosoma under the microscope video.webm", "ss": 10, "dur": 10, "tags": ["microscope", "cells", "medical", "act5"]},
    {"out": "solar_energy_farm.mp4", "src": "nasa", "id": "KSC-20210527-MH-GEB01-0001-Discovery_Solar_Energy_Center-3276334", "ss": 12, "dur": 10, "tags": ["solar", "clean_energy", "road1", "act5"]},
    {"out": "wind_turbine.mp4", "src": "wm", "id": "File:360 view Wind Turbine Eeklo.webm", "ss": 5, "dur": 10, "tags": ["wind", "clean_energy", "road1", "act5"]},
    {"out": "night_aerial_city.mp4", "src": "wm", "id": "File:Aerial views at night of Cork Container Terminal (CCT) in Ringaskiddy, County Cork, Ireland.webm", "ss": 10, "dur": 10, "tags": ["night", "aerial", "drone", "road2", "act5"]},
    {"out": "security_cctv.mp4", "src": "wm", "id": "File:BLK-HDPTZ12 Security Camera Parking Lot Surveillance Video.webm", "ss": 10, "dur": 10, "tags": ["surveillance", "cctv", "road2", "act5"]},
    {"out": "classroom_students.mp4", "src": "wm", "id": "File:Wikipedia in the Classroom - Interview with Edinburgh University's Translation Studies MSc students.webm", "ss": 25, "dur": 10, "tags": ["classroom", "students", "education", "act6"]},
    {"out": "semiconductor_silicon.mp4", "src": "nasa", "id": "GSFC_20120730_MAVEN_m11053_MAG_Assembly", "ss": 22, "dur": 10, "tags": ["semiconductor", "electronics", "cleanroom", "act6"]},

    # NEW Topical Real B-Roll Clips (M2a diversification)
    {"out": "office_meeting_team.mp4", "src": "wm", "id": "File:Monthly Metrics Meeting February 2, 2012.theora.ogv", "ss": 120, "dur": 11, "tags": ["office", "meeting", "collaboration", "act2", "act6"]},
    {"out": "office_collab_india.mp4", "src": "wm", "id": "File:Collaboration — WikiConference India 2023, Hyderabad.webm", "ss": 12, "dur": 11, "tags": ["office", "collaboration", "team", "act2", "act6"]},
    {"out": "innovation_desk.mp4", "src": "wm", "id": "File:The evolution of the desk by the harvard innovation lab.webm", "ss": 18, "dur": 10, "tags": ["desk", "productivity", "office", "act2", "act6"]},
    {"out": "nasa_eng_team.mp4", "src": "nasa", "id": "JPL-20240425-VOYAGEf-0001-Voyager 1 Team Reacts to Receiving Engineering Data From Spacecraft", "ss": 10, "dur": 11, "tags": ["engineers", "team", "monitors", "act3", "act4"]},
    {"out": "vscode_ai_agent.mp4", "src": "wm", "id": "File:How to Use Cline with Open Router in VS Code – Step-by-step guide (free AI coding assistant).webm", "ss": 185, "dur": 11, "tags": ["coding", "ide", "agent", "software", "act1", "act2"]},
    {"out": "developer_workspace.mp4", "src": "wm", "id": "File:Sudo pacman -Syu.webm", "ss": 12, "dur": 11, "tags": ["developer", "terminal", "code", "act2", "act3"]},
    {"out": "code_conference.mp4", "src": "wm", "id": "File:Gentoo-portage--regular-montly-system-update.webm", "ss": 30, "dur": 11, "tags": ["coding", "software", "terminal", "act3", "act6"]},
    {"out": "terminal_count_sim.mp4", "src": "wm", "id": "File:Artemis II Terminal Count Simulation (KSC-20260114-MH-GEB01-0002-Artemis II Terminal Count Simulation LCC-M18704).webm", "ss": 45, "dur": 11, "tags": ["control_room", "telemetry", "monitors", "act4", "act5"]},
    {"out": "datacenter_power_tour.mp4", "src": "wm", "id": "File:Data Center Tour & Technical Deep Dive into the Power, Data and Cooling Infrastructure!.webm", "ss": 110, "dur": 11, "tags": ["datacenter", "power", "cooling", "act1", "act4"]},
    {"out": "datacenter_racks_deep.mp4", "src": "wm", "id": "File:Data Center Tour & Technical Deep Dive into the Power, Data and Cooling Infrastructure!.webm", "ss": 460, "dur": 11, "tags": ["datacenter", "servers", "racks", "act4", "act5"]},
    {"out": "power_station_night.mp4", "src": "wm", "id": "File:Power Station Timelapse at Night.webm", "ss": 1, "dur": 10, "tags": ["power", "grid", "electricity", "act5"]},
    {"out": "nuclear_plant_aerial.mp4", "src": "wm", "id": "File:Nuclear Plant - Shoreham NY 4.webm", "ss": 2, "dur": 10, "tags": ["nuclear", "power", "energy", "act5"]},
    {"out": "power_plant_grid.mp4", "src": "wm", "id": "File:Hagit power plant area Video1.ogv", "ss": 2, "dur": 10, "tags": ["power", "substation", "energy", "act5"]},
    {"out": "moorburg_power_plant.mp4", "src": "wm", "id": "File:Moorburg.webm", "ss": 15, "dur": 11, "tags": ["power", "grid", "industrial", "act5"]},
    {"out": "stock_exchange_floor.mp4", "src": "wm", "id": "File:Philippine Stock Exchange, Inc. Bell Ringing Ceremony - 8000 PSEI mark - 14 April 2015.webm", "ss": 60, "dur": 11, "tags": ["finance", "stocks", "trading", "act1", "act5"]},
    {"out": "financial_briefing.mp4", "src": "wm", "id": "File:Personal Financial Readiness- Mission Starts with Financial Readiness Spot (1013111).webm", "ss": 4, "dur": 10, "tags": ["finance", "economy", "household", "act5", "act6"]},
    {"out": "living_room_home.mp4", "src": "wm", "id": "File:One Day in Istanbul 4K.webm", "ss": 45, "dur": 11, "tags": ["street", "cafe", "everyday", "act1"]},
    {"out": "tbilisi_street_life.mp4", "src": "wm", "id": "File:Panorama of Tbilisi, Georgia - Jan. 2016.webm", "ss": 5, "dur": 11, "tags": ["city", "street", "global", "act1", "act5"]},
    {"out": "istanbul_skyline_timelapse.mp4", "src": "wm", "id": "File:Bosphorus Timelapse.webm", "ss": 8, "dur": 11, "tags": ["istanbul", "turkey", "city", "act6"]},
    {"out": "stanford_lecture_hall.mp4", "src": "wm", "id": "File:Auditorium Interior - Gandhi Bhavan - Bengali Wikipedia 10th Anniversary Celebration - Jadavpur University - Kolkata 2015-01-09 1-00021.ogv", "ss": 2, "dur": 10, "tags": ["university", "lecture", "auditorium", "act2", "act6"]},
    {"out": "math_symposium.mp4", "src": "wm", "id": "File:District Three's 2024 Mathematics symposium.webm", "ss": 30, "dur": 11, "tags": ["math", "students", "education", "act6"]},
    {"out": "autonomous_robot_arm.mp4", "src": "wm", "id": "File:Robot arm R1 operation of the autonomous laboratory for the accelerated synthesis of novel materials (handling powders and slurries in the sample preparation station).webm", "ss": 5, "dur": 11, "tags": ["robot", "lab", "autonomous", "act2", "act5"]},
    {"out": "robot_ur5e_lab.mp4", "src": "wm", "id": "File:Robot arm R3 (UR5e) retrieving powder samples (post-annealing) and cooperating with an Aeris X-ray diffractometer for their characterization (autonomous lab).webm", "ss": 30, "dur": 11, "tags": ["robot", "automation", "lab", "act2", "act3"]},
    {"out": "factory_assembly_line.mp4", "src": "wm", "id": "File:Assembly line.webm", "ss": 0, "dur": 7.0, "tags": ["factory", "automation", "act2", "act5"]},
    {"out": "robot_package_handling.mp4", "src": "wm", "id": "File:Robot package handling.webm", "ss": 0, "dur": 7.5, "tags": ["robot", "logistics", "automation", "act2"]},
    {"out": "cimon_ai_assistant.mp4", "src": "wm", "id": "File:CIMON overview video.webm", "ss": 15, "dur": 11, "tags": ["ai", "robot", "assistant", "act2", "act4"]},
    {"out": "cleanroom_satellite_tech.mp4", "src": "nasa", "id": "KSC-20250925-MH-USF01-0001-Sentinel_6B_Spacecraft_Mated_to_Work_Stand_Astrotech_VSFB-M17135", "ss": 10, "dur": 11, "tags": ["cleanroom", "hardware", "engineering", "act3", "act6"]},
    {"out": "solar_array_cleanroom.mp4", "src": "nasa", "id": "KSC-20251016-MH-DNQ01-0002-Sentinel_6B_Solar_Array_Deployment_and_Stow_Astrotech-M17398", "ss": 10, "dur": 11, "tags": ["cleanroom", "solar", "engineering", "act5", "act6"]},
    {"out": "capitol_senate_remarks.mp4", "src": "wm", "id": "File:Schumer speech following Capitol protests.ogv", "ss": 30, "dur": 11, "tags": ["capitol", "senate", "hearing", "act5"]},
    {"out": "nasa_control_briefing.mp4", "src": "nasa", "id": "NHQ_2021_0222_VF_NASA Provides First Front-Row Seat to Perseverance Rover’s Landing on Mars", "ss": 48, "dur": 11, "tags": ["control_room", "briefing", "team", "act4", "act5"]},
]

# Curated real photography, portraits, and base maps (all <= 1920px wide)
IMAGE_SPECS: List[Dict[str, Any]] = [
    {"out": "world_satellite.jpg", "title": "File:Blue Marble 2002.png", "thumb_w": 3840, "max_w": 1920, "crop_16_9": False, "tags": ["map", "world", "satellite"]},
    {"out": "world_relief.jpg", "title": "File:Physical map NE.jpg", "thumb_w": 2048, "max_w": 1920, "crop_16_9": False, "tags": ["map", "world", "relief"]},
    {"out": "erik_brynjolfsson.jpg", "title": "File:ASSA 2025 - Erik Brynjolfsson 02.jpg", "thumb_w": 1600, "max_w": 1400, "tags": ["portrait", "brynjolfsson", "stanford", "act2", "act6"]},
    {"out": "gary_marcus.jpg", "title": "File:Gary Marcus at Web Summit 2022.jpeg", "thumb_w": 1200, "max_w": 1200, "tags": ["portrait", "gary_marcus", "critic", "act5"]},
    {"out": "stanford_hoover.jpg", "title": "File:Hoover Tower Stanford January 2013.jpg", "thumb_w": 1600, "max_w": 1400, "tags": ["stanford", "campus", "act2", "act6"]},
    {"out": "ny_wall_street.jpg", "title": "File:New York Stock Exchange August 2017 02.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["wallstreet", "stocks", "economy", "act1", "act5"]},
    {"out": "ny_fed.jpg", "title": "File:Federal Reserve Bank of New York (55312936457).jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["nyfed", "economy", "act2"]},
    {"out": "yale_campus.jpg", "title": "File:Benjamin Franklin College Yale.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["yale", "campus", "act2"]},
    {"out": "us_capitol.jpg", "title": "File:US Capitol east side.JPG", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["capitol", "washington", "oversight", "act5"]},
    {"out": "silicon_valley_aerial.jpg", "title": "File:Silicon Valley, facing southward towards Downtown San Jose, 2014 (cropped).jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["silicon_valley", "openbrain", "act4"]},
    {"out": "beijing_skyline.jpg", "title": "File:Skyline of Beijing CBD with B-5906 approaching (20211016171955) (1).jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["beijing", "china", "deepcent", "act4", "act5"]},
    {"out": "openai_hq.jpg", "title": "File:1515 Third Street.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["lab", "frontier", "act4"]},
    {"out": "utah_datacenter.jpg", "title": "File:Utah Data Center Panorama (cropped).jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["datacenter", "servers", "act1", "act4"]},
    {"out": "server_room_racks.jpg", "title": "File:Datove centrum TCP.jpg", "thumb_w": 1800, "max_w": 1800, "crop_16_9": True, "tags": ["servers", "datacenter", "act1", "act5"]},
    {"out": "supercomputer_ibm.jpg", "title": "File:IBM Blue Gene P supercomputer.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["supercomputer", "chips", "act3", "act4"]},
    {"out": "programmers_coding.jpg", "title": "File:Programmers.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["coding", "agents", "office", "act2", "act4"]},
    {"out": "robot_hand_controller.jpg", "title": "File:Robotic Arm Hand Controller.jpg", "thumb_w": 1024, "max_w": 1024, "crop_16_9": True, "tags": ["robot", "hand", "act2"]},
    {"out": "water_lily_photo.jpg", "title": "File:Blue lotus (Nymphaea sp).jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["lily", "pond", "act3"]},
    {"out": "asml_hq.jpg", "title": "File:ASML headquarters Veldhoven.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["asml", "lithography", "act6"]},
    {"out": "semiconductor_fab.jpg", "title": "File:Aerial photograph of Globalfoundries Dresden.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["fab", "semiconductor", "act6"]},
    {"out": "wafer_cleanroom.jpg", "title": "File:Precision Wafer Processing in a Cleanroom.png", "thumb_w": 1536, "max_w": 1536, "crop_16_9": True, "tags": ["wafer", "cleanroom", "lithography", "act3", "act6"]},
    {"out": "wafer_removal.jpg", "title": "File:A semiconductor wafer being removed from processing equipment.jpg", "thumb_w": 1667, "max_w": 1667, "crop_16_9": True, "tags": ["wafer", "silicon", "act6"]},
    {"out": "medical_lab_photo.jpg", "title": "File:Scientists are working in the lab.9.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["medical", "lab", "road1", "act5"]},
    {"out": "solar_plant_photo.jpg", "title": "File:Kaptai 7.4 MW Solar Power Plant, Bangladesh.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["solar", "clean_energy", "road1", "act5"]},
    {"out": "wind_farm_photo.jpg", "title": "File:Wind turbines in southern California 2016.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["wind", "clean_energy", "road1", "act5"]},
    {"out": "cctv_surveillance.jpg", "title": "File:CCTV cameras in Mumbai.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["surveillance", "cctv", "road2", "act5"]},
    {"out": "drone_uav.jpg", "title": "File:MQ-9 Reaper UAV (cropped).jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["drone", "military", "road2", "act5"]},
    {"out": "classroom_photo.jpg", "title": "File:Students in a high school classroom in North Carolina 03.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["classroom", "students", "act6"]},
    {"out": "istanbul_turkey.jpg", "title": "File:Historical peninsula and modern skyline of Istanbul.jpg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["turkey", "istanbul", "act6"]},
    {"out": "protest_photo.jpg", "title": "File:Protest against Global Greed London.jpeg", "thumb_w": 1920, "max_w": 1920, "crop_16_9": True, "tags": ["protest", "crowd", "act5"]},
    {"out": "spaghetti_real.jpg", "title": "File:Spaghetti (53257476437) (cropped).png", "thumb_w": 1600, "max_w": 1280, "crop_16_9": True, "tags": ["spaghetti", "food", "act1"]},

    # NEW Topical Photos (M2a diversification)
    {"out": "office_meeting_team.jpg", "title": "File:Staff meeting.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["office", "meeting", "collaboration", "act2", "act6"]},
    {"out": "office_collab_work.jpg", "title": "File:Office Work.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["office", "collaboration", "act2", "act6"]},
    {"out": "office_desk_modern.jpg", "title": "File:Working at office (Unsplash).jpg", "max_w": 1920, "crop_16_9": True, "tags": ["office", "desk", "laptop", "act2", "act6"]},
    {"out": "business_conference.jpg", "title": "File:2011 Medicen Business dating.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["business", "meeting", "act6"]},
    {"out": "hackathon_devs.jpg", "title": "File:Men working on a computer.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["coding", "developers", "hackathon", "act2", "act3"]},
    {"out": "code_monitor_screen.jpg", "title": "File:Programming code.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["code", "ide", "software", "act1", "act3"]},
    {"out": "electrical_substation.jpg", "title": "File:Electrical Substation Ayer MA Aerial.JPG", "max_w": 1920, "crop_16_9": True, "tags": ["substation", "power", "grid", "act5"]},
    {"out": "power_grid_lines.jpg", "title": "File:Poste Micoua.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["power", "transmission", "grid", "act5"]},
    {"out": "nuclear_cooling_towers.jpg", "title": "File:De Molen (windmill) and the nuclear power plant cooling tower in Doel, Belgium (DSCF3859).jpg", "max_w": 1920, "crop_16_9": True, "tags": ["nuclear", "power", "energy", "act5"]},
    {"out": "trading_floor_cbot.jpg", "title": "File:Trading Floor in the Chicago Board of Trade Building.png", "max_w": 1920, "crop_16_9": True, "tags": ["trading", "finance", "markets", "act1", "act5"]},
    {"out": "nyse_entrance.jpg", "title": "File:The Main Entrance to the New York Stock Exchange, 18 Broad Street, Manhattan, New York (7236979828).jpg", "max_w": 1920, "crop_16_9": True, "tags": ["wallstreet", "nyse", "finance", "act1", "act5"]},
    {"out": "retail_checkout_store.jpg", "title": "File:Looking down the front end - Self checkout at Fred Meyer.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["retail", "automation", "store", "act2", "act6"]},
    {"out": "family_living_room.jpg", "title": "File:Person works on laptop while holding smartphone in living room.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["living_room", "home", "smartphone", "act1", "act6"]},
    {"out": "university_lecture_hall.jpg", "title": "File:Stony Brook University Harriman Hall 137 - Lecture Hall.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["university", "lecture", "education", "act2", "act6"]},
    {"out": "ohio_lecture_hall.jpg", "title": "File:Ohio University Lecture Hall.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["university", "lecture", "classroom", "act6"]},
    {"out": "students_library_study.jpg", "title": "File:Sias Library - Students Studying 2017.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["library", "students", "studying", "act6"]},
    {"out": "humanoid_robot_lab.jpg", "title": "File:043 MNACTEC (Terrassa), exposició temporal Robots, àmbit dels robots humanoides.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["robot", "humanoid", "act2", "act5"]},
    {"out": "tv_newsroom_studio.jpg", "title": "File:Al Jazeera English Newsroom.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["newsroom", "media", "broadcast", "act5"]},
    {"out": "newsroom_editorial.jpg", "title": "File:Axel Springer Haus Newsroom.JPG", "max_w": 1920, "crop_16_9": True, "tags": ["newsroom", "journalism", "act5", "act6"]},
    {"out": "cinema_camera_studio.jpg", "title": "File:2020 DTV Studio.jpg", "max_w": 1920, "crop_16_9": True, "tags": ["cinema", "studio", "ai_video", "act1"]},
    {"out": "natural_lily_pond_photo.jpg", "title": "File:Pond of Water Lilies (3400959101).jpg", "max_w": 1920, "crop_16_9": True, "tags": ["pond", "lily", "nature", "act3"]},
]


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch and normalize real CC/PD media for Ai2027Doc")
    parser.add_argument("--cache-dir", default=os.path.join(tempfile.gettempdir(), "ai2027_raw_cache"))
    parser.add_argument("--skip-existing", action="store_true", help="Skip downloading/encoding files that already exist")
    parser.add_argument("--videos-only", action="store_true")
    parser.add_argument("--images-only", action="store_true")
    parser.add_argument("--soundbites-only", action="store_true")
    args = parser.parse_args()

    vid_dir = os.path.join("public", "ai2027", "video")
    img_dir = os.path.join("public", "ai2027", "img")
    os.makedirs(vid_dir, exist_ok=True)
    os.makedirs(img_dir, exist_ok=True)
    os.makedirs(args.cache_dir, exist_ok=True)

    # Load previous manifest if partial run so tags/metadata are preserved
    manifest_path = os.path.join("public", "ai2027", "media_manifest.json")
    manifest: Dict[str, Any] = {}
    if os.path.isfile(manifest_path):
        try:
            with open(manifest_path, "r", encoding="utf-8") as f:
                manifest = json.load(f)
        except Exception:
            manifest = {}

    attribution_rows: List[Dict[str, str]] = []

    # Batch-resolve all Wikimedia titles upfront to avoid HTTP 429 rate limits
    wm_vid_titles = [s["id"] for s in VIDEO_SPECS if s["src"] == "wm"]
    wm_img_titles = [s["title"] for s in IMAGE_SPECS if not s.get("thumb_w")]
    wm_batch_cache = resolve_wikimedia_batch(wm_vid_titles + wm_img_titles)

    # 1. Fetch & normalize Videos sequentially with polite delay to avoid CDN 429 rate-limits
    if not args.images_only and not args.soundbites_only:
        print(f"=== Resolving & encoding {len(VIDEO_SPECS)} stock videos (polite sequential) ===")
        resolved_videos: List[Tuple[Dict[str, Any], Dict[str, Any]]] = []
        for spec in VIDEO_SPECS:
            try:
                if spec["src"] == "wm":
                    info = wm_batch_cache.get(spec["id"]) or resolve_wikimedia_file(spec["id"])
                elif spec["src"] == "nasa":
                    info = resolve_nasa_video(spec["id"])
                elif spec["src"] == "ia":
                    info = resolve_ia_video(spec["id"])
                else:
                    raise ValueError(f"Unknown src {spec['src']}")
                resolved_videos.append((spec, info))
            except Exception as e:
                print(f"  [WARN] Resolve video {spec['out']} failed: {e}")

        for spec, info in resolved_videos:
            out_mp4 = os.path.join(vid_dir, spec["out"])
            rel_key = f"ai2027/video/{spec['out']}"
            try:
                if args.skip_existing and os.path.isfile(out_mp4) and os.path.getsize(out_mp4) > 20_000:
                    print(f"  SKIP existing {spec['out']}")
                else:
                    print(f"  Encoding {spec['out']} <- {info['title'][:52]}...")
                    try:
                        encode_video_cfr30(info["url"], out_mp4, spec["ss"], spec["dur"], is_http=True, extra_vf=spec.get("extra_vf"))
                    except Exception:
                        # Fallback: download stream into cache_dir & encode locally (fixes WebM seek EOF)
                        raw_vid = os.path.join(args.cache_dir, f"raw_{spec['out']}.bin")
                        if not os.path.isfile(raw_vid):
                            http_download(info["url"], raw_vid)
                        encode_video_cfr30(raw_vid, out_mp4, spec["ss"], spec["dur"], is_http=False, extra_vf=spec.get("extra_vf"))
                    time.sleep(2.5)
                probe = ffprobe_video(out_mp4)
                probe["tags"] = spec["tags"]
                manifest[rel_key] = probe
                attribution_rows.append({
                    "local": rel_key,
                    "title": info["title"],
                    "author": info["author"],
                    "license": info["license"],
                    "source": info["source_page"],
                    "url": info["url"],
                })
            except Exception as e:
                print(f"  [WARN] Video encode failed ({spec['out']}): {e}")

    # 2. Fetch & normalize Images
    if not args.videos_only and not args.soundbites_only:
        print(f"\n=== Fetching & normalizing {len(IMAGE_SPECS)} photos & maps ===")
        for idx, spec in enumerate(IMAGE_SPECS, 1):
            out_jpg = os.path.join(img_dir, spec["out"])
            rel_key = f"ai2027/img/{spec['out']}"
            try:
                if spec.get("thumb_w"):
                    info = resolve_wikimedia_file(spec["title"], thumb_width=spec["thumb_w"])
                    time.sleep(0.35)
                else:
                    info = wm_batch_cache.get(spec["title"]) or resolve_wikimedia_file(spec["title"])

                raw_ext = os.path.splitext(info["url"].split("?")[0])[1] or ".jpg"
                raw_path = os.path.join(args.cache_dir, f"{spec['out']}{raw_ext}")

                if args.skip_existing and os.path.isfile(out_jpg) and os.path.getsize(out_jpg) > 5_000:
                    print(f"[{idx}/{len(IMAGE_SPECS)}] SKIP existing {spec['out']}")
                    with Image.open(out_jpg) as im:
                        meta_img = {
                            "type": "image", "width": im.width, "height": im.height,
                            "fps": None, "durationSec": None, "frames": None,
                            "bytes": os.path.getsize(out_jpg),
                        }
                else:
                    print(f"[{idx}/{len(IMAGE_SPECS)}] Downloading {spec['out']} <- {info['title'][:55]}...")
                    http_download(info["url"], raw_path)
                    meta_img = normalize_image(
                        raw_path, out_jpg, max_w=spec.get("max_w", 1920), crop_16_9=spec.get("crop_16_9", False)
                    )
                    time.sleep(1.5)

                meta_img["tags"] = spec["tags"]
                manifest[rel_key] = meta_img
                attribution_rows.append({
                    "local": rel_key,
                    "title": info["title"],
                    "author": info["author"],
                    "license": info["license"],
                    "source": info["source_page"],
                    "url": info["orig_url"] or info["url"],
                })
            except Exception as e:
                print(f"  [WARN] Image {spec['out']} failed: {e}")

        # Build crisp regional maps from 21600x10800 Natural Earth raster + 10m vector boundaries
        print("\n=== Cropping crisp regional maps from Natural Earth 21600x10800 + 10m vectors ===")
        reg_recs = build_regional_maps(args.cache_dir, img_dir)
        for rr in reg_recs:
            p = os.path.join("public", rr["rel"])
            with Image.open(p) as im:
                manifest[rr["rel"]] = {
                    "type": "image", "width": im.width, "height": im.height,
                    "fps": None, "durationSec": None, "frames": None,
                    "bytes": os.path.getsize(p),
                    "tags": rr["tags"],
                    "mapBounds": rr["mapBounds"],
                }
            attribution_rows.append({
                "local": rr["rel"],
                "title": "Natural Earth 10m Physical Raster & Vector Boundaries (Regional Crop)",
                "author": "Natural Earth",
                "license": "Public Domain (CC0)",
                "source": "https://www.naturalearthdata.com/downloads/10m-raster-data/10m-natural-earth-1/",
                "url": "https://naciscdn.org/naturalearth/10m/raster/NE1_HR_LC_SR_W_DR.zip",
            })

        # Upgrade glitched_spaghetti_2023.jpg using real spaghetti photo
        spag_real = os.path.join(img_dir, "spaghetti_real.jpg")
        spag_glitch = os.path.join(img_dir, "glitched_spaghetti_2023.jpg")
        if os.path.isfile(spag_real):
            build_glitched_spaghetti_from_photo(spag_real, spag_glitch)
            print(f"Upgraded {spag_glitch} from real spaghetti photo.")

    # Add custom 2D generated editorial & pond stage plates to manifest
    editorial_plates = {
        "paper_tex.jpg": ["texture", "paper", "editorial"],
        "dark_grid_bg.jpg": ["texture", "grid", "dark", "blueprint"],
        "crimson_desk.jpg": ["texture", "crimson", "desk", "warning"],
        "film_grain.png": ["overlay", "grain", "atmosphere"],
        "pond_water.jpg": ["texture", "pond", "water", "act3"],
        "pond_day1.jpg": ["editorial", "pond", "day1", "act3"],
        "pond_day15.jpg": ["editorial", "pond", "day15", "act3"],
        "pond_day28.jpg": ["editorial", "pond", "day28", "act3"],
        "pond_day29.jpg": ["editorial", "pond", "day29", "act3"],
        "pond_day30.jpg": ["editorial", "pond", "day30", "act3"],
        "lily_cluster.png": ["overlay", "pond", "lily", "act3"],
        "phone_frame.png": ["overlay", "phone", "mockup", "act1"],
        "glitched_spaghetti_2023.jpg": ["editorial", "glitch", "spaghetti", "2023", "act1"],
    }
    for fn, tags in editorial_plates.items():
        p = os.path.join(img_dir, fn)
        if os.path.isfile(p):
            with Image.open(p) as im:
                manifest[f"ai2027/img/{fn}"] = {
                    "type": "image", "width": im.width, "height": im.height,
                    "fps": None, "durationSec": None, "frames": None,
                    "bytes": os.path.getsize(p),
                    "tags": tags,
                }

    # 3. Trim & normalize Soundbite MP4s (when soundbites_meta.json is present)
    sb_meta_path = os.path.join("ai2027-short", "audio", "soundbites", "soundbites_meta.json")
    tl_path = os.path.join("public", "ai2027", "timeline.json")
    if not args.images_only and os.path.isfile(sb_meta_path):
        sb_man, sb_attrs = build_soundbite_videos(sb_meta_path, tl_path, vid_dir, skip_existing=args.skip_existing)
        manifest.update(sb_man)
        # Merge soundbite attributions without wiping existing attributions on --soundbites-only
        existing_sb_locals = {r["local"] for r in attribution_rows}
        for r in sb_attrs:
            if r["local"] not in existing_sb_locals:
                attribution_rows.append(r)

    # Preserve any extra video files on disk (e.g. soundbite MP4s or pre-existing)
    for fn in sorted(os.listdir(vid_dir)):
        if fn.endswith(".mp4"):
            rel = f"ai2027/video/{fn}"
            if rel not in manifest:
                p = os.path.join(vid_dir, fn)
                probe = ffprobe_video(p)
                probe["tags"] = []
                manifest[rel] = probe

    # Sort manifest deterministically
    sorted_manifest = dict(sorted(manifest.items(), key=lambda kv: kv[0]))
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(sorted_manifest, f, indent=2)
    print(f"\nWrote {manifest_path} ({len(sorted_manifest)} entries)")

    attr_path = os.path.join("public", "ai2027", "ATTRIBUTION.md")
    if attribution_rows and not args.soundbites_only:
        attribution_rows.sort(key=lambda r: r["local"])
        lines = [
            "# Ai2027Doc Media Attribution",
            "",
            "All external video and photography assets below are sourced from unauthenticated Creative Commons / Public Domain endpoints (Wikimedia Commons, NASA Images API, Internet Archive, Natural Earth) or brief editorial soundbite excerpts.",
            "",
            "| Local Asset | Title | Author / Source | License | Source Page |",
            "| :--- | :--- | :--- | :--- | :--- |",
        ]
        for r in attribution_rows:
            t = r["title"].replace("|", "/")
            a = r["author"].replace("|", "/")
            l = r["license"].replace("|", "/")
            lines.append(f"| `{r['local']}` | {t} | {a} | {l} | {r['source']} |")
        with open(attr_path, "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        print(f"Wrote {attr_path} ({len(attribution_rows)} attributions)")
    elif attribution_rows and args.soundbites_only and os.path.isfile(attr_path):
        with open(attr_path, "r", encoding="utf-8") as f:
            old_lines = [ln for ln in f.read().splitlines() if not any(f"`{r['local']}`" in ln for r in attribution_rows)]
        for r in sorted(attribution_rows, key=lambda x: x["local"]):
            t = r["title"].replace("|", "/")
            a = r["author"].replace("|", "/")
            l = r["license"].replace("|", "/")
            old_lines.append(f"| `{r['local']}` | {t} | {a} | {l} | {r['source']} |")
        with open(attr_path, "w", encoding="utf-8") as f:
            f.write("\n".join(old_lines) + "\n")
        print(f"Updated {attr_path} with {len(attribution_rows)} soundbite attributions")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

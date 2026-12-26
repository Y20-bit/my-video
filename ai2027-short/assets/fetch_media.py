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
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageFilter

UA = "Ai2027DocBot/1.0 (https://github.com/Y20-bit/my-video; documentary-research)"


def http_get_json(url: str, retries: int = 3) -> Any:
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:
            if attempt == retries - 1:
                raise
            time.sleep(1.5 * (attempt + 1))


def http_download(url: str, dst: str, retries: int = 3) -> None:
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=90) as r, open(dst, "wb") as f:
                while True:
                    chunk = r.read(1024 * 128)
                    if not chunk:
                        break
                    f.write(chunk)
            return
        except Exception:
            if attempt == retries - 1:
                raise
            time.sleep(2.0 * (attempt + 1))


def strip_html(s: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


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
        # Clean tracking query string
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
    assets = http_get_json(it["href"])
    # Prefer medium/large/orig mp4 (not mobile)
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
    chosen = chosen.replace("http://", "https://")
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
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    if is_http:
        cmd += ["-user_agent", UA, "-reconnect", "1", "-reconnect_streamed", "1", "-reconnect_delay_max", "4"]
    if start_sec > 0:
        cmd += ["-ss", f"{start_sec:.2f}"]
    vf = "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720"
    if extra_vf:
        vf = f"{extra_vf},{vf}"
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
    if proc.returncode != 0 or not os.path.isfile(out_mp4) or os.path.getsize(out_mp4) < 20_000:
        if os.path.isfile(out_mp4):
            try:
                os.remove(out_mp4)
            except OSError:
                pass
        raise RuntimeError(f"FFmpeg encode failed for {out_mp4}: {proc.stderr[-400:]}")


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


def build_regional_maps(equirect_world_path: str, img_dir: str) -> List[Dict[str, Any]]:
    """Crop crisp 16:9 regional satellite maps from 8192x4096 Blue Marble equirectangular map."""
    Image.MAX_IMAGE_PIXELS = None
    records: List[Dict[str, Any]] = []
    with Image.open(equirect_world_path) as wm:
        wm = wm.convert("RGB")
        W, H = wm.size  # 8192 x 4096 (lon -180..+180, lat +90..-90)

        def lon_to_x(lon: float) -> int:
            return int(round(((lon + 180.0) / 360.0) * W))

        def lat_to_y(lat: float) -> int:
            return int(round(((90.0 - lat) / 180.0) * H))

        # 1. US Satellite Map: lon -130..-62, lat 20..52
        us_box = (lon_to_x(-130), lat_to_y(52), lon_to_x(-62), lat_to_y(20))
        us_crop = wm.crop(us_box).resize((1920, 1080), Image.Resampling.LANCZOS)
        us_path = os.path.join(img_dir, "us_map_relief.jpg")
        us_crop.save(us_path, "JPEG", quality=92, optimize=True)
        records.append({
            "rel": "ai2027/img/us_map_relief.jpg",
            "tags": ["map", "usa", "stanford", "nyfed", "yale", "adp"],
            "mapBounds": {"lonMin": -130, "lonMax": -62, "latMin": 20, "latMax": 52},
        })

        # 2. Pacific + East Asia + US West Coast: shift map by 180 deg so Pacific is centered!
        half = W // 2
        wm_pac = Image.new("RGB", (W, H))
        wm_pac.paste(wm.crop((half, 0, W, H)), (0, 0))
        wm_pac.paste(wm.crop((0, 0, half, H)), (W - half, 0))

        def lon_pac_x(lon_e: float) -> int:
            return int(round((lon_e / 360.0) * W))

        pac_box = (lon_pac_x(95), lat_to_y(58), lon_pac_x(255), lat_to_y(2))
        pac_crop = wm_pac.crop(pac_box).resize((1920, 1080), Image.Resampling.LANCZOS)
        pac_path = os.path.join(img_dir, "pacific_asia_map.jpg")
        pac_crop.save(pac_path, "JPEG", quality=92, optimize=True)
        records.append({
            "rel": "ai2027/img/pacific_asia_map.jpg",
            "tags": ["map", "pacific", "beijing", "silicon_valley", "openbrain", "deepcent"],
            "mapBounds": {"lonEastMin": 95, "lonEastMax": 255, "latMin": 2, "latMax": 58},
        })

        # 3. Europe + Turkey Map: lon -12..54, lat 28..59
        tk_box = (lon_to_x(-12), lat_to_y(59), lon_to_x(54), lat_to_y(28))
        tk_crop = wm.crop(tk_box).resize((1920, 1080), Image.Resampling.LANCZOS)
        tk_path = os.path.join(img_dir, "turkey_europe_map.jpg")
        tk_crop.save(tk_path, "JPEG", quality=92, optimize=True)
        records.append({
            "rel": "ai2027/img/turkey_europe_map.jpg",
            "tags": ["map", "turkey", "europe", "wharton", "education"],
            "mapBounds": {"lonMin": -12, "lonMax": 54, "latMin": 28, "latMax": 59},
        })

    return records


def build_glitched_spaghetti_from_photo(real_spaghetti_jpg: str, out_jpg: str) -> None:
    """Create stylized 2023 AI-artifact glitch comparison card from a real CC spaghetti photograph."""
    rng = np.random.default_rng(202707)
    with Image.open(real_spaghetti_jpg) as im:
        im = im.convert("RGB")
        w, h = 1280, 720
        # Crop-resize to 1280x720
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
        # Apply swirl/blur + blocky mosaic + horizontal RGB glitch tears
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


# Curated 30 real stock video clips covering Acts 1-6
VIDEO_SPECS: List[Dict[str, Any]] = [
    {"out": "supercomputer_hall.mp4", "src": "nasa", "id": "ARC-20190821-AAV3214-ModularSupercomputer-BRollResource-NASAWeb", "ss": 92, "dur": 11, "tags": ["server", "datacenter", "supercomputer", "act1", "act4"]},
    {"out": "datacenter_corridor.mp4", "src": "nasa", "id": "ARC-20190821-AAV3214-ModularSupercomputer-BRollResource-NASAWeb", "ss": 122, "dur": 11, "tags": ["server", "datacenter", "racks", "act1", "act4", "act5"]},
    {"out": "earth_night_lights.mp4", "src": "nasa", "id": "GSFC_20170412_Lights_m12573_EarthAtNight", "ss": 12, "dur": 11, "tags": ["earth", "global", "imf", "network", "act1", "act4"]},
    {"out": "earth_orbit_4k.mp4", "src": "wm", "id": "File:ISS 4K Crew Earth Observations.webm", "ss": 8, "dur": 11, "tags": ["earth", "space", "global", "act1", "act4"]},
    {"out": "cityscape_dusk.mp4", "src": "wm", "id": "File:Cityscape at dusk.webm", "ss": 4, "dur": 11, "tags": ["city", "skyline", "urban", "act1", "act5"]},
    {"out": "scooter_street.mp4", "src": "wm", "id": "File:Daily Scooter Commute in Ljubljana – Episode 334 - POV Ride Experience.webm", "ss": 25, "dur": 11, "tags": ["scooter", "street", "phone_clip", "act1"]},
    {"out": "spaghetti_cooking.mp4", "src": "wm", "id": "File:Spaghetti with fresh sauce of coppery tomatoes with cuttlefish 2020.webm", "ss": 265, "dur": 10, "extra_vf": "crop=iw:ih*0.80:0:0", "tags": ["spaghetti", "food", "2026_realism", "act1"]},
    {"out": "airport_crowd.mp4", "src": "wm", "id": "File:Airport moving walkway.webm", "ss": 2, "dur": 10, "tags": ["crowd", "people", "modern", "act1", "act2"]},
    {"out": "ever_moving_city.mp4", "src": "wm", "id": "File:Ever-moving city.webm", "ss": 18, "dur": 11, "tags": ["city", "crowd", "traffic", "act1", "act5"]},
    {"out": "typing_keyboard.mp4", "src": "wm", "id": "File:Hunt and peck typing — Monkeytype benchmark.webm", "ss": 3, "dur": 10, "tags": ["typing", "keyboard", "screen", "act2"]},
    {"out": "fast_typing.mp4", "src": "wm", "id": "File:Fast Typing Example.webm", "ss": 3, "dur": 10, "tags": ["typing", "coding", "computer", "act2"]},
    {"out": "office_workspace.mp4", "src": "wm", "id": "File:3D printing on replicator 2.webm", "ss": 3, "dur": 10, "tags": ["hardware", "desk", "tech", "act2", "act6"]},
    {"out": "control_room_screens.mp4", "src": "nasa", "id": "jsc2021m000184__Artemis-1_Flight-Control-Room_Simulation_B-roll_211101", "ss": 14, "dur": 11, "tags": ["screens", "control_room", "agents", "act2", "act4", "act5"]},
    {"out": "robotic_arm.mp4", "src": "wm", "id": "File:Hand-made robotic arm with Arduino.webm", "ss": 2, "dur": 10, "tags": ["robot", "hand", "hardware", "act2"]},
    {"out": "robot_lab_baxter.mp4", "src": "wm", "id": "File:Baxter full.webm", "ss": 15, "dur": 10, "extra_vf": "crop=iw*0.72:ih", "tags": ["robot", "automation", "act2"]},
    {"out": "piano_keys.mp4", "src": "wm", "id": "File:Imanuel - piano.webm", "ss": 12, "dur": 10, "tags": ["piano", "music", "keys", "act2"]},
    {"out": "pond_lake_aerial.mp4", "src": "wm", "id": "File:Drone video of Kakerdi lake and Kakerdaja bog in Estonia, september 2021.webm", "ss": 8, "dur": 11, "tags": ["pond", "water", "aerial", "nature", "act3"]},
    {"out": "river_aerial.mp4", "src": "wm", "id": "File:Aerial imagery of river in Poland.webm", "ss": 15, "dur": 10, "tags": ["water", "aerial", "nature", "act3"]},
    {"out": "supercomputer_sim.mp4", "src": "nasa", "id": "ARC-20211118-AAV3384-SC21-LaunchAbortVisualization-NASAWeb-1080p24", "ss": 12, "dur": 11, "tags": ["simulation", "supercomputer", "metr", "act3", "act4"]},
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
]

# Curated real photography, portraits, and base maps (all <= 1920px wide)
IMAGE_SPECS: List[Dict[str, Any]] = [
    {"out": "world_satellite.jpg", "title": "File:Blue Marble 2002.png", "thumb_w": 8192, "max_w": 1920, "crop_16_9": False, "keep_raw": True, "tags": ["map", "world", "satellite"]},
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
]


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch and normalize real CC/PD media for Ai2027Doc")
    parser.add_argument("--cache-dir", default=os.path.join(tempfile.gettempdir(), "ai2027_raw_cache"))
    parser.add_argument("--skip-existing", action="store_true", help="Skip downloading/encoding files that already exist")
    parser.add_argument("--videos-only", action="store_true")
    parser.add_argument("--images-only", action="store_true")
    args = parser.parse_args()

    vid_dir = os.path.join("public", "ai2027", "video")
    img_dir = os.path.join("public", "ai2027", "img")
    os.makedirs(vid_dir, exist_ok=True)
    os.makedirs(img_dir, exist_ok=True)
    os.makedirs(args.cache_dir, exist_ok=True)

    manifest: Dict[str, Any] = {}
    attribution_rows: List[Dict[str, str]] = []

    # 1. Fetch & normalize Videos
    if not args.images_only:
        print(f"=== Resolving & encoding {len(VIDEO_SPECS)} stock videos (4 workers) ===")
        resolved_videos: List[Tuple[Dict[str, Any], Dict[str, Any]]] = []
        for idx, spec in enumerate(VIDEO_SPECS, 1):
            try:
                if spec["src"] == "wm":
                    info = resolve_wikimedia_file(spec["id"])
                elif spec["src"] == "nasa":
                    info = resolve_nasa_video(spec["id"])
                elif spec["src"] == "ia":
                    info = resolve_ia_video(spec["id"])
                else:
                    raise ValueError(f"Unknown src {spec['src']}")
                resolved_videos.append((spec, info))
            except Exception as e:
                print(f"  [WARN] Resolve video {spec['out']} failed: {e}")
            time.sleep(0.15)

        def _process_one_video(item: Tuple[Dict[str, Any], Dict[str, Any]]) -> Tuple[str, Dict[str, Any], Dict[str, str]]:
            spec, info = item
            out_mp4 = os.path.join(vid_dir, spec["out"])
            rel_key = f"ai2027/video/{spec['out']}"
            if args.skip_existing and os.path.isfile(out_mp4) and os.path.getsize(out_mp4) > 20_000:
                print(f"  SKIP existing {spec['out']}")
            else:
                print(f"  Encoding {spec['out']} <- {info['title'][:52]}...")
                encode_video_cfr30(info["url"], out_mp4, spec["ss"], spec["dur"], is_http=True, extra_vf=spec.get("extra_vf"))
            probe = ffprobe_video(out_mp4)
            probe["tags"] = spec["tags"]
            attr = {
                "local": rel_key,
                "title": info["title"],
                "author": info["author"],
                "license": info["license"],
                "source": info["source_page"],
                "url": info["url"],
            }
            return rel_key, probe, attr

        with ThreadPoolExecutor(max_workers=4) as pool:
            futs = [pool.submit(_process_one_video, rv) for rv in resolved_videos]
            for fut in as_completed(futs):
                try:
                    rel_key, probe, attr = fut.result()
                    manifest[rel_key] = probe
                    attribution_rows.append(attr)
                except Exception as e:
                    print(f"  [WARN] Video encode failed: {e}")

    # 2. Fetch & normalize Images
    if not args.videos_only:
        print(f"\n=== Fetching & normalizing {len(IMAGE_SPECS)} photos & maps ===")
        raw_world_relief = None
        for idx, spec in enumerate(IMAGE_SPECS, 1):
            out_jpg = os.path.join(img_dir, spec["out"])
            rel_key = f"ai2027/img/{spec['out']}"
            try:
                info = resolve_wikimedia_file(spec["title"], thumb_width=spec.get("thumb_w"))
                raw_ext = os.path.splitext(info["url"].split("?")[0])[1] or ".jpg"
                raw_path = os.path.join(args.cache_dir, f"{spec['out']}{raw_ext}")
                if spec.get("keep_raw"):
                    raw_world_relief = raw_path

                if args.skip_existing and os.path.isfile(out_jpg) and os.path.getsize(out_jpg) > 5_000 and not (spec.get("keep_raw") and not os.path.isfile(raw_path)):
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
            time.sleep(0.25)

        # Build crisp regional relief maps from 11520x6560 Physical_map_NE.jpg
        if raw_world_relief and os.path.isfile(raw_world_relief):
            print("\n=== Cropping regional maps from Natural Earth 11520x6560 ===")
            reg_recs = build_regional_maps(raw_world_relief, img_dir)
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
                    "title": "Natural Earth Physical Map (Regional Crop)",
                    "author": "Natural Earth / Wikimedia Commons",
                    "license": "CC0",
                    "source": "https://commons.wikimedia.org/wiki/File:Physical_map_NE.jpg",
                    "url": "https://upload.wikimedia.org/wikipedia/commons/c/cd/Physical_map_NE.jpg",
                })

        # Upgrade glitched_spaghetti_2023.jpg using real spaghetti photo
        spag_real = os.path.join(img_dir, "spaghetti_real.jpg")
        spag_glitch = os.path.join(img_dir, "glitched_spaghetti_2023.jpg")
        if os.path.isfile(spag_real):
            build_glitched_spaghetti_from_photo(spag_real, spag_glitch)
            print(f"Upgraded {spag_glitch} from real spaghetti photo.")

    # Add custom 2D generated editorial plates to manifest
    editorial_plates = {
        "paper_tex.jpg": ["texture", "paper", "editorial"],
        "dark_grid_bg.jpg": ["texture", "grid", "dark", "blueprint"],
        "crimson_desk.jpg": ["texture", "crimson", "desk", "warning"],
        "film_grain.png": ["overlay", "grain", "atmosphere"],
        "pond_water.jpg": ["texture", "pond", "water", "act3"],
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

    # Include any existing videos/images in manifest if partial run
    for fn in sorted(os.listdir(vid_dir)):
        if fn.endswith(".mp4"):
            rel = f"ai2027/video/{fn}"
            if rel not in manifest:
                p = os.path.join(vid_dir, fn)
                probe = ffprobe_video(p)
                probe["tags"] = []
                manifest[rel] = probe

    manifest_path = os.path.join("public", "ai2027", "media_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"\nWrote {manifest_path} ({len(manifest)} entries)")

    attr_path = os.path.join("public", "ai2027", "ATTRIBUTION.md")
    if attribution_rows:
        lines = [
            "# Ai2027Doc Media Attribution",
            "",
            "All external video and photography assets below are sourced from unauthenticated Creative Commons / Public Domain endpoints (Wikimedia Commons, NASA Images API, Internet Archive, Natural Earth).",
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

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

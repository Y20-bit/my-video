"""Generate crisp procedural 2D textures (medical pages + brass ship clock) for the Blender cabin proof shot."""
from __future__ import annotations

import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def load_font(size: int, bold: bool = False, serif: bool = True) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
            "C:/Windows/Fonts/georgiab.ttf" if bold else "C:/Windows/Fonts/georgia.ttf",
        ]
        if serif
        else [
            "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
            "C:/Windows/Fonts/courbd.ttf" if bold else "C:/Windows/Fonts/cour.ttf",
        ]
    )
    for c in candidates:
        p = Path(c)
        if p.is_file():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def aged_paper(w: int, h: int, seed: int = 7) -> Image.Image:
    im = Image.new("RGB", (w, h), (233, 224, 203))
    dr = ImageDraw.Draw(im)
    # Soft darkened border vignette
    for i in range(42):
        alpha = int(28 * (1.0 - i / 42.0))
        c = (233 - alpha, 224 - alpha, 203 - int(alpha * 1.1))
        dr.rectangle([i, i, w - 1 - i, h - 1 - i], outline=c, width=1)
    # Deterministic delicate paper grain speckles
    s = seed * 9973
    for _ in range(9000):
        s = (s * 1103515245 + 12345) & 0x7FFFFFFF
        x = s % w
        s = (s * 1103515245 + 12345) & 0x7FFFFFFF
        y = s % h
        s = (s * 1103515245 + 12345) & 0x7FFFFFFF
        d = (s % 19) - 9
        dr.point((x, y), fill=(max(0, min(255, 229 + d)), max(0, min(255, 220 + d)), max(0, min(255, 198 + d))))
    return im


def make_left_page(out: Path) -> None:
    w, h = 1024, 1360
    im = aged_paper(w, h, seed=11)
    dr = ImageDraw.Draw(im)
    ink = (36, 33, 30)
    muted = (88, 82, 74)
    crimson = (162, 42, 40)

    f_run = load_font(26, serif=False)
    f_ch = load_font(30, bold=True, serif=False)
    f_title = load_font(62, bold=True, serif=True)
    f_sub = load_font(34, serif=True)
    f_body = load_font(27, serif=True)

    dr.text((92, 74), "TAYLOR'S PRINCIPLES OF SURGERY", fill=muted, font=f_run)
    dr.text((w - 140, 74), "418", fill=muted, font=f_run)
    dr.line([(92, 118), (w - 92, 118)], fill=ink, width=2)

    dr.text((92, 166), "CHAPTER XXVII", fill=crimson, font=f_ch)
    dr.text((92, 218), "Penetrating Wounds", fill=ink, font=f_title)
    dr.text((92, 290), "of the Thorax & Heart", fill=ink, font=f_title)
    dr.line([(92, 382), (420, 382)], fill=crimson, width=4)

    paragraphs = [
        "1. Immediate control of haemorrhage and strict",
        "asepsis precede any deep exploration of the",
        "thoracic cavity. Penicillin shall be administered",
        "in generous early doses where delay is forced.",
        "",
        "2. Before incising near the pericardium, confirm",
        "the intercostal landmark relative to the sternum",
        "and fourth rib. Metallic shrapnel lying adjacent",
        "to the heart wall must never be levered blindly.",
        "",
        "3. Prepare sterile clamp, curved needle, gauze",
        "packing, and steady overhead illumination prior",
        "to removing any superficial fragment.",
        "",
        "4. Where surgical training is unavailable at sea,",
        "consult Plate 42 (opposite) before proceeding.",
    ]
    y = 426
    for ln in paragraphs:
        if ln:
            dr.text((92, y), ln, fill=ink, font=f_body)
        y += 46

    dr.line([(92, 1210), (w - 92, 1210)], fill=muted, width=1)
    dr.text((92, 1236), "FIG. 418-A  ·  THORACIC INTERCOSTAL APPROACH", fill=muted, font=f_sub)
    im.save(out)


def make_right_page(out: Path) -> None:
    w, h = 1024, 1360
    im = aged_paper(w, h, seed=23)
    asset = Path(__file__).resolve().parent / "assets" / "thorax_engraving_base.jpg"
    if asset.is_file():
        eng = Image.open(asset).convert("RGB")
        # Crop slightly to remove outer blank scan margin and fit cleanly inside page layout
        ew, eh = eng.size
        eng_fit = eng.resize((w - 108, int((w - 108) * eh / ew)), Image.Resampling.LANCZOS)
        # Paste centered vertically between running header (y=130) and bottom ruler (y=1030)
        ex = (w - eng_fit.width) // 2
        ey = 560 - eng_fit.height // 2
        # Feather outer borders smoothly into aged_paper so zero hard seam
        from PIL import ImageChops, ImageDraw as _ID, ImageFilter
        mask = Image.new("L", eng_fit.size, 255)
        md = _ID.Draw(mask)
        md.rectangle([0, 0, eng_fit.width - 1, eng_fit.height - 1], outline=0, width=36)
        mask = mask.filter(ImageFilter.GaussianBlur(24))
        # Subtle paper-tone multiply so engraving blacks and cream paper unify with left page
        norm = eng_fit.point(lambda p: min(255, int(p * 1.03)))
        im.paste(norm, (ex, ey), mask)
        # Compute heart targeting oval in page coordinates (measured on engraving image)
        hx = ex + eng_fit.width * 0.525
        hy = ey + eng_fit.height * 0.478
        hrx = eng_fit.width * 0.115
        hry = eng_fit.height * 0.088
    else:
        raise FileNotFoundError(f"Missing anatomical engraving asset: {asset}")

    dr = ImageDraw.Draw(im)
    ink = (36, 33, 30)
    muted = (92, 85, 76)
    crimson = (176, 40, 38)

    f_run = load_font(26, serif=False)
    f_lbl = load_font(24, bold=True, serif=False)
    f_cap = load_font(29, serif=True)

    dr.text((92, 74), "PLATE 42 · THORAX & PERICARDIUM", fill=muted, font=f_run)
    dr.text((w - 140, 74), "419", fill=muted, font=f_run)
    dr.line([(92, 118), (w - 92, 118)], fill=ink, width=2)

    # Hand-drawn double crimson grease-pencil oval around the heart + clean diagonal leader into top-right blank margin
    dr.ellipse([hx - hrx, hy - hry, hx + hrx, hy + hry], outline=crimson, width=6)
    dr.ellipse([hx - hrx - 7, hy - hry + 4, hx + hrx + 5, hy + hry + 6], outline=(194, 58, 52), width=2)
    dot_x = hx + hrx * 0.72
    dot_y = hy - hry * 0.68
    elbow_x, elbow_y = w - 280, 214
    dr.line([(dot_x, dot_y), (elbow_x, elbow_y), (w - 92, elbow_y)], fill=crimson, width=3)
    dr.ellipse([dot_x - 6, dot_y - 6, dot_x + 6, dot_y + 6], fill=crimson)
    dr.text((elbow_x + 6, elbow_y - 38), "TARGET ZONE", fill=crimson, font=f_lbl)
    dr.text((elbow_x + 6, elbow_y + 14), "FRAG · 1.8 cm", fill=ink, font=f_lbl)

    # Bottom figure caption + clean metric scale bar
    dr.line([(160, 1082), (w - 160, 1082)], fill=ink, width=2)
    for t_i in range(0, 11):
        tx = 160 + t_i * 70
        th = 22 if t_i % 5 == 0 else 12
        dr.line([(tx, 1082), (tx, 1082 + th)], fill=ink, width=2)
    cap = "PLATE 42 · ANTERIOR VIEW"
    bb = dr.textbbox((0, 0), cap, font=f_cap)
    dr.text(((w - (bb[2] - bb[0])) // 2, 1138), cap, fill=ink, font=f_cap)
    sub = "Scale reference annotated in red ink"
    bb2 = dr.textbbox((0, 0), sub, font=f_lbl)
    dr.text(((w - (bb2[2] - bb2[0])) // 2, 1190), sub, fill=crimson, font=f_lbl)
    im.save(out)


def make_clock_face(out: Path) -> None:
    s = 2048
    im = Image.new("RGB", (s, s), (235, 229, 212))
    dr = ImageDraw.Draw(im)
    c = s // 2
    dr.ellipse([52, 52, s - 52, s - 52], outline=(28, 28, 30), width=20)
    dr.ellipse([108, 108, s - 108, s - 108], outline=(60, 56, 48), width=6)
    f_num = load_font(172, bold=True, serif=True)
    f_sm = load_font(56, bold=True, serif=False)
    for i in range(60):
        ang = math.radians(i * 6 - 90)
        r0 = 876 if i % 5 == 0 else 908
        r1 = 944
        w_ln = 14 if i % 5 == 0 else 4
        dr.line([
            (c + math.cos(ang) * r0, c + math.sin(ang) * r0),
            (c + math.cos(ang) * r1, c + math.sin(ang) * r1),
        ], fill=(24, 24, 26), width=w_ln)
    for h in range(1, 13):
        ang = math.radians(h * 30 - 90)
        rx, ry = c + math.cos(ang) * 710, c + math.sin(ang) * 710
        txt = str(h)
        bb = dr.textbbox((0, 0), txt, font=f_num)
        dr.text((rx - (bb[2] - bb[0]) / 2, ry - (bb[3] - bb[1]) / 2 - 16), txt, fill=(24, 24, 26), font=f_num)
    for label, ly, col in [("HMCS CAYUGA", 600, (72, 66, 56)), ("1951", 1360, (162, 42, 40))]:
        bb = dr.textbbox((0, 0), label, font=f_sm)
        dr.text((c - (bb[2] - bb[0]) / 2, ly), label, fill=col, font=f_sm)
    dr.ellipse([c - 36, c - 36, c + 36, c + 36], fill=(26, 26, 28))
    im.resize((1024, 1024), Image.Resampling.LANCZOS).save(out)


def main() -> None:
    out_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
    out_dir.mkdir(parents=True, exist_ok=True)
    make_left_page(out_dir / "textbook_left.png")
    make_right_page(out_dir / "textbook_right.png")
    make_clock_face(out_dir / "clock_face.png")
    print(f"Generated textures in {out_dir}")


if __name__ == "__main__":
    main()

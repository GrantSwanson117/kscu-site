"""Rebuild static/station-kit/ from the site's two logo files, adding nothing else.

  - the regular KSCU logo: themes/kscu-theme/static/kscu_logo.svg
  - the favicon K:         themes/kscu-theme/static/favicon.svg

Each image is the logo alone, on the site's cream background (#ede8e0), in its own color.
Needs rsvg-convert (brew install librsvg) and macOS sips for the JPG copies.
Run from the repo root:  python3 docs/listen-anywhere/make_media.py
"""
import re, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
STATIC = ROOT / "themes/kscu-theme/static"
OUT = ROOT / "static/station-kit"
OUT.mkdir(parents=True, exist_ok=True)
CREAM = "#ede8e0"

logo_svg = (STATIC / "kscu_logo.svg").read_text()
logo_inner = re.search(r"<svg[^>]*>(.*)</svg>", logo_svg, re.S).group(1)
LOGO_W, LOGO_H = 316.95, 143.44

fav_svg = (STATIC / "favicon.svg").read_text()
k_polygon = re.search(r"<polygon[^>]*/>", fav_svg).group(0)
k_color = re.search(r"polygon \{ fill: (#[0-9a-fA-F]+)", fav_svg).group(1)
# Pad the K like the site's android-chrome icons, so round crops (TuneIn, iHeart) keep the arrow.
K_CX, K_CY, K_SIDE = 41.15, 90.07, 170
k_viewbox = f"{K_CX - K_SIDE / 2} {K_CY - K_SIDE / 2} {K_SIDE} {K_SIDE}"


def render(svg, name, w, h, jpg=False):
    src = OUT / f".{name}.svg"
    src.write_text(svg)
    png = OUT / f"{name}.png"
    subprocess.run(["rsvg-convert", "-w", str(w), "-h", str(h), str(src), "-o", str(png)], check=True)
    src.unlink()
    if jpg:
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "90",
                        str(png), "--out", str(OUT / f"{name}.jpg")], check=True, capture_output=True)


def k_square(size):
    """The favicon K, centered with room for round crops."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{k_viewbox}" width="{size}" height="{size}">'
            f'<rect x="-1000" y="-1000" width="3000" height="3000" fill="{CREAM}"/>'
            f'<g fill="{k_color}">{k_polygon}</g></svg>')


def logo_on(w, h, box_w, box_h, background=CREAM):
    """The regular logo centered in a w x h canvas, as large as fits in box_w x box_h."""
    scale = min(box_w / LOGO_W, box_h / LOGO_H)
    lw, lh = LOGO_W * scale, LOGO_H * scale
    x, y = (w - lw) / 2, (h - lh) / 2
    bg = f'<rect width="{w}" height="{h}" fill="{background}"/>' if background else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{bg}'
            f'<svg x="{x:.1f}" y="{y:.1f}" width="{lw:.1f}" height="{lh:.1f}" viewBox="0 0 {LOGO_W} {LOGO_H}">'
            f'{logo_inner}</svg></svg>')


# Square K: directory icons (TuneIn 1200, Radio Browser, iHeart), podcast art (1400 to 3000)
for s in (600, 1200, 1400, 3000):
    render(k_square(s), f"kscu-k-{s}", s, s, jpg=(s == 3000))

# Square regular logo: places that show the full name in a square
for s in (1200, 3000):
    render(logo_on(s, s, s * 0.72, s * 0.72), f"kscu-logo-square-{s}", s, s, jpg=(s == 3000))

# Regular logo on a transparent background, for print and press
render(logo_on(2000, 906, 2000, 906, background=None), "kscu-logo-2000-transparent", 2000, 906)

# Banners and covers: (name, width, height, logo box width, logo box height)
banners = [
    ("kscu-banner-1024x300", 1024, 300, 600, 170),     # TuneIn cover photo
    ("kscu-share-1200x630", 1200, 630, 720, 330),      # link previews (og:image)
    ("kscu-banner-1500x500", 1500, 500, 860, 270),     # X / social header
    ("kscu-banner-1920x1080", 1920, 1080, 1100, 500),  # 16:9 screens, video, slides
    ("kscu-banner-2560x1440", 2560, 1440, 1300, 380),  # YouTube channel art (fits the 1546x423 safe area)
    ("kscu-story-1080x1920", 1080, 1920, 760, 400),    # Instagram / TikTok stories
]
for name, w, h, bw, bh in banners:
    render(logo_on(w, h, bw, bh), name, w, h)

print("\n".join(sorted(p.name for p in OUT.iterdir())))

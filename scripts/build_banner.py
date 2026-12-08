#!/usr/bin/env python3
"""Generate a minimal editorial assets/banner.png for eKYC-Prototype (1280x360)."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "banner.png"
OUT.parent.mkdir(parents=True, exist_ok=True)

W, H = 1280, 360
img = Image.new("RGB", (W, H), "#F5F7FA")
draw = ImageDraw.Draw(img)

# Subtle 1px inner frame
draw.rounded_rectangle([12, 12, W - 13, H - 13], radius=16, fill="#FFFFFF", outline="#E2E8F0", width=1)

def load_font(size: int, bold: bool = False):
    candidates = (
        [
            "/usr/share/fonts/sddm-astronaut-theme/OpenSans/OpenSans-SemiBold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/sddm-astronaut-theme/OpenSans/OpenSans-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
    )
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

f_mark = load_font(22, bold=True)
f_title = load_font(56, bold=True)
f_sub = load_font(20, bold=False)

# Centered minimalist composition
cx = W // 2

# Flat brand mark (40x40)
mx0, my0 = cx - 20, 74
draw.rounded_rectangle([mx0, my0, mx0 + 40, my0 + 40], radius=10, fill="#0B4F8F")
draw.text((cx, my0 + 20), "A", fill="#FFFFFF", font=f_mark, anchor="mm")

# Clean title
draw.text((cx, 168), "eKYC-Prototype", fill="#111827", font=f_title, anchor="mm")

# Thin 32px accent hairline
draw.rounded_rectangle([cx - 18, 214, cx + 18, 217], radius=2, fill="#0B4F8F")

# Single calm subtitle
draw.text((cx, 256), "ABC Bank  ·  Mobile eKYC & Operations Portal", fill="#6B7487", font=f_sub, anchor="mm")

img.save(OUT, format="PNG", optimize=True)
print(f"Minimal banner written: {OUT} ({OUT.stat().st_size:,} bytes)")

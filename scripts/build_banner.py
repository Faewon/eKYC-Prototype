#!/usr/bin/env python3
"""Generate assets/banner.png for eKYC-Prototype (1280x400, Ink Dark editorial style)."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "banner.png"
OUT.parent.mkdir(parents=True, exist_ok=True)

W, H = 1280, 400
img = Image.new("RGB", (W, H), "#0B0D14")
draw = ImageDraw.Draw(img)

# Subtle architectural vertical hairlines on right third
for x in (820, 910, 1000, 1090, 1180):
    draw.line([(x, 0), (x, H)], fill=(238, 240, 245, 18) if img.mode == "RGBA" else "#161B26", width=1)
for y in (80, 160, 240, 320):
    draw.line([(780, y), (W, y)], fill="#141924", width=1)

# Subtle stylized card silhouette on the right
draw.rounded_rectangle([850, 84, 1210, 316], radius=18, fill="#111827", outline="#233046", width=2)
# EMV chip
draw.rounded_rectangle([1130, 250, 1178, 284], radius=6, fill="#C9B37C", outline="#9D8348", width=1)
# Card brand accent bar
draw.rounded_rectangle([882, 114, 918, 150], radius=9, fill="#0B4F8F")
draw.line([(882, 198), (1090, 198)], fill="#233046", width=10)
draw.line([(882, 232), (1010, 232)], fill="#1A2436", width=8)
draw.line([(882, 266), (1050, 266)], fill="#1A2436", width=8)

def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

f_mark = load_font(22, bold=True)
f_title = load_font(54, bold=True)
f_sub = load_font(22, bold=False)
f_meta = load_font(16, bold=False)
f_chip = load_font(15, bold=False)

# Card 'A' mark
draw.text((892, 119), "A", fill="#FFFFFF", font=f_mark)

# Left brand badge
draw.rounded_rectangle([72, 68, 108, 104], radius=9, fill="#0B4F8F")
draw.text((82, 73), "A", fill="#FFFFFF", font=f_mark)
draw.text((122, 75), "ABC Bank  ·  Digital Account Opening", fill="#A3A9B8", font=f_meta)

# Main title & subtitle
draw.text((72, 134), "eKYC-Prototype", fill="#EEF0F5", font=f_title)
draw.text((72, 210), "Interactive Mobile eKYC & Operations Portal", fill="#A3A9B8", font=f_sub)
draw.text((72, 242), "Zero-dependency client-side fintech banking prototype", fill="#7A8296", font=f_meta)

# Quiet feature pills along bottom
pills = ["ABC Mobile (390x844)", "Operations Portal (1440x900)", "Live Sync + Rule Engine"]
px = 72
for label in pills:
    tw = draw.textlength(label, font=f_chip)
    pw = int(tw) + 28
    draw.rounded_rectangle([px, 298, px + pw, 334], radius=8, fill="#11141C", outline="#232A38", width=1)
    draw.text((px + 14, 307), label, fill="#CBD5E1", font=f_chip)
    px += pw + 12

img.save(OUT, format="PNG")
print(f"Banner written: {OUT} ({OUT.stat().st_size:,} bytes)")

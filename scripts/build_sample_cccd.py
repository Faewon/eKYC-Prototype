#!/usr/bin/env python3
"""Generate realistic specimen CCCD front & back images using assets/sample-portrait.jpg."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
PORTRAIT = ASSETS / "sample-portrait.jpg"

def font(size: int, bold: bool = False):
    paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in paths:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

W, H = 960, 600

def build_front():
    img = Image.new("RGB", (W, H), "#EDF3FA")
    d = ImageDraw.Draw(img)

    # Subtle security pattern curves
    for i in range(0, W + H, 28):
        d.line([(i, 0), (0, i)], fill="#E2ECF7", width=1)
    # Soft pale green-blue lower band like real ID security tint
    d.rectangle([0, 420, W, H], fill="#E5EFF7")
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=28, outline="#9FB5CC", width=3)

    # Header
    d.text((280, 34), "CONG HOA XA HOI CHU NGHIA VIET NAM", fill="#1B3B6F", font=font(20, True))
    d.text((348, 62), "Doc lap - Tu do - Hanh phuc", fill="#3B5B8A", font=font(16, False))
    d.line([(330, 88), (640, 88)], fill="#8AA4C2", width=2)
    d.text((290, 106), "CAN CUOC CONG DAN  (SPECIMEN)", fill="#B91C1C", font=font(24, True))

    # Real portrait photo
    with Image.open(PORTRAIT) as p:
        p = p.convert("RGB")
        # Center-crop to 3:4
        pw, ph = p.size
        target_ratio = 3 / 4
        if pw / ph > target_ratio:
            nw = int(ph * target_ratio)
            p = p.crop(((pw - nw) // 2, 0, (pw + nw) // 2, ph))
        else:
            nh = int(pw / target_ratio)
            p = p.crop((0, (ph - nh) // 2, pw, (ph + nh) // 2))
        p = p.resize((216, 288), Image.Resampling.LANCZOS)
        img.paste(p, (44, 152))
        d.rectangle([44, 152, 260, 440], outline="#8AA4C2", width=2)

    # Fields matching demo case APP-20261201-000009
    d.text((296, 162), "So / No.:", fill="#4B5565", font=font(15))
    d.text((380, 156), "001088045122", fill="#B91C1C", font=font(28, True))

    d.text((296, 206), "Ho va ten / Full name:", fill="#4B5565", font=font(14))
    d.text((296, 226), "PHAM MINH TUAN", fill="#111827", font=font(26, True))

    d.text((296, 274), "Ngay sinh / Date of birth:", fill="#4B5565", font=font(14))
    d.text((500, 272), "02/11/1988", fill="#111827", font=font(19, True))

    d.text((296, 310), "Gioi tinh / Sex:", fill="#4B5565", font=font(14))
    d.text((420, 308), "Nam", fill="#111827", font=font(18, True))
    d.text((530, 310), "Quoc tich:", fill="#4B5565", font=font(14))
    d.text((622, 308), "Viet Nam", fill="#111827", font=font(18, True))

    d.text((296, 350), "Noi thuong tru / Place of residence:", fill="#4B5565", font=font(14))
    d.text((296, 372), "So 18 Hoang Quoc Viet, Cau Giay, Ha Noi", fill="#111827", font=font(18, False))

    d.text((44, 466), "Co gia tri den:", fill="#4B5565", font=font(13))
    d.text((44, 486), "02/11/2038", fill="#111827", font=font(16, True))

    # Mini QR badge top-right
    d.rectangle([820, 36, 916, 132], fill="#FFFFFF", outline="#94A3B8", width=2)
    for r in range(6):
        for c in range(6):
            if (r * 7 + c * 3) % 3 == 0:
                d.rectangle([828 + c * 13, 44 + r * 13, 838 + c * 13, 54 + r * 13], fill="#111827")

    # Subtle specimen footer stamp
    d.text((296, 536), "DEMO SPECIMEN FOR eKYC-PROTOTYPE  ·  NOT A REAL DOCUMENT", fill="#64748B", font=font(14, True))

    out = ASSETS / "sample-cccd-front.png"
    img.save(out, format="PNG")
    print(f"Front written: {out} ({out.stat().st_size:,} bytes)")

def build_back():
    img = Image.new("RGB", (W, H), "#EDF3FA")
    d = ImageDraw.Draw(img)
    for i in range(0, W + H, 28):
        d.line([(i, 0), (0, i)], fill="#E2ECF7", width=1)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=28, outline="#9FB5CC", width=3)

    # Two fingerprint boxes on left
    d.rounded_rectangle([48, 44, 210, 210], radius=12, fill="#FFFFFF", outline="#9FB5CC", width=2)
    d.rounded_rectangle([226, 44, 388, 210], radius=12, fill="#FFFFFF", outline="#9FB5CC", width=2)
    d.text((82, 218), "Ngon tro trai", fill="#4B5565", font=font(14))
    d.text((254, 218), "Ngon tro phai", fill="#4B5565", font=font(14))

    # Gold EMV Chip on right
    d.rounded_rectangle([690, 84, 830, 190], radius=14, fill="#D8C28B", outline="#A88E52", width=3)
    d.line([(736, 84), (736, 190)], fill="#9E8447", width=2)
    d.line([(784, 84), (784, 190)], fill="#9E8447", width=2)
    d.line([(690, 120), (736, 120)], fill="#9E8447", width=2)
    d.line([(784, 120), (830, 120)], fill="#9E8447", width=2)
    d.line([(690, 154), (736, 154)], fill="#9E8447", width=2)
    d.line([(784, 154), (830, 154)], fill="#9E8447", width=2)

    d.text((48, 272), "Ngay cap / Date of issue: 10/05/2021", fill="#111827", font=font(17, True))
    d.text((48, 304), "Noi cap: Cuc Canh sat QLHC ve TTXH (SPECIMEN)", fill="#4B5565", font=font(16))

    # MRZ zone at bottom
    d.rectangle([24, 410, W - 24, H - 24], fill="#F8FAFC", outline="#CBD5E1", width=1)
    mrz_f = font(21, True)
    d.text((44, 434), "IDVNM0880451226001088045122<<4", fill="#1E293B", font=mrz_f)
    d.text((44, 474), "8811024M3811029VNM<<<<<<<<<<<6", fill="#1E293B", font=mrz_f)
    d.text((44, 514), "PHAM<<MINH<TUAN<<<<<<<<<<<<<<<", fill="#1E293B", font=mrz_f)

    out = ASSETS / "sample-cccd-back.png"
    img.save(out, format="PNG")
    print(f"Back written: {out} ({out.stat().st_size:,} bytes)")

if __name__ == "__main__":
    build_front()
    build_back()

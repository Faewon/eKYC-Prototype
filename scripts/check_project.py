#!/usr/bin/env python3
"""Static verification checks for eKYC-Prototype."""

from __future__ import annotations

import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "index.html",
    "mobile.html",
    "website.html",
    "styles.css",
    "icons.js",
    "app-db.js",
    "README.md",
    "LICENSE",
    "assets/banner.png",
    "assets/sample-portrait.jpg",
    "assets/sample-cccd-front.png",
    "assets/sample-cccd-back.png",
    "assets/screenshot-showcase.png",
    "assets/screenshot-mobile.png",
    "assets/screenshot-portal.png",
    "assets/screenshot-dashboard.png",
    "docs/README.md",
    "docs/architecture.md",
    "docs/design-system.md",
    "docs/screen-catalog.md",
    "docs/demo.md",
    "tests/test_app_db.mjs",
]

errors: list[str] = []

for rel in REQUIRED_FILES:
    p = ROOT / rel
    if not p.exists() or p.stat().st_size == 0:
        errors.append(f"Missing or empty required file: {rel}")

# Check JS syntax with node --check
for jsf in ("app-db.js", "icons.js"):
    proc = subprocess.run(["node", "--check", str(ROOT / jsf)], capture_output=True, text=True)
    if proc.returncode != 0:
        errors.append(f"JS syntax error in {jsf}: {proc.stderr.strip()}")

for htmlf in ("index.html", "mobile.html", "website.html"):
    text = (ROOT / htmlf).read_text(encoding="utf-8")
    for idx, sc in enumerate(re.findall(r"<script>(.*?)</script>", text, flags=re.S), 1):
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
            tf.write(sc)
            tpath = Path(tf.name)
        proc = subprocess.run(["node", "--check", str(tpath)], capture_output=True, text=True)
        tpath.unlink(missing_ok=True)
        if proc.returncode != 0:
            errors.append(f"JS syntax error in {htmlf} script #{idx}: {proc.stderr.strip()}")

    # Verify local static asset references
    for attr in re.findall(r'(?:src|href)="([^"]+)"', text):
        if attr.startswith(("http://", "https://", "#", "mailto:")) or "${" in attr:
            continue
        clean = attr.split("?")[0].split("#")[0]
        if clean and not (ROOT / clean).exists():
            errors.append(f"Broken local link in {htmlf}: {attr}")

# Unslop hygiene checks (no weight >= 700, no text-transform: uppercase)
for f in ("styles.css", "index.html", "mobile.html", "website.html"):
    t = (ROOT / f).read_text(encoding="utf-8")
    if re.search(r"font-weight:\s*[789]00", t):
        errors.append(f"Unslop violation in {f}: found font-weight >= 700")
    if re.search(r"text-transform:\s*uppercase", t):
        errors.append(f"Unslop violation in {f}: found text-transform: uppercase")

if errors:
    print("PROJECT CHECK FAILED:")
    for e in errors:
        print(f" - {e}")
    sys.exit(1)

print("ALL PROJECT CHECKS PASSED")

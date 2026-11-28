"""
Menambahkan / memperbarui penanda versi (?v=...) pada file CSS & JS lokal di semua halaman HTML,
agar browser tidak memakai salinan lama dari cache setelah file diubah.

Jalankan setiap kali selesai mengubah data/museum-data.js, CSS, atau JS:
    python tools/bump_version.py
"""
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION = time.strftime("%Y%m%d%H%M")
PATTERN = re.compile(r'((?:src|href)=")((?:css|js|data)/[^"?]+\.(?:css|js))(?:\?v=[^"]*)?(")')

for html in sorted(ROOT.glob("*.html")):
    text = html.read_text(encoding="utf-8")
    new, n = PATTERN.subn(lambda m: f"{m.group(1)}{m.group(2)}?v={VERSION}{m.group(3)}", text)
    if n:
        html.write_text(new, encoding="utf-8", newline="")
    print(f"{html.name}: {n} referensi -> v={VERSION}")

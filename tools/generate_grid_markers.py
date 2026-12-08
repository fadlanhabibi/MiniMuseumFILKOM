"""
Membuat marker pola AR.js sederhana: pola kotak-kotak 4x4 di dalam bingkai hitam.

Untuk setiap marker ditulis:
  - public/assets/ar/patt.<id>         pola untuk AR.js (grid 16x16, 4 arah putar)
  - public/assets/markers/<id>.png     gambar siap cetak (bingkai hitam, patternRatio 0.5)

Pola kotak dipilih (dicari otomatis) agar:
  - tidak simetris, sehingga arah marker selalu terbaca benar,
  - saling berbeda jauh satu sama lain dan dari Hiro/Kanji.
Marker berisi huruf sempat dicoba, tetapi bentuk huruf tebal terlalu mirip
satu sama lain bagi ARToolKit (kemiripan hingga 0.87), sehingga sering tertukar.

    python tools/generate_grid_markers.py

Marker ini sementara. Bila kartu sendiri sudah dibuat, cukup ganti
`pola` dan `gambar` di data/museum-data.js.
"""
import itertools
import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR_DIR = os.path.join(ROOT, "public", "assets", "ar")
IMG_DIR = os.path.join(ROOT, "public", "assets", "markers")

# 1 = kotak hitam, 0 = putih (baris atas ke bawah)
MARKERS = {
    "cpu":         [[1, 0, 1, 1], [1, 0, 0, 0], [0, 1, 1, 0], [1, 1, 1, 0]],
    "motherboard": [[1, 1, 1, 1], [0, 0, 0, 1], [0, 1, 1, 1], [0, 0, 0, 1]],
    "ram":         [[1, 0, 1, 0], [1, 0, 1, 0], [1, 0, 1, 1], [0, 0, 1, 1]],
    "hdd":         [[0, 1, 0, 1], [1, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0]],
    "ssd":         [[1, 0, 0, 0], [0, 1, 1, 1], [1, 0, 0, 1], [0, 0, 0, 0]],
    "keyboard":    [[0, 0, 0, 1], [1, 0, 1, 0], [0, 1, 0, 0], [0, 1, 0, 1]],
    "mouse":       [[1, 0, 0, 1], [1, 1, 0, 1], [1, 1, 0, 0], [1, 0, 1, 0]],
    "monitor":     [[1, 0, 0, 0], [0, 1, 0, 0], [1, 1, 1, 1], [1, 0, 1, 1]],
}


def pattern16(grid):
    """Grid 4x4 -> nilai abu-abu 16x16 (0 = hitam, 255 = putih)."""
    g = np.array(grid, np.float32)
    return np.kron(1 - g, np.ones((4, 4), np.float32)) * 255


def write_patt(p16, path):
    # urutan blok sama dengan patt.hiro: blok n = blok 0 diputar 90 derajat (berlawanan jarum jam) n kali
    lines = []
    for k in range(4):
        b = np.rot90(p16, k)
        for _ in range(3):  # B, G, R (abu-abu, jadi sama)
            for row in b:
                lines.append("".join("%4d" % int(v) for v in row))
        lines.append("")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))


def printable(p16, size=2000, ratio=0.5, margin=0.04):
    img = Image.new("L", (size, size), 255)
    m = int(size * margin)
    outer = size - 2 * m
    img.paste(0, (m, m, m + outer, m + outer))
    side = int(outer * ratio)
    off = (size - side) // 2
    inner = Image.fromarray(p16.astype(np.uint8)).resize((side, side), Image.NEAREST)
    img.paste(inner, (off, off))
    return img.convert("RGB")


def read_patt(path):
    n = np.array([int(v) for v in open(path, encoding="utf-8").read().split()], np.float32)
    return n.reshape(4, 3, 16, 16).mean(1)[0]


def corr(a, b):
    a = a - a.mean()
    b = b - b.mean()
    return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-9))


def main():
    pats = {}
    for mid, grid in MARKERS.items():
        p16 = pattern16(grid)
        write_patt(p16, os.path.join(AR_DIR, "patt." + mid))
        printable(p16).save(os.path.join(IMG_DIR, mid + ".png"))
        pats[mid] = p16
        print("ditulis: patt.%s dan %s.png" % (mid, mid))
    for mid in ("hiro", "kanji"):
        pats[mid] = read_patt(os.path.join(AR_DIR, "patt." + mid))

    worst = max(
        (max(corr(pats[a], np.rot90(pats[b], k)) for k in range(4)), a, b)
        for a, b in itertools.combinations(pats, 2)
    )
    print("\nKemiripan tertinggi antar marker: %.2f (%s dan %s)" % worst)
    sym = max((max(corr(p, np.rot90(p, k)) for k in (1, 2, 3)), mid) for mid, p in pats.items() if mid in MARKERS)
    print("Kemiripan tertinggi dengan diri sendiri saat diputar: %.2f (%s)" % sym)


if __name__ == "__main__":
    main()

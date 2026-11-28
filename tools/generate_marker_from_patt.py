"""
Membuat gambar marker siap cetak dari file pola AR.js / ARToolKit (.patt).

File .patt menyimpan isi bagian dalam marker sebagai grid 16x16 (BGR) untuk 4 arah putar.
Skrip ini mengambil arah pertama, memperhalusnya, lalu menambahkan bingkai hitam
(patternRatio 0.5, sama dengan marker Hiro) dan tepi putih.

    python tools/generate_marker_from_patt.py public/assets/ar/patt.kanji public/assets/markers/kanji.png
"""
import sys

import numpy as np
from PIL import Image


def read_patt(path):
    nums = [int(v) for v in open(path, encoding="utf-8").read().split()]
    block = np.array(nums[: 16 * 16 * 3], np.float32).reshape(3, 16, 16)  # B, G, R
    return block.mean(0)  # grayscale 16x16


def build(gray16, size=2000, ratio=0.5, margin=0.04):
    inner = int(size * (1 - 2 * margin) * ratio)
    up = Image.fromarray(gray16.astype(np.uint8)).resize((inner, inner), Image.BICUBIC)
    up = up.point(lambda v: 255 if v >= 128 else 0)  # tajamkan kembali ke hitam-putih
    img = Image.new("L", (size, size), 255)
    m = int(size * margin)
    outer = size - 2 * m
    img.paste(0, (m, m, m + outer, m + outer))
    off = (size - inner) // 2
    img.paste(up, (off, off))
    return img.convert("RGB")


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    build(read_patt(src)).save(dst)
    print("ditulis:", dst)

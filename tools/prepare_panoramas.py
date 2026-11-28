"""
Menyiapkan foto 360 asli untuk web.

1. Panorama: foto di foto360/fix/*.jpeg (5760x2880, 5 MB) diperkecil menjadi
     public/assets/panoramas/<nama>.jpg     4096x2048  (tajam, batas aman tekstur HP)
     public/assets/panoramas/<nama>-2k.jpg  2048x1024  (tampil cepat lebih dulu)
2. Gambar panel info: dipotong (proyeksi perspektif) langsung dari panorama asli,
   sehingga gambar yang tampil adalah foto objek yang sebenarnya.
3. Gambar hero landing page & og-image.

Kebutuhan: pip install numpy pillow
    python tools/prepare_panoramas.py
Ubah daftar CROPS di bawah bila ingin mengganti sudut potongan gambar info.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "foto360" / "fix"
PANO = ROOT / "public" / "assets" / "panoramas"
INFO = ROOT / "public" / "assets" / "collections"
IMG = ROOT / "public" / "assets" / "images"

# (id gambar, file panorama, yaw, pitch, fov, lebar, tinggi)
CROPS = [
    ("lustrum-filkom", "scene-1", 0, 16, 62, 1200, 900),
    ("museum-mini", "scene-2", -12, 2, 38, 1200, 900),
    ("plakat-museum", "scene-hardware-1", -14, -3, 16, 1200, 900),
    ("panel-pentium-4", "scene-hardware-2", -17, 0, 30, 1200, 900),
    ("panel-core-i3", "scene-hardware-2", 18, 0, 30, 1200, 900),
    ("panel-storage-memory", "scene-hardware-2", 44, 0, 24, 1200, 900),
    ("panel-laptop-1", "scene-hardware-3", 13, 0, 28, 1200, 900),
    ("panel-laptop-2", "scene-hardware-4", -7, 0, 28, 1200, 900),
    ("pioneers-babbage-turing-hopper", "scene-sejarah-1", -2, -8, 44, 1200, 900),
    ("pioneers-neumann-bernerslee-ritchie", "scene-sejarah-4", -28, -8, 44, 1200, 900),
    ("komputer-generasi-awal", "scene-sejarah-4", 35, -8, 44, 1200, 900),
    ("mainframe-hingga-apple-ii", "scene-sejarah-5", -39, -8, 44, 1200, 900),
    ("cpu-intel", "scene-sejarah-5", 31, -8, 44, 1200, 900),
    ("keyboard-mouse", "scene-sejarah-6", 42, -8, 44, 1200, 900),
    ("gpu", "scene-sejarah-6", -43, -8, 44, 1200, 900),
]
HERO = ("scene-hardware-1", 12, 4, 92)


def persp(eq: np.ndarray, yaw, pitch, fov, w, h):
    H0, W0 = eq.shape[:2]
    f = 0.5 * w / math.tan(math.radians(fov) / 2)
    xs, ys = np.meshgrid(np.arange(w) - w / 2 + 0.5, h / 2 - np.arange(h) - 0.5)
    d = np.stack([xs, ys, -np.full_like(xs, f)], -1)
    d /= np.linalg.norm(d, axis=-1, keepdims=True)
    p, y = math.radians(pitch), math.radians(yaw)
    Rx = np.array([[1, 0, 0], [0, math.cos(p), -math.sin(p)], [0, math.sin(p), math.cos(p)]])
    Ry = np.array([[math.cos(y), 0, -math.sin(y)], [0, 1, 0], [math.sin(y), 0, math.cos(y)]])
    d = d @ Rx.T @ Ry.T
    lon = np.arctan2(d[..., 0], -d[..., 2])
    lat = np.arcsin(np.clip(d[..., 1], -1, 1))
    # interpolasi bilinear
    u = (lon / (2 * math.pi) + 0.5) * W0 - 0.5
    v = (0.5 - lat / math.pi) * H0 - 0.5
    u0 = np.floor(u).astype(int); v0 = np.floor(v).astype(int)
    fu = (u - u0)[..., None]; fv = (v - v0)[..., None]
    u1 = (u0 + 1) % W0; u0 %= W0
    v1 = np.clip(v0 + 1, 0, H0 - 1); v0 = np.clip(v0, 0, H0 - 1)
    eqf = eq.astype(np.float32)
    out = (eqf[v0, u0] * (1 - fu) * (1 - fv) + eqf[v0, u1] * fu * (1 - fv)
           + eqf[v1, u0] * (1 - fu) * fv + eqf[v1, u1] * fu * fv)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def main():
    PANO.mkdir(parents=True, exist_ok=True)
    INFO.mkdir(parents=True, exist_ok=True)
    cache = {}
    for src in sorted(SRC.glob("*.jp*g")):
        im = Image.open(src).convert("RGB")
        name = src.stem
        im.resize((4096, 2048), Image.LANCZOS).save(PANO / f"{name}.jpg", quality=82, optimize=True, progressive=True)
        im.resize((2048, 1024), Image.LANCZOS).save(PANO / f"{name}-2k.jpg", quality=78, optimize=True, progressive=True)
        cache[name] = np.asarray(im)
        print("panorama", name, round((PANO / f"{name}.jpg").stat().st_size / 1e6, 2), "MB")
    for cid, scene, yaw, pitch, fov, w, h in CROPS:
        persp(cache[scene], yaw, pitch, fov, w, h).save(INFO / f"{cid}.jpg", quality=84, optimize=True, progressive=True)
        print("info", cid)
    scene, yaw, pitch, fov = HERO
    persp(cache[scene], yaw, pitch, fov, 1920, 1080).save(IMG / "hero.jpg", quality=84, optimize=True, progressive=True)
    persp(cache[scene], yaw, pitch, fov, 1200, 630).save(IMG / "og-image.jpg", quality=82, optimize=True)
    print("hero ok")


if __name__ == "__main__":
    main()

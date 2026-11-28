"""
Membuat model 3D CONTOH berupa laptop sederhana dalam format .glb (glTF 2.0 biner).
Model dibuat dari balok-balok sederhana sehingga bebas lisensi dan ringan.

Satuan: 1 unit = lebar marker AR (sisi marker Hiro). Laptop diletakkan di atas
bidang y = 0 dan berpusat di (0, 0, 0) sehingga langsung "berdiri" di atas marker.

Kebutuhan: pip install numpy pillow
    python tools/generate_laptop_glb.py
Hasil: public/assets/models/laptop.glb
"""
from __future__ import annotations

import io
import json
import math
import os
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "models" / "laptop.glb"


# ------------------------------------------------------------------ geometri
def box(cx, cy, cz, sx, sy, sz):
    """Balok berpusat di (cx,cy,cz) berukuran (sx,sy,sz). 24 verteks, normal per sisi."""
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    faces = [
        ((1, 0, 0), [(hx, -hy, hz), (hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz)]),
        ((-1, 0, 0), [(-hx, -hy, -hz), (-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz)]),
        ((0, 1, 0), [(-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz), (-hx, hy, -hz)]),
        ((0, -1, 0), [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz)]),
        ((0, 0, 1), [(-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)]),
        ((0, 0, -1), [(hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz)]),
    ]
    pos, nor, uv, idx = [], [], [], []
    for n, quad in faces:
        b = len(pos)
        for p in quad:
            pos.append((p[0] + cx, p[1] + cy, p[2] + cz))
            nor.append(n)
        uv += [(0, 1), (1, 1), (1, 0), (0, 0)]
        idx += [b, b + 1, b + 2, b, b + 2, b + 3]
    return np.array(pos, np.float32), np.array(nor, np.float32), np.array(uv, np.float32), np.array(idx, np.uint32)


def quad_front(cx, cy, cz, sx, sy):
    """Bidang menghadap +Z dengan UV penuh (untuk tekstur layar)."""
    hx, hy = sx / 2, sy / 2
    pos = np.array([(cx - hx, cy - hy, cz), (cx + hx, cy - hy, cz), (cx + hx, cy + hy, cz), (cx - hx, cy + hy, cz)], np.float32)
    nor = np.array([(0, 0, 1)] * 4, np.float32)
    uv = np.array([(0, 1), (1, 1), (1, 0), (0, 0)], np.float32)
    idx = np.array([0, 1, 2, 0, 2, 3], np.uint32)
    return pos, nor, uv, idx


def rot_x(deg, pivot):
    a = math.radians(deg)
    R = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]], np.float32)
    p = np.array(pivot, np.float32)
    return lambda P: (P - p) @ R.T + p, lambda N: N @ R.T


class Part:
    def __init__(self):
        self.pos, self.nor, self.uv, self.idx = [], [], [], []
        self.count = 0

    def add(self, geo, xf=None):
        pos, nor, uv, idx = geo
        if xf:
            pos, nor = xf[0](pos), xf[1](nor)
        self.pos.append(pos)
        self.nor.append(nor)
        self.uv.append(uv)
        self.idx.append(idx + self.count)
        self.count += len(pos)

    def arrays(self):
        return (np.concatenate(self.pos).astype(np.float32), np.concatenate(self.nor).astype(np.float32),
                np.concatenate(self.uv).astype(np.float32), np.concatenate(self.idx).astype(np.uint32))


# ------------------------------------------------------------------ tekstur layar
def screen_png() -> bytes:
    W, H = 1024, 640
    img = Image.new("RGB", (W, H), (24, 23, 21))
    d = ImageDraw.Draw(img)
    for y in range(H):  # gradasi lembut
        k = y / H
        d.line([0, y, W, y], fill=(int(30 + 18 * k), int(28 + 14 * k), int(25 + 8 * k)))
    win = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"

    def f(name, size):
        p = win / name
        return ImageFont.truetype(str(p), size) if p.exists() else ImageFont.load_default(size)

    # logo kolom museum
    cx, cy = W // 2, 230
    d.line([cx - 90, cy - 20, cx, cy - 80, cx + 90, cy - 20], fill=(184, 149, 95), width=10, joint="curve")
    for dx in (-60, -20, 20, 60):
        d.line([cx + dx, cy - 10, cx + dx, cy + 70], fill=(243, 237, 226), width=10)
    d.line([cx - 95, cy + 92, cx + 95, cy + 92], fill=(243, 237, 226), width=10)
    t1, t2 = "Museum Virtual", "Sejarah Komputer FILKOM"
    a, b = f("georgia.ttf", 64), f("segoeui.ttf", 34)
    d.text((cx - d.textlength(t1, font=a) / 2, 380), t1, font=a, fill=(243, 237, 226))
    d.text((cx - d.textlength(t2, font=b) / 2, 470), t2, font=b, fill=(184, 149, 95))
    t3 = "MODEL CONTOH"
    c = f("segoeuib.ttf", 22)
    d.text((cx - d.textlength(t3, font=c) / 2, 560), t3, font=c, fill=(150, 140, 125))
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return buf.getvalue()


# ------------------------------------------------------------------ model
def build():
    W, D = 1.4, 0.98          # lebar & kedalaman badan
    TH = 0.055                # tebal badan
    LID_T = 0.035             # tebal layar
    OPEN = 105                # sudut buka layar (derajat)

    body, keys, pad, lid, bezel, screen, hinge = Part(), Part(), Part(), Part(), Part(), Part(), Part()

    # badan bawah
    body.add(box(0, TH / 2, 0, W, TH, D))
    # dek keyboard (sedikit cekung, warna gelap)
    keys.add(box(0, TH + 0.002, -0.14, W - 0.16, 0.004, 0.42))
    # tombol: 14 x 5 + spasi
    kw, kg = 0.074, 0.012
    cols, rows = 14, 5
    x0 = -((cols * kw + (cols - 1) * kg) / 2) + kw / 2
    z0 = -0.14 - ((rows * kw + (rows - 1) * kg) / 2) + kw / 2
    for r in range(rows):
        for c in range(cols):
            keys.add(box(x0 + c * (kw + kg), TH + 0.012, z0 + r * (kw + kg), kw, 0.016, kw))
    keys.add(box(0, TH + 0.012, z0 + rows * (kw + kg), 0.52, 0.016, kw))  # spasi
    # touchpad
    pad.add(box(0, TH + 0.001, 0.29, 0.42, 0.004, 0.26))
    # engsel
    hinge.add(box(0, TH + 0.012, -D / 2 + 0.02, W * 0.7, 0.03, 0.04))

    # layar: dibangun tegak lalu diputar pada engsel
    LH = 0.9
    pivot = (0, TH, -D / 2 + 0.02)
    xf = rot_x(OPEN - 90, pivot)  # miring ke belakang
    zc = -D / 2 + 0.02 - LID_T / 2
    lid.add(box(0, TH + LH / 2, zc, W, LH, LID_T), xf)
    bezel.add(box(0, TH + LH / 2, zc + LID_T / 2 + 0.001, W - 0.03, LH - 0.03, 0.002), xf)
    screen.add(quad_front(0, TH + LH / 2 + 0.02, zc + LID_T / 2 + 0.004, W - 0.12, LH - 0.16), xf)

    # pusatkan di atas marker
    parts = [
        ("Badan", body, dict(baseColorFactor=[0.42, 0.42, 0.44, 1], metallicFactor=0.6, roughnessFactor=0.35)),
        ("Keyboard", keys, dict(baseColorFactor=[0.07, 0.07, 0.08, 1], metallicFactor=0.0, roughnessFactor=0.7)),
        ("Touchpad", pad, dict(baseColorFactor=[0.34, 0.34, 0.36, 1], metallicFactor=0.4, roughnessFactor=0.25)),
        ("Engsel", hinge, dict(baseColorFactor=[0.18, 0.18, 0.19, 1], metallicFactor=0.7, roughnessFactor=0.4)),
        ("Tutup", lid, dict(baseColorFactor=[0.42, 0.42, 0.44, 1], metallicFactor=0.6, roughnessFactor=0.35)),
        ("Bingkai", bezel, dict(baseColorFactor=[0.04, 0.04, 0.045, 1], metallicFactor=0.0, roughnessFactor=0.5)),
        ("Layar", screen, None),
    ]
    return parts


def write_glb(parts, path: Path):
    bin_chunks = bytearray()
    buffer_views, accessors, materials, primitives = [], [], [], []

    def add_view(data: bytes, target=None):
        while len(bin_chunks) % 4:
            bin_chunks.append(0)
        off = len(bin_chunks)
        bin_chunks.extend(data)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(data)}
        if target:
            bv["target"] = target
        buffer_views.append(bv)
        return len(buffer_views) - 1

    def add_acc(arr, comp, typ, target, minmax=False):
        v = add_view(arr.tobytes(), target)
        a = {"bufferView": v, "componentType": comp, "count": int(arr.shape[0]), "type": typ}
        if minmax:
            a["min"] = arr.min(0).astype(float).tolist()
            a["max"] = arr.max(0).astype(float).tolist()
        accessors.append(a)
        return len(accessors) - 1

    images, textures, samplers = [], [], []
    png = screen_png()
    img_view = add_view(png)
    images.append({"bufferView": img_view, "mimeType": "image/png", "name": "layar"})
    samplers.append({"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071})
    textures.append({"sampler": 0, "source": 0})

    for name, part, mat in parts:
        pos, nor, uv, idx = part.arrays()
        attrs = {
            "POSITION": add_acc(pos, 5126, "VEC3", 34962, True),
            "NORMAL": add_acc(nor, 5126, "VEC3", 34962),
            "TEXCOORD_0": add_acc(uv, 5126, "VEC2", 34962),
        }
        ind = add_acc(idx.astype(np.uint32), 5125, "SCALAR", 34963)
        if mat is None:
            m = {"name": name, "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0.0, "roughnessFactor": 0.4},
                 "emissiveTexture": {"index": 0}, "emissiveFactor": [1, 1, 1]}
        else:
            m = {"name": name, "pbrMetallicRoughness": mat}
        materials.append(m)
        primitives.append({"attributes": attrs, "indices": ind, "material": len(materials) - 1})

    gltf = {
        "asset": {"version": "2.0", "generator": "FILKOM Virtual Museum - generate_laptop_glb.py",
                  "copyright": "Model contoh buatan sendiri untuk demo AR (bebas digunakan)"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0, "name": "Laptop"}],
        "meshes": [{"name": "Laptop", "primitives": primitives}],
        "materials": materials,
        "textures": textures, "images": images, "samplers": samplers,
        "accessors": accessors, "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_chunks)}],
    }
    while len(bin_chunks) % 4:
        bin_chunks.append(0)
    gltf["buffers"][0]["byteLength"] = len(bin_chunks)
    js = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    js += b" " * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(bin_chunks)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as fh:
        fh.write(struct.pack("<III", 0x46546C67, 2, total))
        fh.write(struct.pack("<II", len(js), 0x4E4F534A))
        fh.write(js)
        fh.write(struct.pack("<II", len(bin_chunks), 0x004E4942))
        fh.write(bin_chunks)
    print("ditulis:", path, total, "byte")


if __name__ == "__main__":
    write_glb(build(), OUT)

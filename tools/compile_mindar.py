"""
Mengompilasi gambar kartu menjadi file target MindAR (public/assets/mindar/targets.mind).

Kartu diambil dari data/museum-data.js: setiap marker yang punya `gambar` dan `targetIndex`,
diurutkan menurut targetIndex. Jalankan ulang setiap kali kartu ditambah, diganti, atau diurutkan ulang.

    pip install playwright
    python tools/compile_mindar.py                       # compiler MindAR dari CDN jsDelivr
    python tools/compile_mindar.py --mindar-dist <folder> # atau dari folder node_modules/mind-ar/dist

Alternatif tanpa skrip: compiler online MindAR
https://hiukim.github.io/mind-ar-js-doc/tools/compile (unggah kartu sesuai urutan targetIndex).

Butuh Microsoft Edge atau Chrome yang terpasang (dipakai Playwright tanpa jendela).
"""
import argparse
import base64
import mimetypes
import pathlib
import urllib.parse

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "mindar" / "targets.mind"
CDN = "https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/"
HOST = "http://museum.local/"

PAGE = """<!doctype html><meta charset="utf-8"><script src="data/museum-data.js"></script>
<script type="module">
import { Compiler } from "%sMINDAR_ENTRY";
const markers = (window.MUSEUM_DATA.markers || [])
  .filter(m => m.gambar && m.targetIndex != null)
  .sort((a, b) => a.targetIndex - b.targetIndex);
markers.forEach((m, i) => { if (m.targetIndex !== i) throw new Error("targetIndex harus berurutan mulai 0, cek " + m.id); });
const WIDTH = LEBAR;
// kartu diperkecil dulu: file .mind jauh lebih ringan dan deteksi tetap andal
const images = await Promise.all(markers.map(m => new Promise((res, rej) => {
  const img = new Image();
  img.onload = () => {
    const f = Math.min(1, WIDTH / img.naturalWidth);
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
    const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, c.width, c.height);
    res(c);
  };
  img.onerror = () => rej(new Error("gagal memuat " + m.gambar)); img.src = m.gambar;
})));
const compiler = new Compiler();
await compiler.compileImageTargets(images, p => { window.progress = p; });
const buf = new Uint8Array(await compiler.exportData());
let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
window.result = { ids: markers.map(m => m.targetIndex + ": " + m.id), data: btoa(bin) };
</script>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mindar-dist", help="folder dist MindAR lokal (berisi mindar-image.prod.js)")
    ap.add_argument("--lebar", type=int, default=600, help="lebar kartu saat dikompilasi (px), bawaan 600")
    args = ap.parse_args()
    local = pathlib.Path(args.mindar_dist) if args.mindar_dist else None
    base = HOST + "mindar/" if local else CDN
    html = (PAGE % base).replace("MINDAR_ENTRY", "mindar-image.prod.js").replace("LEBAR", str(args.lebar))

    def serve(route):
        path = urllib.parse.unquote(urllib.parse.urlparse(route.request.url).path).lstrip("/")
        if path == "compile.html":
            return route.fulfill(body=html, content_type="text/html")
        f = (local / path[len("mindar/"):]) if (local and path.startswith("mindar/")) else ROOT / path
        if f.is_file():
            return route.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or "text/javascript")
        route.fulfill(status=404, body="")

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page()
        page.on("pageerror", lambda e: print("error:", e))
        page.route(HOST + "**", serve)
        page.goto(HOST + "compile.html")
        page.wait_for_function("window.result", timeout=30 * 60 * 1000, polling=2000)
        res = page.evaluate("window.result")
        browser.close()

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(base64.b64decode(res["data"]))
    print("urutan target:", ", ".join(res["ids"]))
    print("ditulis: %s (%.1f KB)" % (OUT.relative_to(ROOT), OUT.stat().st_size / 1024))


if __name__ == "__main__":
    main()

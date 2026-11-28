# FILKOM Computer History Virtual Museum

Prototype museum virtual sejarah komputer Fakultas Ilmu Komputer Universitas Brawijaya.
Proyek mata kuliah **Realitas Terkembang** — Kelompok 5.

| Menu | Status |
|---|---|
| **VR Tour** (panorama 360°, A-Frame/WebXR) | 10 foto 360° asli Museum Mini FILKOM, dua jalur (Hardware & Sejarah) |
| **AR Mode** | Demo AR.js: marker Hiro (laptop) dan Kanji (Alan Turing) |
| **Daftar Barcode** | Katalog marker aktif, pratinjau, unduh, tata letak cetak |

> Keterangan objek yang detailnya belum terbaca dari foto diberi `perluCek: true`
> (tampil sebagai label "Perlu dicek") dan komentar `// TODO: cek fakta` di data.

---

## 1. Menjalankan secara lokal

Website ini statis (HTML, CSS, JavaScript) tanpa proses build, backend, atau database.
Namun **harus dibuka lewat server lokal**, bukan klik ganda file `index.html`, karena
browser memblokir tekstur WebGL dari `file://`.

Pilih salah satu:

- **VS Code + Live Server** — klik kanan `index.html` → *Open with Live Server*.
- **Python** — di folder proyek: `python -m http.server 8000` lalu buka <http://localhost:8000>.
- **Node.js** — `npx serve .` lalu buka alamat yang ditampilkan.

Untuk mencoba di smartphone pada jaringan Wi-Fi yang sama, buka `http://<IP-laptop>:8000`.
Gyroscope di iPhone dan mode VR (WebXR) memerlukan **HTTPS**, jadi uji fitur tersebut
setelah di-hosting (mis. GitHub Pages).

## 2. Struktur proyek

```
index.html              Landing page (hero, pilihan pengalaman, koleksi, tentang)
vr-tour.html            VR Tour 360°
ar-mode.html            AR Mode (prototype)
daftar-barcode.html     Daftar Barcode (prototype)

data/museum-data.js     ★ SEMUA konten museum: lokasi, panorama, hotspot, koleksi, audio, marker
css/                    base.css (token & komponen bersama), home.css, tour.css, pages.css
js/common.js            Navbar, footer, helper bersama
js/home.js, ar-mode.js, barcode.js
js/tour/                Inti VR Tour
  tour.js               Pengendali: perpindahan lokasi, hotspot, panel info, akhir tur, VR
  textures.js           Ikon hotspot & panel VR (digambar dengan canvas)
  components.js         Komponen A-Frame (billboard, efek hover)
  audio.js              Pemutar narasi (Putar / Jeda / Berhenti)
vendor/aframe.min.js    A-Frame 1.7.1 (disimpan lokal, tidak bergantung CDN)

public/assets/
  panoramas/            Foto panorama 360° (equirectangular 2:1)
  collections/          Foto koleksi
  audio/                Narasi (.mp3 / .wav)
  markers/              Gambar marker / kartu edukasi
  images/               Hero, og-image, favicon
  fonts/                Fraunces & Instrument Sans (lokal)
foto360/fix/            Foto 360° asli (sumber, tidak dipakai langsung oleh web)
tools/prepare_panoramas.py      Mengubah foto asli menjadi panorama web + gambar info + hero
tools/bump_version.py           Memperbarui penanda versi ?v= agar browser tidak memakai cache lama
```

Komponen di `js/` tidak berisi data museum. **Untuk mengganti konten, cukup ubah
`data/museum-data.js` dan file di `public/assets/`.**

## 3. Mengganti aset & konten

### 3.1 Foto panorama 360°

1. Simpan foto 360° asli (equirectangular 2:1) di `foto360/fix/`, misalnya `scene-hardware-5.jpeg`.
2. Jalankan:
   ```bash
   pip install numpy pillow
   python tools/prepare_panoramas.py
   ```
   Skrip membuat `public/assets/panoramas/<nama>.jpg` (4096×2048, sekitar 0,8 MB) dan
   `<nama>-2k.jpg` (2048×1024) yang tampil lebih dulu, lalu memotong gambar objek untuk panel
   info (daftar `CROPS` di dalam skrip) serta gambar hero.
3. Di `data/museum-data.js`, isi `panorama` dan `preview` pada scene terkait.
4. Atur `initialYaw` bila arah pandang awal perlu diputar (derajat, positif = ke kanan).
5. Jalankan `python tools/bump_version.py` agar browser memuat data terbaru.

### 3.2 Menempatkan hotspot (panah & ikon i)

Posisi hotspot memakai **yaw** dan **pitch** (derajat):

- `yaw` — horizontal. 0 = tengah gambar panorama, positif ke kanan, negatif ke kiri (−180 s.d. 180).
- `pitch` — vertikal. 0 = garis horizon, positif ke atas, negatif ke bawah.

Dua cara menentukannya:

- **Mode debug (disarankan):** buka `vr-tour.html?debug=1`. Muncul tanda **+** merah di
  tengah layar beserta nilai `yaw` & `pitch`. Arahkan tanda + ke pintu atau koleksi, tekan
  **Salin**, lalu tempel ke data.
- **Dari koordinat piksel** pada foto (lebar L, tinggi T):
  `yaw = (x / L − 0.5) × 360`, `pitch = (0.5 − y / T) × 180`.

Jenis hotspot:

```js
{ type: "nav",  target: "hardware-2", yaw: 52, pitch: -10, label: "Lanjut" }
{ type: "info", koleksi: "plakat-museum", yaw: -14, pitch: -3, label: "Plakat Peresmian" }
```

Pengguna **hanya** dapat berpindah melalui hotspot `nav` yang didefinisikan, sehingga
jalur tur sepenuhnya diatur dari data.

### 3.3 Menambah / mengurangi lokasi

Alur saat ini:

```
Pintu Masuk -> Lobi (persimpangan)
  Lobi -> Jalur Hardware: hardware-1 -> hardware-2 -> hardware-3 -> hardware-4
  Lobi -> Jalur Sejarah : sejarah-1  -> sejarah-4  -> sejarah-5  -> sejarah-6
  hardware-4 -> sejarah-1 dan sejarah-6 -> hardware-1 (berputar), keduanya juga bisa kembali ke Lobi
```

Tambahkan objek baru ke array `tour.scenes` (beri `id` unik dan `jalur`: `utama`, `hardware`,
atau `sejarah`), lalu buat hotspot `nav` dari scene lain menuju `id` tersebut. Urutan scene di
dalam satu jalur mengikuti urutan array dan dipakai untuk penanda "Jalur Hardware · 2/4".
Scene dengan `isFinal: true` menampilkan tombol *Selesaikan Tur*. Scene pertama diatur oleh
`tour.startScene`, persimpangan oleh `tour.hubScene`.

### 3.4 Gambar & teks koleksi

Simpan foto di `public/assets/collections/` (rasio 4:3 disarankan), lalu ubah entri di
`collections`:

```js
"monitor-crt": {
  nama: "Monitor CRT",
  periode: "1985",
  kategori: "Perangkat Tampilan",
  gambar: "public/assets/collections/monitor-crt.jpg",
  deskripsi: ["Paragraf pertama...", "Paragraf kedua..."],
  audio: "public/assets/audio/monitor-crt.mp3",
  status: "terverifikasi"   // hapus label "Konten contoh"
}
```

Koleksi otomatis tampil di landing page, panel info VR Tour, dan Daftar Barcode.

### 3.5 Audio narasi

1. Simpan rekaman (`.mp3` disarankan) di `public/assets/audio/`.
2. Isi `audio` pada koleksi, atau `welcome.audio` untuk audio pembuka lokasi.
3. Bila `audio: null` atau file tidak ditemukan, aplikasi menampilkan
   *"Narasi audio belum tersedia"* dan **tidak** menampilkan tombol putar.
   Audio tidak pernah diputar otomatis.

Saat ini hanya *Monitor CRT* yang memakai `contoh-audio-uji.wav` (nada uji, bukan narasi)
untuk membuktikan pemutar berfungsi. Hapus file dan referensinya setelah narasi asli tersedia.

### 3.6 Marker / kartu AR

Simpan gambar kartu di `public/assets/markers/`, lalu ubah entri di `markers`:

- `fileUnduh` — path file siap cetak (PNG/PDF). Bila diisi, tombol **Unduh** aktif.
- `aktif: true` — label berubah menjadi *Aktif untuk AR* (setelah AR Mode benar-benar dibuat).

Tombol **Cetak** sudah menyiapkan tata letak A4 dua kartu per baris dengan garis potong.

### 3.7 AR Mode: marker, model 3D, dan penjelasan

Pemindai AR ada di `ar-scan.html` (AR.js 3.4.7 + A-Frame 1.6.0, keduanya lokal di `vendor/ar/`).
Saat ini tersedia **demo marker Hiro** (`public/assets/markers/hiro.png`) yang menampilkan
model `public/assets/models/laptop.glb` beserta penjelasan objek.

- **Demo cepat di laptop:** buka gambar marker Hiro di layar HP (kecerahan maksimum), lalu
  hadapkan ke webcam. Tombol *Tegak/Datar* menyesuaikan posisi model: tegak untuk marker yang
  dihadapkan ke kamera, datar untuk kartu di atas meja.
- **Tanpa kamera:** `ar-scan.html?pratinjau=1` menampilkan model yang bisa diputar.
- **Menambah marker baru:** buat file pola `.patt` dari gambar marker dengan
  [AR.js Marker Training](https://ar-js-org.github.io/AR.js/three.js/examples/marker-training/examples/generator.html),
  simpan di `public/assets/ar/`, lalu isi `pola`, `model`, `skala`, dan `aktif: true` pada entri
  `markers`. Penjelasan yang muncul saat marker terdeteksi diambil dari `nama`, `kategori`,
  `periode`, `deskripsi` (paragraf), dan `bagian` pada marker, atau dari koleksi yang dirujuk `koleksi`.
- **Model 3D:** format `.glb`, ukuran disarankan < 5 MB. 1 unit = lebar marker. Model laptop contoh
  dibuat oleh `tools/generate_laptop_glb.py` (bebas lisensi). Isi `ukuran` pada marker agar model
  dari sumber luar diskalakan dan diletakkan di atas marker secara otomatis.
- **Marker Kanji → Alan Turing:** gambar marker `public/assets/markers/kanji.png` dibuat dari pola
  resmi `patt.kanji` oleh `tools/generate_marker_from_patt.py`. File model perlu diunduh manual:
  1. Buka [Alan Turing Bust](https://sketchfab.com/3d-models/alan-turing-bust-8f96712c8299416eb9f5cebe331830a6)
     (stephenprestonengineer, CC BY 4.0), login Sketchfab, klik **Download 3D Model**, pilih **GLB**.
  2. Ganti nama file menjadi `alan-turing.glb`, simpan di `public/assets/models/`.
  3. Bila file terlalu besar (> 10 MB), perkecil tekstur dan poligonnya, misalnya:
     `npx @gltf-transform/cli resize alan-turing.glb alan-turing.glb --width 1024 --height 1024`
     lalu `npx @gltf-transform/cli simplify alan-turing.glb alan-turing.glb --ratio 0.3`.
  Kredit pembuat model wajib dicantumkan (sudah diisi pada field `kredit` dan tampil di kartu penjelasan).
- Setelah mengubah data atau kode, jalankan `python tools/bump_version.py` agar browser memuat versi terbaru.

### 3.8 Teks sambutan & identitas

- Sambutan lobi: `tour.scenes[0].welcome` (judul, teks, audio).
- Nama tim, anggota, dan identitas proyek: bagian `site`.

## 4. Fitur VR Tour

- Panorama 360° interaktif: seret mouse, geser layar sentuh, gyroscope (tombol khusus di
  smartphone, meminta izin di iOS), dan VR headset melalui WebXR (tombol **VR**).
- Di VR headset: pilih hotspot dengan controller atau **gaze cursor** (tatap ±1,5 detik);
  informasi koleksi tampil sebagai panel di dalam ruang 3D.
- Transisi fade antar lokasi, indikator pemuatan, preload lokasi tetangga.
- Panorama yang gagal dimuat diganti panorama cadangan disertai pesan path yang bermasalah.
- Mode layar penuh, tombol Beranda, panduan sebelum tur, layar akhir tur dengan statistik.
- Tautan langsung: `vr-tour.html#lokasi=hardware-2&koleksi=panel-pentium-4` membuka lokasi dan
  panel koleksi tertentu (dipakai oleh kartu koleksi di landing page).
- Hotspot dapat diakses dengan keyboard (tekan Tab di halaman tur).

## 5. Hosting (GitHub Pages)

1. Unggah seluruh isi folder ke repository GitHub.
2. *Settings → Pages →* Source: branch `main`, folder `/ (root)`.
3. File `.nojekyll` sudah disertakan agar file berawalan `_` (mis. `_fallback.jpg`) ikut dipublikasikan.

## 6. Kerja tim dengan Git & GitHub

Pertama kali (anggota baru):

```bash
git clone <URL-repo>
cd <nama-folder-repo>
python -m http.server 8000    # buka http://localhost:8000
```

Setiap kali mulai dan selesai bekerja:

```bash
git pull                      # ambil perubahan terbaru teman SEBELUM mulai mengubah file
# ... ubah file ...
python tools/bump_version.py  # bila mengubah data/CSS/JS, agar browser tidak memakai cache lama
git add -A
git commit -m "Jelaskan perubahan singkat"
git push
```

Tips agar tidak bentrok:

- Bagi area kerja, misalnya satu orang mengurus `data/museum-data.js` (konten), yang lain
  `css/` dan `js/` (tampilan & fitur).
- Bila `git push` ditolak karena ada perubahan baru dari teman, jalankan `git pull` dulu,
  selesaikan konflik bila ada, lalu `git push` lagi.
- Laporan (.docx/.pdf/.pptx) dan foto mentah tidak ikut ke repo (lihat `.gitignore`);
  bagikan lewat Drive.

## 7. Tahap berikutnya

- Cocokkan keterangan bertanda `TODO: cek fakta` dengan panel asli di museum, lalu hapus `perluCek`.
- Rekam narasi audio dan isi field `audio`.
- Tambahkan marker dan model 3D untuk koleksi Museum Mini di AR Mode.

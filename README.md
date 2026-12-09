# FILKOM Computer History Virtual Museum

Prototype museum virtual sejarah komputer Fakultas Ilmu Komputer Universitas Brawijaya.
Proyek mata kuliah **Realitas Terkembang** — Kelompok 5.

| Menu | Status |
|---|---|
| **VR Tour** (panorama 360°, A-Frame/WebXR) | 10 foto 360° asli Museum Mini FILKOM, dua jalur (Hardware & Sejarah) |
| **AR Mode** | MindAR image tracking: 10 kartu edukasi (laptop, Alan Turing, 8 komponen komputer) |
| **Daftar Barcode** | Katalog kartu edukasi AR, pratinjau, unduh, tata letak cetak |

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
  kartu/                Gambar kartu edukasi AR
  mindar/targets.mind   Data kartu untuk MindAR (hasil tools/compile_mindar.py)
  models/               Model 3D .glb untuk AR
  images/               Hero, og-image, favicon
  fonts/                Fraunces & Instrument Sans (lokal)
foto360/fix/            Foto 360° asli (sumber, tidak dipakai langsung oleh web)
tools/prepare_panoramas.py      Mengubah foto asli menjadi panorama web + gambar info + hero
tools/bump_version.py           Memperbarui penanda versi ?v= agar browser tidak memakai cache lama
tools/compile_mindar.py         Mengompilasi gambar kartu menjadi public/assets/mindar/targets.mind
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
"plakat-museum": {
  nama: "Plakat Peresmian Museum Mini",
  periode: "Diresmikan 5 Juni 2025",
  kategori: "Museum Mini",
  gambar: "public/assets/collections/plakat-museum.jpg",
  deskripsi: ["Paragraf pertama...", "Paragraf kedua..."],
  audio: "public/assets/audio/plakat-museum.mp3"   // null bila belum direkam
}
```

Koleksi otomatis tampil di landing page, panel info VR Tour, dan Daftar Barcode.

### 3.4b Papan kartu per item

Koleksi yang memiliki properti `item` dibuka dengan tampilan papan: judul papan
menempel di atas, deretan gambar sebagai pemilih, lalu satu kartu untuk item
terpilih (gambar, identitas, penjelasan, linimasa, dan fakta singkat). Dipakai
oleh seluruh papan Jalur Sejarah dan oleh panel Jalur Hardware yang sudah
difoto dari dekat:

| Koleksi | Papan | Isi | Gambar |
| --- | --- | --- | --- |
| `pioneers-babbage-turing-hopper` | 1 - 1 | 3 tokoh | foto |
| `pioneers-neumann-bernerslee-ritchie` | 1 - 2 | 3 tokoh | foto |
| `komputer-generasi-awal` | 2 - 1 | 5 mesin | foto, tata lanskap |
| `mainframe-hingga-apple-ii` | 2 - 2 | 5 mesin | foto, tata lanskap |
| `cpu-intel` | 3 - 1 | 5 generasi | foto, tata lanskap |
| `gpu` | 3 - 2 | 10 tonggak | foto (CUDA plakat), tata lanskap |
| `keyboard-mouse` | 4 | 10 perangkat | foto (DATAR plakat), 2 kelompok |
| `panel-pentium-4` | HW 1 | 11 komponen | foto panel, 3 kelompok, 1 tabel |
| `panel-core-i3` | HW 2 | 12 komponen | foto panel (GeForce 210 plakat), 3 kelompok, 1 tabel |
| `panel-storage-memory` | HW 3 | 21 komponen | foto panel, 4 kelompok |
| `panel-laptop-1` | HW 4 | 14 komponen | foto panel (2 plakat), 4 kelompok |
| `panel-laptop-2` | HW 5 | 14 komponen | foto panel, 5 kelompok |

Simpan gambar di `public/assets/figures/`. Potret tokoh memakai rasio potret
(sisi terpanjang sekitar 800 px), foto mesin memakai rasio lanskap (lebar
sekitar 900 px). **Jangan simpan di `foto360/`** karena folder itu diabaikan Git
(lihat `.gitignore`) sehingga tidak ikut terbit ke GitHub Pages.

#### Bentuk data

```js
"cpu-intel": {
  nama: "Perkembangan Prosesor (CPU)",   // judul di grid koleksi beranda
  judulPapan: "Central Processing Unit", // judul besar di panel
  kategori: "Computer Peripheral",
  papan: "Papan 3 · Bagian 1",
  satuan: "generasi",        // dipakai pada "2 dari 5 generasi"
  tata: "lanskap",           // hilangkan untuk tata potret (bawaan)
  muat: "penuh",             // foto tampil utuh (contain), tidak dipotong
  intro: "Kalimat pengantar papan...",
  catatan: "Catatan kecil di bawah kartu, mis. data yang masih perlu dicek.",
  gambar: "public/assets/collections/cpu-intel.jpg",  // foto papan aslinya
  item: [
    {
      id: "intel-4004",            // harus unik di seluruh file
      nama: "Intel 4004",
      namaPendek: "4004",          // label di pemilih; bawaan = kata terakhir "nama"
      julukan: "Mikroprosesor Komersial Pertama",
      grup: "Keyboard",            // opsional, memunculkan sekat di pemilih
      foto: "public/assets/figures/intel-4004.jpg",   // bila ada
      kredit: "Foto: Thomas Nguyen / Wikimedia Commons (CC BY-SA 4.0)",
      kreditUrl: "https://commons.wikimedia.org/wiki/File:Intel_C4004.jpg",
      glyph: "cpu",                // dipakai bila "foto" kosong
      tahun: "1971",               // tulisan besar pada plakat
      kode: "CPU · 01",            // tulisan kecil pada plakat
      meta: [
        { label: "Tahun", nilai: "1971" },
        { label: "Arsitektur", nilai: "4-bit" }
      ],
      ringkas: "Satu kalimat inti.",
      deskripsi: ["Paragraf pertama...", "Paragraf kedua..."],
      judulPoin: "Jejak sejarah",  // bawaan "Kontribusi utama"
      poin: [
        { tahun: "1971", judul: "Dirilis", teks: "Keterangan singkat." }
      ],
      tahukah: "Fakta singkat yang menarik.",
      audio: null                  // narasi khusus item, opsional
    }
  ]
}
```

#### Jalur Hardware

Panel 1 dan 2 (`panel-pentium-4`, `panel-core-i3`) sudah difoto dari dekat.
Foto tiap komponennya adalah potongan dari foto panel itu, bukan gambar dari
luar, sehingga tidak ada baris kredit. Spesifikasi pada `meta` disalin apa
adanya dari keterangan yang tercetak di panel.

Panel 3 sampai 5 (`panel-storage-memory`, `panel-laptop-1`, `panel-laptop-2`)
juga sudah difoto dari dekat, tetapi pada resolusi 960 x 1280 — sekitar
sepersepuluh piksel dibanding panel 1 dan 2. Teksnya masih terbaca, namun
potongan komponen kecil (modul RAM, papan-papan mungil) terlihat lembut.
Bila ketiganya dipotret ulang pada resolusi penuh, jalankan ulang pemotongan
dan timpa berkas `hw-sm-*`, `hw-l1-*`, dan `hw-l2-*`.

Beberapa item sengaja tetap memakai plakat katalog karena bendanya terlalu
kecil untuk dipotong dengan hasil yang jelas: papan audio dan baterai CMOS
pada panel 4.

Foto sumber ada di `foto360/jalur_hardware/`. Folder itu diabaikan Git, jadi
hasil potongannya harus disalin ke `public/assets/figures/` dengan awalan `hw-`.

#### Tabel perbandingan

Panel hardware memuat tabel perbandingan yang tercetak di papan aslinya. Tabel
itu disimpan sebagai satu item tersendiri di akhir deretan, memakai properti
`tabel`:

```js
{
  id: "hw-banding-p3-p4",
  nama: "Perbandingan Pentium III dan Pentium 4",
  grup: "Ringkasan",
  glyph: "tabel",            // item ini tidak berfoto, jadi tampil sebagai plakat
  ringkas: "...",
  tabel: {
    kolom: ["Aspek", "Komputer Pentium III", "Komputer Pentium 4"],
    baris: [
      ["Tahun populer", "1999 - 2002", "2001 - 2006"],
      ["Prosesor", "Intel Pentium III", "Intel Pentium 4"]
    ]
  }
}
```

Kolom pertama selalu menjadi judul baris. Jumlah sel tiap baris harus sama
dengan jumlah `kolom`. Panel info selalu sempit, jadi tabel tidak ditampilkan
sebagai tabel biasa: tiap baris menjadi kartu kecil dengan judul baris di atas
dan nilai-nilainya berdampingan di bawahnya.

#### Sumber dan lisensi foto

Foto papan 1 dan 2 berasal dari berkas yang disiapkan tim. Foto papan 3 dan 4
diambil dari **Wikimedia Commons** dengan lisensi bebas (domain publik, CC0,
CC BY, atau CC BY-SA). Lisensi CC BY dan CC BY-SA mewajibkan pencantuman
pembuat, karena itu setiap item memiliki:

- `kredit` — teks yang tampil kecil di bawah foto
- `kreditUrl` — tautan ke halaman berkas di Commons

**Jangan hapus baris kredit** pada foto berlisensi CC BY / CC BY-SA, karena
itu syarat pemakaiannya. Bila foto diganti dengan hasil pemotretan sendiri,
hapus `kredit` dan `kreditUrl`, lalu baris itu hilang dengan sendirinya.

Dua item sengaja tetap memakai plakat: **CUDA** (perangkat lunak, bukan benda)
dan **DATAR Trackball** (tidak ada fotonya yang berlisensi bebas).

#### Plakat katalog untuk item tanpa foto

Item tanpa `foto` digambar sebagai plakat katalog: ilustrasi garis dengan tahun
dan kode. Ini dipakai pada Papan 3 dan 4 yang memang belum memiliki foto
komponen. Begitu `foto` diisi, plakat otomatis digantikan foto tersebut, tanpa
perubahan kode.

Pilihan `glyph`: `cpu`, `card`, `console`, `die`, `code`, `typewriter`,
`punchcard`, `keyboard`, `trackball`, `mouse`, `mouse-optik`, `tabel`. Bentuknya diatur
di `GLYPH` pada `js/tour/tour.js`.

Pada headset VR, papan tetap ditampilkan sebagai panel teks ringkas, satu baris
per item.

### 3.5 Audio narasi

1. Simpan rekaman (`.mp3` disarankan) di `public/assets/audio/`.
2. Isi `audio` pada koleksi, atau `welcome.audio` untuk audio pembuka lokasi.
3. Bila `audio: null` atau file tidak ditemukan, aplikasi menampilkan
   *"Narasi audio belum tersedia"* dan **tidak** menampilkan tombol putar.
   Audio tidak pernah diputar otomatis.

Semua `audio` saat ini masih `null`; belum ada rekaman narasi di proyek ini.

**Naskahnya sudah siap.** Lihat [`NASKAH-AUDIO.md`](NASKAH-AUDIO.md): 15 klip
narasi lengkap (sekitar 13 menit), beserta panduan merekam, panduan pelafalan
istilah teknis, dan tabel yang menunjukkan berkas mana dipasang di properti
mana. Tidak ada kode yang perlu diubah — cukup rekam, simpan ke
`public/assets/audio/`, lalu isi satu baris `audio:` per klip.

### 3.6 Marker / kartu AR

Simpan gambar kartu di `public/assets/kartu/`, lalu ubah entri di `markers`
(langkah lengkap dan kompilasi target MindAR ada di bagian 3.7):

- `gambar` — gambar kartu yang tampil di katalog dan yang dikenali kamera.
- `fileUnduh` — path file siap cetak (PNG/PDF). Bila diisi, tombol **Unduh** aktif.
- `aktif: true` — kartu dapat dipindai (wajib disertai `targetIndex` dan `model`).

Tombol **Cetak** sudah menyiapkan tata letak A4 dua kartu per baris dengan garis potong.

### 3.7 AR Mode: kartu edukasi, model 3D, dan penjelasan

Pemindai AR ada di `ar-scan.html` dan memakai **MindAR 1.2.5 (image tracking)** di atas
A-Frame 1.6.0, keduanya lokal di `vendor/`. Kamera mengenali **gambar kartu secara utuh**,
jadi tidak perlu marker hitam putih. Ada 10 kartu (`public/assets/kartu/`): Laptop, Alan Turing,
dan 8 komponen komputer (CPU, motherboard, RAM, HDD, SSD, keyboard, mouse, monitor).

- **Demo cepat di laptop:** buka gambar kartu di layar HP, lalu hadapkan ke webcam. Tombol
  *Tegak/Datar* menyesuaikan posisi model: tegak untuk kartu yang dihadapkan ke kamera,
  datar untuk kartu di atas meja yang dilihat dari HP.
- **Tanpa kamera:** `ar-scan.html?pratinjau=1&marker=cpu` menampilkan model yang bisa diputar.
- **Data kartu** ada di `markers` pada `data/museum-data.js`: `gambar` (gambar kartu),
  `targetIndex` (urutan kartu di file target), `model`, `ukuran`, serta penjelasan (`nama`,
  `kategori`, `periode`, `deskripsi`, `bagian`, `kredit`).
- **Menambah atau mengganti kartu:**
  1. Simpan gambar kartu di `public/assets/kartu/` dan isi entri `markers` dengan `targetIndex`
     berikutnya (harus berurutan mulai 0).
  2. Kompilasi ulang file target: `python tools/compile_mindar.py` (butuh `pip install playwright`
     dan Edge/Chrome). Hasilnya `public/assets/mindar/targets.mind`. Alternatif tanpa skrip:
     [compiler online MindAR](https://hiukim.github.io/mind-ar-js-doc/tools/compile), unggah kartu
     sesuai urutan `targetIndex`.
  3. Jalankan `python tools/bump_version.py`.
  Kartu yang mudah dikenali: banyak detail dan sudut, kontras tinggi, tidak didominasi warna polos.
  Cetak tanpa memotong bagian kartu dan gunakan kertas yang tidak mengilap.
- **Audio narasi:** pemutarnya sama dengan VR Tour (Putar, Jeda, Berhenti; tidak diputar otomatis).
  Simpan rekaman di `public/assets/audio/` dengan nama `ar-<nama>.mp3`: `ar-laptop`, `ar-alan-turing`,
  `ar-cpu`, `ar-motherboard`, `ar-ram`, `ar-hdd`, `ar-ssd`, `ar-keyboard`, `ar-mouse`, `ar-monitor`.
  Tidak perlu mengubah kode.
- **Model 3D:** format `.glb`, ukuran disarankan < 5 MB. 1 unit = lebar kartu. `ukuran` membuat
  model dari sumber luar diskalakan dan diletakkan di atas kartu secara otomatis.
- **Model komponen** diambil dari proyek `pc-anatomy` (aslinya dari Sketchfab). Kredit dan lisensi
  tiap model ada di `kredit`/`kreditUrl` dan **wajib tetap ada**.
  - Model CC BY dikompres dengan
    `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024`.
    Model terkompres meshopt butuh `vendor/ar/meshopt_decoder.js` (sudah dipasang di scene AR).
  - `ram.glb` berlisensi **CC BY-NC-ND**: hanya untuk non-komersial dan **tidak boleh diubah atau dikompres**.
- **Model Alan Turing** perlu diunduh manual:
  1. Buka [Alan Turing Bust](https://sketchfab.com/3d-models/alan-turing-bust-8f96712c8299416eb9f5cebe331830a6)
     (stephenprestonengineer, CC BY 4.0), login Sketchfab, klik **Download 3D Model**, pilih **GLB**.
  2. Ganti nama file menjadi `alan-turing.glb`, simpan di `public/assets/models/`.
  3. Bila file terlalu besar, kompres dengan perintah `optimize` di atas.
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
- Rekam narasi audio memakai naskah di [`NASKAH-AUDIO.md`](NASKAH-AUDIO.md), lalu isi field `audio`.
- Tambahkan kartu dan model 3D untuk koleksi Museum Mini di AR Mode.

# Naskah Audio Narasi — Museum Mini FILKOM

Berkas ini berisi naskah lengkap untuk 15 klip narasi tur VR. Tulisannya sudah
disiapkan untuk dibaca keras, bukan untuk dibaca dalam hati: kalimatnya pendek,
angka ditulis dengan huruf supaya tidak salah baca, dan istilah teknis sudah
diberi panduan pelafalan.

Pemutar audionya sudah terpasang dan sudah jalan (`js/tour/audio.js`). Selama
berkas suaranya belum ada, panel menampilkan "Narasi audio belum tersedia"
tanpa error. Jadi tidak ada kode yang perlu diubah — cukup rekam, simpan, lalu
isi satu baris `audio:` per klip.

---

## 1. Cara merekam

Tidak perlu peralatan khusus. HP di ruangan sepi sudah cukup, asal
diperhatikan beberapa hal:

- **Ruangan, bukan alatnya.** Pilih kamar berkarpet atau berisi banyak kain.
  Ruang kosong berdinding keras membuat suara bergema dan itu sulit diperbaiki
  setelah terekam. Merekam di dalam lemari pakaian terdengar konyol, tetapi
  hasilnya jauh lebih bersih daripada di ruang kelas.
- **Jarak sekitar satu jengkal** dari mulut ke mikrofon, dan sedikit menyamping,
  supaya huruf P dan B tidak menghentak.
- **Matikan kipas angin dan AC** selama merekam. Dengungnya tidak terdengar saat
  merekam, tetapi sangat terdengar di headphone.
- **Baca pelan.** Kecepatan yang pas sekitar 140 kata per menit — terasa terlalu
  lambat saat membaca, tetapi pas saat didengar. Setiap klip di bawah sudah
  diperkirakan durasinya pada kecepatan itu.
- **Salah baca tidak perlu diulang dari awal.** Diam sebentar, lalu ulangi dari
  awal kalimat itu. Potongan yang salah tinggal dibuang saat mengedit.
- **Rekam semuanya dalam satu sesi** kalau bisa, supaya warna suara dan tingkat
  kebisingan ruangannya seragam antar klip.

### Format berkas

| Hal | Nilai |
| --- | --- |
| Format | MP3 |
| Bitrate | 128 kbps sudah cukup untuk suara |
| Kanal | Mono (ukuran berkas separuh, tidak ada bedanya untuk narasi) |
| Letak | `public/assets/audio/` |

Audacity (gratis) cukup untuk memotong bagian yang salah, membuang hening di
awal dan akhir, lalu mengekspor ke MP3. Dua langkah yang paling berdampak:
**Noise Reduction** untuk membuang dengung ruangan, dan **Normalize** ke sekitar
−1 dB supaya volume semua klip seragam.

---

## 2. Cara memasang ke tur

Setelah berkasnya ada, buka `data/museum-data.js` dan isi properti `audio:`
sesuai tabel berikut. Semua sekarang masih bernilai `null`.

| No | Berkas | Dipasang di | Durasi kira-kira |
| --- | --- | --- | --- |
| 1 | `pembuka.mp3` | `tour.scenes` → `pintu-masuk` → `welcome.audio` | 50 detik |
| 2 | `museum-mini.mp3` | `collections["museum-mini"].audio` | 50 detik |
| 3 | `plakat-museum.mp3` | `collections["plakat-museum"].audio` | 40 detik |
| 4 | `panel-pentium-4.mp3` | `collections["panel-pentium-4"].audio` | 60 detik |
| 5 | `panel-core-i3.mp3` | `collections["panel-core-i3"].audio` | 60 detik |
| 6 | `panel-storage-memory.mp3` | `collections["panel-storage-memory"].audio` | 70 detik |
| 7 | `panel-laptop-1.mp3` | `collections["panel-laptop-1"].audio` | 60 detik |
| 8 | `panel-laptop-2.mp3` | `collections["panel-laptop-2"].audio` | 60 detik |
| 9 | `pioneers-1.mp3` | `collections["pioneers-babbage-turing-hopper"].audio` | 60 detik |
| 10 | `pioneers-2.mp3` | `collections["pioneers-neumann-bernerslee-ritchie"].audio` | 60 detik |
| 11 | `komputer-generasi-awal.mp3` | `collections["komputer-generasi-awal"].audio` | 60 detik |
| 12 | `mainframe-hingga-apple-ii.mp3` | `collections["mainframe-hingga-apple-ii"].audio` | 60 detik |
| 13 | `cpu-intel.mp3` | `collections["cpu-intel"].audio` | 60 detik |
| 14 | `gpu.mp3` | `collections["gpu"].audio` | 60 detik |
| 15 | `keyboard-mouse.mp3` | `collections["keyboard-mouse"].audio` | 60 detik |

Contoh satu barisnya:

```js
"cpu-intel": {
  nama: "Perkembangan Prosesor (CPU)",
  // ...
  audio: "public/assets/audio/cpu-intel.mp3",   // tadinya null
  item: [ ... ]
}
```

Total sekitar **14 menit** rekaman.

### Narasi per item (opsional)

Setiap item di dalam papan juga bisa punya narasinya sendiri lewat properti
`audio` pada item itu. Bila ada, narasi item yang dipakai; bila tidak, jatuh ke
narasi papannya. Tetapi itu berarti lebih dari seratus rekaman, jadi sebaiknya dikerjakan nanti
dan hanya untuk item yang benar-benar perlu.

---

## 3. Panduan pelafalan

Dibaca dalam bahasa Indonesia, kecuali nama orang dan merek.

| Tertulis | Dibaca |
| --- | --- |
| FILKOM | fil-kom |
| ENIAC | é-ni-ak |
| UNIVAC | yu-ni-vek |
| PDP-1, PDP-8 | pé-dé-pé satu, pé-dé-pé delapan |
| IBM | ai-bi-em |
| CPU | sé-pé-u |
| GPU | jé-pé-u |
| RAM | ram (bukan er-a-em) |
| SSD | es-es-dé |
| AGP | a-gé-pé |
| PCI | pé-cé-i |
| VGA | vé-gé-a |
| MDA, CGA | em-dé-a, cé-gé-a |
| CUDA | ku-da |
| NVIDIA | en-vi-di-a |
| GeForce | ji-fors |
| QWERTY | kwer-ti |
| Dvorak | dvo-rak |
| x86 | eks delapan enam |
| Apple M1 | epel em-satu |
| Charles Babbage | carls be-bij |
| Alan Turing | elen tyu-ring |
| Grace Hopper | gres hop-er |
| John von Neumann | jon fon noi-man |
| Tim Berners-Lee | tim ber-ners-li |
| Dennis Ritchie | denis ri-ci |
| Douglas Engelbart | daglas eng-el-bart |
| Wayan Firdaus Mahmudy | seperti tertulis |

Tanda `//` di dalam naskah berarti **jeda satu tarikan napas**. Tanda `///`
berarti jeda lebih panjang, sekitar dua detik, biasanya sebelum pindah pokok
bahasan.

---

## 4. NASKAH

### 1. `pembuka.mp3` — Audio pembuka (pintu masuk gedung)

> Selamat datang di Fakultas Ilmu Komputer Universitas Brawijaya. ///
>
> Anda sedang berdiri di depan Gedung G. // Di dalam, tepat di lorong depan
> lobi, ada Museum Mini FILKOM: sebuah ruang kecil yang menyimpan jejak
> perjalanan komputer, // dari mesin sebesar ruangan sampai keping seukuran
> kuku. ///
>
> Tur ini punya dua jalur. // Jalur Hardware membawa Anda menyusuri dinding
> panel komponen, tempat komputer-komputer lama dibongkar dan dipajang bagian
> demi bagian. // Jalur Sejarah membawa Anda ke deretan banner yang
> menceritakan tokoh dan tonggak penting dunia komputer. ///
>
> Silakan pilih panah di depan pintu untuk masuk ke lobi. // Anda bisa
> berpindah kapan saja, // dan setiap ikon huruf i akan membuka penjelasan
> lengkapnya.

---

### 2. `museum-mini.mp3` — Lobi FILKOM

> Anda sekarang berada di lobi Fakultas Ilmu Komputer. // Lorong yang memanjang
> di depan Anda inilah Museum Mini FILKOM. ///
>
> Perhatikan kedua sisinya. // Di sisi dinding terpasang panel-panel kaca berisi
> komponen komputer asli: motherboard, prosesor, kartu grafis, // sampai isi
> perut laptop yang dibongkar satu per satu. // Itulah Jalur Hardware. ///
>
> Di hadapannya berdiri deretan banner yang menceritakan sejarahnya: // siapa
> yang merancang komputer pertama, bagaimana bentuknya berubah, // dan bagaimana
> alat yang kita pakai sehari-hari sampai berbentuk seperti sekarang. // Itulah
> Jalur Sejarah. ///
>
> Keduanya bercerita tentang hal yang sama dari dua sudut yang berbeda: // yang
> satu lewat benda, // yang satu lewat peristiwa. // Silakan pilih mau mulai
> dari mana.

---

### 3. `plakat-museum.mp3` — Plakat Peresmian

> Plakat hitam di hadapan Anda menandai hari museum ini dibuka. ///
>
> Di bagian atasnya berjajar tiga lambang: // lambang Universitas Brawijaya, //
> Garuda Pancasila, // dan logo FILKOM. ///
>
> Tulisannya berbunyi: // Dengan Rahmat Tuhan Yang Maha Esa, // Museum Mini
> Fakultas Ilmu Komputer Universitas Brawijaya, // diresmikan tanggal lima Juni
> dua ribu dua puluh lima, // oleh Profesor Wayan Firdaus Mahmudy, Dekan
> Fakultas Ilmu Komputer. ///
>
> Museum ini masih sangat muda. // Benda-benda yang dipajang di dalamnya jauh
> lebih tua daripada ruangnya sendiri.

---

### 4. `panel-pentium-4.mp3` — Panel 1: Pentium III & Pentium 4

> Panel pertama Jalur Hardware memajang dua komputer dari pergantian milenium,
> // dibongkar dan dipasang berdampingan. ///
>
> Bagian atas adalah komputer Pentium tiga, dirilis tahun seribu sembilan ratus
> sembilan puluh sembilan. // Bagian bawah Pentium empat, setahun sesudahnya. ///
>
> Perhatikan motherboard keduanya. // Pada Pentium tiga, hampir semua kemampuan
> tambahan masih berupa kartu terpisah, jadi papannya penuh slot. // Ada kartu
> jaringan yang dipasang hanya supaya komputer bisa tersambung ke jaringan — //
> sesuatu yang hari ini sudah menyatu di dalam papan. ///
>
> Pada Pentium empat, slot jingga panjang di tengah papan adalah AGP, jalur
> khusus kartu grafis. // Pendinginnya juga jauh lebih besar, dengan inti
> tembaga dan sirip melingkar. // Itu bukan kebetulan: // Pentium empat mengejar
> kecepatan setinggi mungkin, // dan harganya dibayar dengan panas. ///
>
> Di ujung deretan ada kartu perbandingan yang merangkum kedua komputer ini
> baris demi baris.

---

### 5. `panel-core-i3.mp3` — Panel 2: Core 2 Duo & Core i3

> Panel kedua melompat ke era banyak inti. ///
>
> Bagian atas adalah komputer Core 2 Duo dari tahun dua ribu enam. // Namanya
> menunjuk pada gagasan barunya: // dua inti pemrosesan dalam satu keping. //
> Setelah Pentium empat terbukti terlalu panas, Intel berhenti mengejar angka
> gigahertz dan mulai menambah jumlah inti. ///
>
> Bagian bawah adalah Core i tiga dari tahun dua ribu sepuluh. // Di sini
> pengendali memori dan grafis sudah ikut masuk ke dalam prosesor, // pekerjaan
> yang dulu ditangani chip terpisah di motherboard. ///
>
> Perhatikan kartu grafisnya. // Pada papan Core 2 Duo, kartu grafis masih wajib
> dipasang terpisah. // Pada Core i tiga, grafis sudah tersedia di dalam
> prosesornya sendiri. ///
>
> Satu catatan: // keterangan kartu grafis GeForce dua ratus sepuluh memang
> tercetak di panel, // tetapi kartunya sedang tidak ada di tempatnya.

---

### 6. `panel-storage-memory.mp3` — Panel 3: Storage & Memory

> Panel ini memajang dua hal yang sering tertukar. ///
>
> Bagian atas adalah Storage Device, // tempat data disimpan dan tetap ada
> meskipun listrik padam. // Urutannya dari yang paling tua: // disket tiga
> setengah inci berkapasitas satu koma empat empat megabita, // cakram CD, //
> hard disk yang sengaja dibuka tutupnya sehingga piringan dan lengan bacanya
> terlihat, // lalu SSD yang sama sekali tidak punya bagian bergerak. ///
>
> Perhatikan dua benda di ujung kanan. // SSD berkapasitas lima ratus gigabita,
> // dan di sebelahnya sebatang NVMe sebesar permen karet berkapasitas lima
> ratus dua belas gigabita. // Batang kecil itu menyimpan lebih dari tiga ratus
> ribu disket. ///
>
> Bagian bawah adalah Memory Device. // Memori bekerja sebaliknya: // sangat
> cepat, tetapi isinya hilang begitu listrik padam. // Di sebelah kiri ada
> chip-chip memori dari era 1980-an dan 1990-an, // di tengah deretan modul
> untuk komputer meja, // dan di kanan deretan modul laptop yang isinya sama
> tetapi papannya dipotong pendek. ///
>
> Dijajarkan seperti ini, satu pola langsung terlihat. // Dari SDRAM seratus
> dua puluh delapan megabita sampai DDR4 empat gigabita, // kapasitasnya naik
> tiga puluh dua kali // sementara ukuran fisiknya sama sekali tidak berubah.

---

### 7. `panel-laptop-1.mp3` — Panel 4: Laptop Pentium III

> Sebuah Toshiba Portege A200 dibongkar habis, // lalu setiap bagiannya
> dipajang terpisah. ///
>
> Isinya ternyata sama saja dengan komputer meja. // Ada prosesor Pentium III
> satu koma dua gigahertz, // memori dua ratus lima puluh enam megabita, //
> papan induk, // hard disk dua setengah inci, // dan drive DVD. // Bedanya
> hanya satu: // semuanya harus muat dalam ruang setipis mungkin. ///
>
> Perhatikan pendinginnya. // Di komputer meja, heatsink duduk langsung di atas
> prosesor dan membuang panas di situ juga. // Di laptop tidak ada ruang untuk
> itu, // jadi panas dipindahkan lebih dulu lewat pipa logam ke tepi badan, //
> baru di sana ditiup keluar oleh kipas. // Itulah sebabnya laptop terasa panas
> di satu sisi saja. ///
>
> Perhatikan juga kartu wireless LAN sebesar dua jari itu. // Sebelum ada kartu
> seperti itu, laptop tetap harus dicolok kabel untuk tersambung ke jaringan,
> // sehingga sifat portabelnya baru setengah jalan.

---

### 8. `panel-laptop-2.mp3` — Panel 5: Laptop AMD Turion

> Panel terakhir Jalur Hardware memajang Acer Aspire 4520, // sekitar empat
> tahun lebih muda daripada laptop di panel sebelumnya. ///
>
> Dalam waktu sesingkat itu, yang berubah cukup banyak. // Prosesornya kini dua
> inti: AMD Turion 64 X2. // Memorinya delapan kali lipat, dari dua ratus lima
> puluh enam megabita menjadi dua gigabita. // Hard disknya tiga ratus dua
> puluh gigabita dan sudah memakai SATA, // tidak lagi kabel pita lebar seperti
> laptop sebelah. ///
>
> Yang menarik justru papan-papan kecil di bagian bawah panel. // Ada papan
> port USB dan jaringan, // papan audio dengan tiga lubang berwarna, // papan
> tombol daya dengan enam tombol dan enam lampu, // dan sepasang pengeras suara
> stereo. ///
>
> Semuanya sengaja dipisah dari papan induk. // Alasannya praktis: // port
> harus persis di lubang pada casing, // dan menaruhnya di papan kecil
> tersendiri jauh lebih mudah daripada memaksa papan induk membentang sampai ke
> tepi badan.

---

### 9. `pioneers-1.mp3` — Papan 1 Bagian 1: Perintis Komputer

> Banner pertama memperkenalkan tiga perintis yang meletakkan dasar komputasi,
> // jauh sebelum komputer seperti yang kita kenal ada. ///
>
> Charles Babbage, matematikawan Inggris yang hidup di abad kesembilan belas, //
> merancang mesin hitung serbaguna seratus tahun sebelum komponen elektronik
> ditemukan. // Rancangannya tidak pernah selesai dibangun semasa hidupnya, //
> tetapi gagasannya benar. ///
>
> Alan Turing membuktikan sesuatu yang lebih mendasar lagi: // bahwa satu mesin
> sederhana, kalau aturannya tepat, // bisa menjalankan algoritma apa pun. //
> Dari pembuktian itulah ilmu komputer lahir sebagai bidang tersendiri. ///
>
> Grace Hopper menyelesaikan masalah yang berbeda. // Pada masanya, memerintah
> komputer berarti menulis deretan angka. // Hopper membuat komputer bisa
> diperintah dengan kata-kata, // dan dari situlah bahasa pemrograman berawal. ///
>
> Satu merancang mesinnya, // satu merumuskan teorinya, // satu membuatnya bisa
> diprogram.

---

### 10. `pioneers-2.mp3` — Papan 1 Bagian 2: Perintis Komputer

> Banner kedua menampilkan tiga tokoh yang membentuk komputer menjadi seperti
> yang kita pakai sekarang. ///
>
> John von Neumann menuliskan susunan dasar komputer: // satu tempat menyimpan
> data dan program sekaligus, // satu bagian yang menghitung, // satu bagian
> yang mengatur. // Hampir semua komputer yang Anda pegang hari ini masih
> memakai susunan itu. ///
>
> Dennis Ritchie menciptakan bahasa C, // lalu ikut membangun sistem operasi
> Unix. // Keduanya menjadi fondasi: // sistem operasi di ponsel Anda, di laptop
> Anda, dan di server yang melayani tur ini // hampir pasti menyimpan jejak
> karyanya. ///
>
> Tim Berners-Lee menyumbang lapisan terakhir. // Internet sudah ada sebelum
> dia, // tetapi ia yang mengubahnya menjadi halaman-halaman yang bisa saling
> diklik. // Itulah World Wide Web. ///
>
> Susunan mesinnya, // perangkat lunak dasarnya, // lalu jaringan yang
> menghubungkan semuanya.

---

### 11. `komputer-generasi-awal.mp3` — Papan 2 Bagian 1: Komputer Generasi Awal

> Lima mesin pada banner ini menandai perpindahan komputer // dari alat perang
> rahasia, // ke alat riset, // lalu ke alat kerja yang bisa dibeli perusahaan. ///
>
> Colossus dibangun di Inggris pada tahun seribu sembilan ratus empat puluh tiga
> untuk memecahkan sandi Jerman. // Keberadaannya dirahasiakan sampai puluhan
> tahun sesudah perang berakhir. ///
>
> ENIAC, dua tahun kemudian, adalah komputer serbaguna pertama. // Beratnya dua
> puluh tujuh ton, // dan setiap kali diberi tugas baru, // kabelnya harus
> disusun ulang dengan tangan. ///
>
> UNIVAC satu menjadi yang pertama dijual sebagai produk, // bukan sebagai
> proyek penelitian. // Terjual empat puluh enam unit. ///
>
> IBM seribu empat ratus satu mengganti tabung vakum dengan transistor, // dan
> harganya cukup terjangkau untuk perusahaan menengah. ///
>
> Lalu PDP satu: // komputer pertama yang dipakai sambil duduk di depannya, //
> bukan lewat perantara operator.

---

### 12. `mainframe-hingga-apple-ii.mp3` — Papan 2 Bagian 2: Mainframe sampai Komputer Pribadi

> Banner ini menceritakan komputer yang terus mengecil // dan terus mendekat
> kepada penggunanya. ///
>
> IBM System tiga ratus enam puluh, tahun seribu sembilan ratus enam puluh
> empat, // memperkenalkan gagasan yang terdengar biasa sekarang tetapi
> revolusioner saat itu: // satu program yang sama bisa berjalan di komputer
> besar maupun kecil, // asalkan masih satu keluarga. ///
>
> PDP delapan cukup kecil dan cukup murah untuk ditaruh di laboratorium, //
> bukan di ruang komputer khusus. // Terjual lebih dari lima puluh ribu unit. ///
>
> Apple dua, tahun seribu sembilan ratus tujuh puluh tujuh, masuk ke rumah: //
> komputer utuh dalam satu kotak, // siap dipakai begitu dinyalakan. ///
>
> IBM Personal Computer menyusul empat tahun kemudian dengan rancangan terbuka,
> // dan tanpa sengaja melahirkan seluruh industri PC. ///
>
> Terakhir IBM Watson, // yang pada tahun dua ribu sebelas memenangkan kuis
> televisi melawan juara manusia.

---

### 13. `cpu-intel.mp3` — Papan 3 Bagian 1: Perkembangan CPU

> Papan ini merangkum perjalanan prosesor dalam lima tonggak. ///
>
> Intel empat ribu empat, tahun seribu sembilan ratus tujuh puluh satu, // adalah
> mikroprosesor komersial pertama. // Satu keping seukuran kuku menggantikan
> seluruh papan rangkaian. ///
>
> Tujuh tahun kemudian, delapan ribu delapan puluh enam memulai arsitektur eks
> delapan enam. // Namanya mungkin terdengar asing, // tetapi hampir setiap
> komputer desktop dan laptop sesudahnya adalah keturunannya. ///
>
> Empat ratus delapan puluh enam, tahun seribu sembilan ratus delapan puluh
> sembilan, mematangkan era tiga puluh dua bit. ///
>
> Pentium empat membawa perlombaan kecepatan ke puncaknya, // sekaligus ke
> batasnya. ///
>
> Dan Apple em satu, tahun dua ribu dua puluh, menutup rangkaian ini dengan arah
> yang berbeda: // prosesor, grafis, dan memori dijadikan satu keping, // bukan
> dipisah-pisah lagi. ///
>
> Lima puluh tahun, // dari ribuan transistor menjadi belasan miliar.

---

### 14. `gpu.mp3` — Papan 3 Bagian 2: Perkembangan GPU

> Sepuluh tonggak pada papan ini menceritakan bagaimana pengolah grafis berubah
> fungsi. ///
>
> Awalnya grafis hanya chip kecil di konsol permainan, // seperti pada Atari dua
> ribu enam ratus tahun seribu sembilan ratus tujuh puluh tujuh. ///
>
> Lalu menjadi kartu tambahan di komputer. // MDA hanya bisa menampilkan teks. //
> CGA membawa warna. // VGA, tahun seribu sembilan ratus delapan puluh tujuh,
> menjadi standar yang bertahan puluhan tahun — // namanya masih kita pakai
> sampai sekarang untuk menyebut port biru di belakang komputer. ///
>
> Tahun seribu sembilan ratus sembilan puluh sembilan, NVIDIA memperkenalkan
> istilah GPU lewat GeForce dua ratus lima puluh enam. // Dua tahun kemudian
> GeForce tiga membuat grafis bisa diprogram. ///
>
> Dari situ arahnya berubah. // Lewat CUDA, kartu grafis mulai dipakai untuk
> perhitungan umum, // bukan hanya untuk menggambar. // Dan hari ini, kemampuan
> itulah yang menjalankan kecerdasan buatan.

---

### 15. `keyboard-mouse.mp3` — Papan 4: Keyboard & Mouse

> Papan terakhir membahas dua alat yang paling sering kita sentuh, // dan
> keduanya punya asal usul yang tidak terduga. ///
>
> Keyboard berakar dari mesin tik. // Mesin tik Sholes dan Glidden tahun seribu
> delapan ratus tujuh puluh delapan memperkenalkan tata letak QWERTY, // yang
> disusun bukan supaya mengetik cepat, // melainkan supaya batang-batang
> pemukulnya tidak saling tersangkut. // Masalah mekanis itu sudah lama hilang,
> // tetapi susunannya tetap kita pakai sampai hari ini. ///
>
> Dvorak menawarkan tata letak yang lebih efisien, // dan sebagian besar dunia
> tetap memilih QWERTY. // Kadang kebiasaan lebih kuat daripada rancangan yang
> lebih baik. ///
>
> Mouse lahir di tempat yang berbeda. // Trackball pertama dibuat tahun seribu
> sembilan ratus lima puluh dua untuk keperluan militer. // Lalu tahun seribu
> sembilan ratus enam puluh empat, // Douglas Engelbart membuat mouse pertama //
> dari kotak kayu dengan dua roda di bawahnya.

---

## 5. Catatan

- Seluruh panel Jalur Hardware kini sudah difoto dari dekat, sehingga naskah
  nomor 4 sampai 8 semuanya mengacu pada benda dan angka yang benar-benar
  tertulis di papan.
- Naskah nomor 5 menyebutkan kartu grafis GeForce 210 yang tidak ada di
  tempatnya. Kalau kartunya nanti dipasang kembali, buang kalimat terakhirnya.

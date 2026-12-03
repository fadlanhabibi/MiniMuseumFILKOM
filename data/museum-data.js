/* =====================================================================
   DATA MUSEUM: FILKOM Computer History Virtual Museum
   ---------------------------------------------------------------------
   Seluruh konten museum (lokasi, panorama, hotspot, koleksi, audio,
   marker) diatur di file ini. Komponen aplikasi membaca data dari sini,
   jadi untuk mengganti aset atau teks Anda TIDAK perlu mengubah kode
   di folder js/.

   Panduan lengkap: lihat README.md bagian "Mengganti Aset & Konten".

   KONVENSI POSISI HOTSPOT (yaw / pitch, dalam derajat):
     yaw   = arah horizontal. 0 = tengah gambar panorama,
             positif = ke kanan, negatif = ke kiri (-180 s.d. 180).
     pitch = arah vertikal. 0 = garis horizon (tengah tinggi gambar),
             positif = ke atas, negatif = ke bawah (-90 s.d. 90).
   Rumus dari koordinat piksel pada foto panorama (lebar L, tinggi T):
     yaw   = (x / L - 0.5) * 360
     pitch = (0.5 - y / T) * 180
   Atau buka  vr-tour.html?debug=1  lalu arahkan tanda + ke objek;
   nilai yaw/pitch tampil di layar.
   ===================================================================== */

window.MUSEUM_DATA = {
  /* ------------------------------------------------------------------
     IDENTITAS PROYEK
     ------------------------------------------------------------------ */
  site: {
    nama: "FILKOM Computer History Virtual Museum",
    namaPendek: "Museum Virtual Sejarah Komputer",
    institusi: "Fakultas Ilmu Komputer, Universitas Brawijaya",
    mataKuliah: "Realitas Terkembang",
    tim: "Kelompok 5",
    tahun: 2026,
    anggota: [
      { nama: "Fadlan Habibi TM", peran: "Asset & Interaction Developer" },
      { nama: "Mohammad Fahmi Afifillah", peran: "UI/UX Designer & Content Writer" },
      { nama: "Naufal Fadhil Rizqi", peran: "Project Lead & VR Developer" }
    ]
  },

  /* ------------------------------------------------------------------
     VR TOUR (foto 360 asli Museum Mini FILKOM)
     Alur:
       Pintu Masuk -> Lobi (persimpangan)
         Lobi -> Jalur Hardware : hardware-1 -> 2 -> 3 -> 4
         Lobi -> Jalur Sejarah  : sejarah-1 -> sejarah-4 -> sejarah-5 -> sejarah-6
       Ujung Jalur Hardware -> awal Jalur Sejarah, ujung Jalur Sejarah -> awal
       Jalur Hardware (alur berputar), plus pilihan kembali ke Lobi.
     - jalur      : "utama" | "hardware" | "sejarah". Urutan scene di dalam
                    jalur mengikuti urutan array (dipakai untuk "Jalur Hardware · 2/4").
     - panorama   : foto 4096x2048 (tajam). preview: versi 2048x1024 yang
                    tampil lebih dulu agar perpindahan terasa cepat.
     - Perpindahan HANYA lewat hotspot bertipe "nav".
     Foto asli ada di foto360/fix; jalankan tools/prepare_panoramas.py
     untuk membuat ulang versi web setelah foto diganti.
     ------------------------------------------------------------------ */
  tour: {
    startScene: "pintu-masuk",
    hubScene: "lobi",
    fallbackPanorama: "public/assets/panoramas/_fallback.jpg",
    hotspotDistance: 8,

    jalur: {
      utama: { nama: "Area Utama" },
      hardware: { nama: "Jalur Hardware" },
      sejarah: { nama: "Jalur Sejarah" }
    },

    scenes: [
      /* ============ AREA UTAMA ============ */
      {
        id: "pintu-masuk",
        jalur: "utama",
        nama: "Pintu Masuk Gedung G",
        panorama: "public/assets/panoramas/scene-1.jpg",
        preview: "public/assets/panoramas/scene-1-2k.jpg",
        initialYaw: 0,
        welcome: {
          judul: "Selamat datang di FILKOM Universitas Brawijaya",
          teks: "Tur ini mengajak Anda masuk ke lobi lalu menjelajahi Museum Mini FILKOM melalui dua jalur: Jalur Hardware dan Jalur Sejarah. Pilih panah di depan pintu untuk masuk ke lobi.",
          audio: null,
          catatanAudio: "Audio pembuka belum tersedia."
        },
        hotspots: [
          { type: "nav", target: "lobi", yaw: 0, pitch: -5, label: "Masuk ke Lobi" }
        ]
      },
      {
        id: "lobi",
        jalur: "utama",
        nama: "Lobi FILKOM",
        panorama: "public/assets/panoramas/scene-2.jpg",
        preview: "public/assets/panoramas/scene-2-2k.jpg",
        initialYaw: -6,
        hotspots: [
          // dua pilihan jalur: lorong Museum Mini terlihat di depan (yaw sekitar 0).
          // Dinding panel komponen ada di sisi kiri lorong, banner sejarah di sisi kanan.
          { type: "nav", target: "hardware-1", yaw: -22, pitch: -3, label: "Jalur Hardware" },
          { type: "nav", target: "sejarah-1", yaw: 9, pitch: -3, label: "Jalur Sejarah" },
          // TODO: cek arah. Pintu kaca di arah ini diasumsikan pintu yang terhubung ke Pintu Masuk.
          { type: "nav", target: "pintu-masuk", yaw: -165, pitch: -5, label: "Kembali ke Pintu Masuk" },
          { type: "info", koleksi: "museum-mini", yaw: -6, pitch: 15, label: "Museum Mini" }
        ]
      },

      /* ============ JALUR HARDWARE ============ */
      {
        id: "hardware-1",
        jalur: "hardware",
        nama: "Pintu Museum Mini",
        panorama: "public/assets/panoramas/scene-hardware-1.jpg",
        preview: "public/assets/panoramas/scene-hardware-1-2k.jpg",
        initialYaw: 25,
        hotspots: [
          { type: "nav", target: "hardware-2", yaw: 52, pitch: -10, label: "Lanjut" },
          { type: "nav", target: "lobi", yaw: -110, pitch: -6, label: "Kembali ke Lobi" },
          { type: "info", koleksi: "plakat-museum", yaw: -14, pitch: -3, label: "Plakat Peresmian" }
        ]
      },
      {
        id: "hardware-2",
        jalur: "hardware",
        nama: "Panel Prosesor",
        panorama: "public/assets/panoramas/scene-hardware-2.jpg",
        preview: "public/assets/panoramas/scene-hardware-2-2k.jpg",
        initialYaw: 15,
        hotspots: [
          { type: "nav", target: "hardware-3", yaw: 79, pitch: -12, label: "Lanjut" },
          { type: "nav", target: "hardware-1", yaw: -72, pitch: -12, label: "Kembali" },
          { type: "info", koleksi: "panel-pentium-4", yaw: -17, pitch: 3, label: "Pentium III & 4" },
          { type: "info", koleksi: "panel-core-i3", yaw: 18, pitch: 3, label: "Core 2 Duo & i3" },
          { type: "info", koleksi: "panel-storage-memory", yaw: 44, pitch: 3, label: "Storage & Memory" }
        ]
      },
      {
        id: "hardware-3",
        jalur: "hardware",
        nama: "Panel Memori & Laptop",
        panorama: "public/assets/panoramas/scene-hardware-3.jpg",
        preview: "public/assets/panoramas/scene-hardware-3-2k.jpg",
        initialYaw: 5,
        hotspots: [
          { type: "nav", target: "hardware-4", yaw: 60, pitch: -14, label: "Lanjut" },
          { type: "nav", target: "hardware-2", yaw: -95, pitch: -10, label: "Kembali" },
          { type: "info", koleksi: "panel-core-i3", yaw: -50, pitch: 3, label: "Core 2 Duo & i3" },
          { type: "info", koleksi: "panel-storage-memory", yaw: -24, pitch: 3, label: "Storage & Memory" },
          { type: "info", koleksi: "panel-laptop-1", yaw: 13, pitch: 3, label: "Komponen Laptop 1" },
          { type: "info", koleksi: "panel-laptop-2", yaw: 42, pitch: 3, label: "Komponen Laptop 2" }
        ]
      },
      {
        id: "hardware-4",
        jalur: "hardware",
        nama: "Ujung Lorong Museum",
        panorama: "public/assets/panoramas/scene-hardware-4.jpg",
        preview: "public/assets/panoramas/scene-hardware-4-2k.jpg",
        initialYaw: -25,
        isFinal: true,
        hotspots: [
          { type: "nav", target: "hardware-3", yaw: -62, pitch: -14, label: "Kembali" },
          { type: "nav", target: "sejarah-1", yaw: -122, pitch: -4, label: "Ke Jalur Sejarah" },
          { type: "nav", target: "lobi", yaw: -88, pitch: -1, label: "Kembali ke Lobi" },
          { type: "info", koleksi: "panel-laptop-1", yaw: -37, pitch: 3, label: "Komponen Laptop 1" },
          { type: "info", koleksi: "panel-laptop-2", yaw: -7, pitch: 3, label: "Komponen Laptop 2" }
        ]
      },

      /* ============ JALUR SEJARAH ============ */
      {
        id: "sejarah-1",
        jalur: "sejarah",
        nama: "Perintis Komputer",
        panorama: "public/assets/panoramas/scene-sejarah-1.jpg",
        preview: "public/assets/panoramas/scene-sejarah-1-2k.jpg",
        initialYaw: 0,
        hotspots: [
          { type: "nav", target: "sejarah-4", yaw: 26, pitch: -14, label: "Lanjut" },
          { type: "nav", target: "lobi", yaw: -130, pitch: -5, label: "Kembali ke Lobi" },
          { type: "info", koleksi: "pioneers-babbage-turing-hopper", yaw: -2, pitch: 6, label: "Perintis Komputer (1)" }
        ]
      },
      {
        id: "sejarah-4",
        jalur: "sejarah",
        nama: "Komputer Generasi Awal",
        panorama: "public/assets/panoramas/scene-sejarah-4.jpg",
        preview: "public/assets/panoramas/scene-sejarah-4-2k.jpg",
        initialYaw: 0,
        hotspots: [
          { type: "nav", target: "sejarah-5", yaw: 52, pitch: -14, label: "Lanjut" },
          { type: "nav", target: "sejarah-1", yaw: -52, pitch: -14, label: "Kembali" },
          { type: "info", koleksi: "pioneers-neumann-bernerslee-ritchie", yaw: -28, pitch: 4, label: "Perintis Komputer (2)" },
          { type: "info", koleksi: "komputer-generasi-awal", yaw: 35, pitch: 4, label: "Komputer Generasi Awal" }
        ]
      },
      {
        id: "sejarah-5",
        jalur: "sejarah",
        nama: "Mainframe, PC, dan CPU",
        panorama: "public/assets/panoramas/scene-sejarah-5.jpg",
        preview: "public/assets/panoramas/scene-sejarah-5-2k.jpg",
        initialYaw: 0,
        hotspots: [
          { type: "nav", target: "sejarah-6", yaw: 45, pitch: -16, label: "Lanjut" },
          { type: "nav", target: "sejarah-4", yaw: -82, pitch: -12, label: "Kembali" },
          { type: "info", koleksi: "mainframe-hingga-apple-ii", yaw: -39, pitch: 4, label: "Mainframe sampai Komputer Pribadi" },
          { type: "info", koleksi: "cpu-intel", yaw: 31, pitch: 4, label: "Perkembangan CPU" },
          { type: "info", koleksi: "keyboard-mouse", yaw: 60, pitch: 2, label: "Keyboard & Mouse" }
        ]
      },
      {
        id: "sejarah-6",
        jalur: "sejarah",
        nama: "Grafis dan Perangkat Masukan",
        panorama: "public/assets/panoramas/scene-sejarah-6.jpg",
        preview: "public/assets/panoramas/scene-sejarah-6-2k.jpg",
        initialYaw: 0,
        isFinal: true,
        hotspots: [
          { type: "nav", target: "sejarah-5", yaw: -68, pitch: -14, label: "Kembali" },
          { type: "nav", target: "hardware-1", yaw: -5, pitch: -6, label: "Ke Jalur Hardware" },
          { type: "nav", target: "lobi", yaw: -100, pitch: -3, label: "Kembali ke Lobi" },
          { type: "info", koleksi: "gpu", yaw: -43, pitch: 4, label: "Perkembangan GPU" },
          { type: "info", koleksi: "keyboard-mouse", yaw: 42, pitch: 4, label: "Keyboard & Mouse" }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------
     INFORMASI OBJEK (dibuka lewat hotspot "info")
     - gambar  : foto panel. Yang sudah difoto dari dekat memakai hasil
                 pemotretan; sisanya masih potongan foto 360 yang teksnya
                 belum terbaca (tools/prepare_panoramas.py).
     - perluCek: true = isi masih perlu dicocokkan dengan papan/panel asli.
     - audio   : path narasi (.mp3) atau null.
     Koleksi yang sudah difoto dari dekat memakai properti "item" dan tampil
     sebagai kartu per komponen; lihat penjelasan bentuk datanya di bawah.
     ------------------------------------------------------------------ */
  collections: {
    "museum-mini": {
      nama: "Museum Mini FILKOM",
      kategori: "Lobi",
      gambar: "public/assets/collections/museum-mini.jpg",
      deskripsi: [
        "Lorong di depan lobi ini adalah Museum Mini Fakultas Ilmu Komputer Universitas Brawijaya.",
        "Sisi dinding museum memajang panel komponen perangkat keras komputer (Jalur Hardware), sedangkan deretan banner di depannya menceritakan tokoh dan perkembangan komputer (Jalur Sejarah). Pilih salah satu jalur untuk mulai menjelajah."
      ],
      audio: null
    },
    "plakat-museum": {
      nama: "Plakat Peresmian Museum Mini",
      kategori: "Museum Mini",
      periode: "Diresmikan 5 Juni 2025",
      gambar: "public/assets/collections/plakat-museum.jpg",
      deskripsi: [
        "Plakat hitam ini menandai peresmian Museum Mini Fakultas Ilmu Komputer Universitas Brawijaya. Di bagian atas berjajar lambang Universitas Brawijaya, Garuda Pancasila, dan logo FILKOM.",
        "Teksnya berbunyi: Dengan Rahmat Tuhan Yang Maha Esa, MUSEUM MINI Fakultas Ilmu Komputer Universitas Brawijaya, diresmikan tanggal 05 Juni 2025 oleh Prof. Ir. Wayan Firdaus Mahmudy, S.Si., M.T., Ph.D., Dekan FILKOM."
      ],
      audio: null
    },
    "panel-pentium-4": {
      nama: "Panel Pentium III dan Pentium 4",
      judulPapan: "Pentium III & Pentium 4",
      kategori: "Jalur Hardware",
      papan: "Panel 1",
      periode: "1999 sampai 2006",
      satuan: "komponen",
      tata: "lanskap",
      muat: "penuh",
      gambar: "public/assets/collections/panel-pentium-4.jpg",
      intro: "Dua komputer dari pergantian milenium dibongkar dan dipasang berdampingan. Bagian atas panel adalah komputer Pentium III, bagian bawah Pentium 4. Pilih satu komponen untuk membaca spesifikasi yang tertulis pada papan aslinya.",
      catatan: "Foto tiap komponen diambil dari panel asli di Museum Mini FILKOM. Spesifikasi disalin apa adanya dari keterangan yang tercetak pada panel.",
      audio: null,
      item: [
        {
          id: "hw-p3-prosesor",
          nama: "Prosesor Pentium III",
          namaPendek: "Prosesor",
          julukan: "Otak komputer generasi 1999",
          grup: "Pentium III",
          foto: "public/assets/figures/hw-p3-prosesor.jpg",
          glyph: "die",
          tahun: "1999",
          kode: "HW · 01",
          meta: [
            { label: "Tahun", nilai: "1999" },
            { label: "Kemasan", nilai: "PGA (Pin Grid Array)" },
            { label: "Soket", nilai: "Socket 370" },
            { label: "Kecepatan", nilai: "450 MHz – 1,4 GHz" }
          ],
          ringkas: "Prosesor Intel yang dirilis tahun 1999 untuk komputer rumahan dan bisnis awal 2000-an.",
          deskripsi: [
            "Pentium III dirancang untuk meningkatkan kinerja multimedia, internet, dan aplikasi bisnis. Prosesor ini memakai arsitektur P6 dengan kecepatan mulai 450 MHz hingga 1,4 GHz.",
            "Ciri khasnya adalah dukungan SSE (Streaming SIMD Extensions), satu set instruksi tambahan yang mempercepat pengolahan grafis dan suara."
          ],
          tahukah: "Kemasan PGA berarti kaki-kaki pin menempel pada prosesornya, bukan pada soket di motherboard. Prosesor model ini harus diangkat lurus ke atas supaya pinnya tidak bengkok."
        },
        {
          id: "hw-p3-motherboard",
          nama: "Motherboard Intel D815EEA2",
          namaPendek: "Motherboard",
          julukan: "Papan induk Pentium III",
          grup: "Pentium III",
          foto: "public/assets/figures/hw-p3-motherboard.jpg",
          glyph: "card",
          tahun: "1999",
          kode: "HW · 02",
          meta: [
            { label: "Merk & model", nilai: "Intel Desktop Board D815EEA2/D815EPEA2" },
            { label: "Chipset", nilai: "Intel 815" },
            { label: "Soket", nilai: "Socket 370 (PGA370)" }
          ],
          ringkas: "Papan utama yang menghubungkan prosesor, memori, dan semua kartu tambahan.",
          deskripsi: [
            "Deretan slot putih panjang di sisi kiri adalah slot PCI, tempat memasang kartu tambahan seperti kartu jaringan dan kartu suara. Satu slot cokelat di dekatnya adalah AGP, khusus untuk kartu grafis.",
            "Pada masa ini hampir semua kemampuan tambahan komputer masih berupa kartu terpisah, sehingga motherboard menyediakan banyak slot sekaligus."
          ]
        },
        {
          id: "hw-p3-ram",
          nama: "RAM SDRAM 256 MB",
          namaPendek: "RAM",
          julukan: "Memori kerja sementara",
          grup: "Pentium III",
          foto: "public/assets/figures/hw-p3-ram.jpg",
          glyph: "card",
          tahun: "1999",
          kode: "HW · 03",
          meta: [
            { label: "Tipe", nilai: "SDRAM (Synchronous Dynamic RAM)" },
            { label: "Kapasitas", nilai: "256 MB" },
            { label: "Kecepatan", nilai: "PC-133 (133 MHz)" },
            { label: "Form factor", nilai: "DIMM (untuk desktop)" },
            { label: "Konektor", nilai: "168 pin" },
            { label: "Tegangan", nilai: "3,3 V" }
          ],
          ringkas: "Tempat menyimpan data yang sedang dipakai prosesor; isinya hilang begitu komputer dimatikan.",
          deskripsi: [
            "SDRAM bekerja selaras dengan detak sistem, berbeda dari memori generasi sebelumnya yang jalan sendiri-sendiri. Modul ini berjalan pada 133 MHz.",
            "Kapasitas 256 MB terdengar kecil sekarang, tetapi saat itu sudah cukup lega untuk menjalankan Windows 98 atau Windows 2000 beserta aplikasi perkantoran."
          ]
        },
        {
          id: "hw-p3-lan-card",
          nama: "Kartu Jaringan Realtek RTL8139C",
          namaPendek: "LAN Card",
          julukan: "Pintu ke jaringan dan internet",
          grup: "Pentium III",
          foto: "public/assets/figures/hw-p3-lan-card.jpg",
          glyph: "card",
          tahun: "1999",
          kode: "HW · 04",
          meta: [
            { label: "Chipset", nilai: "Realtek RTL8139C" },
            { label: "Interface", nilai: "PCI (Peripheral Component Interconnect)" },
            { label: "Port", nilai: "1× RJ-45" }
          ],
          ringkas: "Kartu tambahan yang memberi komputer satu port kabel jaringan.",
          deskripsi: [
            "Pada era Pentium III, port jaringan belum tentu tersedia di motherboard. Untuk menyambung ke jaringan kantor atau warnet, pengguna memasang kartu PCI seperti ini.",
            "Chipset RTL8139 begitu umum dipakai sehingga hampir semua sistem operasi sudah membawa pemacunya sejak awal."
          ],
          tahukah: "Sekarang port jaringan sudah menyatu di motherboard, sehingga kartu seperti ini jarang terlihat kecuali pada komputer yang portnya rusak."
        },
        {
          id: "hw-p3-pendingin",
          nama: "Kipas dan Heatsink Pentium III",
          namaPendek: "Pendingin",
          julukan: "Penjaga suhu prosesor",
          grup: "Pentium III",
          foto: "public/assets/figures/hw-p3-pendingin.jpg",
          glyph: "cpu",
          tahun: "1999",
          kode: "HW · 05",
          meta: [
            { label: "Kipas", nilai: "F07R-12B4S1" },
            { label: "Tegangan", nilai: "DC 12 V" },
            { label: "Arus", nilai: "0,17 A" },
            { label: "Heatsink", nilai: "Tipe sirip (finned heatsink)" }
          ],
          ringkas: "Blok logam bersirip yang menarik panas dari prosesor, dibantu kipas kecil di atasnya.",
          deskripsi: [
            "Panas dari prosesor berpindah ke logam, lalu disebar ke udara lewat sirip-sirip tipis yang memperluas permukaan. Kipas mengalirkan udara supaya panas tidak menumpuk.",
            "Pada papan asli, kipas dan heatsink diberi dua label terpisah meskipun keduanya satu rakitan yang sama."
          ]
        },
        {
          id: "hw-p4-prosesor",
          nama: "Prosesor Pentium 4",
          namaPendek: "Prosesor",
          julukan: "Penerus Pentium III",
          grup: "Pentium 4",
          foto: "public/assets/figures/hw-p4-prosesor.jpg",
          glyph: "die",
          tahun: "2000",
          kode: "HW · 06",
          meta: [
            { label: "Tahun", nilai: "2000" },
            { label: "Model", nilai: "Intel Pentium 4" },
            { label: "Soket", nilai: "Socket 478 (mPGA478)" },
            { label: "Kecepatan", nilai: "1,3 GHz – 3,8 GHz" }
          ],
          ringkas: "Prosesor berarsitektur NetBurst yang mengejar angka kecepatan setinggi mungkin.",
          deskripsi: [
            "Pentium 4 dirancang untuk kerja berat seperti pengolahan video dan banyak tugas sekaligus. Kecepatannya mulai 1,3 GHz hingga lebih dari 3,8 GHz.",
            "Sebagian versinya membawa Hyper-Threading, yang membuat satu inti fisik terlihat sebagai dua inti logis oleh sistem operasi."
          ],
          tahukah: "Kejar-kejaran angka GHz berhenti di sini. Panas yang dihasilkan NetBurst terlalu besar, sehingga Intel berganti arah ke prosesor banyak inti yang lebih hemat daya."
        },
        {
          id: "hw-p4-motherboard",
          nama: "Motherboard PM800-M2",
          namaPendek: "Motherboard",
          julukan: "Papan induk Pentium 4",
          grup: "Pentium 4",
          foto: "public/assets/figures/hw-p4-motherboard.jpg",
          glyph: "card",
          tahun: "2000",
          kode: "HW · 07",
          meta: [
            { label: "Model", nilai: "PM800-M2 REV:1.0A" },
            { label: "Chipset", nilai: "VIA PM800" },
            { label: "Soket", nilai: "Socket 478" },
            { label: "Memori", nilai: "DDR 400 (DDR1)" }
          ],
          ringkas: "Papan induk dengan slot AGP 8X berwarna jingga untuk kartu grafis.",
          deskripsi: [
            "Slot panjang berwarna jingga di tengah papan adalah AGP 8X, jalur khusus kartu grafis yang jauh lebih cepat daripada PCI biasa.",
            "Tulisan Hyper-Threading Technology dan Prescott CPU Support tercetak langsung pada papan, menandakan dukungan untuk Pentium 4 generasi akhir."
          ]
        },
        {
          id: "hw-p4-ram",
          nama: "RAM DDR1 512 MB",
          namaPendek: "RAM",
          julukan: "Memori dua kali lipat per detak",
          grup: "Pentium 4",
          foto: "public/assets/figures/hw-p4-ram.jpg",
          glyph: "card",
          tahun: "2000",
          kode: "HW · 08",
          meta: [
            { label: "Tipe", nilai: "DDR (Double Data Rate) DDR1" },
            { label: "Kapasitas", nilai: "512 MB" },
            { label: "Kecepatan", nilai: "333 MHz" },
            { label: "Form factor", nilai: "DIMM (untuk desktop)" },
            { label: "Konektor", nilai: "184 pin" },
            { label: "Tegangan", nilai: "2,5 V" }
          ],
          ringkas: "Penerus SDRAM yang memindahkan data dua kali dalam satu detak.",
          deskripsi: [
            "Nama Double Data Rate berasal dari caranya bekerja: data dikirim pada saat detak naik dan saat detak turun, sehingga lajunya dua kali lipat pada frekuensi yang sama.",
            "Jumlah pinnya bertambah dari 168 menjadi 184 dan tegangannya turun dari 3,3 V ke 2,5 V, jadi modul DDR tidak bisa dipasang di slot SDRAM."
          ]
        },
        {
          id: "hw-p4-vga-card",
          nama: "Kartu Grafis AGP 8X",
          namaPendek: "VGA Card",
          julukan: "Penggerak tampilan layar",
          grup: "Pentium 4",
          foto: "public/assets/figures/hw-p4-vga-card.jpg",
          glyph: "card",
          tahun: "2000",
          kode: "HW · 09",
          meta: [
            { label: "Chipset", nilai: "A1655C" },
            { label: "Tipe slot", nilai: "AGP 8X (Accelerated Graphics Port)" },
            { label: "Memori", nilai: "W9425G263-5" },
            { label: "Port", nilai: "VGA, DVI, S-Video (TV Out)" }
          ],
          ringkas: "Kartu merah bersirip yang mengolah gambar sebelum dikirim ke monitor.",
          deskripsi: [
            "Tiga port di ujungnya menunjukkan masa peralihan: VGA analog untuk monitor tabung, DVI digital untuk monitor LCD yang mulai populer, dan S-Video untuk menyambungkan komputer ke televisi.",
            "Blok logam bersirip di tengah kartu mendinginkan chip grafisnya tanpa kipas."
          ],
          tahukah: "Papan asli menuliskan AGP sebagai Advance Graphic Port. Kepanjangan resminya adalah Accelerated Graphics Port."
        },
        {
          id: "hw-p4-pendingin",
          nama: "Kipas dan Heatsink Pentium 4",
          namaPendek: "Pendingin",
          julukan: "Sirip melingkar berinti tembaga",
          grup: "Pentium 4",
          foto: "public/assets/figures/hw-p4-pendingin.jpg",
          glyph: "cpu",
          tahun: "2000",
          kode: "HW · 10",
          meta: [
            { label: "Kipas", nilai: "F90X12HSQ7-57A" },
            { label: "Daya", nilai: "DC 12 V, 0,17 A" },
            { label: "Konektor", nilai: "4 pin PWM" },
            { label: "Heatsink", nilai: "Tipe radial (circular heatsink)" }
          ],
          ringkas: "Pendingin bersirip melingkar, jauh lebih besar daripada milik Pentium III.",
          deskripsi: [
            "Lingkaran tembaga di tengahnya menempel langsung pada prosesor. Tembaga memindahkan panas lebih cepat daripada aluminium, lalu sirip aluminium di sekelilingnya membuang panas itu ke udara.",
            "Konektor 4 pin PWM memungkinkan motherboard mengatur putaran kipas sesuai suhu, sehingga kipas tidak selalu berputar kencang."
          ]
        },
        {
          id: "hw-banding-p3-p4",
          nama: "Perbandingan Pentium III dan Pentium 4",
          namaPendek: "Perbandingan",
          julukan: "Ringkasan isi panel",
          grup: "Ringkasan",
          glyph: "tabel",
          tahun: "1999–2006",
          kode: "HW · 11",
          meta: [
            { label: "Sumber", nilai: "Tabel pada panel asli" },
            { label: "Aspek", nilai: "11 baris perbandingan" }
          ],
          ringkas: "Tabel yang tercetak di sisi kanan panel, membandingkan kedua komputer baris demi baris.",
          tabel: {
            kolom: ["Aspek", "Komputer Pentium III", "Komputer Pentium 4"],
            baris: [
              ["Tahun populer", "1999 – 2002", "2001 – 2006"],
              ["Prosesor", "Intel Pentium III (Coppermine/Tualatin)", "Intel Pentium 4 (Willamette/Northwood/Prescott)"],
              ["Kecepatan prosesor", "450 MHz – 1,4 GHz", "1,3 GHz – 3,8 GHz"],
              ["Motherboard", "Slot 1 / Socket 370, FSB 100–133 MHz", "Socket 423/478, FSB 400–800 MHz"],
              ["RAM", "SDRAM PC100 / PC133, kapasitas 64 MB – 512 MB", "DDR / DDR2 RAM, kapasitas 128 MB – 2 GB"],
              ["Hard disk", "IDE (ATA), kapasitas 10–40 GB", "IDE / SATA (awal), kapasitas 40–160 GB"],
              ["Sistem operasi umum", "Windows 98, Windows 2000, Windows ME", "Windows XP, Windows 2000, Windows Vista (awal)"],
              ["Kartu grafis", "AGP 4X, memori 8–32 MB", "AGP 8X atau PCI Express, memori 64–256 MB"],
              ["Konsumsi daya", "Lebih hemat (sekitar 20–40 W prosesor saja)", "Lebih tinggi (hingga 100+ W untuk prosesor)"],
              ["Sistem pendingin", "Kipas kecil dan heatsink sederhana", "Heatsink dan fan besar, beberapa dengan ducting"],
              ["Kinerja umum", "Baik untuk aplikasi dasar dan bisnis ringan", "Lebih unggul untuk multimedia, multitasking, dan gaming"]
            ]
          }
        }
      ]
    },
    "panel-core-i3": {
      nama: "Panel Core 2 Duo dan Core i3",
      judulPapan: "Core 2 Duo & Core i3",
      kategori: "Jalur Hardware",
      papan: "Panel 2",
      periode: "2006 sampai sekarang",
      satuan: "komponen",
      tata: "lanskap",
      muat: "penuh",
      gambar: "public/assets/collections/panel-core-i3.jpg",
      intro: "Panel kedua melompat ke era banyak inti. Bagian atas adalah komputer Core 2 Duo, bagian bawah Core i3, dua generasi yang menggeser perlombaan kecepatan menjadi perlombaan efisiensi.",
      catatan: "Foto tiap komponen diambil dari panel asli di Museum Mini FILKOM. Dua hal perlu dicek ulang di papan aslinya: prosesor pada bagian Core 2 Duo tertulis Intel Pentium Dual-Core E2180, dan soket motherboard Core i3 tertulis terpotong sebagai LGA 115.",
      perluCek: true,
      audio: null,
      item: [
        {
          id: "hw-c2d-prosesor",
          nama: "Prosesor Dual-Core E2180",
          namaPendek: "Prosesor",
          julukan: "Dua inti dalam satu keping",
          grup: "Core 2 Duo",
          foto: "public/assets/figures/hw-c2d-prosesor.jpg",
          glyph: "die",
          tahun: "2006",
          kode: "HW · 12",
          meta: [
            { label: "Model", nilai: "Intel Pentium Dual-Core E2180" },
            { label: "Kecepatan", nilai: "2,00 GHz" },
            { label: "FSB", nilai: "800 MHz" },
            { label: "Soket", nilai: "LGA 775" }
          ],
          ringkas: "Prosesor dua inti yang menggantikan Pentium 4 yang boros daya.",
          deskripsi: [
            "Core 2 Duo menawarkan dua inti pemrosesan dalam satu chip, menghasilkan performa yang jauh lebih efisien dan hemat energi daripada satu inti yang dipaksa berdetak sangat cepat.",
            "Prosesor yang dipajang pada panel ini tertulis Intel Pentium Dual-Core E2180, satu keluarga dekat yang memakai inti dan soket yang sama dengan Core 2 Duo."
          ],
          tahukah: "Soket LGA 775 membalik susunan pin: pin-pinnya kini ada di motherboard, sementara prosesornya hanya berupa bidang kontak datar."
        },
        {
          id: "hw-c2d-motherboard",
          nama: "Motherboard ECS G31T-M7",
          namaPendek: "Motherboard",
          julukan: "Papan induk Core 2 Duo",
          grup: "Core 2 Duo",
          foto: "public/assets/figures/hw-c2d-motherboard.jpg",
          glyph: "card",
          tahun: "2006",
          kode: "HW · 13",
          meta: [
            { label: "Model", nilai: "ECS G31T-M7" },
            { label: "Soket", nilai: "LGA 775" },
            { label: "Memori", nilai: "2 slot DDR2" },
            { label: "Chipset", nilai: "Intel G31 + ICH7" }
          ],
          ringkas: "Papan berukuran ringkas dengan slot PCI Express sebagai pengganti AGP.",
          deskripsi: [
            "Slot AGP sudah hilang dari papan ini. Kartu grafis kini memakai PCI Express, jalur yang sama bentuknya dengan slot kartu lain tetapi jauh lebih lebar kapasitasnya.",
            "Papan asli menuliskan soketnya sebagai LG 775; penulisan yang umum dipakai adalah LGA 775."
          ]
        },
        {
          id: "hw-c2d-ram",
          nama: "RAM DDR2 2 GB",
          namaPendek: "RAM",
          julukan: "Memori yang lebih hemat tegangan",
          grup: "Core 2 Duo",
          foto: "public/assets/figures/hw-c2d-ram.jpg",
          glyph: "card",
          tahun: "2006",
          kode: "HW · 14",
          meta: [
            { label: "Tipe", nilai: "DDR2 SDRAM" },
            { label: "Kapasitas", nilai: "2 GB" },
            { label: "Kecepatan", nilai: "PC2-6400 (800 MHz)" },
            { label: "Form factor", nilai: "DIMM (untuk desktop)" },
            { label: "Tegangan", nilai: "1,8 V" }
          ],
          ringkas: "Empat kali kapasitas RAM Pentium 4 dengan tegangan yang lebih rendah.",
          deskripsi: [
            "Tegangan turun dari 2,5 V ke 1,8 V, sehingga panas yang dihasilkan lebih sedikit meskipun kecepatannya naik ke 800 MHz.",
            "Takik pada deretan konektornya berada di posisi berbeda dari DDR1, supaya modul tidak bisa salah pasang."
          ]
        },
        {
          id: "hw-c2d-vga-card",
          nama: "Kartu Grafis GeForce 8400 GS",
          namaPendek: "VGA Card",
          julukan: "Kartu grafis PCI Express",
          grup: "Core 2 Duo",
          foto: "public/assets/figures/hw-c2d-vga-card.jpg",
          glyph: "card",
          tahun: "2007",
          kode: "HW · 15",
          meta: [
            { label: "Chipset", nilai: "NVIDIA GeForce 8400 GS" },
            { label: "Interface", nilai: "PCI Express x16" },
            { label: "Port", nilai: "VGA (D-Sub), DVI" }
          ],
          ringkas: "Kartu grafis kelas dasar dengan kipas kecil di tengahnya.",
          deskripsi: [
            "GeForce 8400 GS termasuk seri GeForce 8, generasi pertama NVIDIA yang memakai arsitektur unified shader sehingga chipnya bisa dipakai untuk perhitungan umum, bukan grafis saja.",
            "Portnya tinggal dua: VGA analog dan DVI digital. S-Video sudah ditinggalkan."
          ]
        },
        {
          id: "hw-c2d-pendingin",
          nama: "Kipas dan Heatsink Core 2 Duo",
          namaPendek: "Pendingin",
          julukan: "Sirip radial aluminium",
          grup: "Core 2 Duo",
          foto: "public/assets/figures/hw-c2d-pendingin.jpg",
          glyph: "cpu",
          tahun: "2006",
          kode: "HW · 16",
          meta: [
            { label: "Kipas", nilai: "F09A-12B5S2" },
            { label: "Tegangan", nilai: "DC 12 V" },
            { label: "Arus", nilai: "0,20 A" },
            { label: "Heatsink", nilai: "Tipe radial (circular heatsink)" }
          ],
          ringkas: "Pendingin bawaan Intel dengan sirip yang memancar dari titik tengah.",
          deskripsi: [
            "Sirip radial membuat udara dari kipas di atasnya terdorong keluar ke segala arah, bukan hanya ke satu sisi seperti pada heatsink bersirip lurus.",
            "Ukurannya lebih kecil daripada pendingin Pentium 4 karena prosesor dua inti ini memang menghasilkan panas yang lebih sedikit."
          ]
        },
        {
          id: "hw-i3-prosesor",
          nama: "Prosesor Intel Core i3-550",
          namaPendek: "Prosesor",
          julukan: "Pembuka generasi Core i",
          grup: "Core i3",
          foto: "public/assets/figures/hw-i3-prosesor.jpg",
          glyph: "die",
          tahun: "2010",
          kode: "HW · 17",
          meta: [
            { label: "Model", nilai: "Intel Core i3-550" },
            { label: "Kecepatan", nilai: "3,20 GHz" },
            { label: "Cache L3", nilai: "4 MB" },
            { label: "TDP", nilai: "73 watt" },
            { label: "Soket", nilai: "LGA 1156" }
          ],
          ringkas: "Prosesor yang diperkenalkan tahun 2010 untuk komputasi sehari-hari.",
          deskripsi: [
            "Core i3 dirancang untuk kebutuhan harian seperti menjelajah web, mengolah dokumen, dan hiburan multimedia. Prosesor ini memakai arsitektur Nehalem dan seterusnya.",
            "Dukungan Hyper-Threading membuat dua inti fisiknya dikenali sistem operasi sebagai empat inti logis, sehingga pekerjaan paralel berjalan lebih lancar."
          ],
          tahukah: "Mulai generasi ini pengendali memori dan grafis dipindahkan ke dalam prosesor, pekerjaan yang dulu ditangani chip terpisah di motherboard."
        },
        {
          id: "hw-i3-motherboard",
          nama: "Motherboard Acer H61H2-AD",
          namaPendek: "Motherboard",
          julukan: "Papan induk Core i3",
          grup: "Core i3",
          foto: "public/assets/figures/hw-i3-motherboard.jpg",
          glyph: "card",
          tahun: "2011",
          kode: "HW · 18",
          meta: [
            { label: "Model", nilai: "Acer H61H2-AD" },
            { label: "Soket", nilai: "LGA 1155" },
            { label: "Memori", nilai: "DDR3, 4 slot DIMM, dual-channel" },
            { label: "Chipset", nilai: "Intel H61 Express" }
          ],
          ringkas: "Papan induk dengan empat slot memori berpasangan dua warna.",
          deskripsi: [
            "Dua pasang slot memori dibedakan warnanya supaya pengguna memasang modul secara berpasangan. Mode dual-channel menggandakan lebar jalur data ke memori.",
            "Papan asli menuliskan soketnya terpotong sebagai LGA 115. Chipset H61 Express memakai soket LGA 1155."
          ]
        },
        {
          id: "hw-i3-ram",
          nama: "RAM DDR3 2 GB",
          namaPendek: "RAM",
          julukan: "Memori 1,5 volt",
          grup: "Core i3",
          foto: "public/assets/figures/hw-i3-ram.jpg",
          glyph: "card",
          tahun: "2010",
          kode: "HW · 19",
          meta: [
            { label: "Tipe", nilai: "DDR3" },
            { label: "Kapasitas", nilai: "2 GB" },
            { label: "Kecepatan", nilai: "1333 MHz (PC3-10600)" },
            { label: "Form factor", nilai: "DIMM" },
            { label: "Tegangan", nilai: "1,5 V" }
          ],
          ringkas: "Generasi ketiga DDR, lebih cepat sekaligus lebih hemat daya.",
          deskripsi: [
            "Pola yang sama terulang sekali lagi: kecepatan naik ke 1333 MHz sementara tegangan turun dari 1,8 V ke 1,5 V.",
            "Inilah tipe memori yang paling lama bertahan di komputer kantor dan laptop pelajar, dipakai selama hampir satu dasawarsa."
          ]
        },
        {
          id: "hw-i3-vga-card",
          nama: "Kartu Grafis GeForce 210",
          namaPendek: "VGA Card",
          julukan: "Keterangan tanpa benda",
          grup: "Core i3",
          glyph: "card",
          tahun: "2009",
          kode: "HW · 20",
          meta: [
            { label: "Chipset", nilai: "NVIDIA GeForce 210" },
            { label: "Interface", nilai: "PCI Express 2.0 x16" },
            { label: "Port", nilai: "VGA (D-Sub), DVI, HDMI" }
          ],
          ringkas: "Keterangannya tercetak pada panel, tetapi kartunya tidak terpasang di tempatnya.",
          deskripsi: [
            "Pada foto panel terbaru, ruang di sebelah keterangan ini kosong sehingga kartunya tidak dapat difoto. Spesifikasi di atas disalin dari teks yang tercetak pada papan.",
            "GeForce 210 adalah kartu kelas dasar yang menarik karena membawa port HDMI, tanda bahwa komputer mulai disambungkan ke televisi dan monitor digital."
          ],
          tahukah: "Kartu ini sudah membawa HDMI, sementara kartu Pentium 4 di panel sebelah masih membawa S-Video untuk televisi tabung. Jaraknya hanya sekitar sembilan tahun."
        },
        {
          id: "hw-i3-cpu-fan",
          nama: "Kipas Prosesor SUNON MagLev",
          namaPendek: "CPU Fan",
          julukan: "Kipas berbantalan magnet",
          grup: "Core i3",
          foto: "public/assets/figures/hw-i3-cpu-fan.jpg",
          glyph: "cpu",
          tahun: "2010",
          kode: "HW · 21",
          meta: [
            { label: "Tipe", nilai: "SUNON MagLev KDE1209PTV1K" },
            { label: "Tegangan", nilai: "DC 12 V" },
            { label: "Daya", nilai: "4,4 W (0,37 A)" }
          ],
          ringkas: "Satu-satunya kipas di panel ini yang dilepas terpisah dari heatsinknya.",
          deskripsi: [
            "MagLev adalah singkatan magnetic levitation. Poros kipas ditopang gaya magnet, sehingga gesekannya kecil, suaranya lebih halus, dan umurnya lebih panjang daripada kipas berbantalan biasa.",
            "Empat kabel berwarna pada konektornya menandakan kipas ini dapat diatur kecepatannya oleh motherboard."
          ]
        },
        {
          id: "hw-i3-heatsink",
          nama: "Heatsink Radial Core i3",
          namaPendek: "Heatsink",
          julukan: "Sirip tanpa kipasnya",
          grup: "Core i3",
          foto: "public/assets/figures/hw-i3-heatsink.jpg",
          glyph: "cpu",
          tahun: "2010",
          kode: "HW · 22",
          meta: [
            { label: "Tipe", nilai: "Radial (circular heatsink)" },
            { label: "Bahan", nilai: "Aluminium" },
            { label: "Pasangan", nilai: "Kipas SUNON MagLev" }
          ],
          ringkas: "Blok sirip melingkar tempat kipas SUNON dipasang di atasnya.",
          deskripsi: [
            "Karena kipasnya dilepas, susunan siripnya terlihat jelas: lempeng-lempeng tipis yang memancar dari lingkaran tengah, tempat panas prosesor pertama kali diterima.",
            "Empat lubang sekrup di sudutnya mengunci rakitan ini ke motherboard tepat di atas prosesor."
          ]
        },
        {
          id: "hw-banding-c2d-i3",
          nama: "Perbandingan Core 2 Duo dan Core i3",
          namaPendek: "Perbandingan",
          julukan: "Ringkasan isi panel",
          grup: "Ringkasan",
          glyph: "tabel",
          tahun: "2006–kini",
          kode: "HW · 23",
          meta: [
            { label: "Sumber", nilai: "Tabel pada panel asli" },
            { label: "Aspek", nilai: "11 baris perbandingan" }
          ],
          ringkas: "Tabel yang tercetak di sisi kiri bawah panel, membandingkan kedua generasi baris demi baris.",
          tabel: {
            kolom: ["Aspek", "Core 2 Duo", "Core i3"],
            baris: [
              ["Tahun populer", "2006 – 2010", "2010 – sekarang"],
              ["Prosesor", "Dual-core", "Dual-core / quad-core (tergantung generasi)"],
              ["Kecepatan prosesor", "1,8 – 3,3 GHz", "2,0 – 4,0+ GHz"],
              ["Motherboard", "LGA 775", "LGA 1156, 1155, 1150, 1151, 1200 (tergantung generasi)"],
              ["RAM", "DDR2 / DDR3 (maks. 8 GB)", "DDR3/DDR4/DDR5 (maks. lebih dari 32 GB, tergantung generasi)"],
              ["Hard disk", "HDD SATA", "HDD/SSD (lebih cepat dan efisien)"],
              ["Sistem operasi umum", "Windows XP, Vista, 7", "Windows 7, 8, 10, 11"],
              ["Kartu grafis", "Tidak terintegrasi (harus pakai VGA tambahan)", "Terintegrasi Intel HD/UHD Graphics"],
              ["Konsumsi daya", "Lebih tinggi (65–105 W)", "Lebih hemat daya (35–65 W)"],
              ["Sistem pendingin", "Standar, tapi lebih panas", "Lebih efisien dan dingin"],
              ["Kinerja umum", "Cukup untuk tugas ringan", "Lebih cepat dan responsif untuk multitasking"]
            ]
          }
        }
      ]
    },
    "panel-storage-memory": {
      nama: "Panel Storage dan Memory Device",
      kategori: "Jalur Hardware",
      papan: "Panel 3",
      gambar: "public/assets/collections/panel-storage-memory.jpg",
      deskripsi: [
        "Bagian atas panel menampilkan media penyimpanan data: cakram optik, hard disk yang dibuka tutupnya, serta SSD. Bagian Memory Device di bawahnya memajang deretan modul RAM dari beberapa generasi.",
        "Perbandingan langsung ini memperlihatkan bagaimana ukuran fisik komponen makin kecil sementara kapasitasnya makin besar."
        // TODO: panel ini belum difoto ulang dari dekat, sehingga keterangan tiap
        // komponen belum terbaca. Setelah difoto, ubah menjadi tampilan kartu
        // per item seperti "panel-pentium-4".
      ],
      perluCek: true,
      audio: null
    },
    "panel-laptop-1": {
      nama: "Panel Komponen Laptop (1)",
      kategori: "Jalur Hardware",
      papan: "Panel 4",
      gambar: "public/assets/collections/panel-laptop-1.jpg",
      deskripsi: [
        "Sebuah laptop dibongkar dan setiap bagiannya dipajang terpisah: engsel layar, motherboard, drive optik (CD/DVD), serta rangka keyboard beserta touchpad.",
        "Panel ini memperlihatkan bahwa laptop berisi komponen yang sama dengan komputer desktop, hanya dirancang jauh lebih ringkas."
        // TODO: panel ini belum difoto ulang dari dekat. Merek dan tipe laptop
        // tertulis pada panel tetapi belum terbaca.
      ],
      perluCek: true,
      audio: null
    },
    "panel-laptop-2": {
      nama: "Panel Komponen Laptop (2)",
      kategori: "Jalur Hardware",
      papan: "Panel 5",
      gambar: "public/assets/collections/panel-laptop-2.jpg",
      deskripsi: [
        "Laptop kedua dibongkar untuk menunjukkan baterai, kartu WiFi dan Bluetooth, hard disk 2,5 inci, drive optik, motherboard, dan keyboard.",
        "Setiap komponen diberi keterangan singkat mengenai fungsi dan spesifikasinya."
        // TODO: panel ini belum difoto ulang dari dekat. Merek dan tipe laptop
        // belum terbaca.
      ],
      perluCek: true,
      audio: null
    },
    /* ----------------------------------------------------------------
       PAPAN JALUR SEJARAH (tampilan kartu per item)
       ----------------------------------------------------------------
       Koleksi yang memiliki properti "item" dibuka dengan tampilan papan:
       judul papan di atas, deretan gambar sebagai pemilih, lalu satu kartu
       untuk item terpilih.

       Properti koleksi:
         judulPapan : judul besar di panel (bila beda dari "nama")
         papan      : penanda posisi, mis. "Papan 3 - Bagian 1"
         satuan     : kata untuk penghitung, mis. "2 dari 5 mesin"
         tata       : "potret" (bawaan) atau "lanskap" untuk foto mesin
         intro      : kalimat pengantar papan
         catatan    : catatan kecil di bawah kartu (mis. data yang perlu dicek)

       Properti tiap item:
         id         : unik, dipakai sebagai id elemen
         nama       : nama lengkap          namaPendek : label di pemilih
         julukan    : label kecil di atas nama
         foto       : path gambar. Bila kosong, digambar plakat katalog
         glyph      : bentuk plakat (cpu, card, console, die, code,
                      typewriter, punchcard, keyboard, trackball, mouse,
                      mouse-optik)
         tahun, kode: tulisan pada plakat
         meta       : [{ label, nilai }] di samping judul
         ringkas    : satu kalimat inti
         deskripsi  : paragraf penjelasan
         poin       : [{ tahun, judul, teks }] linimasa
         judulPoin  : judul bagian linimasa (bawaan "Kontribusi utama")
         tahukah    : fakta singkat
         audio      : narasi khusus item (opsional)

       Mengganti foto: timpa berkas di public/assets/figures/ atau ubah
       "foto". JANGAN simpan di foto360/ karena diabaikan Git.
       ---------------------------------------------------------------- */

    /* ============ PAPAN 1: TOKOH PERINTIS ============ */
    "pioneers-babbage-turing-hopper": {
      nama: "Computer Pioneers: Babbage, Turing, Hopper",
      judulPapan: "Computer Pioneers",
      kategori: "Tokoh Komputer",
      papan: "Papan 1 · Bagian 1",
      satuan: "tokoh",
      gambar: "public/assets/collections/pioneers-babbage-turing-hopper.jpg",
      intro: "Bagian pertama banner Computer Pioneers mengenalkan tiga perintis yang meletakkan dasar komputasi: satu merancang mesinnya, satu merumuskan teorinya, satu membuatnya bisa diprogram dengan bahasa manusia.",
      item: [
        {
          id: "charles-babbage",
          nama: "Charles Babbage",
          julukan: "Bapak Komputer",
          foto: "public/assets/figures/charles-babbage.jpg",
          meta: [
            { label: "Hidup", nilai: "1791 – 1871" },
            { label: "Asal", nilai: "Inggris" },
            { label: "Bidang", nilai: "Matematika & mesin hitung mekanis" }
          ],
          ringkas: "Merancang komputer serbaguna seabad sebelum komponen elektronik ada.",
          deskripsi: [
            "Babbage adalah matematikawan Inggris yang terganggu oleh banyaknya salah hitung pada tabel matematika yang saat itu masih disusun manusia. Jalan keluarnya, menurut dia, adalah mesin yang menghitung sendiri. Dari gagasan itu lahir Difference Engine, mesin bergerigi yang menyusun tabel angka tanpa campur tangan manusia.",
            "Rancangan berikutnya jauh lebih berani. Analytical Engine memiliki unit penghitung, memori, serta masukan berupa kartu berlubang, sehingga satu mesin dapat diperintah mengerjakan persoalan apa pun. Susunan itu pada dasarnya sama dengan komputer sekarang. Mesinnya tidak pernah selesai dibangun sepanjang hidup Babbage karena keterbatasan dana dan presisi manufaktur masa itu, tetapi gambar rancangannya tercatat sebagai cetak biru komputer pertama."
          ],
          poin: [
            { tahun: "1822", judul: "Difference Engine", teks: "Mesin hitung mekanis untuk menyusun tabel matematika secara otomatis." },
            { tahun: "1837", judul: "Analytical Engine", teks: "Rancangan mesin serbaguna yang dapat diprogram, lengkap dengan memori dan unit penghitung." },
            { tahun: "1843", judul: "Kerja sama dengan Ada Lovelace", teks: "Catatan Ada tentang mesin ini memuat algoritma pertama yang pernah ditulis untuk sebuah mesin." }
          ],
          tahukah: "Pada 1991 Science Museum London membangun Difference Engine No. 2 persis mengikuti gambar Babbage. Mesin itu berhitung dengan benar, membuktikan rancangannya memang bisa bekerja."
        },
        {
          id: "alan-turing",
          nama: "Alan Turing",
          julukan: "Perumus Dasar Ilmu Komputer",
          foto: "public/assets/figures/alan-turing.jpg",
          meta: [
            { label: "Hidup", nilai: "1912 – 1954" },
            { label: "Asal", nilai: "Inggris" },
            { label: "Bidang", nilai: "Logika, teori komputasi, kriptanalisis" }
          ],
          ringkas: "Membuktikan bahwa satu mesin sederhana dapat menjalankan algoritma apa pun.",
          deskripsi: [
            "Pada 1936 Turing memperkenalkan model mesin yang sangat sederhana: sebuah pita berisi simbol dan sejumlah aturan untuk membaca, menulis, dan bergerak. Ia menunjukkan bahwa mesin sesederhana itu mampu mengerjakan perhitungan apa pun yang dapat dirumuskan sebagai algoritma. Dari gagasan inilah muncul ide komputer serbaguna.",
            "Selama Perang Dunia II ia bekerja di Bletchley Park dan merancang mesin Bombe untuk mempercepat pembacaan pesan bersandi Enigma. Setelah perang ia menyusun rancangan Automatic Computing Engine, salah satu rancangan awal komputer dengan program tersimpan, lalu pada 1950 mengajukan cara menguji apakah sebuah mesin dapat berperilaku cerdas."
          ],
          poin: [
            { tahun: "1936", judul: "Mesin Turing", teks: "Model matematis komputasi yang menjadi fondasi teori ilmu komputer." },
            { tahun: "1939–1945", judul: "Mesin Bombe", teks: "Alat elektromekanis yang membantu memecahkan sandi Enigma." },
            { tahun: "1945", judul: "Rancangan ACE", teks: "Rancangan rinci komputer elektronik dengan program tersimpan di memori." },
            { tahun: "1950", judul: "Uji Turing", teks: "Gagasan awal untuk menilai kecerdasan mesin, cikal bakal pembahasan kecerdasan buatan." }
          ],
          tahukah: "Penghargaan paling bergengsi di bidang ilmu komputer, Turing Award, dinamai untuk menghormatinya. Sejak 2021 wajahnya juga dipakai pada uang kertas 50 pound Inggris."
        },
        {
          id: "grace-hopper",
          nama: "Grace Hopper",
          julukan: "Perintis Bahasa Pemrograman",
          foto: "public/assets/figures/grace-hopper.jpg",
          meta: [
            { label: "Hidup", nilai: "1906 – 1992" },
            { label: "Asal", nilai: "Amerika Serikat" },
            { label: "Bidang", nilai: "Pemrograman & compiler" }
          ],
          ringkas: "Membuat komputer bisa diperintah dengan kata-kata, bukan hanya deretan angka.",
          deskripsi: [
            "Hopper adalah matematikawan sekaligus perwira Angkatan Laut Amerika Serikat yang ikut mengoperasikan Harvard Mark I. Berbeda dari pandangan umum saat itu, ia yakin program sebaiknya ditulis dengan kata-kata yang dipahami manusia, lalu diterjemahkan mesin. Pada 1952 ia mewujudkannya lewat A-0, compiler pertama.",
            "Gagasan itu berlanjut ke FLOW-MATIC dan menjadi fondasi COBOL, bahasa yang sampai hari ini masih dipakai di sistem perbankan dan pemerintahan. Ia juga gigih mendorong standardisasi agar satu program dapat dijalankan di komputer dari pabrikan yang berbeda."
          ],
          poin: [
            { tahun: "1944", judul: "Harvard Mark I", teks: "Termasuk pemrogram pertama komputer elektromekanis berskala besar." },
            { tahun: "1952", judul: "Compiler pertama (A-0)", teks: "Perangkat yang menerjemahkan notasi mudah dibaca manusia menjadi kode mesin." },
            { tahun: "1959", judul: "Jalan menuju COBOL", teks: "FLOW-MATIC rancangannya menjadi dasar COBOL, bahasa bisnis yang bertahan puluhan tahun." }
          ],
          tahukah: "Istilah debugging ikut populer dari catatan timnya pada 1947, ketika seekor ngengat benar-benar tersangkut di relay Harvard Mark II dan harus dikeluarkan."
        }
      ],
      audio: null
    },
    "pioneers-neumann-bernerslee-ritchie": {
      nama: "Computer Pioneers: von Neumann, Berners-Lee, Ritchie",
      judulPapan: "Computer Pioneers",
      kategori: "Tokoh Komputer",
      papan: "Papan 1 · Bagian 2",
      satuan: "tokoh",
      gambar: "public/assets/collections/pioneers-neumann-bernerslee-ritchie.jpg",
      intro: "Bagian kedua banner menampilkan tiga tokoh yang membentuk komputer menjadi seperti yang kita pakai sekarang: susunan mesinnya, perangkat lunak dasarnya, dan jaringan yang menghubungkannya.",
      item: [
        {
          id: "john-von-neumann",
          nama: "John von Neumann",
          julukan: "Arsitek Komputer Modern",
          foto: "public/assets/figures/john-von-neumann.jpg",
          meta: [
            { label: "Hidup", nilai: "1903 – 1957" },
            { label: "Asal", nilai: "Hungaria, kemudian Amerika Serikat" },
            { label: "Bidang", nilai: "Matematika & arsitektur komputer" }
          ],
          ringkas: "Menuliskan susunan komputer yang masih dipakai hampir semua komputer hari ini.",
          deskripsi: [
            "Pada 1945 von Neumann menyusun laporan rancangan komputer EDVAC yang memuat satu gagasan penting: program disimpan di memori yang sama dengan data. Sebelum itu, mengubah program ENIAC berarti mencabut dan memasang ulang kabel selama berhari-hari.",
            "Susunan yang ia uraikan, yaitu unit kendali, unit aritmetika dan logika, memori, masukan, serta keluaran, kemudian dikenal sebagai arsitektur von Neumann dan menjadi pola dasar komputer sampai sekarang. Di luar komputasi ia juga berkontribusi besar pada matematika, mekanika kuantum, dan teori permainan."
          ],
          poin: [
            { tahun: "1944", judul: "Teori permainan", teks: "Menulis Theory of Games and Economic Behavior bersama Oskar Morgenstern." },
            { tahun: "1945", judul: "Konsep program tersimpan", teks: "Laporan rancangan EDVAC yang menempatkan program di dalam memori komputer." },
            { tahun: "1951", judul: "IAS machine", teks: "Komputer di Princeton yang menjadi contoh penerapan arsitektur tersebut dan banyak ditiru." }
          ],
          tahukah: "Keterbatasan jalur data antara prosesor dan memori pada susunan ini punya nama sendiri, von Neumann bottleneck, dan masih menjadi tantangan perancangan komputer sampai sekarang."
        },
        {
          id: "tim-berners-lee",
          nama: "Tim Berners-Lee",
          julukan: "Penemu World Wide Web",
          foto: "public/assets/figures/tim-berners-lee.jpg",
          meta: [
            { label: "Hidup", nilai: "Lahir 1955" },
            { label: "Asal", nilai: "Inggris" },
            { label: "Bidang", nilai: "Rekayasa perangkat lunak & sistem informasi" }
          ],
          ringkas: "Mengubah internet menjadi halaman-halaman yang bisa saling diklik.",
          deskripsi: [
            "Internet sudah ada sebelum web, tetapi berbagi dokumen di dalamnya masih rumit. Pada 1989, saat bekerja di CERN, Berners-Lee mengusulkan sistem agar dokumen para peneliti dapat saling terhubung lewat tautan. Setahun kemudian ia menulis sendiri bagian-bagian dasarnya: HTML untuk menyusun halaman, HTTP untuk mengirimkannya, dan URL untuk menunjuk alamatnya.",
            "Pada 1993 CERN melepas teknologi web tanpa royalti, dan keputusan itulah yang membuatnya menyebar cepat ke seluruh dunia. Setahun berikutnya ia mendirikan W3C untuk menjaga agar standar web tetap terbuka."
          ],
          poin: [
            { tahun: "1989", judul: "Usulan sistem informasi", teks: "Proposal di CERN untuk menghubungkan dokumen dengan hypertext." },
            { tahun: "1990", judul: "HTML, HTTP, dan URL", teks: "Tiga pondasi web, beserta peramban dan server web yang pertama." },
            { tahun: "1993", judul: "Web bebas royalti", teks: "CERN melepas teknologi web agar bebas dipakai siapa saja." },
            { tahun: "1994", judul: "Mendirikan W3C", teks: "Lembaga yang menyusun dan menjaga standar terbuka web." }
          ],
          tahukah: "Server web pertama di dunia adalah komputer NeXT di mejanya, yang ditempeli catatan tulisan tangan: This machine is a server. DO NOT POWER IT DOWN!!"
        },
        {
          id: "dennis-ritchie",
          nama: "Dennis Ritchie",
          julukan: "Pencipta Bahasa C",
          foto: "public/assets/figures/dennis-ritchie.jpg",
          meta: [
            { label: "Hidup", nilai: "1941 – 2011" },
            { label: "Asal", nilai: "Amerika Serikat" },
            { label: "Bidang", nilai: "Bahasa pemrograman & sistem operasi" }
          ],
          ringkas: "Bahasa dan sistem operasinya menjadi fondasi hampir semua perangkat lunak modern.",
          deskripsi: [
            "Di Bell Labs, Ritchie bersama Ken Thompson mengembangkan sistem operasi Unix. Sekitar 1972 ia menciptakan bahasa C, yang cukup dekat dengan perangkat keras untuk menulis sistem operasi, namun cukup ringkas untuk dipindahkan antar jenis komputer.",
            "Unix kemudian ditulis ulang dalam C sehingga bisa dipindahkan ke mesin lain, sesuatu yang sebelumnya nyaris mustahil. Keturunan keduanya kini ada di mana-mana, dari Linux dan Android sampai macOS dan iOS, sementara gaya penulisan C diwarisi oleh C++, Java, C#, JavaScript, dan Go."
          ],
          poin: [
            { tahun: "1969–1971", judul: "Sistem operasi Unix", teks: "Dikembangkan bersama Ken Thompson di Bell Labs." },
            { tahun: "1972", judul: "Bahasa C", teks: "Bahasa yang memungkinkan sistem operasi ditulis sekali dan dipindahkan antar komputer." },
            { tahun: "1978", judul: "Buku K&R", teks: "The C Programming Language bersama Brian Kernighan, rujukan utama bahasa C." },
            { tahun: "1983", judul: "Turing Award", teks: "Diterima bersama Ken Thompson atas Unix dan bahasa C." }
          ],
          tahukah: "Program hello, world yang muncul di halaman awal buku K&R menjadi tradisi program pertama di hampir semua bahasa pemrograman."
        }
      ],
      audio: null
    },

    /* ============ PAPAN 2: MESIN GENERASI AWAL ============ */
    "komputer-generasi-awal": {
      nama: "Komputer Elektronik Generasi Awal",
      judulPapan: "Komputer Generasi Awal",
      kategori: "Sejarah Komputer",
      papan: "Papan 2 · Bagian 1",
      periode: "1943 sampai 1959",
      satuan: "mesin",
      tata: "lanskap",
      gambar: "public/assets/collections/komputer-generasi-awal.jpg",
      intro: "Lima mesin yang menandai perpindahan komputer dari alat perang rahasia, ke alat riset, lalu ke alat kerja yang bisa dibeli perusahaan.",
      item: [
        {
          id: "colossus",
          nama: "Colossus",
          namaPendek: "Colossus",
          julukan: "Komputer Elektronik Pertama",
          foto: "public/assets/figures/colossus.webp",
          meta: [
            { label: "Tahun", nilai: "1943 – 1945" },
            { label: "Pembuat", nilai: "Tommy Flowers, Inggris" },
            { label: "Teknologi", nilai: "Sekitar 1.600 tabung vakum" }
          ],
          ringkas: "Mesin rahasia Perang Dunia II yang membuktikan tabung vakum bisa dipakai menghitung.",
          deskripsi: [
            "Colossus dibangun di Inggris oleh tim insinyur kantor pos yang dipimpin Tommy Flowers untuk membantu membaca sandi Lorenz, sandi yang dipakai komando tinggi Jerman. Mesin ini membaca pita kertas berlubang dengan kecepatan tinggi lalu membandingkan polanya secara elektronik.",
            "Colossus belum dapat diprogram seperti komputer sekarang; ia dirancang untuk satu jenis pekerjaan dan diatur lewat sakelar serta kabel. Meski begitu, mesin ini membuktikan bahwa ribuan tabung vakum dapat bekerja bersama secara andal, sesuatu yang saat itu masih banyak diragukan."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1943", judul: "Colossus Mark 1", teks: "Mesin pertama mulai beroperasi di Bletchley Park." },
            { tahun: "1944", judul: "Colossus Mark 2", teks: "Versi yang jauh lebih cepat, siap sebelum pendaratan Normandia." },
            { tahun: "1945", judul: "Sepuluh unit", teks: "Sepuluh mesin dioperasikan sampai perang berakhir." }
          ],
          tahukah: "Keberadaan Colossus dirahasiakan sampai tahun 1970-an. Karena itu, selama puluhan tahun ENIAC-lah yang dikenal luas sebagai komputer elektronik pertama."
        },
        {
          id: "eniac",
          nama: "ENIAC",
          namaPendek: "ENIAC",
          julukan: "Komputer Serbaguna Pertama",
          foto: "public/assets/figures/eniac.webp",
          meta: [
            { label: "Tahun", nilai: "1945" },
            { label: "Pembuat", nilai: "John Mauchly & J. Presper Eckert" },
            { label: "Ukuran", nilai: "Sekitar 27 ton, 167 meter persegi" }
          ],
          ringkas: "Sebesar ruangan, dan setiap kali berganti tugas harus dikabel ulang.",
          deskripsi: [
            "ENIAC dibangun di University of Pennsylvania untuk menghitung tabel balistik Angkatan Darat Amerika Serikat. Dengan sekitar 18.000 tabung vakum, mesin ini sanggup melakukan ribuan operasi per detik, jauh melampaui kalkulator mekanis mana pun saat itu.",
            "Kelemahannya, ENIAC tidak menyimpan program. Mengubah pekerjaannya berarti mencabut dan memasang ulang kabel serta memutar ratusan sakelar, dan itu bisa memakan waktu berhari-hari. Pengalaman inilah yang kemudian mendorong lahirnya gagasan program tersimpan."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1943", judul: "Mulai dibangun", teks: "Proyek rahasia Angkatan Darat Amerika Serikat." },
            { tahun: "1945", judul: "Beroperasi", teks: "Menjalankan perhitungan sungguhan pertamanya." },
            { tahun: "1946", judul: "Diumumkan", teks: "Diperkenalkan ke publik dan disebut koran sebagai otak raksasa." }
          ],
          tahukah: "Pemrogram pertama ENIAC adalah enam perempuan matematikawan, di antaranya Jean Bartik dan Betty Holberton. Mereka bekerja tanpa buku panduan, karena memang belum ada yang pernah menulisnya."
        },
        {
          id: "univac-i",
          nama: "UNIVAC I",
          namaPendek: "UNIVAC",
          julukan: "Komputer Komersial Pertama",
          foto: "public/assets/figures/univac-i.jpg",
          meta: [
            { label: "Tahun", nilai: "1951" },
            { label: "Pembuat", nilai: "Eckert–Mauchly Computer Corporation" },
            { label: "Terjual", nilai: "46 unit" }
          ],
          ringkas: "Komputer pertama yang dijual sebagai produk, bukan sebagai proyek penelitian.",
          deskripsi: [
            "UNIVAC I adalah komputer pertama di Amerika Serikat yang diproduksi dan dijual untuk keperluan umum. Pembeli pertamanya adalah Biro Sensus Amerika Serikat, yang memakainya untuk mengolah data kependudukan.",
            "Berbeda dari pendahulunya yang mengandalkan kartu berlubang, UNIVAC I menyimpan data pada pita magnetik logam sehingga pembacaan data jauh lebih cepat. Mesin ini menandai pergeseran komputer dari alat laboratorium menjadi alat kerja."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1951", judul: "Unit pertama", teks: "Diserahkan kepada Biro Sensus Amerika Serikat." },
            { tahun: "1952", judul: "Meramal pemilu", teks: "Memprediksi kemenangan Eisenhower hanya dari sampel kecil, disiarkan televisi nasional." },
            { tahun: "1954", judul: "Masuk dunia usaha", teks: "General Electric memakainya untuk penggajian, komputer bisnis pertama di Amerika Serikat." }
          ],
          tahukah: "Ketika UNIVAC meramalkan Eisenhower menang telak, hasilnya dianggap keliru dan sempat tidak disiarkan. Ternyata ramalan mesin itu nyaris tepat."
        },
        {
          id: "ibm-1401",
          nama: "IBM 1401",
          namaPendek: "IBM 1401",
          julukan: "Komputer Bisnis Sejuta Umat",
          foto: "public/assets/figures/ibm-1401.jpg",
          meta: [
            { label: "Tahun", nilai: "1959 – 1971" },
            { label: "Pembuat", nilai: "IBM" },
            { label: "Teknologi", nilai: "Transistor, bukan tabung vakum" }
          ],
          ringkas: "Komputer transistor terjangkau yang membawa komputasi ke perusahaan menengah.",
          deskripsi: [
            "IBM 1401 memakai transistor, bukan tabung vakum, sehingga lebih kecil, lebih hemat listrik, dan jauh lebih jarang rusak. Harganya pun dapat dijangkau perusahaan yang sebelumnya hanya mampu menyewa mesin kartu berlubang.",
            "Mesin ini biasa dipasangkan dengan pencetak cepat IBM 1403 untuk mencetak tagihan, slip gaji, dan laporan. Pada puncaknya lebih dari sepuluh ribu unit beroperasi di seluruh dunia, menjadikannya komputer paling umum pada masanya."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1959", judul: "Diluncurkan", teks: "Mulai menggantikan mesin kartu berlubang di banyak kantor." },
            { tahun: "1961", judul: "Pangsa terbesar", teks: "Diperkirakan sekitar separuh komputer di dunia saat itu adalah IBM 1401." },
            { tahun: "1971", judul: "Dihentikan", teks: "Digantikan keluarga System/360 dan System/370." }
          ],
          tahukah: "IBM memperkirakan hanya akan menjual sekitar seribu unit. Kenyataannya terjual lebih dari dua belas ribu unit."
        },
        {
          id: "pdp-1",
          nama: "DEC PDP-1",
          namaPendek: "PDP-1",
          julukan: "Komputer Interaktif Pertama",
          foto: "public/assets/figures/pdp-1.jpg",
          meta: [
            { label: "Tahun", nilai: "1959" },
            { label: "Pembuat", nilai: "Digital Equipment Corporation" },
            { label: "Terjual", nilai: "53 unit" }
          ],
          ringkas: "Komputer pertama yang dipakai sambil duduk di depannya, bukan lewat operator.",
          deskripsi: [
            "Pada masa itu komputer dipakai secara bergiliran: pengguna menyerahkan tumpukan kartu kepada operator, lalu menunggu hasil cetak. PDP-1 mengubah kebiasaan itu dengan menyediakan layar dan papan ketik yang bisa dipakai langsung oleh satu orang.",
            "Ukurannya hanya sebesar beberapa lemari dan harganya jauh di bawah mainframe, sehingga universitas mampu membelinya. Dari sinilah tumbuh kebiasaan bereksperimen dengan komputer yang kelak melahirkan budaya pemrograman modern."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1959", judul: "Diperkenalkan", teks: "Komputer pertama dari Digital Equipment Corporation." },
            { tahun: "1962", judul: "Spacewar!", teks: "Salah satu permainan komputer digital pertama ditulis mahasiswa MIT di mesin ini." },
            { tahun: "1960-an", judul: "Mesin favorit kampus", teks: "Menjadi tempat lahirnya banyak gagasan pemrograman interaktif." }
          ],
          tahukah: "Spacewar! begitu populer sampai DEC menyertakannya sebagai program uji ketika mengirim PDP-1 ke pelanggan baru."
        }
      ],
      audio: null
    },
    "mainframe-hingga-apple-ii": {
      nama: "Dari Mainframe ke Komputer Pribadi",
      judulPapan: "Mainframe, PC, dan Sesudahnya",
      kategori: "Sejarah Komputer",
      papan: "Papan 2 · Bagian 2",
      periode: "1964 sampai 2011",
      satuan: "mesin",
      tata: "lanskap",
      gambar: "public/assets/collections/mainframe-hingga-apple-ii.jpg",
      intro: "Komputer mengecil dan mendekat: dari mesin satu lembaga, menjadi mesin satu ruangan, lalu mesin satu orang, sampai akhirnya mesin yang bisa diajak bicara.",
      item: [
        {
          id: "ibm-system-360",
          nama: "IBM System/360",
          namaPendek: "System/360",
          julukan: "Keluarga Komputer Pertama",
          foto: "public/assets/figures/ibm-system-360.jpg",
          meta: [
            { label: "Tahun", nilai: "1964" },
            { label: "Pembuat", nilai: "IBM" },
            { label: "Jenis", nilai: "Mainframe, enam model sekaligus" }
          ],
          ringkas: "Gagasan bahwa satu program bisa berjalan di komputer besar maupun kecil.",
          deskripsi: [
            "Sebelum System/360, setiap model komputer punya perangkat lunaknya sendiri. Pindah ke mesin yang lebih besar berarti menulis ulang seluruh program. IBM memecahkan masalah itu dengan merilis satu keluarga komputer, dari yang kecil sampai yang besar, yang semuanya menjalankan perangkat lunak yang sama.",
            "Taruhannya sangat besar: biaya pengembangannya melampaui seluruh laba IBM saat itu dan nyaris membangkrutkan perusahaan. Hasilnya, arsitektur ini bertahan puluhan tahun dan keturunannya masih bekerja di sistem perbankan sampai hari ini."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1964", judul: "Diumumkan", teks: "Enam model sekaligus, semuanya saling kompatibel." },
            { tahun: "1965", judul: "Mulai dikirim", teks: "Permintaan jauh melampaui perkiraan IBM sendiri." },
            { tahun: "1970", judul: "System/370", teks: "Penerus langsung; garis arsitektur ini berlanjut sampai IBM Z sekarang." }
          ],
          tahukah: "Nama 360 dipilih untuk melambangkan 360 derajat, yaitu satu keluarga komputer yang melayani segala arah pekerjaan."
        },
        {
          id: "dec-pdp-8",
          nama: "DEC PDP-8",
          namaPendek: "PDP-8",
          julukan: "Minikomputer Sukses Pertama",
          foto: "public/assets/figures/dec-pdp-8.jpg",
          meta: [
            { label: "Tahun", nilai: "1965" },
            { label: "Pembuat", nilai: "Digital Equipment Corporation" },
            { label: "Terjual", nilai: "Lebih dari 50.000 unit" }
          ],
          ringkas: "Cukup kecil dan murah untuk ditaruh di laboratorium, bukan di ruang komputer.",
          deskripsi: [
            "PDP-8 kira-kira seukuran lemari es kecil dan dijual jauh lebih murah daripada mainframe. Untuk pertama kalinya satu laboratorium, pabrik, atau rumah sakit bisa memiliki komputernya sendiri tanpa ruangan khusus dan tanpa tim operator.",
            "Lebih dari lima puluh ribu unit terjual, menjadikannya komputer terlaris pada zamannya. PDP-8 memperkenalkan gagasan bahwa komputer adalah alat yang dibeli per bagian organisasi, bukan satu mesin besar yang dipakai bergantian seluruh lembaga."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1965", judul: "Diluncurkan", teks: "Minikomputer komersial pertama yang sukses besar." },
            { tahun: "1968", judul: "Versi terintegrasi", teks: "Rangkaian terpadu membuatnya semakin kecil dan murah." },
            { tahun: "1970-an", judul: "Masuk ke mana-mana", teks: "Dipakai di pabrik, laboratorium, rumah sakit, bahkan panggung pertunjukan." }
          ],
          tahukah: "Banyak pekerjaan yang dulu ditangani PDP-8 seukuran lemari, hari ini dikerjakan mikrokontroler seharga beberapa puluh ribu rupiah."
        },
        {
          id: "apple-ii",
          nama: "Apple II",
          namaPendek: "Apple II",
          julukan: "Komputer Pribadi yang Masuk Rumah",
          foto: "public/assets/figures/apple-ii.jpg",
          meta: [
            { label: "Tahun", nilai: "1977" },
            { label: "Perancang", nilai: "Steve Wozniak, Apple" },
            { label: "Terjual", nilai: "Sekitar 6 juta unit" }
          ],
          ringkas: "Komputer utuh dalam satu kotak, siap dipakai begitu dinyalakan.",
          deskripsi: [
            "Kebanyakan komputer rumahan sebelumnya dijual sebagai rakitan yang harus disolder sendiri. Apple II datang lengkap dengan papan ketik, casing plastik, dan kemampuan menampilkan warna lewat televisi biasa, sehingga bisa dipakai siapa saja.",
            "Yang membuatnya bertahan lama adalah slot ekspansi dan perangkat lunak dari pihak lain. Program pengolah angka VisiCalc membuat banyak orang membeli Apple II semata-mata untuk menjalankannya, dan sejak itu komputer pribadi mulai dianggap alat kerja yang serius."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1977", judul: "Diluncurkan", teks: "Bersama Commodore PET dan TRS-80 menandai lahirnya komputer rumahan." },
            { tahun: "1979", judul: "VisiCalc", teks: "Pengolah angka pertama, sering disebut aplikasi pembunuh yang pertama." },
            { tahun: "1980-an", judul: "Masuk sekolah", teks: "Menjadi komputer paling umum di sekolah-sekolah Amerika Serikat." }
          ],
          tahukah: "Selama kira-kira setahun VisiCalc hanya tersedia di Apple II. Banyak orang membeli komputer seharga ribuan dolar hanya demi satu program itu."
        },
        {
          id: "ibm-pc",
          nama: "IBM Personal Computer",
          namaPendek: "IBM PC",
          julukan: "Standar PC Dunia",
          foto: "public/assets/figures/ibm-pc.jpg",
          meta: [
            { label: "Tahun", nilai: "1981" },
            { label: "Pembuat", nilai: "IBM" },
            { label: "Prosesor", nilai: "Intel 8088, 4,77 MHz" }
          ],
          ringkas: "Rancangan terbuka yang tanpa sengaja melahirkan seluruh industri PC.",
          deskripsi: [
            "IBM membangun PC-nya dari komponen yang dijual bebas dan menerbitkan dokumentasi teknisnya. Keputusan itu mempercepat pembuatan, tetapi sekaligus memungkinkan perusahaan lain membuat mesin yang menjalankan perangkat lunak yang sama.",
            "Dari sinilah lahir istilah PC compatible. Sistem operasinya, MS-DOS, dilisensikan dari Microsoft dan boleh dijual juga ke pembuat lain, sebuah detail kontrak yang kelak mengubah peta industri komputer sepenuhnya."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1981", judul: "IBM PC 5150", teks: "Diluncurkan dengan Intel 8088 dan sistem operasi MS-DOS." },
            { tahun: "1982", judul: "Klon pertama", teks: "Compaq membuat PC kompatibel tanpa melanggar hak cipta IBM." },
            { tahun: "1987", judul: "Pasar berbalik", teks: "Penjualan PC buatan pabrikan lain melampaui IBM sendiri." }
          ],
          tahukah: "Jejak mesin 1981 itu masih terasa hari ini, mulai dari tata letak tombol papan ketik sampai banyak istilah yang muncul di layar BIOS."
        },
        {
          id: "ibm-watson",
          nama: "IBM Watson",
          namaPendek: "Watson",
          julukan: "Komputer yang Menjawab Bahasa Manusia",
          foto: "public/assets/figures/ibm-watson.jpg",
          meta: [
            { label: "Tahun", nilai: "2011" },
            { label: "Pembuat", nilai: "IBM" },
            { label: "Perangkat keras", nilai: "90 server, 2.880 inti prosesor" }
          ],
          ringkas: "Menang kuis televisi melawan juara manusia, tanpa tersambung ke internet.",
          deskripsi: [
            "Watson adalah sistem tanya jawab yang membaca pertanyaan dalam bahasa Inggris sehari-hari, mencari kemungkinan jawaban di koleksi teksnya, lalu menilai seberapa yakin ia pada setiap jawaban. Semuanya harus selesai dalam hitungan detik.",
            "Pada 2011 Watson mengalahkan dua juara terbaik kuis Jeopardy!. Peristiwa itu memperlihatkan bahwa komputer mulai sanggup menangani bahasa manusia yang penuh kiasan dan permainan kata, bukan sekadar mengolah angka."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2007", judul: "Mulai dikembangkan", teks: "Proyek riset IBM untuk menjawab pertanyaan berbahasa alami." },
            { tahun: "2011", judul: "Menang Jeopardy!", teks: "Mengalahkan Ken Jennings dan Brad Rutter di televisi nasional." },
            { tahun: "2013", judul: "Masuk dunia kesehatan", teks: "Diterapkan untuk membantu menelaah literatur medis." }
          ],
          tahukah: "Saat bertanding, Watson sama sekali tidak tersambung ke internet. Seluruh bahan bacaannya, sekitar 200 juta halaman, disimpan di memori mesin itu sendiri."
        }
      ],
      audio: null
    },

    /* ============ PAPAN 3: CPU & GPU (belum ada foto, memakai plakat) ============ */
    "cpu-intel": {
      nama: "Perkembangan Prosesor (CPU)",
      judulPapan: "Central Processing Unit",
      kategori: "Computer Peripheral",
      papan: "Papan 3 · Bagian 1",
      periode: "1971 sampai 2020",
      satuan: "generasi",
      tata: "lanskap",
      muat: "penuh",
      gambar: "public/assets/collections/cpu-intel.jpg",
      intro: "Lima tonggak perjalanan prosesor: dari satu keping seukuran kuku yang menggantikan seluruh papan rangkaian, sampai keping yang memuat prosesor, grafis, dan memori sekaligus.",
      catatan: "Foto komponen berasal dari Wikimedia Commons, bukan koleksi FILKOM. Kredit tertera di bawah setiap foto.",
      item: [
        {
          id: "intel-4004",
          nama: "Intel 4004",
          namaPendek: "4004",
          julukan: "Mikroprosesor Komersial Pertama",
          glyph: "cpu",
          tahun: "1971",
          kode: "CPU · 01",
          foto: "public/assets/figures/intel-4004.jpg",
          kredit: "Foto: Thomas Nguyen / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Intel_C4004.jpg",
          meta: [
            { label: "Tahun", nilai: "1971" },
            { label: "Arsitektur", nilai: "4-bit" },
            { label: "Transistor", nilai: "2.300" },
            { label: "Kecepatan", nilai: "740 kHz" }
          ],
          ringkas: "Seluruh unit pemroses muat dalam satu keping seukuran kuku.",
          deskripsi: [
            "Sebelum 4004, unit pemroses sebuah komputer tersusun dari banyak keping dan papan terpisah. Intel merancang 4004 untuk kalkulator pesanan perusahaan Jepang, Busicom, dengan menggabungkan seluruh fungsi pemrosesan ke dalam satu chip.",
            "Kemampuannya kira-kira setara komputer sebesar ruangan dua dasawarsa sebelumnya, tetapi muat di ujung jari. Intel kemudian membeli kembali hak penjualannya dari Busicom, dan dari situlah industri mikroprosesor dimulai."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1969", judul: "Pesanan Busicom", teks: "Intel diminta membuat rangkaian untuk kalkulator meja." },
            { tahun: "1971", judul: "Intel 4004 dirilis", teks: "Mikroprosesor 4-bit dengan 2.300 transistor." },
            { tahun: "1974", judul: "Intel 8080", teks: "Penerus 8-bit yang memicu lahirnya komputer rakitan pertama." }
          ],
          tahukah: "Intel sempat ragu menjual 4004 secara umum karena menganggap pasarnya hanya sebatas kalkulator."
        },
        {
          id: "intel-8086",
          nama: "Intel 8086",
          namaPendek: "8086",
          julukan: "Awal Mula Arsitektur x86",
          glyph: "cpu",
          tahun: "1978",
          kode: "CPU · 02",
          foto: "public/assets/figures/intel-8086.jpg",
          kredit: "Foto: Thomas Nguyen / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Intel_C8086.jpg",
          meta: [
            { label: "Tahun", nilai: "1978" },
            { label: "Arsitektur", nilai: "16-bit, x86" },
            { label: "Transistor", nilai: "29.000" },
            { label: "Kecepatan", nilai: "5 sampai 10 MHz" }
          ],
          ringkas: "Set perintah yang dirancang pada 1978 masih dijalankan prosesor hari ini.",
          deskripsi: [
            "Intel 8086 membawa Intel ke pemrosesan 16-bit dan memperkenalkan set instruksi yang kemudian dikenal sebagai x86. Versi hemat biayanya, 8088, dipilih IBM untuk PC pertamanya pada 1981.",
            "Keputusan IBM itu menjadikan x86 standar tidak resmi dunia. Sampai sekarang prosesor Intel dan AMD modern masih sanggup menjalankan program yang ditulis untuk 8086, meski susunan di dalamnya sudah sepenuhnya berbeda."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1978", judul: "Intel 8086", teks: "Prosesor 16-bit yang memperkenalkan instruksi x86." },
            { tahun: "1979", judul: "Intel 8088", teks: "Versi dengan jalur data 8-bit, lebih murah untuk dirakit." },
            { tahun: "1981", judul: "Dipakai IBM PC", teks: "Membuat x86 menjadi standar industri komputer pribadi." }
          ],
          tahukah: "Kompatibilitas ke belakang x86 sudah berjalan lebih dari empat dasawarsa, salah satu rantai kompatibilitas terpanjang dalam sejarah teknologi."
        },
        {
          id: "intel-486",
          nama: "Intel 486",
          namaPendek: "486",
          julukan: "Generasi 32-bit yang Matang",
          glyph: "cpu",
          tahun: "1989",
          kode: "CPU · 03",
          foto: "public/assets/figures/intel-486.jpg",
          kredit: "Foto: Thomas Nguyen / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Intel_A80486-25.jpg",
          meta: [
            { label: "Tahun", nilai: "1989" },
            { label: "Arsitektur", nilai: "32-bit" },
            { label: "Transistor", nilai: "Sekitar 1,2 juta" },
            { label: "Kecepatan", nilai: "25 sampai 100 MHz" }
          ],
          ringkas: "Cache dan unit bilangan pecahan masuk ke dalam chip, bukan lagi keping terpisah.",
          deskripsi: [
            "Intel 486 menyatukan beberapa bagian yang sebelumnya berdiri sendiri di papan induk, yaitu cache tingkat pertama dan unit perhitungan bilangan pecahan, ke dalam satu keping prosesor.",
            "Penyatuan itu membuat komputer jauh lebih cepat tanpa perlu menaikkan kecepatan clock secara berlebihan. 486 menjadi mesin andalan era Windows 3.x dan awal permainan komputer tiga dimensi."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1989", judul: "486DX", teks: "Versi lengkap dengan unit bilangan pecahan terpadu." },
            { tahun: "1991", judul: "486SX", teks: "Versi lebih murah tanpa unit bilangan pecahan aktif." },
            { tahun: "1992", judul: "486DX2", teks: "Clock internal digandakan terhadap clock papan induk." }
          ],
          tahukah: "Pada generasi 486 mulai lazim dipasang kipas kecil di atas prosesor, pemandangan yang sekarang dianggap biasa pada setiap komputer."
        },
        {
          id: "pentium-4",
          nama: "Intel Pentium 4",
          namaPendek: "Pentium 4",
          julukan: "Perlombaan Kecepatan Clock",
          glyph: "cpu",
          tahun: "2000",
          kode: "CPU · 04",
          foto: "public/assets/figures/pentium-4.jpg",
          kredit: "Foto: Konstantin Lanzet / Wikimedia Commons (CC BY-SA 3.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:KL_Intel_Pentium_4_Northwood.jpg",
          meta: [
            { label: "Tahun", nilai: "2000" },
            { label: "Arsitektur", nilai: "NetBurst" },
            { label: "Transistor", nilai: "42 juta (generasi awal)" },
            { label: "Kecepatan", nilai: "1,3 sampai 3,8 GHz" }
          ],
          ringkas: "Angka gigahertz dikejar setinggi-tingginya, sampai panasnya menjadi masalah.",
          deskripsi: [
            "Arsitektur NetBurst dirancang agar clock dapat dinaikkan setinggi mungkin, karena saat itu angka gigahertz adalah ukuran yang paling dipahami pembeli. Beberapa model memperkenalkan Hyper-Threading, yang membuat satu inti tampak seperti dua bagi sistem operasi.",
            "Strategi itu akhirnya menabrak batas fisik: makin tinggi clock, makin besar panas dan daya yang terbuang. Setelah Pentium 4, industri berbelok ke prosesor banyak inti dengan clock yang lebih santun."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2000", judul: "Pentium 4 pertama", teks: "Diluncurkan pada 1,5 GHz dengan arsitektur NetBurst." },
            { tahun: "2002", judul: "Hyper-Threading", teks: "Satu inti fisik dikerjakan seolah-olah dua inti logis." },
            { tahun: "2005", judul: "Titik balik", teks: "Intel beralih ke prosesor dua inti dan meninggalkan NetBurst." }
          ],
          tahukah: "Intel sempat merencanakan Pentium 4 menembus 10 GHz. Rencana itu dibatalkan karena panas yang dihasilkan tidak mungkin ditangani pendingin biasa."
        },
        {
          id: "apple-m1",
          nama: "Apple M1",
          namaPendek: "Apple M1",
          julukan: "Semua dalam Satu Keping",
          glyph: "die",
          tahun: "2020",
          kode: "CPU · 05",
          foto: "public/assets/figures/apple-m1.jpg",
          kredit: "Foto: Henriok / Wikimedia Commons (domain publik)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Apple_M1.jpg",
          meta: [
            { label: "Tahun", nilai: "2020" },
            { label: "Arsitektur", nilai: "ARM, system on a chip" },
            { label: "Transistor", nilai: "16 miliar" },
            { label: "Inti", nilai: "8 inti CPU + 8 inti GPU" }
          ],
          ringkas: "Prosesor, grafis, dan memori disatukan dalam satu keping, dan tetap hemat daya.",
          deskripsi: [
            "M1 adalah system on a chip: prosesor, pengolah grafis, pengendali memori, dan mesin pemercepat kecerdasan buatan berada di dalam satu keping. Memorinya pun menyatu dalam paket yang sama sehingga perpindahan data antar bagian jauh lebih singkat.",
            "Rancangan ini membuat laptop bekerja cepat sambil tetap dingin dan tahan lama dipakai dengan baterai. M1 sekaligus menandai perpindahan Apple dari prosesor Intel ke rancangan berbasis ARM buatannya sendiri."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2020", judul: "Apple M1", teks: "Mac pertama dengan prosesor rancangan Apple sendiri." },
            { tahun: "2021", judul: "M1 Pro dan M1 Max", teks: "Versi untuk pekerjaan berat seperti penyuntingan video." },
            { tahun: "2022", judul: "M1 Ultra", teks: "Dua keping M1 Max disatukan menjadi satu prosesor." }
          ],
          tahukah: "Ini perpindahan arsitektur keempat bagi Mac: dari Motorola 68k ke PowerPC, lalu ke Intel, dan kini ke ARM."
        }
      ],
      audio: null
    },
    "gpu": {
      nama: "Perkembangan Pengolah Grafis (GPU)",
      judulPapan: "Graphic Processing Unit",
      kategori: "Computer Peripheral",
      papan: "Papan 3 · Bagian 2",
      periode: "1977 sampai 2018",
      satuan: "tonggak",
      tata: "lanskap",
      muat: "penuh",
      gambar: "public/assets/collections/gpu.jpg",
      intro: "Perjalanan pengolah grafis: dari chip kecil di konsol permainan, menjadi kartu tambahan yang menggambar layar, lalu menjadi mesin hitung paralel yang kini dipakai untuk kecerdasan buatan.",
      catatan: "Foto komponen berasal dari Wikimedia Commons, bukan koleksi FILKOM. CUDA tampil sebagai plakat katalog karena berupa perangkat lunak, bukan benda.",
      item: [
        {
          id: "atari-2600",
          nama: "Atari 2600",
          namaPendek: "Atari 2600",
          julukan: "Grafis Masuk Ruang Keluarga",
          glyph: "console",
          tahun: "1977",
          kode: "GPU · 01",
          foto: "public/assets/figures/atari-2600.jpg",
          kredit: "Foto: Evan-Amos / Wikimedia Commons (domain publik)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Atari-2600-Wood-4Sw-Set.jpg",
          meta: [
            { label: "Tahun", nilai: "September 1977" },
            { label: "Jenis", nilai: "Konsol permainan rumahan" },
            { label: "Chip grafis", nilai: "TIA (Television Interface Adaptor)" }
          ],
          ringkas: "Chip khusus pertama yang tugasnya hanya menggambar dan berbunyi.",
          deskripsi: [
            "Atari 2600 adalah konsol permainan rumahan berbasis mikroprosesor yang memakai ROM cartridge, sehingga satu mesin bisa memainkan banyak permainan. Paketnya dilengkapi dua joystick.",
            "Bagian pentingnya adalah chip TIA, yang khusus menangani gambar dan suara terpisah dari prosesor utama. Pembagian tugas semacam inilah yang kelak menjadi dasar gagasan pengolah grafis tersendiri."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1977", judul: "Dirilis", teks: "Konsol dengan cartridge yang bisa diganti-ganti." },
            { tahun: "1980", judul: "Space Invaders", teks: "Versi rumahannya melipatgandakan penjualan konsol." },
            { tahun: "1982", judul: "Puncak populer", teks: "Menjadi konsol paling banyak dipakai di rumah-rumah Amerika." }
          ],
          tahukah: "Memori kerja Atari 2600 hanya 128 byte. Pemrogramnya harus menggambar layar baris demi baris mengikuti sapuan tabung televisi."
        },
        {
          id: "ibm-mda",
          nama: "IBM Monochrome Display Adapter",
          namaPendek: "MDA",
          julukan: "Kartu Tampilan Teks Pertama IBM",
          glyph: "card",
          tahun: "1981",
          kode: "GPU · 02",
          foto: "public/assets/figures/ibm-mda.jpg",
          kredit: "Foto: German / Wikimedia Commons (CC BY-SA 3.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:IBM_PC_Original_Monochrome_Display_and_Parallel_Printer_Adapter.jpg",
          meta: [
            { label: "Tahun", nilai: "1981" },
            { label: "Mode", nilai: "Teks 80 x 25 karakter" },
            { label: "Antarmuka", nilai: "Kartu ISA 8-bit" }
          ],
          ringkas: "Hanya bisa menampilkan huruf, tetapi hurufnya paling tajam pada zamannya.",
          deskripsi: [
            "MDA diperkenalkan bersama IBM PC pertama sebagai kartu tampilan untuk pekerjaan kantor. Kartu ini hanya mendukung mode teks monokrom 80 kali 25 karakter dan tidak bisa menggambar titik bebas.",
            "Justru karena khusus menampilkan teks, hurufnya jauh lebih rapi dibanding kartu grafis sezamannya. MDA juga menyediakan port pencetak, sehingga satu slot melayani dua keperluan sekaligus."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1981", judul: "Diluncurkan", teks: "Pilihan tampilan bawaan IBM PC untuk pekerjaan teks." },
            { tahun: "1982", judul: "Hercules", teks: "Pihak lain membuat kartu serupa yang menambahkan kemampuan grafis." }
          ],
          tahukah: "Karena MDA tidak bisa menggambar grafis sama sekali, banyak kantor memasang dua kartu dan dua monitor sekaligus: satu untuk teks, satu untuk gambar."
        },
        {
          id: "ibm-cga",
          nama: "IBM Color Graphics Adapter",
          namaPendek: "CGA",
          julukan: "Warna Pertama di PC",
          glyph: "card",
          tahun: "1981",
          kode: "GPU · 03",
          foto: "public/assets/figures/ibm-cga.jpg",
          kredit: "Foto: Nicolasfoster / Wikimedia Commons (domain publik)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:CGA-Card-Front.png",
          meta: [
            { label: "Tahun", nilai: "1981" },
            { label: "Memori video", nilai: "16 KB" },
            { label: "Mode", nilai: "320 x 200 (4 warna), 640 x 200 (2 warna)" }
          ],
          ringkas: "Kartu grafis berwarna pertama IBM, dengan pilihan warna yang sangat terbatas.",
          deskripsi: [
            "CGA adalah kartu grafis IBM pertama yang mampu menampilkan warna. Dengan 16 KB memori video, kartu ini menyediakan palet 16 warna, tetapi hanya empat warna yang dapat tampil bersamaan pada resolusi 320 kali 200.",
            "Keterbatasan itu memaksa pemrogram memakai trik, misalnya menyusun titik berwarna berselang-seling agar mata melihat warna campuran. CGA menjadi dasar permainan komputer berwarna pertama di PC."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1981", judul: "Diluncurkan", teks: "Pilihan tampilan berwarna pertama untuk IBM PC." },
            { tahun: "1984", judul: "EGA", teks: "Penerusnya menaikkan resolusi ke 640 x 350 dengan 16 warna." }
          ],
          tahukah: "Paduan warna khas CGA, magenta dan cyan terang, lahir bukan dari pilihan selera melainkan dari keterbatasan perangkat kerasnya."
        },
        {
          id: "ibm-vga",
          nama: "IBM Video Graphics Array",
          namaPendek: "VGA",
          julukan: "Standar Grafis yang Bertahan Lama",
          glyph: "card",
          tahun: "1987",
          kode: "GPU · 04",
          foto: "public/assets/figures/ibm-vga.jpg",
          kredit: "Foto: Vlask / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:IBM_VGA_graphics_card.jpg",
          meta: [
            { label: "Tahun", nilai: "1987" },
            { label: "Resolusi standar", nilai: "640 x 480" },
            { label: "Konektor", nilai: "15 pin, sinyal RGB analog" }
          ],
          ringkas: "Resolusi dan konektornya menjadi patokan selama lebih dari dua dasawarsa.",
          deskripsi: [
            "VGA diperkenalkan bersama komputer IBM PS/2 dan dengan cepat menjadi standar grafis yang diikuti semua pembuat kartu. Mode 640 kali 480 dan 320 kali 200 dengan 256 warna menjadi acuan pengembang perangkat lunak selama bertahun-tahun.",
            "Konektor 15 pinnya bertahan jauh lebih lama lagi. Sampai awal 2010-an, hampir setiap proyektor dan monitor masih menyediakan colokan VGA."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1987", judul: "Diluncurkan", teks: "Hadir bersama lini komputer IBM PS/2." },
            { tahun: "1990-an", judul: "Super VGA", teks: "Pembuat lain menaikkan resolusi di atas standar VGA." },
            { tahun: "2010-an", judul: "Mulai ditinggalkan", teks: "Digantikan sambungan digital DVI, HDMI, dan DisplayPort." }
          ],
          tahukah: "Istilah resolusi VGA masih dipakai sampai sekarang untuk menyebut ukuran gambar 640 kali 480, misalnya pada kamera kecil."
        },
        {
          id: "geforce-256",
          nama: "NVIDIA GeForce 256",
          namaPendek: "GeForce 256",
          julukan: "Kartu yang Memperkenalkan Istilah GPU",
          glyph: "card",
          tahun: "1999",
          kode: "GPU · 05",
          foto: "public/assets/figures/geforce-256.jpg",
          kredit: "Foto: Konstantin Lanzet / Wikimedia Commons (CC BY-SA 3.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:KL_NVIDIA_Geforce_256.jpg",
          meta: [
            { label: "Tahun", nilai: "1999" },
            { label: "Chip", nilai: "NV10" },
            { label: "Memori", nilai: "32 MB (versi DDR)" },
            { label: "Dukungan", nilai: "DirectX 7" }
          ],
          ringkas: "Perhitungan posisi dan cahaya objek 3D dipindahkan dari prosesor ke kartu grafis.",
          deskripsi: [
            "Sebelum GeForce 256, prosesor utama masih menghitung posisi dan pencahayaan setiap objek tiga dimensi, lalu kartu grafis hanya mewarnainya. GeForce 256 mengambil alih pekerjaan itu lewat kemampuan transform and lighting di dalam chip.",
            "NVIDIA memasarkannya sebagai graphics processing unit, dan istilah GPU pun melekat sampai hari ini. Versi dengan memori DDR menyusul pada akhir 1999."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1999", judul: "GeForce 256", teks: "Versi SDR dirilis Oktober, versi DDR menyusul Desember." },
            { tahun: "2000", judul: "GeForce 2", teks: "Penerus yang menaikkan kecepatan pengisian piksel." }
          ],
          tahukah: "Nama GeForce dipilih lewat sayembara terbuka yang diikuti belasan ribu peserta pada 1999."
        },
        {
          id: "geforce-3",
          nama: "NVIDIA GeForce 3",
          namaPendek: "GeForce 3",
          julukan: "Awal Grafis yang Bisa Diprogram",
          glyph: "card",
          tahun: "2001",
          kode: "GPU · 06",
          foto: "public/assets/figures/geforce-3.jpg",
          kredit: "Foto: Hyins / Wikimedia Commons (domain publik)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:GeForce3_Ti_500.jpg",
          meta: [
            { label: "Tahun", nilai: "Februari 2001" },
            { label: "Arsitektur", nilai: "NV20" },
            { label: "Transistor", nilai: "57 juta" },
            { label: "Dukungan", nilai: "DirectX 8.1" }
          ],
          ringkas: "Pengembang mulai bisa menulis program kecil yang dijalankan di dalam kartu grafis.",
          deskripsi: [
            "GeForce 3 memperkenalkan vertex shader dan pixel shader yang dapat diprogram. Sampai saat itu efek grafis terbatas pada yang sudah disediakan pabrik; kini pembuat permainan bisa menulis sendiri cara sebuah permukaan dipantulkan atau diterangi.",
            "Kemampuan ini membuat tampilan permainan berkembang jauh lebih cepat, karena tidak lagi bergantung pada perangkat keras baru untuk setiap efek baru."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2001", judul: "GeForce 3", teks: "Shader yang dapat diprogram masuk ke kartu konsumen." },
            { tahun: "2001", judul: "Xbox pertama", teks: "Memakai turunan chip GeForce 3 sebagai pengolah grafisnya." }
          ],
          tahukah: "Kemampuan menulis program kecil di dalam kartu grafis inilah yang beberapa tahun kemudian membuka jalan bagi pemakaian GPU di luar urusan gambar."
        },
        {
          id: "nvidia-g80",
          nama: "NVIDIA G80 / GeForce 8800",
          namaPendek: "G80",
          julukan: "Arsitektur Shader Terpadu",
          glyph: "die",
          tahun: "2006",
          kode: "GPU · 07",
          foto: "public/assets/figures/nvidia-g80.jpg",
          kredit: "Foto: Hyins / Wikimedia Commons (domain publik)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:NVIDIA_GeForce_8800_GTX_Board.jpg",
          meta: [
            { label: "Tahun", nilai: "2006" },
            { label: "Arsitektur", nilai: "G80" },
            { label: "Dukungan", nilai: "DirectX 10" }
          ],
          ringkas: "Unit pengolah tidak lagi dibagi per tugas, tetapi dipakai bergantian sesuai kebutuhan.",
          deskripsi: [
            "Sebelum G80, kartu grafis memiliki unit terpisah untuk mengolah titik sudut dan untuk mengolah piksel. Bila satu jenis pekerjaan menumpuk, unit yang lain menganggur.",
            "G80 menyatukannya menjadi kumpulan unit serbaguna yang bisa dialihkan ke pekerjaan mana pun. Susunan inilah yang membuat GPU mulai menyerupai prosesor paralel berinti sangat banyak."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2006", judul: "GeForce 8800 GTX", teks: "Kartu pertama dengan arsitektur shader terpadu dan DirectX 10." },
            { tahun: "2007", judul: "Siap untuk CUDA", teks: "Menjadi perangkat keras pertama yang mendukung komputasi umum NVIDIA." }
          ],
          tahukah: "Banyak yang menganggap GeForce 8800 sebagai titik ketika kartu grafis berhenti menjadi sekadar penggambar layar dan mulai menjadi mesin hitung."
        },
        {
          id: "cuda",
          nama: "CUDA",
          namaPendek: "CUDA",
          julukan: "GPU untuk Perhitungan Umum",
          glyph: "code",
          tahun: "2007",
          kode: "GPU · 08",
          meta: [
            { label: "Tahun", nilai: "2007" },
            { label: "Pembuat", nilai: "NVIDIA" },
            { label: "Jenis", nilai: "Platform dan model pemrograman paralel" },
            { label: "Bahasa", nilai: "C, C++, Python, dan lainnya" }
          ],
          ringkas: "Bukan perangkat keras, melainkan cara memakai GPU untuk pekerjaan selain menggambar.",
          deskripsi: [
            "CUDA, kependekan dari Compute Unified Device Architecture, adalah platform komputasi paralel dari NVIDIA. Dengan CUDA, pemrogram dapat menulis program biasa yang sebagian perhitungannya dijalankan oleh ribuan inti di dalam GPU.",
            "Sejak itu GPU dipakai jauh di luar permainan: simulasi ilmiah, pengolahan citra medis, analisis data, dan terutama pelatihan model kecerdasan buatan. Inilah alasan kartu grafis menjadi komponen kunci di pusat data modern."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2007", judul: "CUDA dirilis", teks: "Perangkat pengembangan pertama tersedia untuk umum." },
            { tahun: "2012", judul: "AlexNet", teks: "Model pengenalan citra yang dilatih dengan GPU memicu kebangkitan pembelajaran mendalam." }
          ],
          tahukah: "Satu-satunya item pada papan ini yang bukan benda. CUDA adalah perangkat lunak, tetapi dampaknya pada arah perkembangan GPU sama besarnya dengan chip mana pun."
        },
        {
          id: "nvidia-fermi",
          nama: "NVIDIA Fermi",
          namaPendek: "Fermi",
          julukan: "GPU Serius untuk Komputasi",
          glyph: "die",
          tahun: "2010",
          kode: "GPU · 09",
          foto: "public/assets/figures/nvidia-fermi.jpg",
          kredit: "Foto: Hyins / Wikimedia Commons (domain publik)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:NVIDIA_GeForce_GTX_480.jpg",
          meta: [
            { label: "Tahun", nilai: "2010" },
            { label: "Arsitektur", nilai: "Fermi (GF100)" },
            { label: "Fokus", nilai: "Grafis dan komputasi paralel" }
          ],
          ringkas: "Menambahkan hal-hal yang dibutuhkan pekerjaan ilmiah: cache dan pemeriksaan galat.",
          deskripsi: [
            "Fermi dirancang agar GPU tidak hanya cepat menggambar, tetapi juga dapat dipercaya untuk perhitungan serius. Arsitektur ini menambahkan susunan cache yang lebih mirip prosesor biasa serta pemeriksaan galat memori.",
            "Dengan itu GPU mulai masuk ke superkomputer dan pusat penelitian, bukan lagi hanya ke komputer pemain permainan."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2010", judul: "GeForce GTX 480", teks: "Kartu konsumen pertama dengan arsitektur Fermi." },
            { tahun: "2010", judul: "Masuk superkomputer", teks: "Dipakai pada sejumlah superkomputer tercepat saat itu." }
          ],
          tahukah: "Arsitektur GPU NVIDIA dinamai menurut ilmuwan: setelah Fermi menyusul Kepler, Maxwell, Pascal, Volta, Turing, dan Ampere."
        },
        {
          id: "nvidia-turing",
          nama: "NVIDIA Turing",
          namaPendek: "Turing",
          julukan: "Ray Tracing dan Inti Tensor",
          glyph: "die",
          tahun: "2018",
          kode: "GPU · 10",
          foto: "public/assets/figures/nvidia-turing.jpg",
          kredit: "Foto: FritzchensFritz / Wikimedia Commons (domain publik)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Nvidia@12nm@Turing@TU102@GeForce_RTX_2080_Ti@S_TAIWAN_1834A1_PKVA94.002_TU102-300A-K1-A1_Stack-DSC05662-DSC05711_-_ZS-retouched.jpg",
          meta: [
            { label: "Tahun", nilai: "2018" },
            { label: "Arsitektur", nilai: "Turing" },
            { label: "Unit khusus", nilai: "RT Core dan Tensor Core" }
          ],
          ringkas: "Menambahkan unit khusus untuk jejak cahaya dan untuk kecerdasan buatan.",
          deskripsi: [
            "Turing memperkenalkan RT Core, unit yang khusus menghitung perjalanan sinar cahaya sehingga pantulan dan bayangan dapat dihitung secara nyata, bukan ditiru dengan trik. Teknik ini sebelumnya hanya dipakai pada perenderan film yang butuh berjam-jam per gambar.",
            "Turing juga membawa Tensor Core untuk perhitungan kecerdasan buatan, yang antara lain dipakai menaikkan resolusi gambar permainan secara cerdas. Dua jenis unit khusus ini menjadi ciri GPU modern."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "2018", judul: "GeForce RTX 2080", teks: "Kartu konsumen pertama dengan ray tracing perangkat keras." },
            { tahun: "2019", judul: "DLSS", teks: "Penaikan resolusi berbasis kecerdasan buatan memakai Tensor Core." }
          ],
          tahukah: "Arsitektur ini dinamai menurut Alan Turing, tokoh yang juga tampil di Papan 1 museum ini."
        }
      ],
      audio: null
    },

    /* ============ PAPAN 4: PERANGKAT MASUKAN ============ */
    "keyboard-mouse": {
      nama: "Keyboard dan Mouse",
      judulPapan: "Keyboard & Mouse",
      kategori: "Computer Peripheral",
      papan: "Papan 4",
      periode: "1878 sampai sekarang",
      satuan: "perangkat",
      tata: "lanskap",
      muat: "penuh",
      gambar: "public/assets/collections/keyboard-mouse.jpg",
      intro: "Dua alat yang paling sering kita sentuh. Keyboard berakar dari mesin tik, sedangkan mouse lahir dari percobaan di laboratorium militer dan riset.",
      catatan: "Foto perangkat berasal dari Wikimedia Commons, bukan koleksi FILKOM. Trackball DATAR tampil sebagai plakat katalog karena tidak ada fotonya yang berlisensi bebas. Tahun Dvorak memakai tahun paten (1936); periksa kembali angka pada papan asli.",
      item: [
        {
          id: "typewriter-sholes",
          nama: "Mesin Tik Sholes & Glidden",
          namaPendek: "Typewriter",
          grup: "Keyboard",
          julukan: "Asal Usul Tata Letak QWERTY",
          glyph: "typewriter",
          tahun: "1878",
          kode: "KBD · 01",
          foto: "public/assets/figures/typewriter-sholes.jpg",
          kredit: "Foto: Tony Casillo / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:The_Sholes_%26_Glidden_Typewriter_of_1873.jpg",
          meta: [
            { label: "Tahun", nilai: "1874, disempurnakan 1878" },
            { label: "Perancang", nilai: "Christopher Latham Sholes dkk." },
            { label: "Warisan", nilai: "Tata letak QWERTY" }
          ],
          ringkas: "Susunan tombol yang dipakai hari ini dirancang untuk mesin bergerigi, bukan untuk komputer.",
          deskripsi: [
            "Mesin tik Sholes & Glidden memperkenalkan tata letak QWERTY, yang menyusun huruf agar batang-batang pemukul tidak mudah saling tersangkut saat mengetik cepat. Susunan itu kemudian menjadi standar industri mesin tik.",
            "Ketika komputer membutuhkan alat masukan berbasis huruf, tata letak ini diambil begitu saja karena jutaan orang sudah terbiasa. Itulah sebabnya keyboard modern masih memakai susunan yang dirancang untuk masalah mekanis yang sudah lama hilang."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1874", judul: "Dijual Remington", teks: "Mesin tik Sholes & Glidden mulai diproduksi massal." },
            { tahun: "1878", judul: "Remington No. 2", teks: "Menambahkan tombol shift sehingga huruf besar dan kecil bisa diketik." }
          ],
          tahukah: "Kata typewriter dapat diketik hanya dengan huruf-huruf di baris atas keyboard QWERTY, konon agar mudah diperagakan penjual kepada calon pembeli."
        },
        {
          id: "ibm-keypunch",
          nama: "IBM Keypunch",
          namaPendek: "Keypunch",
          grup: "Keyboard",
          julukan: "Mengetik Menjadi Lubang",
          glyph: "punchcard",
          tahun: "1940",
          kode: "KBD · 02",
          foto: "public/assets/figures/ibm-keypunch.jpg",
          kredit: "Foto: Joe Mabel / Wikimedia Commons (CC BY-SA 3.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:LCM_-_IBM_029_Card_Punch_01.jpg",
          meta: [
            { label: "Tahun", nilai: "Sekitar 1940-an" },
            { label: "Pembuat", nilai: "IBM" },
            { label: "Keluaran", nilai: "Kartu berlubang 80 kolom" }
          ],
          ringkas: "Papan ketik yang hasilnya bukan tulisan, melainkan lubang pada kartu.",
          deskripsi: [
            "Keypunch adalah mesin untuk memasukkan data ke kartu berlubang. Operator mengetik seperti pada mesin tik, tetapi hasilnya berupa pola lubang pada kartu karton yang kemudian dibaca komputer.",
            "Satu kartu memuat 80 kolom, dan satu program bisa menjadi setumpuk kartu setinggi beberapa sentimeter. Menjatuhkan tumpukan kartu berarti harus menyusun ulang seluruh urutannya."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1890", judul: "Sensus Hollerith", teks: "Kartu berlubang dipakai mempercepat sensus Amerika Serikat." },
            { tahun: "1928", judul: "Kartu 80 kolom", teks: "IBM menetapkan format yang bertahan puluhan tahun." },
            { tahun: "1970-an", judul: "Mulai ditinggalkan", teks: "Digantikan terminal dengan layar dan papan ketik." }
          ],
          tahukah: "Batas 80 karakter per baris yang masih sering dipakai dalam penulisan kode berasal dari lebar kartu berlubang 80 kolom ini."
        },
        {
          id: "dvorak-keyboard",
          nama: "Dvorak Keyboard",
          namaPendek: "Dvorak",
          grup: "Keyboard",
          julukan: "Tata Letak yang Lebih Efisien",
          glyph: "keyboard",
          tahun: "1936",
          kode: "KBD · 03",
          foto: "public/assets/figures/dvorak-keyboard.jpg",
          kredit: "Foto: mwillits / Wikimedia Commons (CC BY 3.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:2010_Apple_Wireless_Keyboard_arranged_in_Dvorak_Layout.png",
          meta: [
            { label: "Tahun", nilai: "Dipatenkan 1936" },
            { label: "Perancang", nilai: "August Dvorak & William Dealey" },
            { label: "Gagasan", nilai: "Huruf tersering di baris tengah" }
          ],
          ringkas: "Disusun ulang agar jari paling sedikit bergerak, tetapi kalah populer.",
          deskripsi: [
            "Dvorak menempatkan huruf yang paling sering dipakai di baris tengah, tempat jari beristirahat, sehingga jarak gerak jari jauh berkurang dan mengetik terasa lebih nyaman.",
            "Meski secara rancangan lebih masuk akal, tata letak ini tidak pernah menggeser QWERTY. Terlalu banyak orang, mesin, dan pelatihan yang sudah terlanjur memakai susunan lama. Dvorak sering dijadikan contoh bagaimana kebiasaan bisa mengalahkan rancangan yang lebih baik."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1936", judul: "Paten didaftarkan", teks: "August Dvorak dan William Dealey mematenkan tata letaknya." },
            { tahun: "1982", judul: "Menjadi standar", teks: "Diakui sebagai standar alternatif oleh ANSI." },
            { tahun: "Sekarang", judul: "Tersedia di semua sistem", teks: "Windows, macOS, Linux, dan Android menyediakannya sebagai pilihan." }
          ],
          tahukah: "Dvorak tersedia di hampir semua sistem operasi modern dan bisa diaktifkan dalam beberapa klik, tanpa perlu mengganti keyboard."
        },
        {
          id: "modern-keyboard",
          nama: "Keyboard Modern",
          namaPendek: "Modern",
          grup: "Keyboard",
          julukan: "QWERTY yang Terus Disempurnakan",
          glyph: "keyboard",
          tahun: "2000–kini",
          kode: "KBD · 04",
          foto: "public/assets/figures/modern-keyboard.jpg",
          kredit: "Foto: SolarMainframe / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Mechanical_Keyboard.jpg",
          meta: [
            { label: "Tahun", nilai: "2000 sampai sekarang" },
            { label: "Tata letak", nilai: "Masih QWERTY" },
            { label: "Sambungan", nilai: "USB, Bluetooth, nirkabel 2,4 GHz" }
          ],
          ringkas: "Tata letaknya tidak berubah, yang berubah adalah rasa dan cara menyambungnya.",
          deskripsi: [
            "Keyboard masa kini masih memakai QWERTY, tetapi hampir semua hal lain berkembang: sambungan tanpa kabel, sakelar mekanis dengan rasa tekan yang bisa dipilih, lampu latar, serta bentuk ergonomis yang mengurangi ketegangan pergelangan.",
            "Muncul pula papan ketik ringkas tanpa tombol angka dan papan ketik yang bisa dipisah dua, mengikuti kebutuhan ruang meja dan kenyamanan masing-masing orang."
          ],
          judulPoin: "Yang berkembang",
          poin: [
            { tahun: "1996", judul: "Sambungan USB", teks: "Menggantikan colokan PS/2 bulat yang sebelumnya umum." },
            { tahun: "2000-an", judul: "Nirkabel", teks: "Bluetooth dan penerima 2,4 GHz membebaskan meja dari kabel." },
            { tahun: "2010-an", judul: "Sakelar mekanis", teks: "Kembali populer karena rasa tekan dan daya tahannya." }
          ],
          tahukah: "Tombol-tombol yang sekarang nyaris tidak pernah dipakai, seperti Scroll Lock dan Pause Break, masih bertahan karena warisan tata letak IBM PC 1980-an."
        },
        {
          id: "datar-trackball",
          nama: "DATAR Trackball",
          namaPendek: "Trackball",
          grup: "Mouse",
          julukan: "Penunjuk Layar Pertama",
          glyph: "trackball",
          tahun: "1952",
          kode: "MSE · 01",
          meta: [
            { label: "Tahun", nilai: "1952" },
            { label: "Pembuat", nilai: "Angkatan Laut Kanada, proyek DATAR" },
            { label: "Bentuk", nilai: "Bola yang diputar dengan telapak tangan" }
          ],
          ringkas: "Lahir di sistem radar militer, sepuluh tahun sebelum mouse pertama.",
          deskripsi: [
            "DATAR adalah sistem informasi tempur Angkatan Laut Kanada yang menampilkan posisi kapal di layar radar. Untuk menunjuk sasaran, operator memutar sebuah bola yang dipasang di meja kendali.",
            "Alat itu pada dasarnya adalah mouse yang dibalik: yang bergerak bolanya, bukan badannya. Karena proyeknya rahasia dan tidak pernah dijual, perannya baru diakui jauh belakangan."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1952", judul: "Dipakai di DATAR", teks: "Trackball pertama untuk menggerakkan penunjuk di layar." },
            { tahun: "1960-an", judul: "Masuk ke pengatur lalu lintas udara", teks: "Trackball dipakai di menara kontrol dan sistem radar sipil." }
          ],
          tahukah: "Bola yang dipakai pada purwarupa DATAR adalah bola boling kanada berukuran kecil, karena itulah bola yang tersedia saat itu."
        },
        {
          id: "engelbart-mouse",
          nama: "Engelbart Mouse",
          namaPendek: "Engelbart",
          grup: "Mouse",
          julukan: "Mouse Pertama",
          glyph: "mouse",
          tahun: "1964",
          kode: "MSE · 02",
          foto: "public/assets/figures/engelbart-mouse.jpg",
          kredit: "Foto: Michael Hicks / Wikimedia Commons (CC BY 2.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Douglas_Engelbart%27s_prototype_mouse_-_Computer_History_Museum.jpg",
          meta: [
            { label: "Tahun", nilai: "1964" },
            { label: "Perancang", nilai: "Douglas Engelbart & Bill English" },
            { label: "Bahan", nilai: "Kayu, dua roda logam, satu tombol" }
          ],
          ringkas: "Kotak kayu dengan dua roda, yang mengubah cara manusia memakai komputer.",
          deskripsi: [
            "Purwarupa pertama mouse berupa kotak kayu kecil berisi dua roda logam yang saling tegak lurus, satu mencatat gerakan mendatar dan satu lagi gerakan tegak. Hanya ada satu tombol di atasnya.",
            "Engelbart memperkenalkannya pada 1968 dalam peragaan yang kini dikenang sebagai The Mother of All Demos, bersama gagasan lain seperti hypertext, berbagi layar, dan pengolah kata. Hampir semua yang diperagakannya hari itu menjadi kenyataan."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1964", judul: "Purwarupa pertama", teks: "Dibuat di Stanford Research Institute." },
            { tahun: "1968", judul: "The Mother of All Demos", teks: "Peragaan publik yang memperkenalkan mouse ke dunia." },
            { tahun: "1970", judul: "Paten diberikan", teks: "Dicatat sebagai penunjuk posisi X-Y untuk sistem tampilan." }
          ],
          tahukah: "Nama mouse muncul karena bentuk alatnya mirip tikus, dengan kabel yang menjulur seperti ekor. Engelbart sendiri mengaku tidak ingat siapa yang pertama menyebutnya begitu."
        },
        {
          id: "rks-100-86",
          nama: "Telefunken RKS 100-86",
          namaPendek: "Rollkugel",
          grup: "Mouse",
          julukan: "Mouse Bola Komersial Pertama",
          glyph: "mouse",
          tahun: "1968",
          kode: "MSE · 03",
          foto: "public/assets/figures/rks-100-86.jpg",
          kredit: "Foto: Marcin Wichary / Wikimedia Commons (CC BY 2.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Telefunken_Rollkugel_RKS_100-86.jpg",
          meta: [
            { label: "Tahun", nilai: "1968" },
            { label: "Pembuat", nilai: "Telefunken, Jerman" },
            { label: "Ciri", nilai: "Memakai bola, bukan roda" }
          ],
          ringkas: "Dijual sebagai produk pada saat mouse di tempat lain masih berupa purwarupa.",
          deskripsi: [
            "Rollkugel, yang berarti bola gelinding, dikembangkan Telefunken sebagai perlengkapan komputer buatannya. Alat ini memakai bola di bagian bawah, cara yang kemudian dipakai hampir semua mouse selama tiga dasawarsa berikutnya.",
            "Yang membuatnya istimewa, Rollkugel benar-benar dijual kepada pelanggan pada 1968, ketika mouse di Amerika Serikat masih berstatus penelitian. Telefunken bahkan menganggapnya terlalu sederhana untuk dipatenkan."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1968", judul: "Dijual bersama TR 440", teks: "Menjadi perlengkapan komputer Telefunken." },
            { tahun: "1970-an", judul: "Mouse bola menyebar", teks: "Rancangan berbasis bola menjadi standar sampai era mouse optik." }
          ],
          tahukah: "Telefunken tidak mematenkan Rollkugel karena menilainya bukan penemuan yang cukup berarti. Keputusan itu kini sering disebut sebagai salah satu kesempatan paling mahal yang terlewat."
        },
        {
          id: "depraz-mouse",
          nama: "Depraz Mouse",
          namaPendek: "Depraz",
          grup: "Mouse",
          julukan: "Mouse Tiga Tombol dari Swiss",
          glyph: "mouse",
          tahun: "1980",
          kode: "MSE · 04",
          foto: "public/assets/figures/depraz-mouse.jpg",
          kredit: "Foto: Dubois & Dépraz / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:ETH-BIB-Depraz-Maus-ETHZ_INFK_0041_b.tif",
          meta: [
            { label: "Tahun", nilai: "1980" },
            { label: "Perancang", nilai: "André Guignard" },
            { label: "Penjual", nilai: "Logitech" }
          ],
          ringkas: "Mouse yang membuat Logitech berdiri dan mouse menjadi barang dagangan.",
          deskripsi: [
            "Mouse Depraz dirancang Andre Guignard dengan bola besar dan tiga tombol, dibuat dengan ketelitian khas industri jam Swiss. Logitech, yang saat itu baru berdiri, memasarkannya dan kemudian mengembangkannya sendiri.",
            "Inilah titik ketika mouse berpindah dari laboratorium ke rak toko. Beberapa tahun kemudian, kehadiran antarmuka grafis pada Macintosh dan Windows membuat permintaannya meledak."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1980", judul: "Mouse Depraz", teks: "Diproduksi di Swiss dengan bola besar dan tiga tombol." },
            { tahun: "1982", judul: "Logitech P4", teks: "Logitech mulai menjual mouse dengan namanya sendiri." },
            { tahun: "1984", judul: "Macintosh", teks: "Antarmuka grafis membuat mouse menjadi perlengkapan wajib." }
          ],
          tahukah: "Pada awal 1980-an sebuah mouse bisa berharga ratusan dolar, jauh lebih mahal daripada banyak perangkat lunak yang dijalankan dengannya."
        },
        {
          id: "optical-mouse",
          nama: "Mouse Optik",
          namaPendek: "Optik",
          grup: "Mouse",
          julukan: "Tanpa Bola, Tanpa Dibersihkan",
          glyph: "mouse-optik",
          tahun: "1990",
          kode: "MSE · 05",
          foto: "public/assets/figures/optical-mouse.jpg",
          kredit: "Foto: contri / Wikimedia Commons (CC BY-SA 4.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Elecom_M-BT5ULG_USB_mouse,_underside_(54141587083).jpg",
          meta: [
            { label: "Tahun", nilai: "Dirancang 1980, diproduksi 1990-an" },
            { label: "Perintis", nilai: "Steve Kirsch dan Richard Lyon" },
            { label: "Cara kerja", nilai: "Membaca pantulan cahaya pada permukaan" }
          ],
          ringkas: "Mengganti bola berdebu dengan cahaya dan kamera kecil.",
          deskripsi: [
            "Mouse bola punya satu kelemahan yang dikenal semua orang: bola dan rodanya cepat kotor, sehingga kursor tersendat dan alat harus dibongkar dan dibersihkan. Mouse optik menghapus masalah itu dengan menyorotkan cahaya ke permukaan meja dan membaca pantulannya.",
            "Versi awal masih memerlukan alas khusus bergaris. Pada akhir 1990-an, sensor yang lebih cerdas membuatnya bekerja di hampir semua permukaan, dan sejak itu mouse bola praktis menghilang."
          ],
          judulPoin: "Jejak sejarah",
          poin: [
            { tahun: "1980", judul: "Dua rancangan awal", teks: "Steve Kirsch dan Richard Lyon mengembangkan mouse optik secara terpisah." },
            { tahun: "1990-an", judul: "Mulai diproduksi", teks: "Masih memerlukan alas khusus bergaris." },
            { tahun: "1999", judul: "Sensor serbaguna", teks: "Mouse optik bekerja di hampir semua permukaan tanpa alas khusus." }
          ],
          tahukah: "Di dalam mouse optik ada kamera kecil yang memotret permukaan meja ribuan kali per detik, lalu membandingkan tiap potret untuk menghitung arah gerak."
        },
        {
          id: "modern-mouse",
          nama: "Mouse Modern",
          namaPendek: "Modern",
          grup: "Mouse",
          julukan: "Bisa Diatur Sesuai Selera",
          glyph: "mouse",
          tahun: "2000–kini",
          kode: "MSE · 06",
          foto: "public/assets/figures/modern-mouse.jpg",
          kredit: "Foto: User:E / Wikimedia Commons (CC BY 3.0)",
          kreditUrl: "https://commons.wikimedia.org/wiki/File:Logitech_G7_Wireless_Cordless_Mouse_(2).jpg",
          meta: [
            { label: "Tahun", nilai: "2000 sampai sekarang" },
            { label: "Sensor", nilai: "Optik atau laser, DPI dapat diatur" },
            { label: "Sambungan", nilai: "Kabel, nirkabel 2,4 GHz, Bluetooth" }
          ],
          ringkas: "Sensitivitas, tombol, dan kecepatan laporan kini bisa diatur sendiri.",
          deskripsi: [
            "Mouse masa kini menyediakan pengaturan DPI untuk menentukan seberapa jauh kursor bergerak, tombol tambahan yang bisa diberi perintah khusus, serta polling rate tinggi agar gerakan terbaca lebih sering setiap detik.",
            "Sambungan nirkabel kini sudah cukup cepat untuk dipakai bermain, dan banyak model menambahkan lampu RGB serta bobot yang bisa ditambah atau dikurangi. Pada dasarnya, satu alat yang sama disesuaikan dengan kebiasaan tiap pemakainya."
          ],
          judulPoin: "Yang berkembang",
          poin: [
            { tahun: "1996", judul: "Roda gulir", teks: "Microsoft IntelliMouse memperkenalkan roda di antara dua tombol." },
            { tahun: "2000-an", judul: "DPI dapat diatur", teks: "Sensitivitas sensor bisa diubah tanpa mengganti perangkat." },
            { tahun: "2010-an", judul: "Nirkabel tanpa jeda", teks: "Sambungan nirkabel menjadi cukup cepat untuk permainan kompetitif." }
          ],
          tahukah: "Roda gulir yang sekarang terasa wajib baru muncul pada 1996. Sebelum itu, menggulir halaman berarti menyeret batang gulir di tepi layar."
        }
      ],
      audio: null
    }
  },

  /* ------------------------------------------------------------------
     MARKER / KARTU EDUKASI (AR Mode & Daftar Barcode)
     - gambar     : gambar pratinjau kartu.
     - fileUnduh  : file siap cetak (PNG/PDF). null = tombol Unduh nonaktif.
     - aktif      : true bila marker sudah benar-benar dapat dipindai AR
                    (wajib disertai pola & model).
     ------------------------------------------------------------------ */
  markers: [
    /* Marker DEMO yang benar-benar dapat dipindai (marker Hiro standar AR.js).
       - pola   : file pola .patt untuk AR.js (buat pola sendiri di
                  https://ar-js-org.github.io/AR.js/three.js/examples/marker-training/examples/generator.html)
       - model  : file .glb yang ditampilkan di atas marker
       - skala  : 1 = selebar marker
       - nama, kategori, periode, deskripsi, bagian: penjelasan yang tampil saat marker terdeteksi */
    {
      id: "hiro",
      kode: "HIRO",
      nama: "Laptop",
      kategori: "Perangkat Komputasi",
      periode: "Contoh periode: 1980-an hingga sekarang",
      deskripsi: [
        "Laptop adalah komputer pribadi portabel yang menggabungkan layar, papan ketik, perangkat penunjuk, dan baterai dalam satu badan yang dapat dilipat.",
        "Karena ringkas dan dapat bekerja tanpa sumber listrik langsung, laptop memungkinkan komputasi dilakukan di mana saja, misalnya di ruang kuliah, perpustakaan, maupun perjalanan.",
        "Model ini adalah model 3D contoh untuk demo AR. Pada tahap berikutnya, model dan penjelasan akan diganti dengan koleksi museum FILKOM yang sebenarnya."
      ],
      bagian: [
        { nama: "Layar", teks: "Menampilkan keluaran visual dan menyatu dengan tutup laptop." },
        { nama: "Papan ketik", teks: "Perangkat masukan utama untuk mengetik teks dan perintah." },
        { nama: "Touchpad", teks: "Pengganti mouse untuk menggerakkan kursor." },
        { nama: "Engsel", teks: "Menghubungkan layar dan badan sehingga laptop dapat dilipat." }
      ],
      gambar: "public/assets/markers/hiro.png",
      fileUnduh: "public/assets/markers/hiro.png",
      pola: "public/assets/ar/patt.hiro",
      model: "public/assets/models/laptop.glb",
      skala: 0.9,
      rotasiY: 0,
      contoh: true,
      aktif: true
    },
    /* Marker Kanji (pola standar AR.js) -> model Alan Turing.
       - ukuran : model otomatis diskalakan agar dimensi terbesarnya = nilai ini
                  (1 = selebar marker) dan diletakkan tepat di atas marker.
       - kredit : wajib untuk model berlisensi CC BY. */
    {
      id: "kanji",
      kode: "KANJI",
      nama: "Alan Turing",
      kategori: "Tokoh Ilmu Komputer",
      periode: "Lahir 1912, wafat 1954",
      deskripsi: [
        "Alan Mathison Turing adalah matematikawan dan ilmuwan komputer asal Inggris. Ia dikenal sebagai salah satu bapak ilmu komputer teoretis dan kecerdasan buatan.",
        "Pada 1936 Turing memperkenalkan konsep mesin Turing, model matematis sederhana yang mampu menjalankan algoritma apa pun. Gagasan ini menjadi dasar teori komputasi dan konsep komputer serbaguna yang menyimpan program di dalam memorinya.",
        "Selama Perang Dunia II, Turing bekerja di Bletchley Park dan berperan penting dalam memecahkan sandi mesin Enigma milik Jerman. Setelah perang, ia menyusun rancangan Automatic Computing Engine (ACE), salah satu rancangan awal komputer dengan program tersimpan.",
        "Pada 1950 ia mengajukan Uji Turing untuk menilai apakah sebuah mesin dapat menunjukkan perilaku cerdas. Penghargaan tertinggi di bidang ilmu komputer, Turing Award, dinamai untuk menghormatinya."
      ],
      judulBagian: "Kontribusi utama",
      bagian: [
        { nama: "Mesin Turing (1936)", teks: "Model teoretis komputasi yang menjadi fondasi ilmu komputer." },
        { nama: "Pemecahan Enigma", teks: "Merancang mesin Bombe untuk membantu membaca pesan bersandi Enigma." },
        { nama: "Rancangan ACE (1945)", teks: "Rancangan rinci komputer elektronik dengan program tersimpan." },
        { nama: "Uji Turing (1950)", teks: "Gagasan awal untuk menguji kecerdasan mesin." }
      ],
      gambar: "public/assets/markers/kanji.png",
      fileUnduh: "public/assets/markers/kanji.png",
      pola: "public/assets/ar/patt.kanji",
      model: "public/assets/models/alan-turing.glb",
      ukuran: 1.3,
      rotasiY: 0,
      kredit: "Model 3D \"Alan Turing Bust\" oleh stephenprestonengineer (Sketchfab), lisensi CC BY 4.0.",
      kreditUrl: "https://sketchfab.com/3d-models/alan-turing-bust-8f96712c8299416eb9f5cebe331830a6",
      contoh: false,
      aktif: true
    }
  ]
};

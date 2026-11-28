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
          { type: "nav", target: "lobi", yaw: 0, pitch: -5, label: "Masuk ke Lobi" },
          { type: "info", koleksi: "lustrum-filkom", yaw: 18, pitch: 28, label: "Lustrum III FILKOM" }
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
          { type: "info", koleksi: "pioneers-babbage-turing-hopper", yaw: -2, pitch: 6, label: "Babbage, Turing, Hopper" }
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
          { type: "info", koleksi: "pioneers-neumann-bernerslee-ritchie", yaw: -28, pitch: 4, label: "von Neumann, Berners-Lee, Ritchie" },
          { type: "info", koleksi: "komputer-generasi-awal", yaw: 35, pitch: 4, label: "Colossus, ENIAC, UNIVAC" }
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
          { type: "info", koleksi: "mainframe-hingga-apple-ii", yaw: -39, pitch: 4, label: "IBM 360, PDP-8, Apple II" },
          { type: "info", koleksi: "cpu-intel", yaw: 31, pitch: 4, label: "Prosesor (CPU)" },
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
          { type: "info", koleksi: "gpu", yaw: -43, pitch: 4, label: "Kartu Grafis (GPU)" },
          { type: "info", koleksi: "keyboard-mouse", yaw: 42, pitch: 4, label: "Keyboard & Mouse" }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------
     INFORMASI OBJEK (dibuka lewat hotspot "info")
     - gambar  : potongan dari foto 360 asli (tools/prepare_panoramas.py).
     - perluCek: true = isi masih perlu dicocokkan dengan papan/panel asli.
     - audio   : path narasi (.mp3) atau null.
     Judul dan tahun diambil dari tulisan yang terbaca di foto. Isi paragraf
     panel tidak terbaca dari foto 360, sehingga deskripsi ditulis umum.
     ------------------------------------------------------------------ */
  collections: {
    "lustrum-filkom": {
      nama: "Lustrum III FILKOM UB",
      kategori: "Gedung FILKOM",
      periode: "Dies Natalis ke-15",
      gambar: "public/assets/collections/lustrum-filkom.jpg",
      deskripsi: [
        "Spanduk di atas pintu masuk bertuliskan \"Lustrum III FILKOM UB\" dengan slogan \"ONE FILKOM, One Community, One Futures\". Banner di kedua sisi pintu menampilkan logo Dies Natalis ke-15 FILKOM.",
        "Lustrum berarti periode lima tahunan, sehingga Lustrum III menandai usia 15 tahun Fakultas Ilmu Komputer Universitas Brawijaya."
      ],
      audio: null
    },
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
      gambar: "public/assets/collections/plakat-museum.jpg",
      deskripsi: [
        "Plakat ini menandai peresmian Museum Mini Fakultas Ilmu Komputer Universitas Brawijaya. Plakat memuat logo Universitas Brawijaya, lambang Garuda, dan logo FILKOM, beserta tanggal peresmian dan tanda tangan Dekan FILKOM."
        // TODO: cek fakta. Tanggal peresmian dan nama Dekan pada plakat tidak terbaca jelas di foto.
      ],
      perluCek: true,
      audio: null
    },
    "panel-pentium-4": {
      nama: "Panel Pentium III dan Pentium 4",
      kategori: "Perangkat Keras",
      periode: "Intel Pentium III (1999) dan Pentium 4 (2000)",
      gambar: "public/assets/collections/panel-pentium-4.jpg",
      deskripsi: [
        "Panel ini dibagi dua. Bagian atas memajang komponen asli komputer Pentium III, bagian bawah komponen komputer Pentium 4, masing-masing berupa motherboard, kartu ekspansi, modul RAM, dan kipas pendingin prosesor.",
        "Tabel di sisi kanan bawah membandingkan spesifikasi komputer Pentium III dengan komputer Pentium 4."
      ],
      audio: null
    },
    "panel-core-i3": {
      nama: "Panel Core 2 Duo dan Core i3",
      kategori: "Perangkat Keras",
      periode: "Intel Core 2 Duo (2006) dan Core i3 (2010)",
      gambar: "public/assets/collections/panel-core-i3.jpg",
      deskripsi: [
        "Panel ini memajang komponen komputer dari dua generasi prosesor Intel: Core 2 Duo di bagian atas dan Core i3 di bagian bawah, lengkap dengan motherboard, prosesor, dan kipas pendinginnya.",
        "Tabel pada panel membandingkan kedua komputer tersebut, sehingga pengunjung dapat melihat peningkatan antar generasi prosesor."
      ],
      audio: null
    },
    "panel-storage-memory": {
      nama: "Panel Storage dan Memory Device",
      kategori: "Perangkat Keras",
      gambar: "public/assets/collections/panel-storage-memory.jpg",
      deskripsi: [
        "Bagian atas panel menampilkan media penyimpanan data seperti hard disk dan SSD. Bagian Memory Device di bawahnya memajang deretan modul RAM dari beberapa generasi.",
        "Perbandingan langsung ini memperlihatkan bagaimana ukuran fisik komponen makin kecil sementara kapasitasnya makin besar."
        // TODO: cek fakta. Jenis dan generasi tiap modul RAM pada panel tidak terbaca dari foto.
      ],
      perluCek: true,
      audio: null
    },
    "panel-laptop-1": {
      nama: "Panel Komponen Laptop (1)",
      kategori: "Perangkat Keras",
      gambar: "public/assets/collections/panel-laptop-1.jpg",
      deskripsi: [
        "Sebuah laptop dibongkar dan setiap bagiannya dipajang terpisah: engsel layar, motherboard, drive optik (CD/DVD), serta rangka keyboard beserta touchpad.",
        "Panel ini memperlihatkan bahwa laptop berisi komponen yang sama dengan komputer desktop, hanya dirancang jauh lebih ringkas."
        // TODO: cek fakta. Merek dan tipe laptop tertulis pada panel tetapi tidak terbaca dari foto.
      ],
      perluCek: true,
      audio: null
    },
    "panel-laptop-2": {
      nama: "Panel Komponen Laptop (2)",
      kategori: "Perangkat Keras",
      gambar: "public/assets/collections/panel-laptop-2.jpg",
      deskripsi: [
        "Laptop kedua dibongkar untuk menunjukkan baterai, kartu WiFi dan Bluetooth, hard disk 2,5 inci, drive optik, motherboard, dan keyboard.",
        "Setiap komponen diberi keterangan singkat mengenai fungsi dan spesifikasinya."
        // TODO: cek fakta. Merek dan tipe laptop tidak terbaca dari foto.
      ],
      perluCek: true,
      audio: null
    },
    "pioneers-babbage-turing-hopper": {
      nama: "Computer Pioneers: Babbage, Turing, Hopper",
      kategori: "Tokoh Komputer",
      gambar: "public/assets/collections/pioneers-babbage-turing-hopper.jpg",
      deskripsi: [
        "Banner Computer Pioneers mengenalkan tiga perintis komputasi.",
        "Charles Babbage (1791 sampai 1871) merancang Difference Engine dan Analytical Engine, mesin hitung mekanis yang gagasannya mendahului komputer modern.",
        "Alan Turing (1912 sampai 1954) memperkenalkan konsep mesin Turing yang menjadi dasar teori komputasi.",
        "Grace Hopper (1906 sampai 1992) adalah pelopor pemrograman yang mengembangkan compiler pertama dan berperan dalam lahirnya bahasa COBOL."
      ],
      audio: null
    },
    "pioneers-neumann-bernerslee-ritchie": {
      nama: "Computer Pioneers: von Neumann, Berners-Lee, Ritchie",
      kategori: "Tokoh Komputer",
      gambar: "public/assets/collections/pioneers-neumann-bernerslee-ritchie.jpg",
      deskripsi: [
        "Sisi lain banner Computer Pioneers menampilkan tiga tokoh berikutnya.",
        "John von Neumann (1903 sampai 1957) mencetuskan rancangan komputer dengan program tersimpan di memori, yang dikenal sebagai arsitektur von Neumann.",
        "Tim Berners-Lee (lahir 1955) menemukan World Wide Web saat bekerja di CERN pada akhir 1980-an.",
        "Dennis Ritchie (1941 sampai 2011) menciptakan bahasa pemrograman C dan ikut mengembangkan sistem operasi Unix."
      ],
      audio: null
    },
    "komputer-generasi-awal": {
      nama: "Komputer Elektronik Generasi Awal",
      kategori: "Sejarah Komputer",
      periode: "1943 sampai 1971",
      gambar: "public/assets/collections/komputer-generasi-awal.jpg",
      deskripsi: [
        "Banner Personal Computer ini menampilkan komputer elektronik generasi awal.",
        "Colossus (1943 sampai 1945) dipakai di Inggris untuk membantu memecahkan sandi pada Perang Dunia II. ENIAC (1943 sampai 1946) adalah komputer elektronik serbaguna yang berukuran sebesar ruangan.",
        "UNIVAC I (1951) menjadi salah satu komputer komersial pertama, dan IBM 1401 (1959 sampai 1971) banyak dipakai untuk pengolahan data bisnis."
      ],
      audio: null
    },
    "mainframe-hingga-apple-ii": {
      nama: "Dari Mainframe ke Komputer Pribadi",
      kategori: "Sejarah Komputer",
      periode: "1964 sampai 1977",
      gambar: "public/assets/collections/mainframe-hingga-apple-ii.jpg",
      deskripsi: [
        "IBM System/360 (1964) adalah keluarga komputer mainframe yang modelnya dapat menjalankan perangkat lunak yang sama.",
        "DEC PDP-8 (1965) dikenal sebagai minikomputer yang sukses secara komersial karena ukurannya lebih kecil dan harganya lebih terjangkau.",
        "Apple II (1977) menjadi salah satu komputer pribadi pertama yang populer di rumah dan sekolah."
      ],
      audio: null
    },
    "cpu-intel": {
      nama: "Central Processing Unit (CPU)",
      kategori: "Computer Peripheral",
      periode: "1971 sampai 1989",
      gambar: "public/assets/collections/cpu-intel.jpg",
      deskripsi: [
        "Banner ini menelusuri perkembangan prosesor Intel dari generasi ke generasi.",
        "Intel 4004 (1971) adalah mikroprosesor 4-bit pertama yang dijual secara komersial. Intel 8086 (1978) membawa arsitektur 16-bit, dan Intel 486 (1989) menandai generasi 32-bit yang mendominasi komputer pribadi."
      ],
      audio: null
    },
    "gpu": {
      nama: "Graphic Processing Unit (GPU)",
      kategori: "Computer Peripheral",
      periode: "1977 sampai 1999",
      gambar: "public/assets/collections/gpu.jpg",
      deskripsi: [
        "Banner ini menampilkan perkembangan pengolahan grafis pada komputer dan konsol.",
        "Dimulai dari konsol Atari 2600 (1977), lalu IBM Color Graphics Adapter atau CGA (1981) dan IBM Video Graphics Array atau VGA (1987), hingga kartu grafis NVIDIA GeForce yang mempopulerkan istilah GPU."
        // TODO: cek fakta. Seri NVIDIA GeForce yang tertera pada banner (256 atau 3) perlu dicocokkan.
      ],
      perluCek: true,
      audio: null
    },
    "keyboard-mouse": {
      nama: "Keyboard dan Mouse",
      kategori: "Computer Peripheral",
      gambar: "public/assets/collections/keyboard-mouse.jpg",
      deskripsi: [
        "Banner ini membahas sejarah perangkat masukan komputer.",
        "Keyboard berakar dari mesin ketik dan mesin kartu berlubang (punch card) yang dipakai untuk memasukkan data ke komputer generasi awal. Banner juga menampilkan tata letak keyboard Dvorak, keyboard modern, dan perkembangan mouse."
        // TODO: cek fakta. Tahun pada bagian Dvorak dan Mouse di banner tidak terbaca jelas.
      ],
      perluCek: true,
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

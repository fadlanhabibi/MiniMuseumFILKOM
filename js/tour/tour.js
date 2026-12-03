/* ==========================================================
   VR TOUR: pengendali utama
   Membaca data dari window.MUSEUM_DATA.tour (data/museum-data.js)
   ========================================================== */
(function () {
  "use strict";

  var DATA = window.MUSEUM_DATA;
  var TOUR = DATA.tour;
  var COLL = DATA.collections || {};
  var T = window.TourTextures;
  var DEG = Math.PI / 180;
  var DIST = TOUR.hotspotDistance || 8;

  var $ = function (id) { return document.getElementById(id); };
  var sceneEl = $("scene");
  var sky = $("sky");
  var hotspotRoot = $("hotspots");
  var worldUI = $("world-ui");
  var camEl = $("cam");
  var gaze = $("gaze");
  var fader = $("fader");

  var sceneById = {};
  TOUR.scenes.forEach(function (s, i) { s._index = i; sceneById[s.id] = s; });

  var state = {
    current: null,
    busy: false,
    started: false,
    visited: new Set(),
    opened: new Set(),
    pointerMoved: false,
    infoAudio: null,
    figures: null,     // { koleksi, tokoh[], aktif } saat papan tokoh terbuka
    welcomeAudio: null,
    lastFocus: null,
    finishedShown: false,
    sharp: {},        // id scene yang panorama penuhnya sudah termuat
    loadingId: null   // scene yang sedang dimuat
  };

  var params = new URLSearchParams(location.search);
  var DEBUG = params.get("debug") === "1";

  /* ------------------------------------------------------------
     Utilitas
     ------------------------------------------------------------ */
  function yawPitchToPos(yaw, pitch, r) {
    var y = yaw * DEG, p = pitch * DEG;
    return { x: r * Math.cos(p) * Math.sin(y), y: r * Math.sin(p), z: -r * Math.cos(p) * Math.cos(y) };
  }

  function readHash() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ""));
    return { lokasi: h.get("lokasi"), koleksi: h.get("koleksi") };
  }

  var toastTimer;
  function toast(msg, isError) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.toggle("is-error", !!isError);
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, isError ? 6000 : 3500);
  }

  var loaderTimer;
  function showLoader(on, text) {
    clearTimeout(loaderTimer);
    if (on) {
      $("loader-text").textContent = text || "Memuat panorama…";
      loaderTimer = setTimeout(function () { $("loader").classList.add("is-visible"); }, 150);
    } else {
      $("loader").classList.remove("is-visible");
    }
  }

  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
  }

  /** Animasi opacity lapisan fade yang menempel di kamera. */
  function fade(to, dur) {
    return new Promise(function (resolve) {
      var mesh = fader.getObject3D("mesh");
      if (!mesh) { resolve(); return; }
      var mat = mesh.material;
      var from = mat.opacity;
      var t0 = performance.now();
      fader.object3D.visible = true;
      mesh.renderOrder = 9999;
      function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        k = k * (2 - k);
        mat.opacity = from + (to - from) * k;
        if (k < 1) requestAnimationFrame(step);
        else {
          if (to === 0) fader.object3D.visible = false;
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  function preloadImage(url) {
    return new Promise(function (resolve, reject) {
      if (!url) { reject(new Error("Path panorama kosong")); return; }
      var img = new Image();
      img.crossOrigin = "anonymous";
      var timer = setTimeout(function () { reject(new Error("Waktu muat habis")); }, 30000);
      img.onload = function () { clearTimeout(timer); resolve(img); };
      img.onerror = function () { clearTimeout(timer); reject(new Error("Gagal memuat " + url)); };
      img.src = url;
    });
  }

  /** Pasang tekstur ke a-sky dan tunggu hingga siap ditampilkan. */
  function applySky(url) {
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        sky.removeEventListener("materialtextureloaded", finish);
        sky.setAttribute("visible", true);
        resolve();
      }
      sky.addEventListener("materialtextureloaded", finish);
      sky.setAttribute("material", "src", url);
      setTimeout(finish, 6000);
    });
  }

  /* ------------------------------------------------------------
     Hotspot
     ------------------------------------------------------------ */
  function clearHotspots() {
    while (hotspotRoot.firstChild) { T.dispose(hotspotRoot.firstChild); hotspotRoot.removeChild(hotspotRoot.firstChild); }
    $("kbd-hotspots").innerHTML = "";
  }

  function hotspotLabel(hs) {
    if (hs.type === "nav") return hs.label || (sceneById[hs.target] ? sceneById[hs.target].nama : "Lanjut");
    if (hs.type === "info") return hs.label || (COLL[hs.koleksi] ? COLL[hs.koleksi].nama : "Informasi");
    if (hs.type === "finish") return hs.label || "Selesaikan Tur";
    return hs.label || "";
  }

  function buildHotspot(hs, i) {
    var label = hotspotLabel(hs);
    var tex;
    if (hs.type === "nav") tex = T.navIcon(label);
    else if (hs.type === "info") tex = T.infoIcon(label);
    else if (hs.type === "finish") tex = T.finishIcon(label);
    else return;

    if (hs.type === "nav" && !sceneById[hs.target]) {
      console.warn("[VR Tour] Hotspot nav menuju lokasi yang tidak ada:", hs.target);
      return;
    }
    if (hs.type === "info" && !COLL[hs.koleksi]) {
      console.warn("[VR Tour] Hotspot info merujuk koleksi yang tidak ada:", hs.koleksi);
      return;
    }

    var pos = yawPitchToPos(hs.yaw || 0, hs.pitch || 0, DIST);
    var wrap = document.createElement("a-entity");
    wrap.setAttribute("position", pos.x + " " + pos.y + " " + pos.z);
    wrap.setAttribute("face-camera", "");
    wrap.setAttribute("scale", "0.6 0.6 0.6");
    wrap.setAttribute("animation__in", { property: "scale", to: "1 1 1", dur: 450, delay: 80 * i, easing: "easeOutBack" });

    var size = hs.type === "info" ? 1.7 : 1.9;
    var plane = document.createElement("a-entity");
    plane.classList.add("clickable");
    plane.setAttribute("geometry", { primitive: "plane", width: size * (512 / 384), height: size });
    plane.setAttribute("material", { shader: "flat", transparent: true, alphaTest: 0.02, side: "double" });
    T.apply(plane, tex);
    plane.setAttribute("hover-scale", "");
    plane.addEventListener("click", function () {
      if (state.pointerMoved && !sceneEl.is("vr-mode")) return; // klik setelah menyeret diabaikan
      activateHotspot(hs);
    });
    wrap.appendChild(plane);

    if (hs.type === "info") {
      // cincin berdenyut sebagai penanda koleksi
      var ring = document.createElement("a-entity");
      var cy = size / 2 - size * (120 / 384);
      ring.setAttribute("position", "0 " + cy + " -0.01");
      ring.setAttribute("geometry", { primitive: "ring", radiusInner: size * 0.26, radiusOuter: size * 0.29, segmentsTheta: 48 });
      ring.setAttribute("material", { shader: "flat", color: "#b8955f", transparent: true, opacity: 0.8 });
      ring.setAttribute("animation__pulse", { property: "scale", from: "1 1 1", to: "1.5 1.5 1.5", dur: 1800, loop: true, easing: "easeOutQuad" });
      ring.setAttribute("animation__fade", { property: "material.opacity", from: 0.8, to: 0, dur: 1800, loop: true, easing: "easeOutQuad" });
      wrap.appendChild(ring);
    }

    hotspotRoot.appendChild(wrap);

    // padanan tombol untuk keyboard / pembaca layar
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = (hs.type === "nav" ? "Pindah: " : hs.type === "info" ? "Info koleksi: " : "") + label;
    btn.addEventListener("click", function () { activateHotspot(hs); });
    $("kbd-hotspots").appendChild(btn);
  }

  function activateHotspot(hs) {
    if (state.busy) return;
    if (hs.type === "nav") goTo(hs.target);
    else if (hs.type === "info") openInfo(hs.koleksi, hs);
    else if (hs.type === "finish") finishTour();
  }

  /* ------------------------------------------------------------
     Perpindahan lokasi
     ------------------------------------------------------------ */
  function setInitialView(yaw) {
    var lc = camEl.components["look-controls"];
    if (!lc || sceneEl.is("vr-mode")) return;
    if (lc.yawObject) lc.yawObject.rotation.y = -(yaw || 0) * DEG;
    if (lc.pitchObject) lc.pitchObject.rotation.x = 0;
  }

  /** Scene dalam satu jalur, berurutan sesuai array di data. */
  function jalurScenes(j) {
    return TOUR.scenes.filter(function (s) { return (s.jalur || "utama") === j; });
  }
  function jalurNama(j) {
    return (TOUR.jalur && TOUR.jalur[j] && TOUR.jalur[j].nama) || "";
  }
  /** Teks posisi: "Jalur Hardware · 2/4"; area utama cukup nama areanya. */
  function posisiText(scene) {
    var j = scene.jalur || "utama";
    var list = jalurScenes(j);
    if (j === "utama" || list.length < 2) return jalurNama(j) || "Area";
    return jalurNama(j) + " · " + (list.indexOf(scene) + 1) + "/" + list.length;
  }

  function updateHud(scene) {
    $("hud-name").textContent = scene.nama;
    $("hud-step").textContent = posisiText(scene);
    document.title = scene.nama + " | VR Tour · FILKOM Computer History Virtual Museum";
    renderProgress(scene.jalur || "utama");
    var items = $("hud-progress").children;
    for (var i = 0; i < items.length; i++) {
      var id = items[i].getAttribute("data-id");
      items[i].classList.toggle("current", id === scene.id);
      items[i].classList.toggle("visited", state.visited.has(id));
      if (id === scene.id) items[i].setAttribute("aria-current", "step"); else items[i].removeAttribute("aria-current");
    }
    $("btn-finish").hidden = !scene.isFinal;
  }

  function goTo(id, opts) {
    opts = opts || {};
    var scene = sceneById[id];
    if (!scene) { toast("Lokasi \"" + id + "\" tidak ditemukan di konfigurasi.", true); return Promise.resolve(); }
    if (state.busy) return Promise.resolve();
    state.busy = true;
    state.loadingId = scene.id;

    closeInfo(true);
    closeWorldPanel();
    hideWelcome();
    window.TourAudio.stopAll();

    var first = !state.current;
    var fadeOut = first ? Promise.resolve() : fade(1, 320);
    showLoader(true);

    return fadeOut
      .then(function () {
        clearHotspots();
        // Pemuatan bertahap: versi 2K tampil lebih dulu, versi tajam menyusul.
        var full = scene.panorama;
        var quick = scene.preview && !state.sharp[scene.id] ? scene.preview : full;
        return preloadImage(quick)
          .catch(function () { if (quick === full) throw new Error("Gagal memuat " + full); quick = full; return preloadImage(full); })
          .then(function () { return applySky(quick); })
          .then(function () { if (quick !== full) upgradeSky(scene); })
          .catch(function (err) {
            console.error("[VR Tour]", err);
            toast("Panorama \"" + scene.nama + "\" gagal dimuat. Periksa path: " + scene.panorama, true);
            return preloadImage(TOUR.fallbackPanorama)
              .then(function () { return applySky(TOUR.fallbackPanorama); })
              .catch(function () {
                sky.removeAttribute("material", "src");
                sky.setAttribute("material", "color", "#2a2724");
                sky.setAttribute("visible", true);
              });
          });
      })
      .then(function () {
        state.current = scene;
        state.visited.add(scene.id);
        setInitialView(scene.initialYaw);
        (scene.hotspots || []).forEach(buildHotspot);
        updateHud(scene);
        try { history.replaceState(null, "", location.pathname + location.search + "#lokasi=" + encodeURIComponent(scene.id)); } catch (e) { /* abaikan */ }
        showLoader(false);
        return fade(0, first ? 600 : 420);
      })
      .then(function () {
        state.busy = false;
        if (state.started && !opts.silent) showWelcome(scene);
        preloadNeighbors(scene);
      });
  }

  /** Ganti ke panorama resolusi penuh setelah selesai diunduh di latar belakang. */
  function upgradeSky(scene) {
    preloadImage(scene.panorama).then(function () {
      state.sharp[scene.id] = true;
      if (state.current === scene || state.loadingId === scene.id) {
        sky.setAttribute("material", "src", scene.panorama);
      }
    }).catch(function (err) { console.warn("[VR Tour] panorama penuh gagal, tetap memakai versi 2K", err); });
  }

  /** Unduh lebih dulu versi 2K lokasi tetangga agar perpindahan berikutnya cepat. */
  function preloadNeighbors(scene) {
    (scene.hotspots || []).forEach(function (hs) {
      var t = hs.type === "nav" && sceneById[hs.target];
      if (t) {
        var img = new Image();
        img.src = t.preview || t.panorama;
      }
    });
  }

  /* ------------------------------------------------------------
     Sambutan
     ------------------------------------------------------------ */
  function showWelcome(scene) {
    var w = scene.welcome;
    if (!w || sceneEl.is("vr-mode")) return;
    $("welcome-title").textContent = w.judul || scene.nama;
    $("welcome-text").textContent = w.teks || "";
    if (state.welcomeAudio) state.welcomeAudio.destroy();
    state.welcomeAudio = window.TourAudio.mount($("welcome-audio"), {
      src: w.audio, label: "Audio pembuka", unavailableText: w.catatanAudio || "Audio pembuka belum tersedia."
    });
    $("welcome").hidden = false;
  }
  function hideWelcome() {
    $("welcome").hidden = true;
    if (state.welcomeAudio) { state.welcomeAudio.destroy(); state.welcomeAudio = null; }
  }

  /* ------------------------------------------------------------
     Panel informasi koleksi (HTML, untuk layar 2D)
     ------------------------------------------------------------ */
  /** Paragraf datar dari sebuah koleksi (dipakai panel VR & pembaca layar). */
  function flatDesc(k) {
    var list = k.item || k.tokoh;
    if (Array.isArray(list) && list.length) {
      var out = k.intro ? [k.intro] : [];
      list.forEach(function (t) {
        var tahun = t.hidup || t.tahun || "";
        var kepala = t.nama + (tahun ? " (" + tahun + ")" : "") + (t.julukan ? ", " + t.julukan : "") + ".";
        out.push(kepala + " " + (t.ringkas || (Array.isArray(t.deskripsi) ? t.deskripsi[0] : t.deskripsi) || ""));
      });
      return out;
    }
    return Array.isArray(k.deskripsi) ? k.deskripsi : [k.deskripsi || ""];
  }

  function openInfo(id, hs) {
    var k = COLL[id];
    if (!k) return;
    state.opened.add(id);
    if (sceneEl.is("vr-mode")) { openWorldInfo(k, hs); return; }

    hideWelcome();
    if (itemsOf(k).length) { openFigures(id, k); return; }
    showPanel(false);
    var panel = $("info-panel");
    var frame = panel.querySelector(".info-media");
    var img = $("info-img");
    frame.classList.remove("is-broken");
    img.onerror = function () { frame.classList.add("is-broken"); };
    img.alt = k.nama;
    img.src = k.gambar || "";
    if (!k.gambar) frame.classList.add("is-broken");

    var perluCek = !!k.perluCek;
    $("info-flag").hidden = !perluCek;
    $("info-cat").textContent = k.kategori || "Koleksi";
    $("info-title").textContent = k.nama;
    $("info-period").textContent = k.periode || "";
    $("info-period").hidden = !k.periode;
    var desc = $("info-desc");
    desc.innerHTML = "";
    (Array.isArray(k.deskripsi) ? k.deskripsi : [k.deskripsi || ""]).forEach(function (p) {
      var el = document.createElement("p");
      el.textContent = p;
      desc.appendChild(el);
    });
    $("info-note").textContent = perluCek
      ? "Sebagian detail pada keterangan ini masih dicocokkan dengan panel asli di museum."
      : "";

    if (state.infoAudio) state.infoAudio.destroy();
    state.infoAudio = window.TourAudio.mount($("info-audio"), {
      src: k.audio, note: k.catatanAudio, label: "Audio narasi",
      unavailableText: "Narasi audio untuk koleksi ini belum tersedia."
    });

    if (panel.hidden) state.lastFocus = document.activeElement;
    panel.classList.remove("is-closing");
    panel.hidden = false;
    document.body.classList.add("info-open");
    panel.querySelector(".info-scroll").scrollTop = 0;
    $("info-close").focus({ preventScroll: true });
  }

  function closeInfo(immediate) {
    var panel = $("info-panel");
    if (panel.hidden) return;
    if (state.infoAudio) { state.infoAudio.destroy(); state.infoAudio = null; }
    state.figures = null;
    document.body.classList.remove("info-open");
    var done = function () {
      panel.hidden = true;
      panel.classList.remove("is-closing");
      if (state.lastFocus && document.body.contains(state.lastFocus)) {
        try { state.lastFocus.focus({ preventScroll: true }); } catch (e) { /* abaikan */ }
      }
    };
    if (immediate === true) { done(); return; }
    panel.classList.add("is-closing");
    setTimeout(done, 280);
  }

  /* ------------------------------------------------------------
     Papan bertingkat: satu kartu per item (tokoh / mesin / komponen),
     dipilih lewat deretan gambar di bagian atas panel.
     Dipakai oleh koleksi yang punya properti "item".
     Item tanpa foto digambar sebagai plakat katalog (lihat PLAKAT).
     ------------------------------------------------------------ */
  function showPanel(isFigures) {
    $("info-figures").hidden = !isFigures;
    $("info-scroll").hidden = !!isFigures;
    $("info-panel").classList.toggle("is-figures", !!isFigures);
  }

  function esc(v) { return window.Museum ? window.Museum.esc(v) : String(v == null ? "" : v); }

  /** Daftar item sebuah koleksi ("tokoh" tetap didukung demi data lama). */
  function itemsOf(k) {
    var a = k && (k.item || k.tokoh);
    return Array.isArray(a) ? a : [];
  }

  /* --- PLAKAT: gambar pengganti untuk item yang belum punya foto --- */
  var GLYPH = {
    cpu: '<path d="M16 16h16v16H16z"/><path d="M21 21h6v6h-6z"/>' +
         '<path d="M20 12v4M24 12v4M28 12v4M20 32v4M24 32v4M28 32v4"/>' +
         '<path d="M12 20h4M12 24h4M12 28h4M32 20h4M32 24h4M32 28h4"/>',
    card: '<path d="M8 13h26v19H8z"/><path d="M38 9v30"/><path d="M34 15h4M34 21h4"/>' +
          '<path d="M14 18h10v8H14z"/><path d="M13 32v4M17 32v4M23 32v4M27 32v4"/>',
    console: '<path d="M8 23h32v13H8z"/><path d="M19 17h10v6H19z"/>' +
             '<path d="M14 29h5M31 27v4M29 29h4"/>',
    die: '<path d="M12 12h24v24H12z"/><path d="M20 12v24M28 12v24M12 20h24M12 28h24"/>',
    code: '<path d="M18 17l-7 7 7 7"/><path d="M30 17l7 7-7 7"/><path d="M27 13l-6 22"/>',
    typewriter: '<path d="M17 7h14v9H17z"/><path d="M11 19h26l3 13H8z"/>' +
                '<path d="M16 25h2M23 25h2M30 25h2M18 29h12"/>',
    punchcard: '<path d="M11 13h21l5 5v17H11z"/><path d="M32 13v5h5"/>' +
               '<path d="M16 23h3M22 23h3M28 23h3M16 29h3M22 29h3"/>',
    keyboard: '<path d="M7 16h34v16H7z"/><path d="M13 21h2M19 21h2M25 21h2M31 21h2"/>' +
              '<path d="M16 27h16"/>',
    trackball: '<path d="M24 34a9 9 0 1 1 0-18 9 9 0 0 1 0 18z"/><path d="M10 38h28"/>' +
               '<path d="M19 22a7 7 0 0 1 7-3"/>',
    mouse: '<path d="M24 8c6 0 10 4 10 10v12c0 6-4 10-10 10s-10-4-10-10V18c0-6 4-10 10-10z"/>' +
           '<path d="M24 8v9M14 19h20"/>',
    "mouse-optik": '<path d="M24 6c6 0 10 4 10 10v11c0 6-4 10-10 10s-10-4-10-10V16c0-6 4-10 10-10z"/>' +
                   '<path d="M24 6v8M14 17h20"/><path d="M19 42l2-3M24 43v-3M29 42l-2-3"/>',
    tabel: '<path d="M9 11h30v26H9z"/><path d="M9 19h30M9 28h30M24 19v18"/>'
  };

  function plate(t, kelas) {
    var g = GLYPH[t.glyph] || GLYPH.die;
    return '<div class="' + kelas + ' fig-plate" role="img" aria-label="Ilustrasi katalog ' + esc(t.nama) + '">' +
           '<svg class="fig-plate-glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor"' +
           ' stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + g + "</svg>" +
           (t.tahun ? '<span class="fig-plate-year">' + esc(t.tahun) + "</span>" : "") +
           (t.kode ? '<span class="fig-plate-kode">' + esc(t.kode) + "</span>" : "") +
           "</div>";
  }

  /** Gambar utama item: foto bila ada, selain itu plakat katalog. */
  function figureMedia(t, k, kelas) {
    if (!t.foto) return plate(t, kelas);
    var awalan = (k && k.satuan === "tokoh") ? "Potret " : "Foto ";
    return '<div class="' + kelas + ' img-frame">' +
           '<img src="' + esc(t.foto) + '" alt="' + esc(t.alt || (awalan + t.nama)) + '" loading="lazy"></div>';
  }

  /** Pasangan label/nilai di samping judul. Data lama (hidup/asal/bidang) tetap jalan. */
  function metaOf(t) {
    if (Array.isArray(t.meta)) return t.meta;
    var out = [];
    if (t.hidup) out.push({ label: "Hidup", nilai: t.hidup });
    if (t.asal) out.push({ label: "Asal", nilai: t.asal });
    if (t.bidang) out.push({ label: "Bidang", nilai: t.bidang });
    return out;
  }

  /** Baris kredit di bawah foto. Wajib untuk lisensi CC BY / CC BY-SA. */
  function figureKredit(t) {
    if (!t.foto || !t.kredit) return "";
    var isi = esc(t.kredit);
    if (t.kreditUrl) {
      isi = '<a href="' + esc(t.kreditUrl) + '" target="_blank" rel="noopener noreferrer">' + isi + "</a>";
    }
    return '<p class="fig-kredit">' + isi + "</p>";
  }

  /**
   * Tabel perbandingan, seperti yang tercetak pada papan aslinya.
   * Bentuk data: { kolom: ["Aspek", "A", "B"], baris: [["Tahun", "1999", "2001"], ...] }
   * Di layar sempit tiap baris berubah jadi blok bertumpuk, memakai data-label.
   */
  function figureTabel(t) {
    var tb = t.tabel;
    if (!tb || !Array.isArray(tb.kolom) || !Array.isArray(tb.baris)) return "";
    var h = '<section class="fig-tabel">';
    if (tb.judul) h += "<h4>" + esc(tb.judul) + "</h4>";
    h += '<div class="fig-tabel-gulir"><table><thead><tr>';
    tb.kolom.forEach(function (c, i) {
      h += '<th scope="col"' + (i === 0 ? ' class="fig-tabel-aspek"' : "") + ">" + esc(c) + "</th>";
    });
    h += "</tr></thead><tbody>";
    tb.baris.forEach(function (b) {
      h += "<tr>";
      b.forEach(function (sel, i) {
        if (i === 0) h += '<th scope="row">' + esc(sel) + "</th>";
        else h += '<td data-label="' + esc(tb.kolom[i] || "") + '">' + esc(sel) + "</td>";
      });
      h += "</tr>";
    });
    h += "</tbody></table></div></section>";
    return h;
  }

  function figurePane(t, k) {
    var kelas = "fig-pane";
    if (k && k.tata === "lanskap") kelas += " fig-pane-lebar";
    if (k && k.muat === "penuh") kelas += " fig-pane-muat";
    if (t.tabel && !t.foto) kelas += " fig-pane-tabel";
    var h = '<article class="' + kelas + '" id="figpane-' + esc(t.id) + '"' +
            ' role="tabpanel" tabindex="0" aria-labelledby="figtab-' + esc(t.id) + '">';

    h += '<div class="fig-hero">' +
         (t.tabel && !t.foto
           ? ""
           : '<div class="fig-media">' + figureMedia(t, k, "fig-portrait") + figureKredit(t) + "</div>") +
         '<div class="fig-id">' +
         (t.julukan ? '<p class="fig-role">' + esc(t.julukan) + "</p>" : "") +
         "<h3>" + esc(t.nama) + "</h3>" +
         '<dl class="fig-meta">';
    metaOf(t).forEach(function (m) {
      h += "<div><dt>" + esc(m.label) + "</dt><dd>" + esc(m.nilai) + "</dd></div>";
    });
    h += "</dl></div></div>";

    if (t.ringkas) h += '<p class="fig-lead">' + esc(t.ringkas) + "</p>";

    var paras = Array.isArray(t.deskripsi) ? t.deskripsi : (t.deskripsi ? [t.deskripsi] : []);
    if (paras.length) {
      h += '<div class="fig-desc">';
      paras.forEach(function (x) { h += "<p>" + esc(x) + "</p>"; });
      h += "</div>";
    }

    h += figureTabel(t);

    var poin = t.poin || t.kontribusi;
    if (Array.isArray(poin) && poin.length) {
      h += '<section class="fig-contrib"><h4>' + esc(t.judulPoin || t.judulKontribusi || "Kontribusi utama") +
           "</h4><ol>";
      poin.forEach(function (c) {
        h += '<li><span class="fig-year">' + esc(c.tahun || "") + "</span>" +
             "<div><strong>" + esc(c.judul || "") + "</strong>" +
             (c.teks ? "<p>" + esc(c.teks) + "</p>" : "") + "</div></li>";
      });
      h += "</ol></section>";
    }

    if (t.tahukah) {
      h += '<aside class="fig-fact"><p class="fig-fact-label">Tahukah kamu</p><p>' + esc(t.tahukah) + "</p></aside>";
    }

    h += '<div class="fig-audio" id="fig-audio-' + esc(t.id) + '"></div>';

    if (k && k.catatan) h += '<p class="fig-catatan">' + esc(k.catatan) + "</p>";

    if (k && k.gambar) {
      h += '<details class="fig-board"><summary>Lihat foto papan aslinya di museum</summary>' +
           '<div class="fig-board-img img-frame"><img src="' + esc(k.gambar) + '" alt="Foto papan ' +
           esc(k.nama) + ' di Museum Mini FILKOM" loading="lazy"></div></details>';
    }
    h += "</article>";
    return h;
  }

  /** Geser deretan pemilih secukupnya saja (scrollIntoView ikut menggeser panel). */
  function geserTab(el, keAwal) {
    var box = $("fig-tabs");
    if (!el) return;
    if (keAwal) { box.scrollLeft = 0; return; }
    var kiri = el.offsetLeft, kanan = kiri + el.offsetWidth;
    var tampakKiri = box.scrollLeft, tampakKanan = tampakKiri + box.clientWidth;
    var tepi = 40;
    if (kiri < tampakKiri + 8) box.scrollLeft = Math.max(0, kiri - tepi);
    else if (kanan > tampakKanan - 8) box.scrollLeft = kanan - box.clientWidth + tepi;
  }

  function selectFigure(i, moveFocus) {
    var f = state.figures;
    if (!f) return;
    var n = f.item.length;
    f.aktif = (i + n) % n;
    var t = f.item[f.aktif];
    var tabs = $("fig-tabs").querySelectorAll(".fig-tab");

    tabs.forEach(function (b, idx) {
      var on = idx === f.aktif;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    $("fig-scroll").innerHTML = figurePane(t, f.koleksi);
    $("fig-count").textContent = (f.aktif + 1) + " dari " + n + " " + (f.koleksi.satuan || "bagian");

    if (state.infoAudio) state.infoAudio.destroy();
    state.infoAudio = window.TourAudio.mount($("fig-audio-" + t.id), {
      src: t.audio || f.koleksi.audio, note: t.catatanAudio || f.koleksi.catatanAudio,
      label: "Narasi " + t.nama,
      unavailableText: "Narasi audio untuk bagian ini belum tersedia."
    });

    $("fig-scroll").scrollTop = 0;
    geserTab(tabs[f.aktif], f.aktif === 0);
    if (moveFocus && tabs[f.aktif]) tabs[f.aktif].focus({ preventScroll: true });
  }

  function openFigures(id, k) {
    var panel = $("info-panel");
    var item = itemsOf(k);
    showPanel(true);

    $("fig-eyebrow").textContent = [k.kategori || "Koleksi", k.papan].filter(Boolean).join(" · ");
    $("fig-board-title").textContent = k.judulPapan || k.nama;
    $("info-title").textContent = k.nama;   // dipakai aria-labelledby panel
    $("fig-intro").textContent = k.intro || "";
    $("fig-intro").hidden = !k.intro;

    var tabs = $("fig-tabs");
    tabs.classList.toggle("fig-tabs-lebar", k.tata === "lanskap");
    tabs.classList.toggle("fig-tabs-muat", k.muat === "penuh");
    var html = "", grup = null;
    item.forEach(function (t, i) {
      if (t.grup && t.grup !== grup) {
        grup = t.grup;
        html += '<span class="fig-tab-group" role="presentation">' + esc(grup) + "</span>";
      }
      html += '<button class="fig-tab" type="button" role="tab" id="figtab-' + esc(t.id) + '"' +
              ' aria-controls="figpane-' + esc(t.id) + '" aria-selected="' + (i === 0) + '"' +
              ' tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '">' +
              (t.foto
                ? '<span class="fig-tab-img img-frame"><img src="' + esc(t.foto) + '" alt="" loading="lazy"></span>'
                : plate(t, "fig-tab-img")) +
              '<span class="fig-tab-name">' + esc(t.namaPendek || (t.nama || "").split(" ").slice(-1)[0]) + "</span>" +
              "</button>";
    });
    tabs.innerHTML = html;

    state.figures = { koleksi: k, item: item, aktif: 0 };
    selectFigure(0, false);

    if (panel.hidden) state.lastFocus = document.activeElement;
    panel.classList.remove("is-closing");
    panel.hidden = false;
    document.body.classList.add("info-open");
    $("info-close").focus({ preventScroll: true });
  }

  function bindFigures() {
    $("fig-tabs").addEventListener("click", function (e) {
      var b = e.target.closest(".fig-tab");
      if (b) selectFigure(parseInt(b.dataset.i, 10), true);
    });
    $("fig-tabs").addEventListener("keydown", function (e) {
      if (!state.figures) return;
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); selectFigure(state.figures.aktif + d, true); return; }
      if (e.key === "Home") { e.preventDefault(); selectFigure(0, true); }
      if (e.key === "End") { e.preventDefault(); selectFigure(state.figures.item.length - 1, true); }
    });
    $("fig-prev").addEventListener("click", function () { selectFigure(state.figures.aktif - 1, false); });
    $("fig-next").addEventListener("click", function () { selectFigure(state.figures.aktif + 1, false); });
  }

  /* ------------------------------------------------------------
     Panel di dalam dunia 3D (mode VR headset)
     ------------------------------------------------------------ */
  var worldAudio = null;

  function closeWorldPanel() {
    while (worldUI.firstChild) { T.dispose(worldUI.firstChild); worldUI.removeChild(worldUI.firstChild); }
    if (worldAudio) { worldAudio.pause(); worldAudio = null; }
    hotspotRoot.object3D.visible = true;
  }

  function worldButton(parent, label, primary, x, y, onClick) {
    var b = document.createElement("a-entity");
    b.classList.add("clickable");
    b.setAttribute("position", x + " " + y + " 0.02");
    b.setAttribute("geometry", { primitive: "plane", width: 0.9, height: 0.225 });
    b.setAttribute("material", { shader: "flat", transparent: true, alphaTest: 0.02 });
    T.apply(b, T.button(label, primary));
    b.setAttribute("hover-scale", "to: 1.08");
    b.addEventListener("click", onClick);
    parent.appendChild(b);
    return b;
  }

  /** Panel generik di depan pengguna. buttons: [{label, primary, onClick}] */
  function showWorldPanel(content, buttons, yaw) {
    closeWorldPanel();
    hotspotRoot.object3D.visible = false; // hindari klik tembus ke hotspot di belakang panel
    var r = 3;
    var pos = yawPitchToPos(yaw || 0, -4, r);
    var holder = document.createElement("a-entity");
    holder.setAttribute("position", pos.x + " " + pos.y + " " + pos.z);
    holder.setAttribute("rotation", "0 " + (-(yaw || 0)) + " 0");

    var cv = T.panel(content);
    var board = document.createElement("a-entity");
    board.setAttribute("geometry", { primitive: "plane", width: 2.4, height: 1.5 });
    board.setAttribute("material", { shader: "flat", transparent: true, alphaTest: 0.02 });
    T.apply(board, cv);
    holder.appendChild(board);

    var n = buttons.length;
    buttons.forEach(function (b, i) {
      var x = (i - (n - 1) / 2) * 1.0;
      b.el = worldButton(holder, b.label, b.primary, x, -0.95, b.onClick);
    });
    worldUI.appendChild(holder);

    if (content.imageSrc) {
      var img = new Image();
      img.onload = function () {
        content.image = img;
        T.panel(content, cv);
        var mesh = board.getObject3D("mesh");
        if (mesh && mesh.material.map) mesh.material.map.needsUpdate = true;
      };
      img.src = content.imageSrc;
    }
    return holder;
  }

  function currentYaw() {
    var v = new THREE.Vector3();
    sceneEl.camera.getWorldDirection(v);
    return Math.atan2(v.x, -v.z) / DEG;
  }

  function openWorldInfo(k, hs) {
    var yaw = hs ? hs.yaw : currentYaw();
    var btns = [{ label: "Tutup", primary: false, onClick: closeWorldPanel }];
    if (k.audio) {
      btns.unshift({
        label: "Putar narasi", primary: true, onClick: function () {
          var b = btns[0].el;
          if (!worldAudio) {
            worldAudio = new Audio(k.audio);
            worldAudio.addEventListener("ended", function () { setBtn("Putar narasi"); });
            worldAudio.addEventListener("error", function () { setBtn("Narasi tidak tersedia"); worldAudio = null; });
          }
          if (worldAudio.paused) { worldAudio.play().catch(function () {}); setBtn("Jeda narasi"); }
          else { worldAudio.pause(); setBtn("Putar narasi"); }
          function setBtn(t) { T.apply(b, T.button(t, true)); }
        }
      });
    }
    showWorldPanel({
      eyebrow: (k.kategori || "Koleksi") + (k.perluCek ? " · perlu dicek" : ""),
      title: k.nama,
      meta: k.periode,
      body: flatDesc(k),
      imageSrc: k.gambar,
      note: k.audio ? "" : "Narasi audio belum tersedia."
    }, btns, yaw);
  }

  /* ------------------------------------------------------------
     Akhir tur
     ------------------------------------------------------------ */
  function finishTour() {
    closeInfo(true);
    hideWelcome();
    window.TourAudio.stopAll();
    var total = Object.keys(COLL).length;
    var areaTotal = TOUR.scenes.length;

    if (sceneEl.is("vr-mode")) {
      showWorldPanel({
        eyebrow: "Tur selesai",
        title: "Terima kasih telah berkunjung",
        body: ["Anda telah mengunjungi " + state.visited.size + " dari " + areaTotal + " area dan membuka " + state.opened.size + " dari " + total + " informasi koleksi.",
          "Pilih Ulangi Tour, atau keluar dari mode VR untuk kembali ke Beranda dan mencoba AR Mode."]
      }, [
        { label: "Ulangi Tour", primary: true, onClick: restart },
        { label: "Keluar VR", primary: false, onClick: function () { closeWorldPanel(); sceneEl.exitVR(); showEnd(); } }
      ], currentYaw());
      return;
    }
    showEnd();
  }

  function showEnd() {
    var total = Object.keys(COLL).length;
    $("end-stats").innerHTML =
      "<div><strong>" + state.visited.size + "/" + TOUR.scenes.length + "</strong><span>area dikunjungi</span></div>" +
      "<div><strong>" + state.opened.size + "/" + total + "</strong><span>informasi koleksi dibuka</span></div>";
    state.lastFocus = document.activeElement;
    $("end").hidden = false;
    $("btn-restart").focus();
  }

  function hideOverlay(el) {
    return new Promise(function (resolve) {
      if (el.hidden) { resolve(); return; }
      el.classList.add("is-leaving");
      setTimeout(function () { el.hidden = true; el.classList.remove("is-leaving"); resolve(); }, 320);
    });
  }

  function restart() {
    closeWorldPanel();
    hideOverlay($("end"));
    state.visited = new Set();
    state.opened = new Set();
    goTo(TOUR.startScene);
  }

  /* ------------------------------------------------------------
     Kontrol HUD: layar penuh, VR, gyroscope, panduan
     ------------------------------------------------------------ */
  function setupFullscreen() {
    var btn = $("btn-fullscreen");
    var root = document.documentElement;
    var can = document.fullscreenEnabled || document.webkitFullscreenEnabled;
    if (!can) { btn.hidden = true; return; }
    btn.addEventListener("click", function () {
      var fs = document.fullscreenElement || document.webkitFullscreenElement;
      var p;
      try {
        p = fs
          ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
          : (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      } catch (e) { p = Promise.reject(e); }
      if (p && p.catch) p.catch(function () { toast("Mode layar penuh ditolak oleh browser.", true); });
    });
    var sync = function () {
      var on = !!(document.fullscreenElement || document.webkitFullscreenElement);
      btn.setAttribute("aria-pressed", String(on));
      btn.title = on ? "Keluar dari layar penuh" : "Layar penuh";
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
  }

  function setupVR() {
    var btn = $("btn-vr");
    var supported = false;
    if (navigator.xr && navigator.xr.isSessionSupported) {
      navigator.xr.isSessionSupported("immersive-vr").then(function (ok) {
        supported = ok;
        btn.classList.toggle("is-unsupported", !ok);
        if (!ok) btn.title = "Mode VR headset tidak didukung di perangkat/browser ini";
      }).catch(function () { btn.classList.add("is-unsupported"); });
    } else {
      btn.classList.add("is-unsupported");
      btn.title = "Mode VR headset tidak didukung di perangkat/browser ini";
    }
    btn.addEventListener("click", function () {
      if (!supported) {
        toast("Perangkat atau browser ini belum mendukung WebXR VR. Gunakan browser VR headset (mis. Meta Quest Browser) atau Chrome Android dengan cardboard.");
        return;
      }
      sceneEl.enterVR().catch(function (e) {
        console.error(e);
        toast("Gagal masuk mode VR.", true);
      });
    });

    sceneEl.addEventListener("enter-vr", function () {
      if (!sceneEl.is("vr-mode")) return; // abaikan fullscreen biasa
      document.body.classList.add("vr-active");
      closeInfo(true);
      hideWelcome();
      sceneEl.setAttribute("raycaster", "enabled", false);
      gaze.setAttribute("raycaster", "enabled", true);
      gaze.setAttribute("visible", true);
    });
    sceneEl.addEventListener("exit-vr", function () {
      document.body.classList.remove("vr-active");
      closeWorldPanel();
      sceneEl.setAttribute("raycaster", "enabled", true);
      gaze.setAttribute("raycaster", "enabled", false);
      gaze.setAttribute("visible", false);
    });
  }

  function setupGyro() {
    var btn = $("btn-gyro");
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (!touch || typeof window.DeviceOrientationEvent === "undefined") return;
    btn.hidden = false;
    var on = false;
    function set(v) {
      on = v;
      camEl.setAttribute("look-controls", "magicWindowTrackingEnabled", v);
      btn.setAttribute("aria-pressed", String(v));
      btn.title = v ? "Matikan gyroscope" : "Aktifkan gyroscope";
    }
    btn.addEventListener("click", function () {
      if (on) { set(false); toast("Gyroscope dimatikan."); return; }
      var req = window.DeviceOrientationEvent.requestPermission;
      if (typeof req === "function") {
        req.call(window.DeviceOrientationEvent).then(function (res) {
          if (res === "granted") { set(true); toast("Gyroscope aktif. Gerakkan perangkat untuk melihat sekeliling."); }
          else toast("Izin sensor gerak ditolak. Anda tetap bisa menyeret layar.", true);
        }).catch(function () { toast("Izin sensor gerak tidak dapat diminta.", true); });
      } else {
        set(true);
        toast("Gyroscope aktif. Gerakkan perangkat untuk melihat sekeliling.");
      }
    });
  }

  /** Penanda progres bawah: hanya scene dalam jalur yang sedang dijelajahi. */
  var progressFor = null;
  function renderProgress(j) {
    var el = $("hud-progress");
    if (progressFor === j) return;
    progressFor = j;
    el.setAttribute("aria-label", "Progres " + (jalurNama(j) || "tur"));
    el.innerHTML = jalurScenes(j).map(function (s) {
      return '<li data-id="' + s.id + '" title="' + window.Museum.esc(s.nama) + '"><span class="dot"></span><span class="label">' + window.Museum.esc(s.nama) + "</span></li>";
    }).join("");
  }
  function setupProgress() {
    renderProgress((sceneById[TOUR.startScene] || TOUR.scenes[0]).jalur || "utama");
  }

  function setupDebug() {
    if (!DEBUG) return;
    $("debug").hidden = false;
    var out = $("debug-out");
    var v = new THREE.Vector3();
    var last = "";
    (function loop() {
      if (sceneEl.camera) {
        sceneEl.camera.getWorldDirection(v);
        var yaw = Math.atan2(v.x, -v.z) / DEG;
        var pitch = Math.asin(Math.max(-1, Math.min(1, v.y))) / DEG;
        last = "yaw: " + yaw.toFixed(1) + ", pitch: " + pitch.toFixed(1);
        out.textContent = (state.current ? state.current.id + " · " : "") + last;
      }
      requestAnimationFrame(loop);
    })();
    $("debug-copy").addEventListener("click", function () {
      if (navigator.clipboard) navigator.clipboard.writeText(last).then(function () { toast("Disalin: " + last); });
    });
  }

  function setupPointerGuard() {
    var sx = 0, sy = 0;
    var canvas = sceneEl.canvas;
    var down = function (e) {
      var p = e.touches ? e.touches[0] : e;
      sx = p.clientX; sy = p.clientY;
      state.pointerMoved = false;
    };
    var move = function (e) {
      var p = e.touches ? e.touches[0] : e;
      if (!p) return;
      if (Math.abs(p.clientX - sx) + Math.abs(p.clientY - sy) > 8) {
        state.pointerMoved = true;
        hideHint();
      }
    };
    canvas.addEventListener("mousedown", down);
    canvas.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("mousemove", move);
    canvas.addEventListener("touchmove", move, { passive: true });
  }

  var hintTimer;
  function showHint() {
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    $("hud-hint").textContent = touch ? "Geser layar untuk melihat sekeliling" : "Seret dengan mouse untuk melihat sekeliling";
    $("hud-hint").classList.add("is-visible");
    hintTimer = setTimeout(hideHint, 4000);
  }
  function hideHint() {
    clearTimeout(hintTimer);
    $("hud-hint").classList.remove("is-visible");
  }

  /* ------------------------------------------------------------
     Mulai
     ------------------------------------------------------------ */
  function start() {
    var hash = readHash();
    var startId = sceneById[hash.lokasi] ? hash.lokasi : TOUR.startScene;
    var pendingInfo = hash.koleksi && COLL[hash.koleksi] ? hash.koleksi : null;

    setupProgress();
    setupFullscreen();
    setupVR();
    setupGyro();
    setupDebug();
    setupPointerGuard();

    var fontsReady = document.fonts && document.fonts.load
      ? Promise.all([
        document.fonts.load('600 30px "Instrument Sans"'),
        document.fonts.load('700 104px "Fraunces"')
      ]).catch(function () {})
      : Promise.resolve();

    var firstLoad = fontsReady.then(function () { return goTo(startId, { silent: true }); });

    $("btn-start").addEventListener("click", function () {
      hideOverlay($("guide")).then(function () {
        var firstTime = !state.started;
        state.started = true;
        document.body.classList.add("tour-started");
        firstLoad.then(function () {
          if (!firstTime) return;
          if (pendingInfo) {
            var sc = state.current;
            var hs = (sc.hotspots || []).filter(function (h) { return h.koleksi === pendingInfo; })[0];
            openInfo(pendingInfo, hs);
            pendingInfo = null;
          } else {
            showWelcome(state.current);
            showHint();
          }
        });
      });
    });

    $("btn-guide").addEventListener("click", function () {
      closeInfo(true);
      $("guide").hidden = false;
      $("btn-start").textContent = "Lanjutkan Tour";
      $("btn-start").focus();
    });
    $("btn-finish").addEventListener("click", finishTour);
    $("btn-restart").addEventListener("click", restart);
    $("btn-continue").addEventListener("click", function () { hideOverlay($("end")); });
    $("info-close").addEventListener("click", function () { closeInfo(); });
    bindFigures();
    $("welcome-close").addEventListener("click", hideWelcome);

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!$("info-panel").hidden) closeInfo();
      else if (!$("end").hidden) hideOverlay($("end"));
      else if (!$("welcome").hidden) hideWelcome();
    });

    window.addEventListener("hashchange", function () {
      var h = readHash();
      if (h.lokasi && sceneById[h.lokasi] && (!state.current || h.lokasi !== state.current.id)) goTo(h.lokasi);
    });

    $("btn-start").focus();
  }

  function boot() {
    if (!hasWebGL()) {
      $("guide").hidden = true;
      $("fatal").hidden = false;
      return;
    }
    if (!TOUR || !TOUR.scenes || !TOUR.scenes.length) {
      $("guide").hidden = true;
      $("fatal-text").textContent = "Data lokasi tur kosong. Periksa file data/museum-data.js.";
      $("fatal").hidden = false;
      return;
    }
    if (sceneEl.hasLoaded) start();
    else sceneEl.addEventListener("loaded", start);
  }

  boot();
})();

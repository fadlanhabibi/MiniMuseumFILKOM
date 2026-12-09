/* ==========================================================
   PEMINDAI AR: MindAR (image tracking kartu edukasi) + model .glb
   - Kartu & model dibaca dari MUSEUM_DATA.markers (aktif, targetIndex, model).
   - Gambar kartu dikompilasi menjadi public/assets/mindar/targets.mind
     (tools/compile_mindar.py); targetIndex = urutan kartu di file tersebut.
   - Kamera menyala otomatis saat halaman dibuka.
   - ?pratinjau=1 menampilkan model tanpa kamera.
   ========================================================== */
(function () {
  "use strict";

  var DATA = window.MUSEUM_DATA || { markers: [], collections: {} };
  var AR_LIB = "vendor/mindar/mindar-image-aframe.prod.js";
  var TARGETS = "public/assets/mindar/targets.mind";
  var CARD_RATIO = 1680 / 1200; // tinggi : lebar kartu (lebar kartu = 1 unit)
  // model dari Sketchfab/pc-anatomy dikompres dengan meshopt, perlu decoder ini
  var GLTF_SYS = 'gltf-model="meshoptDecoderPath: vendor/ar/meshopt_decoder.js" ';

  var $ = function (id) { return document.getElementById(id); };
  var stage = $("stage");
  var PREVIEW = new URLSearchParams(location.search).get("pratinjau") === "1";

  var markers = (DATA.markers || []).filter(function (m) { return m.aktif && m.targetIndex != null && m.model; });

  var state = { current: null, roots: {}, spin: false };

  /* ---------------- utilitas ---------------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /** Gabungkan penjelasan dari marker dan (bila ada) data koleksi terkait. */
  function info(m) {
    var k = (DATA.collections || {})[m.koleksi] || {};
    var d = m.deskripsi || k.deskripsi || [];
    if (!Array.isArray(d)) d = [d];
    return {
      nama: m.nama || k.nama || m.kode,
      kategori: m.kategori || k.kategori || "",
      periode: m.periode || k.periode || "",
      deskripsi: d.filter(Boolean),
      bagian: m.bagian || k.bagian || [],
      judulBagian: m.judulBagian || k.judulBagian || "Bagian-bagian",
      audio: m.audio || k.audio || null,
      catatanAudio: m.catatanAudio || k.catatanAudio || ""
    };
  }
  function markerById(id) {
    return markers.filter(function (x) { return x.id === id; })[0];
  }
  function setStatus(text, st) {
    $("ar-status-text").textContent = text;
    $("ar-status").setAttribute("data-state", st || "");
  }
  function showMsg(text) {
    var el = $("ar-msg");
    el.textContent = text;
    el.hidden = !text;
  }
  function loading(on, text) {
    $("ar-loading").hidden = !on;
    if (text) $("ar-loading-text").textContent = text;
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Gagal memuat " + src)); };
      document.head.appendChild(s);
    });
  }
  function cameraError(err) {
    var n = err && err.name;
    if (n === "NotAllowedError" || n === "SecurityError") return "Izin kamera ditolak. Izinkan akses kamera melalui ikon kamera atau gembok di address bar, lalu tekan Coba Lagi.";
    if (n === "NotFoundError" || n === "OverconstrainedError") return "Kamera tidak ditemukan pada perangkat ini. Gunakan Lihat Model tanpa Kamera.";
    if (n === "NotReadableError" || n === "AbortError") return "Kamera sedang dipakai aplikasi lain (mis. Zoom atau Meet). Tutup aplikasi tersebut lalu coba lagi.";
    return "Kamera tidak dapat dinyalakan" + (n ? " (" + n + ")" : "") + ".";
  }

  /* ---------------- entity model ---------------- */
  /* Orientasi model terhadap kartu. Di MindAR, kartu berada pada bidang XY dan sumbu +Z
     mengarah keluar dari kartu (ke kamera).
     - tegak : kartu dihadapkan ke kamera (mis. webcam laptop); model berdiri di depan
               bagian bawah kartu dan sedikit dimiringkan ke kamera agar benda pipih (CPU, SSD) tetap terlihat.
     - datar : kartu di atas meja dan HP melihat dari atas; model diputar 90° pada sumbu X
               sehingga berdiri tegak lurus dari permukaan kartu. */
  var ORIENT = {
    tegak: { rotation: "35 0 0", position: "0 " + (-CARD_RATIO * 0.2) + " 0.15" },
    datar: { rotation: "90 0 0", position: "0 0 0" },
    dunia: { rotation: "0 0 0", position: "0 0 0" } // pratinjau tanpa kamera
  };
  state.upright = !(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  function orientFor(preview) {
    return ORIENT[preview ? "dunia" : state.upright ? "tegak" : "datar"];
  }

  function modelHTML(m, preview) {
    var s = m.skala || 1;
    var top = 0.95 * s;
    var o = orientFor(preview);
    return (
      '<a-entity class="orient" rotation="' + o.rotation + '" position="' + o.position + '">' +
      '<a-entity class="model-root" data-id="' + esc(m.id) + '" data-scale="' + s + '" scale="' + s + " " + s + " " + s + '" rotation="0 ' + (m.rotasiY || 0) + ' 0">' +
      '<a-entity gltf-model="url(' + esc(m.model) + ')"></a-entity>' +
      "</a-entity>" +
      // label nama objek melayang di atas model
      '<a-entity class="ar-label" data-id="' + esc(m.id) + '" ar-billboard position="0 ' + (top + 0.22) + ' 0" ' +
      'geometry="primitive: plane; width: 0.54; height: 0.14" material="shader: flat; transparent: true; alphaTest: 0.02; side: double" ' +
      'animation__float="property: position; dir: alternate; loop: true; dur: 1800; easing: easeInOutSine; ' +
      "to: 0 " + (top + 0.28) + ' 0"></a-entity>' +
      "</a-entity>"
    );
  }

  function applyOrient() {
    var o = orientFor(false);
    stage.querySelectorAll("[mindar-image-target] .orient").forEach(function (el) {
      el.setAttribute("rotation", o.rotation);
      el.setAttribute("position", o.position);
    });
    var b = $("tool-orient");
    b.setAttribute("aria-pressed", String(state.upright));
    b.title = state.upright
      ? "Tampilan tegak (kartu dihadapkan ke kamera). Klik untuk tampilan datar."
      : "Tampilan datar (kartu di atas meja). Klik untuk tampilan tegak.";
  }
  $("tool-orient").addEventListener("click", function () {
    state.upright = !state.upright;
    applyOrient();
  });
  function lightsHTML() {
    return '<a-entity light="type: ambient; color: #ffffff; intensity: 1.1"></a-entity>' +
      '<a-entity light="type: directional; color: #fff6e8; intensity: 2" position="1.5 3 2"></a-entity>' +
      '<a-entity light="type: directional; color: #dfe7ff; intensity: 0.6" position="-2 2 -1"></a-entity>';
  }

  /**
   * Skala otomatis: model dari sumber luar (mis. Sketchfab) ukurannya tidak menentu.
   * Bila marker punya `ukuran`, model diskalakan agar dimensi terbesarnya = ukuran,
   * dipusatkan, dan alasnya diletakkan tepat di permukaan marker.
   */
  function fitModel(root, gltf, m) {
    var mesh = gltf.getObject3D("mesh");
    if (!mesh || !m.ukuran) return;
    // Kotak batas dihitung dalam ruang lokal model, bukan ruang dunia: saat model selesai
    // dimuat, matriks kartu MindAR bisa masih kosong (kartu belum terlihat) sehingga
    // matriks dunia tidak dapat dibalik.
    function localMatrix(o) {
      var m = new THREE.Matrix4();
      while (o && o !== gltf.object3D) {
        o.updateMatrix();
        m.premultiply(o.matrix);
        o = o.parent;
      }
      return m;
    }
    var box = new THREE.Box3();
    mesh.traverse(function (o) {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      box.union(o.geometry.boundingBox.clone().applyMatrix4(localMatrix(o)));
    });
    if (box.isEmpty()) return;
    var size = box.getSize(new THREE.Vector3());
    var center = box.getCenter(new THREE.Vector3());
    var f = m.ukuran / Math.max(size.x, size.y, size.z);
    gltf.object3D.scale.setScalar(f);
    gltf.object3D.position.set(-center.x * f, -box.min.y * f, -center.z * f);
    // pindahkan label nama ke atas puncak model
    var label = root.parentNode.querySelector(".ar-label");
    if (label) {
      var top = size.y * f * (m.skala || 1);
      label.setAttribute("position", "0 " + (top + 0.2) + " 0");
      label.setAttribute("animation__float", "to", "0 " + (top + 0.26) + " 0");
    }
  }

  /** `redup` (0 sampai 1) pada marker menggelapkan warna model yang terlalu terang. */
  function dimModel(gltf, m) {
    var mesh = gltf.getObject3D("mesh");
    if (!mesh || !m.redup) return;
    var done = []; // satu material bisa dipakai beberapa mesh
    mesh.traverse(function (o) {
      if (!o.isMesh || !o.material || done.indexOf(o.material) !== -1) return;
      done.push(o.material);
      o.material.color.multiplyScalar(m.redup);
    });
  }

  /** Bila file model tidak ada, tampilkan papan keterangan 3D sebagai gantinya. */
  function modelMissing(root, m) {
    m._modelError = true;
    var note = document.createElement("a-entity");
    note.setAttribute("position", "0 0.45 0");
    note.setAttribute("ar-billboard", "");
    note.setAttribute("geometry", "primitive: plane; width: 1.1; height: 0.55");
    note.setAttribute("material", "shader: flat; color: #191816; opacity: 0.85; transparent: true; side: double");
    root.parentNode.appendChild(note);
    var cv = document.createElement("canvas");
    cv.width = 880; cv.height = 440;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = "#191816"; ctx.fillRect(0, 0, 880, 440);
    ctx.strokeStyle = "#b8955f"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 872, 432);
    ctx.textAlign = "center"; ctx.fillStyle = "#f3ede2";
    ctx.font = "600 52px Georgia, serif"; ctx.fillText("Model 3D belum tersedia", 440, 150);
    ctx.fillStyle = "#b9b0a2"; ctx.font = "34px 'Segoe UI', sans-serif";
    ctx.fillText("Simpan file model di:", 440, 240);
    ctx.fillStyle = "#b8955f"; ctx.font = "600 30px Consolas, monospace";
    ctx.fillText(m.model, 440, 300);
    function set() {
      var mesh = note.getObject3D("mesh");
      if (!mesh) return false;
      var tex = new THREE.CanvasTexture(cv);
      if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
      mesh.material.map = tex; mesh.material.color.set("#ffffff"); mesh.material.needsUpdate = true;
      return true;
    }
    if (!set()) note.addEventListener("loaded", set, { once: true });
    if (cardFor === m.id) { cardFor = null; showCard(m, false); }
  }

  function bindModels() {
    stage.querySelectorAll(".model-root").forEach(function (root) {
      var id = root.getAttribute("data-id");
      var m = markerById(id);
      state.roots[id] = root;
      var gltf = root.firstElementChild;
      gltf.addEventListener("model-loaded", function () { dimModel(gltf, m); fitModel(root, gltf, m); });
      gltf.addEventListener("model-error", function () {
        console.error("[AR] model gagal dimuat:", m.model);
        modelMissing(root, m);
      });
    });
  }

  var cardFor = null;
  var player = null; // pemutar narasi kartu yang sedang tampil
  function showCard(m, dim) {
    var card = $("ar-card");
    if (cardFor !== m.id) {
      cardFor = m.id;
      var i = info(m);
      // ganti kartu: hentikan narasi sebelumnya, pasang pemutar baru (tidak diputar otomatis)
      if (player) player.destroy();
      player = window.TourAudio.mount($("ar-audio"), {
        src: i.audio, note: i.catatanAudio, label: "Audio narasi",
        unavailableText: "Narasi audio untuk kartu ini belum tersedia."
      });
      $("ar-card-code").textContent = (i.kategori || m.kode) + (m.contoh === false ? "" : " · model contoh");
      $("ar-card-title").textContent = i.nama;
      $("ar-card-meta").textContent = i.periode + (m._modelError ? " · model 3D belum tersedia" : "");
      $("ar-card-lead").textContent = i.deskripsi[0] || "Penjelasan objek belum tersedia.";
      var rest = $("ar-card-desc");
      rest.innerHTML = "";
      i.deskripsi.slice(1).forEach(function (t) {
        var p = document.createElement("p");
        p.textContent = t;
        rest.appendChild(p);
      });
      $("ar-parts").innerHTML = i.bagian.map(function (b) {
        return "<li><strong>" + esc(b.nama) + "</strong>" + esc(b.teks) + "</li>";
      }).join("");
      $("ar-parts-title").hidden = !i.bagian.length;
      $("ar-parts-title").textContent = i.judulBagian;
      var note = $("ar-card-note");
      note.innerHTML = "";
      if (m._modelError) {
        var w = document.createElement("strong");
        w.className = "ar-warn";
        w.textContent = "File model 3D belum tersedia (" + m.model + "). ";
        note.appendChild(w);
      }
      if (m.contoh !== false) note.appendChild(document.createTextNode("Konten contoh, belum merupakan data koleksi museum FILKOM yang terverifikasi. "));
      if (m.kredit) {
        if (m.kreditUrl) {
          var a = document.createElement("a");
          a.href = m.kreditUrl; a.target = "_blank"; a.rel = "noopener";
          a.textContent = m.kredit;
          note.appendChild(a);
        } else note.appendChild(document.createTextNode(m.kredit));
      }
      var hasMore = i.deskripsi.length > 1 || i.bagian.length > 0 || !!m.kredit || !!m._modelError;
      $("ar-toggle").hidden = !hasMore;
      setExpanded(false);
    }
    card.hidden = false;
    card.classList.toggle("is-dim", !!dim);
  }
  function setExpanded(on) {
    $("ar-more").hidden = !on;
    $("ar-card").classList.toggle("is-expanded", on);
    $("ar-toggle").setAttribute("aria-expanded", String(on));
    $("ar-toggle").textContent = on ? "Tutup penjelasan" : "Baca selengkapnya";
    if (!on) $("ar-card").scrollTop = 0;
  }
  $("ar-toggle").addEventListener("click", function () {
    setExpanded($("ar-more").hidden);
  });

  /* ---------------- label 3D di atas model ---------------- */
  if (window.AFRAME && !AFRAME.components["ar-billboard"]) {
    AFRAME.registerComponent("ar-billboard", {
      init: function () { this.v = new THREE.Vector3(); },
      tick: function () {
        var cam = this.el.sceneEl.camera;
        if (!cam) return;
        cam.getWorldPosition(this.v);
        this.el.object3D.lookAt(this.v);
      }
    });
  }

  function labelCanvas(m) {
    var i = info(m);
    var c = document.createElement("canvas");
    c.width = 768;
    c.height = 200;
    var ctx = c.getContext("2d");
    var r = 40, w = c.width - 8, h = c.height - 8;
    ctx.beginPath();
    ctx.moveTo(4 + r, 4);
    ctx.arcTo(4 + w, 4, 4 + w, 4 + h, r);
    ctx.arcTo(4 + w, 4 + h, 4, 4 + h, r);
    ctx.arcTo(4, 4 + h, 4, 4, r);
    ctx.arcTo(4, 4, 4 + w, 4, r);
    ctx.closePath();
    ctx.fillStyle = "rgba(25,24,22,0.86)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(184,149,95,0.9)";
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#b8955f";
    ctx.font = '600 34px "Segoe UI", system-ui, sans-serif';
    ctx.fillText((i.kategori || "Koleksi").toUpperCase(), c.width / 2, 72);
    ctx.fillStyle = "#f3ede2";
    ctx.font = '600 64px Georgia, serif';
    ctx.fillText(i.nama, c.width / 2, 150);
    return c;
  }

  /** Pasang label sebagai CanvasTexture (tanpa cache tekstur A-Frame). */
  function applyLabels() {
    stage.querySelectorAll(".ar-label").forEach(function (el) {
      var m = markers.filter(function (x) { return x.id === el.getAttribute("data-id"); })[0] || markers[0];
      var cv = labelCanvas(m);
      function set() {
        var mesh = el.getObject3D("mesh");
        if (!mesh) return false;
        var tex = new THREE.CanvasTexture(cv);
        if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
        mesh.material.map = tex;
        mesh.material.needsUpdate = true;
        return true;
      }
      if (!set()) el.addEventListener("loaded", set, { once: true });
    });
  }

  /* ---------------- kontrol model ---------------- */
  function currentRoot() {
    return state.current ? state.roots[state.current.id] : null;
  }
  function applySpin() {
    Object.keys(state.roots).forEach(function (id) {
      var r = state.roots[id];
      if (state.spin) {
        var y = r.object3D.rotation.y * 180 / Math.PI;
        r.setAttribute("animation__spin", { property: "rotation", from: "0 " + y + " 0", to: "0 " + (y + 360) + " 0", dur: 9000, loop: true, easing: "linear" });
      } else {
        r.removeAttribute("animation__spin");
      }
    });
    $("tool-spin").setAttribute("aria-pressed", String(state.spin));
  }
  function scaleBy(f) {
    var r = currentRoot();
    if (!r) return;
    var base = parseFloat(r.getAttribute("data-scale")) || 1;
    var s = Math.min(base * 4, Math.max(base * 0.25, r.object3D.scale.x * f));
    r.object3D.scale.set(s, s, s);
  }
  function resetModel() {
    var r = currentRoot();
    if (!r) return;
    var base = parseFloat(r.getAttribute("data-scale")) || 1;
    r.object3D.scale.set(base, base, base);
    state.spin = false;
    applySpin();
    r.object3D.rotation.set(0, (state.current.rotasiY || 0) * Math.PI / 180, 0);
    var pv = $("preview-root");
    if (pv) pv.object3D.rotation.set(0, 0, 0);
  }
  $("tool-spin").addEventListener("click", function () { state.spin = !state.spin; applySpin(); });
  $("tool-bigger").addEventListener("click", function () { scaleBy(1.2); });
  $("tool-smaller").addEventListener("click", function () { scaleBy(1 / 1.2); });
  $("tool-reset").addEventListener("click", resetModel);

  /* ---------------- pemilihan kamera ----------------
     Laptop sering punya kamera IR (Windows Hello) dan kamera virtual (OBS dll.)
     yang tidak cocok untuk AR. Kamera asli dipilih otomatis, dan pengguna bisa
     memilih manual bila ada lebih dari satu. */
  var CAM_KEY = "museum-ar-camera";
  var BAD_CAM = /\bIR\b|infra|virtual|obs|snap camera|manycam|xsplit|droidcam/i;
  var BACK_CAM = /back|rear|belakang|environment|trás/i;
  var camSelect = $("cam-select");

  function storedCam() {
    try { return localStorage.getItem(CAM_KEY) || ""; } catch (e) { return ""; }
  }
  function pickCamera(cams) {
    var saved = storedCam();
    if (saved && cams.some(function (c) { return c.deviceId === saved; })) return saved;
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var good = cams.filter(function (c) { return !BAD_CAM.test(c.label); });
    var pool = good.length ? good : cams;
    if (touch) {
      var back = pool.filter(function (c) { return BACK_CAM.test(c.label); });
      if (back.length) return back[back.length - 1].deviceId;
    }
    return pool.length ? pool[0].deviceId : "";
  }
  function listCameras() {
    return navigator.mediaDevices.enumerateDevices().then(function (all) {
      return all.filter(function (d) { return d.kind === "videoinput" && d.deviceId; });
    });
  }
  function fillCameraSelect(cams) {
    var labelled = cams.filter(function (c) { return c.label; });
    if (labelled.length < 2) { $("ar-camsel").hidden = true; return; }
    var chosen = pickCamera(labelled);
    camSelect.innerHTML = labelled.map(function (c) {
      var note = BAD_CAM.test(c.label) ? " (tidak disarankan)" : "";
      return '<option value="' + esc(c.deviceId) + '"' + (c.deviceId === chosen ? " selected" : "") + ">" + esc(c.label + note) + "</option>";
    }).join("");
    $("ar-camsel").hidden = false;
  }
  camSelect.addEventListener("change", function () {
    try { localStorage.setItem(CAM_KEY, camSelect.value); } catch (e) { /* abaikan */ }
  });
  // bila izin kamera sudah pernah diberikan, nama kamera bisa langsung ditampilkan
  if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
    listCameras().then(fillCameraSelect).catch(function () {});
  }

  /* ---------------- MODE AR (kamera) ---------------- */
  /** Layar awal hanya ditampilkan bila kamera gagal dinyalakan. */
  function showIntroError(msg) {
    loading(false);
    $("ar-intro").hidden = false;
    showMsg(msg);
    setStatus("Kamera belum aktif", "error");
  }

  /* Kamera dinyalakan otomatis saat halaman dibuka (browser tetap meminta izin
     pada kunjungan pertama). */
  function startAR() {
    showMsg("");
    if (!markers.length) {
      showIntroError("Data kartu belum termuat. Tekan Ctrl+F5 untuk memuat ulang halaman tanpa cache.");
      return;
    }
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showIntroError(window.isSecureContext
        ? "Browser ini tidak mendukung akses kamera. Gunakan versi terbaru Chrome, Edge, Firefox, atau Safari."
        : "Kamera hanya dapat digunakan melalui HTTPS atau localhost. Jalankan website lewat server lokal atau hosting HTTPS.");
      return;
    }
    var btn = $("btn-camera");
    btn.disabled = true;
    $("ar-intro").hidden = true;
    loading(true, "Menyalakan kamera… izinkan akses kamera bila diminta browser");
    setStatus("Meminta izin kamera…", "searching");

    // cek izin dulu agar pesan kesalahan jelas, pilih kamera yang tepat,
    // lalu lepaskan kamera agar bisa dipakai MindAR
    var deviceId = "";
    var lib = loadScript(AR_LIB);
    lib.catch(function () {}); // ditangani di rantai di bawah
    navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      .then(function (s) {
        s.getTracks().forEach(function (t) { t.stop(); });
        return listCameras();
      })
      .then(function (cams) {
        fillCameraSelect(cams);
        deviceId = ($("ar-camsel").hidden ? "" : camSelect.value) || pickCamera(cams);
        var cam = cams.filter(function (c) { return c.deviceId === deviceId; })[0];
        console.info("[AR] kamera dipakai:", cam ? cam.label : "(bawaan browser)");
        loading(true, "Menyiapkan pemindai kartu…");
        setStatus("Menyiapkan AR…", "searching");
        return lib;
      })
      .then(function () { buildARScene(deviceId); })
      .catch(function (err) {
        console.warn("[AR]", err);
        btn.disabled = false;
        btn.textContent = "Coba Lagi";
        showIntroError(err && err.name ? cameraError(err) : "Pustaka AR gagal dimuat. Muat ulang halaman lalu coba lagi.");
      });
  }

  /* MindAR selalu meminta kamera dengan facingMode "environment". Di laptop yang punya
     kamera IR atau kamera virtual, kamera yang dipilih di atas dipaksa lewat deviceId. */
  function forceCamera(deviceId) {
    if (!deviceId || navigator.mediaDevices._museumPatched) return;
    var orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = function (c) {
      if (c && c.video) {
        c = { audio: false, video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } } };
      }
      return orig(c);
    };
    navigator.mediaDevices._museumPatched = true;
  }

  function buildARScene(deviceId) {
    forceCamera(deviceId);
    var targetHTML = markers.map(function (m) {
      return '<a-entity mindar-image-target="targetIndex: ' + m.targetIndex + '" data-id="' + esc(m.id) + '">' +
        modelHTML(m) + "</a-entity>";
    }).join("");

    stage.innerHTML =
      '<a-scene embedded vr-mode-ui="enabled: false" xr-mode-ui="enabled: false" loading-screen="enabled: false" ' +
      'device-orientation-permission-ui="enabled: false" ' + GLTF_SYS + 'color-space="sRGB" ' +
      'renderer="antialias: true; alpha: true; colorManagement: true" ' +
      'mindar-image="imageTargetSrc: ' + TARGETS + '; maxTrack: 1; uiLoading: no; uiScanning: no; uiError: no; ' +
      // filter: nilai kecil = model lebih stabil (tidak bergetar) tetapi sedikit lebih lambat mengikuti kartu
      'filterMinCF: 0.0001; filterBeta: 0.001; warmupTolerance: 3; missTolerance: 8">' +
      lightsHTML() + targetHTML +
      '<a-camera position="0 0 0" look-controls="enabled: false" wasd-controls="enabled: false"></a-camera></a-scene>';

    bindModels();
    applyLabels();
    applyOrient();

    var visible = {};
    stage.querySelectorAll("[mindar-image-target]").forEach(function (el) {
      var m = markerById(el.getAttribute("data-id"));
      el.addEventListener("targetFound", function () {
        visible[m.id] = true;
        state.current = m;
        $("ar-aim").classList.add("is-found");
        $("ar-tip").hidden = true;
        setStatus("Terdeteksi: " + info(m).nama, "found");
        showCard(m, false);
      });
      el.addEventListener("targetLost", function () {
        delete visible[m.id];
        if (Object.keys(visible).length) return;
        $("ar-aim").classList.remove("is-found");
        setStatus("Mencari kartu…", "searching");
        $("ar-card").classList.add("is-dim");
      });
    });

    var scene = stage.querySelector("a-scene");
    var ready = false;
    scene.addEventListener("arReady", function () {
      ready = true;
      loading(false);
      $("ar-aim").hidden = false;
      setStatus("Mencari kartu…", "searching");
      // tampilkan tips bila belum ada kartu terdeteksi setelah beberapa detik
      setTimeout(function () {
        if (!state.current) $("ar-tip").hidden = false;
      }, 8000);
    });
    scene.addEventListener("arError", function () {
      loading(false);
      $("ar-aim").hidden = true;
      $("ar-intro").hidden = false;
      $("btn-camera").disabled = false;
      $("btn-camera").textContent = "Muat Ulang";
      $("btn-camera").setAttribute("data-reload", "1");
      showMsg("Kamera tidak dapat digunakan oleh pemindai AR. Muat ulang halaman, pastikan kamera tidak dipakai aplikasi lain, lalu coba lagi.");
      setStatus("Kamera bermasalah", "error");
    });
    // memuat data kartu dan model pertama kali bisa memakan waktu beberapa detik
    setTimeout(function () {
      if (!ready) loading(true, "Memuat data kartu… pastikan izin kamera diberikan");
    }, 8000);
  }

  /* ---------------- MODE PRATINJAU (tanpa kamera) ---------------- */
  function startPreview() {
    document.body.classList.add("is-preview");
    $("ar-intro").hidden = true;
    // ?pratinjau=1&marker=cpu memilih kartu tertentu; bawaan kartu pertama
    var m = markerById(new URLSearchParams(location.search).get("marker")) || markers[0];
    if (!m) { setStatus("Belum ada kartu aktif", "error"); return; }
    state.current = m;
    setStatus("Pratinjau tanpa kamera · seret untuk memutar", "found");

    stage.innerHTML =
      '<a-scene embedded vr-mode-ui="enabled: false" xr-mode-ui="enabled: false" loading-screen="enabled: false" ' +
      'device-orientation-permission-ui="enabled: false" ' + GLTF_SYS + 'renderer="antialias: true; alpha: true; colorManagement: true">' +
      lightsHTML() +
      '<a-entity id="preview-root" position="0 0 0">' +
      '<a-plane rotation="-90 0 0" width="1" height="' + CARD_RATIO + '" material="src: url(' + esc(m.gambar) + '); shader: flat"></a-plane>' +
      modelHTML(m, true) +
      "</a-entity>" +
      '<a-entity camera look-controls="enabled: false" wasd-controls="enabled: false" position="0 1.05 2.1" rotation="-26 0 0"></a-entity>' +
      "</a-scene>";
    bindModels();
    applyLabels();
    showCard(m, false);

    // seret untuk memutar
    var root = $("preview-root");
    var drag = null;
    function down(e) {
      var p = e.touches ? e.touches[0] : e;
      drag = { x: p.clientX, y: p.clientY, ry: root.object3D.rotation.y, rx: root.object3D.rotation.x };
    }
    function move(e) {
      if (!drag) return;
      var p = e.touches ? e.touches[0] : e;
      root.object3D.rotation.y = drag.ry + (p.clientX - drag.x) * 0.01;
      root.object3D.rotation.x = Math.max(-0.5, Math.min(0.6, drag.rx + (p.clientY - drag.y) * 0.005));
    }
    function up() { drag = null; }
    stage.addEventListener("mousedown", down);
    stage.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("mousemove", move);
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("mouseup", up);
    window.addEventListener("touchend", up);
  }

  /* ---------------- mulai ---------------- */
  $("btn-camera").addEventListener("click", function () {
    // setelah MindAR aktif, kamera hanya bisa dipulihkan dengan memuat ulang halaman
    if (this.getAttribute("data-reload")) location.reload();
    else startAR();
  });
  if (PREVIEW) startPreview();
  else startAR();
})();

/* Daftar Barcode: katalog kartu edukasi dari data/museum-data.js */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var M = window.Museum;
    var data = M.data;
    var markers = data.markers || [];
    var list = document.getElementById("cards");
    var empty = document.getElementById("empty");

    document.getElementById("count-badge").textContent = markers.length + " kartu";

    function shortDesc(k) {
      var d = Array.isArray(k.deskripsi) ? k.deskripsi[0] : k.deskripsi;
      return d || "Deskripsi belum tersedia.";
    }
    /** Info kartu: data di marker diutamakan, lalu data koleksi terkait. */
    function cardInfo(m) {
      var k = data.collections[m.koleksi] || {};
      return {
        nama: m.nama || k.nama || m.kode,
        kategori: m.kategori || k.kategori || "",
        deskripsi: m.deskripsi || k.deskripsi
      };
    }

    list.innerHTML = markers.map(function (m) {
      var k = cardInfo(m);
      var status = m.aktif
        ? '<span class="badge badge-ok">Aktif untuk AR</span>'
        : '<span class="badge badge-sample">Contoh · belum aktif</span>';
      var dl = m.fileUnduh
        ? '<a class="btn btn-primary btn-sm" href="' + M.esc(m.fileUnduh) + '" download>Unduh</a>'
        : '<button class="btn btn-primary btn-sm" type="button" disabled title="File marker final belum tersedia">Unduh belum tersedia</button>';
      return (
        '<li class="mcard" data-id="' + M.esc(m.id) + '" data-search="' + M.esc((k.nama + " " + m.kode + " " + (k.kategori || "")).toLowerCase()) + '">' +
        '<button type="button" class="mcard-media img-frame" data-act="preview" aria-label="Pratinjau kartu ' + M.esc(k.nama) + '">' +
        '<img src="' + M.esc(m.gambar) + '" alt="Marker ' + M.esc(k.nama) + '" loading="lazy"></button>' +
        '<div class="mcard-body">' +
        '<div class="mcard-top"><span class="mcard-code">' + M.esc(m.kode) + "</span>" + status + "</div>" +
        "<h3>" + M.esc(k.nama) + "</h3>" +
        "<p>" + M.esc(shortDesc(k)) + "</p>" +
        '<div class="mcard-actions">' + dl +
        (m.aktif && m.pola && m.model
          ? '<a class="btn btn-ghost btn-sm" href="ar-scan.html">Pindai di AR</a>' +
            '<a class="btn btn-ghost btn-sm" href="ar-scan.html?pratinjau=1&amp;marker=' + encodeURIComponent(m.id) + '">Lihat 3D</a>'
          : "") +
        '<button class="btn btn-ghost btn-sm" type="button" data-act="print">Cetak</button></div>' +
        "</div></li>"
      );
    }).join("");
    M.guardImages(list);

    /* ---- pencarian ---- */
    document.getElementById("search").addEventListener("input", function (e) {
      var q = e.target.value.trim().toLowerCase();
      var shown = 0;
      list.querySelectorAll(".mcard").forEach(function (li) {
        var ok = !q || li.getAttribute("data-search").indexOf(q) !== -1;
        li.hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown !== 0;
    });

    /* ---- cetak ---- */
    function printCards(id) {
      list.querySelectorAll(".mcard").forEach(function (li) {
        li.classList.toggle("print-skip", !!id && li.getAttribute("data-id") !== id);
      });
      window.print();
    }
    window.addEventListener("afterprint", function () {
      list.querySelectorAll(".print-skip").forEach(function (li) { li.classList.remove("print-skip"); });
    });
    document.getElementById("print-all").addEventListener("click", function () { printCards(null); });

    /* ---- pratinjau ---- */
    var dlg = document.getElementById("preview");
    function openPreview(id) {
      var m = markers.filter(function (x) { return x.id === id; })[0];
      var k = cardInfo(m);
      document.getElementById("preview-code").textContent = m.kode;
      document.getElementById("preview-title").textContent = k.nama;
      var img = document.getElementById("preview-img");
      img.closest(".img-frame").classList.remove("is-broken");
      img.onerror = function () { img.closest(".img-frame").classList.add("is-broken"); };
      img.src = m.gambar;
      img.alt = "Marker " + k.nama;
      document.getElementById("preview-desc").textContent = m.aktif
        ? "Kartu ini sudah dapat dipindai di AR Mode."
        : "Marker contoh, belum dapat dipindai. Akan diganti dengan marker final pada tahap berikutnya.";
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    }
    document.getElementById("preview-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

    list.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-act]");
      if (!btn) return;
      var id = btn.closest(".mcard").getAttribute("data-id");
      if (btn.getAttribute("data-act") === "preview") openPreview(id);
      if (btn.getAttribute("data-act") === "print") printCards(id);
    });
  });
})();

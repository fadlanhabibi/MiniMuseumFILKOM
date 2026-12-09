/* AR Mode: daftar kartu dari data/museum-data.js.
   Pemindaian sungguhan ada di ar-scan.html (MindAR). */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var M = window.Museum;
    var data = M.data;
    var list = document.getElementById("sample-cards");
    var markers = (data.markers || []).filter(function (m) { return m.aktif; });

    list.innerHTML = markers.map(function (m) {
      var k = data.collections[m.koleksi] || {};
      var nama = m.nama || k.nama || m.kode;
      var aktif = m.aktif && m.targetIndex != null && m.model;
      var href = aktif ? "ar-scan.html" : "daftar-barcode.html";
      return (
        '<li><a class="sample-card' + (aktif ? " is-active" : "") + '" href="' + href + '">' +
        '<div class="img-frame sample-img"><img src="' + M.esc(m.gambar) + '" alt="Marker ' + M.esc(nama) + '" loading="lazy"></div>' +
        '<span class="sample-code">' + M.esc(m.kode) + "</span>" +
        '<span class="sample-name">' + M.esc(nama) + "</span>" +
        (aktif ? '<span class="badge badge-ok">Aktif · pindai sekarang</span>' : '<span class="badge badge-sample">Contoh · belum aktif</span>') +
        "</a></li>"
      );
    }).join("");
    M.guardImages(list);
  });
})();

/* Landing page: daftar koleksi dibangun dari data/museum-data.js */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var M = window.Museum;
    var data = M.data;

    var team = document.querySelector("[data-team]");
    if (team) team.textContent = data.site.tim;

    var grid = document.getElementById("koleksi-grid");
    if (!grid) return;
    var ids = Object.keys(data.collections || {});
    if (!ids.length) {
      grid.innerHTML = '<li class="empty">Belum ada data koleksi.</li>';
      return;
    }
    grid.innerHTML = ids.map(function (id) {
      var k = data.collections[id];
      var scene = M.sceneOfCollection(id);
      var href = scene ? "vr-tour.html#lokasi=" + encodeURIComponent(scene.id) + "&koleksi=" + encodeURIComponent(id) : "vr-tour.html";
      return (
        '<li class="koleksi reveal">' +
        '<a href="' + href + '">' +
        '<div class="img-frame koleksi-img"><img src="' + M.esc(k.gambar) + '" alt="' + M.esc(k.nama) + '" loading="lazy"></div>' +
        '<div class="koleksi-body">' +
        '<p class="koleksi-meta">' + M.esc(k.kategori || "Koleksi") + "</p>" +
        "<h3>" + M.esc(k.nama) + "</h3>" +
        '<p class="koleksi-period">' + M.esc(k.periode || "") + "</p>" +
        '<p class="koleksi-loc">' + (scene ? "Lihat di " + M.esc(scene.nama) : "Belum ditempatkan di tur") + ' <span data-icon="arrow"></span></p>' +
        "</div></a></li>"
      );
    }).join("");
    M.fillIcons(grid);
    M.guardImages(grid);
    requestAnimationFrame(function () {
      grid.querySelectorAll(".reveal").forEach(function (el, i) {
        setTimeout(function () { el.classList.add("is-visible"); }, 60 * i);
      });
    });
  });
})();

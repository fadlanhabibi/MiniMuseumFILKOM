/* ==========================================================
   COMMON: navbar, footer, animasi muncul, helper bersama.
   Dipakai oleh semua halaman (kecuali isi VR Tour).
   ========================================================== */
(function () {
  "use strict";

  var DATA = window.MUSEUM_DATA || { site: {}, collections: {}, markers: [], tour: { scenes: [] } };
  var SITE = DATA.site || {};

  var ICONS = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    vr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>',
    ar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M12 7l4.5 2.5v5L12 17l-4.5-2.5v-5z"/><path d="M12 12l4.5-2.5M12 12v5M12 12L7.5 9.5"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><rect x="8" y="7" width="8" height="8"/><path d="M8 18h8"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  var BRAND_MARK =
    '<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true">' +
    '<rect x="0.75" y="0.75" width="38.5" height="38.5" rx="19.25" fill="none" stroke="currentColor" stroke-opacity=".35"/>' +
    '<path d="M10 16 20 9l10 7" fill="none" stroke="#b8955f" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M13 17v10M18 17v10M22 17v10M27 17v10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M10.5 30h19" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  var NAV_ITEMS = [
    { id: "beranda", label: "Beranda", href: "index.html" },
    { id: "vr", label: "VR Tour", href: "vr-tour.html" },
    { id: "ar", label: "AR Mode", href: "ar-mode.html" },
    { id: "barcode", label: "Daftar Barcode", href: "daftar-barcode.html" },
    { id: "tentang", label: "Tentang Museum", href: "index.html#tentang" }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function brandHTML() {
    return (
      '<a class="brand" href="index.html" aria-label="Beranda ' + esc(SITE.nama) + '">' + BRAND_MARK +
      '<span class="brand-text"><strong>Museum Virtual</strong><span>Sejarah Komputer FILKOM</span></span></a>'
    );
  }

  function renderNav() {
    var host = document.querySelector("[data-site-nav]");
    if (!host) return;
    var current = host.getAttribute("data-current");
    var links = NAV_ITEMS.map(function (it) {
      var cur = it.id === current ? ' aria-current="page"' : "";
      return '<li><a href="' + it.href + '"' + cur + ">" + it.label + "</a></li>";
    }).join("");
    host.className = "site-nav" + (host.hasAttribute("data-on-dark") ? " on-dark" : "");
    host.innerHTML =
      '<div class="wrap">' + brandHTML() +
      '<button class="nav-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="nav-links"><span></span></button>' +
      '<ul class="nav-links" id="nav-links">' + links + "</ul></div>";

    var toggle = host.querySelector(".nav-toggle");
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    });
    host.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    var onScroll = function () { host.classList.toggle("is-scrolled", window.scrollY > 24); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function renderFooter() {
    var host = document.querySelector("[data-site-footer]");
    if (!host) return;
    host.className = "site-footer";
    var anggota = (SITE.anggota || []).map(function (a) { return "<li>" + esc(a.nama) + "</li>"; }).join("");
    host.innerHTML =
      '<div class="wrap"><div class="footer-grid">' +
      "<div>" + brandHTML() +
      "<p>" + esc(SITE.nama) + ", prototype museum virtual berbasis WebXR untuk mata kuliah " + esc(SITE.mataKuliah) +
      ", " + esc(SITE.institusi) + ".</p></div>" +
      '<div><h3>Navigasi</h3><ul>' +
      NAV_ITEMS.map(function (it) { return '<li><a href="' + it.href + '">' + it.label + "</a></li>"; }).join("") +
      "</ul></div>" +
      "<div><h3>" + esc(SITE.tim) + "</h3><ul>" + anggota + "</ul></div>" +
      "</div>" +
      '<div class="footer-bottom"><span>© ' + esc(SITE.tahun) + " " + esc(SITE.tim) + " · FILKOM Universitas Brawijaya</span>" +
      "<span>Foto 360° diambil langsung di Museum Mini FILKOM UB.</span></div></div>";
  }

  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  }

  /** Gambar yang gagal dimuat diberi tanda, tampilan diganti teks. */
  function guardImages(root) {
    (root || document).querySelectorAll(".img-frame img").forEach(function (img) {
      var mark = function () { img.closest(".img-frame").classList.add("is-broken"); };
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) mark();
      else img.addEventListener("error", mark, { once: true });
    });
  }

  /** Cari lokasi tur yang memuat koleksi tertentu. */
  function sceneOfCollection(id) {
    var scenes = (DATA.tour && DATA.tour.scenes) || [];
    for (var i = 0; i < scenes.length; i++) {
      var hs = scenes[i].hotspots || [];
      for (var j = 0; j < hs.length; j++) if (hs[j].type === "info" && hs[j].koleksi === id) return scenes[i];
    }
    return null;
  }

  /** <span data-icon="arrow"></span> → diisi SVG dari ICONS. */
  function fillIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach(function (el) {
      var svg = ICONS[el.getAttribute("data-icon")];
      if (svg && !el.firstChild) { el.innerHTML = svg; el.setAttribute("aria-hidden", "true"); el.classList.add("icon"); }
    });
  }

  window.Museum = {
    data: DATA,
    icons: ICONS,
    fillIcons: fillIcons,
    esc: esc,
    guardImages: guardImages,
    sceneOfCollection: sceneOfCollection
  };

  document.addEventListener("DOMContentLoaded", function () {
    renderNav();
    renderFooter();
    fillIcons();
    initReveal();
    guardImages();
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = SITE.tahun; });
  });
})();

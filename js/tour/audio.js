/* ==========================================================
   AUDIO NARASI
   - Tidak pernah diputar otomatis; hanya lewat tombol pengguna.
   - Bila path kosong / file gagal dimuat, kontrol TIDAK ditampilkan,
     diganti status "narasi belum tersedia".
   - Hanya satu audio yang berbunyi pada satu waktu.
   ========================================================== */
(function () {
  "use strict";

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>'
  };

  var active = null; // pemutar yang sedang mounted & berbunyi

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function esc(s) {
    return window.Museum ? window.Museum.esc(s) : String(s);
  }

  function renderUnavailable(host, reason, note) {
    host.innerHTML =
      '<div class="audio" data-state="unavailable">' +
      '<div class="audio-off">' + ICON.off + "<span>" + esc(reason) + "</span></div>" +
      (note ? '<p class="audio-note">' + esc(note) + "</p>" : "") +
      "</div>";
  }

  /**
   * Pasang pemutar ke dalam elemen host.
   * @param {HTMLElement} host
   * @param {{src: string|null, note?: string, label?: string, unavailableText?: string}} opts
   * @returns {{destroy: Function, stop: Function, toggle: Function, state: Function}}
   */
  function mount(host, opts) {
    opts = opts || {};
    var label = opts.label || "Audio narasi";
    if (!opts.src) {
      renderUnavailable(host, opts.unavailableText || "Narasi audio belum tersedia.", opts.note);
      return { destroy: function () { host.innerHTML = ""; }, stop: function () {}, toggle: function () { return false; }, state: function () { return "unavailable"; } };
    }

    host.innerHTML =
      '<div class="audio" data-state="checking">' +
      '<div class="audio-head"><strong>' + esc(label) + '</strong><span class="audio-status" aria-live="polite">Memeriksa file…</span></div>' +
      '<div class="audio-ctrl">' +
      '<button type="button" class="is-primary" data-act="play" disabled>' + ICON.play + "Putar</button>" +
      '<button type="button" data-act="pause" disabled>' + ICON.pause + "Jeda</button>" +
      '<button type="button" data-act="stop" disabled>' + ICON.stop + "Berhenti</button>" +
      "</div>" +
      '<div class="audio-track"><span class="audio-cur">0:00</span><div class="audio-bar" role="progressbar" aria-label="Posisi audio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div><span class="audio-dur">0:00</span></div>' +
      (opts.note ? '<p class="audio-note">' + esc(opts.note) + "</p>" : "") +
      "</div>";

    var box = host.querySelector(".audio");
    var status = box.querySelector(".audio-status");
    var bPlay = box.querySelector('[data-act="play"]');
    var bPause = box.querySelector('[data-act="pause"]');
    var bStop = box.querySelector('[data-act="stop"]');
    var bar = box.querySelector(".audio-bar");
    var fill = bar.querySelector("span");
    var cur = box.querySelector(".audio-cur");
    var dur = box.querySelector(".audio-dur");

    var audio = new Audio();
    audio.preload = "metadata";
    var ready = false;
    var api;

    function setState(s, text) {
      box.setAttribute("data-state", s);
      status.textContent = text;
      bPlay.disabled = !ready || s === "playing";
      bPause.disabled = s !== "playing";
      bStop.disabled = !ready || (s !== "playing" && s !== "paused");
    }
    function progress() {
      var p = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      fill.style.width = p + "%";
      bar.setAttribute("aria-valuenow", String(Math.round(p)));
      cur.textContent = fmt(audio.currentTime);
    }

    audio.addEventListener("loadedmetadata", function () {
      ready = true;
      dur.textContent = fmt(audio.duration);
      setState("ready", "Siap diputar");
    });
    audio.addEventListener("error", function () {
      if (active === api) active = null;
      renderUnavailable(host, "File narasi tidak dapat dimuat. Narasi belum tersedia.", opts.note);
    });
    audio.addEventListener("timeupdate", progress);
    audio.addEventListener("play", function () { setState("playing", "Sedang diputar"); });
    audio.addEventListener("pause", function () {
      if (audio.currentTime > 0 && !audio.ended) setState("paused", "Dijeda");
    });
    audio.addEventListener("ended", function () {
      audio.currentTime = 0;
      progress();
      setState("ready", "Selesai diputar");
    });

    function stop() {
      audio.pause();
      if (ready) audio.currentTime = 0;
      progress();
      if (ready) setState("ready", "Dihentikan");
    }
    function play() {
      if (!ready) return;
      if (active && active !== api) active.stop();
      active = api;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { setState("ready", "Tidak dapat memutar audio"); });
    }

    bPlay.addEventListener("click", play);
    bPause.addEventListener("click", function () { audio.pause(); });
    bStop.addEventListener("click", stop);

    audio.src = opts.src;

    api = {
      stop: stop,
      toggle: function () {
        if (!ready) return false;
        if (audio.paused) play(); else audio.pause();
        return !audio.paused;
      },
      state: function () { return ready ? (audio.paused ? "ready" : "playing") : "checking"; },
      destroy: function () {
        audio.pause();
        audio.removeAttribute("src");
        try { audio.load(); } catch (e) { /* abaikan */ }
        if (active === api) active = null;
        host.innerHTML = "";
      }
    };
    return api;
  }

  function stopAll() {
    if (active) active.stop();
  }

  window.TourAudio = { mount: mount, stopAll: stopAll };
})();

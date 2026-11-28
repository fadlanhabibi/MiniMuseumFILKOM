/* ==========================================================
   TEXTURES: ikon hotspot & panel VR digambar dengan <canvas>,
   sehingga tidak bergantung pada file gambar tambahan.
   ========================================================== */
(function () {
  "use strict";

  var C = {
    ink: "#1d1b18",
    glass: "rgba(22,21,19,0.78)",
    ivory: "#f3ede2",
    surface: "#fbf8f2",
    bronze: "#b8955f",
    bronzeDark: "#85643a",
    muted: "#6b6358",
    line: "#ddd2bf"
  };
  var SANS = '"Instrument Sans", "Segoe UI", system-ui, sans-serif';
  var SERIF = '"Fraunces", Georgia, serif';

  function canvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fitText(ctx, text, maxW, size, weight, family) {
    var s = size;
    do {
      ctx.font = weight + " " + s + "px " + family;
      if (ctx.measureText(text).width <= maxW) break;
      s -= 2;
    } while (s > 14);
    if (ctx.measureText(text).width > maxW) {
      while (text.length > 3 && ctx.measureText(text + "…").width > maxW) text = text.slice(0, -1);
      text += "…";
    }
    return text;
  }

  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/);
    var lines = [];
    var line = "";
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        lines.push(line);
        line = w;
      } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  /* ---- label pil di bawah ikon ---- */
  function drawLabel(ctx, W, y, text, dark) {
    if (!text) return;
    var t = fitText(ctx, text, W - 60, 30, 600, SANS);
    var tw = ctx.measureText(t).width;
    var pw = tw + 44;
    roundRect(ctx, (W - pw) / 2, y, pw, 54, 27);
    ctx.fillStyle = dark ? C.glass : "rgba(251,248,242,0.94)";
    ctx.fill();
    ctx.fillStyle = dark ? C.ivory : C.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t, W / 2, y + 28);
  }

  /** Ikon navigasi (panah). Ukuran kanvas 512x384. */
  function navIcon(label) {
    var W = 512, H = 384, c = canvas(W, H), ctx = c.getContext("2d");
    var cx = W / 2, cy = 120, r = 92;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = C.glass;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = C.ivory;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 14, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(184,149,95,0.8)";
    ctx.stroke();
    // panah ganda (chevron)
    ctx.strokeStyle = C.ivory;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    [[-6, 1], [30, 0.55]].forEach(function (p) {
      ctx.globalAlpha = p[1];
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy + 22 - p[0]);
      ctx.lineTo(cx, cy - 18 - p[0]);
      ctx.lineTo(cx + 40, cy + 22 - p[0]);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    drawLabel(ctx, W, 240, label, true);
    return c;
  }

  /** Ikon informasi (i). */
  function infoIcon(label) {
    var W = 512, H = 384, c = canvas(W, H), ctx = c.getContext("2d");
    var cx = W / 2, cy = 120, r = 78;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(184,149,95,0.45)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = C.surface;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = C.bronze;
    ctx.stroke();
    ctx.fillStyle = C.bronzeDark;
    ctx.font = "700 104px " + SERIF;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("i", cx, cy + 6);
    drawLabel(ctx, W, 228, label, false);
    return c;
  }

  /** Ikon akhir tur (bendera). */
  function finishIcon(label) {
    var W = 512, H = 384, c = canvas(W, H), ctx = c.getContext("2d");
    var cx = W / 2, cy = 120, r = 88;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = C.bronzeDark;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = C.ivory;
    ctx.stroke();
    ctx.strokeStyle = C.ivory;
    ctx.fillStyle = C.ivory;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy + 46);
    ctx.lineTo(cx - 30, cy - 46);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 46);
    ctx.lineTo(cx + 40, cy - 26);
    ctx.lineTo(cx - 26, cy - 4);
    ctx.closePath();
    ctx.fill();
    drawLabel(ctx, W, 236, label, true);
    return c;
  }

  /** Tombol untuk panel VR. */
  function button(label, primary) {
    var W = 512, H = 128, c = canvas(W, H), ctx = c.getContext("2d");
    roundRect(ctx, 4, 4, W - 8, H - 8, 60);
    ctx.fillStyle = primary ? C.ink : C.surface;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = primary ? C.ink : C.line;
    ctx.stroke();
    ctx.fillStyle = primary ? C.ivory : C.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var t = fitText(ctx, label, W - 60, 48, 600, SANS);
    ctx.fillText(t, W / 2, H / 2 + 2);
    return c;
  }

  /**
   * Panel informasi untuk mode VR headset (HTML tidak terlihat di headset).
   * opts: { eyebrow, title, meta, body: [paragraf], image: HTMLImageElement|null, note }
   */
  function panel(opts, target) {
    var W = 1280, H = 800;
    var c = target || canvas(W, H);
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    roundRect(ctx, 0, 0, W, H, 40);
    ctx.fillStyle = C.surface;
    ctx.fill();

    var textX = 60, textW = W - 120;
    if (opts.image) {
      var iw = 520, ih = 390;
      ctx.save();
      roundRect(ctx, 50, 60, iw, ih, 24);
      ctx.clip();
      var img = opts.image, s = Math.max(iw / img.width, ih / img.height);
      ctx.drawImage(img, 50 + (iw - img.width * s) / 2, 60 + (ih - img.height * s) / 2, img.width * s, img.height * s);
      ctx.restore();
      textX = 50 + iw + 50;
      textW = W - textX - 60;
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    var y = 104;
    if (opts.eyebrow) {
      ctx.fillStyle = C.bronzeDark;
      ctx.font = "600 26px " + SANS;
      ctx.fillText(opts.eyebrow.toUpperCase(), textX, y);
      y += 58;
    }
    ctx.fillStyle = C.ink;
    ctx.font = "500 56px " + SERIF;
    wrap(ctx, opts.title || "", textW).slice(0, 2).forEach(function (l) {
      ctx.fillText(l, textX, y);
      y += 64;
    });
    if (opts.meta) {
      ctx.fillStyle = C.muted;
      ctx.font = "400 28px " + SANS;
      ctx.fillText(opts.meta, textX, y + 4);
      y += 50;
    }
    ctx.fillStyle = "#3f3a33";
    ctx.font = "400 30px " + SANS;
    var lines = [];
    (opts.body || []).forEach(function (p, i) {
      if (i) lines.push("");
      lines = lines.concat(wrap(ctx, p, textW));
    });
    var maxLines = Math.floor((H - 150 - y) / 42);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] += " …";
    }
    lines.forEach(function (l) {
      ctx.fillText(l, textX, y + 20);
      y += 42;
    });
    if (opts.note) {
      ctx.fillStyle = C.bronzeDark;
      ctx.font = "600 24px " + SANS;
      ctx.fillText(opts.note, 60, H - 40);
    }
    return c;
  }

  /**
   * Pasang canvas sebagai tekstur pada entity A-Frame.
   * Sengaja TIDAK memakai `material.src`, karena cache tekstur A-Frame
   * menganggap semua <canvas> tanpa id sebagai sumber yang sama.
   */
  function apply(el, cv) {
    function set() {
      var mesh = el.getObject3D("mesh");
      if (!mesh) return false;
      var old = mesh.material.map;
      var tex = new THREE.CanvasTexture(cv);
      if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
      if (old && old !== tex) old.dispose();
      return true;
    }
    if (!set()) el.addEventListener("loaded", set, { once: true });
  }

  /** Lepaskan tekstur canvas saat entity dihapus (hemat memori GPU). */
  function dispose(root) {
    root.object3D.traverse(function (o) {
      if (o.material && o.material.map && o.material.map.isCanvasTexture) o.material.map.dispose();
    });
  }

  window.TourTextures = {
    apply: apply,
    dispose: dispose,
    navIcon: navIcon,
    infoIcon: infoIcon,
    finishIcon: finishIcon,
    button: button,
    panel: panel
  };
})();

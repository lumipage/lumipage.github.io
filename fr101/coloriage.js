/* FR-101 : coloriage. Touche une couleur, puis une zone du dessin. Rien n'est envoyé ni enregistré.
   Lettres « bulles » (majuscule et minuscule, tirées du modèle Marelle) et dessins du livre (images au trait, models/coloriage/). */
(function () {
  "use strict";
  function $(q) { return document.querySelector(q); }
  var COLORS = ["#E03131", "#F08C00", "#FCC419", "#2F9E44", "#1C7ED6", "#7048E8", "#E64980", "#8B5A2B", "#868E96", "#FFFFFF"];
  var NAMES = ["rouge", "orange", "jaune", "vert", "bleu", "violet", "rose", "marron", "gris", "gomme"];
  var canvas = $("#paint"), ctx = canvas.getContext("2d", { willReadFrequently: true });
  var M = null, color = COLORS[3], img = null, labels = null, W = 0, H = 0, items = [], cur = 0;
  var IMAGES = (window.COLORIAGES || []);

  // palette
  var pal = $("#palette");
  COLORS.forEach(function (c, i) {
    var b = document.createElement("button"); b.type = "button"; b.className = "swatch"; b.style.background = c; b.setAttribute("aria-label", NAMES[i]);
    if (i === 3) b.setAttribute("aria-pressed", "true"); else b.setAttribute("aria-pressed", "false");
    if (c === "#FFFFFF") b.textContent = "⌫";
    b.addEventListener("click", function () { color = c; Array.prototype.forEach.call(pal.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); });
    pal.appendChild(b);
  });

  function size() {
    var r = canvas.parentNode.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.round(r.width * dpr); H = Math.round(r.width * 0.75 * dpr);
    canvas.width = W; canvas.height = H; canvas.style.height = (r.width * 0.75) + "px";
  }

  // dessine l'élément courant en noir sur blanc, puis repère les zones à colorier
  function show() {
    size();
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    var it = items[cur];
    if (it.type === "letter") drawLetters(it.keys); else if (img) ctx.drawImage(img.el, img.x, img.y, img.w, img.h);
    var data = ctx.getImageData(0, 0, W, H).data, n = W * H;
    labels = new Int32Array(n); var lab = 0, stack = new Int32Array(n);
    for (var i = 0; i < n; i++) {
      if (labels[i] || dark(data, i)) { if (dark(data, i)) labels[i] = -1; continue; }
      lab++; var sp = 0; stack[sp++] = i; labels[i] = lab;
      while (sp) {
        var p = stack[--sp], x = p % W;
        var nb = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W];
        for (var k = 0; k < 4; k++) { var q = nb[k]; if (q < 0 || q >= n || labels[q]) continue; if (dark(data, q)) { labels[q] = -1; continue; } labels[q] = lab; stack[sp++] = q; }
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll("#chips button"), function (b) { b.setAttribute("aria-current", +b.dataset.i === cur ? "true" : "false"); });
  }
  function dark(d, i) { return d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 3 * 150; }

  function drawLetters(keys) {
    // place les signes côte à côte, dans le cadre, puis trace les traits en « bulle » (trait épais noir, intérieur blanc)
    var x = 0, all = [];
    keys.forEach(function (k, i) { var g = M.glyphs[k]; if (i) x += 500; g.strokes.forEach(function (s) { all.push(s.map(function (q) { return [q[0] + x, q[1]]; })); }); x += g.adv; });
    var xs = [], ys = []; all.forEach(function (s) { s.forEach(function (q) { xs.push(q[0]); ys.push(q[1]); }); });
    var pad = M.thickness * 3, x0 = Math.min.apply(null, xs) - pad, x1 = Math.max.apply(null, xs) + pad, y0 = Math.min.apply(null, ys) - pad, y1 = Math.max.apply(null, ys) + pad;
    var sc = Math.min(W / (x1 - x0), H / (y1 - y0)) * 0.92, ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2;
    function P(q) { return [ox + (q[0] - x0) * sc, oy + (y1 - q[1]) * sc]; }
    function path() { ctx.beginPath(); all.forEach(function (s) { var a = P(s[0]); ctx.moveTo(a[0], a[1]); if (s.length === 1) ctx.lineTo(a[0] + 0.1, a[1]); s.forEach(function (q) { var b = P(q); ctx.lineTo(b[0], b[1]); }); }); }
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    var w = M.thickness * 3.4 * sc;
    path(); ctx.strokeStyle = "#111"; ctx.lineWidth = w; ctx.stroke();
    path(); ctx.strokeStyle = "#fff"; ctx.lineWidth = w - Math.max(4, w * 0.16); ctx.stroke();
  }

  function fill(e) {
    var r = canvas.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * H);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    var i = y * W + x, lab = labels[i];
    if (lab <= 0) { // touché sur un trait : on prend la zone la plus proche
      for (var rad = 1; rad < 12 && lab <= 0; rad++) for (var dy = -rad; dy <= rad && lab <= 0; dy++) for (var dx = -rad; dx <= rad; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && labels[yy * W + xx] > 0) { lab = labels[yy * W + xx]; break; } }
      if (lab <= 0) return;
    }
    var im = ctx.getImageData(0, 0, W, H), d = im.data, c = parseInt(color.slice(1), 16), R = c >> 16, G = (c >> 8) & 255, B = c & 255;
    for (var k = 0, n = W * H; k < n; k++) if (labels[k] === lab) { d[k * 4] = R; d[k * 4 + 1] = G; d[k * 4 + 2] = B; }
    ctx.putImageData(im, 0, 0);
  }
  canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); fill(e); });
  $("#clear").addEventListener("click", function () { load(cur); });
  window.addEventListener("resize", function () { /* on garde le coloriage en cours : rien à faire */ });

  function load(i) {
    cur = i; var it = items[i];
    if (location.hash !== "#" + it.key) history.replaceState(null, "", "#" + it.key);
    if (it.type === "letter") { show(); return; }
    var el = new Image();
    el.onload = function () { size(); var s = Math.min(W / el.width, H / el.height) * 0.96; img = { el: el, w: el.width * s, h: el.height * s, x: (W - el.width * s) / 2, y: (H - el.height * s) / 2 }; show(); };
    el.src = "../../models/coloriage/" + it.file;
  }

  fetch("../../models/fr.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) {
    M = m;
    IMAGES.forEach(function (f) { items.push({ type: "image", key: f.key, file: f.file, label: f.label }); });
    "abcdefghijklmnopqrstuvwxyz".split("").forEach(function (c) { items.push({ type: "letter", key: c, keys: [c.toUpperCase(), c], label: c.toUpperCase() + " " + c }); });
    var box = $("#chips");
    items.forEach(function (it, i) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.i = i; b.textContent = it.label; b.className = it.type === "image" ? "word" : "pair";
      b.setAttribute("aria-label", it.type === "image" ? "Dessin : " + it.label : "Lettres " + it.label);
      b.addEventListener("click", function () { load(+this.dataset.i); }); box.appendChild(b);
    });
    var h = decodeURIComponent(location.hash.slice(1)), start = 0;
    items.forEach(function (it, i) { if (it.key === h) start = i; });
    $("#loading").hidden = true; $("#app").hidden = false; load(start);
  }).catch(function () { $("#loading").hidden = true; $("#soon").hidden = false; });
})();

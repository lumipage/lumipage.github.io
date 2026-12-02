/* FR-101 : une page par section du livre (échauffement, lettres, liaisons, majuscules, chiffres, mots).
   Même moteur que app.js ; rien n'est envoyé ni enregistré. */
(function () {
  "use strict";
  var LANG = document.documentElement.lang || "fr";
  var SEC = document.body.getAttribute("data-section");
  var T = window.I18N[LANG] || window.I18N.fr;
  var S = (window.SECTIONS[LANG] || window.SECTIONS.fr);
  var CFG = S.parts[SEC];
  function tr(k, v) { var s = T[k] || S[k] || k; if (v) Object.keys(v).forEach(function (x) { s = s.replace("{" + x + "}", v[x]); }); return s; }
  function $(q) { return document.querySelector(q); }
  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (e) { e.textContent = tr(e.getAttribute("data-t")); });
  $("#sec-title").textContent = CFG.title; $("#sec-hint").textContent = CFG.hint;
  document.title = CFG.title;

  var M = null, items = [], cur = 0, slow = false, run = 0;
  var W = 2000, TOP = 1550, BOT = -850, H = TOP - BOT, u = 1;
  var svg = $("#stage-svg"), canvas = $("#pad"), stage = $("#stage");

  function smooth(p) {
    if (p.length === 1) return "M" + p[0][0] + " " + p[0][1];
    var d = "M" + p[0][0] + " " + p[0][1];
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += " C" + c1[0].toFixed(1) + " " + c1[1].toFixed(1) + " " + c2[0].toFixed(1) + " " + c2[1].toFixed(1) + " " + p2[0] + " " + p2[1];
    }
    return d;
  }

  function seyes(g, x0, x1) {
    var xh = M.xHeight;
    for (var k = -3; k <= 3; k++) {
      var y = k * xh; if (y > TOP || y < BOT) continue;
      el("line", { x1: x0, x2: x1, y1: y, y2: y, "class": k === 0 ? "main" : "" }, g);
    }
    el("line", { x1: x0 + 40 * u, x2: x0 + 40 * u, y1: BOT, y2: TOP, "class": "marg" }, g);
  }

  // majuscule et minuscule ensemble (B b) : les deux signes côte à côte, tracés l'un après l'autre
  function combine(keys) {
    var x = 0, parts = [], strokes = [], nums = [];
    keys.forEach(function (k, i) {
      var g = M.glyphs[k]; if (!g) return;
      if (i) x += 380 * u;
      parts.push({ d: g.outline, dx: x });
      g.strokes.forEach(function (s, j) { strokes.push(s.map(function (q) { return [q[0] + x, q[1]]; })); nums.push(j + 1); });  // chaque signe repart à 1, comme le livre
      x += g.adv;
    });
    return { parts: parts, adv: x, strokes: strokes, nums: nums };
  }
  function draw(it) {
    var my = ++run, G = it.pair ? combine(it.pair) : M.glyphs[it.key];
    if (G.outline) G = { parts: [{ d: G.outline, dx: 0 }], adv: G.adv, strokes: G.strokes };
    svg.innerHTML = "";
    svg.style.setProperty("--u", u);
    var VW = Math.max(W, G.adv + 900 * u), ox = -(VW - G.adv) / 2;
    svg.setAttribute("viewBox", ox + " " + (-TOP) + " " + VW + " " + H);
    svg.setAttribute("aria-label", it.label);
    var root = el("g", { transform: "scale(1,-1)" }, svg);
    seyes(el("g", { "class": "seyes" }, root), ox, ox + VW);
    var inkG;
    if (G.parts) {
      var id = "clip" + my, cp = el("clipPath", { id: id }, el("defs", {}, root));
      G.parts.forEach(function (pt) {
        el("path", { d: pt.d, transform: "translate(" + pt.dx + ",0)" }, cp);
        el("path", { d: pt.d, "class": "ghost", transform: "translate(" + pt.dx + ",0)" }, root);
      });
      inkG = el("g", { "clip-path": "url(#" + id + ")", "class": "inkg" }, root);
    } else {
      // échauffement : pas de lettre, le modèle est le trajet en pointillés
      G.strokes.forEach(function (s) { el("path", { d: smooth(s), "class": "dots", "stroke-width": M.thickness * 0.9 }, root); });
      inkG = el("g", { "class": "inkg" }, root);
    }
    var marks = el("g", { "class": "marks" }, root);
    var th = M.thickness * (G.parts ? 1.6 : 0.9);
    var paths = G.strokes.map(function (s) {
      var p = el("path", { d: smooth(s), "class": "ink", "stroke-width": th }, inkG);
      var len = s.length > 1 ? p.getTotalLength() : 0;
      p.style.strokeDasharray = len + " " + (len + 10); p.style.strokeDashoffset = len;
      if (s.length === 1) { p.remove(); p = el("circle", { cx: s[0][0], cy: s[0][1], r: 0, fill: "#1E3A8A" }, inkG); }
      return { el: p, len: len, pts: s };
    });
    var seenStarts = [];
    G.strokes.forEach(function (s, i) {
      var a = s[0], b = s[Math.min(s.length - 1, 3)] || a;
      if (s.length > 1) {
        var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 210 * u, x = a[0] + Math.cos(ang) * L, y = a[1] + Math.sin(ang) * L;
        var hx = Math.cos(ang), hy = Math.sin(ang), px = -hy, py = hx;
        el("path", { d: "M" + (a[0] + hx * 95 * u) + " " + (a[1] + hy * 95 * u) + " L" + x + " " + y + " M" + (x - (hx * 55 - px * 45) * u) + " " + (y - (hy * 55 - py * 45) * u) + " L" + x + " " + y + " L" + (x - (hx * 55 + px * 45) * u) + " " + (y - (hy * 55 + py * 45) * u), "class": "arrow" }, marks);
      }
      if (s.length === 1) a = [a[0] - 250 * u, a[1]];
      // deux traits qui partent du même point (5) : la pastille suivante se met juste à droite, comme dans le livre
      for (var gd = 0; gd < 4 && seenStarts.some(function (q) { return Math.abs(q[0] - a[0]) < 110 * u && Math.abs(q[1] - a[1]) < 110 * u; }); gd++) a = [a[0] + 130 * u, a[1]];
      seenStarts.push(a);
      el("circle", { cx: a[0], cy: a[1], r: 62 * u, "class": "startdot" }, marks);
      el("text", { x: a[0], y: -a[1], transform: "scale(1,-1)", "class": "startnum", "font-size": 80 * u }, marks).textContent = G.nums ? G.nums[i] : i + 1;
    });
    var tip = el("circle", { r: th * 0.55, "class": "tip", cx: -9999, cy: -9999 }, root);
    $("#big").textContent = it.short;

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var speed = (slow ? 380 : 800) * u * (G.parts ? 1 : 1.6);
    var i = 0;
    function next() {
      if (my !== run) return;
      if (i >= paths.length) { tip.setAttribute("cx", -9999); return; }
      var P = paths[i++];
      if (P.len === 0) { P.el.setAttribute("r", th * 0.75); setTimeout(next, 350); return; }
      if (reduce) { P.el.style.strokeDashoffset = 0; next(); return; }
      var t0 = null, dur = P.len / speed * 1000;
      function step(ts) {
        if (my !== run) return;
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur), l = P.len * k, pt = P.el.getPointAtLength(l);
        P.el.style.strokeDashoffset = P.len - l;
        tip.setAttribute("cx", pt.x); tip.setAttribute("cy", pt.y);
        if (k < 1) requestAnimationFrame(step); else setTimeout(next, 380);
      }
      requestAnimationFrame(step);
    }
    setTimeout(next, 600);
    clearPad();
    Array.prototype.forEach.call(document.querySelectorAll(".chips button"), function (b) { b.setAttribute("aria-current", +b.dataset.i === cur ? "true" : "false"); });
  }

  var ctx2 = canvas.getContext("2d"), drawing = false, last = null;
  function fit() { var r = stage.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; canvas.width = r.width * dpr; canvas.height = r.height * dpr; ctx2.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function clearPad() { ctx2.clearRect(0, 0, canvas.width, canvas.height); }
  function pos(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  canvas.addEventListener("pointerdown", function (e) { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener("pointermove", function (e) {
    if (!drawing) return; var p = pos(e), r = stage.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    ctx2.strokeStyle = "#1E3A8A"; ctx2.lineCap = "round"; ctx2.lineJoin = "round"; ctx2.lineWidth = r.width / (vb && vb.width || W) * M.thickness * 1.3;
    ctx2.beginPath(); ctx2.moveTo(last[0], last[1]); ctx2.lineTo(p[0], p[1]); ctx2.stroke(); last = p; e.preventDefault();
  });
  ["pointerup", "pointercancel"].forEach(function (t) { canvas.addEventListener(t, function () { drawing = false; }); });
  $("#turn").addEventListener("click", function () {
    var on = this.getAttribute("aria-pressed") !== "true";
    this.setAttribute("aria-pressed", on); stage.classList.toggle("draw", on); $("#erase").hidden = !on;
    if (on) { fit(); run++; var tp = svg.querySelector(".tip"); if (tp) tp.setAttribute("cx", -9999); } else draw(items[cur]);
  });
  $("#erase").addEventListener("click", clearPad);
  window.addEventListener("resize", function () { if (stage.classList.contains("draw")) fit(); });
  $("#replay").addEventListener("click", function () { draw(items[cur]); });
  $("#slow").addEventListener("click", function () { slow = !slow; this.setAttribute("aria-pressed", slow); draw(items[cur]); });
  $("#prev").addEventListener("click", function () { cur = (cur + items.length - 1) % items.length; go(); });
  $("#next").addEventListener("click", function () { cur = (cur + 1) % items.length; go(); });
  function go() {
    var h = "#" + encodeURIComponent(items[cur].key);
    if (location.hash !== h) history.replaceState(null, "", h);
    if ($("#turn").getAttribute("aria-pressed") === "true") $("#turn").click();
    draw(items[cur]);
  }

  // liens vers les autres sections, dans l'ordre du livre
  (function () {
    var nav = $("#parts");
    S.order.forEach(function (k) {
      var a = document.createElement("a"); a.href = "../" + k + "/"; a.textContent = S.parts[k].title;
      if (k === SEC) a.setAttribute("aria-current", "page");
      nav.appendChild(a);
    });
  })();

  fetch("../../models/" + CFG.model + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) {
    M = m;
    u = M.unitsPerEm / 1000;
    var hi = -1e9, lo = 1e9;
    var keys = CFG.items || Object.keys(M.glyphs);
    keys.forEach(function (k) { var G = M.glyphs[k]; if (!G) return; G.strokes.forEach(function (st) { st.forEach(function (q) { hi = Math.max(hi, q[1]); lo = Math.min(lo, q[1]); }); }); });
    // même cadre pour toute la section : la réglure ne saute pas d'un mot à l'autre
    TOP = Math.max(hi, 2 * M.xHeight) + M.thickness * 1.5; BOT = Math.min(lo, -M.xHeight) - M.thickness * 1.5; H = TOP - BOT; W = 2000 * u;
    var box = $("#chips");
    keys.forEach(function (k, idx) {
      if (!M.glyphs[k]) return;
      var it = { key: k, short: CFG.short ? CFG.short(k) : k, label: (CFG.label ? CFG.label(k) : k) };
      if (CFG.pairs) { var U = k.toUpperCase(), l = k.toLowerCase(); if (M.glyphs[U] && M.glyphs[l] && U !== l) { it.pair = [U, l]; it.short = U + " " + l; it.label = CFG.label ? CFG.label(k) : k; } }
      items.push(it);
      if ((CFG.groups && idx % 2 === 0 && idx) || (CFG.sepBefore && CFG.sepBefore.indexOf(idx) >= 0)) { var sep = document.createElement("span"); sep.className = "sep"; box.appendChild(sep); }
      var b = document.createElement("button"); b.type = "button"; b.dataset.i = items.length - 1; b.setAttribute("aria-label", it.label);
      b.textContent = it.short; if (CFG.sepBefore && idx >= CFG.sepBefore[0]) b.className = "word phrase"; else if (it.short.length > 1 && !it.pair) b.className = "word"; else if (it.pair) b.className = "pair";
      b.addEventListener("click", function () { cur = +this.dataset.i; go(); });
      box.appendChild(b);
    });
    var h = decodeURIComponent(location.hash.slice(1));
    cur = 0; items.forEach(function (it, i) { if (it.key === h) cur = i; });
    $("#loading").hidden = true; $("#app").hidden = false; draw(items[cur]);
  }).catch(function () { $("#loading").hidden = true; $("#soon").hidden = false; });
})();

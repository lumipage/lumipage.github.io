/* FR-101 : le jeu du bon départ. Touche le point où le crayon commence, puis la flèche du bon sens.
   Les départs et les sens viennent du modèle contrôlé (models/fr.json). Rien n'est envoyé ni enregistré. */
(function () {
  "use strict";
  function $(q) { return document.querySelector(q); }
  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var M, u = 1, TOP, BOT, H, W = 2000, svg = $("#stage-svg");
  var ROUNDS = 5, round = 0, score = 0, tries = 0, step = 0, cur = null, busy = false;
  var POOL = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("");
  var LEVELS = { easy: "acdgoilmnrtuv0123456789".split(""), all: POOL };

  function smooth(p) {
    var d = "M" + p[0][0] + " " + p[0][1];
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      var sl = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3, t1 = [(p2[0] - p0[0]) / 6, (p2[1] - p0[1]) / 6], t2 = [(p3[0] - p1[0]) / 6, (p3[1] - p1[1]) / 6];
      var k1 = Math.min(1, sl / (Math.hypot(t1[0], t1[1]) || 1)), k2 = Math.min(1, sl / (Math.hypot(t2[0], t2[1]) || 1));
      d += " C" + (p1[0] + t1[0] * k1).toFixed(1) + " " + (p1[1] + t1[1] * k1).toFixed(1) + " " + (p2[0] - t2[0] * k2).toFixed(1) + " " + (p2[1] - t2[1] * k2).toFixed(1) + " " + p2[0] + " " + p2[1];
    }
    return d;
  }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function say(t) { $("#msg").textContent = t; }

  function pick() {
    var pool = LEVELS[$("#level").value] || POOL, ch;
    do { ch = pool[Math.floor(Math.random() * pool.length)]; } while (!M.glyphs[ch] || M.glyphs[ch].strokes[0].length < 4 || (cur && ch === cur.ch));
    return ch;
  }

  function newRound() {
    tries = 0; step = 0; busy = false;
    var ch = pick(), G = M.glyphs[ch], s = G.strokes[0];
    // 3 points : le vrai départ, la fin du trait, un point du milieu (assez loin les uns des autres)
    var good = s[0], cands = [s[s.length - 1]], len = s.length;
    for (var k = 1; k < len - 1; k++) cands.push(s[Math.floor(len * k / 6)] || s[k]);
    G.strokes.slice(1).forEach(function (t) { cands.push(t[0]); });
    var dots = [good];
    cands.forEach(function (c) { if (dots.length < 3 && dots.every(function (d) { return dist(c, d) > 320 * u; })) dots.push(c); });
    dots.sort(function () { return Math.random() - 0.5; });
    cur = { ch: ch, G: G, good: good, dots: dots };
    render();
    $("#round").textContent = "Lettre " + (round + 1) + " sur " + ROUNDS;
    say("Où le crayon commence-t-il ? Touche le bon point.");
  }

  function render() {
    var G = cur.G;
    svg.innerHTML = "";
    svg.style.setProperty("--u", u);
    var ox = -(W - G.adv) / 2;
    svg.setAttribute("viewBox", ox + " " + (-TOP) + " " + W + " " + H);
    svg.setAttribute("aria-label", "Signe " + cur.ch);
    var root = el("g", { transform: "scale(1,-1)" }, svg), g = el("g", { "class": "seyes" }, root);
    for (var k = -3; k <= 3; k++) { var y = k * M.xHeight; if (y > TOP || y < BOT) continue; el("line", { x1: ox, x2: ox + W, y1: y, y2: y, "class": k === 0 ? "main" : "" }, g); }
    el("path", { d: G.outline, "class": "ghost" }, root);
    cur.root = root;
    cur.dots.forEach(function (d, i) {
      var c = el("circle", { cx: d[0], cy: d[1], r: 95 * u, "class": "choice", tabindex: 0, role: "button", "aria-label": "Point " + (i + 1) }, root);
      function hit(e) { e.preventDefault(); choose(d, c); }
      c.addEventListener("click", hit); c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") hit(e); });
    });
  }

  function choose(d, c) {
    if (busy || step !== 0) return;
    if (d === cur.good) {
      c.setAttribute("class", "choice ok"); step = 1;
      Array.prototype.forEach.call(cur.root.querySelectorAll(".choice:not(.ok)"), function (x) { x.remove(); });
      arrows();
    } else {
      tries++; c.setAttribute("class", "choice no");
      if (tries >= 2) { Array.prototype.forEach.call(cur.root.querySelectorAll(".choice"), function (x) { var p = [+x.getAttribute("cx"), +x.getAttribute("cy")]; if (p[0] === cur.good[0] && p[1] === cur.good[1]) x.setAttribute("class", "choice hint"); }); say("Regarde le point qui clignote : c'est là que le crayon commence."); }
      else say("Pas celui-là. Essaie encore.");
    }
  }

  function arrows() {
    var s = cur.G.strokes[0], a = s[0], b = s[Math.min(s.length - 1, 3)];
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    var opts = [{ ang: ang, ok: true }, { ang: ang + Math.PI, ok: false }].sort(function () { return Math.random() - 0.5; });
    say("Bravo ! Et maintenant, dans quel sens part le crayon ?");
    opts.forEach(function (o) {
      var L = 300 * u, x = a[0] + Math.cos(o.ang) * L, y = a[1] + Math.sin(o.ang) * L, hx = Math.cos(o.ang), hy = Math.sin(o.ang), px = -hy, py = hx;
      var gA = el("g", { "class": "choicearrow", tabindex: 0, role: "button", "aria-label": o.ok ? "Flèche" : "Flèche" }, cur.root);
      el("path", { d: "M" + (a[0] + hx * 110 * u) + " " + (a[1] + hy * 110 * u) + " L" + x + " " + y + " M" + (x - (hx * 80 - px * 65) * u) + " " + (y - (hy * 80 - py * 65) * u) + " L" + x + " " + y + " L" + (x - (hx * 80 + px * 65) * u) + " " + (y - (hy * 80 + py * 65) * u), "class": "arrowbig" }, gA);
      el("circle", { cx: a[0] + hx * 220 * u, cy: a[1] + hy * 220 * u, r: 130 * u, "class": "hitzone" }, gA);
      function hit(e) {
        e.preventDefault(); if (busy || step !== 1) return;
        if (o.ok) { step = 2; Array.prototype.forEach.call(cur.root.querySelectorAll(".choicearrow"), function (x) { if (x !== gA) x.remove(); }); gA.setAttribute("class", "choicearrow ok"); win(); }
        else { tries++; gA.setAttribute("class", "choicearrow no"); say("Non, regarde bien la lettre. Essaie l'autre flèche."); }
      }
      gA.addEventListener("click", hit); gA.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") hit(e); });
    });
  }

  function win() {
    busy = true;
    if (tries === 0) score++;
    say(tries === 0 ? "Parfait, du premier coup !" : "Bien joué !");
    var G = cur.G, id = "clipj" + round;
    el("path", { d: G.outline }, el("clipPath", { id: id }, el("defs", {}, svg)));
    var inkG = el("g", { "clip-path": "url(#" + id + ")" }, cur.root), i = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function next() {
      if (i >= G.strokes.length) { $("#next").hidden = false; $("#next").focus(); return; }
      var s = G.strokes[i++];
      if (s.length < 2) { el("circle", { cx: s[0][0], cy: s[0][1], r: M.thickness, fill: "#1E3A8A" }, inkG); setTimeout(next, 250); return; }
      var p = el("path", { d: smooth(s), "class": "ink", "stroke-width": M.thickness * 1.6 }, inkG), L = p.getTotalLength();
      p.style.strokeDasharray = L + " " + (L + 10); p.style.strokeDashoffset = reduce ? 0 : L;
      if (reduce) { next(); return; }
      var t0 = null, dur = L / (800 * u) * 1000;
      requestAnimationFrame(function stepf(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur); p.style.strokeDashoffset = L * (1 - k); if (k < 1) requestAnimationFrame(stepf); else setTimeout(next, 250); });
    }
    next();
  }

  $("#next").addEventListener("click", function () {
    this.hidden = true; round++;
    if (round >= ROUNDS) { end(); return; }
    newRound();
  });
  function end() {
    svg.innerHTML = ""; $("#round").textContent = "";
    $("#stars").textContent = "★".repeat(score) + "☆".repeat(ROUNDS - score);
    $("#stars").hidden = false; say(score + " sur " + ROUNDS + " du premier coup. Bravo !");
    $("#again").hidden = false; $("#again").focus();
  }
  $("#again").addEventListener("click", function () { this.hidden = true; $("#stars").hidden = true; round = 0; score = 0; cur = null; newRound(); });
  $("#level").addEventListener("change", function () { round = 0; score = 0; $("#stars").hidden = true; $("#again").hidden = true; $("#next").hidden = true; newRound(); });

  fetch("../../models/fr.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) {
    M = m; u = M.unitsPerEm / 1000; W = 2600 * u;
    var hi = -1e9, lo = 1e9;
    POOL.forEach(function (c) { var G = M.glyphs[c]; if (G) G.strokes.forEach(function (st) { st.forEach(function (q) { hi = Math.max(hi, q[1]); lo = Math.min(lo, q[1]); }); }); });
    TOP = hi + 300 * u; BOT = lo - 200 * u; H = TOP - BOT;
    $("#loading").hidden = true; $("#app").hidden = false; newRound();
  }).catch(function () { $("#loading").hidden = true; $("#soon").hidden = false; });
})();

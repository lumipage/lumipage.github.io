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

  // retours du crayon (geste officiel : on revient sur le trait ou on ferme une boucle) : petite pause et flèche (Pilotage 08/12 15 h 17)
  function turnsOf(s, th) {
    if (s.length < 3) return [];
    var c = [0]; for (var i = 1; i < s.length; i++) c.push(c[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    var Lt = c[c.length - 1], st = 20, R = [];
    function at(l) { l = Math.max(0, Math.min(Lt, l)); for (var j = 1; j < c.length; j++) if (c[j] >= l) { var f = c[j] > c[j - 1] ? (l - c[j - 1]) / (c[j] - c[j - 1]) : 0; return [s[j - 1][0] + (s[j][0] - s[j - 1][0]) * f, s[j - 1][1] + (s[j][1] - s[j - 1][1]) * f]; } return s[s.length - 1]; }
    var W = 2.2 * th, best = null;
    for (var l = W; l <= Lt - W; l += st) {
      var p = at(l), a = at(l - W), b = at(l + W), d1 = [p[0] - a[0], p[1] - a[1]], d2 = [b[0] - p[0], b[1] - p[1]];
      var n1 = Math.hypot(d1[0], d1[1]) || 1, n2 = Math.hypot(d2[0], d2[1]) || 1, dot = (d1[0] * d2[0] + d1[1] * d2[1]) / n1 / n2;
      if (dot < -0.6) { if (!best || dot < best.dot) best = { dot: dot, l: l, p: p, d: [d2[0] / n2, d2[1] / n2] }; continue; }
      if (best) {
        // gardé seulement si le crayon revient vraiment près de ce qu'il a déjà tracé (repassage ou boucle qui se ferme)
        // grandes boucles (b, f, h, k, l, g, j, y) : la boucle se ferme plus loin, on regarde plus loin
        var xh = M.xHeight || 960, tall = best.p[1] > 1.3 * xh || best.p[1] < -0.3 * xh, span = (tall ? 22 : 12) * th, back = false;
        for (var x = best.l + W; x <= Math.min(Lt, best.l + span) && !back; x += st) { var q = at(x); for (var y = Math.max(0, best.l - span); y <= best.l - W; y += st) { var r = at(y); if (Math.hypot(q[0] - r[0], q[1] - r[1]) < 0.5 * th) { back = true; break; } } }
        if (back && (!R.length || best.l - R[R.length - 1].l > 4 * th)) R.push({ l: best.l / Lt, p: best.p, d: best.d });
        best = null;
      }
    }
    // sommet des grandes boucles (b, f, h, k, l en haut ; f, g, j, y en bas) : le crayon fait demi-tour pour refermer la boucle
    var xh = M.xHeight || 960, ys = [];
    for (var l2 = 0; l2 <= Lt; l2 += st) ys.push([l2, at(l2)]);
    for (var n = 1; n < ys.length - 1; n++) {
      var y0 = ys[n - 1][1][1], y1 = ys[n][1][1], y2 = ys[n + 1][1][1], top = y1 > 1.3 * xh && y1 >= y0 && y1 > y2, bot = y1 < -0.3 * xh && y1 <= y0 && y1 < y2;
      if (!top && !bot) continue;
      var L0 = ys[n][0], ok = false;
      for (var xa = L0 + 2 * th; xa <= Math.min(Lt, L0 + 22 * th) && !ok; xa += st) { var qa = at(xa); for (var ya = Math.max(0, L0 - 22 * th); ya <= L0 - 2 * th; ya += st) { var ra = at(ya); if (Math.hypot(qa[0] - ra[0], qa[1] - ra[1]) < 2.2 * th) { ok = true; break; } } }
      if (!ok || R.some(function (z) { return Math.abs(z.l * Lt - L0) < 4 * th; })) continue;
      var nb = at(L0 + 3 * th), dd = [nb[0] - ys[n][1][0], nb[1] - ys[n][1][1]], nn = Math.hypot(dd[0], dd[1]) || 1;
      R.push({ l: L0 / Lt, p: ys[n][1], d: [dd[0] / nn, dd[1] / nn] });
    }
    return R.sort(function (a, b) { return a.l - b.l; });
  }
  function smooth(p) {
    if (p.length === 1) return "M" + p[0][0] + " " + p[0][1];
    var d = "M" + p[0][0] + " " + p[0][1];
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      // poignées bornées au tiers du segment : la courbe ne dépasse plus aux pointes ni au bout des longs traits droits (J, 08/12)
      var sl = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3, t1 = [(p2[0] - p0[0]) / 6, (p2[1] - p0[1]) / 6], t2 = [(p3[0] - p1[0]) / 6, (p3[1] - p1[1]) / 6];
      var k1 = Math.min(1, sl / (Math.hypot(t1[0], t1[1]) || 1)), k2 = Math.min(1, sl / (Math.hypot(t2[0], t2[1]) || 1));
      var c1 = [p1[0] + t1[0] * k1, p1[1] + t1[1] * k1], c2 = [p2[0] - t2[0] * k2, p2[1] - t2[1] * k2];
      d += " C" + c1[0].toFixed(1) + " " + c1[1].toFixed(1) + " " + c2[0].toFixed(1) + " " + c2[1].toFixed(1) + " " + p2[0] + " " + p2[1];
    }
    return d;
  }

  function seyes(g, x0, x1) {
    var xh = M.xHeight;
    if (LANG !== "fr") {
      // autres pays (comme les livres EN et DE) : 4 lignes (jambages, ligne d'écriture, petites lettres, majuscules), bande des petites lettres teintée
      el("rect", { x: x0, y: 0, width: x1 - x0, height: xh, "class": "band" }, g);
      [M.descender * 0.95, 0, xh, M.capHeight || 2 * xh].forEach(function (y, i) {
        if (y > TOP || y < BOT) return;
        el("line", { x1: x0, x2: x1, y1: y, y2: y, "class": i === 1 ? "main" : "" }, g);
      });
      return;
    }
    for (var k = -3; k <= 3; k++) {
      var y = k * xh; if (y > TOP || y < BOT) continue;
      el("line", { x1: x0, x2: x1, y1: y, y2: y, "class": k === 0 ? "main" : "" }, g);
    }
    el("line", { x1: x0 + 40 * u, x2: x0 + 40 * u, y1: BOT, y2: TOP, "class": "marg" }, g);
  }

  // majuscule et minuscule ensemble (B b) : les deux signes côte à côte, tracés l'un après l'autre
  function combine(keys) {
    var x = 0, parts = [], strokes = [], nums = [], fl = [], fn = [], np_ = [], base = 0;
    keys.forEach(function (k, i) {
      var g = M.glyphs[k]; if (!g) return;
      if (i) x += 380 * u;
      parts.push({ d: g.outline, dx: x });
      g.strokes.forEach(function (s, j) { strokes.push(s.map(function (q) { return [q[0] + x, q[1]]; })); nums.push(j + 1); });  // chaque signe repart à 1, comme le livre
      (g.fleches || g.strokes.map(function (s, j) { return [j, 0]; })).forEach(function (f, j) { fl.push([f[0] + base, f[1]]); fn.push(j + 1); np_.push(g.numPos && g.numPos[j] ? [g.numPos[j][0] + x, g.numPos[j][1]] : null); });
      base += g.strokes.length;
      x += g.adv;
    });
    return { parts: parts, adv: x, strokes: strokes, nums: nums, fleches: fl, flecheNums: fn, numPos: np_ };
  }

  // flèches (règle de Halet 03/12 13 h 43) : un numéro au début de chaque morceau de tracé ; G.fleches = [[trait, part de la longueur], ...]
  function atFrac(s, t) {
    if (s.length < 2 || t <= 0) return 0;
    var L = 0, i, seg = [];
    for (i = 1; i < s.length; i++) { var d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); seg.push(d); L += d; }
    var goal = t * L, acc = 0;
    for (i = 0; i < seg.length; i++) { if (acc + seg[i] >= goal) return i; acc += seg[i]; }
    return s.length - 1;
  }
  function ptAt(s, t) {  // point exact à la part t de la longueur (interpolé)
    if (s.length < 2) return s[0];
    var L = 0, i, seg = [];
    for (i = 1; i < s.length; i++) { var d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); seg.push(d); L += d; }
    var goal = Math.max(0, Math.min(1, t)) * L, acc = 0;
    for (i = 0; i < seg.length; i++) {
      if (acc + seg[i] >= goal) { var f = seg[i] ? (goal - acc) / seg[i] : 0; return [s[i][0] + (s[i + 1][0] - s[i][0]) * f, s[i][1] + (s[i + 1][1] - s[i][1]) * f]; }
      acc += seg[i];
    }
    return s[s.length - 1];
  }
  function lenOf(s) { var L = 0; for (var i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return L; }
  function piecesOf(G) {
    var F = G.fleches || G.strokes.map(function (s, i) { return [i, 0]; });
    return F.map(function (f, k) {
      var s = G.strokes[f[0]], L = lenOf(s), dt = L ? Math.min(.25, 210 * u / L) : 0;  // sens = corde des 210 premières unités (longueur de la flèche)
      return { s: s, a: ptAt(s, f[1]), b: ptAt(s, f[1] + dt), n: G.flecheNums ? G.flecheNums[k] : k + 1, np: G.numPos ? G.numPos[k] : null };
    });
  }

  // mode « À toi » : une phrase longue est coupée en 2 lignes, à l'espace le plus proche du milieu (Halet 06/12 : « trop petit pour écrire »)
  var wrapOn = false;
  function wrap2(G) {
    if (!G.parts || G.parts.length !== 1 || G.adv < 6000 * u) return null;
    var rs = G.strokes.map(function (s) { var a = 1e9, b = -1e9; s.forEach(function (q) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); }); return [a, b]; });
    var iv = rs.slice().sort(function (p, q) { return p[0] - q[0]; }), gaps = [], end = iv[0][1];
    for (var i = 1; i < iv.length; i++) { if (iv[i][0] - end > 250 * u) gaps.push((end + iv[i][0]) / 2); end = Math.max(end, iv[i][1]); }
    if (!gaps.length) return null;
    var mid = G.adv / 2, sx = gaps.reduce(function (b, g) { return Math.abs(g - mid) < Math.abs(b - mid) ? g : b; });
    var x1 = 1e9, x2 = 1e9, r1 = -1e9, r2 = -1e9;
    rs.forEach(function (r) { if (r[0] < sx) { x1 = Math.min(x1, r[0]); r1 = Math.max(r1, r[1]); } else { x2 = Math.min(x2, r[0]); r2 = Math.max(r2, r[1]); } });
    var dx = x1 - x2, dy = -H;
    var strokes = G.strokes.map(function (s, k) { return rs[k][0] < sx ? s : s.map(function (q) { return [q[0] + dx, q[1] + dy]; }); });
    return { parts: [{ d: G.parts[0].d, dx: 0, dy: 0 }, { d: G.parts[0].d, dx: dx, dy: dy }], adv: Math.max(r1, r2 + dx) + x1, strokes: strokes, rows: 2 };
  }
  function draw(it) {
    var my = ++run, G = it.pair ? combine(it.pair) : M.glyphs[it.key];
    if (G.outline) G = { parts: [{ d: G.outline, dx: 0 }], adv: G.adv, strokes: G.strokes, fleches: G.fleches, numPos: G.numPos };
    var rows = 1;
    if (wrapOn) { var W2 = wrap2(G); if (W2) { G = W2; rows = 2; } }
    svg.innerHTML = "";
    stage.classList.toggle("noghost", !G.parts);  // échauffement : pas de lettre grise, on garde les pointillés en mode À toi
    svg.style.setProperty("--u", u);
    var VW = Math.max(1500 * u, G.adv + 300 * u), ox = -(VW - G.adv) / 2;  // cadre serré (Halet 06/12 : « trop petit pour écrire »)
    svg.setAttribute("viewBox", ox + " " + (-TOP) + " " + VW + " " + (H * rows));
    svg.setAttribute("aria-label", it.label);
    var root = el("g", { transform: "scale(1,-1)" }, svg);
    seyes(el("g", { "class": "seyes" }, root), ox, ox + VW);
    if (rows === 2) seyes(el("g", { "class": "seyes", transform: "translate(0," + (-H) + ")" }, root), ox, ox + VW);
    var inkG;
    if (G.parts) {
      var id = "clip" + my, cp = el("clipPath", { id: id }, el("defs", {}, svg));
      G.parts.forEach(function (pt) {
        el("path", { d: pt.d, transform: "translate(" + pt.dx + "," + (pt.dy || 0) + ")" }, cp);
        el("path", { d: pt.d, "class": "ghost", transform: "translate(" + pt.dx + "," + (pt.dy || 0) + ")" }, root);
      });
      inkG = el("g", { "clip-path": "url(#" + id + ")", "class": "inkg" }, root);
    } else {
      // échauffement : pas de lettre, le modèle est le trajet en pointillés
      G.strokes.forEach(function (s) { el("path", { d: smooth(s), "class": "dots", "stroke-width": M.thickness * 0.9 }, root); });
      inkG = el("g", { "class": "inkg" }, root);
    }
    var marks = el("g", { "class": "marks" }, root);
    var th = M.thickness * (G.parts ? 1.0 : 0.9);  // Halet 06/12 : le trait reste sur le modèle
    var paths = G.strokes.map(function (s) {
      var p = el("path", { d: smooth(s), "class": "ink", "stroke-width": th }, inkG);
      var len = s.length > 1 ? p.getTotalLength() : 0;
      p.style.strokeDasharray = len + " " + (len + 10); p.style.strokeDashoffset = len;
      if (s.length === 1) { p.remove(); p = el("circle", { cx: s[0][0], cy: s[0][1], r: 0, fill: "#1E3A8A" }, inkG); }
      return { el: p, len: len, pts: s };
    });
    var seenStarts = [];
    piecesOf(G).forEach(function (pc, i) {
      var s = pc.s, a = pc.a, b = pc.b;
      if (s.length > 1) {
        var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 210 * u, x = a[0] + Math.cos(ang) * L, y = a[1] + Math.sin(ang) * L;
        var hx = Math.cos(ang), hy = Math.sin(ang), px = -hy, py = hx;
        el("path", { d: "M" + (a[0] + hx * 95 * u) + " " + (a[1] + hy * 95 * u) + " L" + x + " " + y + " M" + (x - (hx * 55 - px * 45) * u) + " " + (y - (hy * 55 - py * 45) * u) + " L" + x + " " + y + " L" + (x - (hx * 55 + px * 45) * u) + " " + (y - (hy * 55 + py * 45) * u), "class": "arrow" }, marks);
      }
      if (s.length === 1) a = [a[0] - 250 * u, a[1]];
      // deux traits qui partent du même point (5) : la pastille suivante se met juste à droite, comme dans le livre
      for (var gd = 0; gd < 4 && seenStarts.some(function (q) { return Math.abs(q[0] - a[0]) < 110 * u && Math.abs(q[1] - a[1]) < 110 * u; }); gd++) a = [a[0] + 130 * u, a[1]];
      seenStarts.push(a);
      // numéro posé comme sur le dessin de Halet (03/12 19 h 50) ; le point de départ reste où le crayon se pose
      var nP = pc.np || a;
      if (pc.np && Math.hypot(nP[0] - a[0], nP[1] - a[1]) > 102 * u) el("circle", { cx: a[0], cy: a[1], r: 34 * u, "class": "startdot" }, marks);  // pastille qui touche le point : seule la pastille (comme le livre)
      el("circle", { cx: nP[0], cy: nP[1], r: 62 * u, "class": "startdot" }, marks);
      el("text", { x: nP[0], y: -nP[1], transform: "scale(1,-1)", "class": "startnum", "font-size": 80 * u }, marks).textContent = pc.n;
    });
    var tip = el("circle", { r: th * 0.55, "class": "tip", cx: -9999, cy: -9999 }, root);
    $("#big").textContent = it.short;

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var speed = (slow ? 380 : 800) * u * (G.parts ? 1 : 1.6);
    var i = 0;
    function next() {
      if (my !== run) return;
      if (i >= paths.length) { tip.setAttribute("cx", -9999); Array.prototype.forEach.call(svg.querySelectorAll(".ghost"), function (gp) { gp.classList.add("done"); }); return; }
      var P = paths[i++];
      if (P.len === 0) { P.el.setAttribute("r", th * 0.75); setTimeout(next, 350); return; }
      if (reduce) { P.el.style.strokeDashoffset = 0; next(); return; }
      var t0 = null, dur = P.len / speed * 1000, TU = P.turns || (P.turns = turnsOf(P.pts, M.thickness)), ti = 0, PAUSE = slow ? 700 : 450;
      function step(ts) {
        if (my !== run) return;
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        if (ti < TU.length && k >= TU[ti].l) {
          k = TU[ti].l; var T = TU[ti++], ax = T.p[0] + T.d[0] * 150 * u, ay = T.p[1] + T.d[1] * 150 * u, hx = T.d[0], hy = T.d[1], px = -hy, py = hx;
          var ta = el("path", { d: "M" + (T.p[0] + hx * 40 * u) + " " + (T.p[1] + hy * 40 * u) + " L" + ax + " " + ay + " M" + (ax - (hx * 55 - px * 45) * u) + " " + (ay - (hy * 55 - py * 45) * u) + " L" + ax + " " + ay + " L" + (ax - (hx * 55 + px * 45) * u) + " " + (ay - (hy * 55 + py * 45) * u), "class": "arrow turn" }, marks);
          var l0 = P.len * k, p0 = P.el.getPointAtLength(l0); P.el.style.strokeDashoffset = P.len - l0; tip.setAttribute("cx", p0.x); tip.setAttribute("cy", p0.y);
          setTimeout(function () { if (my !== run) return; t0 += PAUSE; requestAnimationFrame(step); setTimeout(function () { ta.remove(); }, 500); }, PAUSE);
          return;
        }
        var l = P.len * k, pt = P.el.getPointAtLength(l);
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

  var ctx2 = canvas.getContext("2d"), drawing = false, last = null, mid = null;
  function fit() { var r = stage.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; canvas.width = r.width * dpr; canvas.height = r.height * dpr; ctx2.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function clearPad() { ctx2.clearRect(0, 0, canvas.width, canvas.height); }
  function pos(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  canvas.addEventListener("pointerdown", function (e) { drawing = true; last = pos(e); mid = last; canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener("pointermove", function (e) {
    if (!drawing) return; var p = pos(e), r = stage.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    ctx2.strokeStyle = "#1E3A8A"; ctx2.lineCap = "round"; ctx2.lineJoin = "round"; var cm = svg.getScreenCTM(); ctx2.lineWidth = Math.max(4, (cm ? Math.abs(cm.a) : r.width / W) * M.thickness * 0.6);
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!evs.length) evs = [e]; evs.forEach(function (ev) { var q = pos(ev), m = [(last[0] + q[0]) / 2, (last[1] + q[1]) / 2]; ctx2.beginPath(); ctx2.moveTo(mid[0], mid[1]); ctx2.quadraticCurveTo(last[0], last[1], m[0], m[1]); ctx2.stroke(); mid = m; last = q; }); e.preventDefault();
  });
  ["pointerup", "pointercancel"].forEach(function (t) { canvas.addEventListener(t, function () { drawing = false; }); });
  $("#turn").addEventListener("click", function () {
    var on = this.getAttribute("aria-pressed") !== "true";
    this.setAttribute("aria-pressed", on); stage.classList.toggle("draw", on); $("#erase").hidden = !on;
    wrapOn = on;
    if (on) { draw(items[cur]); run++; var tp = svg.querySelector(".tip"); if (tp) tp.setAttribute("cx", -9999); requestAnimationFrame(fit); } else draw(items[cur]);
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
    keys.forEach(function (k) { var G = M.glyphs[k]; if (!G) return; G.strokes.forEach(function (st) { st.forEach(function (q) { hi = Math.max(hi, q[1]); lo = Math.min(lo, q[1]); }); }); (G.numPos || []).forEach(function (p) { if (p) { hi = Math.max(hi, p[1] + 20 * u); lo = Math.min(lo, p[1] - 20 * u); } }); });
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

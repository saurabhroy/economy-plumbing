/* Financial flows maps, drawn from official data with no mapping library.
   FwtwMap: who funds whom inside the US, from the Fed's Enhanced Financial Accounts
            Issuer-to-Holder ("From-Whom-to-Whom") data. Arrows run from the holder of a
            claim (who put up the money) to its issuer (who received it).
   TicMap:  money across borders, from Treasury International Capital (TIC) data:
            foreigners' holdings of US securities and Americans' holdings of foreign ones.
   Data: assets/data/fwtw.json, tic.json, world.json (built by scripts/build_*.py|mjs).
   Used by flows.html (full versions) and index.html (the map tabs). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var ROOT = (document.body && document.body.getAttribute("data-root")) || "";
  var cache = {};
  function load(name) {
    if (!cache[name]) cache[name] = fetch(ROOT + "assets/data/" + name + ".json").then(function (r) {
      if (!r.ok) throw new Error(name + ": " + r.status);
      return r.json();
    });
    return cache[name];
  }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // $ billions -> "$1.2T", "$345B", "$4.1B"
  function fmt(bn, signed) {
    var s = signed && bn > 0 ? "+" : bn < 0 ? "−" : "", a = Math.abs(bn);
    if (a >= 9995) return s + "$" + (a / 1000).toFixed(1) + "T";
    if (a >= 999.5) return s + "$" + (a / 1000).toFixed(2) + "T";
    if (a >= 9.95) return s + "$" + Math.round(a) + "B";
    return s + "$" + a.toFixed(1) + "B";
  }
  function fmtT(bn, signed) { // compact: always 1 decimal in trillions above $1T
    var s = signed && bn > 0 ? "+" : bn < 0 ? "−" : "", a = Math.abs(bn);
    if (a >= 999.5) return s + "$" + (a / 1000).toFixed(1) + "T";
    if (a >= 9.95) return s + "$" + Math.round(a) + "B";
    return s + "$" + a.toFixed(1) + "B";
  }
  function dateLabel(d) { return /Q4$/.test(d) && d < "2020" ? "end-" + d.slice(0, 4) : d.slice(0, 4) + ":" + d.slice(4); }
  function monthLabel(m) { var M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; return M[+m.slice(5) - 1] + " " + m.slice(0, 4); }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function f1(v) { return v.toFixed(1); }
  // Greedy label placement: returns true and records the box if it doesn't overlap any placed box
  function fits(boxes, b) {
    for (var i = 0; i < boxes.length; i++) { var o = boxes[i]; if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) return false; }
    boxes.push(b); return true;
  }
  // Shared: a curved arrow from (ax,ay,ar) to (bx,by,br), bending to the left of travel by `bend`.
  function curve(ax, ay, ar, bx, by, br, bend, w) {
    var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / d, ny = dx / d;
    var cx = (ax + bx) / 2 + nx * bend * d, cy = (ay + by) / 2 + ny * bend * d;
    function toward(px, py, qx, qy, r) { var ux = qx - px, uy = qy - py, l = Math.sqrt(ux * ux + uy * uy) || 1; return [px + ux / l * r, py + uy / l * r]; }
    var s = toward(ax, ay, cx, cy, ar), e = toward(bx, by, cx, cy, br + 2);
    var L = 7 + w * 0.55, hw = w / 2 + 3.5;
    var ux = e[0] - cx, uy = e[1] - cy, ul = Math.sqrt(ux * ux + uy * uy) || 1; ux /= ul; uy /= ul;
    var be = [e[0] - ux * L, e[1] - uy * L];
    var head = [e[0], e[1], be[0] - uy * hw, be[1] + ux * hw, be[0] + uy * hw, be[1] - ux * hw];
    // point at t=0.5 on the quadratic, for labels
    var mx = 0.25 * s[0] + 0.5 * cx + 0.25 * be[0], my = 0.25 * s[1] + 0.5 * cy + 0.25 * be[1];
    return { d: "M" + s[0].toFixed(1) + "," + s[1].toFixed(1) + " Q" + cx.toFixed(1) + "," + cy.toFixed(1) + " " + be[0].toFixed(1) + "," + be[1].toFixed(1),
      head: "M" + f1(head[0]) + "," + f1(head[1]) + " L" + f1(head[2]) + "," + f1(head[3]) + " L" + f1(head[4]) + "," + f1(head[5]) + "Z", mx: mx, my: my };
  }
  function seg(host, items, value, onChange, label) {
    var g = h("div", "fl-seg"); g.setAttribute("role", "group"); if (label) g.setAttribute("aria-label", label);
    var btns = items.map(function (it) {
      var b = h("button", "", esc(it[1])); b.type = "button"; b.dataset.v = it[0];
      b.setAttribute("aria-pressed", it[0] === value ? "true" : "false");
      if (it[2]) b.title = it[2];
      b.addEventListener("click", function () { btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); onChange(it[0]); });
      g.appendChild(b); return b;
    });
    host.appendChild(g);
    return g;
  }
  function loading(host, msg) { host.innerHTML = '<p class="fl-loading">' + esc(msg) + "</p>"; }
  function failed(host, err) { host.innerHTML = '<p class="fl-loading">The data didn’t load (' + esc(err.message || err) + "). Open this page from the website rather than from a saved file.</p>"; }

  // ============================== FWTW: who funds whom ==============================
  var LAYOUT = {   // node centres in a 1100 x 700 drawing
    hh: [110, 350], pen: [330, 120], funds: [330, 290], mmf: [330, 445], ins: [330, 600],
    fed: [580, 90], bank: [580, 290], ofi: [580, 455], gse: [580, 615],
    fg: [820, 110], slg: [820, 240], nfb: [820, 420], alt: [820, 605], row: [1010, 350]
  };
  var CLASS_SHORT = { all: "Everything", money: "Deposits & money funds", mm: "Repo & commercial paper", gov: "Government bonds", corp: "Corporate bonds", loans: "Loans & mortgages", equity: "Equity & fund shares", pens: "Pensions & insurance", other: "Trade credit & other" };

  function FwtwMap(host, opts) {
    opts = opts || {};
    loading(host, "Loading the Federal Reserve’s From-Whom-to-Whom data…");
    load("fwtw").then(function (D) { build(D); }).catch(function (e) { failed(host, e); });

    function build(D) {
      host.innerHTML = "";
      host.classList.add("fl");
      var G = D.groups, NG = G.length, GI = {};
      G.forEach(function (g, i) { GI[g.id] = i; });
      var ND = D.dates.length;
      var S = {};   // class -> {key: Float64Array}
      D.classes.forEach(function (c) {
        var m = {};
        D.series[c.id].forEach(function (r) { m[r[0] * NG + r[1]] = r.slice(2); });
        S[c.id] = m;
      });
      function sumOf(ids) {
        var m = {};
        ids.forEach(function (id) {
          var src = S[id];
          for (var k in src) { var a = m[k] || (m[k] = new Array(ND).fill(0)); var b = src[k]; for (var t = 0; t < ND; t++) a[t] += b[t]; }
        });
        return m;
      }
      var core = D.classes.map(function (c) { return c.id; }).filter(function (id) { return id !== "unid"; });
      S.all = sumOf(core);
      S.allu = sumOf(core.concat(["unid"]));
      var st = { cls: "all", mode: "gross", t: ND - 1, top: opts.top || 28, unid: false, sel: null };
      function key() { return st.cls === "all" && st.unid ? "allu" : st.cls; }
      // fixed scales per class over all dates, so the slider shows real growth
      var scale = {};
      function scaleFor(k) {
        if (scale[k]) return scale[k];
        var m = S[k], maxE = 0, maxN = 0;
        for (var t = 0; t < ND; t++) {
          var nodeG = new Array(NG).fill(0);
          for (var kk in m) { var v = m[kk][t], hh = Math.floor(kk / NG), ii = kk % NG; if (hh !== ii && v > maxE) maxE = v; nodeG[hh] += v; nodeG[ii] += v; }
          nodeG.forEach(function (v) { if (v > maxN) maxN = v; });
        }
        return (scale[k] = { e: maxE, n: maxN });
      }
      function val(m, a, b, t) { var s = m[a * NG + b]; return s ? s[t] : 0; }

      // ----- chrome
      var head = h("div", "fl-controls");
      var classItems = [["all", "Everything"]].concat(D.classes.filter(function (c) { return c.id !== "unid"; }).map(function (c) { return [c.id, CLASS_SHORT[c.id] || c.t, c.t]; }));
      var r1 = h("div", "fl-row"); r1.appendChild(h("span", "fl-lab", "Instrument"));
      seg(r1, classItems, st.cls, function (v) { st.cls = v; draw(); }, "Instrument");
      head.appendChild(r1);
      var r2 = h("div", "fl-row");
      r2.appendChild(h("span", "fl-lab", "Show"));
      seg(r2, [["gross", "Claims outstanding", "Each arrow is the value of claims the holder owns on the issuer"], ["net", "Net between each pair", "Claims A holds on B minus claims B holds on A"], ["chg", "Change over a year", "Change in claims outstanding from a year earlier. Includes price changes, so it is not the same as new lending."]], st.mode, function (v) { st.mode = v; draw(); }, "Measure");
      var topSel = h("label", "fl-sel", 'Arrows <select><option value="12">12 largest</option><option value="20">20 largest</option><option value="28">28 largest</option><option value="45">45 largest</option><option value="999">All</option></select>');
      if (!topSel.querySelector('option[value="' + st.top + '"]')) { var o = document.createElement("option"); o.value = st.top; o.textContent = st.top + " largest"; topSel.querySelector("select").appendChild(o); }
      topSel.querySelector("select").value = String(st.top);
      topSel.querySelector("select").addEventListener("change", function (e) { st.top = +e.target.value; draw(); });
      r2.appendChild(topSel);
      var unidL = h("label", "fl-chk", '<input type="checkbox"> Include the unidentified residual');
      unidL.title = "Miscellaneous claims the Financial Accounts cannot assign to a counterparty ($24T). Off by default because they are a statistical residual, not measured claims.";
      unidL.querySelector("input").addEventListener("change", function (e) { st.unid = e.target.checked; draw(); });
      r2.appendChild(unidL);
      head.appendChild(r2);
      var r3 = h("div", "fl-row fl-time");
      var play = h("button", "fl-play", "▶ Play"); play.type = "button"; play.setAttribute("aria-label", "Play through time");
      var range = h("input"); range.type = "range"; range.min = 0; range.max = ND - 1; range.value = st.t; range.setAttribute("aria-label", "Date");
      var dlab = h("output", "fl-date");
      r3.appendChild(play); r3.appendChild(range); r3.appendChild(dlab);
      head.appendChild(r3);
      host.appendChild(head);
      range.addEventListener("input", function () { st.t = +range.value; stop(); draw(); });
      var timer = null;
      function stop() { if (timer) { clearInterval(timer); timer = null; play.textContent = "▶ Play"; } }
      play.addEventListener("click", function () {
        if (timer) { stop(); return; }
        if (st.t >= ND - 1) st.t = 0;
        play.textContent = "❚❚ Pause";
        timer = setInterval(function () { if (st.t >= ND - 1) { stop(); return; } st.t++; range.value = st.t; draw(); }, 260);
      });

      var legend = h("div", "fl-legend");
      host.appendChild(legend);
      var wrap = h("div", "fl-wrap");
      var svg = el("svg", { viewBox: "0 0 1100 700", "class": "fl-svg", role: "img", "aria-label": "Map of who funds whom in the US financial system" });
      wrap.appendChild(svg);
      host.appendChild(wrap);
      var tip = h("div", "fl-tip"); tip.hidden = true; host.appendChild(tip);
      var read = h("div", "fl-read"); read.setAttribute("aria-live", "polite"); host.appendChild(read);
      var matHost = null;
      if (opts.matrix) { matHost = h("div", "fl-matrix"); host.appendChild(matHost); }
      var gEdges = el("g", null, svg), gLabels = el("g", null, svg), gNodes = el("g", null, svg);

      function showTip(ev, html) {
        tip.innerHTML = html; tip.hidden = false;
        var r = host.getBoundingClientRect(), x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14;
        var w = tip.offsetWidth; if (x + w > r.width - 4) x = Math.max(4, ev.clientX - r.left - w - 14);
        tip.style.left = x + "px"; tip.style.top = y + "px";
      }
      function hideTip() { tip.hidden = true; }

      function pairVal(m, a, b, t) {
        if (st.mode === "gross") return val(m, a, b, t);
        if (st.mode === "net") return val(m, a, b, t) - val(m, b, a, t);
        var p = D.prev[t]; return p < 0 ? NaN : val(m, a, b, t) - val(m, a, b, p);
      }
      function draw() {
        var m = S[key()], t = st.t, sc = scaleFor(key());
        dlab.textContent = dateLabel(D.dates[t]);
        // nodes: gross assets and liabilities, self-holdings included
        var A = new Array(NG).fill(0), L = new Array(NG).fill(0), self = new Array(NG).fill(0);
        for (var k in m) { var v = m[k][t], a = Math.floor(k / NG), b = k % NG; A[a] += v; L[b] += v; if (a === b) self[a] += v; }
        var edges = [];
        for (var a = 0; a < NG; a++) for (var b = 0; b < NG; b++) {
          if (a === b) continue;
          if (st.mode === "net" && b < a) continue;
          var v = pairVal(m, a, b, t);
          if (!isFinite(v) || Math.abs(v) < 0.5) continue;
          if (st.mode === "net" && v < 0) edges.push({ a: b, b: a, v: -v }); else edges.push({ a: a, b: b, v: v });
        }
        edges.sort(function (x, y) { return Math.abs(y.v) - Math.abs(x.v); });
        var total = 0; edges.forEach(function (e) { total += Math.abs(e.v); });
        var shown = edges.slice(0, st.top);
        var maxW = st.mode === "gross" ? sc.e : Math.max(1, Math.abs(shown.length ? shown[0].v : 1));
        if (st.mode === "net") maxW = sc.e * 0.8;
        var R = G.map(function (g, i) { return 16 + 50 * Math.sqrt((A[i] + L[i]) / (sc.n || 1)); });
        // boxes that edge labels must avoid: node circles and their two text lines
        var boxes = [];
        G.forEach(function (g, i) { var p = LAYOUT[g.id], r = R[i]; boxes.push([p[0] - r, p[1] - r, p[0] + r, p[1] + r]); boxes.push([p[0] - 95, p[1] + r + 4, p[0] + 95, p[1] + r + 40]); });
        // edges
        gEdges.textContent = ""; gLabels.textContent = "";
        shown.forEach(function (e, idx) {
          var pa = LAYOUT[G[e.a].id], pb = LAYOUT[G[e.b].id];
          var w = Math.max(1.2, 30 * Math.abs(e.v) / maxW);
          w = Math.min(w, 34);
          var c = curve(pa[0], pa[1], R[e.a], pb[0], pb[1], R[e.b], 0.16, w);
          var cls = "fl-e" + (G[e.a].id === "row" || G[e.b].id === "row" ? " world" : "") + (e.v < 0 ? " neg" : "");
          var g = el("g", { "class": cls, "data-a": e.a, "data-b": e.b }, gEdges);
          el("path", { d: c.d, "class": "fl-e-line", "stroke-width": w.toFixed(1) }, g);
          el("path", { d: c.head, "class": "fl-e-head" }, g);
          el("path", { d: c.d, "class": "fl-e-hit", "stroke-width": Math.max(14, w + 8) }, g);
          g.addEventListener("mousemove", function (ev) { showTip(ev, edgeTip(e)); });
          g.addEventListener("mouseleave", hideTip);
          g.addEventListener("click", function () { st.sel = { e: [e.a, e.b] }; detail(); mark(); });
          var lt = fmtT(e.v, st.mode === "chg"), lw = lt.length * 7.4 + 6;
          if (idx < 10 && w > 4 && fits(boxes, [c.mx - lw / 2, c.my - 9, c.mx + lw / 2, c.my + 9])) {
            var tx = el("text", { x: c.mx.toFixed(1), y: (c.my + 4).toFixed(1), "class": "fl-e-lab", "text-anchor": "middle", "data-a": e.a, "data-b": e.b }, gLabels);
            tx.textContent = lt;
          }
        });
        // nodes
        gNodes.textContent = "";
        G.forEach(function (g, i) {
          var p = LAYOUT[g.id], r = R[i];
          var n = el("g", { "class": "fl-n" + (g.id === "row" ? " world" : g.id === "fed" ? " fed" : ""), tabindex: "0", role: "button", "aria-label": g.long + ": holds " + fmt(A[i]) + ", owes " + fmt(L[i]), transform: "translate(" + p[0] + "," + p[1] + ")" }, gNodes);
          el("circle", { r: r.toFixed(1), "class": "fl-n-c" }, n);
          if (self[i] > 0.5 && A[i] > 0) el("circle", { r: (r * Math.sqrt(self[i] / (A[i] + L[i]) * 2)).toFixed(1), "class": "fl-n-self" }, n);
          var t1 = el("text", { y: (r + 18).toFixed(1), "text-anchor": "middle", "class": "fl-n-t" }, n); t1.textContent = g.t;
          var t2 = el("text", { y: (r + 34).toFixed(1), "text-anchor": "middle", "class": "fl-n-s" }, n);
          var net = A[i] - L[i];
          t2.textContent = (st.mode === "chg" ? "holds " : "holds ") + fmtT(A[i]) + " · owes " + fmtT(L[i]);
          n.addEventListener("mousemove", function (ev) { showTip(ev, "<b>" + esc(g.long) + "</b><br>Holds " + fmt(A[i]) + " of claims on others<br>Owes " + fmt(L[i]) + " to others<br>" + (net >= 0 ? "Net lender: " : "Net borrower: ") + fmt(Math.abs(net)) + (self[i] > 0.5 ? "<br><span class='fl-muted'>Includes " + fmt(self[i]) + " held within the group (inner circle)</span>" : "")); });
          n.addEventListener("mouseleave", hideTip);
          function pick() { st.sel = { n: i }; detail(); mark(); }
          n.addEventListener("click", pick);
          n.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); } });
        });
        legendHtml(total, edges.length, shown.length, self.reduce(function (x, y) { return x + y; }, 0));
        mark(); detail();
        if (matHost) matrix(m, t);
        draw.A = A; draw.L = L;
      }
      function edgeTip(e) {
        var a = G[e.a], b = G[e.b];
        var lead = st.mode === "gross" ? "holds claims on" : st.mode === "net" ? "holds, net, claims on" : (e.v >= 0 ? "increased its claims on" : "reduced its claims on");
        return "<b>" + esc(a.t) + "</b> " + lead + " <b>" + esc(b.t) + "</b><br>" + fmt(Math.abs(e.v)) + " · " + esc(CLASS_SHORT[st.cls]) + ", " + dateLabel(D.dates[st.t]) + "<br><span class='fl-muted'>Click for the breakdown</span>";
      }
      function mark() {
        var s = st.sel;
        Array.prototype.forEach.call(gEdges.childNodes.length ? Array.prototype.concat.call([], Array.prototype.slice.call(gEdges.childNodes), Array.prototype.slice.call(gLabels.childNodes)) : [], function (g) {
          var a = +g.getAttribute("data-a"), b = +g.getAttribute("data-b"), on = true;
          if (s && s.n != null) on = a === s.n || b === s.n;
          if (s && s.e) on = a === s.e[0] && b === s.e[1] || (st.mode === "net" && a === s.e[1] && b === s.e[0]);
          g.classList.toggle("dim", !!s && !on);
        });
        Array.prototype.forEach.call(gNodes.childNodes, function (g, i) {
          var on = !s || (s.n != null ? s.n === i : s.e[0] === i || s.e[1] === i);
          if (s && s.n != null && !on) {
            on = Array.prototype.some.call(gEdges.childNodes, function (e) { return !e.classList.contains("dim") && (+e.getAttribute("data-a") === i || +e.getAttribute("data-b") === i); });
          }
          g.classList.toggle("dim", !on);
          g.classList.toggle("on", !!s && (s.n === i));
        });
      }
      function legendHtml(total, nAll, nShown, within) {
        var what = st.mode === "gross" ? "Arrows run from the <b>holder</b> of a claim (who put up the money) to its <b>issuer</b> (who received it). Width is the amount outstanding."
          : st.mode === "net" ? "Each arrow nets out the two directions: it points from the group that is owed more to the group that owes more."
          : "Change in claims outstanding over the past year. <span class='fl-swatch neg'></span> dashed red arrows are claims that shrank. Market moves count too, so equity arrows swing with stock prices.";
        legend.innerHTML = "<p>" + what + " Circles are sized by everything a group holds and owes; the inner disc is what it holds on itself. <span class='fl-swatch world'></span> Teal arrows cross the border.</p>" +
          "<p class='fl-muted'>" + (st.mode === "gross" ? fmtT(total) + " of claims between groups and " + fmtT(within) + " within them" : fmtT(total) + " summed over all arrows") + " (" + esc(CLASS_SHORT[st.cls].toLowerCase()) + ", " + dateLabel(D.dates[st.t]) + "). Showing the " + nShown + " largest of " + nAll + " arrows.</p>";
      }
      function cell(v) { return Math.abs(v) < 0.05 ? "–" : fmt(v); }
      function list(rows, signed) {
        return "<ol class='fl-list'>" + rows.map(function (r) { return "<li><span>" + esc(r[0]) + "</span><b>" + fmt(r[1], signed) + "</b></li>"; }).join("") + "</ol>";
      }
      function detail() {
        var m = S[key()], t = st.t, s = st.sel, dl = dateLabel(D.dates[t]);
        if (!s) {
          read.innerHTML = "<p class='fl-hint'>Tap a circle to see what that group holds and owes, or an arrow for what the claims are made of.</p>";
          return;
        }
        var out = "<button type='button' class='fl-x' aria-label='Close'>×</button>";
        if (s.n != null) {
          var i = s.n, g = G[i], hold = [], owe = [];
          for (var j = 0; j < NG; j++) {
            var a = val(m, i, j, t), b = val(m, j, i, t);
            if (a >= 0.5) hold.push([j === i ? "Itself (" + g.t.toLowerCase() + ")" : G[j].t, a]);
            if (b >= 0.5) owe.push([j === i ? "Itself (" + g.t.toLowerCase() + ")" : G[j].t, b]);
          }
          hold.sort(function (x, y) { return y[1] - x[1]; }); owe.sort(function (x, y) { return y[1] - x[1]; });
          var byClass = D.classes.filter(function (c) { return st.unid || c.id !== "unid"; }).map(function (c) {
            var mm = S[c.id], A = 0, L = 0;
            for (var j = 0; j < NG; j++) { A += val(mm, i, j, t); L += val(mm, j, i, t); }
            return [c, A, L];
          });
          out += "<h3>" + esc(g.long) + "</h3><p class='fl-muted'>" + esc(CLASS_SHORT[st.cls]) + ", " + dl + ". Financial Accounts sectors: " + g.sectors.map(function (c) { return esc(D.sectors[c]); }).join(", ") + ".</p>" +
            "<div class='fl-2'><div><h4>Holds claims on</h4>" + list(hold.slice(0, 8)) + "</div><div><h4>Owes to</h4>" + list(owe.slice(0, 8)) + "</div></div>";
          if (st.cls === "all") {
            out += "<h4>By instrument</h4><table class='fl-t'><thead><tr><th>Instrument</th><th>Holds</th><th>Owes</th></tr></thead><tbody>" +
              byClass.filter(function (r) { return r[1] >= 0.5 || r[2] >= 0.5; }).map(function (r) { return "<tr><td>" + esc(r[0].t) + "</td><td>" + cell(r[1]) + "</td><td>" + cell(r[2]) + "</td></tr>"; }).join("") + "</tbody></table>";
          }
        } else {
          var a = s.e[0], b = s.e[1];
          var rows = D.classes.filter(function (c) { return st.unid || c.id !== "unid"; }).map(function (c) { return [c.t, val(S[c.id], a, b, t), val(S[c.id], b, a, t)]; }).filter(function (r) { return r[1] >= 0.5 || r[2] >= 0.5; });
          out += "<h3>" + esc(G[a].t) + " ⇄ " + esc(G[b].t) + "</h3><p class='fl-muted'>All instruments, " + dl + ".</p>" +
            "<table class='fl-t'><thead><tr><th>Instrument</th><th>" + esc(G[a].t) + " holds</th><th>" + esc(G[b].t) + " holds</th></tr></thead><tbody>" +
            rows.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + cell(r[1]) + "</td><td>" + cell(r[2]) + "</td></tr>"; }).join("") + "</tbody></table>";
          if (t === ND - 1) {
            var inA = {}, inB = {};
            G[a].sectors.forEach(function (c) { inA[c] = 1; }); G[b].sectors.forEach(function (c) { inB[c] = 1; });
            var det = {};
            D.detail.forEach(function (r) {
              var ins = r[0], hs = r[1], is = r[2];
              if (!st.unid && ins === 30930) return;
              if (inA[hs] && inB[is]) { var k = ins; det[k] = det[k] || [0, 0]; det[k][0] += r[3]; }
              else if (inB[hs] && inA[is]) { var k2 = ins; det[k2] = det[k2] || [0, 0]; det[k2][1] += r[3]; }
            });
            var dr = Object.keys(det).map(function (k) { return [D.instruments[k], det[k][0], det[k][1]]; }).sort(function (x, y) { return (y[1] + y[2]) - (x[1] + x[2]); }).slice(0, 10);
            if (dr.length) out += "<h4>Largest underlying instruments</h4><table class='fl-t'><tbody>" + dr.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + cell(r[1]) + "</td><td>" + cell(r[2]) + "</td></tr>"; }).join("") + "</tbody></table>";
          }
        }
        read.innerHTML = out;
        read.querySelector(".fl-x").addEventListener("click", function () { st.sel = null; detail(); mark(); });
      }
      function matrix(m, t) {
        var mx = 0;
        for (var k in m) if (m[k][t] > mx) mx = m[k][t];
        var lmx = Math.log10(Math.max(mx, 1)), lmn = Math.log10(5);
        var hh = "<h3>The full matrix</h3><p class='fl-muted'>Rows hold claims on columns: read across to see what a group owns, down to see who funds it. " + esc(CLASS_SHORT[st.cls]) + ", " + dateLabel(D.dates[t]) + ", claims outstanding. Shading is on a log scale.</p><div class='fl-mwrap'><table class='fl-m'><thead><tr><th scope='col'><span class='vh'>Holder</span>Holder ↓ · Issuer →</th>";
        G.forEach(function (g) { hh += "<th scope='col'><span>" + esc(g.t) + "</span></th>"; });
        hh += "<th scope='col'>Total held</th></tr></thead><tbody>";
        var colT = new Array(NG).fill(0), grand = 0;
        for (var a = 0; a < NG; a++) {
          var rowT = 0;
          hh += "<tr><th scope='row'>" + esc(G[a].t) + "</th>";
          for (var b = 0; b < NG; b++) {
            var v = val(m, a, b, t); rowT += v; colT[b] += v;
            var o = v >= 5 ? (0.08 + 0.82 * (Math.log10(v) - lmn) / (lmx - lmn || 1)) : 0;
            hh += "<td" + (a === b ? " class='d'" : "") + " style='--o:" + o.toFixed(2) + "' title='" + esc(G[a].t) + " holds " + fmt(v) + " of " + esc(G[b].t) + " claims'" + (o > 0.55 ? " data-dark" : "") + ">" + (v >= 0.5 ? fmtT(v).replace("$", "") : "") + "</td>";
          }
          grand += rowT;
          hh += "<td class='tot'>" + fmtT(rowT).replace("$", "") + "</td></tr>";
        }
        hh += "<tr class='tot'><th scope='row'>Total owed</th>" + colT.map(function (v) { return "<td>" + fmtT(v).replace("$", "") + "</td>"; }).join("") + "<td>" + fmtT(grand).replace("$", "") + "</td></tr></tbody></table></div>";
        matHost.innerHTML = hh;
      }
      draw();
    }
  }

  // ============================== TIC: money across borders ==============================
  var ASSET = { all: "All securities", gov: "Government bonds", corp: "Corporate & agency bonds", eq: "Equity & fund shares" };
  function TicMap(host, opts) {
    opts = opts || {};
    loading(host, "Loading Treasury International Capital data…");
    Promise.all([load("tic"), load("world")]).then(function (r) { build(r[0], r[1]); }).catch(function (e) { failed(host, e); });

    function build(T, W) {
      host.innerHTML = "";
      host.classList.add("fl");
      var st = { dir: "both", meas: "pos", asset: "all", top: opts.top || 16, sel: null };
      var lm = monthLabel(T.latest), fw = monthLabel(T.flowWindow[0]) + "–" + monthLabel(T.flowWindow[1]);
      var g = T.grand;
      var sum = h("div", "fl-kpis");
      sum.innerHTML =
        "<div><b>" + fmtT(g.in.all) + "</b><span>US securities owned by foreigners, " + lm + "</span></div>" +
        "<div><b>" + fmtT(g.out.all) + "</b><span>Foreign long-term securities owned by Americans</span></div>" +
        "<div><b>" + fmtT(g.inNet.all, true) + "</b><span>Foreigners’ net purchases of US securities, " + fw + "</span></div>" +
        "<div><b>" + fmtT(g.outNet.all, true) + "</b><span>Americans’ net purchases of foreign securities, same 12 months</span></div>";
      host.appendChild(sum);
      var head = h("div", "fl-controls");
      var r1 = h("div", "fl-row"); r1.appendChild(h("span", "fl-lab", "Direction"));
      seg(r1, [["both", "Both ways"], ["in", "Foreign money into the US", "Foreigners' holdings of US securities"], ["out", "US money abroad", "Americans' holdings of foreign securities"]], st.dir, function (v) { st.dir = v; draw(); }, "Direction");
      head.appendChild(r1);
      var r2 = h("div", "fl-row"); r2.appendChild(h("span", "fl-lab", "Measure"));
      seg(r2, [["pos", "Holdings, " + lm], ["net", "Net purchases, last 12 months", "Purchases minus sales, " + fw + ". Excludes price and exchange-rate changes."]], st.meas, function (v) { st.meas = v; draw(); }, "Measure");
      head.appendChild(r2);
      var r3 = h("div", "fl-row"); r3.appendChild(h("span", "fl-lab", "Securities"));
      seg(r3, [["all", "All"], ["gov", "Government bonds"], ["corp", "Corporate & agency bonds"], ["eq", "Equity & fund shares"]], st.asset, function (v) { st.asset = v; draw(); }, "Securities");
      head.appendChild(r3);
      host.appendChild(head);
      var legend = h("div", "fl-legend"); host.appendChild(legend);
      var grid = h("div", "fl-tgrid"); host.appendChild(grid);
      var wrap = h("div", "fl-wrap world"); grid.appendChild(wrap);
      var side = h("div", "fl-rank"); grid.appendChild(side);
      var svg = el("svg", { viewBox: "0 0 " + W.w + " " + W.h, "class": "fl-svg", role: "img", "aria-label": "World map of cross-border securities holdings between the US and other countries" });
      wrap.appendChild(svg);
      var tip = h("div", "fl-tip"); tip.hidden = true; host.appendChild(tip);
      var read = h("div", "fl-read"); read.setAttribute("aria-live", "polite"); host.appendChild(read);
      el("path", { d: W.sphere, "class": "fl-sea" }, svg);
      var usName = W.tic._US;
      var tracked = {};
      Object.keys(W.tic).forEach(function (k) { if (W.tic[k]) tracked[W.tic[k]] = k; });
      var gLand = el("g", null, svg);
      W.countries.forEach(function (c) {
        el("path", { d: c.d, "class": "fl-land" + (c.n === usName ? " us" : tracked[c.n] ? " t" : "") }, gLand);
      });
      var gArc = el("g", null, svg), gB = el("g", null, svg), gLab = el("g", null, svg);
      var US = W.pts._US;
      var usDot = el("g", { "class": "fl-us" }, svg);
      el("circle", { cx: US[0], cy: US[1], r: 6 }, usDot);
      var ut = el("text", { x: US[0] - 10, y: US[1] + 4, "text-anchor": "end" }, usDot); ut.textContent = "US";
      var C = T.countries;

      function showTip(ev, html) {
        tip.innerHTML = html; tip.hidden = false;
        var r = host.getBoundingClientRect(), x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14;
        var w = tip.offsetWidth; if (x + w > r.width - 4) x = Math.max(4, ev.clientX - r.left - w - 14);
        tip.style.left = x + "px"; tip.style.top = y + "px";
      }
      function hideTip() { tip.hidden = true; }
      function v(c, dir) { var blk = st.meas === "pos" ? (dir === "in" ? c.in : c.out) : (dir === "in" ? c.inNet : c.outNet); return blk[st.asset]; }
      function pie(cx, cy, r, f) { // filled sector for fraction f of the circle, starting at 12 o'clock
        if (f >= 0.999) return null;
        var a = f * 2 * Math.PI, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
        return "M" + cx + "," + cy + " L" + cx + "," + (cy - r) + " A" + r + "," + r + " 0 " + (f > 0.5 ? 1 : 0) + " 1 " + x.toFixed(1) + "," + y.toFixed(1) + "Z";
      }
      function draw() {
        var dirs = st.dir === "both" ? ["in", "out"] : [st.dir];
        var maxV = 0, items = [];
        C.forEach(function (c) {
          dirs.forEach(function (d) { var x = Math.abs(v(c, d)); if (x > maxV) maxV = x; });
          var tot = dirs.reduce(function (s, d) { return s + Math.abs(v(c, d)); }, 0);
          items.push({ c: c, tot: tot });
        });
        var maxTot = 0; items.forEach(function (it) { if (it.tot > maxTot) maxTot = it.tot; });
        gArc.textContent = ""; gB.textContent = ""; gLab.textContent = "";
        // arcs: the largest per direction
        dirs.forEach(function (d) {
          var arr = C.map(function (c) { return { c: c, v: v(c, d) }; }).filter(function (x) { return Math.abs(x.v) >= 0.5; })
            .sort(function (a, b) { return Math.abs(b.v) - Math.abs(a.v); }).slice(0, st.top);
          arr.reverse().forEach(function (x) {
            var p = W.pts[x.c.n], w = Math.max(1, 20 * Math.abs(x.v) / maxV);
            var bend = d === "in" ? 0.2 : -0.2;
            var inward = (d === "in") === (x.v >= 0);  // money moving into the US?
            var cv = inward ? curve(p[0], p[1], 3, US[0], US[1], 6, -bend, w) : curve(US[0], US[1], 6, p[0], p[1], 3, bend, w);
            var gg = el("g", { "class": "fl-arc " + d + (x.v < 0 ? " neg" : ""), "data-n": x.c.n }, gArc);
            el("path", { d: cv.d, "class": "fl-e-line", "stroke-width": w.toFixed(1) }, gg);
            el("path", { d: cv.head, "class": "fl-e-head" }, gg);
            el("path", { d: cv.d, "class": "fl-e-hit", "stroke-width": Math.max(12, w + 6) }, gg);
            gg.addEventListener("mousemove", function (ev) { showTip(ev, ctip(x.c)); });
            gg.addEventListener("mouseleave", hideTip);
            gg.addEventListener("click", function () { st.sel = x.c.n; detail(); mark(); });
          });
        });
        // bubbles
        items.sort(function (a, b) { return b.tot - a.tot; });
        var boxes = [[US[0] - 34, US[1] - 10, US[0] + 7, US[1] + 8]], labelled = 0;
        items.forEach(function (it, rank) {
          if (it.tot < 0.5) return;
          var c = it.c, p = W.pts[c.n], r = 2.5 + 24 * Math.sqrt(it.tot / maxTot);
          var gg = el("g", { "class": "fl-b" + (c.hub ? " hub" : ""), "data-n": c.n, tabindex: "0", role: "button", "aria-label": c.n }, gB);
          if (st.dir === "both") {
            var vi = Math.abs(v(c, "in")), f = it.tot ? vi / it.tot : 0;
            el("circle", { cx: p[0], cy: p[1], r: r.toFixed(1), "class": "fl-b-out" }, gg);
            var pp = pie(p[0], p[1], r, f);
            if (pp) el("path", { d: pp, "class": "fl-b-in" }, gg); else el("circle", { cx: p[0], cy: p[1], r: r.toFixed(1), "class": "fl-b-in" }, gg);
          } else {
            var neg = v(c, st.dir) < 0;
            el("circle", { cx: p[0], cy: p[1], r: r.toFixed(1), "class": (st.dir === "in" ? "fl-b-in" : "fl-b-out") + (neg ? " neg" : "") }, gg);
          }
          if (c.hub) el("circle", { cx: p[0], cy: p[1], r: (r + 3).toFixed(1), "class": "fl-b-hub" }, gg);
          gg.addEventListener("mousemove", function (ev) { showTip(ev, ctip(c)); });
          gg.addEventListener("mouseleave", hideTip);
          function pick() { st.sel = c.n; detail(); mark(); }
          gg.addEventListener("click", pick);
          gg.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); } });
          if (labelled < 14 && rank < 24) {
            var lt = short(c.n), lw = lt.length * 6.6 + 2, spots = [[p[0] + r + 3, p[1] + 4, "start"], [p[0] - r - 3, p[1] + 4, "end"], [p[0], p[1] - r - 4, "middle"], [p[0], p[1] + r + 12, "middle"]];
            for (var q = 0; q < spots.length; q++) {
              var sp = spots[q], x0 = sp[2] === "start" ? sp[0] : sp[2] === "end" ? sp[0] - lw : sp[0] - lw / 2;
              if (fits(boxes, [x0, sp[1] - 10, x0 + lw, sp[1] + 3])) {
                var tx = el("text", { x: sp[0].toFixed(1), y: sp[1].toFixed(1), "class": "fl-b-lab", "text-anchor": sp[2] }, gLab);
                tx.textContent = lt; labelled++; break;
              }
            }
          }
        });
        legendHtml();
        rank();
        mark(); detail();
      }
      function short(n) { return { "United Kingdom": "UK", "Cayman Islands": "Cayman", "China, Mainland": "China", "Korea, South": "Korea", "United Arab Emirates": "UAE", "British Virgin Islands": "BVI", "Luxembourg": "Lux." }[n] || n; }
      function ctip(c) {
        var m = st.meas === "pos";
        return "<b>" + esc(c.n) + "</b>" + (c.hub ? " <span class='fl-tag'>financial centre</span>" : "") +
          "<br><span class='fl-swatch in'></span>Owns US securities: " + fmt(m ? c.in[st.asset] : c.inNet[st.asset], !m) +
          "<br><span class='fl-swatch out'></span>Americans own its securities: " + fmt(m ? c.out[st.asset] : c.outNet[st.asset], !m) +
          "<br><span class='fl-muted'>" + esc(ASSET[st.asset]) + (m ? ", " + lm : ", net purchases " + fw) + "</span>";
      }
      function legendHtml() {
        var m = st.meas === "pos";
        legend.innerHTML = "<p><span class='fl-swatch in'></span><b>Foreign money into the US</b>: foreigners’ holdings of US securities" + (m ? "" : " (net purchases)") + ". <span class='fl-swatch out'></span><b>US money abroad</b>: Americans’ holdings of foreign securities" + (m ? "" : " (net purchases)") + ". " +
          (st.dir === "both" ? "Circles show both, split by share. " : "") + "<span class='fl-swatch hub'></span> Dotted rings mark financial centres, where custodians and funds are located: TIC records the holder’s location, not the ultimate investor’s." +
          (m ? "" : " Dashed arrows are net sales, so the money moved the other way.") + "</p>";
      }
      function rank() {
        var dirs = st.dir === "both" ? ["in", "out"] : [st.dir];
        var rows = C.map(function (c) { return { c: c, i: v(c, "in"), o: v(c, "out"), s: dirs.reduce(function (s, d) { return s + Math.abs(v(c, d)); }, 0) }; })
          .sort(function (a, b) { return b.s - a.s; }).slice(0, 15);
        var mx = rows.length ? rows[0].s : 1, sg = st.meas !== "pos";
        var hh = "<h3>Largest " + (st.meas === "pos" ? "positions" : "net flows") + "</h3><ol>";
        rows.forEach(function (r) {
          var bi = st.dir !== "out" ? Math.abs(r.i) / mx * 100 : 0, bo = st.dir !== "in" ? Math.abs(r.o) / mx * 100 : 0;
          var vals = st.dir === "both" ? fmtT(r.i, sg) + " · " + fmtT(r.o, sg) : fmtT(st.dir === "in" ? r.i : r.o, sg);
          hh += "<li><button type='button' data-n='" + esc(r.c.n) + "'><span class='n'>" + esc(r.c.n) + (r.c.hub ? " <i title='Financial centre'>◌</i>" : "") + "</span><span class='v'>" + vals + "</span><span class='bar'><i class='in' style='width:" + bi.toFixed(1) + "%'></i><i class='out' style='width:" + bo.toFixed(1) + "%'></i></span></button></li>";
        });
        hh += "</ol>";
        var o = T.other, oi = st.meas === "pos" ? o.in[st.asset] : o.inNet[st.asset], oo = st.meas === "pos" ? o.out[st.asset] : o.outNet[st.asset];
        hh += "<p class='fl-muted'>Not drawn: other countries " + (st.dir !== "out" ? fmtT(oi, sg) + " in" : "") + (st.dir === "both" ? ", " : "") + (st.dir !== "in" ? fmtT(oo, sg) + " out" : "") + (st.dir !== "out" ? "; international organizations " + fmtT(st.meas === "pos" ? T.iro.in[st.asset] : T.iro.inNet[st.asset], sg) + " in" : "") + ".</p>";
        side.innerHTML = hh;
        Array.prototype.forEach.call(side.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { st.sel = b.getAttribute("data-n"); detail(); mark(); }); });
      }
      function mark() {
        var s = st.sel;
        Array.prototype.forEach.call(gArc.childNodes, function (g) { g.classList.toggle("dim", !!s && g.getAttribute("data-n") !== s); });
        Array.prototype.forEach.call(gB.childNodes, function (g) { g.classList.toggle("dim", !!s && g.getAttribute("data-n") !== s); g.classList.toggle("on", g.getAttribute("data-n") === s); });
        Array.prototype.forEach.call(side.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-n") === s ? "true" : "false"); });
      }
      function spark(c) {
        var a = c.inHist, b = c.outHist, n = a.length, mx = 1;
        a.concat(b).forEach(function (x) { if (x > mx) mx = x; });
        var Wd = 360, Ht = 110, px = function (i) { return 34 + i / (n - 1) * (Wd - 44); }, py = function (x) { return 8 + (1 - x / mx) * (Ht - 28); };
        function line(s) { return s.map(function (x, i) { return (i ? "L" : "M") + px(i).toFixed(1) + "," + py(x).toFixed(1); }).join(""); }
        var yrs = "", y0 = +T.months[0].slice(0, 4), y1 = +T.months[n - 1].slice(0, 4);
        for (var y = y0; y <= y1; y += 2) { var i = T.months.indexOf(y + "-01"); if (i >= 0) yrs += "<text x='" + px(i).toFixed(1) + "' y='" + (Ht - 4) + "' text-anchor='middle'>" + y + "</text>"; }
        return "<svg class='fl-spark' viewBox='0 0 " + Wd + " " + Ht + "' role='img' aria-label='Holdings since " + T.months[0] + "'>" +
          "<line x1='34' x2='" + (Wd - 10) + "' y1='" + py(0) + "' y2='" + py(0) + "' class='ax'/>" +
          "<text x='30' y='" + (py(mx) + 4) + "' text-anchor='end'>" + fmtT(mx) + "</text><text x='30' y='" + (py(0) + 4) + "' text-anchor='end'>0</text>" + yrs +
          "<path d='" + line(a) + "' class='in'/><path d='" + line(b) + "' class='out'/></svg>";
      }
      function detail() {
        var n = st.sel;
        if (!n) { read.innerHTML = "<p class='fl-hint'>Tap a country, arrow or row for its breakdown and its holdings since 2020.</p>"; return; }
        var c = null; C.forEach(function (x) { if (x.n === n) c = x; });
        if (!c) return;
        var rows = ["gov", "corp", "eq", "all"].map(function (k) { return "<tr" + (k === "all" ? " class='tot'" : "") + "><td>" + ASSET[k] + "</td><td>" + fmt(c.in[k]) + "</td><td>" + fmt(c.inNet[k], true) + "</td><td>" + fmt(c.out[k]) + "</td><td>" + fmt(c.outNet[k], true) + "</td></tr>"; }).join("");
        read.innerHTML = "<button type='button' class='fl-x' aria-label='Close'>×</button><h3>" + esc(c.n) + (c.hub ? " <span class='fl-tag'>financial centre</span>" : "") + "</h3>" +
          (c.hub ? "<p class='fl-muted'>Custodians, funds and holding companies located here hold securities for investors elsewhere, so these figures overstate what residents own.</p>" : "") +
          "<div class='fl-2'><div><table class='fl-t'><thead><tr><th></th><th>Owns US, " + lm + "</th><th>12-month net buying</th><th>US owns, " + lm + "</th><th>12-month net buying</th></tr></thead><tbody>" + rows + "</tbody></table>" +
          "<p class='fl-muted'>US Treasuries include bills; agency bonds are counted with corporate bonds. Americans’ holdings are long-term securities only.</p></div>" +
          "<div><h4>Holdings since " + T.months[0].slice(0, 4) + "</h4>" + spark(c) + "<p class='fl-spark-k'><span class='fl-swatch in'></span>" + esc(short(c.n)) + "’s holdings of US securities <span class='fl-swatch out'></span>US holdings of " + esc(short(c.n)) + "’s securities</p></div></div>";
        read.querySelector(".fl-x").addEventListener("click", function () { st.sel = null; detail(); mark(); });
      }
      draw();
    }
  }

  window.FwtwMap = FwtwMap;
  window.TicMap = TicMap;
  window.FlowsData = load;
  window.FlowsFmt = fmtT;
})();

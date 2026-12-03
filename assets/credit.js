/* Charts and calculators for the credit chapters (credit, bond issuance, CLOs, private credit).
   Plain SVG/HTML, no libraries. Data: assets/data/credit.json (scripts/build_credit_data.py)
   plus small illustrative inputs written into each widget. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var ROOT = (document.body && document.body.getAttribute("data-root")) || "";
  var PAL = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
  var dataP = null;
  function data() {
    if (!dataP) dataP = fetch(ROOT + "assets/data/credit.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    return dataP;
  }
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); if (a) for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bn(v) { var a = Math.abs(v); return (v < 0 ? "−" : "") + (a >= 999.5 ? "$" + (a / 1000).toFixed(a >= 9950 ? 1 : 2) + "T" : "$" + Math.round(a) + "B"); }
  function mn(v) { return "$" + Math.round(v) + "m"; }
  function pct(v, d) { return (v * 100).toFixed(d == null ? 1 : d) + "%"; }
  function dlab(d) { return d.slice(0, 4) + (d.slice(4) === "Q4" ? "" : ":" + d.slice(4)); }
  function tipper(host) {
    var t = h("div", "cr-tip"); t.hidden = true; host.appendChild(t);
    return {
      show: function (ev, html) { t.innerHTML = html; t.hidden = false; var r = host.getBoundingClientRect(), x = ev.clientX - r.left + 12, y = ev.clientY - r.top + 12; if (x + t.offsetWidth > r.width) x = Math.max(0, ev.clientX - r.left - t.offsetWidth - 12); t.style.left = x + "px"; t.style.top = y + "px"; },
      hide: function () { t.hidden = true; }
    };
  }
  function fail(host, e) { host.innerHTML = "<p class='cr-note'>The chart's data didn't load (" + esc(e.message || e) + ").</p>"; }
  function frame(host, title, note) {
    host.classList.add("cr");
    host.innerHTML = "";
    if (title) host.appendChild(h("p", "cr-title", title));
    var body = h("div", "cr-body"); host.appendChild(body);
    if (note) host.appendChild(h("p", "cr-note", note));
    return body;
  }

  // ---------- Horizontal bars ----------
  function hbar(host, rows, o) {
    o = o || {};
    var body = frame(host, o.title, o.note), tip = tipper(host);
    var W = 640, lw = 210, rh = 30, H = rows.length * rh + 8, mx = 0;
    rows.forEach(function (r) { if (r[1] > mx) mx = r[1]; });
    var total = o.total || rows.reduce(function (s, r) { return s + r[1]; }, 0);
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, "class": "cr-svg", role: "img", "aria-label": o.title || "Bar chart" }, body);
    rows.forEach(function (r, i) {
      var y = 4 + i * rh, w = Math.max(2, (W - lw - 90) * r[1] / mx);
      var g = el("g", { "class": "cr-bar" }, svg);
      el("text", { x: lw - 10, y: y + rh / 2 + 4, "text-anchor": "end", "class": "cr-lab" }, g).textContent = r[0];
      el("rect", { x: lw, y: y + 6, width: w.toFixed(1), height: rh - 12, rx: 4, fill: o.color || PAL[0] }, g);
      el("text", { x: lw + w + 6, y: y + rh / 2 + 4, "class": "cr-val" }, g).textContent = bn(r[1]) + (o.share ? " · " + pct(r[1] / total, 0) : "");
      el("rect", { x: 0, y: y, width: W, height: rh, fill: "transparent" }, g);
      g.addEventListener("mousemove", function (ev) { tip.show(ev, "<b>" + esc(r[0]) + "</b><br>" + bn(r[1]) + ", " + pct(r[1] / total) + " of the total"); });
      g.addEventListener("mouseleave", tip.hide);
    });
    table(host, ["", o.unit || "$ billions", "Share"], rows.map(function (r) { return [r[0], Math.round(r[1]).toLocaleString(), pct(r[1] / total)]; }));
  }

  // collapsible data table, for screen readers and anyone who wants the numbers
  function table(host, head, rows) {
    var d = h("details", "cr-table");
    d.innerHTML = "<summary>Show the numbers</summary><div class='tbl-wrap'><table class='tbl'><thead><tr>" + head.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (x, i) { return i ? "<td>" + esc(x) + "</td>" : "<th>" + esc(x) + "</th>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    host.appendChild(d);
  }

  // ---------- Multi-line chart with crosshair ----------
  function lines(host, dates, series, o) {
    o = o || {};
    var body = frame(host, o.title, o.note), tip = tipper(host);
    var W = 700, H = 330, L = 56, R = 200, T = 14, B = 30;
    var mx = 0; series.forEach(function (s) { s.v.forEach(function (v) { if (v > mx) mx = v; }); });
    var step = niceStep(mx / 4); mx = Math.ceil(mx / step) * step;
    var n = dates.length, X = function (i) { return L + (W - L - R) * i / (n - 1); }, Y = function (v) { return T + (H - T - B) * (1 - v / mx); };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, "class": "cr-svg", role: "img", "aria-label": o.title || "Line chart" }, body);
    for (var g = 0; g <= mx + 1e-9; g += step) {
      el("line", { x1: L, x2: W - R, y1: Y(g), y2: Y(g), "class": "cr-grid" }, svg);
      el("text", { x: L - 8, y: Y(g) + 4, "text-anchor": "end", "class": "cr-ax" }, svg).textContent = o.fmtY ? o.fmtY(g) : bn(g);
    }
    var every = Math.ceil(n / 8);
    dates.forEach(function (d, i) { if ((i % every === 0 && i < n - every / 2) || i === n - 1) el("text", { x: X(i), y: H - 8, "text-anchor": "middle", "class": "cr-ax" }, svg).textContent = dlab(d); });
    var labY = [];
    series.forEach(function (s, k) {
      var c = PAL[k % PAL.length];
      el("path", { d: s.v.map(function (v, i) { return (i ? "L" : "M") + X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(""), fill: "none", stroke: c, "stroke-width": 2, "stroke-linejoin": "round" }, svg);
      labY.push({ y: Y(s.v[n - 1]), t: s.t, c: c, v: s.v[n - 1] });
    });
    // direct labels, nudged apart
    labY.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < labY.length; i++) if (labY[i].y - labY[i - 1].y < 15) labY[i].y = labY[i - 1].y + 15;
    labY.forEach(function (l) {
      el("circle", { cx: X(n - 1), cy: Y(l.v), r: 3, fill: l.c }, svg);
      el("text", { x: X(n - 1) + 8, y: l.y + 4, "class": "cr-dl", "font-size": "12" }, svg).textContent = l.t + " " + (o.fmtY ? o.fmtY(l.v) : bn(l.v));
    });
    var cross = el("line", { y1: T, y2: H - B, "class": "cr-cross", visibility: "hidden" }, svg);
    var hit = el("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent" }, svg);
    hit.addEventListener("mousemove", function (ev) {
      var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, i = Math.max(0, Math.min(n - 1, Math.round((x - L) / (W - L - R) * (n - 1))));
      cross.setAttribute("x1", X(i)); cross.setAttribute("x2", X(i)); cross.setAttribute("visibility", "visible");
      tip.show(ev, "<b>" + dlab(dates[i]) + "</b>" + series.map(function (s, k) { return "<br><span class='cr-sw' style='background:" + PAL[k] + "'></span>" + esc(s.t) + ": " + (o.fmtY ? o.fmtY(s.v[i]) : bn(s.v[i])); }).join(""));
    });
    hit.addEventListener("mouseleave", function () { cross.setAttribute("visibility", "hidden"); tip.hide(); });
    legend(host, series.map(function (s) { return s.t; }));
    table(host, ["Date"].concat(series.map(function (s) { return s.t; })), dates.map(function (d, i) { return [dlab(d)].concat(series.map(function (s) { return Math.round(s.v[i]).toLocaleString(); })); }).reverse());
  }
  function legend(host, names) {
    var lg = h("p", "cr-legend");
    lg.innerHTML = names.map(function (t, k) { return "<span><i style='background:" + PAL[k % PAL.length] + "'></i>" + esc(t) + "</span>"; }).join("");
    host.insertBefore(lg, host.querySelector(".cr-body"));
  }
  function niceStep(x) { var p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }

  // ---------- Stacked columns ----------
  function stack(host, dates, series, o) {
    o = o || {};
    var body = frame(host, o.title, o.note), tip = tipper(host);
    var W = 680, H = 320, L = 56, R = 12, T = 14, B = 30, n = dates.length;
    var tots = dates.map(function (_, i) { return series.reduce(function (s, x) { return s + Math.max(0, x.v[i]); }, 0); });
    var mx = Math.max.apply(null, tots), step = niceStep(mx / 4); mx = Math.ceil(mx / step) * step;
    var bw = (W - L - R) / n, Y = function (v) { return T + (H - T - B) * (1 - v / mx); };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, "class": "cr-svg", role: "img", "aria-label": o.title || "Stacked column chart" }, body);
    for (var g = 0; g <= mx + 1e-9; g += step) {
      el("line", { x1: L, x2: W - R, y1: Y(g), y2: Y(g), "class": "cr-grid" }, svg);
      el("text", { x: L - 8, y: Y(g) + 4, "text-anchor": "end", "class": "cr-ax" }, svg).textContent = bn(g);
    }
    dates.forEach(function (d, i) {
      var x = L + i * bw + 3, w = bw - 6, base = 0;
      var gg = el("g", null, svg);
      series.forEach(function (s, k) {
        var v = Math.max(0, s.v[i]); if (v <= 0) return;
        var y0 = Y(base), y1 = Y(base + v);
        el("rect", { x: x.toFixed(1), y: (y1 + (base ? 1 : 0)).toFixed(1), width: w.toFixed(1), height: Math.max(0.5, y0 - y1 - (base ? 1 : 0)).toFixed(1), fill: PAL[k], rx: base + v >= tots[i] - 1e-9 ? 3 : 0 }, gg);
        base += v;
      });
      el("text", { x: x + w / 2, y: H - 10, "text-anchor": "middle", "class": "cr-ax" }, svg).textContent = i % 2 === 0 || i === n - 1 ? dlab(d).replace(/^20/, "’") : "";
      el("rect", { x: x - 3, y: T, width: bw, height: H - T - B, fill: "transparent" }, gg);
      gg.addEventListener("mousemove", function (ev) { tip.show(ev, "<b>" + dlab(d) + "</b>: " + bn(tots[i]) + series.map(function (s, k) { return "<br><span class='cr-sw' style='background:" + PAL[k] + "'></span>" + esc(s.t) + ": " + bn(s.v[i]); }).join("")); });
      gg.addEventListener("mouseleave", tip.hide);
    });
    var last = n - 1;
    el("text", { x: L + last * bw + bw / 2, y: Y(tots[last]) - 6, "text-anchor": "middle", "class": "cr-dl" }, svg).textContent = bn(tots[last]);
    legend(host, series.map(function (s) { return s.t; }));
    table(host, ["Date"].concat(series.map(function (s) { return s.t; })).concat(["Total"]), dates.map(function (d, i) { return [dlab(d)].concat(series.map(function (s) { return Math.round(s.v[i]).toLocaleString(); })).concat([Math.round(tots[i]).toLocaleString()]); }).reverse());
  }

  // ---------- Spread decomposer: how much of a spread pays for expected default losses? ----------
  // S&P global corporate average cumulative default rates, 1981-2024, 5-year (%)
  var SP5 = { AAA: 0.34, AA: 0.28, A: 0.39, BBB: 1.36, BB: 5.75, B: 15.60, "CCC/C": 46.53 };
  var TYPICAL = { AAA: 0.45, AA: 0.55, A: 0.8, BBB: 1.1, BB: 2.0, B: 3.2, "CCC/C": 8.5 };  // illustrative spreads, % (see note)
  function spreadCalc(host) {
    host.classList.add("cr", "cr-calc");
    host.innerHTML = "<p class='cr-title'>How much of a credit spread pays for defaults?</p>" +
      "<div class='cr-form'><label>Rating <select>" + Object.keys(SP5).map(function (k) { return "<option" + (k === "BBB" ? " selected" : "") + ">" + k + "</option>"; }).join("") + "</select></label>" +
      "<label>Spread over Treasuries <input type='number' step='0.05' min='0' max='30' value='1.1'> %</label>" +
      "<label>Recovery if it defaults <input type='range' min='0' max='80' step='5' value='40'> <output>40%</output></label></div>" +
      "<div class='cr-split' aria-live='polite'></div>" +
      "<p class='cr-note'>Expected loss a year ≈ S&amp;P’s average five-year cumulative default rate for the rating (1981–2024) × (1 − recovery) ÷ 5. The starting spreads are round numbers in the range such bonds have traded at in recent years, not market quotes: type in today’s spread to update.</p>";
    var sel = host.querySelector("select"), inp = host.querySelector("input[type=number]"), rec = host.querySelector("input[type=range]"), out = host.querySelector("output"), box = host.querySelector(".cr-split");
    function upd() {
      var r = sel.value, s = Math.max(0, +inp.value || 0) / 100, rr = +rec.value / 100;
      out.textContent = rec.value + "%";
      var el5 = SP5[r] / 100, loss = el5 * (1 - rr) / 5, rest = Math.max(0, s - loss), f = s > 0 ? Math.min(1, loss / s) : 0;
      box.innerHTML = "<div class='cr-split-bar' role='img' aria-label='" + pct(f, 0) + " of the spread covers expected losses'><i class='loss' style='width:" + (f * 100).toFixed(1) + "%'></i><i class='prem' style='width:" + ((1 - f) * 100).toFixed(1) + "%'></i></div>" +
        "<p><span class='cr-sw' style='background:" + PAL[1] + "'></span><b>" + pct(loss, 2) + "</b> a year covers expected default losses (" + pct(el5, 2) + " of " + r + " issuers defaulted within five years).</p>" +
        "<p><span class='cr-sw' style='background:" + PAL[0] + "'></span><b>" + pct(rest, 2) + "</b> a year is left over: pay for bearing risk that comes in clumps, for downgrades and for being hard to sell in a hurry." + (s < loss ? " At this spread, the bond doesn’t even cover its expected losses." : "") + "</p>";
    }
    sel.addEventListener("change", function () { inp.value = TYPICAL[sel.value]; upd(); });
    [inp, rec].forEach(function (x) { x.addEventListener("input", upd); });
    upd();
  }

  // ---------- CLO waterfall: losses run up from the bottom ----------
  var CLO = [ // illustrative structure: share of capital, spread over SOFR (%), name
    { t: "AAA notes", s: 0.62, c: 1.30 }, { t: "AA notes", s: 0.11, c: 1.85 }, { t: "A notes", s: 0.06, c: 2.30 },
    { t: "BBB notes", s: 0.06, c: 3.40 }, { t: "BB notes", s: 0.05, c: 6.25 }, { t: "Equity", s: 0.10, c: null }
  ];
  function waterfall(host) {
    host.classList.add("cr", "cr-calc");
    host.innerHTML = "<p class='cr-title'>A $500 million CLO: who loses what</p>" +
      "<div class='cr-form'><label>Loans defaulting each year <input type='range' min='0' max='12' step='0.5' value='2.5'> <output class='d'>2.5%</output></label>" +
      "<label>Recovery on defaulted loans <input type='range' min='20' max='90' step='5' value='60' class='r'> <output class='ro'>60%</output></label>" +
      "<label>Years <input type='range' min='1' max='8' step='1' value='5' class='y'> <output class='yo'>5</output></label></div>" +
      "<div class='cr-wf' aria-live='polite'></div>" +
      "<p class='cr-note'>Illustrative structure, close to a typical broadly syndicated CLO: tranche sizes and spreads are round numbers. Loans pay SOFR + 3.4%, SOFR is taken as 4%, the manager takes 0.4% a year, and the CLO doesn’t reinvest or trip its coverage tests, which in a real deal would divert cash from equity to the senior notes sooner.</p>";
    var d = host.querySelector("input"), r = host.querySelector(".r"), y = host.querySelector(".y"), wf = host.querySelector(".cr-wf");
    function upd() {
      var dr = +d.value / 100, rr = +r.value / 100, yrs = +y.value, size = 500, sofr = 0.04;
      host.querySelector(".d").textContent = d.value + "%"; host.querySelector(".ro").textContent = r.value + "%"; host.querySelector(".yo").textContent = yrs;
      var pool = size, lost = 0, income = 0;
      for (var k = 0; k < yrs; k++) { var def = pool * dr; lost += def * (1 - rr); income += pool * (sofr + 0.034); pool -= def; }
      var debtInt = 0;
      CLO.forEach(function (t) { if (t.c != null) debtInt += size * t.s * (sofr + t.c / 100) * yrs; });
      var fees = size * 0.004 * yrs, excess = income - debtInt - fees;
      // losses eat equity first, then each tranche upward; excess interest is the equity's first cushion
      var toAbsorb = Math.max(0, lost - Math.max(0, excess)), rows = [], cum = 0;
      for (var i = CLO.length - 1; i >= 0; i--) {
        var t = CLO[i], amt = size * t.s, hit = Math.min(amt, Math.max(0, toAbsorb - cum));
        cum += amt; rows.unshift({ t: t.t, amt: amt, hit: hit, c: t.c });
      }
      var eqCash = Math.max(0, excess) - Math.min(Math.max(0, excess), lost);
      var eq = rows[rows.length - 1], eqBack = eq.amt - eq.hit + Math.max(0, eqCash);
      var mult = eqBack / eq.amt;
      var html = "<div class='cr-stackbar'>";
      rows.forEach(function (x) {
        var hf = x.hit / x.amt;
        html += "<div class='cr-tr' style='flex:" + x.amt + "'><span class='nm'>" + x.t + "</span><span class='bx'><i style='height:" + (hf * 100).toFixed(1) + "%'></i></span><span class='v'>" + mn(x.amt) + (x.c != null ? " · SOFR+" + x.c.toFixed(2) + "%" : "") + "</span><span class='ls'>" + (x.hit > 0.05 ? "loses " + pct(hf, 0) : "paid in full") + "</span></div>";
      });
      html += "</div>";
      html += "<p>Over " + yrs + " year" + (yrs > 1 ? "s" : "") + ", defaults cost the pool <b>" + mn(lost) + "</b> (" + pct(lost / size) + "). Interest left after paying the notes and the manager: <b>" + mn(excess) + "</b>. " +
        (mult >= 1 ? "The equity gets back about <b>" + mult.toFixed(2) + "×</b> its $50 million: excess interest more than covered the losses." : eq.hit < eq.amt ? "The equity gets back about <b>" + mult.toFixed(2) + "×</b> its money." : "The equity is wiped out" + (rows[rows.length - 2].hit > 0 ? ", and losses have reached the notes above it." : ".")) + "</p>";
      wf.innerHTML = html;
    }
    [d, r, y].forEach(function (x) { x.addEventListener("input", upd); });
    upd();
  }

  // ---------- A hypothetical new issue against the issuer's own curve ----------
  function dealChart(host) {
    var body = frame(host, "A hypothetical three-part bond sale, priced against the issuer’s own curve",
      "Hypothetical company and numbers. Dots are its bonds already trading; each new bond starts at initial price talk and tightens to guidance and then the final spread as orders come in.");
    var tip = tipper(host);
    var old = [[2028, 52], [2029, 58], [2031, 70], [2033, 82], [2034, 86], [2036, 95], [2045, 118], [2048, 122], [2054, 128], [2056, 130]];
    var neu = [{ y: 2031, t: "5-year", ipt: 100, g: 82, f: 77, fair: 71 }, { y: 2036, t: "10-year", ipt: 125, g: 105, f: 100, fair: 95 }, { y: 2056, t: "30-year", ipt: 160, g: 140, f: 136, fair: 130 }];
    var W = 680, H = 300, L = 56, R = 20, T = 14, B = 34, x0 = 2026, x1 = 2066, ymx = 175;
    var X = function (y) { return L + (W - L - R) * (y - x0) / (x1 - x0); }, Y = function (v) { return T + (H - T - B) * (1 - v / ymx); };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, "class": "cr-svg", role: "img", "aria-label": "Hypothetical new bonds priced against existing bonds" }, body);
    [0, 50, 100, 150].forEach(function (g) { el("line", { x1: L, x2: W - R, y1: Y(g), y2: Y(g), "class": "cr-grid" }, svg); el("text", { x: L - 8, y: Y(g) + 4, "text-anchor": "end", "class": "cr-ax" }, svg).textContent = "+" + g + "bp"; });
    [2030, 2035, 2040, 2045, 2050, 2055].forEach(function (g) { el("text", { x: X(g), y: H - 10, "text-anchor": "middle", "class": "cr-ax" }, svg).textContent = g; });
    el("text", { x: L, y: H - 0, "class": "cr-ax" }, svg);
    old.forEach(function (o) {
      var c = el("circle", { cx: X(o[0]), cy: Y(o[1]), r: 5, fill: "var(--card)", stroke: "var(--ink2)", "stroke-width": 1.5 }, svg);
      c.addEventListener("mousemove", function (ev) { tip.show(ev, "Existing bond due " + o[0] + ": Treasuries + " + o[1] + "bp"); }); c.addEventListener("mouseleave", tip.hide);
    });
    neu.forEach(function (n) {
      var x = X(n.y) + 10;
      el("line", { x1: x, x2: x, y1: Y(n.ipt), y2: Y(n.f) + 6, stroke: PAL[1], "stroke-width": 2, "stroke-dasharray": "3 3" }, svg);
      [[n.ipt, "IPT", 0.35], [n.g, "Guidance", 0.65], [n.f, "Priced", 1]].forEach(function (p) {
        var c = el("circle", { cx: x, cy: Y(p[0]), r: p[1] === "Priced" ? 6 : 4.5, fill: PAL[1], "fill-opacity": p[2], stroke: "var(--paper)", "stroke-width": 1.5 }, svg);
        c.addEventListener("mousemove", function (ev) { tip.show(ev, "<b>New " + n.t + "</b><br>" + p[1] + ": Treasuries + " + p[0] + "bp<br>Concession to its own curve: " + (p[0] - n.fair) + "bp"); }); c.addEventListener("mouseleave", tip.hide);
      });
      el("text", { x: x, y: Y(n.ipt) - 8, "class": "cr-dl", "text-anchor": "middle" }, svg).textContent = n.t;
    });
    var lg = h("p", "cr-legend"); lg.innerHTML = "<span><i style='background:var(--ink2)'></i>Existing bonds</span><span><i style='background:" + PAL[1] + "'></i>New bonds: initial talk → guidance → final</span>";
    host.insertBefore(lg, body);
    var t = h("div", "tbl-wrap");
    t.innerHTML = "<table class='tbl'><thead><tr><th>New bond</th><th>Initial talk</th><th>Guidance</th><th>Priced</th><th>Issuer's own curve</th><th>Concession</th></tr></thead><tbody>" +
      neu.map(function (n) { return "<tr><th>" + n.t + "</th><td>+" + n.ipt + "</td><td>+" + n.g + "</td><td><b>+" + n.f + "</b></td><td>+" + n.fair + "</td><td>" + (n.f - n.fair) + "bp</td></tr>"; }).join("") + "</tbody></table>";
    host.insertBefore(t, host.querySelector(".cr-note"));
  }

  function run(id, fn) { var e = document.getElementById(id); if (e) fn(e); }
  window.CreditCharts = {
    init: function () {
      run("crSpread", spreadCalc);
      run("crWaterfall", waterfall);
      run("crDeal", dealChart);
      var need = ["crHolders", "crBorrow", "crPcHolders", "crPcBorrowers", "crAbsHolders"].some(function (id) { return document.getElementById(id); });
      if (!need) return;
      data().then(function (D) {
        var q = D.latest.slice(0, 4) + ":" + D.latest.slice(4);
        run("crHolders", function (e) { hbar(e, D.corpHolders, { title: "Who owns US corporate bonds, " + q, share: true, total: D.corpHoldersTotal, note: "All corporate bonds issued by US companies, banks, finance companies and securitizations: " + bn(D.corpHoldersTotal) + ". Source: Federal Reserve, From-Whom-to-Whom data." }); });
        run("crBorrow", function (e) {
          lines(e, D.borrow.dates, D.borrow.series, { title: "How US nonfinancial companies borrow", note: "Debt outstanding of nonfinancial corporations, end of each year from 1960 and " + q + ". Bonds are measured at market value, so the dip in 2022 is falling bond prices, not repayment. “Other loans” are mostly from finance companies, the government and other nonbank lenders. Source: Federal Reserve, From-Whom-to-Whom data." });
        });
        run("crPcHolders", function (e) {
          var pc = D.privateCredit;
          stack(e, pc.dates, pc.holders, { title: "Private credit loans, by lender", note: "Loans made by private credit vehicles to US and foreign borrowers, end of each year and " + q + ". The Financial Accounts start this series in 2012. Source: Federal Reserve, From-Whom-to-Whom data." });
        });
        run("crPcBorrowers", function (e) { hbar(e, D.privateCredit.borrowers, { title: "Who borrows the private credit loans, " + q, share: true, color: PAL[2], note: "Source: Federal Reserve, From-Whom-to-Whom data." }); });
        run("crAbsHolders", function (e) { hbar(e, D.abs.holders.slice().sort(function (a, b) { return b[1] - a[1]; }), { title: "Who owns bonds issued by securitizations, " + q, share: true, total: D.abs.bonds, color: PAL[2], note: "Bonds issued by US private-label asset-backed securities issuers: " + bn(D.abs.bonds) + ". Agency mortgage securities are counted separately. Source: Federal Reserve, From-Whom-to-Whom data." }); });
      }).catch(function (err) { ["crHolders", "crBorrow", "crPcHolders", "crPcBorrowers", "crAbsHolders"].forEach(function (id) { run(id, function (e) { fail(e, err); }); }); });
    }
  };
})();

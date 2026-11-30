/* Tiny SVG chart helpers: line charts with a hover crosshair, ranked horizontal bars.
   Colours come from CSS tokens (--s1, --s2, --s3, --note...), so charts follow light/dark mode. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function tx(parent, x, y, s, cls, anchor) {
    var t = el("text", { x: x, y: y, "class": cls, "text-anchor": anchor || "start" }, parent);
    t.textContent = s;
    return t;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function niceTicks(min, max, n) {
    var span = max - min, step = Math.pow(10, Math.floor(Math.log10(span / n)));
    var err = span / n / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var out = [];
    for (var v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }

  // Draw at the width the chart actually gets on screen (up to its design width), so text stays
  // at its real size on phones instead of being shrunk along with a 720-unit drawing.
  function fitWidth(host, w) {
    var avail = host.clientWidth || 0;
    return avail && avail < w ? Math.max(280, Math.round(avail)) : w;
  }
  var tracked = [];
  function track(host, fn, cfg) {
    if (!host._hewChart) tracked.push(host);
    host._hewChart = { fn: fn, cfg: cfg, w: host.clientWidth };
  }
  var resizeT = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      tracked.forEach(function (h) {
        var c = h._hewChart, w = h.clientWidth;
        if (w && Math.abs(w - c.w) > 4) c.fn(h, c.cfg);
      });
    }, 150);
  });

  // ---------- Line chart ----------
  function line(host, cfg) {
    host.innerHTML = "";
    host.classList.add("chart");
    track(host, line, cfg);
    var W = fitWidth(host, cfg.w || 720), H = cfg.h || 320;
    var m = { t: 16, r: cfg.labelRight === false ? 18 : 92, b: 34, l: 52 };
    if (cfg.margin) for (var k in cfg.margin) m[k] = cfg.margin[k];
    var xs = [], ys = [];
    cfg.series.forEach(function (s) { s.data.forEach(function (p) { xs.push(p[0]); if (p[1] !== null) ys.push(p[1]); }); });
    var x0 = cfg.x && cfg.x.min !== undefined ? cfg.x.min : Math.min.apply(null, xs);
    var x1 = cfg.x && cfg.x.max !== undefined ? cfg.x.max : Math.max.apply(null, xs);
    var y0 = cfg.y && cfg.y.min !== undefined ? cfg.y.min : Math.min(0, Math.min.apply(null, ys));
    var y1 = cfg.y && cfg.y.max !== undefined ? cfg.y.max : Math.max.apply(null, ys) * 1.08;
    var fx = function (v) { return m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r); };
    var fy = function (v) { return H - m.b - (v - y0) / (y1 - y0) * (H - m.t - m.b); };
    var xf = (cfg.x && cfg.x.fmt) || function (v) { return v; };
    var yf = (cfg.y && cfg.y.fmt) || function (v) { return v; };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": cfg.aria || "Line chart" }, host);
    // shaded periods
    (cfg.shade || []).forEach(function (s) {
      el("rect", { x: fx(s[0]), y: m.t, width: Math.max(1, fx(s[1]) - fx(s[0])), height: H - m.t - m.b, "class": "shade" }, svg);
    });
    var g = el("g", { "class": "grid" }, svg), ax = el("g", { "class": "axis" }, svg);
    var yt = (cfg.y && cfg.y.ticks) || niceTicks(y0, y1, 5);
    yt.forEach(function (v) {
      el("line", { x1: m.l, x2: W - m.r, y1: fy(v), y2: fy(v) }, g);
      tx(ax, m.l - 8, fy(v) + 4, yf(v), "", "end");
    });
    if (y0 < 0 && y1 > 0) el("line", { x1: m.l, x2: W - m.r, y1: fy(0), y2: fy(0), "class": "zero" }, svg);
    var xt = (cfg.x && cfg.x.ticks) || niceTicks(x0, x1, 6);
    // On narrow charts, drop tick labels that would collide, always keeping the last one
    var labW = Math.max.apply(null, xt.map(function (v) { return String(xf(v)).length; })) * 6.8 + 10, kept = [];
    xt.forEach(function (v) { if (!kept.length || fx(v) - fx(kept[kept.length - 1]) >= labW) kept.push(v); });
    var lastT = xt[xt.length - 1];
    if (kept[kept.length - 1] !== lastT) { if (kept.length > 1 && fx(lastT) - fx(kept[kept.length - 1]) < labW) kept.pop(); kept.push(lastT); }
    kept.forEach(function (v) { tx(ax, fx(v), H - m.b + 20, xf(v), "", "middle"); });
    // annotations (vertical rules)
    (cfg.ann || []).forEach(function (a) {
      var ag = el("g", { "class": "ann" }, svg);
      el("line", { x1: fx(a.x), x2: fx(a.x), y1: m.t, y2: H - m.b }, ag);
      tx(ag, fx(a.x) + (a.left ? -5 : 5), m.t + 12 + (a.dy || 0), a.label, "", a.left ? "end" : "start");
    });
    // series
    cfg.series.forEach(function (s) {
      var d = "", started = false;
      s.data.forEach(function (p) {
        if (p[1] === null) { started = false; return; }
        d += (started ? "L" : "M") + fx(p[0]).toFixed(1) + "," + fy(p[1]).toFixed(1);
        started = true;
      });
      if (s.area) {
        var first = s.data[0], last = s.data[s.data.length - 1];
        el("path", { d: d + "L" + fx(last[0]) + "," + fy(Math.max(y0, 0)) + "L" + fx(first[0]) + "," + fy(Math.max(y0, 0)) + "Z", "class": "area", style: "fill:" + s.color }, svg);
      }
      el("path", { d: d, "class": "series", style: "stroke:" + s.color + (s.dash ? ";stroke-dasharray:" + s.dash : "") }, svg);
      if (cfg.labelRight !== false) {
        var lp = null;
        for (var i = s.data.length - 1; i >= 0; i--) if (s.data[i][1] !== null) { lp = s.data[i]; break; }
        if (lp) {
          var ly = fy(lp[1]) + 4 + (s.ldy || 0);
          tx(svg, fx(lp[0]) + 8, ly, s.name, "lbl");
          if (s.showLast !== false) tx(svg, fx(lp[0]) + 8, ly + 15, yf(lp[1]), "lbl2");
        }
      }
    });
    // hover layer
    var xh = el("line", { "class": "xh", y1: m.t, y2: H - m.b }, svg);
    var dots = cfg.series.map(function (s) { return el("circle", { r: 4.5, "class": "dot", style: "fill:" + s.color + ";opacity:0" }, svg); });
    var tip = document.createElement("div");
    tip.className = "tip";
    host.appendChild(tip);
    var allX = [];
    cfg.series[0].data.forEach(function (p) { allX.push(p[0]); });
    var hit = el("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: "transparent" }, svg);
    function move(ev) {
      var r = svg.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width * W;
      var best = allX[0], bd = Infinity;
      allX.forEach(function (v) { var dd = Math.abs(fx(v) - px); if (dd < bd) { bd = dd; best = v; } });
      var X = fx(best);
      xh.setAttribute("x1", X); xh.setAttribute("x2", X);
      var rows = "", topY = H;
      cfg.series.forEach(function (s, si) {
        var p = null;
        for (var i = 0; i < s.data.length; i++) if (s.data[i][0] === best) { p = s.data[i]; break; }
        if (!p || p[1] === null) { dots[si].style.opacity = 0; return; }
        dots[si].setAttribute("cx", X); dots[si].setAttribute("cy", fy(p[1])); dots[si].style.opacity = 1;
        topY = Math.min(topY, fy(p[1]));
        rows += "<br><i style=\"background:" + s.color + "\"></i>" + esc(s.name) + ": <b>" + esc((cfg.tipFmt || yf)(p[1])) + "</b>";
      });
      tip.innerHTML = "<b>" + esc((cfg.tipX || xf)(best)) + "</b>" + rows;
      tip.style.left = (X / W * r.width) + "px";
      tip.style.top = (topY / H * r.height) + "px";
      host.classList.add("hov");
    }
    hit.addEventListener("pointermove", move);
    hit.addEventListener("pointerdown", move);
    hit.addEventListener("pointerleave", function () { host.classList.remove("hov"); dots.forEach(function (d) { d.style.opacity = 0; }); });
    if (cfg.table !== false) table(host, cfg, xf, yf);
    return { fx: fx, fy: fy, svg: svg };
  }

  function table(host, cfg, xf, yf) {
    var d = document.createElement("details");
    d.className = "tview";
    var h = "<summary>Show the data as a table</summary><div class=\"tbl-wrap\"><table class=\"tbl\"><thead><tr><th>" + esc(cfg.xName || "") + "</th>";
    cfg.series.forEach(function (s) { h += "<th class=\"r\">" + esc(s.name) + "</th>"; });
    h += "</tr></thead><tbody>";
    var xsSeen = [];
    cfg.series[0].data.forEach(function (p) { xsSeen.push(p[0]); });
    var step = Math.max(1, Math.round(xsSeen.length / (cfg.tableRows || 40)));
    xsSeen.forEach(function (x, i) {
      if (i % step && i !== xsSeen.length - 1) return;
      h += "<tr><th>" + esc((cfg.tipX || xf)(x)) + "</th>";
      cfg.series.forEach(function (s) {
        var v = null;
        s.data.forEach(function (p) { if (p[0] === x) v = p[1]; });
        h += "<td class=\"r\">" + (v === null ? "–" : esc((cfg.tipFmt || yf)(v))) + "</td>";
      });
      h += "</tr>";
    });
    d.innerHTML = h + "</tbody></table></div>";
    host.appendChild(d);
  }

  // ---------- Ranked horizontal bars ----------
  function bars(host, cfg) {
    host.innerHTML = "";
    host.classList.add("chart");
    track(host, bars, cfg);
    var items = cfg.items, n = items.length;
    var W = fitWidth(host, cfg.w || 720), rowH = cfg.rowH || 34, lw = cfg.labelW || 190, vw = cfg.valueW || 92;
    // Too narrow for label, bar and value side by side: put each label above its bar
    var stacked = W < lw + vw + 160;
    if (stacked) { rowH = 48; lw = 0; }
    var H = n * rowH + 8;
    var max = cfg.max || Math.max.apply(null, items.map(function (d) { return d.v; }));
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": cfg.aria || "Bar chart" }, host);
    var tip = document.createElement("div");
    tip.className = "tip";
    host.appendChild(tip);
    items.forEach(function (d, i) {
      var y = i * rowH + 4, bw = Math.max(2, (W - lw - vw - 8) * d.v / max);
      var g = el("g", {}, svg);
      var barY = stacked ? y + 21 : y + 7, barH = stacked ? 16 : rowH - 14, midY = barY + barH / 2 + 4;
      if (stacked) tx(g, 0, y + 14, d.label, "lbl");
      else tx(g, lw - 10, midY, d.label, "lbl", "end");
      el("rect", { x: lw, y: barY, width: bw, height: barH, rx: 4, style: "fill:" + (d.color || cfg.color || "var(--note)") }, g);
      tx(g, lw + bw + 8, midY, (cfg.fmt || String)(d.v), "lbl2");
      var hr = el("rect", { x: 0, y: y, width: W, height: rowH, fill: "transparent" }, g);
      hr.addEventListener("pointerenter", function () {
        var r = svg.getBoundingClientRect();
        tip.innerHTML = "<b>" + esc(d.label) + "</b><br>" + esc((cfg.fmt || String)(d.v)) + (d.note ? "<br>" + esc(d.note) : "");
        tip.style.left = ((lw + bw / 2) / W * r.width) + "px";
        tip.style.top = ((y + 6) / H * r.height) + "px";
        host.classList.add("hov");
      });
      hr.addEventListener("pointerleave", function () { host.classList.remove("hov"); });
    });
    if (cfg.table !== false) {
      var dt = document.createElement("details");
      dt.className = "tview";
      dt.innerHTML = "<summary>Show the data as a table</summary><div class=\"tbl-wrap\"><table class=\"tbl\"><tbody>" +
        items.map(function (d) { return "<tr><th>" + esc(d.label) + "</th><td class=\"r\">" + esc((cfg.fmt || String)(d.v)) + "</td></tr>"; }).join("") + "</tbody></table></div>";
      host.appendChild(dt);
    }
  }

  window.HEWChart = { line: line, bars: bars, el: el, tx: tx, niceTicks: niceTicks };
})();

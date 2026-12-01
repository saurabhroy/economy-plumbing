/* Flow map engine: draws an interactive SVG map of who pays whom from a small data model
   (bands, nodes, edges, details, stories) and plays step-by-step stories over it.
   Used by the home page (US money system) and the foreign-central-banks chapter (global dollar flows). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(parent, x, y, str, cls, anchor) {
    var t = el("text", { x: x, y: y, "class": cls }, parent);
    if (anchor) t.setAttribute("text-anchor", anchor);
    t.textContent = str;
    return t;
  }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  // One caption bar and one detail sheet per page, shared by every map on it
  var cap, capTitle, capStep, capText, capPrev, capNext, sheet, sheetKind, sheetTitle, sheetBody, active = null;
  function ensureChrome() {
    if (cap) return;
    cap = h("div", "caption");
    cap.hidden = true;
    cap.setAttribute("role", "region"); cap.setAttribute("aria-live", "polite"); cap.setAttribute("aria-label", "Story");
    cap.innerHTML = '<div class="cap-head"><strong></strong><span></span></div><p class="cap-text"></p><div class="cap-btns"><button type="button" data-a="exit">Close story</button><span class="spacer"></span><button type="button" data-a="prev">Back</button><button type="button" data-a="next" class="primary">Next</button></div>';
    document.body.appendChild(cap);
    capTitle = cap.querySelector("strong"); capStep = cap.querySelector(".cap-head span"); capText = cap.querySelector(".cap-text");
    capPrev = cap.querySelector('[data-a="prev"]'); capNext = cap.querySelector('[data-a="next"]');
    cap.querySelector('[data-a="exit"]').addEventListener("click", function () { if (active) active.endStory(); });
    capPrev.addEventListener("click", function () { if (active) active.prev(); });
    capNext.addEventListener("click", function () { if (active) active.next(); });
    sheet = h("aside", "sheet");
    sheet.hidden = true;
    sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-labelledby", "fmSheetTitle");
    sheet.innerHTML = '<button type="button" class="sheet-close" aria-label="Close">×</button><p class="sheet-kind"></p><h2 id="fmSheetTitle"></h2><div class="sheet-body"></div>';
    document.body.appendChild(sheet);
    sheetKind = sheet.querySelector(".sheet-kind"); sheetTitle = sheet.querySelector("h2"); sheetBody = sheet.querySelector(".sheet-body");
    sheet.querySelector(".sheet-close").addEventListener("click", function () { if (active) active.closeSheet(false); });
    document.addEventListener("keydown", function (ev) {
      if (!active) return;
      if (ev.key === "Escape") {
        if (!sheet.hidden) active.closeSheet(false); else if (active.cur) active.endStory();
      } else if (active.cur && sheet.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        if (ev.key === "ArrowRight") active.next();
        if (ev.key === "ArrowLeft") active.prev();
      }
    });
  }

  function FlowMap(cfg) {
    ensureChrome();
    var self = this;
    var W = cfg.width, H = cfg.height, NODES = cfg.nodes, EDGES = cfg.edges, DETAILS = cfg.details || {}, STORIES = cfg.stories || {};
    var host = cfg.host;
    host.classList.add("fm");
    if (cfg.big) host.classList.add("big");
    if (cfg.minWidth) host.style.setProperty("--map-min", cfg.minWidth + "px");
    var EDGE_BY = {};
    EDGES.forEach(function (e) { EDGE_BY[e.id] = e; });
    function nameOf(id) { return (DETAILS[id] && DETAILS[id].title) || NODES[id].t; }
    function sayOf(e) { return e.say || (e.l ? e.l.replace(/\n/g, " ") : nameOf(e.a) + " to " + nameOf(e.b)); }
    var KIND_NAME = { sec: "Securities or collateral moving", money: "Money flow", fx: "Money crossing borders or currencies", risk: "Protection or guarantee", infl: "Rule, rating or decision" };
    if (cfg.kindNames) Object.keys(cfg.kindNames).forEach(function (k) { KIND_NAME[k] = cfg.kindNames[k]; });

    // Controls and legend
    var ctr = h("div", "controls");
    ctr.setAttribute("role", "group"); ctr.setAttribute("aria-label", "Stories");
    ctr.appendChild(h(cfg.headingTag || "h2", "ch", cfg.storyLabel || "Play a story"));
    var storyBtns = [];
    (cfg.storyOrder || Object.keys(STORIES)).forEach(function (id) {
      var s = STORIES[id];
      var b = h("button", "story-btn" + (s.tone ? " " + s.tone : ""), s.name);
      b.type = "button"; b.setAttribute("aria-pressed", "false"); b.dataset.story = id;
      b.addEventListener("click", function () { if (self.cur && self.cur.id === id) self.endStory(); else self.startStory(id); });
      storyBtns.push(b); ctr.appendChild(b);
    });
    host.appendChild(ctr);
    // Legend: one rule for every arrow, then one entry per arrow style used on this map.
    // With cfg.filters, each entry is also a toggle that hides or shows that style.
    var KINDS = {};
    EDGES.forEach(function (e) { KINDS[e.k] = 1; });
    var hasSec = Object.keys(NODES).some(function (id) { return NODES[id].k === "security" || NODES[id].k === "mbs"; });
    var LT = cfg.legendText || {};
    var LEG = {
      money: LT.money || "Money moving: the arrow points to whoever receives it",
      fx: LT.fx || "Money crossing a border or changing currency",
      risk: LT.risk || "Protection: who covers whose losses (dotted)",
      infl: LT.infl || "Rules, ratings or decisions: no money moves (dashed)",
      sec: LT.sec || "Securities or collateral moving: the arrow points to whoever receives them"
    };
    var COL = { sec: "var(--cert-edge)", money: "var(--note)", fx: "var(--sky)", risk: "var(--plum)", infl: "var(--slate)" };
    function swatch(k) {
      var dash = k === "infl" ? ' stroke-dasharray="5 4"' : k === "risk" ? ' stroke-dasharray="1.5 4.5" stroke-linecap="round"' : "";
      return '<svg width="34" height="12" aria-hidden="true"><line x1="1" y1="6" x2="26" y2="6" style="stroke:' + COL[k] + '" stroke-width="' + (k === "risk" ? 2.6 : 2) + '"' + dash + '/><path d="M24 1 L33 6 L24 11z" style="fill:' + COL[k] + '"/></svg>';
    }
    if (cfg.legendLead !== false) {
      host.appendChild(h("p", "legend-lead", cfg.legendLead ||
        "<b>How to read the arrows:</b> an arrow points the way money moves, and its label says what the money pays for. Whatever the money buys (a bond, a share, a deposit, a promise) goes the other way. A two-headed arrow means money flows both ways. Tap any arrow or box for the full explanation."));
    }
    var leg = h("ul", "legend" + (cfg.filters ? " filters" : ""));
    leg.setAttribute("aria-label", cfg.filters ? "Legend. Tap an arrow style to hide or show it" : "Legend");
    var legHtml = "";
    ["money", "sec", "fx", "risk", "infl"].forEach(function (k) {
      if (!KINDS[k] && !(k === "fx" && cfg.fxLegend)) return;
      legHtml += cfg.filters
        ? '<li><button type="button" data-k="' + k + '" aria-pressed="true">' + swatch(k) + LEG[k] + "</button></li>"
        : "<li>" + swatch(k) + LEG[k] + "</li>";
    });
    if (Object.keys(NODES).some(function (id) { return NODES[id].k === "contract"; })) legHtml += '<li><svg width="22" height="16" aria-hidden="true"><rect x="1" y="1" width="20" height="14" rx="3" style="fill:var(--plum-soft);stroke:var(--plum)"/></svg>' + (LT.contract || "A contract that shifts risk from one side to the other") + "</li>";
    if (hasSec) legHtml += '<li><svg width="22" height="16" aria-hidden="true"><rect x="1" y="1" width="20" height="14" rx="3" style="fill:var(--cert);stroke:var(--cert-edge)"/></svg>' + (LT.security || "A security: an IOU or share that can be bought and sold") + "</li>";
    leg.innerHTML = legHtml;
    host.appendChild(leg);
    var wrap = h("div", "wrap");
    host.appendChild(wrap);
    var svg = el("svg", { "class": "map intro", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": cfg.aria || "Map" }, wrap);
    var defs = el("defs", {}, svg);
    var mid = cfg.idPrefix || "fm";
    ["money", "sec", "fx", "infl", "risk", "seal"].forEach(function (k) {
      var mk = el("marker", { id: mid + "-m-" + k, "class": "mk-" + k, viewBox: "0 0 10 10", refX: 9, refY: 5, markerUnits: "userSpaceOnUse", markerWidth: k === "infl" ? 10 : 11, markerHeight: k === "infl" ? 10 : 11, orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0,0 L10,5 L0,10 z" }, mk);
    });
    var L = {};
    ["bands", "groups", "edges", "hits", "blabels", "nodes", "labels"].forEach(function (k) { L[k] = el("g", {}, svg); });
    var hint = h("div", "mobile-hint", '<span>Drag sideways to see the whole map.</span><button type="button" class="pill" aria-pressed="false">Show whole map</button>');
    host.appendChild(hint);
    host.appendChild(h("p", "tap-hint", cfg.tapHint || "Tap any box to see what it does and what it connects to."));
    var fitBtn = hint.querySelector("button");
    fitBtn.addEventListener("click", function () {
      var fit = wrap.classList.toggle("fit");
      fitBtn.textContent = fit ? "Zoom back in" : "Show whole map";
      fitBtn.setAttribute("aria-pressed", fit ? "true" : "false");
    });
    if (cfg.big) {
      var checkOverflow = function () {
        if (!wrap.classList.contains("fit")) host.classList.toggle("overflows", wrap.scrollWidth > wrap.clientWidth + 2);
      };
      window.addEventListener("resize", checkOverflow);
      requestAnimationFrame(checkOverflow);
    }
    if (cfg.filters) {
      leg.addEventListener("click", function (ev) {
        var b = ev.target.closest("button[data-k]");
        if (!b) return;
        var on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", on ? "true" : "false");
        svg.classList.toggle("hide-" + b.dataset.k, !on);
      });
    }

    var BANDS = cfg.bands;
    function bandOf(n) {
      for (var i = BANDS.length - 1; i >= 0; i--) {
        var b = BANDS[i], bx = b.x || 0, bw = b.w || W;
        if (n.y >= b.y && n.x >= bx && n.x < bx + bw) return i;
      }
      return 0;
    }
    BANDS.forEach(function (b, i) {
      var bx = b.x || 6, bw = b.w || (W - 12);
      var g = el("g", { "class": "band-g", style: "--d:" + (i * 0.14) + "s" }, L.bands);
      el("rect", { x: bx, y: b.y + 4, width: bw, height: b.h - 8, rx: 16, "class": "band" + (b.world ? " world" : i % 2 ? " alt" : "") }, g);
      var lg = el("g", { "class": "band-g", style: "--d:" + (i * 0.14) + "s" }, L.blabels);
      var pill = el("rect", { rx: 6, "class": "band-pill" }, lg);
      var bt = text(lg, bx + 16, b.y + 30, b.t, "band-t");
      var bb = bt.getBBox();
      pill.setAttribute("x", bb.x - 6); pill.setAttribute("y", bb.y - 2);
      pill.setAttribute("width", bb.width + 12); pill.setAttribute("height", bb.height + 4);
      if (b.world) pill.setAttribute("style", "fill:transparent");
    });

    // Nodes
    var nodeEls = {};
    Object.keys(NODES).forEach(function (id) {
      var n = NODES[id];
      var layer = n.k === "group" ? L.groups : L.nodes;
      var label = n.t + (n.s ? ". " + n.s.join(" ") : "") + (n.badge ? ". Rated " + n.badge : "");
      var g = el("g", { "class": "node k-" + n.k, "data-id": id, tabindex: 0, role: "button", "aria-label": label, style: "--d:" + (bandOf(n) * 0.14 + 0.05) + "s" }, layer);
      nodeEls[id] = g;
      if (n.k === "fed") {
        el("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: 14, "class": "fed-plate box" }, g);
        el("rect", { x: n.x + 6, y: n.y + 6, width: n.w - 12, height: n.h - 12, rx: 9, "class": "fed-inner" }, g);
        text(g, n.x + 22, n.y + 42, n.t, "fed-title");
        if (window.HEW_ICON_PATHS) { var fi = el("svg", { x: n.x + n.w - 50, y: n.y + 18, width: 30, height: 30, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round", "class": "fed-ico", "aria-hidden": "true" }, g); fi.innerHTML = window.HEW_ICON_PATHS.central; }
        n.s.forEach(function (s, i) { text(g, n.x + 22, n.y + 66 + i * 17, s, "fed-sub"); });
        el("line", { x1: n.x + 22, y1: n.y + 102, x2: n.x + n.w - 22, y2: n.y + 102, "class": "fed-rule" }, g);
        n.rates.forEach(function (r, i) {
          text(g, n.x + 22, n.y + 128 + i * 24, r[0], "fed-rl");
          text(g, n.x + n.w - 22, n.y + 128 + i * 24, r[1], "fed-rv", "end");
        });
        return;
      }
      if (n.k === "chip") {
        el("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: n.h / 2, "class": "box" }, g);
        text(g, n.x + n.w / 2, n.y + n.h / 2 + 4.5, n.t, "chip-t", "middle");
        return;
      }
      if (n.k === "corp") {
        el("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: 10, "class": "box" }, g);
        text(g, n.x + 14, n.y + 21, n.t, "c-title");
        text(g, n.x + 14, n.y + 38, n.s[0], "c-sub");
        if (n.badge) {
          el("rect", { x: n.x + n.w - 56, y: n.y + 11, width: 44, height: 24, rx: 6, "class": "badge" + (n.junk ? " junk" : "") }, g);
          text(g, n.x + n.w - 34, n.y + 28, n.badge, "badge-t" + (n.junk ? " junk" : ""), "middle");
        }
        return;
      }
      el("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: n.k === "group" ? 16 : 12, "class": "box" }, g);
      if (n.big && window.HEW_ICON_PATHS) {
        var bs = Math.min(n.w, n.h) * 0.42;
        var bi = el("svg", { x: n.x + (n.w - bs) / 2, y: n.y + n.h * 0.55 - bs / 2, width: bs, height: bs, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.1, "stroke-linecap": "round", "stroke-linejoin": "round", "class": "n-bigico", "aria-hidden": "true" }, g);
        bi.innerHTML = window.HEW_ICON_PATHS[n.big] || "";
      }
      if (n.icon && window.HEW_ICON_PATHS) {
        var ic = el("svg", { x: n.x + n.w - 34, y: n.y + 10, width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round", "class": "n-ico", "aria-hidden": "true" }, g);
        ic.innerHTML = window.HEW_ICON_PATHS[n.icon] || "";
      }
      text(g, n.x + 14, n.y + 28, n.t, "n-title");
      (n.s || []).forEach(function (s, i) { text(g, n.x + 14, n.y + 50 + i * 17, s, "n-sub"); });
      if (n.k === "mbs") {
        var ix = n.x + 14, iw = n.w - 28, y0 = n.y + 82;
        [["s", 48, "Senior: paid first"], ["m", 32, "Mezzanine"], ["e", 26, "Equity: loses first"]].forEach(function (t) {
          el("rect", { x: ix, y: y0, width: iw, height: t[1], rx: 4, "class": "tr " + t[0] }, g);
          text(g, ix + 10, y0 + t[1] / 2 + 4.5, t[2], "tr-t");
          if (t[0] === "s") text(g, ix + iw - 10, y0 + t[1] / 2 + 4.5, "AAA", "tr-r", "end");
          y0 += t[1] + 4;
        });
      }
    });

    // Edges
    function anchor(n, side, off) {
      off = off || 0;
      var gap = 3;
      switch (side) {
        case "top": return { x: n.x + n.w * (0.5 + off), y: n.y - gap, nx: 0, ny: -1 };
        case "bottom": return { x: n.x + n.w * (0.5 + off), y: n.y + n.h + gap, nx: 0, ny: 1 };
        case "left": return { x: n.x - gap, y: n.y + n.h * (0.5 + off), nx: -1, ny: 0 };
        default: return { x: n.x + n.w + gap, y: n.y + n.h * (0.5 + off), nx: 1, ny: 0 };
      }
    }
    function autoSides(a, b) {
      if (b.y >= a.y + a.h) return ["bottom", "top"];
      if (b.y + b.h <= a.y) return ["top", "bottom"];
      return b.x > a.x ? ["right", "left"] : ["left", "right"];
    }
    function bez(p0, c1, c2, p3, t) {
      var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      return { x: a * p0.x + b * c1.x + c * c2.x + d * p3.x, y: a * p0.y + b * c1.y + c * c2.y + d * p3.y };
    }
    var edgeEls = {};
    function setMarkers(rec, on, tone) {
      var k = on && tone === "crisis" ? "seal" : rec.def.k;
      var u = "url(#" + mid + "-m-" + k + ")";
      rec.path.setAttribute("marker-end", u);
      if (rec.def.both) rec.path.setAttribute("marker-start", u);
    }
    EDGES.forEach(function (e) {
      var A = NODES[e.a], B = NODES[e.b];
      var sides = autoSides(A, B);
      var p0 = anchor(A, e.fs || sides[0], e.fo);
      var p3 = anchor(B, e.ts || sides[1], e.to);
      var dist = Math.hypot(p3.x - p0.x, p3.y - p0.y);
      var d = e.curve || Math.max(20, Math.min(150, dist * 0.45));
      var c1 = { x: p0.x + p0.nx * d, y: p0.y + p0.ny * d };
      var c2 = { x: p3.x + p3.nx * d, y: p3.y + p3.ny * d };
      var dstr = "M" + p0.x + "," + p0.y + " C" + c1.x + "," + c1.y + " " + c2.x + "," + c2.y + " " + p3.x + "," + p3.y;
      var path = el("path", {
        d: dstr, "class": "edge " + e.k, "data-id": e.id, style: "--d:" + (0.7 + bandOf(B) * 0.08) + "s"
      }, L.edges);
      // A wide invisible stroke on top so thin arrows are easy to tap
      var hit = el("path", { d: dstr, "class": "edge-hit " + e.k, "data-edge": e.id }, L.hits);
      el("title", {}, hit).textContent = sayOf(e);
      var rec = { path: path, def: e, label: null };
      edgeEls[e.id] = rec;
      setMarkers(rec, false);
      if (e.l) {
        var pt = bez(p0, c1, c2, p3, e.lt || 0.5);
        var cx = pt.x + (e.ldx || 0), cy = pt.y + (e.ldy || 0);
        var lines = e.l.split("\n");
        var lg = el("g", { "class": "elabel k-" + e.k, "data-edge": e.id, style: "--d:" + (0.8 + bandOf(B) * 0.08) + "s" }, L.labels);
        var r = el("rect", { rx: 6 }, lg);
        var lh = 15, top = cy - (lines.length * lh) / 2 + 11;
        var t = el("text", { x: cx, "text-anchor": "middle" }, lg);
        lines.forEach(function (ln, j) { var ts = el("tspan", { x: cx, y: top + j * lh }, t); ts.textContent = ln; });
        var bb = t.getBBox();
        r.setAttribute("x", bb.x - 6); r.setAttribute("y", bb.y - 3);
        r.setAttribute("width", bb.width + 12); r.setAttribute("height", bb.height + 6);
        rec.label = lg;
      }
    });

    requestAnimationFrame(function () {
      if (wrap.scrollWidth > wrap.clientWidth + 2) {
        var sc = svg.getBoundingClientRect().width / W;
        wrap.scrollLeft = Math.max(0, (cfg.center || W / 2) * sc - wrap.clientWidth / 2);
      }
    });
    setTimeout(function () { svg.classList.remove("intro"); }, 2200);

    function setFocus(nodes, edges, tone) {
      svg.classList.add("focus");
      svg.classList.toggle("crisis", tone === "crisis");
      var on = {};
      nodes.forEach(function (id) { on[id] = 1; if (NODES[id] && NODES[id].parent) on[NODES[id].parent] = 1; });
      Object.keys(nodeEls).forEach(function (id) { nodeEls[id].classList.toggle("on", !!on[id]); });
      var eon = {};
      edges.forEach(function (id) { eon[id] = 1; });
      Object.keys(edgeEls).forEach(function (id) {
        var r = edgeEls[id], isOn = !!eon[id];
        r.path.classList.toggle("on", isOn);
        if (r.label) r.label.classList.toggle("on", isOn);
        setMarkers(r, isOn, tone);
      });
    }
    function clearFocus() {
      svg.classList.remove("focus", "crisis");
      Object.keys(nodeEls).forEach(function (id) { nodeEls[id].classList.remove("on"); });
      Object.keys(edgeEls).forEach(function (id) {
        var r = edgeEls[id];
        r.path.classList.remove("on");
        if (r.label) r.label.classList.remove("on");
        setMarkers(r, false);
      });
    }
    function neighbors(id) {
      var base = {}; base[id] = 1;
      Object.keys(NODES).forEach(function (k) { if (NODES[k].parent === id) base[k] = 1; });
      var nodes = Object.keys(base), edges = [];
      EDGES.forEach(function (e) {
        if (base[e.a] || base[e.b]) {
          edges.push(e.id);
          if (nodes.indexOf(e.a) < 0) nodes.push(e.a);
          if (nodes.indexOf(e.b) < 0) nodes.push(e.b);
        }
      });
      return { nodes: nodes, edges: edges };
    }
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function bringIntoView(ids) {
      if (!ids.length) return;
      var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      ids.forEach(function (id) {
        var n = NODES[id];
        x1 = Math.min(x1, n.x); y1 = Math.min(y1, n.y);
        x2 = Math.max(x2, n.x + n.w); y2 = Math.max(y2, n.y + n.h);
      });
      var sr = svg.getBoundingClientRect();
      var scale = sr.width / W;
      var behavior = reduceMotion ? "auto" : "smooth";
      if (wrap.scrollWidth > wrap.clientWidth + 2) {
        var cx = ((x1 + x2) / 2) * scale;
        wrap.scrollTo({ left: Math.max(0, cx - wrap.clientWidth / 2), behavior: behavior });
      }
      var capH = cap.hidden ? 0 : cap.offsetHeight + 24;
      var viewTop = 70, viewBottom = window.innerHeight - capH;
      var top = sr.top + y1 * scale, bottom = sr.top + y2 * scale;
      if (top < viewTop || bottom > viewBottom) {
        var avail = viewBottom - viewTop, hh = bottom - top;
        var target = hh < avail ? top - (avail - hh) / 2 : top - 16;
        window.scrollTo({ top: window.scrollY + target - viewTop, behavior: behavior });
      }
    }

    self.cur = null;
    function showStep() {
      var s = STORIES[self.cur.id], st = s.steps[self.cur.i];
      capTitle.textContent = s.name;
      capStep.textContent = "Step " + (self.cur.i + 1) + " of " + s.steps.length;
      capText.textContent = st.t;
      capPrev.disabled = self.cur.i === 0;
      capNext.textContent = self.cur.i === s.steps.length - 1 ? "Finish" : "Next";
      cap.classList.toggle("crisis", s.tone === "crisis");
      cap.classList.toggle("world", s.tone === "world");
      setFocus(st.n, st.e, s.tone);
      document.body.style.setProperty("--cap-h", (cap.offsetHeight + 24) + "px");
      bringIntoView(st.n);
    }
    self.startStory = function (id) {
      if (active && active !== self) { if (active.cur) active.endStory(); active.closeSheet(true); }
      active = self;
      self.closeSheet(true);
      self.cur = { id: id, i: 0 };
      storyBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.story === id ? "true" : "false"); });
      cap.hidden = false;
      showStep();
    };
    self.endStory = function () {
      self.cur = null;
      cap.hidden = true;
      document.body.style.removeProperty("--cap-h");
      storyBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      clearFocus();
    };
    self.prev = function () { if (self.cur && self.cur.i > 0) { self.cur.i--; showStep(); } };
    self.next = function () {
      if (!self.cur) return;
      if (self.cur.i < STORIES[self.cur.id].steps.length - 1) { self.cur.i++; showStep(); } else self.endStory();
    };

    var lastFocus = null;
    function openSheet(id) {
      if (active && active !== self) { if (active.cur) active.endStory(); active.closeSheet(true); }
      active = self;
      var n = NODES[id], d = DETAILS[id] || { kind: "", html: "" };
      sheetKind.textContent = d.kind;
      sheetTitle.textContent = d.title || n.t;
      var ICON = window.HEW_ICON || function () { return ""; };
      var what = d.what ? '<div class="what">' + ICON(d.whatIcon || n.icon || "doc", 22) + "<div><b>What it is</b>" + d.what + "</div></div>" : "";
      var who = d.who ? '<div class="who"><p class="bh">Who\'s actually involved</p><ul>' + d.who.map(function (w) { return "<li>" + ICON(w[0], 18) + "<span><b>" + w[1] + "</b>: " + w[2] + "</span></li>"; }).join("") + "</ul></div>" : "";
      sheetBody.innerHTML = what + (d.html || "") + who + connections(id) + moreLink(d);
      if (window.HEW && window.HEW.linkGlossary) window.HEW.linkGlossary(sheetBody);
      showSheet();
      var nb = neighbors(id);
      setFocus(nb.nodes, nb.edges, null);
      lastFocus = nodeEls[id];
    }
    function moreLink(d) {
      if (!d || !d.more) return "";
      var pr = d.more.split("#");
      var url = (window.HEW ? window.HEW.chUrl(pr[0]) : "learn/" + pr[0] + ".html") + (pr[1] ? "#" + pr[1] : "");
      return '<a class="more" href="' + url + '">' + (d.moreText || "Read the full chapter") + " →</a>";
    }
    function showSheet() {
      sheet.hidden = false;
      sheet.scrollTop = 0;
      cap.hidden = true;
      sheet.querySelector(".sheet-close").focus({ preventScroll: true });
    }
    function go(id) { return '<button type="button" class="cx-go" data-node="' + id + '">' + nameOf(id) + "</button>"; }
    function sw(k) { return '<i class="cx-sw k-' + k + '" aria-hidden="true"></i>'; }
    // Every arrow touching a box, grouped by what it means, each as a full sentence
    function connections(id) {
      var base = {}; base[id] = 1;
      Object.keys(NODES).forEach(function (k) { if (NODES[k].parent === id) base[k] = 1; });
      var groups = { inn: [], out: [], both: [], sin: [], sout: [], risk: [], rule: [] };
      EDGES.forEach(function (e) {
        var fromHere = base[e.a], toHere = base[e.b];
        if (!fromHere && !toHere) return;
        var other = fromHere ? e.b : e.a;
        if (base[other]) return;
        var li = "<li>" + sw(e.k) + "<span>" + (e.both ? "↔ " : fromHere ? "→ " : "← ") + go(other) + ": " + sayOf(e) + "</span></li>";
        if (e.k === "risk") groups.risk.push(li);
        else if (e.k === "infl") groups.rule.push(li);
        else if (e.k === "sec") groups[e.both ? "both" : fromHere ? "sout" : "sin"].push(li);
        else if (e.both) groups.both.push(li);
        else if (fromHere) groups.out.push(li);
        else groups.inn.push(li);
      });
      var heads = [["inn", "Money coming in"], ["out", "Money going out"], ["sin", "Securities or collateral coming in"], ["sout", "Securities or collateral going out"], ["both", "Going both ways"], ["risk", "Protection and guarantees"], ["rule", cfg.ruleHead || "Rules, ratings and decisions"]];
      var html = "";
      heads.forEach(function (hd) { if (groups[hd[0]].length) html += '<p class="cx-h">' + hd[1] + '</p><ul class="cx">' + groups[hd[0]].join("") + "</ul>"; });
      return html ? '<div class="cxs"><p class="bh">How it connects on this map</p>' + html + "</div>" : "";
    }
    function openEdge(eid) {
      if (active && active !== self) { if (active.cur) active.endStory(); active.closeSheet(true); }
      active = self;
      var e = EDGE_BY[eid];
      sheetKind.textContent = KIND_NAME[e.k] || "Connection";
      sheetTitle.textContent = nameOf(e.a) + (e.both ? " ↔ " : " → ") + nameOf(e.b);
      var dir = e.k === "infl" ? (cfg.inflDir || "This arrow means one side sets rules for, rates, or decides something for the other. No money moves along it.")
        : e.k === "risk" ? "This arrow points from whoever provides the protection to whoever (or whatever) is protected."
        : e.k === "sec" ? (e.both ? "Securities or collateral move both ways along this arrow." : "Securities or collateral move in the direction of the arrow, toward " + nameOf(e.b) + ".")
        : e.both ? "Money moves both ways along this arrow."
        : "Money moves in the direction of the arrow, toward " + nameOf(e.b) + ". Whatever it pays for travels the other way.";
      sheetBody.innerHTML = '<p class="cx-say">' + sayOf(e) + "</p>" + (e.x || "") + '<p class="cx-dir">' + sw(e.k) + dir + "</p>" +
        '<p class="cx-h">Open either end</p><p class="cx-ends">' + go(e.a) + go(e.b) + "</p>" + moreLink(e);
      if (window.HEW && window.HEW.linkGlossary) window.HEW.linkGlossary(sheetBody);
      showSheet();
      setFocus([e.a, e.b], [eid], null);
      lastFocus = null;
    }
    sheet.addEventListener("click", function (ev) {
      var b = ev.target.closest(".cx-go");
      if (b && active === self && NODES[b.dataset.node]) { ev.preventDefault(); openSheet(b.dataset.node); }
    });
    svg.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-edge]");
      if (t) { ev.stopPropagation(); openEdge(t.getAttribute("data-edge")); }
    }, true);
    self.closeSheet = function (silent) {
      if (sheet.hidden) return;
      sheet.hidden = true;
      if (silent) return;
      if (self.cur) { cap.hidden = false; showStep(); } else clearFocus();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    Object.keys(nodeEls).forEach(function (id) {
      var g = nodeEls[id];
      g.addEventListener("click", function (ev) { ev.stopPropagation(); openSheet(id); });
      g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openSheet(id); } });
    });
    svg.addEventListener("click", function () { if (!sheet.hidden) self.closeSheet(false); });
  }

  window.FlowMap = function (cfg) { return new FlowMap(cfg); };
})();

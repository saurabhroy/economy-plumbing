/* Animated explainer player.
   A film is data (window.HEW_FILMS[id]): zones (labeled background areas), actors (cards with an icon,
   title and sub-lines) and scenes. Each scene has a duration, a caption and actions: show/hide actors,
   highlight them, change their sub-lines, draw persistent connectors, and move labeled tokens between
   actors. Everything is computed from the current time t, so the player can play, pause, scrub, and be
   rendered frame by frame to video (see scripts/render-videos.mjs).
   Usage: <div class="film" data-film="fx-trade"></div> */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var ROOT = (document.body && document.body.getAttribute("data-root")) || "";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function fmtTime(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Precompute scene timing and cumulative state (who's visible, sub-lines, connectors) per scene.
  function compile(def) {
    var t = 0, vis = {}, subs = {}, lines = [];
    def.scenes.forEach(function (s, i) {
      s.t0 = t; t += s.d;
      (s.show || []).forEach(function (id) { if (!vis[id]) vis[id] = { from: i }; else if (vis[id].to !== undefined && vis[id].to <= i) vis[id] = { from: i }; });
      (s.hide || []).forEach(function (id) { if (vis[id]) vis[id].to = i; });
      if (s.set) for (var k in s.set) subs[k] = s.set[k];
      if (s.clearLines) lines = [];
      (s.lines || []).forEach(function (l) { lines.push({ f: l[0], to: l[1], k: l[2] || "msg", from: i }); });
      s.vis = JSON.parse(JSON.stringify(vis));
      s.subs = JSON.parse(JSON.stringify(subs));
      s.lineState = lines.slice();
    });
    def.total = t;
    return def;
  }

  function Film(host, def) {
    var self = this;
    compile(def);
    var W = def.w || 960, H = def.h || 540;
    var capture = host.hasAttribute("data-capture");
    host.classList.add("film");
    host.innerHTML = "";
    var head = h("div", "film-head", '<p class="wh">Animated explainer</p><p class="wt">' + esc(def.title) + '</p>' + (def.dek ? '<p class="wd">' + esc(def.dek) + "</p>" : ""));
    if (!capture) host.appendChild(head);
    var stage = h("div", "film-stage");
    host.appendChild(stage);
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": def.title, "class": "film-svg" }, stage);
    var gZones = el("g", {}, svg), gLines = el("g", {}, svg), gActors = el("g", {}, svg), gTokens = el("g", {}, svg), gBig = el("g", {}, svg);
    var capOver = h("div", "film-capover");
    if (capture) stage.appendChild(capOver);
    var bigPlay = h("button", "film-bigplay", '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor"/></svg><span>Play</span>');
    bigPlay.type = "button"; bigPlay.setAttribute("aria-label", "Play " + def.title);
    if (!capture) stage.appendChild(bigPlay);

    // Zones
    var zoneEls = {};
    Object.keys(def.zones || {}).forEach(function (id) {
      var z = def.zones[id];
      var g = el("g", { "class": "fz fz-" + (z.k || "plain") }, gZones);
      el("rect", { x: z.x, y: z.y, width: z.w, height: z.h, rx: 18 }, g);
      var t = el("text", { x: z.x + 16, y: z.y + 26, "class": "fz-t" }, g); t.textContent = z.t;
      zoneEls[id] = g;
    });
    // Actors
    var A = def.actors, actorEls = {};
    Object.keys(A).forEach(function (id) {
      var a = A[id];
      a.w = a.w || def.aw || 210; a.h = a.h || def.ah || 76;
      var g = el("g", { "class": "fa fa-" + (a.k || "plain") }, gActors);
      el("rect", { x: a.x, y: a.y, width: a.w, height: a.h, rx: 14, "class": "fa-box" }, g);
      var ic = el("svg", { x: a.x + 12, y: a.y + 14, width: 30, height: 30, viewBox: "0 0 24 24", "class": "fa-ico", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      ic.innerHTML = (window.HEW_ICON_PATHS || {})[a.i] || "";
      var t = el("text", { x: a.x + 52, y: a.y + 28, "class": "fa-t" }, g); t.textContent = a.t;
      var subs = [];
      for (var j = 0; j < 3; j++) subs.push(el("text", { x: a.x + 52, y: a.y + 48 + j * 17, "class": "fa-s" }, g));
      actorEls[id] = { g: g, subs: subs, last: null };
    });
    function center(id) { var a = A[id] || def.zones[id]; return { x: a.x + a.w / 2, y: a.y + a.h / 2 }; }
    function edgePoint(id, toward) {
      // point on the actor's box edge in the direction of another point
      var a = A[id], c = center(id), dx = toward.x - c.x, dy = toward.y - c.y;
      if (!dx && !dy) return c;
      var sx = (a.w / 2 + 4) / Math.abs(dx || 1e-6), sy = (a.h / 2 + 4) / Math.abs(dy || 1e-6), s = Math.min(sx, sy);
      return { x: c.x + dx * s, y: c.y + dy * s };
    }
    function curve(f, to, bend) {
      var p0 = center(f), p3 = center(to);
      var a = edgePoint(f, p3), b = edgePoint(to, p0);
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      var k = bend === undefined ? 0.12 : bend;
      return { a: a, b: b, c: { x: mx - dy / len * len * k, y: my + dx / len * len * k } };
    }
    function qpt(q, t) { var u = 1 - t; return { x: u * u * q.a.x + 2 * u * t * q.c.x + t * t * q.b.x, y: u * u * q.a.y + 2 * u * t * q.c.y + t * t * q.b.y }; }
    // Connector lines (created lazily)
    var lineEls = {};
    function lineEl(l) {
      var key = l.f + ">" + l.to + ">" + l.k;
      if (lineEls[key]) return lineEls[key];
      var q = curve(l.f, l.to, 0);
      var p = el("path", { d: "M" + q.a.x + "," + q.a.y + " Q" + q.c.x + "," + q.c.y + " " + q.b.x + "," + q.b.y, "class": "fl fl-" + l.k }, gLines);
      var len = p.getTotalLength ? p.getTotalLength() : 200;
      p.style.strokeDasharray = l.k === "msg" ? "5 6" : len + " " + len;
      lineEls[key] = { p: p, len: len };
      return lineEls[key];
    }
    // Tokens pool
    var tokenEls = [];
    function token(i) {
      if (tokenEls[i]) return tokenEls[i];
      var g = el("g", { "class": "ft" }, gTokens);
      var r = el("rect", { rx: 13, height: 26 }, g);
      var t = el("text", { "text-anchor": "middle", y: 5 }, g);
      tokenEls[i] = { g: g, r: r, t: t };
      return tokenEls[i];
    }
    var bigText = el("text", { x: W / 2, y: H / 2, "text-anchor": "middle", "class": "fbig" }, gBig);

    // Controls
    var ctl = h("div", "film-ctl");
    var playBtn = h("button", "film-btn", ""); playBtn.type = "button";
    var restart = h("button", "film-btn", '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    restart.type = "button"; restart.setAttribute("aria-label", "Restart");
    var scrub = h("input", "film-scrub"); scrub.type = "range"; scrub.min = 0; scrub.max = Math.round(def.total * 10); scrub.step = 1; scrub.value = 0; scrub.setAttribute("aria-label", "Position in animation");
    var time = h("span", "film-time", "0:00 / " + fmtTime(def.total));
    var full = h("button", "film-btn film-full", '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Video</span>');
    full.type = "button"; full.setAttribute("aria-label", "Watch as a full-screen video");
    ctl.appendChild(playBtn); ctl.appendChild(restart); ctl.appendChild(scrub); ctl.appendChild(time); ctl.appendChild(full);
    var cap = h("p", "film-cap"); cap.setAttribute("aria-live", "polite");
    var marks = h("ol", "film-marks");
    def.scenes.forEach(function (s, i) {
      var li = h("li", "", '<button type="button" aria-label="Go to step ' + (i + 1) + '"></button>');
      li.style.flexGrow = s.d;
      li.firstChild.addEventListener("click", function () { seek(s.t0 + 0.01); if (!playing) render(); });
      marks.appendChild(li);
    });
    if (!capture) {
      host.appendChild(marks); host.appendChild(ctl); host.appendChild(cap);
      host.appendChild(h("p", "film-tip", "On a small screen, tap <b>Video</b> to watch full screen."));
      // Key: what each colour of moving tag means, for the kinds this film uses
      var used = {};
      def.scenes.forEach(function (s) { (s.moves || []).forEach(function (m) { used[m.k || "money"] = 1; }); });
      var KEY = [["money", "Money moving"], ["fx", "Money changing currency or crossing a border"], ["sec", "A security (bond, share) changing hands"], ["msg", "An order, bid or message: no money moves"]];
      host.appendChild(h("ul", "film-key", KEY.filter(function (k) { return used[k[0]]; }).map(function (k) {
        return '<li><i class="fk fk-' + k[0] + '" aria-hidden="true"></i>' + k[1] + "</li>";
      }).join("")));
      var tr = h("details", "film-tr", "<summary>Transcript and download</summary><ol>" + def.scenes.map(function (s) { return "<li>" + esc(s.cap) + "</li>"; }).join("") + '</ol><p><a href="' + ROOT + "video/" + def.id + '.mp4" download>Download this explainer as an MP4 video</a> (1280×720, ' + fmtTime(def.total) + ").</p>");
      host.appendChild(tr);
    }
    var vid = null;
    full.addEventListener("click", function () {
      // Start the video from the beginning, unless the viewer is partway through the animation:
      // then carry on from the same point.
      var midway = host.classList.contains("started") && !host.classList.contains("ended") && t > 0.5 && t < def.total - 1;
      var start = midway ? t : 0;
      pause();
      if (!vid) {
        vid = document.createElement("video");
        vid.src = ROOT + "video/" + def.id + ".mp4"; vid.controls = true; vid.playsInline = false; vid.className = "film-video";
        vid.preload = "metadata";
        vid.setAttribute("poster", ROOT + "video/" + def.id + ".jpg");
        host.appendChild(vid);
        vid.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) { vid.pause(); } });
        vid.addEventListener("webkitendfullscreen", function () { vid.pause(); });
      }
      if (vid.readyState >= 1) vid.currentTime = start;
      else vid.addEventListener("loadedmetadata", function () { vid.currentTime = start; }, { once: true });
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
      // If the browser won't go full screen, show the video in the page instead of playing it unseen
      function inline() { vid.classList.add("film-video-inline"); }
      if (vid.requestFullscreen) vid.requestFullscreen().catch(inline);
      else if (vid.webkitEnterFullscreen) { try { vid.webkitEnterFullscreen(); } catch (e) { inline(); } }
      else inline();
    });

    var t = 0, playing = false, last = 0, raf = 0, lastScene = -1;
    function sceneAt(tt) {
      var S = def.scenes;
      for (var i = S.length - 1; i >= 0; i--) if (tt >= S[i].t0) return i;
      return 0;
    }
    function render() {
      var si = sceneAt(t), s = def.scenes[si], lt = t - s.t0;
      // zones
      Object.keys(zoneEls).forEach(function (id) {
        var v = s.vis[id], op = 0;
        if (v && v.from <= si && (v.to === undefined || v.to > si)) op = v.from === si ? clamp(lt / 0.5, 0, 1) : 1;
        zoneEls[id].style.opacity = op;
      });
      // actors
      Object.keys(actorEls).forEach(function (id) {
        var v = s.vis[id], ae = actorEls[id], op = 0;
        if (v && v.from <= si && (v.to === undefined || v.to > si)) op = v.from === si ? clamp((lt - (s.showAt || 0)) / 0.5, 0, 1) : 1;
        if (v && v.to === si) op = 1 - clamp(lt / 0.4, 0, 1);
        ae.g.style.opacity = op;
        var shift = (1 - op) * 10;
        ae.g.setAttribute("transform", "translate(0," + shift.toFixed(2) + ")");
        ae.g.classList.toggle("hi", (s.hi || []).indexOf(id) >= 0);
        var lines = s.subs[id] !== undefined ? s.subs[id] : A[id].s;
        if (typeof lines === "string") lines = [lines];
        var keyStr = JSON.stringify(lines || []);
        if (ae.last !== keyStr) {
          ae.last = keyStr;
          ae.subs.forEach(function (tx, j) { tx.textContent = (lines || [])[j] || ""; });
        }
        ae.g.classList.toggle("changed", !!(s.set && s.set[id] !== undefined && lt < 1.6));
      });
      // lines
      Object.keys(lineEls).forEach(function (k) { lineEls[k].p.style.opacity = 0; });
      s.lineState.forEach(function (l) {
        var le = lineEl(l);
        var prog = l.from === si ? clamp(lt / 0.8, 0, 1) : 1;
        le.p.style.opacity = 1;
        if (l.k !== "msg") le.p.style.strokeDashoffset = (le.len * (1 - prog)).toFixed(1);
        else le.p.style.opacity = prog;
      });
      // tokens
      var moves = s.moves || [];
      tokenEls.forEach(function (tk) { tk.g.style.display = "none"; });
      moves.forEach(function (m, i) {
        var at = m.at || 0, d = m.d || 1.6, p = (lt - at) / d;
        var tk = token(i);
        if (p < 0 || (p > 1 && !m.stay && lt > at + d + (m.hold || 0.6))) return;
        var q = curve(m.f, m.to, m.bend);
        var pos = qpt(q, ease(Math.min(1, p)));
        tk.g.style.display = "";
        tk.g.setAttribute("class", "ft ft-" + (m.k || "money"));
        tk.t.textContent = m.l;
        var w = Math.max(44, m.l.length * 7.4 + 22);
        tk.r.setAttribute("x", -w / 2); tk.r.setAttribute("y", -13); tk.r.setAttribute("width", w);
        var fadeIn = clamp(p * 6, 0, 1), fadeOut = p > 1 ? 1 - clamp((lt - at - d) / (m.hold || 0.6), 0, 1) : 1;
        tk.g.style.opacity = m.stay ? fadeIn : fadeIn * fadeOut;
        tk.g.setAttribute("transform", "translate(" + pos.x.toFixed(1) + "," + pos.y.toFixed(1) + ")");
      });
      // big text
      var bt = s.big || "";
      bigText.textContent = bt;
      bigText.style.opacity = bt ? clamp(lt / 0.6, 0, 1) * (1 - clamp((lt - s.d + 0.6) / 0.6, 0, 1)) : 0;
      // caption
      if (si !== lastScene) {
        lastScene = si;
        cap.innerHTML = '<span class="film-step">' + (si + 1) + "/" + def.scenes.length + "</span>" + esc(s.cap);
        capOver.textContent = s.cap;
        Array.prototype.forEach.call(marks.children, function (li, i) { li.className = i < si ? "done" : i === si ? "on" : ""; });
      }
      var cur = marks.children[si];
      if (cur) cur.style.setProperty("--p", clamp(lt / s.d, 0, 1));
      scrub.value = Math.round(t * 10);
      time.textContent = fmtTime(t) + " / " + fmtTime(def.total);
    }
    function seek(tt) { t = clamp(tt, 0, def.total - 0.001); render(); }
    function frame(now) {
      if (!playing) return;
      var dt = (now - last) / 1000; last = now;
      t += Math.min(dt, 0.1);
      if (t >= def.total) { t = def.total - 0.001; render(); pause(); host.classList.add("ended"); return; }
      render();
      raf = requestAnimationFrame(frame);
    }
    function paintBtn() {
      playBtn.innerHTML = playing ? '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor"/></svg>';
      playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    }
    function play() {
      if (t >= def.total - 0.01) t = 0;
      host.classList.remove("ended");
      playing = true; host.classList.add("playing", "started"); last = performance.now(); paintBtn();
      raf = requestAnimationFrame(frame);
    }
    function pause() { playing = false; host.classList.remove("playing"); cancelAnimationFrame(raf); paintBtn(); }
    playBtn.addEventListener("click", function () { if (playing) pause(); else play(); });
    bigPlay.addEventListener("click", function (ev) { ev.stopPropagation(); host.classList.add("started"); t = 0; play(); });
    restart.addEventListener("click", function () { seek(0); host.classList.add("started"); play(); });
    scrub.addEventListener("input", function () { host.classList.add("started"); seek(+scrub.value / 10); });
    stage.addEventListener("click", function (ev) { if (ev.target.closest(".film-bigplay")) return; if (host.classList.contains("started")) { if (playing) pause(); else play(); } });
    paintBtn();
    // Pause when scrolled out of view
    if ("IntersectionObserver" in window && !capture) {
      new IntersectionObserver(function (ents) { ents.forEach(function (e) { if (!e.isIntersecting && playing) pause(); }); }, { threshold: 0.1 }).observe(stage);
    }
    seek(def.posterAt !== undefined ? def.posterAt : 0);
    // The stage previews the poster frame, but the film itself starts at 0:00: every play control,
    // the step marks, the caption and the Video button all begin from the start.
    if (!capture && t > 0) {
      t = 0; lastScene = -1;
      cap.innerHTML = '<span class="film-step">1/' + def.scenes.length + "</span>" + esc(def.scenes[0].cap);
      Array.prototype.forEach.call(marks.children, function (li, i) { li.className = i === 0 ? "on" : ""; li.style.removeProperty("--p"); });
      scrub.value = 0;
      time.textContent = fmtTime(0) + " / " + fmtTime(def.total);
    }
    self.seek = seek; self.play = play; self.pause = pause; self.total = def.total; self.def = def;
  }

  var players = {};
  function init(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll(".film[data-film]"), function (el) {
      if (el.__film) return;
      var id = el.getAttribute("data-film"), def = (window.HEW_FILMS || {})[id];
      if (!def) return;
      def.id = id;
      el.__film = new Film(el, JSON.parse(JSON.stringify(def)));
      players[id] = el.__film;
    });
  }
  window.HEWFilm = { init: init, players: players };
  init(); // scripts load at the end of <body>, so the hosts already exist; DOMContentLoaded catches any later ones
  document.addEventListener("DOMContentLoaded", function () { init(); });
})();

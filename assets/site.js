/* How the US Economy Works: shared site script.
   One registry of chapters drives the menu, search, home page cards, and prev/next links.
   Also: theme toggle, glossary pop-ups, quizzes, balance-sheet steppers, reading progress. */
(function () {
  "use strict";

  // ---------- Registry ----------
  var PARTS = [
    { n: 1, t: "The basics" },
    { n: 2, t: "Money and banking" },
    { n: 3, t: "Government" },
    { n: 4, t: "The global economy" },
    { n: 5, t: "Markets and finance" },
    { n: 6, t: "The plumbing" },
    { n: 7, t: "The big picture" }
  ];
  var CHAPTERS = [
    { id: "economy", p: 1, t: "What an economy is", m: 13, d: "Scarcity, trade-offs, specialization and the circular flow: why billions of strangers manage to feed each other.", k: "scarcity opportunity cost specialization comparative advantage circular flow households firms incentives market economy command economy" },
    { id: "supply-demand", p: 1, t: "Prices, supply and demand", m: 12, d: "How prices form, why they move, and what happens when governments cap or floor them. With a curve you can push around.", k: "supply demand equilibrium price elasticity shortage surplus price ceiling floor rent control minimum wage tariff tax incidence" },
    { id: "measuring", p: 1, t: "Measuring the economy", m: 15, d: "GDP, inflation and unemployment: what the headline numbers actually count, and what they miss.", k: "gdp real nominal per capita ppp cpi pce core inflation unemployment u-3 u-6 participation jobs report deflator" },
    { id: "money", p: 2, t: "What money is", m: 15, d: "From shells and gold to digital deposits: what makes something money, how much of it exists, and how fast it moves.", k: "money barter gold standard bretton woods fiat m0 m1 m2 monetary base cash reserves velocity of money hierarchy of money stablecoins cbdc bitcoin" },
    { id: "banks", p: 2, t: "How banks create money", m: 18, d: "A loan creates a deposit. Step through a bank's balance sheet and see where money comes from, and why banks sometimes fail.", k: "bank balance sheet loan deposit money creation money multiplier capital leverage liquidity bank run fdic svb deposit insurance shadow banking money market fund" },
    { id: "interest-rates", p: 2, t: "Interest rates and bonds", m: 21, d: "Compounding, bond prices, the yield curve and credit ratings: the price of time and the price of risk, and how they set what you pay to borrow.", k: "interest rate compound interest present value bond coupon yield price duration yield curve inversion mortgage rates borrowing costs real rate tips term premium credit spread ratings junk investment grade" },
    { id: "fed", p: 2, t: "The Federal Reserve", m: 18, d: "How the Fed steers interest rates in an ample-reserves system, what QE really does, and who the Fed answers to.", k: "federal reserve fomc dual mandate interest on reserves iorb reverse repo discount window qe qt balance sheet taylor rule lender of last resort independence ecb boj boe" },
    { id: "government", p: 3, t: "Taxes, spending and debt", m: 18, d: "Where federal money comes from and goes, why deficits happen, when debt becomes a problem, and who writes the rules.", k: "fiscal policy budget taxes spending deficit debt social security medicare interest debt ceiling multiplier automatic stabilizers crowding out r minus g mmt lobbying regulatory capture revolving door occupational licensing" },
    { id: "treasury-market", p: 3, t: "How the Treasury borrows", m: 17, d: "Inside a Treasury auction: bills, notes and bonds, primary dealers, bid-to-cover, the repo market and who owns the debt.", k: "treasury auction bills notes bonds tips frn primary dealers direct indirect bidders bid to cover tail dutch auction treasurydirect tga repo market liquidity who owns the debt" },
    { id: "trade", p: 4, t: "Trade and the balance of payments", m: 17, d: "Comparative advantage, trade deficits, tariffs and the accounting identity that ties trade to capital flows.", k: "trade comparative advantage ricardo balance of payments current account capital account trade deficit tariffs who pays supply chains savings investment identity" },
    { id: "currency-markets", p: 4, t: "How currency markets work", m: 36, feature: true, d: "The $9.5-trillion-a-day market: how exchange rates are quoted, who trades, what moves them, and why currencies crash.", k: "forex fx exchange rate yen euro pound yuan peso franc spot forward swap pip bid ask spread carry trade interest parity ppp big mac peg float intervention trilemma currency crisis cls dealers london" },
    { id: "dollar", p: 4, t: "Why the dollar rules the world", m: 15, d: "Reserve currency, eurodollars, swap lines and sanctions: the dollar system and whether anything can replace it.", k: "reserve currency dollar euro yuan yen exorbitant privilege triffin dilemma eurodollar swap lines sanctions dedollarization yuan euro gold swift stablecoins dollar index" },
    { id: "foreign-central-banks", p: 4, t: "How foreign central banks buy US Treasuries", m: 23, feature: true, d: "Follow the dollars from a Shenzhen factory to a vault account at the New York Fed, and see why the world lends America trillions.", k: "foreign central banks reserves treasuries china japan yen yuan saudi pboc safe boj ministry of finance intervention new york fed custody fima repo tic data indirect bidders petrodollars savings glut sterilization" },
    { id: "stocks", p: 5, t: "Stocks and the stock market", m: 18, d: "What a share is, how prices are set, how to value a company, and why most investors buy the whole market.", k: "stocks shares ipo exchange order book bid ask market cap valuation discounted cash flow pe ratio dividends buybacks index funds s&p 500 bubbles efficient markets" },
    { id: "wall-street", p: 5, t: "Securitization and derivatives", m: 16, d: "Mortgage bonds, CDOs, credit default swaps, options and futures, and the leverage that makes them dangerous.", k: "securitization mbs cdo tranche credit default swap cds options futures leverage hedging speculation derivatives clearing margin aig" },
    { id: "crises", p: 5, t: "Financial crises", m: 13, d: "Why booms end in busts, how panics spread, and what 1929, 2008, 2020 and 2023 teach us.", k: "financial crisis bank run panic contagion leverage minsky bagehot great depression 2008 lehman aig covid dash for cash gilt ldi svb bailouts" },
    { id: "money-markets", p: 6, t: "Money markets and the rate hierarchy", m: 20, d: "Repo, fed funds, bills and FX swaps; the Fed's corridor of rates; SOFR, TGCR and EFFR decoded; and what the gaps between them say about the system.", k: "money markets overnight rates corridor jaws floor ceiling iorb on rrp reverse repo standing repo sofr tgcr bgcr effr obfr libor sofr ff basis serff fed funds arbitrage federal home loan banks fhlb ample reserves scarce reserves rmp" },
    { id: "repo", p: 6, t: "How the repo market works", m: 26, feature: true, d: "Trillions of dollars lent against Treasuries every night: triparty, GCF, DVP and bilateral repo, dealers' matched books and hedge fund leverage. With a map.", k: "repo repurchase agreement reverse repo haircut general collateral specific collateral triparty bny gcf dvp nccbr bilateral sponsored repo ficc matched book specials hedge fund leverage september 2019 repo spike 2008 run" },
    { id: "clearing", p: 6, t: "Central clearing and the repo rewire", m: 18, d: "FICC, netting and margin; the SEC's Treasury clearing mandate; sponsored and done-away clearing; and how repo is moving into the clearinghouse by 2027.", k: "central clearing clearinghouse ccp ficc dtcc novation netting margin sec treasury clearing mandate december 2026 june 2027 sponsored repo agent clearing done away cme securities clearing cross margining" },
    { id: "basis-trade", p: 6, t: "Hedge funds and the basis trade", m: 22, feature: true, d: "How hedge funds hold trillions of Treasuries on borrowed money: futures, the cheapest-to-deliver, swap spreads, Cayman funds and the March 2020 unwind. With a map.", k: "basis trade cash futures basis relative value hedge funds treasury futures cheapest to deliver swap spread on the run off the run leverage haircuts cayman islands march 2020 dash for cash april 2025 shadow cash" },
    { id: "backstops", p: 6, t: "The Fed's backstops and the Treasury's cash", m: 19, d: "The reverse repo floor, standing repo ceiling, discount window and the end of QT; plus the Treasury's cash account, tax dates, buybacks and debt-limit swings.", k: "fed backstops reverse repo standing repo operations srf discount window stigma fima swap lines qt quantitative tightening reserve management purchases tga treasury general account tax day debt limit quarterly refunding buybacks warsh" },
    { id: "offshore-dollar", p: 6, t: "The offshore dollar: FX swaps and swap lines", m: 20, d: "How banks and investors abroad borrow dollars, what the cross-currency basis measures, and how the Fed's swap lines and FIMA repo backstop the world. With a map.", k: "offshore dollar eurodollar fx swap cross currency basis covered interest parity cip japanese insurers hedging swap lines fima repo foreign banks money funds cds commercial paper march 2020" },
    { id: "cross-currency-basis", p: 6, t: "Cross-currency basis swaps", m: 16, d: "How banks and investors swap currencies for years at a time: the cash flows, covered interest parity, reading the quote, hedgers, asset swaps and swapped issuance, dealer funding, the basis curve and its history.", k: "cross currency xccy x-ccy basis covered interest parity cip fx forward points eur usd sofr estr currency swap negative basis synthetic funding resettable mark to market par spread swapped issuance rolled hedges 5y5y" },
    { id: "bank-rules", p: 6, t: "Bank rules that shape the plumbing", m: 17, d: "The leverage ratio, G-SIB surcharge and liquidity rules: why a dealer's balance sheet is scarce, and why rates jump every quarter-end.", k: "bank regulation basel iii supplementary leverage ratio slr eslr g-sib surcharge liquidity coverage ratio lcr hqla netting window dressing quarter end year end regulatory arbitrage reserves demand" },
    { id: "cycles", p: 7, t: "Booms and recessions", m: 13, d: "The business cycle, the output gap, the Phillips curve and the warning lights economists watch.", k: "business cycle recession expansion nber aggregate demand supply output gap phillips curve okun's law sahm rule yield curve leading indicators unemployment" },
    { id: "inflation", p: 7, t: "Inflation", m: 14, d: "What causes prices to rise, who wins and loses, how hyperinflations happen, and how central banks fight back.", k: "inflation deflation demand pull cost push expectations quantity theory mv=py hyperinflation weimar zimbabwe volcker 2021 shrinkflation wage price spiral stagflation" },
    { id: "growth", p: 7, t: "Why some countries are rich", m: 13, d: "Productivity, capital, ideas and institutions: the long-run forces that matter more than any recession.", k: "economic growth productivity solow capital labor technology institutions rule of 70 compounding human capital demographics ai convergence development" },
    { id: "ideas", p: 7, t: "Schools of economic thought", m: 12, d: "Smith, Keynes, Hayek, Friedman, Minsky, MMT and more: where economists agree, and where they still fight.", k: "adam smith ricardo marx keynes hayek austrian friedman monetarism new classical new keynesian mmt behavioral economics minsky schools of thought" }
  ];
  var REFS = [
    { id: "map", t: "The complete map", d: "Every major part of the financial system on one page: savers, banks, funds, markets, credit default swaps, repo, regulators and the plumbing underneath.", k: "map financial system cds credit default swaps repo derivatives money market funds pensions insurers hedge funds stablecoins fannie freddie private credit clearinghouse fdic sec cftc regulators who is involved" },
    { id: "plumbing-maps", t: "Instrument plumbing maps", d: "Thirteen interactive maps: follow the cash and collateral through fed funds, repo, clearing, FX, cross-currency basis swaps, the basis trade, Treasury settlement, the TGA, Fed facilities, bond ETFs and equity financing", k: "map diagram flow cash collateral plumbing repo fx foreign exchange cls treasury fedwire fima clearing tga basis swap equity lending" },
    { id: "glossary", t: "Glossary", d: "Over 300 economic terms in plain English.", k: "definitions terms a-z" },
    { id: "timeline", t: "Timeline of economic history", d: "From the first coins to the 2026 yen interventions.", k: "history dates events" },
    { id: "myths", t: "Economic myths, corrected", d: "Common misunderstandings about money, debt, trade and the Fed.", k: "misconceptions myths facts" },
    { id: "sources", t: "Sources and further reading", d: "The data, books and papers this guide is built on.", k: "books reading data references bibliography" }
  ];
  var UPDATED = "November 28, 2026";

  var body = document.body;
  var ROOT = body.getAttribute("data-root") || "";
  var CUR = body.getAttribute("data-chapter") || "";
  var PAGE = body.getAttribute("data-page") || "";
  function chUrl(id) { return ROOT + "learn/" + id + ".html"; }
  function refUrl(id) { return ROOT + id + ".html"; }
  function partOf(n) { for (var i = 0; i < PARTS.length; i++) if (PARTS[i].n === n) return PARTS[i]; return null; }
  function chIndex(id) { for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === id) return i; return -1; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---------- Storage (wrapped; works without it) ----------
  function sget(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function sset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function readList() { var r = sget("hew-read", []); return Array.isArray(r) ? r : []; }
  function isRead(id) { return readList().indexOf(id) >= 0; }
  function setRead(id, on) {
    var r = readList().filter(function (x) { return x !== id; });
    if (on) r.push(id);
    sset("hew-read", r);
  }

  // ---------- Icons ----------
  var IC = {
    logo: '<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="var(--plate)"/><path d="M7 22 L13 15 L18 19 L25 9" fill="none" stroke="var(--plate-ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="9" r="2.4" fill="var(--plate-ink)"/></svg>',
    menu: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    sun: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  // ---------- Theme ----------
  function effectiveTheme() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("hew-theme", t); } catch (e) {}
    var b = document.getElementById("themeBtn");
    if (b) { b.innerHTML = t === "dark" ? IC.sun : IC.moon; b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode"); }
    document.dispatchEvent(new CustomEvent("hew:theme"));
  }

  // ---------- Top bar, drawer, search ----------
  function buildTopbar() {
    var tb = document.querySelector(".topbar");
    if (!tb) return;
    var dark = effectiveTheme() === "dark";
    tb.innerHTML =
      '<div class="topbar-in">' +
      '<a class="brand" href="' + ROOT + 'index.html">' + IC.logo + '<span class="brand-name">How the US <span class="nw">Economy Works</span></span></a>' +
      '<button type="button" class="tb-btn" id="menuBtn" aria-label="Chapters" aria-haspopup="dialog" aria-expanded="false">' + IC.menu + '<span class="lbl">Chapters</span></button>' +
      '<button type="button" class="tb-btn" id="searchBtn" aria-label="Search" aria-haspopup="dialog">' + IC.search + '<span class="lbl">Search</span> <kbd>/</kbd></button>' +
      '<button type="button" class="tb-btn icon" id="themeBtn" aria-label="' + (dark ? "Switch to light mode" : "Switch to dark mode") + '">' + (dark ? IC.sun : IC.moon) + '</button>' +
      '</div><div class="progressbar" id="progressbar"></div>';
    document.getElementById("themeBtn").addEventListener("click", function () { setTheme(effectiveTheme() === "dark" ? "light" : "dark"); });
    document.getElementById("menuBtn").addEventListener("click", openDrawer);
    document.getElementById("searchBtn").addEventListener("click", openSearch);
  }

  var scrim = null, openPanel = null, panelReturn = null;
  function ensureScrim() {
    if (scrim) return scrim;
    scrim = document.createElement("div");
    scrim.className = "scrim"; scrim.hidden = true;
    scrim.addEventListener("click", closePanel);
    document.body.appendChild(scrim);
    return scrim;
  }
  function showPanel(el, focusEl) {
    closePanel();
    panelReturn = document.activeElement;
    ensureScrim().hidden = false;
    el.hidden = false;
    openPanel = el;
    if (focusEl) focusEl.focus();
  }
  function closePanel() {
    if (!openPanel) return;
    openPanel.hidden = true;
    if (scrim) scrim.hidden = true;
    var mb = document.getElementById("menuBtn"); if (mb) mb.setAttribute("aria-expanded", "false");
    openPanel = null;
    if (panelReturn && panelReturn.focus) panelReturn.focus();
  }
  function trapTab(ev) {
    if (!openPanel || ev.key !== "Tab") return;
    var f = openPanel.querySelectorAll("a[href],button,input");
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }

  var drawer = null;
  function buildDrawer() {
    drawer = document.createElement("nav");
    drawer.className = "drawer"; drawer.hidden = true;
    drawer.setAttribute("aria-label", "All chapters");
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    document.body.appendChild(drawer);
  }
  function renderDrawer() {
    var read = readList();
    var done = CHAPTERS.filter(function (c) { return read.indexOf(c.id) >= 0; }).length;
    var h = '<button type="button" class="tb-btn icon drawer-close" id="drawerClose" aria-label="Close">' + IC.close + '</button>' +
      '<h2>How the US Economy Works</h2><p class="dr-sub">27 chapters in 7 parts, plus reference pages.</p>' +
      '<div class="dr-progress">' + done + ' of ' + CHAPTERS.length + ' chapters read<div class="bar"><i style="width:' + (done / CHAPTERS.length * 100).toFixed(1) + '%"></i></div></div>' +
      '<h3>Start</h3><ol><li><a href="' + ROOT + 'index.html"' + (PAGE === "home" ? ' aria-current="page"' : "") + '><span class="num">◆</span><span>Home: the economy map</span><span></span></a></li></ol>';
    PARTS.forEach(function (p) {
      h += "<h3>Part " + p.n + ": " + esc(p.t) + "</h3><ol>";
      CHAPTERS.forEach(function (c, i) {
        if (c.p !== p.n) return;
        h += '<li><a href="' + chUrl(c.id) + '"' + (c.id === CUR ? ' aria-current="page"' : "") + '><span class="num">' + (i + 1) + '</span><span>' + esc(c.t) + '</span><span class="done">' + (read.indexOf(c.id) >= 0 ? "✓" : "") + '</span></a></li>';
      });
      h += "</ol>";
    });
    h += "<h3>Reference</h3><ol>";
    REFS.forEach(function (r) {
      h += '<li><a href="' + refUrl(r.id) + '"' + (PAGE === r.id ? ' aria-current="page"' : "") + '><span class="num">·</span><span>' + esc(r.t) + '</span><span></span></a></li>';
    });
    h += "</ol>";
    drawer.innerHTML = h;
    document.getElementById("drawerClose").addEventListener("click", closePanel);
  }
  function openDrawer() {
    renderDrawer();
    document.getElementById("menuBtn").setAttribute("aria-expanded", "true");
    showPanel(drawer, document.getElementById("drawerClose"));
    var cur = drawer.querySelector('[aria-current="page"]');
    if (cur) cur.scrollIntoView({ block: "center" });
  }

  // Search over chapters, reference pages, chapter sections and glossary terms
  var search = null, sInput = null, sRes = null, sSel = -1;
  function buildSearch() {
    search = document.createElement("div");
    search.className = "search"; search.hidden = true;
    search.setAttribute("role", "dialog"); search.setAttribute("aria-modal", "true"); search.setAttribute("aria-label", "Search");
    search.innerHTML = '<div class="search-in">' + IC.search + '<input type="search" id="sInput" placeholder="Search chapters and terms: try “yen”, “QE”, “tariff”" autocomplete="off" aria-label="Search"><button type="button" class="tb-btn icon" id="sClose" aria-label="Close">' + IC.close + '</button></div><div class="search-res" id="sRes" role="listbox"></div>';
    document.body.appendChild(search);
    sInput = search.querySelector("#sInput"); sRes = search.querySelector("#sRes");
    search.querySelector("#sClose").addEventListener("click", closePanel);
    sInput.addEventListener("input", runSearch);
    sInput.addEventListener("keydown", function (ev) {
      var items = sRes.querySelectorAll("a");
      if (ev.key === "ArrowDown") { ev.preventDefault(); sSel = Math.min(items.length - 1, sSel + 1); markSel(items); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); sSel = Math.max(0, sSel - 1); markSel(items); }
      else if (ev.key === "Enter" && items[sSel < 0 ? 0 : sSel]) { ev.preventDefault(); items[sSel < 0 ? 0 : sSel].click(); }
    });
  }
  function markSel(items) { Array.prototype.forEach.call(items, function (a, i) { a.classList.toggle("sel", i === sSel); if (i === sSel) a.scrollIntoView({ block: "nearest" }); }); }
  function openSearch() { showPanel(search, sInput); sInput.select(); runSearch(); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function runSearch() {
    var q = norm(sInput.value).trim();
    sSel = -1;
    var out = [];
    if (!q) {
      out = CHAPTERS.filter(function (c) { return c.p === 4; }).map(function (c) { return { u: chUrl(c.id), t: c.t, k: "Chapter", d: c.d, s: 1 }; });
    } else {
      var words = q.split(/\s+/);
      function score(fields) {
        var s = 0;
        for (var i = 0; i < words.length; i++) {
          var w = words[i], hit = false;
          for (var j = 0; j < fields.length; j++) {
            var f = fields[j][0], wt = fields[j][1];
            var ix = f.indexOf(w);
            if (ix >= 0) { s += wt * (ix === 0 || f.charAt(ix - 1) === " " ? 2 : 1); hit = true; }
          }
          if (!hit) return 0;
        }
        return s;
      }
      CHAPTERS.forEach(function (c, i) {
        var s = score([[norm(c.t), 10], [norm(c.k), 3], [norm(c.d), 2]]);
        if (s) out.push({ u: chUrl(c.id), t: (i + 1) + ". " + c.t, k: "Chapter", d: c.d, s: s + 5 });
      });
      REFS.forEach(function (r) {
        var s = score([[norm(r.t), 10], [norm(r.k), 3], [norm(r.d), 2]]);
        if (s) out.push({ u: refUrl(r.id), t: r.t, k: "Reference", d: r.d, s: s });
      });
      (window.HEW_SECTIONS || []).forEach(function (sec) {
        var s = score([[norm(sec[2]), 6]]);
        if (s) out.push({ u: chUrl(sec[0]) + "#" + sec[1], t: sec[2], k: "Section", d: "In: " + (CHAPTERS[chIndex(sec[0])] || {}).t, s: s });
      });
      var G = window.GLOSSARY || {};
      Object.keys(G).forEach(function (id) {
        var g = G[id];
        var s = score([[norm(g[0]), 8], [norm(g[1]), 1]]);
        if (s) out.push({ u: refUrl("glossary") + "#" + id, t: g[0], k: "Term", d: g[1], s: s });
      });
      out.sort(function (a, b) { return b.s - a.s; });
      out = out.slice(0, 14);
    }
    if (!out.length) { sRes.innerHTML = '<div class="search-empty">No matches. Try a simpler word, like “bond” or “inflation.”</div>'; return; }
    sRes.innerHTML = out.map(function (r) {
      var d = r.d.length > 150 ? r.d.slice(0, 147) + "…" : r.d;
      return '<a href="' + r.u + '" role="option"><span class="t">' + esc(r.t) + '</span><span class="k">' + r.k + '</span><span class="d">' + esc(d) + "</span></a>";
    }).join("");
    Array.prototype.forEach.call(sRes.querySelectorAll("a"), function (a) { a.addEventListener("click", closePanel); });
  }

  // ---------- Footer ----------
  function buildFooter() {
    var f = document.querySelector(".site-foot");
    if (!f) return;
    var cols = "";
    [[1, 2, 3], [4, 5], [6, 7]].forEach(function (grp) {
      cols += "<div>";
      grp.forEach(function (pn) {
        var p = partOf(pn);
        cols += "<h2>" + esc(p.t) + "</h2><ul>";
        CHAPTERS.forEach(function (c) { if (c.p === pn) cols += '<li><a href="' + chUrl(c.id) + '">' + esc(c.t) + "</a></li>"; });
        cols += "</ul>";
      });
      cols += "</div>";
    });
    cols += "<div><h2>Reference</h2><ul>" + REFS.map(function (r) { return '<li><a href="' + refUrl(r.id) + '">' + esc(r.t) + "</a></li>"; }).join("") + '<li><a href="' + ROOT + 'index.html">The money map</a></li></ul></div>';
    f.innerHTML = '<div class="in">' + cols + '</div>';
  }

  // ---------- Chapter scaffolding: TOC, prev/next, progress ----------
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60); }
  function buildChapter() {
    var i = chIndex(CUR);
    if (i < 0) return;
    var c = CHAPTERS[i];
    var prose = document.querySelector(".prose");
    if (!prose) return;
    // Kicker and meta
    var kick = document.querySelector(".kicker");
    if (kick && !kick.textContent.trim()) kick.innerHTML = "Part " + c.p + " · " + esc(partOf(c.p).t) + " · Chapter " + (i + 1);
    var meta = document.querySelector(".meta");
    if (meta && !meta.textContent.trim()) meta.innerHTML = "<span>About " + c.m + " minutes</span><span>Updated " + UPDATED + "</span>";
    // TOC
    var hs = prose.querySelectorAll("h2");
    var toc = document.querySelector(".toc");
    if (toc && hs.length) {
      var lis = "";
      Array.prototype.forEach.call(hs, function (h) {
        if (!h.id) h.id = slug(h.textContent);
        lis += '<li><a href="#' + h.id + '">' + esc(h.textContent) + "</a></li>";
      });
      toc.innerHTML = '<details open><summary>In this chapter</summary><ol>' + lis + "</ol></details>";
      if (window.matchMedia("(max-width:1099px)").matches) toc.querySelector("details").open = false;
      var links = toc.querySelectorAll("a");
      if ("IntersectionObserver" in window) {
        var vis = {};
        var io = new IntersectionObserver(function (ents) {
          ents.forEach(function (e) { vis[e.target.id] = e.isIntersecting ? e.boundingClientRect.top : null; });
          var best = null;
          Array.prototype.forEach.call(hs, function (h) { if (h.getBoundingClientRect().top < window.innerHeight * 0.35) best = h.id; });
          Array.prototype.forEach.call(links, function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + best); });
        }, { rootMargin: "0px 0px -60% 0px" });
        Array.prototype.forEach.call(hs, function (h) { io.observe(h); });
      }
    }
    // Read marker + prev/next
    var end = document.createElement("div");
    var prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1];
    var nav = '<nav class="chapnav" aria-label="Chapters">';
    if (prev) nav += '<a class="prev" href="' + chUrl(prev.id) + '"><span class="dir">← Chapter ' + i + '</span><span class="ttl">' + esc(prev.t) + "</span></a>";
    if (next) nav += '<a class="next" href="' + chUrl(next.id) + '"><span class="dir">Chapter ' + (i + 2) + ' →</span><span class="ttl">' + esc(next.t) + "</span></a>";
    else nav += '<a class="next" href="' + refUrl("myths") + '"><span class="dir">Reference →</span><span class="ttl">Economic myths, corrected</span></a>';
    nav += "</nav>";
    end.innerHTML = '<div class="readmark"><span id="readTxt"></span><button type="button" class="pill" id="readBtn"></button></div>' + nav;
    prose.appendChild(end);
    var rb = document.getElementById("readBtn"), rt = document.getElementById("readTxt");
    function paintRead() {
      var on = isRead(CUR);
      rt.textContent = on ? "✓ You've finished this chapter." : "Finished reading?";
      rb.textContent = on ? "Mark as unread" : "Mark as read";
      rb.setAttribute("aria-pressed", on ? "true" : "false");
    }
    rb.addEventListener("click", function () { setRead(CUR, !isRead(CUR)); paintRead(); });
    paintRead();
    // Reading progress bar
    var pb = document.getElementById("progressbar");
    if (pb) {
      var tick = false;
      window.addEventListener("scroll", function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
          var r = prose.getBoundingClientRect();
          var total = r.height - window.innerHeight * 0.6;
          var p = Math.max(0, Math.min(1, -r.top / Math.max(1, total)));
          pb.style.width = (p * 100).toFixed(1) + "%";
          tick = false;
        });
      }, { passive: true });
    }
  }

  // ---------- Glossary pop-ups ----------
  var gpop = null, gpopFor = null, hoverT = null;
  function closeG() { if (gpop) { gpop.remove(); gpop = null; gpopFor = null; } }
  function openG(el) {
    var id = el.getAttribute("data-g"), G = window.GLOSSARY || {}, g = G[id];
    if (!g) return;
    if (gpopFor === el) return;
    closeG();
    gpop = document.createElement("div");
    gpop.className = "gpop"; gpop.setAttribute("role", "tooltip"); gpop.id = "gpop";
    // Point to the chapter that explains the term, unless the reader is already in it
    var hi = chIndex(g[2]), more = "";
    if (hi >= 0 && g[2] !== CUR) more += '<a href="' + chUrl(g[2]) + '">Explained in Chapter ' + (hi + 1) + ": " + esc(CHAPTERS[hi].t) + " →</a>";
    more += '<a href="' + refUrl("glossary") + "#" + id + '">Open in glossary →</a>';
    gpop.innerHTML = "<b>" + esc(g[0]) + "</b>" + esc(g[1]) + '<span class="gp-more">' + more + "</span>";
    document.body.appendChild(gpop);
    gpopFor = el;
    el.setAttribute("aria-describedby", "gpop");
    var r = el.getBoundingClientRect(), pw = gpop.offsetWidth, ph = gpop.offsetHeight;
    var x = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2));
    var y = r.top - ph - 8 < 8 ? r.bottom + 8 : r.top - ph - 8;
    gpop.style.left = (x + window.scrollX) + "px"; gpop.style.top = (y + window.scrollY) + "px";
    gpop.addEventListener("mouseenter", function () { clearTimeout(hoverT); });
    gpop.addEventListener("mouseleave", function () { hoverT = setTimeout(closeG, 250); });
  }
  function initGlossaryTerms() {
    // Delegated, so terms added later by page scripts work too
    var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
    function prep(root) {
      Array.prototype.forEach.call((root || document).querySelectorAll(".g[data-g]:not([tabindex])"), function (el) {
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "button");
      });
    }
    prep();
    if ("MutationObserver" in window) new MutationObserver(function () { prep(); }).observe(document.body, { childList: true, subtree: true });
    function term(t) { return t && t.closest ? t.closest(".g[data-g]") : null; }
    document.addEventListener("click", function (ev) {
      var el = term(ev.target);
      if (el) { ev.stopPropagation(); if (gpopFor === el && !fine) closeG(); else openG(el); return; }
      if (gpop && !gpop.contains(ev.target)) closeG();
    });
    document.addEventListener("keydown", function (ev) {
      var el = term(ev.target);
      if (el && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); openG(el); }
    });
    if (fine) {
      document.addEventListener("mouseover", function (ev) {
        var el = term(ev.target);
        if (el) { clearTimeout(hoverT); hoverT = setTimeout(function () { openG(el); }, 220); }
      });
      document.addEventListener("mouseout", function (ev) {
        var el = term(ev.target);
        if (el && !el.contains(ev.relatedTarget)) { clearTimeout(hoverT); hoverT = setTimeout(closeG, 250); }
      });
    }
    window.addEventListener("scroll", function () { if (gpop && !fine) closeG(); }, { passive: true });
  }

  // ---------- Quizzes ----------
  function initQuizzes() {
    Array.prototype.forEach.call(document.querySelectorAll(".quiz"), function (qz) {
      var src = qz.querySelector('script[type="application/json"]');
      if (!src) return;
      var data; try { data = JSON.parse(src.textContent); } catch (e) { return; }
      var got = 0, answered = 0;
      var h = '<p class="qh">Check yourself</p><p class="qt">' + esc(qz.getAttribute("data-title") || "Quick quiz") + "</p>";
      data.forEach(function (q, qi) {
        h += '<div class="q" data-i="' + qi + '"><p class="qq">' + (qi + 1) + ". " + esc(q.q) + '</p><div class="opts">';
        q.o.forEach(function (o, oi) { h += '<button type="button" class="opt" data-o="' + oi + '">' + esc(o) + "</button>"; });
        h += '</div><p class="why" hidden aria-live="polite"></p></div>';
      });
      h += '<p class="score" aria-live="polite"></p>';
      qz.innerHTML = h;
      Array.prototype.forEach.call(qz.querySelectorAll(".q"), function (qe) {
        var q = data[+qe.getAttribute("data-i")];
        var btns = qe.querySelectorAll(".opt");
        Array.prototype.forEach.call(btns, function (b) {
          b.addEventListener("click", function () {
            var o = +b.getAttribute("data-o"), right = o === q.a;
            Array.prototype.forEach.call(btns, function (x) { x.disabled = true; if (+x.getAttribute("data-o") === q.a) x.classList.add("right"); });
            if (!right) b.classList.add("wrong");
            var w = qe.querySelector(".why");
            w.hidden = false;
            w.innerHTML = (right ? "<b>Right.</b> " : "<b>Not quite.</b> ") + esc(q.w);
            answered++; if (right) got++;
            if (answered === data.length) qz.querySelector(".score").textContent = "You got " + got + " of " + data.length + (got === data.length ? ". Perfect." : got >= data.length - 1 ? ". Nearly perfect." : ". Reread the sections above and try again later.");
          });
        });
      });
    });
  }

  // ---------- Balance-sheet (T-account) steppers ----------
  function initTSteps() {
    Array.prototype.forEach.call(document.querySelectorAll(".tsteps"), function (box) {
      var src = box.querySelector('script[type="application/json"]');
      if (!src) return;
      var data; try { data = JSON.parse(src.textContent); } catch (e) { return; }
      var i = 0;
      box.insertAdjacentHTML("beforeend", '<div class="tgrid"></div><p class="tstep-text" aria-live="polite"></p><div class="tctl"><button type="button" class="pill tb">Back</button><span class="sp"></span><button type="button" class="pill primary tn">Next step</button></div>');
      var grid = box.querySelector(".tgrid"), txt = box.querySelector(".tstep-text"), bb = box.querySelector(".tb"), bn = box.querySelector(".tn"), sp = box.querySelector(".sp");
      function col(rows, label) {
        var h = '<div><p class="th">' + label + "</p>";
        (rows || []).forEach(function (r) { h += '<div class="trow-i' + (r[2] ? " " + r[2] : "") + '"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>"; });
        return h + "</div>";
      }
      function paint() {
        var st = data.steps[i];
        var h = "";
        data.accounts.forEach(function (name) {
          var a = (st.acc || {})[name] || {};
          h += '<div class="tacct"><h5>' + esc(name) + '</h5><div class="tcols">' + col(a.a, "Assets (owns)") + col(a.l, "Liabilities (owes)") + "</div></div>";
        });
        grid.innerHTML = h;
        txt.innerHTML = st.t;
        sp.textContent = "Step " + (i + 1) + " of " + data.steps.length;
        bb.disabled = i === 0;
        bn.textContent = i === data.steps.length - 1 ? "Start over" : "Next step";
      }
      bb.addEventListener("click", function () { if (i > 0) { i--; paint(); } });
      bn.addEventListener("click", function () { i = i === data.steps.length - 1 ? 0 : i + 1; paint(); });
      paint();
    });
  }

  // ---------- Who's-involved diagrams ----------
  // <div class="anat" data-title="..." data-dek="..."><script type="application/json">{"tiers":[...]}</script></div>
  // A tier: {"k":"cust|market|plumb|rules","n":"Layer 1","t":"Title","note":"...","cards":[{"i":"icon","b":"Name","s":"Role","x":"Examples"}]}
  // An arrow row between tiers: {"down":"label","up":"label"}
  function initAnatomy() {
    var ICON = window.HEW_ICON || function () { return ""; };
    var down = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M6 14l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var up = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4M6 10l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    Array.prototype.forEach.call(document.querySelectorAll(".anat"), function (box) {
      var src = box.querySelector('script[type="application/json"]');
      if (!src) return;
      var data; try { data = JSON.parse(src.textContent); } catch (e) { return; }
      var h = '<p class="wh">Who\'s involved</p><p class="wt">' + esc(box.getAttribute("data-title") || "") + "</p>" + (box.getAttribute("data-dek") ? '<p class="wd">' + esc(box.getAttribute("data-dek")) + "</p>" : "");
      data.tiers.forEach(function (t) {
        if (t.down || t.up) { h += '<div class="alink">' + (t.down ? "<span>" + down + esc(t.down) + "</span>" : "") + (t.up ? "<span>" + up + esc(t.up) + "</span>" : "") + "</div>"; return; }
        h += '<section class="tier k-' + (t.k || "cust") + '"><div class="tier-h"><span class="tier-n">' + esc(t.n || "") + '</span><span class="tier-t">' + esc(t.t) + "</span>" + (t.note ? '<span class="tier-note">' + esc(t.note) + "</span>" : "") + '</div><div class="acards">';
        (t.cards || []).forEach(function (c) {
          h += '<div class="acard">' + ICON(c.i, 26) + "<b>" + esc(c.b) + "</b><span>" + esc(c.s) + "</span>" + (c.x ? "<i>" + esc(c.x) + "</i>" : "") + "</div>";
        });
        h += "</div></section>";
      });
      box.innerHTML = h;
    });
  }

  // ---------- Home page: chapter cards ----------
  function buildHome() {
    var host = document.getElementById("parts");
    if (!host) return;
    var read = readList();
    var h = "";
    PARTS.forEach(function (p) {
      h += '<div class="part"><h3>Part ' + p.n + " <span>" + esc(p.t) + '</span></h3><div class="cards">';
      CHAPTERS.forEach(function (c, i) {
        if (c.p !== p.n) return;
        h += '<a class="card' + (c.feature ? " feature" : "") + '" href="' + chUrl(c.id) + '"><span class="cn">Chapter ' + (i + 1) + "</span>" +
          (read.indexOf(c.id) >= 0 ? '<span class="cdone">✓ Read</span>' : c.feature ? '<span class="badge-new">Deep dive</span>' : "") +
          '<span class="ct">' + esc(c.t) + '</span><span class="cd">' + esc(c.d) + '</span><span class="cm">About ' + c.m + " min</span></a>";
      });
      h += "</div></div>";
    });
    host.innerHTML = h;
  }


  // ---------- Acronyms: the first use of each on a page opens its definition ----------
  var ACRO = {
    "ON RRP": "on-rrp", QE: "qe", QT: "qt", FOMC: "fomc", M0: "monetary-base", M1: "m1", M2: "m2", SOFR: "sofr", IORB: "iorb",
    TIPS: "tips", FIMA: "fima", CDS: "cds", MBS: "mbs", CDO: "cdo", CDOs: "cdo", ETF: "etf", ETFs: "etf", IPO: "ipo", IPOs: "ipo",
    GDP: "gdp", GNI: "gni", CPI: "cpi", PCE: "pce", FDIC: "fdic", ECB: "ecb", CBO: "cbo", MMT: "mmt", FRN: "frn", TIC: "tic",
    SAFE: "safe", CHIPS: "chips", DTCC: "dtcc", GSE: "gse", GSEs: "gse", CLS: "cls", DXY: "dxy", SWIFT: "swift", WTO: "wto",
    VIX: "vix", TARP: "tarp", NBER: "nber", NAIRU: "nairu", APR: "apr", APY: "apy", SIPC: "sipc", SEC: "sec", CFTC: "cftc",
    CBDC: "cbdc", CBDCs: "cbdc", PPP: "ppp", OCC: "occ", FINRA: "finra", FICC: "ficc", ISDA: "isda", CFPB: "cfpb", FHFA: "fhfa",
    FHA: "fha", IRA: "ira", IRAs: "ira", CD: "cd", CDs: "cd", BEA: "bea", BLS: "bls", IMF: "imf", BIS: "bis", COFER: "cofer",
    OTC: "otc", LTCM: "ltcm", SVB: "svb", ACH: "ach", IRS: "irs", GENIUS: "genius-act", OPEC: "opec", BNY: "bny"
  };
  var ACRO_RE = new RegExp("\\b(" + Object.keys(ACRO).sort(function (a, b) { return b.length - a.length; }).join("|") + ")\\b", "g");
  var ACRO_SKIP = "a,button,summary,label,h1,h2,h3,h4,h5,script,style,svg,code,input,select,textarea,.g,.no-acro,.stat,.quiz .opts";
  function linkAcronyms(root, seen) {
    var G = window.GLOSSARY;
    if (!root || !G || !document.createTreeWalker) return;
    seen = seen || {};
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], t;
    while ((t = walker.nextNode())) nodes.push(t);
    nodes.forEach(function (tn) {
      var p = tn.parentElement;
      if (!p || p.closest(ACRO_SKIP)) return;
      var s = tn.nodeValue, m, last = 0, frag = null;
      ACRO_RE.lastIndex = 0;
      while ((m = ACRO_RE.exec(s))) {
        var id = ACRO[m[1]];
        if (seen[id] || !G[id]) continue;
        seen[id] = 1;
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var sp = document.createElement("span");
        sp.className = "g"; sp.setAttribute("data-g", id); sp.textContent = m[1];
        frag.appendChild(sp);
        last = m.index + m[1].length;
      }
      if (frag) { frag.appendChild(document.createTextNode(s.slice(last))); p.replaceChild(frag, tn); }
    });
  }

  // ---------- Glossary phrases: in map panels, the first use of a multi-word term ("discount window") opens its definition ----------
  var TERM_ID = null, TERM_RE = null;
  var TERM_EXTRA = { "discount rate": "discount-window", "interest on reserves": "iorb", "tranche": "tranche", "high-yield": "junk-bond",
    "junk": "junk-bond", "coupon": "coupon", "collateral": "collateral", "dividend": "dividend", "deficit": "deficit", "buyback": "buyback",
    "owners' equivalent rent": "imputed-rent" };
  var TERM_SKIP = { "federal-reserve": 1, "interest-rate": 1 };
  function termIndex() {
    var G = window.GLOSSARY;
    if (TERM_ID || !G) return;
    TERM_ID = {};
    Object.keys(G).forEach(function (id) {
      var name = G[id][0].replace(/\s*\([^)]*\)/g, "").trim();
      if (!TERM_SKIP[id] && /\s/.test(name) && name.length > 5) TERM_ID[name.toLowerCase()] = id;
    });
    Object.keys(TERM_EXTRA).forEach(function (k) { if (G[TERM_EXTRA[k]]) TERM_ID[k] = TERM_EXTRA[k]; });
    var keys = Object.keys(TERM_ID).sort(function (a, b) { return b.length - a.length; })
      .map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
    TERM_RE = new RegExp("\\b(" + keys.join("|") + ")(?:s|es)?\\b", "gi");
  }
  function linkTerms(root, seen) {
    termIndex();
    if (!root || !TERM_RE || !document.createTreeWalker) return;
    seen = seen || {};
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], t;
    while ((t = walker.nextNode())) nodes.push(t);
    nodes.forEach(function (tn) {
      var p = tn.parentElement;
      if (!p || p.closest(ACRO_SKIP)) return;
      var s = tn.nodeValue, m, last = 0, frag = null;
      TERM_RE.lastIndex = 0;
      while ((m = TERM_RE.exec(s))) {
        var id = TERM_ID[m[1].toLowerCase()];
        if (!id || seen[id]) continue;
        seen[id] = 1;
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var sp = document.createElement("span");
        sp.className = "g"; sp.setAttribute("data-g", id); sp.textContent = m[0];
        frag.appendChild(sp);
        last = m.index + m[0].length;
      }
      if (frag) { frag.appendChild(document.createTextNode(s.slice(last))); p.replaceChild(frag, tn); }
    });
  }
  // Map detail panels: glossary phrases first, then acronyms, each linked once
  function linkGlossary(root) { var seen = {}; linkTerms(root, seen); linkAcronyms(root, seen); }

  // ---------- Shared helpers for page scripts ----------
  var nf0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  window.HEW = {
    CHAPTERS: CHAPTERS, PARTS: PARTS, ROOT: ROOT,
    chUrl: chUrl, esc: esc, sget: sget, sset: sset, linkAcronyms: linkAcronyms, linkTerms: linkTerms, linkGlossary: linkGlossary,
    n: function (x, d) { return new Intl.NumberFormat("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(x); },
    usd: function (x, d) { return (x < 0 ? "−$" : "$") + new Intl.NumberFormat("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(Math.abs(x)); },
    pct: function (x, d) { return (x < 0 ? "−" : "") + Math.abs(x).toFixed(d === undefined ? 1 : d) + "%"; },
    big: function (x) {
      var a = Math.abs(x), s = x < 0 ? "−$" : "$";
      if (a >= 1e12) return s + (a / 1e12).toFixed(a >= 1e13 ? 1 : 2) + "T";
      if (a >= 1e9) return s + (a / 1e9).toFixed(a >= 1e11 ? 0 : 1) + "B";
      if (a >= 1e6) return s + (a / 1e6).toFixed(1) + "M";
      return s + nf0.format(a);
    },
    // Widget drawings scale down with the screen. Enlarge their text (in drawing units) so it is
    // never smaller than minPx on screen. Each text's designed size is kept in data-fs, so calling
    // this again after a redraw or resize recomputes from the original.
    fitText: function (svg, minPx) {
      var vb = svg && svg.viewBox && svg.viewBox.baseVal, w = svg ? svg.getBoundingClientRect().width : 0;
      if (!vb || !vb.width || !w) return;
      var k = w / vb.width;
      Array.prototype.forEach.call(svg.querySelectorAll("text"), function (t) {
        var base = +t.getAttribute("data-fs");
        if (!base) { base = parseFloat(getComputedStyle(t).fontSize) || 13; t.setAttribute("data-fs", base); }
        t.style.fontSize = Math.max(base, (minPx || 12) / k) + "px";
      });
    }
  };

  // ---------- Boot ----------
  buildTopbar();
  buildDrawer();
  buildSearch();
  buildFooter();
  buildChapter();
  buildHome();
  initGlossaryTerms();
  initQuizzes();
  initTSteps();
  initAnatomy();
  // After page scripts have drawn their content
  function acronymPass() { if (PAGE !== "glossary") linkAcronyms(document.querySelector("main")); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", acronymPass); else setTimeout(acronymPass, 0);

  document.addEventListener("keydown", function (ev) {
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (ev.key === "Escape") { closeG(); closePanel(); }
    else if (ev.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(tag) && !openPanel) { ev.preventDefault(); openSearch(); }
    trapTab(ev);
  });
})();

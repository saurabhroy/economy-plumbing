/* Instrument plumbing maps: one FlowMap per instrument, drawn into any element with data-imap="<id>".
   Green arrows carry cash, gold arrows carry securities or collateral, dashed arrows are contracts or
   instructions. Used by plumbing-maps.html and by chapters that embed a map (for example the
   cross-currency basis swaps chapter). Requires flowmap.js. */
(function () {
  "use strict";
  var COL = [24, 465, 906];
  // A box: x, y, kind, icon, title, sub-lines, optional width and height
  function nd(x, y, k, icon, t, s, w, h) {
    var n = s ? s.length : 0;
    return { x: x, y: y, w: w || 250, h: h || Math.max(90, 60 + n * 17), k: k, icon: icon, t: t, s: s || [] };
  }
  var BASE = {
    width: 1180, minWidth: 820, headingTag: "p", storyLabel: "Step through it",
    legendLead: "<b>How to read it:</b> green arrows carry cash and gold arrows carry securities or collateral. Each points to whoever receives it. A two-headed arrow goes out on the first leg and comes back on the last. Tap any box or arrow for the details, or step through the trade.",
    legendText: {
      money: "Cash moving: the arrow points to whoever receives it",
      sec: "Securities or collateral moving",
      infl: "A contract or instruction: nothing is paid along it (dashed)",
      fx: "A currency other than dollars moving",
      contract: "A contract, or one stage of it"
    },
    kindNames: { infl: "Contract or instruction", fx: "Foreign currency moving" },
    inflDir: "A dashed arrow is a contract, order or instruction. Nothing is paid along it.",
    ruleHead: "Contracts and instructions",
    tapHint: "Tap any box or arrow for details, or step through the legs."
  };

  var MAPS = {};

  // 1. Fed funds and the Home Loan Banks
  MAPS["fed-funds"] = {
    height: 520,
    aria: "Map of where Federal Home Loan Bank cash goes: money funds buy FHLB discount notes; the FHLB lends fed funds to foreign bank branches, which earn interest on reserves at the Fed, and also lends to dealers in repo, places deposits with large banks and makes advances to members.",
    bands: [
      { x: 6, y: 0, w: 300, h: 520, t: "Where the cash comes from" },
      { x: 447, y: 0, w: 286, h: 520, t: "The Home Loan Bank" },
      { x: 888, y: 0, w: 286, h: 520, t: "Where it lends" }
    ],
    nodes: {
      mmf: nd(COL[0], 60, "actor", "coins", "Money funds", ["Government funds: buy FHLB", "discount notes with", "savers' cash"]),
      fhlb: nd(COL[1], 60, "actor", "bank", "Home Loan Bank", ["Keeps cash at the Fed but", "earns no interest on it,", "so it lends the cash out"], 250, 116),
      member: nd(COL[2], 40, "actor", "house", "FHLB members", ["Banks, insurers and credit", "unions: term advances"], 250, 92),
      gsib: nd(COL[2], 160, "actor", "bank", "Large US banks", ["Take FHLB deposits for", "intraday liquidity"], 250, 92),
      dealer: nd(COL[2], 280, "actor", "exchange", "Securities dealers", ["Borrow overnight", "against Treasuries"], 250, 92),
      fbo: nd(COL[2], 400, "actor", "globe", "Foreign bank branch", ["A US branch: borrows fed", "funds, keeps them at the Fed"], 250, 92),
      fed: nd(COL[1], 390, "central", "central", "Federal Reserve", ["Pays IORB to banks;", "takes ON RRP cash"], 250, 102)
    },
    edges: [
      { id: "mmf-fhlb", a: "mmf", b: "fhlb", k: "money", fs: "right", ts: "left", fo: -0.25, to: -0.25, l: "cash", lt: 0.5,
        say: "Government money funds lend to the Home Loan Banks by buying their discount notes. The FHLB's account at the Fed is credited with reserves." },
      { id: "fhlb-ust", a: "fhlb", b: "mmf", k: "sec", fs: "left", ts: "right", fo: 0.15, to: 0.2, l: "discount notes", lt: 0.5,
        say: "In return the funds receive discount notes: short-term FHLB debt that government money funds may hold." },
      { id: "fhlb-member", a: "fhlb", b: "member", k: "money", fs: "right", ts: "left", fo: -0.33, to: 0, l: "advances", lt: 0.5,
        say: "The FHLB's core business: term loans (advances) to member banks, credit unions and insurers, secured by mortgages and securities. They pay more than overnight lending." },
      { id: "fhlb-gsib", a: "fhlb", b: "gsib", k: "money", fs: "right", ts: "left", fo: -0.1, to: 0, l: "deposits", lt: 0.5,
        say: "An FHLB can place cash as interest-bearing deposits at large banks. The reserves help those banks meet the liquidity they must be able to show during the day and in resolution planning." },
      { id: "fhlb-dealer", a: "fhlb", b: "dealer", k: "money", fs: "right", ts: "left", fo: 0.12, to: -0.2, l: "repo cash", lt: 0.55,
        say: "When overnight repo pays more than fed funds, the FHLB lends to dealers against Treasuries instead, bilaterally, in triparty or as a sponsored member of FICC." },
      { id: "dealer-fhlb", a: "dealer", b: "fhlb", k: "sec", fs: "left", ts: "right", fo: 0.2, to: 0.3, l: "Treasuries", lt: 0.45,
        say: "The dealer pledges Treasuries for the life of the repo. The FHLB gets them back as cash plus interest the next day." },
      { id: "fhlb-fbo", a: "fhlb", b: "fbo", k: "money", fs: "bottom", ts: "left", fo: 0.3, to: -0.25, curve: 120, l: "fed funds", lt: 0.62,
        say: "Most of the fed funds market is this one loan: an FHLB lends its reserves overnight, unsecured, to the US branch of a foreign bank at about the effective fed funds rate." },
      { id: "fed-fbo", a: "fed", b: "fbo", k: "money", fs: "right", ts: "left", fo: 0.15, to: 0.25, l: "IORB", lt: 0.5,
        say: "The branch leaves the borrowed reserves in its own Fed account, where they earn interest on reserve balances. The bank keeps the gap between IORB and the fed funds rate." },
      { id: "mmf-fed", a: "mmf", b: "fed", k: "money", fs: "bottom", ts: "left", fo: 0, to: 0.1, curve: 200, l: "ON RRP", lt: 0.5,
        say: "The floor under everything: eligible money funds (and the FHLBs themselves) can lend overnight to the Fed at the ON RRP rate instead of to anyone else." }
    ],
    details: {
      mmf: { kind: "Cash lenders", what: "Government money market funds, which may hold only cash, government and agency securities, and repo backed by them.", more: "money-markets#dd-fhlb",
        html: "<p>FHLB discount notes count as agency debt, so they're a natural home for government funds' cash alongside Treasury bills and repo.</p>" },
      fhlb: { kind: "Government-sponsored enterprise", what: "One of 11 regional cooperative banks owned by their members, set up in 1932 to fund mortgage lending.", more: "money-markets#dd-fhlb",
        html: "<p>FHLBs hold accounts at the Fed but, unlike banks, are not paid interest on reserve balances. Cash left there overnight earns nothing. That single rule explains most of the fed funds market.</p><p>An FHLB weighs each outlet by rate, credit limits, collateral and how quickly it may need the cash back for advances.</p>" },
      member: { kind: "FHLB members", what: "Banks, credit unions and insurers that own stock in their regional FHLB and can borrow from it.", more: "money-markets#fhlb" },
      gsib: { kind: "Banks", what: "The largest US banks, which must hold enough reserves and other liquid assets to make payments through the day and in a resolution.", more: "money-markets#dd-intraday" },
      dealer: { kind: "Dealers", what: "Primary dealers and other broker-dealers that borrow overnight against Treasuries to fund their inventories and their clients.", more: "repo#deep-dive" },
      fbo: { kind: "Banks", what: "New York branches of foreign banks. They hold Fed accounts and earn IORB, and branches don't pay FDIC deposit insurance assessments.", more: "money-markets#fed-funds",
        html: "<p>A US bank borrowing the same money would pay FDIC assessments on it and hold capital against the bigger balance sheet. Those costs are larger than a spread of a basis point or two, so the trade falls to branches.</p>" },
      fed: { kind: "Central bank", what: "Pays interest on reserve balances (IORB) to banks and takes cash from money funds and FHLBs at the overnight reverse repo rate.", more: "money-markets#corridor" }
    },
    stories: {
      arb: { name: "The fed funds trade", steps: [
        { n: ["mmf", "fhlb"], e: ["mmf-fhlb", "fhlb-ust"], t: "Money funds buy FHLB discount notes. The Home Loan Bank now has cash sitting in its account at the Fed." },
        { n: ["fhlb", "fed"], e: [], t: "That account earns nothing, because only banks are paid interest on reserve balances. Leaving the cash there overnight means giving up income." },
        { n: ["fhlb", "fbo"], e: ["fhlb-fbo"], t: "So the FHLB lends it overnight in fed funds, mostly to US branches of foreign banks, at about 3.88%." },
        { n: ["fbo", "fed"], e: ["fed-fbo"], t: "The branch leaves the money in its own Fed account and earns IORB at 3.90%. Two basis points on $1 billion is about $555 a night." },
        { n: ["fbo", "fhlb", "fed"], e: ["fhlb-fbo", "fed-fbo"], t: "A US bank would pay FDIC assessments and hold capital against the extra assets, which costs more than the spread. Branches don't pay those assessments, so the trade is theirs, and the effective fed funds rate mostly measures it." }
      ] },
      other: { name: "Where else the cash goes", steps: [
        { n: ["fhlb", "dealer"], e: ["fhlb-dealer", "dealer-fhlb"], t: "When overnight repo pays more than fed funds, the FHLB lends to dealers against Treasuries instead. Repo stress can therefore pull cash out of fed funds and nudge that rate up." },
        { n: ["fhlb", "gsib"], e: ["fhlb-gsib"], t: "It can also place cash as interest-bearing deposits at large banks, which use the reserves to meet intraday and resolution liquidity requirements. Those deposits pay more than fed funds." },
        { n: ["fhlb", "member"], e: ["fhlb-member"], t: "Its core business is term advances to members against mortgages and securities. In March 2023 advances were the first place stressed banks went for cash." },
        { n: ["mmf", "fed"], e: ["mmf-fed"], t: "Under all of it sits the Fed's floor. Eligible money funds and the FHLBs can lend to the Fed overnight at the ON RRP rate of 3.75%, so nobody with access should lend for less." }
      ] }
    },
    storyOrder: ["arb", "other"]
  };

  // 2. Triparty repo
  MAPS["repo"] = {
    height: 520,
    aria: "Map of a triparty repo: a money fund lends cash to a dealer through BNY's triparty platform against Treasury collateral that BNY allocates and values; the dealer lends the cash on to clients; the Fed takes cash at its reverse repo floor and lends at its standing repo ceiling.",
    bands: [
      { x: 6, y: 0, w: 300, h: 520, t: "Cash lenders" },
      { x: 447, y: 0, w: 286, h: 520, t: "The triparty agent" },
      { x: 888, y: 0, w: 286, h: 520, t: "Cash borrowers" }
    ],
    nodes: {
      mmf: nd(COL[0], 70, "actor", "coins", "Money market fund", ["Lends cash overnight;", "doesn't care which", "Treasury backs it"]),
      bny: nd(COL[1], 70, "pipe", "gear", "BNY triparty platform", ["Holds both sides' accounts,", "picks eligible collateral,", "values it and settles"], 250, 116),
      dealer: nd(COL[2], 70, "actor", "exchange", "Securities dealer", ["Borrows cash to finance", "its Treasuries"]),
      ust: nd(COL[2], 250, "security", "bond", "Dealer's Treasuries", ["$100 of notes and bills", "in its BNY account"]),
      client: nd(COL[2], 410, "actor", "chart", "Its borrowers", ["Hedge funds, smaller dealers", "and banks, at a higher rate"]),
      fed: nd(COL[1], 330, "central", "central", "Federal Reserve", ["ON RRP floor, 12:45–1:15;", "standing repo ceiling"], 250, 102)
    },
    edges: [
      { id: "mmf-bny", a: "mmf", b: "bny", k: "money", both: true, fs: "right", ts: "left", fo: -0.18, to: -0.18, l: "$98 cash", lt: 0.5,
        say: "At 3:30 pm the fund's cash moves to the dealer's account on BNY's books. The next afternoon it comes back with interest." },
      { id: "bny-dealer", a: "bny", b: "dealer", k: "money", both: true, fs: "right", ts: "left", fo: -0.18, to: -0.18, l: "$98 cash", lt: 0.5,
        say: "BNY credits the dealer's cash account. To close, it debits $98 plus the agreed interest and returns it to the fund." },
      { id: "ust-bny", a: "ust", b: "bny", k: "sec", both: true, fs: "left", ts: "bottom", fo: 0, to: 0.25, l: "$100 of Treasuries", lt: 0.45,
        say: "BNY moves $100 of eligible Treasuries from the dealer's box into a segregated account for the fund: a 2% haircut. They come back when the loan is repaid." },
      { id: "bny-mmf", a: "bny", b: "mmf", k: "sec", both: true, fs: "left", ts: "right", fo: 0.25, to: 0.25, l: "collateral held for the fund", lt: 0.5,
        say: "The fund never handles the bonds. They sit in its collateral account at BNY, valued daily, and are sold only if the dealer fails to repay." },
      { id: "dealer-client", a: "dealer", b: "client", k: "money", fs: "right", ts: "right", fo: 0.3, to: 0, curve: 18, l: "lends on", lt: 0.5,
        say: "The dealer lends the cash on, in GCF, cleared DVP or bilateral repo, at a higher rate than it paid the fund. That spread is the matched-book business." },
      { id: "mmf-fed", a: "mmf", b: "fed", k: "money", fs: "bottom", ts: "left", fo: 0, to: -0.15, curve: 110, l: "ON RRP: lend to the Fed", lt: 0.55,
        say: "Between 12:45 and 1:15 pm, eligible funds can lend to the Fed instead, at the overnight reverse repo rate. The Fed's securities are allocated on the same BNY platform." },
      { id: "fed-dealer", a: "fed", b: "dealer", k: "money", fs: "right", ts: "left", fo: -0.25, to: 0.32, curve: 80, l: "standing repo", lt: 0.3,
        say: "If private cash is too dear, primary dealers and approved banks can borrow from the Fed's standing repo operations at the top of the target range." }
    ],
    details: {
      mmf: { kind: "Cash lender", what: "Government and prime money market funds are the biggest lenders in triparty repo.", more: "repo#triparty" },
      bny: { kind: "Triparty agent", what: "Bank of New York Mellon (BNY) runs the only US triparty platform since JPMorgan left the business.", more: "repo#dd-triparty-day",
        html: "<p>BNY applies each lender's eligibility rules, allocates collateral, marks it to market and substitutes bonds when dealers need them back. New trades and unwinds settle together at 3:30 pm.</p>" },
      dealer: { kind: "Dealer", what: "A primary dealer or other large broker-dealer, funding its Treasury inventory and its clients.", more: "repo#matched-book" },
      ust: { kind: "Collateral", what: "General collateral: any security from the agreed basket, usually Treasuries or agency MBS.", more: "repo#collateral-mechanics" },
      client: { kind: "Borrowers", what: "Smaller dealers, banks and hedge funds that borrow from the big dealers in the other repo segments.", more: "repo#dd-hierarchy" },
      fed: { kind: "Central bank", what: "Uses the same triparty platform for its overnight reverse repo floor and its standing repo ceiling.", more: "backstops#deep-dive" }
    },
    stories: {
      night: { name: "One night in triparty", steps: [
        { n: ["mmf", "dealer"], e: [], t: "7–9 am: a money fund and a dealer agree a trade: $98 overnight at the triparty rate, against general Treasury collateral." },
        { n: ["mmf", "bny", "dealer"], e: ["mmf-bny", "bny-dealer"], t: "3:30 pm: BNY moves $98 from the fund's cash account to the dealer's, all on its own books." },
        { n: ["ust", "bny", "mmf"], e: ["ust-bny", "bny-mmf"], t: "At the same moment it allocates $100 of eligible Treasuries from the dealer's account to a collateral account held for the fund. The $2 gap is a 2% haircut." },
        { n: ["dealer", "client"], e: ["dealer-client"], t: "The dealer lends the cash on to clients at a higher rate, or uses it to carry its own bond inventory." },
        { n: ["mmf", "bny", "dealer", "ust"], e: ["mmf-bny", "bny-dealer", "ust-bny", "bny-mmf"], t: "3:30 pm the next day: the trade unwinds. $98 plus interest goes back to the fund, the bonds go back to the dealer, and most trades simply roll for another night." }
      ] },
      edges: { name: "The Fed's floor and ceiling", steps: [
        { n: ["mmf", "fed"], e: ["mmf-fed"], t: "If dealers bid less than the Fed pays, eligible funds lend to the Fed at the ON RRP rate. That puts a floor under triparty rates." },
        { n: ["fed", "dealer"], e: ["fed-dealer"], t: "If cash is scarce, dealers can borrow from the Fed's standing repo operations at 4.00%, the top of the range. That's meant to cap repo rates." },
        { n: ["bny", "fed"], e: [], t: "Both facilities settle on the same BNY platform as private triparty, so the Fed is the only participant that both lends and borrows in it." }
      ] }
    },
    storyOrder: ["night", "edges"]
  };

  // 3. Uncleared vs sponsored (cleared) repo
  MAPS["clearing"] = {
    height: 540,
    aria: "Map comparing uncleared bilateral repo, where a dealer lends to a hedge fund directly against Treasuries delivered over Fedwire, with sponsored repo, where FICC becomes the counterparty to both the hedge fund and a money fund and the sponsoring dealer guarantees its clients and posts margin.",
    bands: [
      { x: 6, y: 0, w: 1168, h: 230, t: "Uncleared bilateral repo (NCCBR)" },
      { x: 6, y: 236, w: 1168, h: 300, t: "Sponsored repo, centrally cleared by FICC" }
    ],
    nodes: {
      dealer1: nd(COL[0], 70, "actor", "exchange", "Dealer", ["Lends to the fund on its", "own balance sheet"]),
      hf1: nd(COL[2], 70, "actor", "chart", "Hedge fund", ["Borrows to finance a", "long Treasury position"]),
      fw: nd(COL[1], 112, "pipe", "network", "Fedwire Securities", ["Moves the bonds against", "cash: delivery versus", "payment"], 250, 104),
      mmf: nd(COL[0], 300, "actor", "coins", "Sponsored money fund", ["Lends cash through", "FICC, not to a dealer"]),
      ficc: nd(COL[1], 300, "pipe", "gear", "FICC", ["Becomes the buyer to every", "seller: nets, margins and", "guarantees settlement"], 250, 110),
      hf2: nd(COL[2], 300, "actor", "chart", "Sponsored hedge fund", ["Borrows through FICC", "against Treasuries"]),
      sponsor: nd(COL[1], 445, "actor", "shield", "Sponsoring dealer", ["Submits clients' trades,", "posts margin, guarantees"], 250, 90)
    },
    edges: [
      { id: "d-hf", a: "dealer1", b: "hf1", k: "money", fs: "right", ts: "left", fo: -0.3, to: -0.3, l: "cash, after a negotiated haircut", lt: 0.5,
        say: "In uncleared bilateral repo the dealer lends directly to the fund. The haircut, often near zero for relative-value trades, is whatever they agree." },
      { id: "hf-fw", a: "hf1", b: "fw", k: "sec", fs: "left", ts: "right", fo: 0.3, to: 0, l: "specific Treasuries", lt: 0.5,
        say: "The fund delivers the specific bond it bought. Its clearing bank sends it over Fedwire Securities to the dealer's account." },
      { id: "fw-d", a: "fw", b: "dealer1", k: "sec", fs: "left", ts: "right", fo: 0, to: 0.3, l: "delivered against payment", lt: 0.5,
        say: "Fedwire delivers the bond only if the cash moves at the same moment: delivery versus payment. The dealer can re-use the bond, for example in its own repo." },
      { id: "mmf-ficc", a: "mmf", b: "ficc", k: "money", both: true, fs: "right", ts: "left", fo: -0.15, to: -0.15, l: "cash", lt: 0.5,
        say: "A sponsored money fund lends cash, and FICC, not the dealer, is its legal counterparty once the trade is novated." },
      { id: "ficc-mmf", a: "ficc", b: "mmf", k: "sec", both: true, fs: "left", ts: "right", fo: 0.22, to: 0.22, l: "collateral", lt: 0.5,
        say: "The fund receives Treasury collateral, returned when the cash comes back." },
      { id: "ficc-hf", a: "ficc", b: "hf2", k: "money", both: true, fs: "right", ts: "left", fo: -0.15, to: -0.15, l: "cash", lt: 0.5,
        say: "FICC is also the counterparty to the sponsored hedge fund's borrowing." },
      { id: "hf-ficc", a: "hf2", b: "ficc", k: "sec", both: true, fs: "left", ts: "right", fo: 0.22, to: 0.22, l: "Treasuries", lt: 0.5,
        say: "The fund's bonds back its loan. Because both sides face FICC, the dealer can net the loan against the borrowing on its balance sheet." },
      { id: "sp-ficc", a: "sponsor", b: "ficc", k: "risk", fs: "top", ts: "bottom", fo: 0, to: 0, l: "guarantee and margin", lt: 0.5,
        say: "The sponsoring dealer submits both trades, posts margin to FICC's clearing fund for them and guarantees its clients' obligations. In return it can net the two legs." }
    ],
    details: {
      dealer1: { kind: "Dealer", what: "A primary dealer financing a client outside central clearing: the largest and least visible repo segment.", more: "clearing#dd-chains" },
      hf1: { kind: "Hedge fund", what: "A relative-value or basis fund, the main borrower in uncleared bilateral repo.", more: "repo#dd-rv-trade" },
      fw: { kind: "Settlement system", what: "The Fed's book-entry system for Treasuries. Clearing banks send the transfer messages; the bonds and cash move together.", more: "treasury-market#deep-dive" },
      mmf: { kind: "Cash lender", what: "A money fund lending in sponsored repo. Its counterparty is FICC, which is why money funds can lend this way despite tight counterparty limits.", more: "clearing#sponsored" },
      ficc: { kind: "Clearinghouse", what: "The Fixed Income Clearing Corporation, part of DTCC: the central counterparty for US Treasury and repo trades.", more: "clearing#dd-novation",
        html: "<p>Once FICC accepts a trade it novates it: the original contract is replaced by two, one with each side. It nets each member's obligations, collects margin and settles the net over Fedwire.</p>" },
      hf2: { kind: "Hedge fund", what: "A sponsored member: it can't join FICC directly, so a dealer sponsors it in.", more: "clearing#sponsored" },
      sponsor: { kind: "Dealer", what: "A FICC member that sponsors clients. It is liable to FICC if a client defaults.", more: "clearing#sponsored" }
    },
    stories: {
      unc: { name: "Uncleared", steps: [
        { n: ["dealer1", "hf1"], e: ["d-hf"], t: "A hedge fund needs cash to pay for a Treasury it bought. Its dealer agrees to lend against that exact bond, with a haircut they negotiate." },
        { n: ["hf1", "fw", "dealer1"], e: ["hf-fw", "fw-d"], t: "The bond moves over Fedwire to the dealer as the cash moves to the fund. Nobody stands between them: each is exposed to the other until the trade ends." },
        { n: ["dealer1"], e: [], t: "The loan sits on the dealer's balance sheet at full size, and the dealer must fund it, often from money funds in triparty. From June 30, 2027, most such trades must be cleared." }
      ] },
      spon: { name: "Sponsored", steps: [
        { n: ["mmf", "ficc"], e: ["mmf-ficc", "ficc-mmf"], t: "The dealer sponsors a money fund into FICC. The fund lends cash and receives collateral, facing FICC." },
        { n: ["hf2", "ficc"], e: ["ficc-hf", "hf-ficc"], t: "It sponsors the hedge fund too. The fund borrows cash against its Treasuries, also facing FICC." },
        { n: ["sponsor", "ficc"], e: ["sp-ficc"], t: "The dealer posts margin and guarantees both clients. Because both legs face the same counterparty, it can net them, so the balance sheet barely grows." },
        { n: ["ficc", "sponsor", "mmf", "hf2"], e: ["mmf-ficc", "ficc-hf", "sp-ficc"], t: "The cost is margin: the dealer posts it and passes it on in the price, and zero-haircut leverage is harder to get. That's the trade-off behind the clearing mandate." }
      ] }
    },
    storyOrder: ["unc", "spon"]
  };

  // 4. Spot FX and payment versus payment
  MAPS["fx-spot"] = {
    height: 470,
    aria: "Map of a spot euro-dollar trade settled through CLS: the two banks agree the trade, each pays its currency into CLS through its central bank's payment system, and CLS pays out both currencies only once both have arrived.",
    bands: [
      { x: 6, y: 0, w: 1168, h: 466, t: "One spot trade: €9.09 million for $10 million at $1.10 per euro" }
    ],
    nodes: {
      eub: nd(COL[0], 60, "actor", "globe", "Euro-area bank", ["Sells euros, buys dollars", "for an importer client"]),
      usb: nd(COL[2], 60, "actor", "bank", "US dealer bank", ["Sells dollars, buys euros"]),
      cls: nd(COL[1], 220, "pipe", "lock", "CLS Bank", ["Pays out both currencies", "only when both are in:", "payment versus payment"], 250, 116),
      t2: nd(COL[0], 340, "central", "central", "Eurosystem (T2)", ["Carries the euro leg"], 250, 90),
      fw: nd(COL[2], 340, "central", "central", "Fed (Fedwire Funds)", ["Carries the dollar leg"], 250, 90)
    },
    edges: [
      { id: "agree", a: "eub", b: "usb", k: "infl", fs: "right", ts: "left", fo: 0, to: 0, l: "agree the trade for T+2", lt: 0.5,
        say: "The banks agree a price and a value date two business days later. Both submit the trade to CLS, which matches it." },
      { id: "eub-cls", a: "eub", b: "cls", k: "fx", fs: "bottom", ts: "left", fo: 0.2, to: -0.25, curve: 70, l: "pays in €9.09m", lt: 0.5,
        say: "On value date the euro bank pays euros into CLS's account at the central bank, through T2." },
      { id: "usb-cls", a: "usb", b: "cls", k: "money", fs: "bottom", ts: "right", fo: -0.2, to: -0.25, curve: 70, l: "pays in $10m", lt: 0.5,
        say: "The US bank pays dollars into CLS's account at the New York Fed, through Fedwire." },
      { id: "cls-eub", a: "cls", b: "eub", k: "money", fs: "left", ts: "bottom", fo: 0.25, to: -0.2, curve: 70, l: "$10m out", lt: 0.5,
        say: "Once both pay-ins have arrived, CLS pays the dollars to the euro bank." },
      { id: "cls-usb", a: "cls", b: "usb", k: "fx", fs: "right", ts: "bottom", fo: 0.25, to: 0.2, curve: 70, l: "€9.09m out", lt: 0.5,
        say: "In the same step it pays the euros to the US bank. Neither side can lose its principal by paying first." },
      { id: "t2-cls", a: "t2", b: "cls", k: "infl", fs: "right", ts: "bottom", fo: 0, to: -0.25, l: "euro accounts", lt: 0.5,
        say: "CLS holds an account at each central bank whose currency it settles. That's where the pay-ins land." },
      { id: "fw-cls", a: "fw", b: "cls", k: "infl", fs: "left", ts: "bottom", fo: 0, to: 0.25, l: "dollar accounts", lt: 0.5,
        say: "For dollars, CLS's account is at the New York Fed, so the dollar leg settles in central bank money." }
    ],
    details: {
      eub: { kind: "Bank", what: "A settlement member of CLS acting for an importer that must pay a dollar invoice.", more: "currency-markets" },
      usb: { kind: "Dealer bank", what: "An FX dealer that sells dollars and will offset the position with another client or dealer.", more: "currency-markets" },
      cls: { kind: "Settlement system", what: "CLS, set up in 2002, settles most of the major currencies' FX trades payment versus payment.", more: "offshore-dollar#dd-cls",
        html: "<p>Before CLS, a bank could pay one currency and never receive the other. In 1974 Germany's Bankhaus Herstatt was shut after receiving Deutsche marks but before paying the dollars it owed. That gap is still called Herstatt risk.</p><p>CLS also nets: each member pays in only its net amount per currency over the day, a small fraction of its gross trades.</p>" },
      t2: { kind: "Central bank system", what: "The euro area's real-time gross settlement system, run by the Eurosystem.", more: "offshore-dollar#dd-cls" },
      fw: { kind: "Central bank system", what: "The Fed's real-time gross settlement system for dollars.", more: "treasury-market#settlement-infrastructure" }
    },
    stories: {
      herstatt: { name: "Without payment versus payment", tone: "crisis", steps: [
        { n: ["eub", "usb"], e: ["agree"], t: "The banks agree to swap €9.09 million for $10 million on the same day." },
        { n: ["eub", "t2"], e: [], t: "Settled one leg at a time, the euro bank pays its euros first, during European hours." },
        { n: ["usb", "fw"], e: [], t: "The dollars are due hours later, in New York. If the US bank fails in between, the euro bank has paid and receives nothing. That's how Herstatt's counterparties lost money in 1974." }
      ] },
      pvp: { name: "Through CLS", steps: [
        { n: ["eub", "usb", "cls"], e: ["agree"], t: "Both banks send the trade to CLS, which matches it for settlement on value date." },
        { n: ["eub", "cls", "t2"], e: ["eub-cls", "t2-cls"], t: "Settlement day: the euro bank pays its net euro amount into CLS's account at the central bank." },
        { n: ["usb", "cls", "fw"], e: ["usb-cls", "fw-cls"], t: "The US bank pays its net dollars into CLS's account at the New York Fed." },
        { n: ["cls", "eub", "usb"], e: ["cls-eub", "cls-usb"], t: "Only when both have arrived does CLS pay out both currencies. Either both legs settle or neither does." }
      ] }
    },
    storyOrder: ["pvp", "herstatt"]
  };

  // 5. FX swaps and dollar rollover
  MAPS["fx-swap"] = {
    height: 500,
    aria: "Map of an FX swap: a Japanese bank gives yen to a US dealer bank for dollars on the near date and reverses the exchange at an agreed forward rate on the far date; it uses the dollars to buy US assets and must roll the swap; the dealer funds the dollars from repo or its reserves.",
    bands: [
      { x: 6, y: 0, w: 300, h: 496, t: "Source of the dollars" },
      { x: 447, y: 0, w: 286, h: 496, t: "Dealer bank" },
      { x: 888, y: 0, w: 286, h: 496, t: "Dollar borrower" }
    ],
    nodes: {
      mmf: nd(COL[0], 70, "actor", "coins", "Money funds and repo", ["Where the dealer gets", "the dollars it lends"]),
      res: nd(COL[0], 260, "central", "central", "Reserves at the Fed", ["Or the dealer's own", "spare reserves"], 250, 90),
      dealer: nd(COL[1], 70, "actor", "exchange", "US dealer bank", ["Lends dollars in the", "swap, holds yen until", "the far date"], 250, 116),
      jbank: nd(COL[2], 70, "actor", "globe", "Japanese bank", ["Has yen deposits, needs", "dollars for 3 months"], 250, 104),
      asset: nd(COL[2], 300, "security", "bond", "Dollar assets", ["US loans, bonds and", "Treasuries it holds"]),
      far: nd(COL[1], 330, "contract", "swap", "Far-date exchange", ["Reverse at the forward rate", "agreed today"], 250, 90)
    },
    edges: [
      { id: "d-j", a: "dealer", b: "jbank", k: "money", both: true, fs: "right", ts: "left", fo: -0.2, to: -0.2, l: "$100m", lt: 0.5,
        say: "Near leg: the dealer pays $100 million to the Japanese bank. On the far date the bank pays back $100 million." },
      { id: "j-d", a: "jbank", b: "dealer", k: "fx", both: true, fs: "left", ts: "right", fo: 0.22, to: 0.22, l: "¥15bn", lt: 0.5,
        say: "Near leg: the bank delivers ¥15 billion at spot (150 yen per dollar). On the far date it gets back slightly less yen, set by the forward rate. The shortfall is the price of the dollars." },
      { id: "j-asset", a: "jbank", b: "asset", k: "money", fs: "bottom", ts: "top", fo: 0, to: 0, l: "buys dollar assets", lt: 0.5,
        say: "The bank uses the dollars to fund dollar loans or securities. The swap means it carries no exchange-rate risk on the principal." },
      { id: "mmf-d", a: "mmf", b: "dealer", k: "money", fs: "right", ts: "left", fo: 0, to: -0.2, l: "repo cash", lt: 0.5,
        say: "The dealer lends dollars it borrowed in repo, or that it holds as reserves. If the swap pays more than repo or IORB, it's worth doing." },
      { id: "res-d", a: "res", b: "dealer", k: "money", fs: "right", ts: "left", fo: 0, to: 0.28, l: "spare reserves", lt: 0.45,
        say: "A bank with spare reserves earning IORB will lend them in FX swaps when the swap's implied dollar rate is higher, after balance-sheet costs." },
      { id: "far-j", a: "far", b: "jbank", k: "infl", fs: "right", ts: "bottom", fo: 0, to: -0.32, curve: 70, l: "due on the far date", lt: 0.5,
        say: "The far leg is fixed on day one. The bank has locked in the exchange rate, but not the next swap's price. It must find dollars again when this one ends." },
      { id: "far-d", a: "far", b: "dealer", k: "infl", fs: "top", ts: "bottom", fo: 0, to: 0, l: "contract", lt: 0.5,
        say: "For the dealer, the swap is economically a secured loan of dollars against yen, though accounting treats it as a derivative." }
    ],
    details: {
      mmf: { kind: "Funding", what: "Repo and other money-market borrowing that gives the dealer the dollars it lends.", more: "money-markets#funding-channels" },
      res: { kind: "Reserves", what: "Balances at the Fed. A bank lends them in FX swaps only if the swap beats IORB after costs.", more: "offshore-dollar#dd-dealer-ladder" },
      dealer: { kind: "Dealer bank", what: "A large bank making markets in FX swaps, the main way dollars are lent across currencies.", more: "offshore-dollar#fx-swaps" },
      jbank: { kind: "Bank", what: "A non-US bank with dollar assets funded by swapping its home currency.", more: "offshore-dollar#asia" },
      asset: { kind: "Assets", what: "Dollar loans, bonds and Treasuries that outlast the swap, so it has to be rolled.", more: "offshore-dollar#rollover" },
      far: { kind: "Contract", what: "The far leg: reverse the exchange at a forward rate set when the swap is agreed.", more: "cross-currency-basis#parity" }
    },
    stories: {
      swap: { name: "Near and far legs", steps: [
        { n: ["jbank", "dealer"], e: ["j-d"], t: "Near date: the Japanese bank delivers ¥15 billion at spot, 150 yen per dollar." },
        { n: ["dealer", "jbank"], e: ["d-j"], t: "The dealer delivers $100 million. Economically it's a three-month dollar loan secured by yen." },
        { n: ["jbank", "asset"], e: ["j-asset"], t: "The bank funds dollar loans and bonds with the money, with no currency risk on the principal." },
        { n: ["far", "jbank", "dealer"], e: ["far-j", "far-d"], t: "Far date: the bank repays $100 million and gets back a little less than ¥15 billion. The gap, set by the forward rate, is its dollar interest cost." }
      ] },
      roll: { name: "Rolling and quarter-ends", tone: "crisis", steps: [
        { n: ["asset", "jbank"], e: ["j-asset"], t: "The assets last years; the swap lasts three months. The bank has to roll the swap again and again." },
        { n: ["dealer", "mmf", "res"], e: ["mmf-d", "res-d"], t: "Dealers supply the dollars from repo or reserves. Around quarter-ends and year-end they shrink their balance sheets for reporting, and the price of dollars in FX swaps jumps." },
        { n: ["jbank", "dealer"], e: ["d-j", "j-d"], t: "In March 2020 dealers pulled back entirely. Banks abroad paid far above the dollar rate until the Fed's swap lines put a ceiling on it." }
      ] }
    },
    storyOrder: ["swap", "roll"]
  };

  // 6. Cross-currency basis swap (also embedded in the chapter)
  MAPS["currency-basis"] = {
    height: 500,
    aria: "Map of a five-year euro-dollar cross-currency basis swap in three rows: at the start a euro bank delivers 100 million euros and receives 110 million dollars at spot; every quarter it pays SOFR on the dollars and receives the euro short-term rate plus the basis on the euros; at maturity the same principals go back at the original spot rate.",
    bands: [
      { x: 6, y: 0, w: 300, h: 496, t: "Dollar borrower" },
      { x: 447, y: 0, w: 286, h: 496, t: "The swap contract" },
      { x: 888, y: 0, w: 286, h: 496, t: "Dollar lender" }
    ],
    nodes: {
      eub: { x: COL[0], y: 56, w: 250, h: 420, k: "actor", icon: "globe", big: "globe", t: "Euro-area bank", s: ["Has euros, wants", "five-year dollars", "to fund dollar loans"] },
      dealer: { x: COL[2], y: 56, w: 250, h: 420, k: "actor", icon: "exchange", big: "exchange", t: "Swap dealer", s: ["Lends dollars, holds", "euros until maturity;", "funds any imbalance", "from repo or deposits"] },
      start: nd(COL[1], 56, "contract", "swap", "Start", ["Swap principals at", "spot, $1.10 per euro"], 250, 96),
      cpn: nd(COL[1], 214, "contract", "percent", "Every quarter", ["Floating interest in", "each currency"], 250, 96),
      end: nd(COL[1], 372, "contract", "clock", "Year five", ["Swap the same principals", "back: day-one spot"], 250, 96)
    },
    edges: [
      { id: "s1", a: "eub", b: "start", k: "fx", fs: "right", ts: "left", fo: -0.431, to: -0.2, l: "€100m", lt: 0.5, say: "At the start the bank delivers €100 million." },
      { id: "s2", a: "start", b: "eub", k: "money", fs: "left", ts: "right", fo: 0.2, to: -0.34, l: "$110m", lt: 0.5, say: "At the start the bank receives $110 million: its €100 million at the spot rate of $1.10." },
      { id: "s3", a: "dealer", b: "start", k: "money", fs: "left", ts: "right", fo: -0.431, to: -0.2, l: "$110m", lt: 0.5, say: "At the start the dealer delivers $110 million." },
      { id: "s4", a: "start", b: "dealer", k: "fx", fs: "right", ts: "left", fo: 0.2, to: -0.34, l: "€100m", lt: 0.5, say: "At the start the dealer receives €100 million, which it holds until maturity." },
      { id: "c1", a: "eub", b: "cpn", k: "money", fs: "right", ts: "left", fo: -0.055, to: -0.2, l: "pays SOFR", lt: 0.5, say: "Each quarter the bank pays compounded SOFR on $110 million, like any dollar borrower." },
      { id: "c2", a: "cpn", b: "eub", k: "fx", fs: "left", ts: "right", fo: 0.2, to: 0.036, l: "gets €STR − 0.15%", lt: 0.5, say: "It receives compounded €STR on €100 million plus the basis. With the basis at −0.15%, it gets 0.15% a year less than plain €STR: the premium it pays for the dollars." },
      { id: "c3", a: "dealer", b: "cpn", k: "fx", fs: "left", ts: "right", fo: 0.036, to: 0.2, l: "pays €STR − 0.15%", lt: 0.5, say: "Each quarter the dealer pays compounded €STR plus the (negative) basis on the €100 million it holds." },
      { id: "c4", a: "cpn", b: "dealer", k: "money", fs: "right", ts: "left", fo: -0.2, to: -0.055, l: "gets SOFR", lt: 0.5, say: "Each quarter the dealer receives SOFR on the $110 million it lent. With a negative basis it pays less than €STR on the euros, so it keeps a spread." },
      { id: "e1", a: "eub", b: "end", k: "money", fs: "right", ts: "left", fo: 0.321, to: -0.2, l: "$110m back", lt: 0.5, say: "At maturity the bank repays the same $110 million." },
      { id: "e2", a: "end", b: "eub", k: "fx", fs: "left", ts: "right", fo: 0.2, to: 0.412, l: "€100m back", lt: 0.5, say: "At maturity the bank gets its €100 million back, whatever the exchange rate is by then." },
      { id: "e3", a: "dealer", b: "end", k: "fx", fs: "left", ts: "right", fo: 0.321, to: -0.2, l: "€100m back", lt: 0.5, say: "At maturity the dealer returns the €100 million." },
      { id: "e4", a: "end", b: "dealer", k: "money", fs: "right", ts: "left", fo: 0.2, to: 0.412, l: "$110m back", lt: 0.5, say: "At maturity the dealer gets its $110 million back." }
    ],
    details: {
      eub: { kind: "Dollar borrower", what: "A euro-area bank, insurer or company that needs dollars for years and has euros to give.", more: "cross-currency-basis#who",
        html: "<p>It uses the dollars to fund five-year dollar loans or bonds. The swap hedges the currency risk on the principal for the whole term, which a three-month FX swap can't.</p>" },
      dealer: { kind: "Dollar lender", what: "A large bank's FX derivatives desk, matching borrowers and lenders.", more: "cross-currency-basis#dealers",
        html: "<p>When more customers want dollars than want euros, the dealer funds the gap itself from repo, deposits, FHLB advances or, in a squeeze, its central bank's swap line. The basis is the price of that balance sheet.</p>" },
      start: { kind: "Contract", what: "Exchange of principals at the spot rate on the start date. A forward-starting swap starts later.", more: "cross-currency-basis#cash-flows" },
      cpn: { kind: "Contract", what: "Floating interest on each principal: compounded SOFR on the dollars, compounded €STR plus the basis on the euros.", more: "cross-currency-basis#quote" },
      end: { kind: "Contract", what: "The reverse exchange at the original spot rate. In an FX swap the far rate is a forward rate instead.", more: "cross-currency-basis#cash-flows" }
    },
    stories: {
      life: { name: "The life of the swap", steps: [
        { n: ["eub", "dealer", "start"], e: ["s1", "s2", "s3", "s4"], t: "Start: the bank delivers €100 million and the dealer delivers $110 million, at spot of $1.10 per euro." },
        { n: ["eub", "cpn", "dealer"], e: ["c1", "c4"], t: "Every quarter the bank pays compounded SOFR on the $110 million." },
        { n: ["eub", "cpn", "dealer"], e: ["c2", "c3"], t: "The dealer pays compounded €STR on the €100 million, plus the basis. At −0.15%, the bank gets 0.15% a year less than plain €STR." },
        { n: ["eub", "end", "dealer"], e: ["e1", "e2", "e3", "e4"], t: "Year five: the same $110 million and €100 million go back, whatever the exchange rate has done. Neither side had currency risk on the principal." }
      ] },
      price: { name: "Why there's a basis", steps: [
        { n: ["eub", "dealer"], e: [], t: "If covered interest parity held exactly, the basis would be zero: swapping euros into dollars would cost the same as borrowing dollars directly." },
        { n: ["dealer"], e: [], t: "In practice more customers want dollars than want euros. Dealers fill the gap with their own funding and balance sheet, which costs capital under the post-2008 rules." },
        { n: ["cpn", "eub", "dealer"], e: ["c2", "c3"], t: "The basis is the price that clears it. A negative euro basis means the dollar borrower accepts less on its euros: it pays a premium for dollars." }
      ] }
    },
    storyOrder: ["life", "price"]
  };

  // 7. Treasury cash-futures basis trade
  MAPS["treasury-basis"] = {
    height: 540,
    aria: "Map of the Treasury cash-futures basis trade: a hedge fund buys the cheapest-to-deliver note, finances it in repo with a dealer funded by money funds, sells futures to asset managers through CME Clearing with daily margin, and delivers the note into the futures at expiry.",
    bands: [
      { x: 6, y: 0, w: 300, h: 536, t: "Futures market" },
      { x: 447, y: 0, w: 286, h: 536, t: "The basis trader" },
      { x: 888, y: 0, w: 286, h: 536, t: "Cash and repo markets" }
    ],
    nodes: {
      am: nd(COL[0], 60, "actor", "clock", "Asset managers", ["Buy futures for cheap", "Treasury exposure"]),
      cme: nd(COL[0], 260, "pipe", "gear", "CME Clearing", ["Counterparty to every", "futures trade; daily margin"]),
      fut: nd(COL[0], 420, "contract", "chart", "Treasury futures", ["Promise to deliver a note", "from a basket at expiry"], 250, 92),
      hf: nd(COL[1], 60, "actor", "chart", "Basis trader", ["A relative-value hedge fund:", "long the note, short the", "futures, financed in repo"], 250, 104),
      ust: nd(COL[2], 60, "security", "bond", "The CTD note", ["Cheapest to deliver into", "the futures contract"]),
      dealer: nd(COL[2], 260, "actor", "exchange", "Repo dealer", ["Lends cash against", "the note, near-zero haircut"]),
      mmf: nd(COL[2], 420, "actor", "coins", "Money market funds", ["The original source", "of the repo cash"], 250, 92)
    },
    edges: [
      { id: "hf-ust", a: "hf", b: "ust", k: "money", fs: "right", ts: "left", fo: -0.2, to: -0.2, l: "pays $1bn", lt: 0.5,
        say: "The fund buys $1 billion of the cheapest-to-deliver 5-year note in the cash market." },
      { id: "ust-hf", a: "ust", b: "hf", k: "sec", fs: "left", ts: "right", fo: 0.2, to: 0.2, l: "note delivered", lt: 0.5,
        say: "The note settles into the fund's account at its clearing bank, over Fedwire." },
      { id: "dealer-hf", a: "dealer", b: "hf", k: "money", both: true, fs: "left", ts: "right", fo: -0.2, to: 0.32, l: "repo cash", lt: 0.5,
        say: "The fund pays for the note with repo: the dealer lends close to its full value, overnight or for a term, and gets it back with interest." },
      { id: "hf-dealer", a: "hf", b: "dealer", k: "sec", both: true, fs: "bottom", ts: "left", fo: 0.3, to: 0.2, curve: 70, l: "note as collateral", lt: 0.55,
        say: "The fund pledges the same note. Because the haircut is often near zero, the fund's own money is mostly the futures margin." },
      { id: "mmf-dealer", a: "mmf", b: "dealer", k: "money", fs: "top", ts: "bottom", fo: 0, to: 0, l: "triparty cash", lt: 0.5,
        say: "The dealer's cash comes, in the end, from money funds lending in triparty or sponsored repo." },
      { id: "hf-cme", a: "hf", b: "cme", k: "infl", fs: "left", ts: "right", fo: 0.3, to: -0.25, l: "sells futures", lt: 0.5,
        say: "The fund sells an equal amount of futures. No money changes hands for the contract itself." },
      { id: "cme-am", a: "cme", b: "am", k: "infl", fs: "top", ts: "bottom", fo: 0, to: 0, l: "buys futures", lt: 0.5,
        say: "The other side is mostly asset managers. CME Clearing stands between them, as buyer to every seller and seller to every buyer." },
      { id: "margin", a: "hf", b: "cme", k: "money", both: true, fs: "bottom", ts: "right", fo: -0.2, to: 0.25, curve: 80, l: "daily margin", lt: 0.5,
        say: "Both sides post initial margin and settle gains and losses in cash every day. If yields fall, the fund pays variation margin on its futures at once, while the matching gain on its note is only a gain on paper." },
      { id: "deliver", a: "hf", b: "fut", k: "sec", fs: "bottom", ts: "right", fo: -0.35, to: 0, curve: 110, l: "delivers the note", lt: 0.6,
        say: "At expiry the fund can deliver the note into the futures and receive the invoice price. Or it can roll or unwind both legs before then." }
    ],
    details: {
      am: { kind: "Investors", what: "Pensions, insurers and bond funds that use futures to add duration while keeping cash for other bonds.", more: "basis-trade#why-futures" },
      cme: { kind: "Clearinghouse", what: "CME Clearing: the central counterparty for Treasury futures, collecting initial and variation margin.", more: "basis-trade#dd-margin" },
      fut: { kind: "Contract", what: "A Treasury futures contract. The seller picks which eligible note to deliver, adjusted by a conversion factor.", more: "basis-trade#how-futures-work" },
      hf: { kind: "Hedge fund", what: "A relative-value fund earning the gap between the futures price and the note's price plus financing.", more: "basis-trade#deep-dive",
        html: "<p>The trade's return is the <b>implied repo rate</b>: what the fund would earn by buying the note, financing it and delivering it into the futures. It works while that beats the actual repo rate it pays.</p>" },
      ust: { kind: "Security", what: "The note in the delivery basket that's cheapest to deliver after the conversion factor.", more: "basis-trade#dd-ctd" },
      dealer: { kind: "Dealer", what: "A prime broker or repo desk lending against the note, mostly in uncleared bilateral repo today.", more: "repo#dd-rv-trade" },
      mmf: { kind: "Funds", what: "Money market funds, whose savers' cash ends up financing the note.", more: "repo#triparty" }
    },
    stories: {
      open: { name: "Open", steps: [
        { n: ["hf", "ust"], e: ["hf-ust", "ust-hf"], t: "The fund buys $1 billion of the cheapest-to-deliver note." },
        { n: ["hf", "dealer", "mmf"], e: ["dealer-hf", "hf-dealer", "mmf-dealer"], t: "It finances the purchase in repo, pledging the note. The dealer's cash comes from money funds." },
        { n: ["hf", "cme", "am"], e: ["hf-cme", "cme-am"], t: "It sells the same amount of futures. Asset managers are on the other side, through CME Clearing." },
        { n: ["hf", "cme"], e: ["margin"], t: "It posts initial margin. That margin, not the bond, is most of the fund's own money in the trade." }
      ] },
      carry: { name: "Hold and deliver", steps: [
        { n: ["hf", "dealer"], e: ["dealer-hf", "hf-dealer"], t: "Each day it earns the note's coupon and pays repo interest, and rolls the repo if it's overnight." },
        { n: ["hf", "cme"], e: ["margin"], t: "Futures gains and losses settle in cash daily. The note moves the other way but pays nothing until it's sold or delivered." },
        { n: ["hf", "fut"], e: ["deliver"], t: "At expiry it delivers the note and receives the futures invoice price, repays the repo and keeps the basis: a few basis points, magnified by leverage." }
      ] },
      stress: { name: "Where it breaks", tone: "crisis", steps: [
        { n: ["cme", "hf"], e: ["margin"], t: "Prices lurch and CME raises margins. The fund needs more cash at once, whatever its bond is worth." },
        { n: ["dealer", "hf"], e: ["dealer-hf"], t: "Repo rates jump or haircuts rise at the next roll. If the cost of financing passes the implied repo rate, the trade loses money." },
        { n: ["hf", "ust"], e: ["hf-ust"], t: "Funds that unwind sell the note to dealers whose balance sheets may already be full. That's March 2020." }
      ] }
    },
    storyOrder: ["open", "carry", "stress"]
  };

  // 8. Treasury securities settlement
  MAPS["treasury-settlement"] = {
    height: 520,
    aria: "Map of Treasury settlement: at an auction the Treasury creates new notes in the Fed's book-entry system and is paid into its account at the Fed by the dealer's clearing bank; in a secondary trade the clearing banks send instructions and Fedwire moves the notes and cash between their accounts at the same moment.",
    bands: [
      { x: 6, y: 0, w: 1168, h: 230, t: "Issue day: the primary market" },
      { x: 6, y: 236, w: 1168, h: 280, t: "Later: a trade in the secondary market" }
    ],
    nodes: {
      tsy: nd(COL[0], 60, "gov", "treasury", "US Treasury", ["Sells notes at auction;", "paid into the TGA"]),
      fed: nd(COL[1], 60, "central", "central", "Fedwire Securities", ["The Fed's book-entry", "system: the top tier of", "every Treasury's ledger"], 250, 116),
      bny: nd(COL[2], 60, "pipe", "bank", "Clearing bank", ["Pays and receives for", "the primary dealer"]),
      cust: nd(COL[0], 320, "pipe", "bank", "Custodian bank", ["Holds the pension fund's", "Treasuries on its books"]),
      inv: nd(COL[1], 410, "actor", "people", "Pension fund", ["Buys the note from", "the dealer"], 250, 84),
      pd: nd(COL[2], 320, "actor", "exchange", "Primary dealer", ["Bought at auction; sells", "on to customers"])
    },
    edges: [
      { id: "bny-tsy", a: "bny", b: "tsy", k: "money", fs: "top", ts: "top", fo: -0.2, to: 0.2, curve: 45, l: "pays at issue, into the TGA", lt: 0.5,
        say: "On the issue date the clearing bank pays for the dealer's awards with reserves. The money lands in the Treasury General Account at the Fed, so bank reserves fall." },
      { id: "tsy-fed", a: "tsy", b: "fed", k: "sec", fs: "right", ts: "left", fo: 0, to: 0, l: "new notes created", lt: 0.5,
        say: "The Treasury's new notes are created as book entries at the Fed. There is no paper." },
      { id: "fed-bny", a: "fed", b: "bny", k: "sec", fs: "right", ts: "left", fo: 0, to: 0, l: "credited", lt: 0.5,
        say: "Fedwire credits them to the clearing bank's securities account, which holds them for the dealer." },
      { id: "pd-bny", a: "pd", b: "bny", k: "infl", fs: "top", ts: "bottom", fo: 0, to: 0, l: "instructions", lt: 0.5,
        say: "The dealer tells its clearing bank to deliver the note to the buyer's bank against payment." },
      { id: "bny-fed2", a: "bny", b: "fed", k: "sec", fs: "bottom", ts: "bottom", fo: -0.3, to: 0.3, curve: 60, l: "delivers the note", lt: 0.5,
        say: "The clearing bank sends a delivery-versus-payment transfer over Fedwire Securities." },
      { id: "fed-cust", a: "fed", b: "cust", k: "sec", fs: "bottom", ts: "right", fo: -0.3, to: -0.25, curve: 60, l: "note to the buyer's bank", lt: 0.45,
        say: "Fedwire moves the note into the custodian's securities account at the same moment that it moves the cash the other way." },
      { id: "cust-fed", a: "cust", b: "fed", k: "money", fs: "right", ts: "bottom", fo: 0.25, to: -0.1, curve: 90, l: "cash, same moment", lt: 0.6,
        say: "The custodian's reserve account is debited and the clearing bank's credited, in the same step. If either side is short, neither moves." },
      { id: "inv-cust", a: "inv", b: "cust", k: "infl", fs: "left", ts: "bottom", fo: -0.2, to: 0.2, curve: 50, l: "instructions", lt: 0.5,
        say: "The pension fund instructs its custodian to receive the note and pay for it." },
      { id: "cust-inv", a: "cust", b: "inv", k: "sec", fs: "bottom", ts: "left", fo: -0.25, to: 0.25, curve: 80, l: "credited on its books", lt: 0.5,
        say: "Finally the custodian credits the fund's account on its own books. The Fed's ledger shows only the custodian's holding." }
    ],
    details: {
      tsy: { kind: "Issuer", what: "The Treasury's Bureau of the Fiscal Service runs the auctions; the Fed acts as its fiscal agent.", more: "treasury-market#auction" },
      fed: { kind: "Settlement system", what: "Fedwire Securities Service and the commercial book-entry system: the Fed's records of who holds every marketable Treasury at the top tier.", more: "treasury-market#dd-book-entry",
        html: "<p>Only banks and a few other institutions hold accounts here. Dealers, funds and households hold through them, in tiers.</p>" },
      bny: { kind: "Clearing bank", what: "A bank with direct Fedwire access that settles for dealers. BNY is the clearing bank for most primary dealers.", more: "treasury-market#settlement-infrastructure" },
      cust: { kind: "Custodian", what: "A bank holding securities for clients and settling their trades.", more: "treasury-market#settlement-infrastructure" },
      inv: { kind: "Investor", what: "An end investor, recorded on its custodian's books, not the Fed's.", more: "treasury-market#who-owns" },
      pd: { kind: "Dealer", what: "One of the primary dealers obliged to bid at every auction.", more: "treasury-market#auction" }
    },
    stories: {
      issue: { name: "Issue day", steps: [
        { n: ["tsy", "fed"], e: ["tsy-fed"], t: "About 9 am on the issue date, the Treasury's new notes are created as book entries at the Fed." },
        { n: ["fed", "bny"], e: ["fed-bny"], t: "They're credited to the dealer's clearing bank." },
        { n: ["bny", "tsy"], e: ["bny-tsy"], t: "The clearing bank pays with reserves, which land in the Treasury's account at the Fed. Auction settlement pulls reserves out of the banking system." }
      ] },
      trade: { name: "A secondary trade", steps: [
        { n: ["pd", "bny", "inv", "cust"], e: ["pd-bny", "inv-cust"], t: "A pension fund buys the note from the dealer for next-day settlement. Both sides instruct their banks." },
        { n: ["bny", "fed", "cust"], e: ["bny-fed2", "fed-cust", "cust-fed"], t: "Fedwire moves the note to the custodian and the cash to the clearing bank in one step: delivery versus payment." },
        { n: ["cust", "inv"], e: ["cust-inv"], t: "The custodian credits the fund on its own books. From December 31, 2026, eligible cash trades between FICC members and registered brokers or dealers must be submitted for central clearing; a trade with a pension fund like this one need not be." }
      ] }
    },
    storyOrder: ["issue", "trade"]
  };

  // 9. The Treasury's cash: taxes, spending, bills and buybacks
  MAPS["tga"] = {
    height: 520,
    aria: "Map of the Treasury General Account: taxes move reserves from banks into the TGA at the Fed, spending moves them back, bill sales to money funds refill it, and buybacks pay cash to dealers for old bonds that the Treasury retires.",
    bands: [
      { x: 6, y: 0, w: 300, h: 516, t: "Private sector" },
      { x: 447, y: 0, w: 286, h: 516, t: "At the Fed" },
      { x: 888, y: 0, w: 286, h: 516, t: "Markets" }
    ],
    nodes: {
      hh: nd(COL[0], 60, "actor", "people", "Taxpayers and firms", ["Pay taxes from bank", "deposits; receive federal", "payments"]),
      banks: nd(COL[0], 280, "actor", "bank", "Their banks", ["Hold reserves at the Fed", "behind those deposits"]),
      tga: nd(COL[1], 60, "central", "treasury", "The TGA", ["Treasury General Account:", "the government's checking", "account at the Fed"], 250, 104),
      res: nd(COL[1], 280, "central", "central", "Bank reserves", ["The other big liability", "on the Fed's balance sheet"], 250, 96),
      mmf: nd(COL[2], 60, "actor", "coins", "Money market funds", ["Buy most new bills"]),
      dealers: nd(COL[2], 390, "actor", "exchange", "Dealers and investors", ["Sell old bonds back in", "buyback operations"]),
      bills: nd(COL[2], 200, "security", "bond", "Treasury bills", ["Issued to fund the", "deficit and the TGA"], 250, 90)
    },
    edges: [
      { id: "hh-tga", a: "hh", b: "tga", k: "money", fs: "right", ts: "left", fo: -0.25, to: -0.25, l: "taxes", lt: 0.5,
        say: "A tax payment moves money from the taxpayer's bank to the TGA. The bank's reserves at the Fed fall by the same amount." },
      { id: "tga-hh", a: "tga", b: "hh", k: "money", fs: "left", ts: "right", fo: 0.2, to: 0.2, l: "spending", lt: 0.5,
        say: "Federal spending does the reverse: the TGA falls and the payee's bank gains reserves." },
      { id: "tga-res", a: "tga", b: "res", k: "money", both: true, fs: "bottom", ts: "top", fo: 0, to: 0, l: "one rises as the other falls", lt: 0.5,
        say: "Every dollar that goes into the TGA comes out of bank reserves (or the reverse repo facility), and every dollar paid out goes back. That's why tax dates and debt-limit swings move money markets." },
      { id: "banks-res", a: "banks", b: "res", k: "infl", fs: "right", ts: "left", fo: 0, to: 0, l: "their accounts", lt: 0.5,
        say: "Banks' reserve balances are their accounts at the Fed." },
      { id: "mmf-tga", a: "mmf", b: "tga", k: "money", fs: "left", ts: "right", fo: 0, to: -0.25, l: "pay for bills", lt: 0.5,
        say: "Money funds buy new bills, often with cash they would otherwise lend to the Fed at ON RRP. The TGA rises; if the cash came from ON RRP, bank reserves don't fall." },
      { id: "bills-mmf", a: "bills", b: "mmf", k: "sec", fs: "top", ts: "bottom", fo: 0, to: 0, l: "new bills", lt: 0.5,
        say: "The funds receive the new bills." },
      { id: "tga-dealers", a: "tga", b: "dealers", k: "money", fs: "right", ts: "left", fo: 0.22, to: -0.22, l: "buyback cash", lt: 0.62,
        say: "In a buyback, the Treasury pays cash from the TGA for older, less liquid bonds that dealers and investors offer." },
      { id: "dealers-tga", a: "dealers", b: "tga", k: "sec", fs: "left", ts: "right", fo: 0.22, to: 0.42, l: "old bonds, retired", lt: 0.62,
        say: "The bonds are retired. Buybacks are financed by issuing more bills or new notes, so the total debt doesn't change much." }
    ],
    details: {
      hh: { kind: "Private sector", what: "Households and companies, paying taxes and receiving federal payments through their banks.", more: "government" },
      banks: { kind: "Banks", what: "Commercial banks, whose reserves rise and fall as the government's cash moves.", more: "backstops#tga" },
      tga: { kind: "Government account", what: "The Treasury's main account, held at the New York Fed. The Treasury sets its planned end-of-quarter balance in each quarterly refunding announcement.", more: "backstops#treasury-cash-management" },
      res: { kind: "Fed liability", what: "Reserves: the money banks hold at the Fed. The TGA and reserves trade off one for one.", more: "backstops#tga" },
      mmf: { kind: "Funds", what: "Money market funds, the biggest buyers of Treasury bills.", more: "money-markets" },
      dealers: { kind: "Dealers", what: "Primary dealers and investors offering bonds in the Treasury's buyback operations.", more: "backstops#dd-buybacks" },
      bills: { kind: "Security", what: "Treasury bills of up to a year: how the Treasury absorbs swings in its cash needs.", more: "treasury-market#what-treasury-sells" }
    },
    stories: {
      tax: { name: "Tax day", steps: [
        { n: ["hh", "tga"], e: ["hh-tga"], t: "Mid-September: corporate taxes are due. Firms pay from their bank deposits." },
        { n: ["tga", "res", "banks"], e: ["tga-res", "banks-res"], t: "The TGA jumps and bank reserves fall by the same amount, in a single day. On September 16–17, 2019 that drain, plus a Treasury settlement, helped send repo rates to 10%." },
        { n: ["tga", "hh"], e: ["tga-hh"], t: "As the Treasury spends, reserves flow back. Debt-limit standoffs work the other way: the Treasury runs the TGA down, adding reserves, then rebuilds it fast once the limit is lifted." }
      ] },
      bills: { name: "Funding with bills", steps: [
        { n: ["mmf", "tga", "bills"], e: ["mmf-tga", "bills-mmf"], t: "To refill the TGA, the Treasury sells bills. Money funds buy most of them." },
        { n: ["tga", "res"], e: ["tga-res"], t: "If the funds pay with cash that was at the Fed's reverse repo facility, reserves don't change. If they pay with cash that was in banks, reserves fall." }
      ] },
      buyback: { name: "A buyback", steps: [
        { n: ["dealers", "tga"], e: ["dealers-tga"], t: "Dealers offer older off-the-run bonds in a buyback operation." },
        { n: ["tga", "dealers"], e: ["tga-dealers"], t: "The Treasury pays cash from the TGA and retires the bonds. Dealers free up balance sheet, which is the point of the liquidity-support buybacks." }
      ] }
    },
    storyOrder: ["tax", "bills", "buyback"]
  };

  // 10. The Fed's domestic backstops
  MAPS["fed-repo"] = {
    height: 520,
    aria: "Map of the Fed's domestic facilities: money funds lend cash to the Fed overnight in the reverse repo facility against Treasuries from the Fed's portfolio; dealers and banks borrow from standing repo against Treasuries and agency securities; banks borrow from the discount window against a wide range of pledged collateral.",
    bands: [
      { x: 6, y: 0, w: 300, h: 516, t: "Floor: cash into the Fed" },
      { x: 447, y: 0, w: 286, h: 516, t: "The Fed" },
      { x: 888, y: 0, w: 286, h: 516, t: "Ceiling: cash out of the Fed" }
    ],
    nodes: {
      mmf: nd(COL[0], 70, "actor", "coins", "Money market funds", ["And FHLBs, banks and", "dealers that are eligible"]),
      soma: nd(COL[0], 280, "security", "bond", "The Fed's Treasuries", ["From its own portfolio,", "held at BNY for the fund"]),
      fed: nd(COL[1], 160, "central", "central", "Federal Reserve", ["ON RRP at 3.75%;", "standing repo at 4.00%;", "discount window at 4.00%"], 250, 116),
      dealer: nd(COL[2], 50, "actor", "exchange", "Primary dealers", ["And approved banks:", "standing repo"], 250, 92),
      coll: nd(COL[2], 200, "security", "bond", "Treasuries, agency MBS", ["Pledged in standing", "repo"], 250, 92),
      bank: nd(COL[2], 350, "actor", "bank", "Deposit-taking banks", ["Discount window loans"], 250, 80),
      loans: nd(COL[1], 400, "security", "doc", "Pledged collateral", ["Loans and bonds", "prepositioned at the", "Reserve Bank"], 250, 92)
    },
    edges: [
      { id: "mmf-fed", a: "mmf", b: "fed", k: "money", both: true, fs: "right", ts: "left", fo: -0.15, to: -0.3, l: "cash overnight", lt: 0.5,
        say: "Between 12:45 and 1:15 pm, eligible funds lend cash to the Fed at the ON RRP rate. It settles on BNY's triparty platform and comes back the next day with interest." },
      { id: "soma-mmf", a: "soma", b: "mmf", k: "sec", both: true, fs: "top", ts: "bottom", fo: 0, to: 0, l: "collateral", lt: 0.5,
        say: "The Fed allocates Treasuries from its portfolio as collateral for the fund. The fund's cash leaves the private market and sits at the Fed as a liability." },
      { id: "fed-dealer", a: "fed", b: "dealer", k: "money", both: true, fs: "right", ts: "left", fo: -0.3, to: 0, l: "standing repo cash", lt: 0.5,
        say: "Standing repo lends cash overnight in morning and afternoon operations. Bids are accepted at or above the minimum rate, the top of the target range." },
      { id: "coll-fed", a: "coll", b: "fed", k: "sec", both: true, fs: "left", ts: "right", fo: 0, to: 0, l: "collateral", lt: 0.5,
        say: "The borrower pledges Treasuries, agency debt or agency MBS for the night." },
      { id: "fed-bank", a: "fed", b: "bank", k: "money", fs: "right", ts: "left", fo: 0.32, to: 0, l: "discount window loan", lt: 0.45,
        say: "The discount window lends to deposit-taking banks at the primary credit rate, against a broad range of collateral, including loans." },
      { id: "loans-fed", a: "loans", b: "fed", k: "sec", fs: "top", ts: "bottom", fo: 0, to: 0, l: "pledged in advance", lt: 0.5,
        say: "Banks preposition collateral so they can borrow at short notice. Loans are valued with haircuts set by the Reserve Bank." },
      { id: "bank-loans", a: "bank", b: "loans", k: "infl", fs: "bottom", ts: "right", fo: 0, to: 0, curve: 60, l: "prepositions", lt: 0.5,
        say: "Testing and prepositioning collateral is the slow part. Since 2023 regulators have pushed banks to be ready to borrow on the day." }
    ],
    details: {
      mmf: { kind: "Cash lenders", what: "ON RRP counterparties: mostly government money funds, plus banks, dealers and FHLBs.", more: "backstops#rrp" },
      soma: { kind: "Collateral", what: "Securities from the System Open Market Account, the Fed's portfolio.", more: "backstops#dd-rrp" },
      fed: { kind: "Central bank", what: "The New York Fed's Desk runs ON RRP and standing repo; each Reserve Bank runs its discount window.", more: "backstops#deep-dive" },
      dealer: { kind: "Borrowers", what: "Primary dealers and approved depository institutions.", more: "backstops#srp" },
      coll: { kind: "Collateral", what: "Treasuries, agency debt and agency MBS.", more: "backstops#dd-srp" },
      bank: { kind: "Banks", what: "Any deposit-taking institution with access to the window.", more: "backstops#dw" },
      loans: { kind: "Collateral", what: "Loans and securities pledged in advance at the Reserve Bank.", more: "backstops#dw" }
    },
    stories: {
      floor: { name: "The floor", steps: [
        { n: ["mmf", "fed"], e: ["mmf-fed"], t: "If dealers offer less than 3.75%, money funds lend to the Fed instead, in the 12:45–1:15 pm window." },
        { n: ["soma", "mmf"], e: ["soma-mmf"], t: "The Fed backs the loan with Treasuries from its own portfolio, allocated on the BNY platform. The trade unwinds the next day." }
      ] },
      ceiling: { name: "The ceiling", steps: [
        { n: ["dealer", "fed"], e: ["fed-dealer"], t: "If repo trades above 4.00%, a dealer can bid for Fed cash in the morning or afternoon operation." },
        { n: ["coll", "fed"], e: ["coll-fed"], t: "It pledges Treasuries, agency debt or agency MBS overnight. Stigma and balance-sheet costs have kept use low except around year-ends." }
      ] },
      dw: { name: "The discount window", steps: [
        { n: ["bank", "loans"], e: ["bank-loans"], t: "A bank prepositions loans and securities at its Reserve Bank, long before it needs cash." },
        { n: ["loans", "fed", "bank"], e: ["loans-fed", "fed-bank"], t: "On the day, it borrows against them at the primary credit rate. In March 2023 window lending hit a record $153 billion in a week." }
      ] }
    },
    storyOrder: ["floor", "ceiling", "dw"]
  };

  // 11. Swap lines and FIMA repo
  MAPS["global-backstops"] = {
    height: 500,
    aria: "Map of the Fed's global backstops: in a swap line the Fed gives dollars to a partner central bank for its currency and that central bank lends the dollars to its banks; in FIMA repo a foreign central bank borrows dollars from the Fed overnight against Treasuries it holds at the New York Fed.",
    bands: [
      { x: 6, y: 0, w: 300, h: 496, t: "Swap line" },
      { x: 447, y: 0, w: 286, h: 496, t: "The Fed" },
      { x: 888, y: 0, w: 286, h: 496, t: "FIMA repo" }
    ],
    nodes: {
      fed: nd(COL[1], 60, "central", "central", "Federal Reserve", ["Standing swap lines with", "five central banks; FIMA", "repo for foreign officials"], 250, 116),
      ecb: nd(COL[0], 60, "central", "central", "Partner central bank", ["ECB, Bank of Japan, Bank", "of England, SNB or Bank", "of Canada"], 250, 116),
      eub: nd(COL[0], 330, "actor", "bank", "Its banks", ["Borrow dollars at", "OIS + 0.25%"]),
      fcb: nd(COL[2], 60, "central", "central", "Foreign central bank", ["Holds Treasuries in", "custody at the NY Fed"], 250, 116),
      ust: nd(COL[1], 330, "security", "bond", "Its Treasuries", ["Pledged overnight,", "not sold"]),
      fbank: nd(COL[2], 330, "actor", "globe", "Its banks or payments", ["Dollars lent on, or used", "for its own payments"])
    },
    edges: [
      { id: "fed-ecb", a: "fed", b: "ecb", k: "money", both: true, fs: "left", ts: "right", fo: -0.22, to: -0.22, l: "dollars", lt: 0.5,
        say: "The Fed credits dollars to the partner central bank's account at the New York Fed. At maturity they come back with interest." },
      { id: "ecb-fed", a: "ecb", b: "fed", k: "fx", both: true, fs: "right", ts: "left", fo: 0.2, to: 0.2, l: "its currency", lt: 0.5,
        say: "In exchange the Fed receives the partner's currency at the day's exchange rate, and the same amount goes back at the end. The Fed takes no exchange-rate risk." },
      { id: "ecb-eub", a: "ecb", b: "eub", k: "money", fs: "bottom", ts: "top", fo: 0, to: 0, l: "dollar loans against collateral", lt: 0.5,
        say: "The partner central bank lends the dollars to its own banks against collateral, at OIS plus 0.25%. It, not the Fed, bears the credit risk on those loans." },
      { id: "fcb-ust", a: "fcb", b: "ust", k: "sec", both: true, fs: "bottom", ts: "right", fo: -0.3, to: -0.2, curve: 80, l: "pledges Treasuries", lt: 0.5,
        say: "In FIMA repo a foreign central bank pledges Treasuries it already keeps in custody at the New York Fed." },
      { id: "ust-fed", a: "ust", b: "fed", k: "sec", both: true, fs: "top", ts: "bottom", fo: 0, to: 0, l: "held as collateral", lt: 0.5,
        say: "The Fed holds the bonds as collateral overnight and releases them when the loan is repaid." },
      { id: "fed-fcb", a: "fed", b: "fcb", k: "money", both: true, fs: "right", ts: "left", fo: 0, to: 0, l: "dollars overnight", lt: 0.5,
        say: "The Fed lends dollars overnight at the FIMA repo rate, the top of its target range, so the central bank needn't sell Treasuries into a falling market." },
      { id: "fcb-fbank", a: "fcb", b: "fbank", k: "money", fs: "bottom", ts: "top", fo: 0.25, to: 0.25, l: "lends on or pays", lt: 0.5,
        say: "The central bank can lend the dollars to its banks or use them for its own dollar payments, such as supporting its currency." }
    ],
    details: {
      fed: { kind: "Central bank", what: "The New York Fed runs the standing swap lines and the FIMA repo facility.", more: "offshore-dollar#dd-fima" },
      ecb: { kind: "Central bank", what: "The five standing partners are the ECB, the Bank of Japan, the Bank of England, the Swiss National Bank and the Bank of Canada. Others got temporary lines in 2008 and 2020.", more: "offshore-dollar#backstops" },
      eub: { kind: "Banks", what: "Banks in the partner's jurisdiction that need dollars.", more: "offshore-dollar#dd-dealer-ladder",
        html: "<p>Because they can borrow from their central bank at OIS + 0.25%, they won't pay much more than that for dollars in FX swaps. The swap line puts a ceiling on the offshore price of dollars.</p>" },
      fcb: { kind: "Central bank", what: "A foreign central bank or monetary authority with a FIMA account at the New York Fed.", more: "offshore-dollar#dd-fima" },
      ust: { kind: "Collateral", what: "Treasury securities held in custody at the New York Fed.", more: "foreign-central-banks" },
      fbank: { kind: "Uses", what: "Where the borrowed dollars go: the central bank's banks, or its own payments.", more: "offshore-dollar#dd-fima" }
    },
    stories: {
      swapline: { name: "A swap line draw", steps: [
        { n: ["fed", "ecb"], e: ["fed-ecb", "ecb-fed"], t: "March 2020: dollars are scarce abroad. The ECB draws on its swap line: dollars from the Fed, euros to the Fed, to be reversed at the same exchange rate." },
        { n: ["ecb", "eub"], e: ["ecb-eub"], t: "The ECB lends the dollars to euro-area banks against collateral, at OIS + 0.25%." },
        { n: ["eub"], e: [], t: "With that option open, banks stop paying extreme prices for dollars in FX swaps. Swap line use peaked at about $450 billion in May 2020." }
      ] },
      fima: { name: "FIMA repo", steps: [
        { n: ["fcb", "ust"], e: ["fcb-ust"], t: "A central bank needs dollars but doesn't want to sell Treasuries into a falling market." },
        { n: ["ust", "fed", "fcb"], e: ["ust-fed", "fed-fcb"], t: "It pledges them to the Fed overnight and borrows dollars at the top of the range. The bonds never hit the market." },
        { n: ["fcb", "fbank"], e: ["fcb-fbank"], t: "It lends the dollars to its banks or uses them for its own payments. The facility, set up in March 2020, became permanent in July 2021." }
      ] }
    },
    storyOrder: ["swapline", "fima"]
  };

  // 12. Bond ETFs and the shadow cash market
  MAPS["shadow-cash"] = {
    height: 500,
    aria: "Map of bond ETF arbitrage: when ETF shares trade below the value of the fund's bonds, an authorized participant buys shares on the exchange, redeems them with the ETF for a basket of bonds in kind, and sells or delivers the bonds; when shares trade above it, it delivers bonds to create new shares.",
    bands: [
      { x: 6, y: 0, w: 300, h: 496, t: "Exchange" },
      { x: 447, y: 0, w: 286, h: 496, t: "Authorized participant" },
      { x: 888, y: 0, w: 286, h: 496, t: "Fund and bond market" }
    ],
    nodes: {
      sellers: nd(COL[0], 70, "actor", "people", "ETF sellers", ["Investors selling shares", "in a falling market"]),
      exch: nd(COL[0], 260, "pipe", "screen", "Stock exchange", ["Shares trade all day,", "here below the bonds' value"]),
      ap: nd(COL[1], 150, "actor", "exchange", "Authorized participant", ["A dealer or trading firm", "allowed to create and", "redeem ETF shares"], 250, 116),
      etf: nd(COL[2], 70, "actor", "pie", "Bond ETF", ["Holds a basket of", "corporate or Treasury", "bonds"]),
      bonds: nd(COL[2], 280, "security", "bond", "Bond market", ["Bonds trade dealer to", "customer, over the counter"])
    },
    edges: [
      { id: "s-exch", a: "sellers", b: "exch", k: "sec", fs: "bottom", ts: "top", fo: 0, to: 0, l: "sell shares", lt: 0.5,
        say: "Investors sell ETF shares on the exchange, pushing the price below the value of the bonds the fund holds." },
      { id: "ap-exch", a: "ap", b: "exch", k: "money", fs: "left", ts: "right", fo: 0.05, to: -0.22, l: "buys at a discount", lt: 0.5,
        say: "The authorized participant buys the cheap shares." },
      { id: "exch-ap", a: "exch", b: "ap", k: "sec", fs: "right", ts: "left", fo: 0.2, to: 0.38, curve: 40, l: "ETF shares", lt: 0.5,
        say: "It receives the ETF shares." },
      { id: "ap-etf", a: "ap", b: "etf", k: "sec", fs: "top", ts: "left", fo: -0.2, to: -0.2, curve: 80, l: "redeems shares", lt: 0.5,
        say: "It hands the shares back to the ETF in a redemption, in blocks called creation units." },
      { id: "etf-ap", a: "etf", b: "ap", k: "sec", fs: "left", ts: "right", fo: 0.25, to: -0.25, l: "bonds in kind", lt: 0.5,
        say: "The ETF pays it with a basket of the bonds it holds (or cash). The fund doesn't have to sell bonds itself." },
      { id: "ap-bonds", a: "ap", b: "bonds", k: "sec", fs: "right", ts: "left", fo: 0.25, to: 0, l: "sells or delivers", lt: 0.5,
        say: "The participant sells the bonds or delivers them against a short it put on earlier. It earns the gap between the share price and the bonds' value." },
      { id: "bonds-ap", a: "bonds", b: "ap", k: "money", fs: "left", ts: "bottom", fo: 0.3, to: 0, curve: 80, l: "cash", lt: 0.5,
        say: "It receives cash for the bonds." }
    ],
    details: {
      sellers: { kind: "Investors", what: "Anyone selling ETF shares; the trade needs no bond sale by them.", more: "basis-trade#shadow-cash" },
      exch: { kind: "Exchange", what: "Where ETF shares trade, often more easily than the bonds inside them.", more: "basis-trade#shadow-cash" },
      ap: { kind: "Dealer", what: "An authorized participant: a bank dealer or non-bank market maker with an agreement with the ETF.", more: "basis-trade#dd-shadow-cash",
        html: "<p>The same firms use the creation-redemption window to source or offload bonds without a trade in the regular cash market. That's what makes ETFs part of the bond market's plumbing.</p>" },
      etf: { kind: "Fund", what: "An exchange-traded fund holding bonds, which issues and redeems shares only with authorized participants.", more: "basis-trade#shadow-cash" },
      bonds: { kind: "Market", what: "The over-the-counter market for the underlying bonds.", more: "treasury-market#secondary-market" }
    },
    stories: {
      redeem: { name: "Discount: redeem", steps: [
        { n: ["sellers", "exch"], e: ["s-exch"], t: "Investors sell a bond ETF hard. Its shares trade below the value of the bonds inside." },
        { n: ["ap", "exch"], e: ["ap-exch", "exch-ap"], t: "An authorized participant buys the shares at the discount." },
        { n: ["ap", "etf"], e: ["ap-etf", "etf-ap"], t: "It redeems them with the ETF and receives a basket of bonds in kind." },
        { n: ["ap", "bonds"], e: ["ap-bonds", "bonds-ap"], t: "It sells the bonds (or delivers them against a short), pocketing the gap. The ETF price is pulled back toward the bonds' value." }
      ] },
      create: { name: "Premium: create", steps: [
        { n: ["exch", "ap"], e: [], t: "When shares trade above the bonds' value, the trade reverses." },
        { n: ["ap", "bonds"], e: ["bonds-ap"], t: "The participant buys the basket of bonds, or uses bonds it already holds." },
        { n: ["ap", "etf", "exch"], e: ["etf-ap", "ap-etf"], t: "It delivers them to the ETF for new shares, and sells the shares on the exchange. Dealers can use this to move bond inventory they would otherwise have to sell one bond at a time." }
      ] }
    },
    storyOrder: ["redeem", "create"]
  };

  // 13. Equity financing: repo, stock loan and short selling
  MAPS["equity-repo"] = {
    height: 520,
    aria: "Map of equity financing: a prime broker lends cash to a long investor against shares, borrows shares from a securities lender against collateral and lends them to a short seller, who sells them in the market and later buys them back to return them.",
    bands: [
      { x: 6, y: 0, w: 300, h: 516, t: "Clients" },
      { x: 447, y: 0, w: 286, h: 516, t: "Prime broker" },
      { x: 888, y: 0, w: 286, h: 516, t: "Lenders and the market" }
    ],
    nodes: {
      long: nd(COL[0], 60, "actor", "chart", "Leveraged buyer", ["Wants more stock than", "its own money buys"]),
      short: nd(COL[0], 300, "actor", "chart", "Short seller", ["Sells borrowed shares,", "hoping to buy back lower"]),
      pb: nd(COL[1], 160, "actor", "exchange", "Prime broker", ["Finances longs, sources", "shares for shorts, nets", "the two where it can"], 250, 116),
      lender: nd(COL[2], 60, "actor", "briefcase", "Securities lender", ["Pension or index fund", "lending out its shares"]),
      mkt: nd(COL[2], 300, "pipe", "screen", "Stock market", ["Where the short", "sale happens"])
    },
    edges: [
      { id: "pb-long", a: "pb", b: "long", k: "money", fs: "left", ts: "right", fo: -0.32, to: 0, l: "margin loan or repo", lt: 0.5,
        say: "The prime broker lends cash to the long investor, as a margin loan or an equity repo, at a spread over its own funding." },
      { id: "long-pb", a: "long", b: "pb", k: "sec", fs: "bottom", ts: "left", fo: 0.25, to: 0, curve: 70, l: "shares as collateral", lt: 0.5,
        say: "The investor's shares are collateral. The prime broker may re-use them, within limits, to fund itself or to lend to short sellers." },
      { id: "lender-pb", a: "lender", b: "pb", k: "sec", both: true, fs: "left", ts: "right", fo: -0.15, to: -0.25, l: "lends shares", lt: 0.5,
        say: "A pension or index fund lends shares for a fee. It can recall them, and gets them back when the loan ends." },
      { id: "pb-lender", a: "pb", b: "lender", k: "money", both: true, fs: "right", ts: "left", fo: 0.05, to: 0.25, l: "cash collateral", lt: 0.5,
        say: "The lender takes cash or securities worth slightly more than the shares, typically 102% to 105%. Cash collateral is reinvested and part of the return rebated." },
      { id: "pb-short", a: "pb", b: "short", k: "sec", both: true, fs: "bottom", ts: "top", fo: -0.3, to: 0.2, curve: 60, l: "borrowed shares", lt: 0.5,
        say: "The prime broker on-lends the shares to the short seller, who pays a borrow fee. Hard-to-borrow stocks can cost many percent a year." },
      { id: "short-mkt", a: "short", b: "mkt", k: "sec", fs: "right", ts: "left", fo: -0.2, to: -0.2, l: "sells shares", lt: 0.5,
        say: "The short seller sells the borrowed shares in the market. Later it buys equivalent shares back to return them." },
      { id: "mkt-short", a: "mkt", b: "short", k: "money", fs: "left", ts: "right", fo: 0.25, to: 0.25, l: "sale proceeds", lt: 0.5,
        say: "The sale proceeds usually stay with the prime broker as collateral for the borrow, which helps fund the long side." }
    ],
    details: {
      long: { kind: "Investor", what: "A hedge fund or other investor holding more stock than its capital, financed by its prime broker.", more: "repo#equity-financing" },
      short: { kind: "Investor", what: "A fund selling shares it doesn't own, to profit from a fall or to hedge.", more: "repo#equity-financing" },
      pb: { kind: "Dealer", what: "A large bank's prime brokerage, financing and lending securities to hedge funds.", more: "repo#equity-financing",
        html: "<p>When one client is long and another short the same stock, the prime broker can use the long client's shares to cover the short client's borrow. Funding those positions sets the price of leveraged stock exposure, which shows up in the equity futures basis.</p>" },
      lender: { kind: "Lender", what: "Pension funds, index funds and insurers earning fees by lending their shares through agent banks.", more: "repo#equity-financing" },
      mkt: { kind: "Market", what: "The stock exchanges and off-exchange venues.", more: "stocks" }
    },
    stories: {
      longs: { name: "Finance a long", steps: [
        { n: ["long", "pb"], e: ["pb-long", "long-pb"], t: "A hedge fund buys $100 million of stock with $50 million of its own money. Its prime broker lends the rest against the shares." },
        { n: ["pb"], e: [], t: "The prime broker funds that loan from its own funding, or by re-using the shares, for example to cover another client's short." }
      ] },
      shorts: { name: "Borrow and short", steps: [
        { n: ["lender", "pb"], e: ["lender-pb", "pb-lender"], t: "The prime broker borrows shares from a pension fund, giving cash collateral worth about 102% of their value." },
        { n: ["pb", "short"], e: ["pb-short"], t: "It lends them to a short seller for a fee." },
        { n: ["short", "mkt"], e: ["short-mkt", "mkt-short"], t: "The short seller sells them. To close, it buys the shares back and returns them, and the collateral comes back to the prime broker." }
      ] }
    },
    storyOrder: ["longs", "shorts"]
  };

  window.HEW_IMAPS = MAPS;
  function render() {
    if (!window.FlowMap) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-imap]"), function (host) {
      var id = host.getAttribute("data-imap"), m = MAPS[id];
      if (!m || host.dataset.drawn) return;
      host.dataset.drawn = "1";
      var cfg = {};
      Object.keys(BASE).forEach(function (k) { cfg[k] = BASE[k]; });
      Object.keys(m).forEach(function (k) { cfg[k] = m[k]; });
      cfg.host = host; cfg.idPrefix = "im-" + id; cfg.center = 590;
      // The maps page explains how to read the arrows once, at the top
      if (document.body.getAttribute("data-page") === "plumbing-maps") cfg.legendLead = false;
      window.FlowMap(cfg);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();

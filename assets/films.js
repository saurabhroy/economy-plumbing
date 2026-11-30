/* Animated explainer scripts, played by film.js. Coordinates are on a 960 x 540 stage.
   Actor kinds: plain, world (abroad), central (a central bank or its system), infra (plumbing), sec (a security).
   Move kinds: money (dollars and other cash), fx (crossing currencies), msg (an order, message or instruction), sec (securities). */
window.HEW_FILMS = {

  "fx-trade": {
    title: "Inside a currency trade: who actually does what",
    dek: "An Ohio importer has to pay a German supplier €1 million. Follow every institution involved, from the price quote to the final payment.",
    aw: 250, posterAt: 27,
    zones: {
      cust: { x: 12, y: 12, w: 936, h: 140, k: "cust", t: "Customers" },
      mkt: { x: 12, y: 164, w: 936, h: 160, k: "market", t: "The market: dealer banks, trading firms and platforms" },
      plumb: { x: 12, y: 336, w: 936, h: 192, k: "plumb", t: "Settlement: CLS and the central banks' payment systems" }
    },
    actors: {
      imp: { x: 30, y: 52, i: "briefcase", t: "US importer", s: ["Has dollars, owes a", "supplier €1,000,000"] },
      sup: { x: 680, y: 52, i: "factory", k: "world", t: "German supplier", s: ["Wants to be paid", "in euros"] },
      dA: { x: 30, y: 210, i: "bank", t: "Importer's bank", s: ["Also a dealer,", "e.g. JPMorgan or Citi"] },
      plat: { x: 355, y: 210, i: "screen", k: "infra", t: "Trading platform", s: ["EBS or LSEG Matching:", "where dealers meet"] },
      dB: { x: 680, y: 210, i: "bank", k: "world", t: "Supplier's bank", s: ["Also a dealer,", "e.g. Deutsche Bank"] },
      fw: { x: 30, y: 400, i: "central", k: "central", t: "Fedwire", s: ["Moves dollars between", "banks; run by the Fed"] },
      cls: { x: 355, y: 400, i: "lock", k: "infra", t: "CLS Bank", s: ["Settles both sides of", "FX trades at once"] },
      t2: { x: 680, y: 400, i: "central", k: "central", t: "T2", s: ["Moves euros between banks;", "run by euro-area central banks"] }
    },
    scenes: [
      { d: 7, show: ["cust", "imp", "sup"], cap: "An importer in Ohio owes a supplier in Germany €1,000,000. It has dollars. There's no building called “the currency market,” so who turns its dollars into euros?" },
      { d: 6, show: ["mkt", "dA"], moves: [{ f: "imp", to: "dA", at: 0.6, d: 1.8, k: "msg", l: "Price for €1M?" }], cap: "It asks its own bank for a price: by phone, in an app or on a trading screen. Big banks act as dealers, quoting buy and sell prices to customers around the clock." },
      { d: 8, moves: [{ f: "dA", to: "imp", at: 0.3, d: 1.6, k: "msg", l: "€1 = $1.1203" }, { f: "imp", to: "dA", at: 2.6, d: 1.4, k: "msg", l: "Deal" }], set: { imp: ["Agreed: pay $1,120,300", "for €1,000,000"] }, cap: "The bank quotes €1 = $1.1203, a little above the $1.1200 banks are trading at with each other, so €1 million costs the importer $1,120,300. The importer accepts. The bank has now promised euros it may not have." },
      { d: 8, show: ["plat", "dB"], lines: [["dA", "plat", "msg"], ["plat", "dB", "msg"]], moves: [{ f: "dA", to: "plat", at: 0.8, d: 1.4, k: "msg", l: "Buy €1M" }, { f: "dB", to: "plat", at: 1.2, d: 1.2, k: "msg", l: "Sell €1M" }, { f: "plat", to: "dA", at: 3.2, d: 1.2, k: "msg", l: "Matched" }], cap: "So within milliseconds it buys €1 million at $1.1200 from another dealer bank on an interdealer platform such as EBS or LSEG Matching. Here the seller happens to be the supplier's bank in Germany, but it could be any dealer. This web of dealers and platforms, centered in London and New York, is what people call “the market.”" },
      { d: 7, show: ["plumb", "fw", "cls", "t2"], hi: ["cls"], cap: "Two business days later the trade settles. Neither bank wants to pay first and risk not being paid, so both send their side to CLS, a special-purpose bank owned by the big FX banks and overseen by central banks." },
      { d: 8, moves: [{ f: "dA", to: "fw", at: 0.3, d: 1.5, k: "money", l: "$1,120,000" }, { f: "dB", to: "t2", at: 0.3, d: 1.5, k: "fx", l: "€1,000,000" }, { f: "fw", to: "cls", at: 2.3, d: 1.5, k: "money", l: "$1,120,000", stay: true }, { f: "t2", to: "cls", at: 2.3, d: 1.5, k: "fx", l: "€1,000,000", stay: true, bend: -0.12 }], cap: "Dollars travel over Fedwire, the Federal Reserve's payment system; euros over T2, run by the euro area's central banks. Only a central bank's own system can move its currency between banks." },
      { d: 7, hi: ["cls"], moves: [{ f: "cls", to: "dB", at: 0.6, d: 2.2, k: "money", l: "$1,120,000", bend: 0.08 }, { f: "cls", to: "dA", at: 0.6, d: 2.2, k: "fx", l: "€1,000,000", bend: -0.08 }], cap: "CLS releases both payments at the same instant, a principle called payment versus payment. Neither bank can end up having paid without being paid." },
      { d: 9, moves: [{ f: "dA", to: "t2", at: 0.3, d: 1.8, k: "fx", l: "€1,000,000" }, { f: "t2", to: "dB", at: 2.4, d: 1.2, k: "fx", l: "€1,000,000" }, { f: "dB", to: "sup", at: 3.9, d: 1.2, k: "fx", l: "€1,000,000", stay: true }], set: { sup: ["Paid: €1,000,000", "in its account"], dA: ["Kept $300: its spread", "on the trade"] }, cap: "The importer's bank now sends the euros to the supplier's bank, again over T2, and the supplier is paid. The importer's account was debited $1,120,300; the bank paid $1,120,000 for the euros and keeps the $300 difference, its spread." },
      { d: 9, hi: ["imp", "sup", "dA", "plat", "dB", "fw", "cls", "t2"], cap: "So the currency market isn't a bank, a central bank or a company. It's customers, dealer banks and trading firms, electronic platforms, and settlement plumbing run by CLS and central banks: a network with no owner, open 24 hours a day." }
    ]
  },

  "fcb-treasury": {
    title: "How a foreign central bank ends up owning US Treasuries",
    dek: "Follow $10 million from a US store to a Chinese factory, through China's central bank, and into a custody account at the New York Fed.",
    aw: 215, posterAt: 46,
    zones: {
      ab: { x: 12, y: 12, w: 456, h: 516, k: "world", t: "China" },
      us: { x: 492, y: 12, w: 456, h: 516, k: "us", t: "United States" }
    },
    actors: {
      fac: { x: 24, y: 50, i: "factory", k: "world", t: "TV factory", s: ["Sells $10M of TVs", "to an American store"] },
      cb: { x: 24, y: 230, i: "bank", k: "world", t: "Factory's bank", s: ["A Chinese", "commercial bank"] },
      pboc: { x: 243, y: 230, i: "central", k: "central", t: "PBoC / SAFE", s: ["China's central bank and", "its reserve manager"] },
      bills: { x: 243, y: 410, i: "doc", k: "world", t: "Chinese banks", s: ["Buy central bank bills"] },
      corr: { x: 510, y: 50, i: "bank", t: "US correspondent", s: ["Holds the Chinese bank's", "dollar account"] },
      ret: { x: 729, y: 50, i: "store", t: "US store", s: ["Pays $10M", "for the TVs"] },
      nyfed: { x: 510, y: 230, i: "central", k: "central", t: "New York Fed", s: ["Banks for ~250 foreign", "central banks"] },
      dealer: { x: 729, y: 230, i: "bank", t: "Primary dealer", s: ["Must bid at every", "Treasury auction"] },
      notes: { x: 510, y: 410, i: "bond", k: "sec", t: "Treasury notes", s: ["Electronic entries", "in Fedwire"] },
      tsy: { x: 729, y: 410, i: "treasury", t: "US Treasury", s: ["Borrows to cover", "the deficit"] }
    },
    scenes: [
      { d: 7, show: ["ab", "us", "ret", "fac", "corr", "cb"], lines: [["cb", "corr", "msg"]], moves: [{ f: "ret", to: "corr", at: 1.0, d: 1.6, k: "money", l: "$10,000,000" }], set: { corr: ["Chinese bank's dollar", "account: +$10M"] }, cap: "A US store pays a Chinese factory $10 million for televisions. The money lands in the dollar account the factory's bank keeps at a US “correspondent” bank." },
      { d: 6, moves: [{ f: "cb", to: "fac", at: 0.5, d: 1.5, k: "msg", l: "Credited: $10M" }], set: { fac: ["Has $10M, held via", "its bank's US account"] }, cap: "On paper the factory now has $10 million. But the dollars never left America: they sit in a US bank, now owned by a Chinese one. Only the owner changed." },
      { d: 7, moves: [{ f: "fac", to: "cb", at: 0.4, d: 1.4, k: "msg", l: "Sell $10M" }, { f: "cb", to: "fac", at: 2.4, d: 1.4, k: "money", l: "¥70,000,000" }], set: { fac: ["Got ¥70M for wages", "and suppliers"], cb: ["Now long $10M it", "doesn't want"] }, cap: "The factory pays its workers in yuan, so it sells the dollars to its bank. At 7 yuan per dollar, it gets ¥70 million." },
      { d: 8, show: ["pboc"], moves: [{ f: "cb", to: "pboc", at: 0.5, d: 1.5, k: "fx", l: "$10,000,000" }, { f: "pboc", to: "cb", at: 2.6, d: 1.5, k: "money", l: "¥70M new money" }], set: { pboc: ["Bought $10M with", "newly created yuan"] }, cap: "Banks all over China are holding dollars they don't want. The People's Bank of China buys them, paying with yuan it creates. That keeps the yuan from rising and making exports pricier." },
      { d: 7, show: ["bills"], moves: [{ f: "pboc", to: "bills", at: 0.5, d: 1.5, k: "msg", l: "Sell PBoC bills" }, { f: "bills", to: "pboc", at: 2.5, d: 1.5, k: "money", l: "¥70M back" }], set: { bills: ["Hold PBoC bills;", "new yuan soaked up"] }, cap: "To stop that new yuan from fueling a lending boom and inflation, the central bank sells banks its own short-term bills, soaking the money back up. This is called sterilization." },
      { d: 7, show: ["nyfed"], moves: [{ f: "corr", to: "nyfed", at: 0.5, d: 1.6, k: "money", l: "$10,000,000" }], set: { nyfed: ["Central bank's account:", "+$10M"], corr: ["Chinese bank's dollar", "account: back to $0"] }, cap: "The dollars move into the central bank's own account at the Federal Reserve Bank of New York, which provides accounts and custody for about 250 foreign central banks, governments and international bodies." },
      { d: 8, show: ["dealer", "tsy"], moves: [{ f: "pboc", to: "nyfed", at: 0.4, d: 1.5, k: "msg", l: "Buy Treasuries" }, { f: "nyfed", to: "tsy", at: 2.4, d: 1.8, k: "msg", l: "Bid: $10M of 10-yr" }], cap: "Its reserve managers, at China's State Administration of Foreign Exchange, decide to buy 10-year notes. The New York Fed submits their bid at the next Treasury auction. (They could also buy from a primary dealer.)" },
      { d: 8, show: ["notes"], moves: [{ f: "nyfed", to: "tsy", at: 0.4, d: 1.8, k: "money", l: "$10,000,000" }, { f: "notes", to: "nyfed", at: 2.6, d: 1.6, k: "sec", l: "10-year notes", stay: true }], set: { nyfed: ["Custody: $10M of", "Treasury notes"], tsy: ["Borrowed $10M at the", "auction's yield"] }, cap: "On settlement day the cash goes to the Treasury's account at the Fed, and the notes are credited, electronically, to the central bank's custody account. No paper moves anywhere." },
      { d: 7, moves: [{ f: "tsy", to: "nyfed", at: 0.4, d: 1.5, k: "money", l: "Interest" }, { f: "tsy", to: "nyfed", at: 3.2, d: 1.5, k: "money", l: "Interest" }], cap: "Every six months the Treasury pays interest into that account, until the notes mature or are sold, perhaps one day to raise dollars to defend the yuan." },
      { d: 9, hi: ["ret", "fac", "cb", "pboc", "nyfed", "tsy"], cap: "Repeat this for decades and foreign governments hold about $3.9 trillion of Treasuries; all foreigners together, $9.24 trillion. America's trade deficit and foreign purchases of US debt are two sides of one ledger." }
    ]
  },

  "loan-money": {
    title: "How a bank loan creates money",
    dek: "Banks don't lend out other people's savings. Watch a mortgage create brand-new money, and repayment destroy it.",
    aw: 250, posterAt: 15,
    zones: {},
    actors: {
      you: { x: 30, y: 60, i: "person", t: "You", s: ["Want to buy a", "$300,000 home"] },
      bankA: { x: 355, y: 60, i: "bank", t: "Bank A", s: ["Your bank"] },
      seller: { x: 680, y: 60, i: "house", t: "Home seller", s: ["Selling the house"] },
      regs: { x: 30, y: 250, i: "scales", t: "What limits lending", s: ["Capital rules, interest", "rates, good borrowers"] },
      bankB: { x: 680, y: 250, i: "bank", t: "Bank B", s: ["The seller's bank"] },
      fed: { x: 355, y: 420, i: "central", k: "central", t: "Federal Reserve", s: ["Reserves: Bank A $50M,", "Bank B $40M"] }
    },
    scenes: [
      { d: 5, show: ["you", "bankA"], cap: "You want to buy a $300,000 home, so you apply to Bank A for a mortgage." },
      { d: 8, moves: [{ f: "you", to: "bankA", at: 0.4, d: 1.5, k: "msg", l: "Loan application" }, { f: "bankA", to: "you", at: 2.6, d: 1.6, k: "money", l: "$300,000 deposit" }], set: { bankA: ["Loans: +$300,000", "Deposits: +$300,000"], you: ["Deposit: $300,000", "Debt: $300,000"] }, cap: "Bank A doesn't hand you someone else's savings. It records a $300,000 loan and simply types $300,000 into your account. That deposit is brand-new money." },
      { d: 5, show: ["seller", "bankB"], moves: [{ f: "you", to: "seller", at: 0.5, d: 1.8, k: "msg", l: "Pay for the house", bend: -0.2 }], cap: "You pay the seller, who keeps money at Bank B." },
      { d: 9, show: ["fed"], moves: [{ f: "bankA", to: "fed", at: 0.3, d: 1.6, k: "money", l: "$300,000 reserves" }, { f: "fed", to: "bankB", at: 2.2, d: 1.6, k: "money", l: "$300,000 reserves" }, { f: "bankB", to: "seller", at: 4.1, d: 1.4, k: "money", l: "$300,000 deposit" }], set: { fed: ["Reserves: Bank A $49.7M,", "Bank B $40.3M"], seller: ["Deposit: $300,000"], you: ["Own the house", "Debt: $300,000"], bankA: ["Loans: $300,000", "(deposit moved away)"] }, cap: "To settle, Bank A sends $300,000 of its reserves to Bank B through the Fed. The new money still exists, now in the seller's account. Total reserves across banks didn't change." },
      { d: 7, show: ["regs"], hi: ["regs", "bankA"], cap: "So what stops banks from lending without limit? Not a pile of savings. It's capital rules, the interest rate they can charge, and whether borrowers can repay." },
      { d: 7, moves: [{ f: "you", to: "bankA", at: 0.4, d: 1.4, k: "money", l: "$2,000 a month" }, { f: "you", to: "bankA", at: 2.6, d: 1.4, k: "money", l: "$2,000 a month" }], set: { bankA: ["Loans shrink as you repay", "and so does money"], you: ["Debt falling"] }, cap: "As you repay, your loan and the money in the economy shrink together. New loans create money; repayments destroy it." }
    ]
  },

  "fed-hike": {
    title: "How the Fed actually raises interest rates",
    dek: "The Fed doesn't order banks to charge more. It changes a few rates of its own, and the rest of the system follows.",
    aw: 250, posterAt: 22,
    zones: {},
    actors: {
      fomc: { x: 355, y: 30, i: "people", k: "central", t: "The FOMC", s: ["12 officials vote on", "the Fed's target range"] },
      banks: { x: 30, y: 210, i: "bank", t: "Banks", s: ["Hold about $3 trillion", "of reserves at the Fed"] },
      fed: { x: 355, y: 210, i: "central", k: "central", t: "Federal Reserve", s: ["Pays 3.65% on reserves"] },
      mmf: { x: 680, y: 210, i: "pie", t: "Money market funds", s: ["Can't hold reserves;", "lend to the Fed instead"] },
      ff: { x: 30, y: 400, i: "swap", t: "Overnight market", s: ["Banks lend to banks:", "about 3.63%"] },
      you: { x: 355, y: 400, i: "person", t: "You", s: ["Credit card, car loan,", "savings account"] },
      world: { x: 680, y: 400, i: "globe", k: "world", t: "Investors abroad", s: ["Compare US rates", "with rates at home"] }
    },
    scenes: [
      { d: 7, show: ["fomc"], cap: "September 16, 2026. With inflation back up to 3.7% after an oil shock, the Fed's rate committee votes to raise its target range a quarter point, to 3.75–4.00%." },
      { d: 7, show: ["fed"], moves: [{ f: "fomc", to: "fed", at: 0.5, d: 1.5, k: "msg", l: "+0.25 points" }], set: { fed: ["Pays 3.90% on reserves", "and 3.75% on reverse repos"] }, cap: "Nobody is ordered to raise rates. The Fed changes the rates it pays: interest on banks' reserves rises to 3.90%, and its overnight reverse repo rate to 3.75%." },
      { d: 6, show: ["banks"], moves: [{ f: "fed", to: "banks", at: 0.4, d: 1.5, k: "money", l: "3.90% interest" }], cap: "Every bank can now earn 3.90% just by leaving its reserves at the Fed. Why lend them to another bank for less?" },
      { d: 6, show: ["ff"], moves: [{ f: "banks", to: "ff", at: 0.4, d: 1.5, k: "msg", l: "Lend at ~3.88%" }], set: { ff: ["Banks lend to banks:", "now about 3.88%"] }, cap: "So overnight loans between banks reprice to about 3.88%, inside the new range. The fed funds rate has gone up a quarter point." },
      { d: 6, show: ["mmf"], moves: [{ f: "fed", to: "mmf", at: 0.4, d: 1.5, k: "msg", l: "Offers 3.75%" }], cap: "Money market funds can lend to the Fed at 3.75%, so they won't accept less anywhere else. That floor props up every short-term rate in the economy." },
      { d: 8, show: ["you", "world"], moves: [{ f: "ff", to: "you", at: 0.4, d: 1.5, k: "msg", l: "Prime rate 7.00%" }, { f: "fed", to: "world", at: 2.4, d: 1.6, k: "msg", l: "Higher US yields" }, { f: "world", to: "mmf", at: 4.4, d: 1.4, k: "fx", l: "Invest in US" }], set: { you: ["Card and loan rates rise;", "savings pay a bit more"], world: ["Move money into", "dollars: dollar rises"] }, cap: "Within weeks, credit card rates, adjustable loans and savings yields follow, because banks set their prime rate, by convention, at the top of the Fed's range plus 3 points. Higher US yields also pull in money from abroad, lifting the dollar." },
      { d: 7, hi: ["fomc", "fed", "banks", "mmf", "ff", "you", "world"], cap: "Borrowing costs more, spending cools and, over a year or two, inflation should ease. That delay is why the Fed has to act on forecasts rather than on today's numbers." }
    ]
  },

  "treasury-auction": {
    title: "Inside a US Treasury auction",
    dek: "How the US government borrows $42 billion in an afternoon, and who ends up lending it.",
    aw: 250, posterAt: 13,
    zones: {},
    actors: {
      tsy: { x: 30, y: 40, i: "treasury", t: "US Treasury", s: ["Needs to borrow", "$42 billion"] },
      sys: { x: 355, y: 40, i: "server", k: "infra", t: "Auction system", s: ["Run for the Treasury", "by the Federal Reserve"] },
      tga: { x: 680, y: 40, i: "central", k: "central", t: "Treasury's account", s: ["At the Fed", "(the TGA)"] },
      dealers: { x: 30, y: 230, i: "bank", t: "Primary dealers", s: ["~25 banks that must bid", "at every auction"] },
      direct: { x: 355, y: 230, i: "pie", t: "Direct bidders", s: ["Big funds bidding", "for themselves"] },
      indirect: { x: 680, y: 230, i: "globe", k: "world", t: "Indirect bidders", s: ["Foreign central banks (via", "NY Fed), funds via dealers"] },
      inv: { x: 30, y: 420, i: "people", t: "Other investors", s: ["Pensions, banks, insurers", "buy from dealers"] },
      fws: { x: 355, y: 420, i: "server", k: "infra", t: "Fedwire Securities", s: ["Where Treasuries live,", "as electronic entries"] }
    },
    scenes: [
      { d: 6, show: ["tsy"], cap: "Thursday: the Treasury announces it will sell $42 billion of 10-year notes next Wednesday. Traders start buying and selling the notes before they even exist." },
      { d: 8, show: ["sys", "dealers", "direct", "indirect"], moves: [{ f: "dealers", to: "sys", at: 0.6, d: 1.5, k: "msg", l: "Bids" }, { f: "direct", to: "sys", at: 1.2, d: 1.4, k: "msg", l: "Bids" }, { f: "indirect", to: "sys", at: 1.8, d: 1.5, k: "msg", l: "Bids" }], cap: "Auction day, before 1 p.m. Eastern: bids pour into the Treasury's auction system. Each one says how much the bidder wants and the lowest yield it will accept." },
      { d: 8, hi: ["sys"], set: { sys: ["Fills bids from lowest", "yield up: stops at 4.50%"] }, cap: "The system sorts bids from the lowest yield to the highest and fills them until $42 billion is covered. Everyone accepted pays the same price, set by the highest accepted yield." },
      { d: 6, moves: [{ f: "sys", to: "dealers", at: 0.3, d: 1.4, k: "msg", l: "4.50%" }, { f: "sys", to: "direct", at: 0.3, d: 1.4, k: "msg", l: "4.50%" }, { f: "sys", to: "indirect", at: 0.3, d: 1.4, k: "msg", l: "4.50%" }], set: { sys: ["Results out in ~2 min:", "bid-to-cover 2.5"] }, cap: "About two minutes after the close, results go public. Traders check the bid-to-cover ratio and whether the auction “tailed,” a sign of weak demand." },
      { d: 9, show: ["tga", "fws"], moves: [{ f: "dealers", to: "fws", at: 0.3, d: 1.6, k: "money", l: "Cash" }, { f: "fws", to: "tga", at: 2.2, d: 1.8, k: "money", l: "$42 billion" }, { f: "fws", to: "indirect", at: 4.2, d: 1.6, k: "sec", l: "Notes" }, { f: "fws", to: "dealers", at: 4.2, d: 1.6, k: "sec", l: "Notes" }], set: { tga: ["+$42 billion"] }, cap: "On settlement day, cash moves over the Fed's Fedwire system into the Treasury's account at the Fed, and the notes are credited to each buyer's account. No paper changes hands." },
      { d: 7, show: ["inv"], moves: [{ f: "dealers", to: "inv", at: 0.4, d: 1.5, k: "sec", l: "Notes" }, { f: "inv", to: "dealers", at: 2.4, d: 1.5, k: "money", l: "Cash" }], cap: "Dealers sell what they won to pension funds, banks, insurers and others. Close to $1 trillion of Treasuries change hands every day after the auctions." },
      { d: 7, moves: [{ f: "tga", to: "tsy", at: 0.4, d: 2.2, k: "money", l: "Pays the bills", bend: -0.25 }], set: { tga: ["Spent on salaries, benefits,", "interest"] }, cap: "The Treasury spends the cash on salaries, Social Security checks and interest on older debt, then does it all again: hundreds of auctions a year." }
    ]
  },

  "stock-trade": {
    title: "What happens when you tap “Buy”",
    dek: "Your order for 10 shares passes through a broker, a market maker, a clearinghouse and a depository. Here's who does what.",
    aw: 250, posterAt: 15,
    zones: {},
    actors: {
      you: { x: 30, y: 40, i: "phone", t: "You", s: ["Tap “Buy 10 shares”", "in a brokerage app"] },
      broker: { x: 355, y: 40, i: "briefcase", t: "Your broker", s: ["Schwab, Fidelity,", "Robinhood and others"] },
      mm: { x: 680, y: 40, i: "screen", t: "Market maker", s: ["A wholesaler, e.g.", "Citadel Securities"] },
      other: { x: 355, y: 230, i: "people", t: "Other investors", s: ["Orders waiting to", "buy and sell"] },
      exch: { x: 680, y: 230, i: "exchange", t: "Exchange", s: ["NYSE, Nasdaq, Cboe:", "public order books"] },
      nscc: { x: 30, y: 420, i: "shield", k: "infra", t: "NSCC (clearing)", s: ["Guarantees every trade;", "part of DTCC"] },
      dtc: { x: 355, y: 420, i: "vault", k: "infra", t: "DTC (custody)", s: ["Holds nearly all US", "shares electronically"] },
      regs: { x: 680, y: 420, i: "scales", t: "SEC and FINRA", s: ["Write the rules and", "audit every order"] }
    },
    scenes: [
      { d: 5, show: ["you"], cap: "10:03 a.m.: you tap “Buy 10 shares” of a company trading at about $100." },
      { d: 6, show: ["broker"], moves: [{ f: "you", to: "broker", at: 0.4, d: 1.4, k: "msg", l: "Buy 10" }], cap: "Your broker doesn't own the shares. Its job is to route your order somewhere it can be filled quickly at a good price, and it must seek the best execution for you." },
      { d: 8, show: ["mm"], moves: [{ f: "broker", to: "mm", at: 0.4, d: 1.4, k: "msg", l: "Order" }, { f: "mm", to: "broker", at: 2.6, d: 1.4, k: "msg", l: "Filled at $100.01" }], cap: "Most small orders go to a wholesale market maker, which fills them instantly from its own inventory at or better than the best price on the exchanges, earning a sliver of the spread." },
      { d: 7, show: ["exch", "other"], moves: [{ f: "other", to: "exch", at: 0.3, d: 1.4, k: "msg", l: "Orders" }, { f: "mm", to: "exch", at: 2.0, d: 1.4, k: "msg", l: "Rebalance" }], cap: "The market maker may rebalance on an exchange, where other investors' orders wait in public order books. Exchanges set the best public prices that everyone else must match or beat." },
      { d: 7, show: ["nscc"], moves: [{ f: "broker", to: "nscc", at: 0.3, d: 1.5, k: "msg", l: "Trade report" }, { f: "mm", to: "nscc", at: 0.8, d: 1.8, k: "msg", l: "Trade report", bend: 0.15 }], cap: "Both sides report the trade to the National Securities Clearing Corporation, which steps in as buyer to every seller and seller to every buyer. If either side fails, it makes the trade good." },
      { d: 8, show: ["dtc"], moves: [{ f: "you", to: "broker", at: 0.3, d: 1.3, k: "money", l: "$1,000.10" }, { f: "nscc", to: "dtc", at: 1.8, d: 1.3, k: "msg", l: "Settle T+1" }, { f: "dtc", to: "broker", at: 3.4, d: 1.5, k: "sec", l: "10 shares" }], set: { you: ["Own 10 shares, held", "in your broker's name"] }, cap: "The next business day (“T+1”), cash and shares change hands at the Depository Trust Company, which holds almost all US shares electronically. Your broker records the shares as yours." },
      { d: 7, show: ["regs"], hi: ["regs"], cap: "The SEC and FINRA oversee every step and collect every order in a giant audit trail. Close to half of US share trading now happens away from the exchanges, through market makers and private venues." }
    ]
  },

  "mortgage-bond": {
    title: "How your mortgage becomes a bond",
    dek: "Why a 30-year fixed-rate mortgage exists, and who ends up receiving your monthly payment.",
    aw: 250, ah: 80, posterAt: 22,
    zones: {},
    actors: {
      you: { x: 30, y: 40, i: "house", t: "Homebuyer", s: ["Needs a $400,000", "30-year mortgage"] },
      lender: { x: 355, y: 40, i: "bank", t: "Lender", s: ["A bank or a mortgage", "company"] },
      gse: { x: 680, y: 40, i: "shield", t: "Fannie & Freddie", s: ["Buy loans and guarantee", "them; under US control"] },
      serv: { x: 30, y: 240, i: "doc", t: "Servicer", s: ["Collects payments,", "handles problems"] },
      inv: { x: 355, y: 240, i: "people", t: "Investors", s: ["The Fed, banks, funds,", "foreign central banks"] },
      mbs: { x: 680, y: 240, i: "bond", k: "sec", t: "Mortgage bond (MBS)", s: ["Thousands of loans", "in one security"] },
      regs: { x: 355, y: 430, i: "scales", t: "Regulators", s: ["FHFA, CFPB and", "bank supervisors"] }
    },
    scenes: [
      { d: 7, show: ["you", "lender"], moves: [{ f: "lender", to: "you", at: 0.6, d: 1.6, k: "money", l: "$400,000" }], set: { you: ["Owes $400,000 at a", "fixed rate for 30 years"] }, cap: "You take out a $400,000, 30-year fixed-rate mortgage. Like every bank loan, it creates new money, which you pay to the seller." },
      { d: 7, show: ["gse"], moves: [{ f: "lender", to: "gse", at: 0.4, d: 1.5, k: "msg", l: "Sells the loan" }, { f: "gse", to: "lender", at: 2.5, d: 1.5, k: "money", l: "$400,000" }], set: { lender: ["Has its cash back;", "can lend again"] }, cap: "Within weeks the lender sells your loan to Fannie Mae or Freddie Mac and gets its cash back to lend again. Fannie and Freddie set the standards your loan had to meet." },
      { d: 7, show: ["mbs"], moves: [{ f: "gse", to: "mbs", at: 0.4, d: 1.6, k: "sec", l: "5,000 loans pooled" }], cap: "They pool your loan with thousands of similar ones into a mortgage-backed security, and guarantee it: bondholders get paid even if some borrowers default." },
      { d: 8, show: ["inv"], moves: [{ f: "mbs", to: "inv", at: 0.4, d: 1.5, k: "sec", l: "MBS" }, { f: "inv", to: "gse", at: 2.5, d: 1.8, k: "money", l: "Cash" }], cap: "Investors buy the bonds, often months in advance: banks, bond funds, insurers and foreign investors. The Federal Reserve bought trillions of dollars of them from 2009 to 2022; it still holds about $2 trillion but is no longer buying." },
      { d: 8, show: ["serv"], moves: [{ f: "you", to: "serv", at: 0.4, d: 1.4, k: "money", l: "$2,600 a month" }, { f: "serv", to: "inv", at: 2.6, d: 1.6, k: "money", l: "Principal + interest" }], cap: "Each month a servicer collects your payment and passes it through to the bondholders, after taking its fee and Fannie's or Freddie's guarantee fee." },
      { d: 8, show: ["regs"], hi: ["gse"], cap: "That government-backed guarantee is why the 30-year fixed mortgage exists in America, and why mortgage rates move with Treasury yields: to investors, a guaranteed MBS is almost a government bond." }
    ]
  }
};

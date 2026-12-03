"""Build assets/data/credit.json for the credit chapters' charts.

Input : data/fwtw/fwtw_data.csv.gz (Federal Reserve FWTW file; see data/README.md)
Run   : python3 scripts/build_credit_data.py   (from the repository root)

All values are $ billions, levels outstanding. Rows with the Fed's total (89) or
discrepancy (90) sectors are excluded unless noted, and negative levels are kept as
published (they are tiny in these instruments).
"""
import csv, gzip, json, os
from collections import defaultdict

SRC = "data/fwtw/fwtw_data.csv.gz"
OUT = "assets/data/credit.json"

BANKS = {76, 75, 74, 47}
HOLDER_GROUPS = [  # label, sector codes
    ("Foreign investors", {26}),
    ("Life insurers", {54}),
    ("Mutual funds", {65}),
    ("ETFs", {56}),
    ("Pension funds", {59}),
    ("Property-casualty insurers", {51}),
    ("Banks and credit unions", BANKS),
    ("State and local governments", {21}),
    ("Hedge funds", {62}),
    ("Households", {15}),
]
BORROW = [  # label, instrument codes, for nonfinancial corporate business (10)
    ("Corporate bonds", [30630]),
    ("Bank loans", [30680]),
    ("Other loans", [30690]),
    ("Private credit loans", [30672]),
    ("Commercial paper", [30691]),
]


def main():
    cells = defaultdict(float)                 # (date, instr, holder, issuer) -> $m, only instruments we need
    need = {30630, 30680, 30690, 30672, 30691, 30651, 30654, 30655, 30656, 30660, 30611, 30700, 30905, 30950, 20500, 30641, 30642, 30647, 30645, 30200, 30300, 30305}
    dates = set()
    with gzip.open(SRC, "rt", newline="") as f:
        for r in csv.DictReader(f):
            ins = int(r["Instrument Code"])
            h, i, d = int(r["Holder Code"]), int(r["Issuer Code"]), r["Date"]
            dates.add(d)
            if h in (89, 90) or i in (89, 90):
                continue
            cells[(d, ins, h, i)] += float(r["Level"] or 0)
    dates = sorted(dates)
    latest = dates[-1]

    def total(d, instrs, holder=None, issuer=None, holder_in=None, issuer_in=None, issuer_not=None, holder_not=None):
        s = 0.0
        for (dd, ins, h, i), v in cells.items():
            if dd != d or ins not in instrs: continue
            if holder is not None and h != holder: continue
            if issuer is not None and i != issuer: continue
            if holder_in is not None and h not in holder_in: continue
            if issuer_in is not None and i not in issuer_in: continue
            if issuer_not is not None and i in issuer_not: continue
            if holder_not is not None and h in holder_not: continue
            s += v
        return s / 1000

    # index cells by date for speed
    by_date = defaultdict(list)
    for k, v in cells.items():
        by_date[k[0]].append((k[1], k[2], k[3], v))

    def tot(d, pred):
        return sum(v for ins, h, i, v in by_date[d] if pred(ins, h, i)) / 1000

    # 1. Who holds US corporate bonds (issuers other than the rest of the world)
    us_cb = lambda ins, h, i: ins == 30630 and i != 26
    holders = []
    allv = tot(latest, us_cb)
    used = set()
    for lab, secs in HOLDER_GROUPS:
        v = tot(latest, lambda ins, h, i, s=secs: us_cb(ins, h, i) and h in s)
        used |= secs
        holders.append([lab, round(v)])
    holders.append(["Everyone else", round(allv - sum(x[1] for x in holders))])

    # 2. Who issues corporate bonds held in the US accounts
    iss_map = [("Nonfinancial companies", {10}), ("Bank holding companies and banks", {73, 76, 75, 74}), ("Asset-backed securities issuers", {67}),
               ("Finance companies", {61}), ("Broker-dealers", {66}), ("Mortgage REITs and BDCs", {64, 45})]
    issuers = [[lab, round(tot(latest, lambda ins, h, i, s=secs: ins == 30630 and i in s))] for lab, secs in iss_map]

    # 3. How nonfinancial companies borrow, Q4 each year from 1960 plus latest
    hist_dates = [d for d in dates if (d.endswith("Q4") and d >= "1960") or d == latest]
    borrow = {"dates": hist_dates, "series": []}
    for lab, instrs in BORROW:
        s = set(instrs)
        borrow["series"].append({"t": lab, "v": [round(tot(d, lambda ins, h, i: ins in s and i == 10), 1) for d in hist_dates]})

    # 4. Private credit loans: holders over time and borrowers now
    pc_hold = [("Private debt funds", {44}), ("Business development companies", {45}), ("Foreign investors", {26}), ("Interval and tender-offer funds", {46}), ("CLOs and other ABS", {67})]
    pc_dates = [d for d in dates if d >= "2012Q1" and (d.endswith("Q4") or d == latest)]
    pc = {"dates": pc_dates, "holders": []}
    for lab, secs in pc_hold:
        pc["holders"].append({"t": lab, "v": [round(tot(d, lambda ins, h, i, s=secs: ins == 30672 and h in s), 1) for d in pc_dates]})
    pc["borrowers"] = [[lab, round(tot(latest, lambda ins, h, i, s=secs: ins == 30672 and i in s))] for lab, secs in
                       [("Nonfinancial corporations", {10}), ("Noncorporate businesses", {11}), ("Financial firms", {50}), ("Foreign borrowers", {26})]]
    # how the two lender types are funded
    fund = {}
    for lab, s in (("Private debt funds", 44), ("Business development companies", 45)):
        rows = defaultdict(float)
        for ins, h, i, v in by_date[latest]:
            if i == s:
                rows[ins] += v / 1000
        fund[lab] = {str(k): round(v, 1) for k, v in rows.items() if abs(v) >= 1}
    pc["funding"] = fund

    # 5. ABS issuers: assets and who holds their bonds
    abs_assets = defaultdict(float)
    for ins, h, i, v in by_date[latest]:
        if h == 67:
            abs_assets[ins] += v / 1000
    abs_hold = [[lab, round(tot(latest, lambda ins, h, i, s=secs: ins == 30630 and i == 67 and h in s))] for lab, secs in HOLDER_GROUPS]
    out = {
        "source": "Federal Reserve Board, Enhanced Financial Accounts, From-Whom-to-Whom data (release of September 18, 2026)",
        "latest": latest,
        "corpHolders": holders, "corpHoldersTotal": round(allv),
        "corpIssuers": issuers,
        "borrow": borrow,
        "privateCredit": pc,
        "abs": {"assets": {str(k): round(v, 1) for k, v in sorted(abs_assets.items(), key=lambda x: -x[1]) if v >= 1}, "holders": abs_hold,
                "bonds": round(tot(latest, lambda ins, h, i: ins == 30630 and i == 67))},
    }
    with open(OUT, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print(OUT, os.path.getsize(OUT) // 1024, "KB", latest)
    print(json.dumps({k: out[k] for k in ("corpHolders", "corpIssuers")}, indent=0))
    print([(s["t"], s["v"][-1], s["v"][0]) for s in borrow["series"]])
    print([(s["t"], s["v"][-1]) for s in pc["holders"]], pc["borrowers"], fund)
    print(out["abs"])


if __name__ == "__main__":
    main()

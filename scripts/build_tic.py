"""Build the compact TIC data used by the world flow map.

Inputs : data/tic/slt_table1.txt  U.S. long-term securities held by foreign residents
         data/tic/slt_table2.txt  Foreign long-term securities held by U.S. residents
         data/tic/slt_table3.txt  U.S. Treasury securities held by foreign residents (incl. bills)
         assets/data/fwtw.json    (for the FWTW-vs-TIC reconciliation; run build_fwtw.py first)
         scripts/tic_countries.json
Output : assets/data/tic.json

Run from the repository root:  python3 scripts/build_tic.py

Definitions (all $ billions, market value, end of month)
- Into the US  = foreign holdings of US securities: Treasuries (long-term plus bills,
  table 3), agency bonds, corporate and other bonds, and equity including fund shares
  (table 1). "All" is their sum.
- Out of the US = US holdings of foreign long-term securities: government bonds,
  corporate bonds and stocks (table 2). TIC's monthly SLT has no short-term
  foreign securities, so they are not included.
- 12-month net flows sum the monthly net transactions ("net US sales" to foreigners
  for table 1, "net US purchases" for table 2), which exclude price and exchange-rate
  changes. Treasury bill flows are TIC's estimate: the monthly change in holdings.
"""
import csv, json, os
from collections import defaultdict

ROOT = "."
META = json.load(open("scripts/tic_countries.json"))
AGG_PREFIX = ("Total", "Memo", "Of Which", "All Countries", "Grand Total", "International")


def num(x):
    try:
        return float(str(x).replace(",", ""))
    except ValueError:
        return None


def read(path):
    rows = []
    with open(path, newline="") as f:
        lines = f.read().splitlines()
    hdr = None
    for ln in lines:
        cells = ln.split("\t")
        if cells and cells[0] == "country":
            hdr = cells
            continue
        if hdr is None or len(cells) < 3 or not cells[2][:4].isdigit():
            continue
        rows.append(dict(zip(hdr, cells)))
    return rows


def main():
    t1, t2, t3 = (read(f"data/tic/slt_table{i}.txt") for i in (1, 2, 3))
    months = sorted({r["date"] for r in t1})
    latest = months[-1]
    last12 = months[-12:]
    mi = {m: k for k, m in enumerate(months)}

    # value[country][field][month]
    val = defaultdict(lambda: defaultdict(dict))
    for rows in (t1, t2, t3):
        for r in rows:
            c, m = r["country"], r["date"]
            for k, v in r.items():
                if k in ("country", "country_code", "date"):
                    continue
                x = num(v)
                if x is not None:
                    val[c][k][m] = x

    def g(c, field, m):
        return val[c][field].get(m, 0.0)

    IN = {"gov": ["for_treas_pos"], "corp": ["for_lt_agcy_pos", "for_lt_corp_pos"], "eq": ["for_lt_eqty_pos"]}
    IN_NET = {"gov": ["for_treas_net"], "corp": ["for_lt_agcy_net", "for_lt_corp_net"], "eq": ["for_lt_eqty_net"]}
    OUT = {"gov": ["us_lt_govt_bond_pos"], "corp": ["us_lt_corp_bond_pos"], "eq": ["us_lt_eqty_pos"]}
    OUT_NET = {"gov": ["us_lt_govt_bond_net"], "corp": ["us_lt_corp_bond_net"], "eq": ["us_lt_eqty_net"]}

    def block(c, m_pos, fields_pos, fields_net):
        pos = {k: round(sum(g(c, f, m_pos) for f in fs) / 1000, 1) for k, fs in fields_pos.items()}
        net = {k: round(sum(g(c, f, m) for f in fs for m in last12) / 1000, 1) for k, fs in fields_net.items()}
        pos["all"] = round(sum(pos[k] for k in ("gov", "corp", "eq")), 1)
        net["all"] = round(sum(net[k] for k in ("gov", "corp", "eq")), 1)
        return pos, net

    def hist(c, fields):
        return [round(sum(g(c, f, m) for fs in fields.values() for f in fs) / 1000, 1) for m in months]

    countries = []
    names = [n for n in META if not n.startswith("_")]
    for n in names:
        if n not in val:
            print("missing in TIC:", n)
            continue
        ip, inet = block(n, latest, IN, IN_NET)
        op, onet = block(n, latest, OUT, OUT_NET)
        countries.append({"n": n, "hub": META[n][3], "in": ip, "inNet": inet, "out": op, "outNet": onet,
                          "inHist": hist(n, IN), "outHist": hist(n, OUT)})
    for n in val:
        if not n.startswith(AGG_PREFIX) and n not in META:
            print("not mapped:", n)

    def tot(n):
        ip, inet = block(n, latest, IN, IN_NET)
        op, onet = block(n, latest, OUT, OUT_NET)
        return {"in": ip, "inNet": inet, "out": op, "outNet": onet, "inHist": hist(n, IN), "outHist": hist(n, OUT)}

    allc, grand, iro = tot("All Countries"), tot("Grand Total"), tot("Total IROs")
    # residual: countries TIC lists only inside regional "All other" lines
    other = {}
    for blk in ("in", "inNet", "out", "outNet"):
        other[blk] = {k: round(allc[blk][k] - sum(c[blk][k] for c in countries), 1) for k in allc[blk]}
    official = {"in": block("Of Which: Foreign Official", latest, IN, IN_NET)[0]}
    regions = {}
    for n in ("Total Europe", "Total Caribbean", "Total Latin America", "Total Asia", "Total Africa", "Total Other", "Canada", "Memo: Euro Area"):
        r = tot(n)
        regions[n.replace("Total ", "").replace("Memo: ", "")] = {"in": r["in"]["all"], "out": r["out"]["all"], "inNet": r["inNet"]["all"], "outNet": r["outNet"]["all"]}

    # --- Reconciliation with the FWTW rest-of-world sector, end of the latest common quarter
    fw = json.load(open("assets/data/fwtw.json"))
    q = fw["latest"]                      # e.g. 2026Q2
    qm = f"{q[:4]}-{int(q[5]) * 3:02d}"   # -> 2026-06
    det = fw["detail"]

    def fsum(instrs, holder=None, issuer=None, holder_not=None, issuer_not=None):
        s = 0.0
        for ins, h, i, v in det:
            if ins not in instrs: continue
            if holder is not None and h != holder: continue
            if issuer is not None and i != issuer: continue
            if holder_not is not None and h == holder_not: continue
            if issuer_not is not None and i == issuer_not: continue
            s += v
        return round(s, 0)

    def ticq(field_list, name="Grand Total"):
        return round(sum(g(name, f, qm) for f in field_list) / 1000, 0)

    recon = [
        {"t": "Foreigners' US Treasuries", "fwtw": fsum([30611], holder=26), "tic": ticq(["for_treas_pos"]),
         "note": "FWTW: Treasury securities held by the rest of the world. TIC: table 3, long-term plus bills."},
        {"t": "Foreigners' agency and GSE bonds", "fwtw": fsum([30617], holder=26), "tic": ticq(["for_lt_agcy_pos"]),
         "note": "TIC agency figures include GSE-backed mortgage pools."},
        {"t": "Foreigners' US corporate bonds", "fwtw": fsum([30630], holder=26, issuer_not=26), "tic": ticq(["for_lt_corp_pos"]),
         "note": "TIC 'corporate and other' also includes municipal bonds and private-label ABS."},
        {"t": "Foreigners' US equity and fund shares", "fwtw": fsum([30641, 30642, 30647, 30645], holder=26, issuer_not=26), "tic": ticq(["for_lt_eqty_pos"]),
         "note": "FWTW corporate equity, mutual fund and hedge/private fund shares. Stakes of 10% or more are direct investment, which TIC excludes and FWTW records as FDI equity."},
        {"t": "Americans' foreign bonds", "fwtw": fsum([30630], issuer=26, holder_not=26), "tic": ticq(["us_lt_govt_bond_pos", "us_lt_corp_bond_pos"]),
         "note": "FWTW 'corporate and foreign bonds' issued by the rest of the world, which includes foreign government bonds."},
        {"t": "Americans' foreign stocks and fund shares", "fwtw": fsum([30641, 30647, 30645], issuer=26, holder_not=26), "tic": ticq(["us_lt_eqty_pos"]),
         "note": "FWTW corporate equity plus shares in offshore hedge and private debt funds ($2.2T, mostly Cayman vehicles), which TIC counts as foreign stocks. Direct investment is excluded from both."},
    ]
    us_xy = META["_US"]
    out = {
        "source": "US Department of the Treasury, Treasury International Capital (TIC) System, SLT tables 1-3 (ticdata.treasury.gov)",
        "units": "billions of US dollars",
        "latest": latest, "months": months, "flowWindow": [last12[0], last12[-1]],
        "countries": countries, "other": other, "iro": {k: iro[k] for k in ("in", "inNet")},
        "allCountries": {k: allc[k] for k in ("in", "inNet", "out", "outNet")},
        "grand": {k: grand[k] for k in ("in", "inNet", "out", "outNet")},
        "grandHist": {"in": grand["inHist"], "out": grand["outHist"]},
        "official": official, "regions": regions,
        "recon": {"quarter": q, "month": qm, "rows": recon},
    }
    with open("assets/data/tic.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("assets/data/tic.json", os.path.getsize("assets/data/tic.json") // 1024, "KB; latest", latest)
    for r in recon:
        print(f"  {r['t']:<42} FWTW {r['fwtw']:>8,.0f}  TIC {r['tic']:>8,.0f}")
    print("grand in", grand["in"], "\n grand out", grand["out"], "\n net12 in", grand["inNet"], "\n net12 out", grand["outNet"])


if __name__ == "__main__":
    main()

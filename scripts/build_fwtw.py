"""Build the compact FWTW data used by the flow maps.

Input : data/fwtw/fwtw_data.csv.gz  (the Federal Reserve's Issuer-to-Holder,
        "From-Whom-to-Whom", file from the Enhanced Financial Accounts)
Output: assets/data/fwtw.json

Run from the repository root:  python3 scripts/build_fwtw.py

What it does
- Drops the Fed's total (89) and discrepancy (90) sectors.
- Treats a negative level as the same claim with holder and issuer swapped,
  as the Fed's technical note on the FWTW page suggests.
- Sums the 29 sectors into 14 groups and the 34 instruments into 9 classes
  (definitions in scripts/fwtw_config.py), in billions of dollars.
- Keeps every fourth quarter from 1960 to 2019 and every quarter from 2020.
- Also writes the latest quarter at full detail (29 sectors x 34 instruments).
"""
import csv, gzip, json, os, sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fwtw_config import GROUPS, CLASSES, SECTOR_TO_GROUP, INSTR_TO_CLASS, TOTAL_SECTOR, DISCREPANCY_SECTOR

SRC = "data/fwtw/fwtw_data.csv.gz"
OUT = "assets/data/fwtw.json"


def keep_date(d):
    y, q = int(d[:4]), d[4:]
    return (y >= 1960 and q == "Q4") or y >= 2020


def main():
    gid = {g[0]: i for i, g in enumerate(GROUPS)}
    cid = {c[0]: i for i, c in enumerate(CLASSES)}
    agg = defaultdict(float)          # (date, class, holderGroup, issuerGroup) -> $m
    detail = defaultdict(float)       # (instr, holderSector, issuerSector) -> $m at latest date
    names_s, names_i, dates = {}, {}, set()
    flipped = defaultdict(float)
    with gzip.open(SRC, "rt", newline="") as f:
        for r in csv.DictReader(f):
            d = r["Date"]
            h, i, ins, v = int(r["Holder Code"]), int(r["Issuer Code"]), int(r["Instrument Code"]), float(r["Level"] or 0)
            names_s[h] = r["Holder Name"]; names_s[i] = r["Issuer Name"]; names_i[ins] = r["Instrument Name"]
            dates.add(d)
            if h == TOTAL_SECTOR or i == TOTAL_SECTOR:
                continue
            if h == DISCREPANCY_SECTOR or i == DISCREPANCY_SECTOR:
                continue
            if v < 0:
                h, i, v = i, h, -v
                flipped[d] += v
            if d >= "2025":
                detail[(d, ins, h, i)] += v
            if not keep_date(d):
                continue
            agg[(d, INSTR_TO_CLASS[ins], SECTOR_TO_GROUP[h], SECTOR_TO_GROUP[i])] += v
    all_dates = sorted(dates)
    latest = all_dates[-1]
    kept = [d for d in all_dates if keep_date(d)]
    di = {d: k for k, d in enumerate(kept)}
    # one year earlier, for the change view
    prev = []
    for d in kept:
        y, q = int(d[:4]), d[4:]
        p = f"{y-1}{q}"
        prev.append(di.get(p, -1))
    # sparse series: class -> list of [h, i, v_0..v_n] in $bn, 1 decimal
    series = {c[0]: {} for c in CLASSES}
    for (d, c, h, i), v in agg.items():
        key = (gid[h], gid[i])
        arr = series[c].setdefault(key, [0.0] * len(kept))
        arr[di[d]] += v / 1000.0
    out_series = {}
    for c, m in series.items():
        rows = []
        for (h, i), arr in sorted(m.items()):
            vals = [round(x, 1) for x in arr]
            if max(vals) < 0.5:
                continue
            # trim trailing .0 by storing ints where possible
            rows.append([h, i] + [int(x) if x == int(x) else x for x in vals])
        out_series[c] = rows
    # latest-quarter full detail
    sectors = sorted(c for c in names_s if c not in (TOTAL_SECTOR, DISCREPANCY_SECTOR))
    instrs = sorted(names_i)
    det = []
    for (d, ins, h, i), v in detail.items():
        if d != latest or abs(v) < 50:   # drop cells under $50 million
            continue
        det.append([ins, h, i, round(v / 1000.0, 2)])
    det.sort()
    out = {
        "source": "Board of Governors of the Federal Reserve System, Enhanced Financial Accounts: Issuer-to-Holder (From-Whom-to-Whom) data, fwtw_data.csv",
        "release": "September 18, 2026 (Z.1 for 2026:Q2)",
        "units": "billions of US dollars, levels outstanding at end of quarter",
        "latest": latest,
        "dates": kept,
        "prev": prev,
        "groups": [{"id": g[0], "t": g[1], "long": g[2], "sectors": g[3]} for g in GROUPS],
        "classes": [{"id": c[0], "t": c[1], "instr": c[2]} for c in CLASSES],
        "series": out_series,
        "sectors": {str(c): names_s[c] for c in sectors},
        "instruments": {str(c): names_i[c] for c in instrs},
        "detail": det,
        "flippedLatestBn": round(flipped[latest] / 1000.0, 1),
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print(OUT, os.path.getsize(OUT) // 1024, "KB;", len(kept), "dates; latest", latest)


if __name__ == "__main__":
    main()

"""Shared definitions for the FWTW and TIC build scripts.

Sector groups and instrument classes used by the flow maps. Every one of the
29 Financial Accounts sectors in the Fed's From-Whom-to-Whom (FWTW) file maps
to exactly one group, and every one of its 34 instruments maps to exactly one
class, so group totals add up to the FWTW totals (sector 89) apart from the
Fed's own discrepancy sector (90), which is left out.
"""

# id, short label, long label, member Financial Accounts sector codes
GROUPS = [
    ("hh",    "Households",           "Households and nonprofit organizations",               [15]),
    ("nfb",   "Nonfinancial business","Nonfinancial business (corporate and noncorporate)",   [10, 11]),
    ("fg",    "Federal government",   "Federal government",                                    [31]),
    ("slg",   "State & local govts",  "State and local governments",                           [21]),
    ("fed",   "Federal Reserve",      "Monetary authority (the Federal Reserve)",              [71]),
    ("bank",  "Banks",                "Banks, credit unions and holding companies",            [76, 75, 74, 47, 73]),
    ("mmf",   "Money market funds",   "Money market funds",                                    [63]),
    ("funds", "Mutual funds & ETFs",  "Mutual funds, ETFs, closed-end and interval funds",     [65, 56, 55, 46]),
    ("pen",   "Pension funds",        "Pension funds (private, state and local, federal)",     [59]),
    ("ins",   "Insurers",             "Life and property-casualty insurers",                   [54, 51]),
    ("gse",   "GSEs & ABS",           "GSEs, agency mortgage pools and ABS issuers",           [42, 67]),
    ("alt",   "Hedge & private credit","Hedge funds, private debt funds and BDCs",             [62, 44, 45]),
    ("ofi",   "Dealers & other finance","Broker-dealers, finance companies, mortgage REITs and other financial business", [66, 61, 64, 50]),
    ("row",   "Rest of the world",    "Rest of the world (foreign residents)",                 [26]),
]

# id, label, member instrument codes
CLASSES = [
    ("money",  "Deposits, cash and money fund shares", [30200, 30300, 30305, 30340, 40100, 30110]),
    ("mm",     "Repo and commercial paper",            [20500, 30691]),
    ("gov",    "Treasury, agency and municipal bonds", [30611, 30617, 30620]),
    ("corp",   "Corporate and foreign bonds",          [30630]),
    ("loans",  "Mortgages and loans",                  [30651, 30654, 30655, 30656, 30660, 30672, 30680, 30690]),
    ("equity", "Equity, fund shares and FDI equity",   [30641, 30642, 30645, 30647, 30921, 30949]),
    ("pens",   "Pension and life insurance claims",    [30500, 30400]),
    ("other",  "Trade credit, FDI debt and other identified claims", [30700, 30780, 30923, 30940, 30900]),
    ("unid",   "Unidentified miscellaneous claims (statistical residual)", [30930]),
]

SECTOR_TO_GROUP = {c: g[0] for g in GROUPS for c in g[3]}
INSTR_TO_CLASS = {c: k[0] for k in CLASSES for c in k[2]}
TOTAL_SECTOR = 89
DISCREPANCY_SECTOR = 90

"""Build data/fwtw/fwtw_2026Q2_matrices.xlsx from the Fed's FWTW file.

Run from the repository root after build_fwtw.py:  python3 scripts/build_fwtw_xlsx.py
"""
import csv, gzip, json, os, sys
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fwtw_config import GROUPS, CLASSES

D = json.load(open("assets/data/fwtw.json"))
LATEST = D["latest"]
OUT = f"data/fwtw/fwtw_{LATEST}_matrices.xlsx"
F = "Arial"
BOLD = Font(name=F, bold=True)
NORM = Font(name=F)
BLUE = Font(name=F, color="0000FF")
HEAD_FILL = PatternFill("solid", fgColor="E8EEF6")
TOT_FILL = PatternFill("solid", fgColor="F2F2EE")
DIAG_FILL = PatternFill("solid", fgColor="FFF6DC")
THIN = Border(bottom=Side(style="thin", color="999999"))
NUM = '#,##0;(#,##0);"-"'
NUM1 = '#,##0.0;(#,##0.0);"-"'

wb = Workbook()
ws = wb.active
ws.title = "README"
lines = [
    ("From-Whom-to-Whom (Issuer-to-Holder) claims: matrices for " + LATEST, BOLD),
    ("", NORM),
    ("Source: Board of Governors of the Federal Reserve System, Enhanced Financial Accounts, Issuer-to-Holder (From-Whom-to-Whom) data, fwtw_data.csv,", NORM),
    ("release of September 18, 2026 (Financial Accounts of the United States, Z.1, data through 2026:Q2). https://www.federalreserve.gov/releases/efa/fwtw.htm", NORM),
    ("Built by scripts/build_fwtw_xlsx.py in https://github.com/saurabhroy/economy-plumbing. The complete Fed file is in data/fwtw/fwtw_data.csv.gz (1.1 million rows, more than one Excel sheet holds).", NORM),
    ("", NORM),
    ("Reading the matrices: rows are HOLDERS (who owns the claim / put up the money); columns are ISSUERS (who owes it). Levels outstanding at end of quarter.", NORM),
    ("", NORM),
    ("Sheets", BOLD),
    ("Groups_All: 14 x 14 group matrix, all instruments except the unidentified residual, $ billions. Matches the map on flows.html.", NORM),
    ("Groups_<class>: the same matrix for each of 9 instrument classes (Groups_unid is the unidentified miscellaneous residual).", NORM),
    ("Sectors_All: 29 x 29 sector matrix, all instruments except the residual, $ millions, computed with SUMIFS from Detail. Published values, negatives NOT flipped.", NORM),
    ("Detail: every row of the Fed's file for " + LATEST + " ($ millions), exactly as published, including the Fed's Total (89) and Discrepancy (90) sectors.", NORM),
    ("Group_History: what each group holds and owes, all instruments except the residual, $ billions, every Q4 from 1960 and every quarter from 2020.", NORM),
    ("Groups and Classes: which sectors and instruments make up each group and class.", NORM),
    ("", NORM),
    ("Treatment (group sheets and history only)", BOLD),
    ("1. The Fed's Total (89) and Discrepancy (90) sectors are excluded.", NORM),
    ("2. A negative level is read as the same claim with holder and issuer swapped, as the Fed's technical note suggests. In " + LATEST + " this moved $" + f"{D['flippedLatestBn']:,.0f}" + " billion, almost all miscellaneous claims.", NORM),
    ("3. Values are rounded to $0.1 billion in the build; totals are SUM formulas over the rounded cells.", NORM),
    ("4. FWTW links are partly estimated: known issuer-holder relationships are used where the source data have them, and the rest is allocated in proportion to holdings (see fwtw_templates.xlsx and the Fed's March 2023 FEDS Note).", NORM),
]
for i, (t, f) in enumerate(lines, 1):
    c = ws.cell(row=i, column=1, value=t); c.font = f
ws.column_dimensions["A"].width = 160

G = D["groups"]; NG = len(G)
L = len(D["dates"]) - 1


def series_mat(cids, t):
    m = [[0.0] * NG for _ in range(NG)]
    for cid in cids:
        for r in D["series"][cid]:
            m[r[0]][r[1]] += r[2 + t]
    return m


def write_matrix(name, title, m, unit_note):
    s = wb.create_sheet(name)
    s["A1"] = title; s["A1"].font = BOLD
    s["A2"] = unit_note; s["A2"].font = NORM
    s["A4"] = "Holder (row) \\ Issuer (column)"; s["A4"].font = BOLD; s["A4"].fill = HEAD_FILL
    for j, g in enumerate(G):
        c = s.cell(row=4, column=2 + j, value=g["t"]); c.font = BOLD; c.fill = HEAD_FILL
        c.alignment = Alignment(wrap_text=True, horizontal="center", vertical="bottom")
    tc = 2 + NG
    c = s.cell(row=4, column=tc, value="Total held"); c.font = BOLD; c.fill = TOT_FILL; c.alignment = Alignment(wrap_text=True, horizontal="center")
    for i, g in enumerate(G):
        r = 5 + i
        c = s.cell(row=r, column=1, value=g["t"]); c.font = BOLD; c.fill = HEAD_FILL
        for j in range(NG):
            c = s.cell(row=r, column=2 + j, value=round(m[i][j], 1)); c.font = BLUE; c.number_format = NUM1
            if i == j: c.fill = DIAG_FILL
        c = s.cell(row=r, column=tc, value=f"=SUM({get_column_letter(2)}{r}:{get_column_letter(1 + NG)}{r})")
        c.font = BOLD; c.number_format = NUM1; c.fill = TOT_FILL
    tr = 5 + NG
    c = s.cell(row=tr, column=1, value="Total owed"); c.font = BOLD; c.fill = TOT_FILL
    for j in range(NG + 1):
        col = get_column_letter(2 + j)
        c = s.cell(row=tr, column=2 + j, value=f"=SUM({col}5:{col}{tr - 1})"); c.font = BOLD; c.number_format = NUM1; c.fill = TOT_FILL
    r = tr + 1
    c = s.cell(row=r, column=1, value="Net position (held − owed)"); c.font = BOLD
    for i in range(NG):
        # held by group i = row total; owed = column total
        c = s.cell(row=r, column=2 + i, value=f"=INDEX(${get_column_letter(tc)}$5:${get_column_letter(tc)}${tr - 1},{i + 1})-{get_column_letter(2 + i)}{tr}")
        c.number_format = NUM1; c.font = NORM
    s.cell(row=r + 2, column=1, value="Blue cells: values from the Fed's FWTW file, aggregated by scripts/build_fwtw.py. Shaded diagonal: claims held within the group. Black: formulas.").font = NORM
    s.column_dimensions["A"].width = 30
    for j in range(NG + 1):
        s.column_dimensions[get_column_letter(2 + j)].width = 12.5
    s.row_dimensions[4].height = 46
    s.freeze_panes = "B5"


core = [c["id"] for c in D["classes"] if c["id"] != "unid"]
write_matrix("Groups_All", f"All instruments except the unidentified residual, {LATEST}", series_mat(core, L), "$ billions, claims outstanding at end of quarter")
for c in D["classes"]:
    write_matrix(f"Groups_{c['id']}", f"{c['t']}, {LATEST}", series_mat([c["id"]], L),
                 "$ billions. Instruments: " + ", ".join(D["instruments"][str(k)] for k in c["instr"]))

# Detail sheet: raw rows for the latest quarter
rows = []
with gzip.open("data/fwtw/fwtw_data.csv.gz", "rt", newline="") as f:
    rd = csv.reader(f); hdr = next(rd)
    for r in rd:
        if r[6] == LATEST:
            rows.append(r)
det = wb.create_sheet("Detail")
det.append(["Instrument Name", "Instrument Code", "Holder Name", "Holder Code", "Issuer Name", "Issuer Code", "Date", "Level ($ millions)"])
for c in det[1]: c.font = BOLD; c.fill = HEAD_FILL
for r in rows:
    det.append([r[0], int(r[1]), r[2], int(r[3]), r[4], int(r[5]), r[6], float(r[7] or 0)])
for row in det.iter_rows(min_row=2):
    for c in row: c.font = NORM
    row[7].number_format = NUM1
for col, w in zip("ABCDEFGH", (46, 14, 24, 12, 24, 12, 9, 18)):
    det.column_dimensions[col].width = w
det.freeze_panes = "A2"
det.auto_filter.ref = f"A1:H{len(rows) + 1}"
NDET = len(rows) + 1

# Sector matrix via SUMIFS over Detail
sec = sorted(int(k) for k in D["sectors"])
sm = wb.create_sheet("Sectors_All", 1 + NG)
sm["A1"] = f"29 x 29 sector matrix, all instruments except unidentified miscellaneous claims (30930), {LATEST}"; sm["A1"].font = BOLD
sm["A2"] = "$ millions, published values (negatives not flipped). Computed with SUMIFS from the Detail sheet. Row 4 and column B hold sector codes used by the formulas."; sm["A2"].font = NORM
sm["A4"] = "Holder \\ Issuer"; sm["A4"].font = BOLD; sm["B4"] = "code"; sm["B4"].font = BOLD
for j, code in enumerate(sec):
    c = sm.cell(row=3, column=3 + j, value=D["sectors"][str(code)]); c.font = BOLD; c.fill = HEAD_FILL
    c.alignment = Alignment(wrap_text=True, horizontal="center", vertical="bottom")
    c = sm.cell(row=4, column=3 + j, value=code); c.font = BLUE; c.alignment = Alignment(horizontal="center")
tcol = 3 + len(sec)
sm.cell(row=3, column=tcol, value="Total held").font = BOLD
rng = f"Detail!$H$2:$H${NDET}"; hr = f"Detail!$D$2:$D${NDET}"; ir = f"Detail!$F$2:$F${NDET}"; inr = f"Detail!$B$2:$B${NDET}"
for i, code in enumerate(sec):
    r = 5 + i
    c = sm.cell(row=r, column=1, value=D["sectors"][str(code)]); c.font = BOLD; c.fill = HEAD_FILL
    c = sm.cell(row=r, column=2, value=code); c.font = BLUE
    for j in range(len(sec)):
        col = get_column_letter(3 + j)
        c = sm.cell(row=r, column=3 + j, value=f'=SUMIFS({rng},{hr},$B{r},{ir},{col}$4,{inr},"<>30930")')
        c.number_format = NUM; c.font = NORM
        if i == j: c.fill = DIAG_FILL
    c = sm.cell(row=r, column=tcol, value=f"=SUM(C{r}:{get_column_letter(tcol - 1)}{r})"); c.number_format = NUM; c.font = BOLD; c.fill = TOT_FILL
tr = 5 + len(sec)
sm.cell(row=tr, column=1, value="Total owed").font = BOLD
for j in range(len(sec) + 1):
    col = get_column_letter(3 + j)
    c = sm.cell(row=tr, column=3 + j, value=f"=SUM({col}5:{col}{tr - 1})"); c.number_format = NUM; c.font = BOLD; c.fill = TOT_FILL
sm.cell(row=tr + 1, column=1, value="Memo: the Fed's published totals by issuer (holder code 89 rows), same instruments. They differ from the grand total because the Fed's discrepancy sector (90), which reconciles identified holdings with issuance, is excluded above.").font = NORM
c = sm.cell(row=tr + 1, column=tcol, value=f'=SUMIFS({rng},{hr},89,{inr},"<>30930")'); c.number_format = NUM; c.font = NORM
sm.cell(row=tr + 2, column=1, value="Memo: discrepancy sector (90) rows as published, same instruments").font = NORM
c = sm.cell(row=tr + 2, column=tcol, value=f'=SUMIFS({rng},{hr},90,{inr},"<>30930")'); c.number_format = NUM; c.font = NORM
sm.column_dimensions["A"].width = 30; sm.column_dimensions["B"].width = 7
for j in range(len(sec) + 1):
    sm.column_dimensions[get_column_letter(3 + j)].width = 11
sm.row_dimensions[3].height = 58
sm.freeze_panes = "C5"

# Group history
hs = wb.create_sheet("Group_History")
hs["A1"] = "What each group holds and owes, all instruments except the unidentified residual ($ billions)"; hs["A1"].font = BOLD
hs.cell(row=3, column=1, value="Date").font = BOLD
for k, g in enumerate(G):
    c = hs.cell(row=2, column=2 + 2 * k, value=g["t"]); c.font = BOLD; c.fill = HEAD_FILL
    hs.merge_cells(start_row=2, start_column=2 + 2 * k, end_row=2, end_column=3 + 2 * k)
    hs.cell(row=3, column=2 + 2 * k, value="Holds").font = BOLD
    hs.cell(row=3, column=3 + 2 * k, value="Owes").font = BOLD
tc = 2 + 2 * NG
hs.cell(row=3, column=tc, value="All claims").font = BOLD
for t, d in enumerate(D["dates"]):
    m = series_mat(core, t)
    r = 4 + t
    hs.cell(row=r, column=1, value=d).font = NORM
    for k in range(NG):
        a = sum(m[k]); l = sum(m[i][k] for i in range(NG))
        c = hs.cell(row=r, column=2 + 2 * k, value=round(a, 1)); c.font = BLUE; c.number_format = NUM
        c = hs.cell(row=r, column=3 + 2 * k, value=round(l, 1)); c.font = BLUE; c.number_format = NUM
    held = "+".join(f"{get_column_letter(2 + 2 * k)}{r}" for k in range(NG))
    c = hs.cell(row=r, column=tc, value=f"={held}"); c.number_format = NUM; c.font = BOLD
hs.column_dimensions["A"].width = 10
for j in range(2, tc + 1):
    hs.column_dimensions[get_column_letter(j)].width = 11
hs.freeze_panes = "B4"

# Definitions
gd = wb.create_sheet("Groups")
gd.append(["Group", "Description", "Financial Accounts sector codes", "Sector names"])
for c in gd[1]: c.font = BOLD; c.fill = HEAD_FILL
for g in GROUPS:
    gd.append([g[1], g[2], ", ".join(map(str, g[3])), "; ".join(D["sectors"][str(c)] for c in g[3])])
cd = wb.create_sheet("Classes")
cd.append(["Class", "Instrument codes", "Instrument names"])
for c in cd[1]: c.font = BOLD; c.fill = HEAD_FILL
for k in CLASSES:
    cd.append([k[1], ", ".join(map(str, k[2])), "; ".join(D["instruments"][str(c)] for c in k[2])])
for s, ws_ in ((gd, (26, 60, 26, 90)), (cd, (52, 46, 120))):
    for row in s.iter_rows(min_row=2):
        for c in row: c.font = NORM
    for j, w in enumerate(ws_):
        s.column_dimensions[get_column_letter(1 + j)].width = w

wb.save(OUT)
print(OUT, os.path.getsize(OUT) // 1024, "KB")

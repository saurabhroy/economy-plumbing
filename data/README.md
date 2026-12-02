# Data behind the flows maps

Public files from the Federal Reserve and the US Treasury, kept here so the maps on
[flows.html](../flows.html) (and the "Who funds whom" and "Across borders" tabs on the home page)
can be rebuilt and checked.

## `fwtw/`: Enhanced Financial Accounts, Issuer-to-Holder ("From-Whom-to-Whom")

Source: Board of Governors of the Federal Reserve System,
<https://www.federalreserve.gov/releases/efa/fwtw.htm>. Release of September 18, 2026 (Z.1 data through 2026:Q2).

| File | What it is |
|---|---|
| `fwtw_templates.xlsx` | The Fed's template workbook: for each instrument, which holder–issuer cells come from known Financial Accounts series and which are filled by the proportionality algorithm. As published. |
| `fwtw_data.csv.gz` | The Fed's complete data file `fwtw_data.csv`, gzipped (5 MB; 96 MB and 1,108,675 rows unzipped). Levels in $ millions, 1945:Q4–2026:Q2. As published. |
| `fwtw_data_dictionary.txt` | The Fed's field definitions. As published. |
| `fwtw_2026Q2_matrices.xlsx` | Built here: holder × issuer matrices for 2026:Q2 by sector group and instrument class, a 29 × 29 sector matrix (SUMIFS formulas over the raw rows), the raw 2026:Q2 rows, and group totals back to 1960. |

## `tic/`: Treasury International Capital (TIC)

Source: US Department of the Treasury, <https://home.treasury.gov/data/treasury-international-capital-tic-system>,
tables from <https://ticdata.treasury.gov/resource-center/data-chart-center/tic/Documents/>. Data through September 2026. As published.

| File | What it is |
|---|---|
| `slt_table1.txt` | US long-term securities held by foreign residents, by country: holdings, net transactions, valuation changes |
| `slt_table2.txt` | Foreign long-term securities held by US residents, by country |
| `slt_table3.txt` | US Treasury securities (long-term and bills) held by foreign residents, by country |
| `slt_table5.txt` | Major foreign holders of Treasury securities |

## Rebuilding

From the repository root:

```
python3 scripts/build_fwtw.py        # -> assets/data/fwtw.json
python3 scripts/build_tic.py         # -> assets/data/tic.json (needs fwtw.json for the reconciliation)
python3 scripts/build_fwtw_xlsx.py   # -> data/fwtw/fwtw_<quarter>_matrices.xlsx
# world outlines (only if scripts/tic_countries.json changes):
npm i --prefix /tmp/geo world-atlas@2 d3-geo@3 topojson-client@3
node scripts/build_world.mjs /tmp/geo/node_modules   # -> assets/data/world.json
```

Sector groups and instrument classes are defined in `scripts/fwtw_config.py`. Treatment: the Fed's total (89)
and discrepancy (90) sectors are dropped; negative levels are read as the reverse claim, as the Fed's technical
note suggests; unidentified miscellaneous claims (30930) are kept as a separate class that the maps leave out by default.

# 02 · Data Preparation Pipeline

> **Rubric Alignment:** *Prepare a dataset for visualization by applying acquisition, examination, transformation, and exploration steps.*

This document details the four-stage data preparation pipeline that transforms raw WHO/UNICEF global immunization records into verified, CDN-ready JSON shards powering `global-vaccines-public`.

---

## Stage 1 · Acquisition

### 1.1 Primary Data Sources (Stored in [`data/raw/`](../data/raw/))

| Asset | Source & Version | Acquisition Date | File Size | SHA-256 Checksum |
|---|---|---|---|---|
| **[`global-vaccination-coverage.csv`](../data/raw/global-vaccination-coverage.csv)** | WHO & UNICEF Estimates of National Immunization Coverage (WUENIC), 2025 Revision (released 15 July 2026); UN World Population Prospects (2024), processed by Our World in Data (`lastUpdated: 2026-10-05`) | 2026-12-07 | `387,905` bytes (`9,473 × 12`) | `32f09024bfd9eed4325d646bf12764446420c60506273bddb6f7338e5e2635e6` |
| **[`global-vaccination-coverage.metadata.json`](../data/raw/global-vaccination-coverage.metadata.json)** | Our World in Data column definitions, citations, and WUENIC 2025 revision metadata | 2026-12-07 | `22,993` bytes | `1b2009703716620c6e76bbf23a989867a93b65b9eaa5df85e07536b1aaf9db3f` |
| **[`country_who_region.csv`](../data/raw/country_who_region.csv)** | World Health Organization Global Health Observatory (GHO) API (`DIMENSION/COUNTRY/DimensionValues`) | 2026-12-07 | `7,556` bytes (`195/195` countries) | `ce7076d9f2aa9ea06f294562677d4a46442437d16386990df5e0f7f7ba6acdaf` |
| **[`MANIFEST.json`](../data/raw/MANIFEST.json)** | Cryptographic provenance manifest recording source URLs, timestamps, byte sizes, and SHA-256 checksums | 2026-12-07 | `1,383` bytes | `394fcbdede42bc8ad6c3e2b3ae46bba8048ffd5610c8388b793fdc574fb1b01b` |

### 1.2 Wide Source Schema (Course Size Verification)

The acquired OWID table contains **`9,473` rows × `12` columns**, comfortably exceeding the course minimum threshold (`≥ 8,000` rows and `≥ 5` columns):

| Column # | Raw Column Header | Standardized Code | Data Type | Role |
|---|---|---|---|---|
| 1 | `Entity` | `entity_name` | String | Country or aggregate name (`219` unique values) |
| 2 | `Code` | `entity_id` | String | ISO-3 country code or synthetic aggregate ID (`OWID_WRL`, etc.) |
| 3 | `Year` | `year` | Integer | Calendar year (`1980–2025`, `46` years) |
| 4 | `Diphtheria, tetanus and pertussis (DTP3)` | `DTP3` | Float | % of surviving one-year-olds vaccinated (`1980–2025`) |
| 5 | `Measles (MCV1)` | `MCV1` | Float | % of surviving one-year-olds vaccinated (`1980–2025`) |
| 6 | `Hepatitis B (HepB3)` | `HepB3` | Float | % of surviving one-year-olds vaccinated (`1985–2025`) |
| 7 | `Polio (Pol3, historical)` | `Pol3` | Float | % of surviving one-year-olds vaccinated (`1980–2024`) |
| 8 | `Hib3` | `Hib3` | Float | % of surviving one-year-olds vaccinated (`1990–2025`) |
| 9 | `Rubella (RCV1)` | `RCV1` | Float | % of surviving one-year-olds vaccinated (`1980–2025`) |
| 10 | `Pneumococcal (PCV3)` | `PCV3` | Float | % of surviving one-year-olds vaccinated (`2008–2025`) |
| 11 | `Rotavirus (RotaC)` | `RotaC` | Float | % of surviving one-year-olds vaccinated (`2006–2025`) |
| 12 | `Inactivated polio vaccine (IPV1)` | `IPV1` | Float | % of surviving one-year-olds vaccinated (`2015–2025`) |

---

## Stage 2 · Examination

Before writing any chart code, the raw file underwent automated schema, domain, entity-classification, and missingness audits.

### 2.1 Entity Composition (`219` Total Entities)

Raw `Entity` values mix sovereign countries with multi-country aggregates. Separating these explicitly prevents double-counting in regional summaries and country rankings:

| Entity Type (`entity_type`) | Count | Examples | Usage in Public Edition |
|---|---|---|---|
| `country` | `195` | United States, India, Nigeria, Nicaragua (added in 2025 revision) | Section 2 lookup, Section 3 rankings & regional attainment |
| `world` | `1` | `World` (`OWID_WRL`) | Hero stats, Section 1 global trend, Section 2 baseline |
| `who_region` | `6` | Africa, Americas, Eastern Mediterranean, Europe, South-East Asia, Western Pacific | Regional taxonomy (`195/195` countries mapped via WHO GHO API) |
| `unicef_region` | `6` | Sub-Saharan Africa (UNICEF), South Asia (UNICEF), … | Preserved in `meta.json` / `series/` for full fidelity |
| `owid_continent` | `6` | Africa, Asia, Europe, North America, Oceania, South America | Preserved in `series/` |
| `income_group` | `5` | High-income, Upper-middle-income, Lower-middle-income, Low-income, … | Preserved in `series/` |

**WHO Regional Country Counts (`195` total):**
- Europe (`53`) · Africa (`47`) · Americas (`35`) · Western Pacific (`28`) · Eastern Mediterranean (`22`) · South-East Asia (`10`).

### 2.2 Value Bounds, Precision & Ceiling Audit

- **Domain check:** All `51,232` observed numeric cells lie strictly within `[0, 99]`. Zero out-of-range values (`< 0` or `> 100`) and zero duplicate `(Entity, Year)` keys exist.
- **WUENIC `99%` reporting ceiling:** WHO/UNICEF caps national WUENIC estimates at `99%` to acknowledge residual uncertainty in target population denominators. In 2025, `19` countries sit at the `99%` DTP3 ceiling (including Antigua and Barbuda, Bhutan, Brunei, Cuba, El Salvador, and Ghana). Design consequence: copy never describes `99%` as "100% / complete coverage."
- **Zeros and decimals:** `677` observed cells equal `0%` (primarily early vaccine introduction years for newer antigens; `DTP3` is never `0%`). `1,766` values carry decimal precision (all occurring in population-weighted OWID continent aggregates).

### 2.3 Missingness Taxonomy (`obs_status`)

Reshaping `9,473` wide rows × `9` antigens yields **`85,257` standardized cells**, of which `34,025` (`39.9%`) are null. Treating all nulls identically would mislead readers into confusing *"a vaccine had not been invented/adopted yet"* with *"a country stopped reporting."* Every cell is therefore classified into one of five mutually exclusive statuses:

| `obs_status` | Short Code | Cell Count | Share | Meaning | Visual Treatment |
|---|---|---|---|---|---|
| `observed` | `o` | `51,232` | `60.1%` | Valid WHO/UNICEF coverage estimate | Plotted point/line/bar |
| `not_started` | `n` | `29,287` | `34.4%` | Year precedes the first reported observation for that entity × antigen (e.g., `IPV1` before 2015) | Omitted cleanly before series start |
| `never_reported` | `r` | `4,487` | `5.3%` | Entity never reported that antigen across `1980–2025` (`105` country × antigen pairs: `RotaC` 56, `PCV3` 28, `RCV1` 15, `HepB3` 4, `Hib3` 1, `Pol3` 1) | Explicit `"Not reported"` / `"No data"`, sorted after observed countries |
| `trailing` | `t` | `234` | `0.3%` | Missing years after the last reported observation (`224` of `234` arise because OWID's `Polio (Pol3, historical)` series ends in `2024`) | Explicitly labeled `Polio (2024)` in Section 1 & Section 2 |
| `gap` | `g` | `17` | `0.02%` | Interior missing year between first and last observed years | True line break (`connectgaps: false`); never interpolated |

**Completeness finding:** `99.7%` of the `1,650` country × antigen series with at least one observation are completely uninterrupted between first and last observed year. Only two country series fall below `80%` interior completeness: Morocco `RCV1` (`72.7%`) and Tunisia `Hib3` (`78.3%`).

### 2.4 Critical Examination Finding → Design Consequence

- **`Pol3` ends in `2024`:** In the 2025 WUENIC update on OWID, `Pol3` was renamed `Polio (Pol3, historical)` with its final global observation in `2024` (`84%`). Rather than silently displaying "No data" for 2025 or dropping polio from the dashboard, `PublicExplorer.tsx` dynamically anchors `displayYear` to the selected vaccine's latest available year (`2024` for `Pol3`, `2025` for all other 8 vaccines) and displays an explicit `(2024)` badge beside Polio in Section 2's 9-vaccine progress list.

---

## Stage 3 · Transformation

The transformation pipeline consists of two deterministic stages:

### 3.1 Analytical Standardization (Python Pipeline)
1. **Unpivot (wide → long):** Converts `9,473 × 12` wide CSV into `85,257` normalized long rows (`entity_id`, `entity_name`, `entity_type`, `who_region`, `antigen_code`, `year`, `coverage_pct`, `obs_status`, `first_obs_year`, `last_obs_year`).
2. **Dimension extraction:** Emits normalized lookup tables (`entity_dim.csv`, `antigen_dim.csv`).
3. **Derived attainment pre-computation:** Computes country-level target attainment (`≥ 90%` and `≥ 95%`) per antigen and year (`attainment.parquet`), flagging `partial_reporting` when fewer than 90% of countries report an antigen (e.g., `PCV3`: `167/195`, `RotaC`: `138/195`).

### 3.2 Static Web Sharding ([scripts/export_data.py](../scripts/export_data.py))

To eliminate server-side database dependencies and allow instant Vercel edge caching, `scripts/export_data.py` partitions the standardized dataset into **`229` compact static JSON files** totaling **`1.62 MB`** (`1,693,936` bytes):

| Output Path | File Count | Size | Payload Contents | Loading Strategy |
|---|---|---|---|---|
| `public/data/meta.json` | `1` | `50.1 KB` | Citations, snapshot date, `219` entities, `9` antigens, WHO regions, precomputed attainment counts | Server-read at build time (`src/app/page.tsx`) |
| `public/data/series/<ID>.json` | `219` | `~1.05 MB` | Per-entity `9`-antigen time series (`years`, `values`, `statuses`, `firstObs`, `lastObs`, `neverReported`) | `OWID_WRL` + `USA` preloaded at build time; other countries fetched on demand & cached in React state |
| `public/data/matrix/<ANT>.json` | `9` | `~0.52 MB` | Per-antigen `195`-country × `46`-year matrix for Section 3 regional summaries and country rankings | `DTP3` preloaded at build time; other 8 vaccines fetched on demand |

### 3.3 Client-Side Honest Line Construction (`buildHonestLineData`)

In [src/lib/publicData.ts](../src/lib/publicData.ts), `buildHonestLineData()` constructs a contiguous calendar-year sequence from each series' first to last observed year, explicitly inserting `null` for any missing interior year so Plotly (`connectgaps: false`) renders a visible gap instead of connecting across unrecorded years.

---

## Stage 4 · Exploration

Exploratory data analysis surfaced the empirical story that anchors the three sections of the Public Edition:

### 4.1 Global Progress Across All 9 Vaccines (World Series `OWID_WRL`)

| Vaccine | Plain-English Label | Series Span | First Obs. | 2019 (Pre-Pandemic) | 2021 (Pandemic Trough) | Latest (2025 / *2024) | Countries ≥ 90% (Latest) |
|---|---|---|---|---|---|---|---|
| `DTP3` | Basic 3-in-1 (DTP) | 1980–2025 | `20%` (1980) | `86%` | `81%` | **`85%`** | `107 / 195` |
| `MCV1` | Measles (1st dose) | 1980–2025 | `16%` (1980) | `86%` | `81%` | **`84%`** | `102 / 195` |
| `HepB3` | Hepatitis B (3 doses) | 1985–2025 | `1%` (1990) | `86%` | `81%` | **`84%`** | `97 / 191` |
| `Pol3` | Polio (3 doses, historical) | 1980–2024 | `21%` (1980) | `86%` | `81%` | **`84%`** *(2024)* | `101 / 194` *(2024)* |
| `Hib3` | Hib (Meningitis) | 1990–2025 | `0%` (1990) | `74%` | `72%` | **`78%`** | `104 / 194` |
| `RCV1` | Rubella (1st dose) | 1980–2025 | `3%` (1980) | `69%` | `66%` | **`73%`** | `102 / 180` |
| `PCV3` | Pneumonia (PCV) | 2008–2025 | `4%` (2008) | `51%` | `51%` | **`71%`** | `71 / 167` |
| `RotaC` | Rotavirus (full course) | 2006–2025 | `1%` (2006) | `40%` | `49%` | **`61%`** | `34 / 138` |
| `IPV1` | Injectable Polio (1st dose) | 2015–2025 | `26%` (2015) | `84%` | `81%` | **`86%`** | `122 / 195` |

### 4.2 Regional Disparities in 2025 (`DTP3` Benchmark)

| WHO Region | Countries Tracked | Countries ≥ 90% in 2025 | Share Reaching ≥ 90% | Unweighted Country Average |
|---|---|---|---|---|
| **South-East Asia** | `10` | `8` | `80.0%` | `92%` |
| **Europe** | `53` | `38` | `71.7%` | `90%` |
| **Eastern Mediterranean** | `22` | `13` | `59.1%` | `85%` |
| **Western Pacific** | `28` | `15` | `53.6%` | `87%` |
| **Americas** | `35` | `17` | `48.6%` | `87%` |
| **Africa** | `47` | `16` | `34.0%` | `82%` |
| **Global Total** | **`195`** | **`107`** | **`54.9%`** | — |

### 4.3 Country-Level Extremes & Illustrative Trajectories (`DTP3`, 2025)

- **Lowest coverage countries in 2025 (sorted by *Needs most support*):** Yemen (`39%`), Papua New Guinea (`43%`), Central African Republic (`46%`), Venezuela (`50%`), and Azerbaijan (`51%`).
- **Featured quick-pick trajectories (`Section 02`):**
  - **India:** Rose from `6%` (1980) to `91%` (2019), dipped to `85%` (2021), and rebounded to `95%` (2025) — surpassing both the world average and the 90% goal.
  - **United States:** Stable above target (`96%` in 1980; `94%` across 2019, 2021, and 2025).
  - **Brazil:** Rebounded from `70%` (2019) and `68%` (2021) to `86%` (2025), now `1` point above the world average.
  - **Philippines:** Dipped from `84%` (2019) to `69%` (2021), recovering partially to `71%` (2025).
  - **Nigeria:** Dipped from `66%` (2019) to `50%` (2021), recovering to `62%` (2025).
  - **Kenya:** Maintained high coverage (`93%` in 2019, `95%` in 2021), easing slightly to `88%` in 2025.

These exploratory findings directly shaped Section 2's six featured quick-pick chips (`USA`, `IND`, `NGA`, `BRA`, `PHL`, `KEN`), giving first-time readers an immediate cross-section of high-stability, rapid-recovery, and high-need national trajectories across five WHO regions.

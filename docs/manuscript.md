# Making 45 Years of Global Childhood Vaccination Data Understandable for Everyday Readers: Design, Data Preparation, and Implementation of a Calm Public Visualization

**Repository:** `https://github.com/fr-msl-edu/global-vaccines-public`  
**Artifact Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Plotly.js · Static JSON Shards (Vercel-ready)  
**Dataset:** WHO & UNICEF Estimates of National Immunization Coverage (WUENIC, 2025 Revision); UN World Population Prospects (2024), processed by Our World in Data (`1980–2025`; `9,473` wide rows × `12` columns; `85,257` standardized observations)

---

## Abstract

Public health immunization datasets are rich in historical insight yet frequently inaccessible to general audiences. Specialist dashboards often present dense clinical acronyms (`DTP3`, `MCV1`, `PCV3`, `RotaC`), persistent multi-filter sidebars, and high-density matrices that reward domain analysts while overwhelming students and everyday citizens. This paper documents the end-to-end design, structured data preparation, visual encoding rationale, accessibility engineering, and static web implementation of **Global Childhood Vaccination Coverage (1980–2025) — Public Edition**, an interactive web visualization built with Next.js and Plotly.js. Grounded in the full WHO/UNICEF WUENIC 2025 revision (`9,473` country/aggregate-year records across `12` columns, reshaped into `85,257` observations covering `195` countries and `9` routine childhood vaccines), the artifact translates epidemiological surveillance data into a calm, three-section editorial narrative: *(1) The Big Picture Over Time*, *(2) Look Up Any Country*, and *(3) Around the World in 2025*. Every visualization enforces strict `0–100%` scale honesty, explicit non-interpolation of missing values (`connectgaps: false`), WCAG 2.1 AA/AAA color contrast (`5.42:1` to `18.28:1`), and color-vision-deficiency-safe single-accent encoding (`#1C5CAB` cobalt blue paired with warm neutral inks). We demonstrate how static JSON sharding (`229` files, `1.62 MB`) enables zero-backend deployment on Vercel while preserving sub-second interaction responsiveness across all `195` countries and `9` vaccines.

**Keywords:** Information Visualization, Public Health Communication, Childhood Immunization, WUENIC, Visual Encoding, Progressive Disclosure, WCAG 2.1 Accessibility, Static Web Architecture.

---

## 1. Introduction & Problem Statement

Childhood immunization is among the highest-impact public health interventions of the modern era. Between `1980` and `2025`, global coverage of the benchmark third dose of diphtheria, tetanus, and pertussis vaccine (`DTP3`) climbed from `20%` to `85%` of surviving one-year-olds, while newer vaccines against hepatitis B (`HepB3`), *Haemophilus influenzae* type b (`Hib3`), pneumococcal disease (`PCV3`), rotavirus (`RotaC`), and injectable polio (`IPV1`) scaled across more than a hundred nations. Yet this forty-five-year arc is neither uniform nor finished: during the `2020–2021` COVID-19 pandemic period, global `DTP3` coverage dipped from `86%` (`2019`) to `81%` (`2021`), and by `2025` only `107` of `195` countries (`54.9%`) reached the World Health Organization's Immunization Agenda 2030 (IA2030) target of `≥ 90%` coverage.

Communicating these realities to a non-specialist audience presents a core information-design challenge. Earlier iterations of this project (`znuluf/v-isualization` in Streamlit and `fr-msl-edu/data-visual` in Next.js) prioritized analytical depth for specialists: multi-tab layouts, persistent filter sidebars, multi-entity comparison overlays, `195 × 46` cohort heatmaps, and raw-data inspection drawers. While technically thorough, usability reflection identified significant comprehension barriers for general readers:

1. **Acronym friction:** Everyday viewers do not instinctively know what `DTP3`, `Hib3`, `PCV3`, or `RotaC` protect against.
2. **Control overload:** Simultaneous sidebar controls, baseline selectors, and multi-tab workspaces force first-time visitors to make configuration decisions before reading a single insight.
3. **Visual density:** Dense matrices and multi-line spaghetti charts obscure clear national and regional takeaways.

This project addresses those barriers by designing a dedicated **Public Edition** (`fr-msl-edu/global-vaccines-public`) that preserves the **full analytical dataset (`9,473` wide rows × `12` columns / `85,257` observations)** and methodological rigor while adopting a calm, editorial, beginner-friendly visual architecture.

---

## 2. Visualization Brief & Audience Pivot

Following standard visualization design methodology (detailed in [01-visualization-brief.md](./01-visualization-brief.md)), the Public Edition was scoped around a clear audience split:

- **Primary Audience:** Everyday readers, parents, students, and educators seeking plain-English answers to three sequential questions: *(a) How has global immunization changed over 45 years? (b) How does my country compare to the world average? (c) Which regions and countries need the most support today?*
- **Secondary Audience:** Course instructors and portfolio evaluators verifying adherence to dataset scale (`≥ 8,000` rows × `≥ 5` columns), perceptual encoding theory, interaction specification, WCAG 2.1 AA accessibility, and reproducible data engineering.

### Key Scoping Constraints
- **Editorial restraint:** Single-column reading flow (`max-width: 940px`), generous whitespace, zero sidebar, maximum two data series per chart, and progressive disclosure (`4` core vaccines visible initially + `"5 more vaccines +"` toggle; `12` country rows initially + `"Show all"` expansion).
- **Stakeholder simplification:** By explicit user decision, collapsible raw-data tables and CSV download drawers are omitted from the public interface to keep reading flow calm and focused, while full raw-to-shard provenance remains open in the repository.
- **Zero-backend deployment:** All data is pre-processed into static JSON shards bundled under `public/data/`, allowing zero-configuration deployment on Vercel.

---

## 3. Dataset & Structured Data Preparation

The dataset preparation workflow applies four disciplined stages — **Acquisition**, **Examination**, **Transformation**, and **Exploration** — fully documented in [02-data-preparation.md](./02-data-preparation.md).

### 3.1 Acquisition & Provenance
Two primary public datasets were acquired on `2026-12-07` and verified via SHA-256 cryptographic checksums:
1. **WHO/UNICEF WUENIC 2025 Revision (released 15 July 2026)**, combined with UN World Population Prospects (2024) and redistributed by Our World in Data (`lastUpdated: 2026-10-05`, `387,905` bytes, SHA-256 `32f09024bfd9eed4325d646bf12764446420c60506273bddb6f7338e5e2635e6`). The wide CSV contains **`9,473` rows × `12` columns** (`Entity`, `Code`, `Year`, plus `9` vaccines: `DTP3`, `MCV1`, `HepB3`, `Pol3`, `Hib3`, `RCV1`, `PCV3`, `RotaC`, `IPV1`), exceeding the course floor of `8,000` rows and `5` columns.
2. **WHO Global Health Observatory (GHO) Country–Region Taxonomy** (`country_who_region.csv`, SHA-256 `ce7076d9f2aa9ea06f294562677d4a46442437d16386990df5e0f7f7ba6acdaf`), mapping `195` of `195` sovereign countries (`100%`) to the six official WHO regions: Europe (`53`), Africa (`47`), Americas (`35`), Western Pacific (`28`), Eastern Mediterranean (`22`), and South-East Asia (`10`).

### 3.2 Examination & Missingness Taxonomy
Reshaping `9,473` wide rows across `9` vaccines yields **`85,257` standardized cells** covering `219` entities (`195` countries + `1` World aggregate + `6` WHO regions + `6` UNICEF regions + `6` OWID continents + `5` income groups) across `46` calendar years (`1980–2025`). Automated auditing revealed four critical data characteristics that directly governed downstream design:

1. **Bounded domain & `99%` ceiling:** All `51,232` observed values lie strictly within `[0, 99]`. WHO/UNICEF caps national estimates at `99%` (`19` countries reached `99%` for `DTP3` in `2025`), so copy never claims "100% / universal" coverage.
2. **Five-state missingness taxonomy (`obs_status`):** Rather than treating `34,025` nulls (`39.9%`) as generic missing data, each cell is classified into `observed` (`51,232`; `60.1%`), `not_started` (`29,287`; `34.4%` — prior to vaccine introduction), `never_reported` (`4,487`; `5.3%` — `105` country × antigen pairs, predominantly `RotaC` `56` and `PCV3` `28`), `trailing` (`234`; `0.3%`), and interior `gap` (`17`; `0.02%`). Across all `1,650` country × antigen series with any observation, `99.7%` are completely gap-free between first and last observed year (only Morocco `RCV1` at `72.7%` and Tunisia `Hib3` at `78.3%` fall below `80%`).
3. **Historical `Pol3` cutoff (`2024`):** `224` of the `234` `trailing` cells arise because OWID renamed `Pol3` to `Polio (Pol3, historical)` ending in `2024` (`84%` global coverage, `101/194` countries `≥ 90%`). The frontend dynamically anchors `displayYear` to `2024` whenever `Pol3` is active and attaches a `(2024)` badge to Polio in Section 02's 9-vaccine list.
4. **Entity separation:** Explicitly tagging `entity_type` prevents regional aggregates from contaminating country rankings and regional averages.

### 3.3 Transformation & Static Sharding
The Python transformation pipeline unpivots the raw table into standardized long form, extracts entity/antigen dimensions, and precomputes country target attainment (`≥ 90%` and `≥ 95%`). [scripts/export_data.py](../scripts/export_data.py) then exports **`229` compact JSON shards (`1.62 MB` total)**: `meta.json` (`50.1 KB`), `219` per-entity time-series files (`series/<ID>.json`), and `9` per-antigen country matrices (`matrix/<CODE>.json`). At render time, [`buildHonestLineData()`](../src/lib/publicData.ts#L163-L185) constructs contiguous integer calendar-year arrays with explicit `null` entries for missing years so Plotly (`connectgaps: false`) never interpolates across gaps.

### 3.4 Exploratory Findings
Exploratory analysis surfaced three empirical pillars that structure the dashboard's narrative:
- **Long-term global expansion with uneven recent recovery:** Global `DTP3` rose from `20%` (`1980`) to `86%` (`2019`), dipped to `81%` (`2021`), and recovered to `85%` (`2025`), still `5` points below the `90%` global target. `MCV1` (`84%`) and `HepB3` (`84%`) follow nearly identical trajectories, while `IPV1` (`86%`, `122/195` countries `≥ 90%`), `PCV3` (`71%`), and `RotaC` (`61%`) show continued scale-up.
- **Persistent regional inequity (`DTP3`, 2025):** `80.0%` of South-East Asian countries (`8/10`, avg `92%`) and `71.7%` of European countries (`38/53`, avg `90%`) met the `90%` target in `2025`, compared with `34.0%` in Africa (`16/47`, avg `82%`), `48.6%` in the Americas (`17/35`, avg `87%`), `53.6%` in the Western Pacific (`15/28`, avg `87%`), and `59.1%` in the Eastern Mediterranean (`13/22`, avg `85%`).
- **Sharp national contrasts (`DTP3`, 2025):** Lowest coverage levels occur in Yemen (`39%`), Papua New Guinea (`43%`), Central African Republic (`46%`), Venezuela (`50%`), and Azerbaijan (`51%`), whereas India rose from `6%` (`1980`) to `95%` (`2025`) and Brazil rebounded from `68%` (`2021`) to `86%` (`2025`).

---

## 4. Visual Encoding, Color Theory & Accessibility

### 4.1 Perceptual Encoding Selection
Grounded in Cleveland & McGill's perceptual hierarchy and Munzner's expressiveness framework (detailed in [03-visual-encoding.md](./03-visual-encoding.md)), every quantitative coverage metric is encoded exclusively via **position along an aligned `0–100%` scale** or **bar length from a shared `0%` baseline**:

- **Section 01 (*The big picture over time*):** Single area-tinted line chart (`3px` `#1C5CAB` stroke with soft `rgba(28,92,171,0.12)` fill) on a fixed `0–100%` y-axis, paired with an endpoint dot/label callout (`85% (2025)`), a dashed `90%` global goal rule, a `2020–2021` pandemic band, and three dynamic milestone cards (*Where it started*, *Pandemic dip*, *Where we are in 2025*).
- **Section 02 (*Look up any country*):** Dual-line comparison chart contrasting the selected country (solid `3px` `#1C5CAB`; markers when fewer than 3 observations exist) against the World average (dashed `2px` `#6B6A65`) — employing **redundant hue + luminance + weight + dash encoding** — followed by nine horizontal bullet-style progress bars with vertical `#151513` world-average tick markers.
- **Section 03 (*Around the world in 2025*):** Six clickable WHO region summary cards (`3 × 2` grid) above a filterable, sortable ranked horizontal progress list where every country row displays its `0–100%` bar, `90%` goal tick, monospace percentage, and 1-click `View` link.

Dense heatmaps, choropleth maps (which visually erase small island and low-area states), dual y-axes, and radar charts were explicitly evaluated and rejected for this audience.

### 4.2 Color Theory, WCAG 2.1 Audit & Palette Worksheets
Full categorical and sequential palette worksheets are documented in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md). To prevent rainbow clutter, red–green CVD failure, and emotional stigmatization of low-coverage nations, the Public Edition pairs a warm paper ground (`#FAF9F6` / `#FFFFFF`) with warm charcoal inks (`#151513`, `#57554F`) and a single authoritative cobalt blue accent (`#1C5CAB`).

Programmatic WCAG 2.1 luminance verification confirms that every production color pair exceeds AA thresholds:
- Primary text (`#151513`) achieves **`18.28:1`** on white, **`17.37:1`** on paper (`#FAF9F6`), **`16.52:1`** on accent-soft (`#EEF4FB`), and **`16.30:1`** on soft surface (`#F3F2EC`) — all **AAA**.
- Secondary text (`#57554F`) achieves **`7.45:1`** on white (**AAA**), **`7.08:1`** on paper (**AAA**), and **`6.65:1`** on soft surface (**AA+**).
- Primary blue accent (`#1C5CAB`) achieves **`6.63:1`** against white (both as foreground and as active pill background with white text), **`6.30:1`** on paper, and **`5.99:1`** on accent-soft.
- Neutral World baseline (`#6B6A65`) achieves **`5.42:1`** against white, exceeding both text (`4.5:1`) and non-text (`3.0:1`) WCAG 2.1 AA thresholds.

Alongside the restrained two-tone public palette, [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) specifies the companion **4-hue OKLCH CVD-safe categorical palette** (`#7F63EE`, `#9C1487`, `#108968`, `#D44F13`) and **5-class monotonic lightness sequential blue ramp** (`#86B6EF` → `#5598E7` → `#2A78D6` → `#1C5CAB` → `#0D366B`) anchored to the same visual system.

---

## 5. Interaction & Annotation Design

### 5.1 Progressive-Disclosure Interaction Model
Ten focused interactions (`I-01` through `I-10`, fully specified in *What / Why / How* format in [04-interaction-spec.md](./04-interaction-spec.md)) support Shneiderman's *Overview → Filter → Details-on-Demand* workflow without introducing a sidebar:
- **Global vaccine switching (`I-01`, `I-02`):** Four core plain-English pills (`Basic 3-in-1 (DTP)`, `Measles`, `Hepatitis B`, `Polio`) plus a `"5 more vaccines +"` toggle synchronize all three sections to one vaccine at a time.
- **Low-friction country exploration (`I-03`, `I-04`):** Live country search + dropdown across `195` countries paired with six curated quick-pick chips (`United States`, `India`, `Nigeria`, `Brazil`, `Philippines`, `Kenya`).
- **Direct-manipulation regional filtering & cross-section linking (`I-05`–`I-08`):** Clicking any WHO region card filters the country list; sort pills toggle *Needs most support*, *Highest coverage*, and *A–Z*; `"Show all N countries"` expands beyond the calm 12-row default; and clicking `View` on any country smoothly scrolls directly to Section 02 preloaded with that country.
- **Details-on-demand & export (`I-09`, `I-10`):** Unified x-axis hover tooltips (`hovermode: "x unified"`), stripped-down Plotly modebar offering clean `2×` SVG export, full keyboard navigation with `:focus-visible` outlines, and a skip-to-content link.

### 5.2 Three-Layer Annotation & Transparency Architecture
Detailed in [05-annotations-and-transparency.md](./05-annotations-and-transparency.md), annotations operate across three cohesive layers:
1. **Context:** Plain-English vaccine descriptions (`VACCINE_COPY`), subtle `2020–2021` pandemic shading, three dynamically calculated story takeaway cards, and explicit `(2024)` historical tags on `Polio`.
2. **Emphasis:** Consistent `90%` global goal rules and bar ticks, direct endpoint callout (`85% (2025)`), world-average ticks on all 9 country progress bars, and an automated plain-English verdict banner (*"In 2025, about 94 out of 100 babies in United States received…"*).
3. **Source Transparency:** Full WHO/UNICEF + UN WPP + OWID attribution with snapshot date (`2026-12-07`), explicit non-interpolation disclosure, verified WHO primary policy references (IA2030 `90%` target and WHO measles `95%` two-dose guidance), and disciplined non-causal framing.

---

## 6. System Architecture & Implementation

```mermaid
flowchart LR
    RAW["WHO/UNICEF WUENIC 2025 CSV\n(9,473 x 12) + WHO GHO Regions"] --> PIPE["Python Pipeline\n(85,257 long + obs_status)"]
    PIPE --> EXP["scripts/export_data.py\n(Static Sharding)"]
    EXP --> SHARDS["public/data/\nmeta.json + 219 series + 9 matrices\n(229 files · 1.62 MB)"]
    SHARDS --> SSR["Next.js 16 Static Pre-render\n(src/app/page.tsx -> ○ Static)"]
    SSR --> UI["PublicExplorer.tsx + SimpleChart.tsx\n(On-demand cached JSON fetch + Plotly.js)"]
```

Key architectural decisions in `src/`:
- **Build-time initial hydration ([`page.tsx`](../src/app/page.tsx)):** Server-reads `meta.json`, `OWID_WRL.json`, `USA.json`, and `DTP3.json` during static generation (`○ Static`), guaranteeing instant First Contentful Paint with zero loading spinners.
- **Deduplicated client shard caching ([`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L48-L96)):** Selecting another country or vaccine fetches only its compact static JSON file (`4–6 KB` per country, `~55 KB` per vaccine matrix), guarded by `inFlightSeries` and `inFlightMatrix` refs to prevent race conditions or duplicate requests.
- **Responsive Plotly stability ([`SimpleChart.tsx`](../src/components/SimpleChart.tsx)):** Lazily loads `plotly.js-dist-min` on the client, sets an explicit CSS height on `.chart-host`, and guards `ResizeObserver` callbacks to horizontal width changes only — eliminating vertical chart squish during page scroll.
- **Editorial typography ([`layout.tsx`](../src/app/layout.tsx)):** Pairs `Newsreader` (editorial serif headings), `Inter` (clean sans UI/body), and `IBM Plex Mono` (`tabular-nums` alignment for percentages and step indicators).

---

## 7. Verification, Evaluation & Limitations

### 7.1 Automated & Visual Verification
The completed artifact passed all quality gates defined in [07-project-plan.md](./07-project-plan.md):
- **Static analysis & build:** `npm run lint` (zero ESLint/TypeScript warnings) and `npm run build` (clean `○ Static` production bundle).
- **Live browser verification:** Verified via Playwright across desktop and mobile viewports exercising vaccine pill switching (`DTP3` → `Measles` → `"5 more vaccines +"` → `Rotavirus`), country quick-picks and search, WHO region filtering, list expansion, and cross-section `View` navigation — with **zero browser console errors** and zero layout clipping.
- **Accessibility & data verification:** Programmatic WCAG 2.1 contrast audit (`5.42:1`–`18.28:1`), keyboard focus/ARIA verification, and programmatic cross-check of all headline numbers against `public/data/`.

### 7.2 Limitations & Future Work
1. **National-level granularity:** WUENIC estimates report national averages and therefore mask subnational geographic, socioeconomic, or urban–rural pockets of zero-dose children.
2. **Unweighted regional averages in Section 03:** Regional summary cards intentionally display *unweighted country averages* alongside *countries reaching ≥ 90%* so small and large nations carry equal visibility in equity tracking; population-weighted WHO regional series remain preserved in `public/data/series/` for specialist comparison.
3. **Observational nature of surveillance data:** Annual coverage series show *when* and *where* immunization changed (such as the `2019–2021` dip) but cannot by themselves isolate causal mechanisms (supply-chain disruption vs. clinic closure vs. vaccine hesitancy).
4. **Future extensions:** Adding optional multilingual plain-English labels (French, Spanish, Arabic) and printable one-page country fact sheets would further broaden global public reach without adding on-screen complexity.

---

## 8. Conclusion

By separating **data completeness** from **interface complexity**, *Global Childhood Vaccination Coverage (1980–2025) — Public Edition* demonstrates that a full-scale, course-compliant global public health dataset (`9,473` wide rows × `12` columns; `85,257` observations across `195` countries and `9` vaccines) can be communicated through a calm, zero-clutter web interface tailored to everyday readers. Strict `0–100%` scale honesty, explicit missingness preservation, WCAG 2.1 AA/AAA single-accent color design, plain-English clinical translation, and zero-backend static JSON architecture combine into a reproducible, verifiable visualization artifact ready for public deployment and academic evaluation.

---

## References

1. World Health Organization (WHO) & United Nations Children's Fund (UNICEF). (2026). *WHO/UNICEF Estimates of National Immunization Coverage (WUENIC), 2025 Revision* (released 15 July 2026). Available at: https://immunizationdata.who.int/
2. United Nations, Department of Economic and Social Affairs, Population Division. (2024). *World Population Prospects 2024*.
3. Our World in Data (OWID). (2026). *Vaccination* dataset (`lastUpdated: 2026-10-05`; snapshot acquired `2026-12-07`). Available at: https://ourworldindata.org/vaccination
4. World Health Organization (WHO). *Global Health Observatory (GHO) API — Country & Regional Taxonomy*. Available at: https://ghoapi.azureedge.net/api/DIMENSION/COUNTRY/DimensionValues
5. World Health Organization (WHO). *Immunization Agenda 2030 (IA2030): A Global Strategy to Leave No One Behind*. Available at: https://www.who.int/teams/immunization-vaccines-and-biologicals/strategies/ia2030
6. World Health Organization (WHO). *Immunization, Vaccines and Biologicals — Measles* (95% two-dose coverage guidance). Available at: https://www.who.int/teams/immunization-vaccines-and-biologicals/diseases/measles
7. Cleveland, W. S., & McGill, R. (1984). Graphical perception: Theory, experimentation, and application to the development of graphical methods. *Journal of the American Statistical Association*, 79(387), 531–554.
8. Munzner, T. (2014). *Visualization Analysis and Design*. CRC Press.
9. Shneiderman, B. (1996). The eyes have it: A task by data type taxonomy for information visualizations. *Proceedings of the IEEE Symposium on Visual Languages*, 336–343.
10. World Wide Web Consortium (W3C). (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*. Available at: https://www.w3.org/TR/WCAG21/

---

## Appendix · Definition of Terms

For plain-English definitions of all immunization acronyms (`DTP3`–`IPV1`, `WUENIC`, `IA2030`), data preparation concepts (`obs_status`, SHA-256 provenance, non-interpolation), visualization theory, WCAG 2.1 / CVD accessibility metrics, and static web sharding terminology used in this manuscript, see **[09 · Definition of Terms & Glossary](./09-glossary.md)**.

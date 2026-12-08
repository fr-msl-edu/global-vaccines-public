# 09 · Definition of Terms & Glossary

This glossary defines the public health, data engineering, information visualization, accessibility, and web-architecture terms used across **Global Childhood Vaccination Coverage (1980–2025) — Public Edition** and its accompanying manuscript ([docs/manuscript.md](./manuscript.md)).

---

## 1. Public Health & Immunization Terms

| Term | Plain-English Definition | Project Context |
|---|---|---|
| **Antigen** | A substance in a vaccine that trains the immune system to recognize and fight a specific pathogen. | The dataset tracks **9 childhood antigens** (`DTP3`, `MCV1`, `HepB3`, `Pol3`, `Hib3`, `RCV1`, `PCV3`, `RotaC`, `IPV1`). |
| **Coverage (%)** | The estimated percentage of **surviving one-year-olds** in a country or region who received the specified vaccine dose(s) during a calendar year. | Always plotted on a fixed **`0–100%`** scale across Sections 01–03. |
| **DTP3** | Third dose of **diphtheria, tetanus, and pertussis (whooping cough)** vaccine. | Labeled *"Basic 3-in-1 (DTP)"* in the UI; the global benchmark indicator for how well routine child health systems reach infants (`85%` worldwide in `2025`). |
| **HepB3** | Third dose of **hepatitis B** vaccine, protecting infants from chronic liver disease. | Labeled *"Hepatitis B"* (`84%` worldwide in `2025`; tracked since `1985`). |
| **Hib3** | Third dose of ***Haemophilus influenzae* type b** vaccine, protecting against bacterial meningitis and severe pneumonia. | Labeled *"Hib (Meningitis)"* (`78%` worldwide in `2025`; tracked since `1990`). |
| **IA2030 (Immunization Agenda 2030)** | The World Health Organization's 2021–2030 global strategy targeting **`≥ 90%`** coverage for essential childhood vaccines in every country. | Represented by the **`90%` global goal** reference line and progress-bar tick across all three sections. |
| **IPV1** | First dose of **inactivated (injectable) polio vaccine**. | Labeled *"Injectable Polio"* (`86%` worldwide in `2025`; tracked since `2015`). |
| **MCV1** | First dose of **measles-containing vaccine**. | Labeled *"Measles"* (`84%` worldwide in `2025`). WHO recommends **`95%` coverage with two doses** to prevent measles outbreaks. |
| **PCV3** | Third dose of **pneumococcal conjugate vaccine**, protecting against severe bacterial pneumonia and bloodstream infections. | Labeled *"Pneumonia (PCV)"* (`71%` worldwide in `2025`; tracked since `2008`). |
| **Pol3 (Historical)** | Third dose of **polio vaccine** (historical OWID series). | Labeled *"Polio"* (`84%` worldwide in `2024`). OWID's historical `Pol3` series ends in **`2024`**, explicitly tagged `(2024)` in the app. |
| **RCV1** | First dose of **rubella-containing vaccine**, preventing rubella and congenital rubella syndrome. | Labeled *"Rubella"* (`73%` worldwide in `2025`). |
| **RotaC** | Final (completed) dose of **rotavirus** oral vaccine, preventing severe diarrheal dehydration in infants. | Labeled *"Rotavirus"* (`61%` worldwide in `2025`; tracked since `2006`). |
| **WHO Regions** | The six official World Health Organization geographic groupings: **Africa (`47`)**, **Americas (`35`)**, **Eastern Mediterranean (`22`)**, **Europe (`53`)**, **South-East Asia (`10`)**, and **Western Pacific (`28`)**. | Mapped for `195/195` countries via the WHO Global Health Observatory API (`data/raw/country_who_region.csv`); powers Section 03's clickable regional filter cards. |
| **WUENIC** | **WHO/UNICEF Estimates of National Immunization Coverage** — annual modelled estimates combining official country reports, household surveys, and expert review. | Primary source dataset (`2025` Revision, released `15 July 2026`, redistributed by Our World in Data). |
| **WUENIC `99%` Reporting Ceiling** | WHO/UNICEF's methodological cap of `99%` on national estimates to acknowledge denominator uncertainty in birth/population cohorts. | `19` countries sat at `99%` `DTP3` in `2025`; copy never calls `99%` *"100% / universal."* |
| **Zero-Dose Children** | Infants who have not received even a single dose of routine DTP vaccine (`DTP1`), widely used in global health as a marker of missed communities. | Referenced in limitations (`docs/manuscript.md` §7.2) to explain why national averages can mask local pockets of under-immunization. |

---

## 2. Data Preparation & Statistical Terms

| Term | Plain-English Definition | Project Context |
|---|---|---|
| **Entity (`entity_type`)** | Any geographic or statistical unit in the dataset, explicitly separated into `country` (`195`), `world` (`1`), `who_region` (`6`), `unicef_region` (`6`), `owid_continent` (`6`), and `income_group` (`5`). | Separating entity types prevents regional aggregates from contaminating country rankings. |
| **Missingness Taxonomy (`obs_status`)** | A five-category label classifying *why* each of the `85,257` cells is present or missing: **`observed`** (`51,232`), **`not_started`** (`29,287` — prior to vaccine rollout), **`never_reported`** (`4,487` — country never reported that antigen), **`trailing`** (`234` — ended before `2025`, e.g., `Pol3`), and **`gap`** (`17` — interior missing year). | Stored as 1-character status codes (`o`, `n`, `r`, `t`, `g`) in `public/data/`. |
| **Non-Causal Framing** | Describing temporal co-occurrence without claiming unverified single-factor causation (using *"during"*, *"coincided with"*, *"associated with"* rather than *"caused by"*). | Applied across data takeaways and manuscript analysis because observational coverage series alone cannot prove causation. |
| **Non-Interpolation** | Refusing to guess or draw straight lines across missing years. | Enforced by [`buildHonestLineData()`](../src/lib/publicData.ts#L163-L185) + Plotly `connectgaps: false` and explicit `"Not reported"` / `"No data"` labels. |
| **Population-Weighted vs. Unweighted Average** | A **population-weighted** aggregate (like the WHO/OWID `World` series) weights larger countries more heavily; an **unweighted country average** treats every country equally (`1` country = `1` vote). | Section 01/02 `World` line uses the population-weighted `OWID_WRL` series; Section 03 regional cards show unweighted country averages alongside `countries ≥ 90%` so small nations stay visible. |
| **Provenance Manifest (`MANIFEST.json`)** | A structured log recording exact source URLs, download timestamps, byte sizes, and cryptographic checksums for every raw input file. | Stored at [`data/raw/MANIFEST.json`](../data/raw/MANIFEST.json). |
| **SHA-256 Checksum** | A 64-character cryptographic fingerprint uniquely verifying that a downloaded raw dataset has not been altered or corrupted. | Verified for all 4 files in [`data/raw/`](../data/raw/). |
| **Wide vs. Long Format** | **Wide format** places each vaccine in its own column (`9,473` rows × `12` columns); **long (tidy) format** stacks one `(entity, year, antigen, value)` observation per row (`85,257` rows). | Raw OWID CSV is wide (`9,473 × 12`); Python pipeline standardizes to long (`85,257`) before sharding to JSON. |

---

## 3. Information Visualization & UX Design Terms

| Term | Plain-English Definition | Project Context |
|---|---|---|
| **Bullet / Progress Bar** | A horizontal bar showing an entity's value along a `0–100%` track with a vertical marker indicating a benchmark target or average. | Used in Section 02 (all 9 vaccines with world-average tick) and Section 03 (country snapshot with `90%` goal tick). |
| **Details-on-Demand** | Keeping the default chart visually calm while revealing exact values only when the user hovers, clicks, or expands a control (part of Shneiderman's *Overview → Filter → Details-on-Demand* mantra). | Implemented via unified hover tooltips (`hovermode: "x unified"`) and `"Show all N countries"` expansion. |
| **Expressiveness & Effectiveness** | Munzner's principle that a chart should show *all and only* the facts in the data (**expressiveness**) using the most perceptually accurate visual channels for the most important variables (**effectiveness**). | Drives the choice of aligned position (`0–100%`) and bar length over pie charts, radar plots, or choropleths. |
| **Fixed `0–100%` Scale** | Locking the vertical axis (or bar track) to the full `[0, 100]` domain rather than auto-zooming to a narrow range like `[80, 87]`. | Prevents visual exaggeration of small fluctuations and preserves honest proportions. |
| **Linked Navigation** | Clicking an item in one view updates and navigates directly to a second synchronized view. | Clicking `View` on any country in Section 03 loads that country in Section 02 and smoothly scrolls to it (`I-08`). |
| **Mark** | The basic geometric element representing a data record (e.g., a point, line, bar, or card). | Lines/areas in Sections 01–02; horizontal bars and summary cards in Sections 02–03. |
| **Progressive Disclosure** | Hiding secondary options until the user asks for them, reducing initial cognitive load without removing functionality. | Section 01 shows `4` main vaccines + `"5 more vaccines +"` toggle; Section 03 shows `12` rows + `"Show all"` button. |
| **Redundant Encoding** | Representing the same distinction with **two or more** visual channels simultaneously so no single perceptual barrier breaks comprehension. | Section 02 distinguishes Country vs. World using **hue + luminance + stroke width (`3px` vs. `2px`) + dash pattern (solid vs. dashed)**. |
| **Visual Channel (Attribute)** | A visual property that modulates a mark to encode data — such as x/y position, length, color hue, luminance, or stroke dash. | Documented variable-by-variable in [03-visual-encoding.md](./03-visual-encoding.md). |

---

## 4. Color Theory & Accessibility Terms

| Term | Plain-English Definition | Project Context |
|---|---|---|
| **ARIA (`aria-label`, `aria-pressed`, `aria-expanded`, `role="status"`)** | HTML attributes (*Accessible Rich Internet Applications*) that announce interactive states and dynamic updates to screen readers. | Applied to vaccine pills, region filter cards, sort chips, chart containers, and the Section 02 verdict banner. |
| **Categorical Palette** | Distinct hues with balanced perceptual weight used to identify unordered groups (e.g., different countries or series) without implying ranking. | Documented in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) §3. |
| **Contrast Ratio (WCAG 2.1)** | Ratio between the relative luminance of foreground and background colors, ranging from `1:1` (invisible) to `21:1` (black on white). **AA** requires `≥ 4.5:1` for normal text and `≥ 3.0:1` for non-text graphics; **AAA** requires `≥ 7.0:1`. | Every production pair in `global-vaccines-public` measures **`5.42:1` to `18.28:1`**. |
| **CVD (Color-Vision Deficiency)** | Conditions affecting color perception, including **protanopia** (red-blind), **deuteranopia** (green-blind), **tritanopia** (blue-yellow blind), and **achromatopsia** (monochrome/grayscale). | Avoiding red–green palettes and using a single cobalt blue (`#1C5CAB`) + neutral inks + dash patterns ensures legibility across all four conditions. |
| **Focus Ring (`:focus-visible`) & Skip Link** | Visual outline showing keyboard focus (`Tab` navigation) and a hidden-until-focused *"Skip to content"* link at the top of the page. | Implemented in [src/app/globals.css](../src/app/globals.css#L36-L56). |
| **OKLCH** | A perceptually uniform color space defined by **Lightness (`L`)**, **Chroma (`C`)**, and **Hue (`H`)**, allowing designers to create palettes with equal visual weight across hues. | Used to calibrate the companion 4-hue categorical palette in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md). |
| **Sequential Palette** | A single-hue (or analogous) ramp with monotonically changing lightness used to represent ordered low-to-high magnitudes. | 5-class blue lightness ramp (`#86B6EF` → `#0D366B`) documented in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) §4. |

---

## 5. Web & Software Engineering Terms

| Term | Plain-English Definition | Project Context |
|---|---|---|
| **CDN (Content Delivery Network)** | A distributed network of edge servers (such as Vercel's edge network) that delivers static HTML, JS, CSS, and JSON files from servers physically close to the reader. | Serves `public/data/` shards worldwide with zero backend latency. |
| **Client-Side Caching & Deduplication** | Remembering already-downloaded JSON files in browser memory (`seriesCache`, `matrixCache`) and tracking in-flight requests (`inFlightSeries`, `inFlightMatrix`) so switching back to a country or vaccine is instantaneous and never triggers duplicate network calls. | Implemented in [src/components/PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L48-L96). |
| **Hydration** | The process where React attaches interactive event handlers in the browser onto pre-rendered static HTML produced by Next.js. | `page.tsx` preloads `meta`, `World`, `USA`, and `DTP3` at build time so the page renders immediately without a loading spinner. |
| **`ResizeObserver`** | A browser API that watches an element's dimensions and triggers layout recalculation when the viewport resizes. | [`SimpleChart.tsx`](../src/components/SimpleChart.tsx#L60-L70) guards `ResizeObserver` to **horizontal width changes only**, preventing vertical Plotly height squish during page scrolling. |
| **Static JSON Sharding** | Splitting a large dataset into many tiny static `.json` files organized by entity or metric so the browser only downloads the exact slice the user requests. | [`scripts/export_data.py`](../scripts/export_data.py) splits `85,257` observations into **`229` JSON shards (`1.62 MB` total)**. |
| **Static Site Generation (SSG / `○ Static`)** | Pre-building web pages at compile time (`npm run build`) into plain HTML/JS assets that require no live server or database at runtime. | Verified in `npm run build` (`○ /` Static) for zero-config Vercel Hobby hosting. |
| **SVG (Scalable Vector Graphics)** | Resolution-independent vector image format that stays razor-sharp at any zoom level in slides, posters, or printed manuscripts. | Enabled on every Plotly chart via `toImageButtonOptions: { format: "svg", scale: 2 }`. |

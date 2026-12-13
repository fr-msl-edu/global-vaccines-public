# 09 · Definition of Terms & Glossary

This glossary defines the public health, data engineering, information visualization, accessibility, and web-architecture terms used across **Global Childhood Vaccination Coverage (1980–2025) — Public Edition** and its accompanying manuscript ([docs/manuscript.md](./manuscript.md)). Every clinical, statistical, and technical definition carries an **APA-style in-text citation** linked to the verified primary sources in **Section 6 · References**.

---

## 1. Public Health & Immunization Terms

| Term | Definition (with Primary Source In-Text Citation) | Project Context |
|---|---|---|
| **Antigen** | The active component of a vaccine — a weakened or inactive part of a disease-causing organism (or the genetic blueprint to produce it) — that triggers an immune response and trains the body to recognize the pathogen (WHO, 2025). | The dataset tracks **9 childhood antigens** (`DTP3`, `MCV1`, `HepB3`, `Pol3`, `Hib3`, `RCV1`, `PCV3`, `RotaC`, `IPV1`). |
| **Coverage (%)** | The estimated percentage of the target population — specifically surviving infants reaching one year of age — who received the recommended vaccine dose(s) in a given calendar year (WHO & UNICEF, 2026a; WHO, 2026a). | Always plotted on a fixed **`0–100%`** scale across Sections 01–03. |
| **DTP3** | The third dose of **diphtheria, tetanus, and pertussis (whooping cough)** vaccine, widely used as the global tracer indicator of routine immunization programme performance (WHO, 2026b). | Labeled *"Basic 3-in-1 (DTP)"* in the UI (`85%` worldwide in `2025`). |
| **HepB3** | The third dose of **hepatitis B** vaccine, protecting infants against hepatitis B viral infection, which can cause acute and chronic liver disease (WHO, 2026b, 2026c). | Labeled *"Hepatitis B"* (`84%` worldwide in `2025`; tracked since `1985`). |
| **Hib3** | The third dose of ***Haemophilus influenzae* type b (Hib)** conjugate vaccine, protecting infants against severe bacterial meningitis and pneumonia (WHO, 2012, 2026b). | Labeled *"Hib (Meningitis)"* (`78%` worldwide in `2025`; tracked since `1990`). |
| **IA2030 (Immunization Agenda 2030)** | The World Health Organization's 2021–2030 global immunization strategy setting a target of **`90%` coverage for essential childhood and adolescent vaccines** and halving the number of zero-dose children (WHO, 2020, 2026b). | Represented by the **`90%` global goal** reference line and progress-bar tick across all three sections. |
| **IPV1** | The first dose of **inactivated (injectable) polio vaccine**, introduced into routine childhood schedules globally to support poliomyelitis eradication (WHO, 2026b; WHO & UNICEF, 2026b). | Labeled *"Injectable Polio"* (`86%` worldwide in `2025`; tracked since `2015`). |
| **MCV1** | The first dose of **measles-containing vaccine**. To prevent outbreaks of highly contagious measles, WHO recommends **`≥ 95%` population coverage with two doses** (WHO, 2026d, 2026e). | Labeled *"Measles"* (`84%` worldwide in `2025`). |
| **PCV3** | The third dose of **pneumococcal conjugate vaccine**, protecting infants against severe pneumococcal diseases including bacterial pneumonia, meningitis, and bloodstream infections (WHO, 2026b; WHO & UNICEF, 2026c). | Labeled *"Pneumonia (PCV)"* (`71%` worldwide in `2025`; tracked since `2008`). |
| **Pol3 (Historical)** | The third dose of **polio vaccine** tracked in Our World in Data's historical series, reflecting national 3-dose poliomyelitis immunization schedules (WHO & UNICEF, 2026b; Our World in Data, 2026). | Labeled *"Polio"* (`84%` worldwide in `2024`). OWID's historical `Pol3` series ends in **`2024`**, explicitly tagged `(2024)` in the app. |
| **RCV1** | The first dose of **rubella-containing vaccine**, preventing rubella infection and congenital rubella syndrome (the leading vaccine-preventable cause of birth defects) (WHO, 2026f). | Labeled *"Rubella"* (`73%` worldwide in `2025`). |
| **RotaC** | The final (completed) dose of oral **rotavirus** vaccine, protecting infants against severe rotavirus gastroenteritis and diarrheal dehydration (WHO, 2018, 2024, 2026b). | Labeled *"Rotavirus"* (`61%` worldwide in `2025`; tracked since `2006`). |
| **WHO Regions** | The six official World Health Organization geographic groupings — **Africa (`47`)**, **Americas (`35`)**, **Eastern Mediterranean (`22`)**, **Europe (`53`)**, **South-East Asia (`10`)**, and **Western Pacific (`28`)** — used for global health reporting (WHO GHO, 2026). | Mapped for `195/195` countries (`data/raw/country_who_region.csv`); powers Section 03's clickable regional filter cards. |
| **WUENIC** | **WHO/UNICEF Estimates of National Immunization Coverage** — annual country-level modelled estimates synthesizing administrative health-facility reports, household coverage surveys (e.g., DHS, MICS), and local expert review (WHO, 2026a; WHO & UNICEF, 2018, 2026a). | Primary source dataset (`2025` Revision, released `15 July 2026`, redistributed by Our World in Data, 2026). |
| **WUENIC `99%` Reporting Ceiling** | A methodological rule in WUENIC stating that *"the highest estimate of coverage is 99%"* because estimates of `100%` typically reflect numerator or denominator ascertainment error (WHO, 2026a; WHO & UNICEF, 2018). | `19` countries sat at `99%` `DTP3` in `2025`; copy never calls `99%` *"100% / universal."* |
| **Zero-Dose Children** | Operationalized under IA2030 Impact Goal Indicator 2.1 as surviving infants who have not received even the first dose of diphtheria–tetanus–pertussis vaccine (`DTP1`), serving as a practical proxy for children completely missed by routine immunization services (WHO, 2026g, 2026b). | Referenced in [docs/manuscript.md](./manuscript.md) §7.2 to note why national averages can mask subnational pockets of under-immunization. |

---

## 2. Data Preparation & Statistical Terms

| Term | Definition (with Primary Source In-Text Citation) | Project Context |
|---|---|---|
| **Entity (`entity_type`)** | Any geographic or statistical reporting unit, explicitly partitioned into sovereign `country` (`195`) versus multi-country aggregates (`world`, `who_region`, `unicef_region`, `owid_continent`, `income_group`) (Our World in Data, 2026; WHO GHO, 2026). | Prevents regional aggregates from being double-counted inside country rankings. |
| **Missingness Taxonomy (`obs_status`)** | A five-category structural classification distinguishing *why* each of the `85,257` cells is observed or absent — **`observed`** (`51,232`), **`not_started`** (`29,287`), **`never_reported`** (`4,487`), **`trailing`** (`234`), and **`gap`** (`17`) — following reproducible data-auditing best practices (Wickham, 2014). | Stored as 1-character status codes (`o`, `n`, `r`, `t`, `g`) in `public/data/`. |
| **Non-Causal Framing** | Reporting temporal co-occurrence in observational surveillance series using associative language (*"during"*, *"coincided with"*) rather than asserting unproven single-factor causation (WHO & UNICEF, 2026b). | Applied across Section 01 takeaways and manuscript analysis. |
| **Non-Interpolation** | Preserving missing observations as explicit `null` breaks rather than drawing straight lines or imputing unrecorded years (Munzner, 2014). | Enforced by [`buildHonestLineData()`](../src/lib/publicData.ts#L163-L185), Plotly `connectgaps: false`, and explicit `"Not reported"` labels. |
| **Population-Weighted vs. Unweighted Average** | WHO/UNICEF global and regional aggregates are **weighted sums** of national WUENIC estimates weighted by each country's surviving infant population from UN World Population Prospects (UN DESA, 2024; WHO & UNICEF, 2026c). An **unweighted country average** weights each country equally (`1` country = `1` vote). | Sections 01–02 `World` line uses population-weighted `OWID_WRL`; Section 03 regional cards show unweighted country averages alongside `countries ≥ 90%` so small nations stay visible. |
| **Provenance Manifest (`MANIFEST.json`)** | A structured metadata record logging source URLs, acquisition timestamps, file byte sizes, and cryptographic digests for reproducible data workflows (NIST, 2015). | Stored at [`data/raw/MANIFEST.json`](../data/raw/MANIFEST.json). |
| **SHA-256 Checksum** | A 256-bit (64-hex-character) cryptographic hash defined in FIPS 180-4 used to verify that raw dataset files remain unaltered (NIST, 2015). | Verified for all 4 files in [`data/raw/`](../data/raw/) and checked automatically in [`notebooks/data_preparation_and_export.ipynb`](../notebooks/data_preparation_and_export.ipynb). |
| **Wide vs. Long (Tidy) Format** | **Wide format** stores each vaccine in a separate column (`9,473` rows × `12` columns); **long (tidy) format** places one observation per row (`85,257` entity × year × antigen rows) (Wickham, 2014). | Raw OWID CSV is wide (`9,473 × 12`); Python pipeline melts to tidy long format (`85,257`) before sharding to JSON. |

---

## 3. Information Visualization & UX Design Terms

| Term | Definition (with Primary Source In-Text Citation) | Project Context |
|---|---|---|
| **Bullet / Progress Bar** | A compact horizontal bar comparing a single quantitative measure against a shared `0–100%` scale and an overlaid vertical benchmark marker (Few, 2006). | Used in Section 02 (all 9 vaccines with world-average tick) and Section 03 (country snapshot with `90%` goal tick). |
| **Details-on-Demand** | Keeping default visual displays uncluttered and revealing exact values when the user hovers, clicks, or expands a control — the third stage of the *Visual Information-Seeking Mantra* (*Overview first, zoom and filter, then details-on-demand*) (Shneiderman, 1996). | Implemented via unified hover tooltips (`hovermode: "x unified"`), inline glossary tooltips (`TermTip`), and `"Show all N countries"` expansion. |
| **Expressiveness & Effectiveness** | The foundational principle that a visual encoding should express *all and only* the facts in the data (**expressiveness**) using visual channels ranked highest in human perceptual accuracy (**effectiveness**) (Mackinlay, 1986; Cleveland & McGill, 1984; Munzner, 2014). | Guides our exclusive use of aligned position (`0–100%`) and bar length over pie charts, radar plots, or area-distorting choropleths. |
| **Fixed `0–100%` Scale** | Locking proportional coverage axes to the full `[0, 100]` baseline rather than truncating to a narrow range, preventing visual exaggeration of small percentage-point changes (Cairo, 2019; Munzner, 2014). | Enforced on every Plotly y-axis (`range: [0, 100], fixedrange: true`) and CSS progress track. |
| **Linked Navigation** | Interactive coordination where selecting an entity in one view updates and focuses a second view (Shneiderman, 1996; Munzner, 2014). | Clicking `View` on any country in Section 03 loads that country in Section 02 and smoothly scrolls to it (`I-08`). |
| **Mark** | A basic geometric primitive (point, line, area, or bar) representing an item or link in a visualization (Munzner, 2014). | Lines/areas in Sections 01–02; horizontal bars and summary cards in Sections 02–03. |
| **Progressive Disclosure** | An interaction-design technique that defers secondary options to a secondary toggle so novice users see only essential choices first (Nielsen, 2006). | Section 01 shows `4` main vaccines + `"5 more vaccines +"` toggle; Section 03 shows `12` rows + `"Show all"` button. |
| **Redundant Encoding** | Encoding the same data distinction across two or more independent visual channels so comprehension survives color-vision deficiency or grayscale printing (Munzner, 2014; W3C, 2018). | Section 02 separates Country vs. World via **hue + luminance + stroke width (`3px` vs. `2px`) + dash pattern (solid vs. dashed)**. |
| **Visual Channel (Attribute)** | A visual property (such as spatial position, length, hue, luminance, or dash style) that controls the appearance of a mark to encode data attributes (Cleveland & McGill, 1984; Munzner, 2014). | Documented variable-by-variable in [03-visual-encoding.md](./03-visual-encoding.md). |

---

## 4. Color Theory & Accessibility Terms

| Term | Definition (with Primary Source In-Text Citation) | Project Context |
|---|---|---|
| **ARIA (`aria-label`, `aria-pressed`, `aria-expanded`, `aria-describedby`)** | W3C *Accessible Rich Internet Applications* attributes that expose roles, states, and tooltip descriptions to assistive technologies (W3C, 2023). | Applied to vaccine pills, region filter cards, sort chips, chart containers, and inline glossary tooltips. |
| **Categorical Palette** | Distinct hues with balanced perceptual weight used to distinguish unordered nominal categories without implying magnitude (Brewer, 1994; Munzner, 2014). | Documented in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) §3. |
| **Contrast Ratio (WCAG 2.1)** | Relative luminance ratio $(L_1 + 0.05)/(L_2 + 0.05)$ ranging from `1:1` to `21:1`; **Level AA** requires `≥ 4.5:1` for normal text (SC 1.4.3) and `≥ 3.0:1` for non-text UI/graphics (SC 1.4.11); **Level AAA** requires `≥ 7.0:1` (W3C, 2018). | Every production pair in `global-vaccines-public` measures **`5.42:1` to `18.28:1`**. |
| **CVD (Color-Vision Deficiency)** | Inherited or acquired differences in cone-cell color perception, including **protanopia** (red-blind), **deuteranopia** (green-blind), **tritanopia** (blue-yellow blind), and **achromatopsia** (monochrome) (W3C, 2018; Brewer, 1994). | Avoiding red–green encodings and pairing cobalt blue (`#1C5CAB`) with warm neutrals + dash styles ensures full legibility across all four conditions. |
| **Focus Ring (`:focus-visible`) & Skip Link** | Visible keyboard-focus indicator (WCAG SC 2.4.7) and a bypass-blocks *"Skip to content"* link (WCAG SC 2.4.1) enabling non-mouse navigation (W3C, 2018). | Implemented in [src/app/globals.css](../src/app/globals.css#L36-L56). |
| **OKLCH** | A device-independent, perceptually uniform cylindrical color space (`Lightness`, `Chroma`, `Hue`) standardized in **CSS Color Module Level 4** (W3C, 2026). | Used to calibrate the companion 4-hue categorical palette in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md). |
| **Sequential Palette** | A single-hue or analogous color ramp with monotonically ordered lightness used to encode low-to-high quantitative magnitudes (Brewer, 1994; Munzner, 2014). | 5-class blue lightness ramp (`#86B6EF` → `#0D366B`) documented in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) §4. |

---

## 5. Web & Software Engineering Terms

| Term | Definition (with Primary Source In-Text Citation) | Project Context |
|---|---|---|
| **CDN (Content Delivery Network)** | A geographically distributed edge network serving static web assets close to end users for low latency (Vercel, 2026). | Delivers `public/data/` JSON shards globally with zero backend server. |
| **Client-Side Caching & Deduplication** | Storing fetched JSON shards in React state (`seriesCache`, `matrixCache`) while guarding concurrent fetches with in-flight refs so repeat selections resolve instantaneously (React, 2025). | Implemented in [src/components/PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L48-L96). |
| **Hydration** | The client-side process in React/Next.js that attaches interactive event listeners to pre-rendered HTML without re-fetching initial data (Next.js, 2026). | `page.tsx` preloads `meta`, `World`, `USA`, and `DTP3` at build time for instant first render. |
| **`ResizeObserver`** | A standard W3C browser API that notifies JavaScript when an observed element's box dimensions change (W3C, 2020). | [`SimpleChart.tsx`](../src/components/SimpleChart.tsx#L60-L70) restricts `ResizeObserver` to **horizontal width changes only** to prevent Plotly vertical squish during scrolling. |
| **Static JSON Sharding** | Partitioning a normalized dataset into small, pre-built `.json` files keyed by entity or indicator so the browser downloads only the slice currently viewed (Next.js, 2026). | [`scripts/export_data.py`](../scripts/export_data.py) exports `85,257` observations into **`229` JSON shards (`1.62 MB` total)**. |
| **Static Site Generation (SSG / `○ Static`)** | Pre-rendering routes at build time (`npm run build`) into plain static files requiring no live application server or database at runtime (Next.js, 2026). | Verified by `npm run build` (`○ /` Static) for free Vercel Hobby hosting. |
| **SVG (Scalable Vector Graphics)** | A W3C XML-based vector graphics format that renders crisply at any zoom level or print resolution (W3C, 2011). | Enabled on every Plotly chart via `toImageButtonOptions: { format: "svg", scale: 2 }`. |

---

## 6. References

### Public Health & Immunization Primary Sources
- **Our World in Data (OWID). (2026).** *Vaccination* dataset (`lastUpdated: 2026-10-05`; WUENIC 2025 Revision). https://ourworldindata.org/vaccination
- **United Nations, Department of Economic and Social Affairs (UN DESA), Population Division. (2024).** *World Population Prospects 2024, Online Edition*. https://population.un.org/wpp/
- **World Health Organization (WHO). (2012).** *Information Sheet: Observed Rate of Vaccine Reactions — Haemophilus influenzae type b (Hib) Vaccine*. https://cdn.who.int/media/docs/default-source/pvg/global-vaccine-safety/hib-vaccine-rates-information-sheet.pdf
- **World Health Organization (WHO). (2018).** *Rotavirus Vaccine Information Sheet*. https://www.who.int/publications/m/item/rotavirus-vaccine-information-sheet
- **World Health Organization (WHO). (2020).** *Explaining the Immunization Agenda 2030 (IA2030)*. https://www.who.int/teams/immunization-vaccines-and-biologicals/strategies/ia2030/explaining-the-immunization-agenda-2030
- **World Health Organization (WHO). (2024).** *Diarrhoeal disease — Fact sheet*. https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease
- **World Health Organization (WHO). (2025).** *How do vaccines work?* https://www.who.int/news-room/feature-stories/detail/how-do-vaccines-work
- **World Health Organization (WHO). (2026a).** *Global Health Observatory Indicator Metadata Registry: Immunization coverage (WHO/UNICEF estimates of national immunization coverage, WUENIC) [IMR 3451]*. https://www.who.int/data/gho/indicator-metadata-registry/imr-details/3451
- **World Health Organization (WHO). (2026b).** *Immunization coverage — Fact sheet* (15 July 2026). https://www.who.int/news-room/fact-sheets/detail/immunization-coverage
- **World Health Organization (WHO). (2026c).** *Hepatitis B — Fact sheet*. https://www.who.int/news-room/fact-sheets/detail/hepatitis-b
- **World Health Organization (WHO). (2026d).** *Immunization, Vaccines and Biologicals — Measles* (95% two-dose coverage guidance). https://www.who.int/teams/immunization-vaccines-and-biologicals/diseases/measles
- **World Health Organization (WHO). (2026e).** *Measles — Fact sheet*. https://www.who.int/news-room/fact-sheets/detail/measles
- **World Health Organization (WHO). (2026f).** *Rubella — Fact sheet* (15 July 2026). https://www.who.int/news-room/fact-sheets/detail/rubella
- **World Health Organization (WHO). (2026g).** *Global Health Observatory Indicator Metadata Registry: IA2030 IG 2.1 — Number of zero dose children [IMR 7792]*. https://www.who.int/data/gho/indicator-metadata-registry/imr-details/7792
- **World Health Organization Global Health Observatory (WHO GHO). (2026).** *GHO OData API — Country & Regional Taxonomy (`DIMENSION/COUNTRY/DimensionValues`)*. https://ghoapi.azureedge.net/api/DIMENSION/COUNTRY/DimensionValues
- **World Health Organization (WHO) & United Nations Children's Fund (UNICEF). (2018).** *GATHER Compliance: WHO/UNICEF Estimates of National Immunization Coverage (WUENIC)*. https://www.who.int/docs/default-source/immunization/immunization-coverage/gather_checklist.pdf
- **World Health Organization (WHO) & United Nations Children's Fund (UNICEF). (2026a).** *WHO/UNICEF Estimates of National Immunization Coverage (WUENIC), 2025 Revision* (released 15 July 2026). https://immunizationdata.who.int/
- **World Health Organization (WHO) & United Nations Children's Fund (UNICEF). (2026b).** *Poliomyelitis vaccination coverage — WHO Immunization Data Portal*. https://immunizationdata.who.int/global/wiise-detail-page/poliomyelitis-vaccination-coverage
- **World Health Organization (WHO) & United Nations Children's Fund (UNICEF). (2026c).** *Pneumococcal vaccination coverage — WHO Immunization Data Portal*. https://immunizationdata.who.int/global/wiise-detail-page/pneumococcal-vaccination-coverage

### Data Engineering, Visualization, Accessibility & Web Standards
- **Brewer, C. A. (1994).** Color use guidelines for mapping and visualization. In A. M. MacEachren & D. R. F. Taylor (Eds.), *Visualization in Modern Cartography* (pp. 123–147). Pergamon.
- **Cairo, A. (2019).** *How Charts Lie: Getting Smarter about Visual Information*. W. W. Norton & Company.
- **Cleveland, W. S., & McGill, R. (1984).** Graphical perception: Theory, experimentation, and application to the development of graphical methods. *Journal of the American Statistical Association*, 79(387), 531–554.
- **Few, S. (2006).** *Information Dashboard Design: The Effective Visual Communication of Data*. O'Reilly Media.
- **Mackinlay, J. (1986).** Automating the design of graphical presentations of relational information. *ACM Transactions on Graphics*, 5(2), 110–141.
- **Munzner, T. (2014).** *Visualization Analysis and Design*. CRC Press.
- **National Institute of Standards and Technology (NIST). (2015).** *Secure Hash Standard (SHS), FIPS PUB 180-4*. https://csrc.nist.gov/pubs/fips/180-4/upd1/final
- **Next.js (Vercel). (2026).** *Next.js App Router & Static Rendering Documentation*. https://nextjs.org/docs
- **Nielsen, J. (2006).** *Progressive Disclosure*. Nielsen Norman Group. https://www.nngroup.com/articles/progressive-disclosure/
- **React. (2025).** *React Reference Documentation*. https://react.dev/
- **Shneiderman, B. (1996).** The eyes have it: A task by data type taxonomy for information visualizations. *Proceedings of the IEEE Symposium on Visual Languages*, 336–343.
- **Vercel. (2026).** *Vercel Edge Network & Static Hosting Documentation*. https://vercel.com/docs
- **Wickham, H. (2014).** Tidy data. *Journal of Statistical Software*, 59(10), 1–23.
- **World Wide Web Consortium (W3C). (2011).** *Scalable Vector Graphics (SVG) 1.1 (Second Edition)*. https://www.w3.org/TR/SVG11/
- **World Wide Web Consortium (W3C). (2018).** *Web Content Accessibility Guidelines (WCAG) 2.1*. https://www.w3.org/TR/WCAG21/
- **World Wide Web Consortium (W3C). (2020).** *Resize Observer*. https://www.w3.org/TR/resize-observer/
- **World Wide Web Consortium (W3C). (2023).** *Accessible Rich Internet Applications (WAI-ARIA) 1.2*. https://www.w3.org/TR/wai-aria-1.2/
- **World Wide Web Consortium (W3C). (2026).** *CSS Color Module Level 4* (Oklab and OKLCH). https://www.w3.org/TR/css-color-4/

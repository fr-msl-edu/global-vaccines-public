# 01 · Visualization Brief

> **Rubric Alignment:** *Draft a visualization brief that specifies audience, purpose, constraints, deliverables, and success criteria.*

---

## 1. Project Title & Framing

- **Artifact Title:** *How Many Babies Around the World Are Vaccinated? (1980–2025) — Public Edition*
- **Domain:** Global Public Health & Childhood Immunization Surveillance
- **Core Dataset:** WHO/UNICEF Estimates of National Immunization Coverage (WUENIC, 2025 Revision), processed by Our World in Data (`9,473` wide rows × `12` columns = `85,257` standardized long observations across `195` countries and `9` routine vaccines, `1980–2025`).

### Why a Public Edition?

Early prototypes of this dashboard (`fr-msl-edu/data-visual` and `znuluf/v-isualization`) were engineered for public health analysts: multi-tab layouts, a persistent filter sidebar, cohort heatmaps, baseline-year selectors, and raw CSV inspection drawers. While effective for specialists, informal design review revealed high cognitive load for first-time viewers who had to decode clinical acronyms (`DTP3`, `MCV1`, `PCV3`, `RotaC`), manage simultaneous filters, and interpret dense visual encodings.

The **Public Edition** (`fr-msl-edu/global-vaccines-public`) intentionally pivots the visual communication strategy to serve a **general, non-specialist audience** without sacrificing statistical rigor, dataset completeness, or accessibility.

---

## 2. Target Audience

| Tier | Persona | Data Literacy | Primary Need | Key Design Accommodation |
|---|---|---|---|---|
| **Primary** | Everyday readers, parents, high-school & university students, general-interest educators | Beginner to intermediate; unfamiliar with WHO/UNICEF vaccine codes or epidemiological metrics | Understand long-term global progress, check how their own country compares to the world average, and see which regions need the most support | Plain-English vaccine names (`Basic 3-in-1 (DTP)`, `Measles`, `Hepatitis B`), linear 3-section editorial scroll, zero persistent sidebar, one core chart per question, interactive Country vs. World comparison |
| **Secondary** | Course instructors, academic reviewers, and portfolio evaluators | High visualization literacy | Verify adherence to visual encoding theory, data preparation hygiene, WCAG 2.1 AA accessibility, and course dataset size requirements (`≥ 8,000` rows × `≥ 5` columns) | Full `9,473 × 12` (`85,257` long) dataset baked into static JSON shards, strict `0–100%` scale honesty, non-interpolated missing data, complete `docs/` portfolio and manuscript |

---

## 3. Purpose & Analytical Questions

The visualization answers **three sequential human questions**, structured as a calm narrative arc (*Macro → Personal → Global Comparison*):

1. **The Big Picture (`Section 01`):** *How has the share of vaccinated one-year-olds changed worldwide since 1980, how did coverage behave during the 2020–2021 COVID-19 period, and how close is the world to the 90% global goal?*
2. **Personal / Local Lookup (`Section 02`):** *How does a specific country compare against the world average over time and across all 9 routine childhood vaccines?*
3. **Global Equity Snapshot (`Section 03`):** *Which WHO regions and individual countries have reached the 90% target in the latest year, and which countries need the most support?*

---

## 4. Constraints

### 4.1 Course & Dataset Constraints
- **Minimum data scale:** At least `8,000` rows and `5` columns. Satisfied with `9,473` wide rows × `12` columns (`85,257` long observations across `219` entities and `9` antigens).
- **Reproducible preparation:** Data acquisition, cleaning, missingness taxonomy, and JSON sharding must be fully documented and reproducible from raw public sources.

### 4.2 Editorial & Cognitive Constraints
- **Calm, zero-clutter interface:** No sidebar, no multi-tab navigation maze, no multi-axis charts, and no dense 195-row heatmaps.
- **No raw-data/CSV table drawer:** By explicit stakeholder decision, raw-table and CSV download drawers are omitted from the public interface to keep reading flow uncluttered; full data transparency is preserved through source attribution, methodological notes, and the open repository.
- **Plain-English translation:** Medical codes (`DTP3`, `MCV1`, `HepB3`, `Pol3`, `Hib3`, `RCV1`, `PCV3`, `RotaC`, `IPV1`) are always paired with everyday labels and one-sentence explanations.

### 4.3 Integrity & Ethical Constraints
- **Data honesty:** Missing values are never interpolated or imputed (`connectgaps: false` in Plotly; explicit `"Not reported"` / `"No data"` labels in progress bars and country lists).
- **Fixed scales:** Every coverage axis and progress bar uses a fixed `0–100%` domain so visual proportions are never exaggerated by truncated y-axes.
- **Non-causal language:** Analytical commentary avoids asserting causality from observational coverage series (e.g., *"during COVID-19 disruptions"* rather than claiming single-factor causation) and never describes the WUENIC reporting ceiling (`99%`) as "100% / universal" coverage.

### 4.4 Accessibility & Technical Constraints
- **WCAG 2.1 AA compliance:** Text contrast `≥ 4.5:1`, non-text visual indicators `≥ 3:1`, visible keyboard focus rings (`:focus-visible`), semantic landmarks (`header`, `main`, `section`, `footer`), skip-to-content link, and ARIA labels/pressed states on all interactive controls.
- **Color-vision deficiency (CVD) safety:** Single blue accent (`#1C5CAB`) paired with warm neutral inks (`#151513`, `#57554F`, `#6B6A65`); zero reliance on red–amber–green traffic-light encoding.
- **Zero-backend static deployment:** Built with Next.js 16 (App Router) + Plotly.js (`plotly.js-dist-min`) reading static JSON shards from `public/data/`, deployable to Vercel with `npm run build` and zero environment variables or runtime servers.

---

## 5. Deliverables

| Deliverable | Description | Location |
|---|---|---|
| **Interactive Web Artifact** | Production Next.js 16 + Plotly.js web application with 3 guided sections, 229 static JSON shards, and responsive desktop/mobile layout | [src/](../src/), [public/data/](../public/data/) |
| **Data Export Pipeline** | Deterministic script converting standardized v1.1.0 pipeline outputs into compact static JSON shards (`meta.json`, `series/*.json`, `matrix/*.json`) | [scripts/export_data.py](../scripts/export_data.py) |
| **Portfolio Documentation Suite** | Seven focused design & engineering specification documents covering brief, data prep, visual encoding, interaction, annotations, color/palette worksheets, and project plan | `docs/01-*.md` – `docs/07-*.md` |
| **Academic Manuscript** | Publication-style synthesis paper integrating all rubric components, empirical findings, and evaluation | [docs/manuscript.md](./manuscript.md) |
| **Live Deployment Ready** | Public GitHub repository configured for one-click Vercel static hosting | `https://github.com/fr-msl-edu/global-vaccines-public` |

---

## 6. Measurable Success Criteria

| ID | Criterion | Verification Method | Target / Outcome |
|---|---|---|---|
| **SC1 · Comprehension** | A first-time reader can answer all 3 core questions (global 2025 coverage, one country's standing vs. world, and lowest-coverage countries) in under 60 seconds without decoding raw acronyms. | Guided walkthrough & heuristic inspection across all 3 sections | **Met:** Plain-English hero facts, Country vs. World comparison chart, and ranked country rows directly surface all 3 answers. |
| **SC2 · Dataset Compliance** | Artifact is backed by a verified, reproducible dataset meeting `≥ 8,000` rows × `≥ 5` columns with zero silent missing-data interpolation. | Automated pipeline verification + `public/data/` audit | **Met:** `9,473` wide rows × `12` columns (`85,257` long rows), `connectgaps: false`, explicit `"Not reported"` states. |
| **SC3 · Visual Accessibility** | Every foreground/background text pair meets WCAG 2.1 AA (`≥ 4.5:1`), all non-text marks meet `≥ 3:1`, and all views remain legible under protanopia, deuteranopia, tritanopia, and grayscale. | Programmatic WCAG 2.1 luminance audit + CVD check | **Met:** All primary/secondary pairs measure `5.42:1` to `18.28:1` (documented in [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md)). |
| **SC4 · Interaction Reliability** | Every interactive control updates smoothly with zero runtime console errors, zero layout collapse on resize, and fast on-demand shard fetching. | Live Playwright browser verification + `npm run lint` + `npm run build` | **Met:** Zero console errors, static build passes cleanly, `ResizeObserver` width-guard prevents Plotly height squish. |
| **SC5 · Editorial Restraint** | Page maintains a single-column editorial reading rhythm (`max-width: 940px`), max 2 data series per chart, and progressive disclosure (`4` main vaccines + `"5 more vaccines +"`, `12` default country rows + `"Show all"`). | Layout & component inspection (`PublicExplorer.tsx`, `globals.css`) | **Met:** Max 2 traces in every Plotly view; clean progressive disclosure in Sections 1 and 3. |
| **SC6 · Deployment Portability** | Repository deploys cleanly on Vercel static hosting with zero external database or API keys. | `npm run build` static route check (`○ Static`) | **Met:** `/` pre-renders statically (`○ Static`); total JSON shard footprint is `1.62 MB`. |

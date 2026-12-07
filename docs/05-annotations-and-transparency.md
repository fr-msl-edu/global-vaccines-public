# 05 · Annotations & Source Transparency

> **Rubric Alignment:** *Apply annotation techniques to provide context, emphasis, and source transparency in a visualization.*

Annotations transform raw curves and bars into intelligible public-health stories. In `global-vaccines-public`, every annotation is categorized into three deliberate layers — **Context**, **Emphasis**, and **Source Transparency** — and bound directly to live dataset values so copy can never drift out of sync with the underlying data.

---

## 1. Context Annotations (Framing the Numbers)

Context annotations explain *what the reader is looking at* and *what historical conditions surrounded the data*.

| Annotation Element | Location | Visual / Textual Form | Data-Driven Behavior | Implementation |
|---|---|---|---|---|
| **Plain-English Vaccine Explainer** | Section 01, beneath vaccine pills | Bold plain name + one-sentence everyday explanation (e.g., *"Measles (1st dose): First routine shot against measles, one of the most contagious childhood viruses. Health experts recommend 95% with two doses to prevent outbreaks."*) | Updates immediately on vaccine pill click; explicitly notes start year for newer vaccines (`PCV3` since 2008, `RotaC` since 2006, `IPV1` since 2015) and `2024` end year for `Pol3`. | [`VACCINE_COPY`](../src/lib/publicData.ts#L18-L109) |
| **Pandemic Period Shaded Band (`2020–2021`)** | Section 01 Global Trend Chart | Vertical neutral band (`x0: 2019.5`, `x1: 2021.5`, fill `rgba(230,228,220,0.55)`, `layer: "below"`) with bottom caption `"Pandemic years"` | Automatically rendered whenever the active vaccine's series spans `2020–2021`. Uses subtle warm paper tint rather than alarming red shading. | [`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L194-L236) |
| **Three Milestone Takeaway Cards** | Section 01, beneath global chart | 3-column grid: *(1) Where it started*, *(2) Pandemic dip (2019–2021)*, *(3) Where we are in 2025* | Computed dynamically from `worldEarliest`, `world2019`, `world2021`, and `worldLatest`. Gracefully handles antigens that rose during 2019–2021 (e.g., `RotaC` `40% → 49%`) by switching wording from *"dipped"* to *"moved"*. | [`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L572-L603) |
| **Historical Series Year Tag (`(2024)`)** | Section 02, 9-Vaccine Progress List | Subtle muted tag `(2024)` beside `Polio` | Alerts readers that OWID's `Polio (Pol3, historical)` series ends in `2024` rather than silently mislabeling it as `2025`. | [`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L700-L713) |

---

## 2. Emphasis Annotations (Guiding Visual Attention)

Emphasis annotations highlight policy benchmarks, endpoints, and comparisons so readers grasp the key finding in seconds.

| Annotation Element | Location | Visual / Textual Form | Analytical Purpose | Implementation |
|---|---|---|---|---|
| **90% Global Goal Reference Line** | Section 01 (`dash: "dash"`), Section 02 (`dash: "dot"`), Section 03 (`goal-tick` at `left: 90%`) | Horizontal dashed/dotted neutral rule at `y = 90` labeled `"Global goal: 90% of babies"` / `"90% global goal"`; vertical `2px` ink tick on every country progress bar | Anchors every vaccine and country against the WHO Immunization Agenda 2030 (IA2030) `90%` coverage target. | [`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L184-L222), [`#L321-L344`](../src/components/PublicExplorer.tsx#L321-L344), [`#L842`](../src/components/PublicExplorer.tsx#L842) |
| **Direct Endpoint Callout** | Section 01 Global Trend Chart | `10px` blue marker + direct text label (`85% (2025)`) at the final observation | Eliminates eye-travel between curve endpoint and y-axis; readers read the headline value directly off the curve. | [`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L128-L141) |
| **Plain-English Country Verdict Banner** | Section 02, above Country vs. World chart | Soft-blue callout box (`#EEF4FB`) with `4px` `#1C5CAB` left accent border (`role="status"`) | Translates numerical deltas into natural language: *"In 2025, about 94 out of 100 babies in United States received the Basic 3-in-1 (DTP) vaccine — meeting the 90% global goal (9 points above the 85% world average)."* | [`countryVerdict`](../src/components/PublicExplorer.tsx#L427-L450) |
| **World-Average Reference Tick** | Section 02, all 9 vaccine progress bars | `2px` dark ink vertical bar (`#151513`) positioned at `left: wVal%` with tooltip `World average: 85%` | Provides immediate visual benchmark on every single vaccine without adding a second bar per row. | [`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L722-L728) |
| **Active Vaccine Row Highlight** | Section 02, 9-vaccine list | Soft `#F3F2EC` container fill on the currently selected vaccine row | Visually ties Section 02's multi-vaccine overview back to the vaccine chosen in Section 01. | [`PublicExplorer.tsx`](../src/components/PublicExplorer.tsx#L703-L708) |

---

## 3. Source Transparency & Methodological Honesty

Public health visualizations carry civic responsibility. `global-vaccines-public` embeds transparency directly into the interface and accompanying documentation:

### 3.1 Explicit Attribution & Snapshot Provenance
- **Eyebrow header:** `WHO & UNICEF Global Health Data · 1980–2025`
- **Persistent footer citation (driven by `meta.json`):**  
  `Source: WHO & UNICEF (2026); UN WPP (2024), processed by Our World in Data · Snapshot 2026-12-07`
- **Methodological disclosure footer:**  
  *"Estimates are modelled by WHO & UNICEF (WUENIC 2025 revision, 9,473 country-year records across 12 variables / 85,257 observations). Missing values are shown honestly as unreported and never interpolated."*

### 3.2 Editorial Honesty Rules
1. **Non-imputation disclosure:** Section 01 subtitle explicitly tells everyday readers *"Gaps are never filled in or guessed."* Every Plotly trace sets `connectgaps: false` over explicit calendar-year arrays built by `buildHonestLineData()`.
2. **Non-causal discipline:** Data-driven takeaway copy describes temporal co-occurrence rather than claiming single-factor causality (*"During COVID-19 disruptions, global coverage dipped from 86% in 2019 to 81% in 2021"*).
3. **Ceiling honesty (`99%` ≠ `100%`):** No label or verdict describes `99%` coverage as "full" or "universal" immunization, respecting WUENIC's statistical cap.
4. **Verified Primary Policy Citations:** Every clinical or policy benchmark referenced in the documentation and vaccine explainers is anchored to verified primary sources:
   - **WHO Immunization Agenda 2030 (IA2030) 90% Target:** World Health Organization, *Immunization Agenda 2030: A Global Strategy to Leave No One Behind* (`https://www.who.int/teams/immunization-vaccines-and-biologicals/strategies/ia2030`).
   - **Measles 95% Two-Dose Herd-Immunity Guidance:** World Health Organization, *Immunization, Vaccines and Biologicals — Measles* (`https://www.who.int/teams/immunization-vaccines-and-biologicals/diseases/measles`) — explicitly verified against the live WHO primary page.
   - **WUENIC Methodology & 2025 Revision:** WHO/UNICEF Estimates of National Immunization Coverage (`https://immunizationdata.who.int/`), redistributed via Our World in Data (`https://ourworldindata.org/vaccination`).

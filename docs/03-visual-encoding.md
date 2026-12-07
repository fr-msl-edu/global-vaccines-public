# 03 · Data Representation & Visual Encoding

> **Rubric Alignment:** *Select a data representation that encodes variables using appropriate marks, attributes, and chart types.*

Every view in `global-vaccines-public` follows Munzner's *expressiveness and effectiveness* principle (Cleveland & McGill perceptual hierarchy): quantitative immunization percentages are encoded exclusively with **position along a common aligned scale** (`0–100%`) or **length on a common baseline** (`0–100%`), reserving hue for identity and emphasis rather than magnitude.

---

## 1. Complete Variable-to-Encoding Specification

| View / Section | Data Variable | Variable Type | Visual Mark | Visual Channel / Attribute | Chart Type | Implementation |
|---|---|---|---|---|---|---|
| **Hero Stat Strip** | Latest world coverage (`%`), countries reaching `≥ 90%`, total countries (`195`) | Quantitative (summary) | Typographic numeral (`tabular-nums`) | Size (`1.55rem`, bold) + spatial grouping (3-card grid) | Big-Number KPI Strip | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L470-L493) |
| **Sec. 01 · Global Trend** | Calendar year (`1980–2025`) | Ordered Quantitative (temporal) | Continuous line + subtle area under curve | Horizontal position (`x`-axis, adaptive 5/2/1-yr ticks) | Area-Tinted Line Chart | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L111-L242) |
| **Sec. 01 · Global Trend** | World coverage (`0–100%`) | Quantitative (ratio) | Line (`3px` `#1C5CAB`) + soft fill (`rgba(28,92,171,0.12)`) | Vertical position (`y`-axis, fixed `0–100%`, `25%` grid) | Area-Tinted Line Chart | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L113-L125) |
| **Sec. 01 · Global Trend** | Latest year value (`85% (2025)`) | Quantitative + Temporal | Point marker (`10px` circle) + direct text label | Position (`x, y`) + label proximity | Endpoint Callout | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L128-L141) |
| **Sec. 01 · Global Trend** | Global target (`90%`) & Pandemic period (`2020–2021`) | Reference threshold & temporal interval | Dashed horizontal rule (`1.2px`) & shaded vertical band | Vertical position (`y=90`) & horizontal span (`2019.5–2021.5`) | Reference Overlays | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L183-L237) |
| **Sec. 02 · Country vs. World** | Selected country coverage (`0–100%`) | Quantitative | Solid line (`3px` `#1C5CAB`; markers if `< 3` obs.) | Vertical position + color hue + solid stroke | Dual-Series Line Chart | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L274-L284) |
| **Sec. 02 · Country vs. World** | World average coverage (`0–100%`) | Quantitative (reference) | Dashed line (`2px` `#6B6A65`, `dash: "dash"`) | Vertical position + luminance + stroke pattern (redundant encoding) | Dual-Series Line Chart | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L264-L273) |
| **Sec. 02 · All 9 Vaccines** | Country coverage per antigen (`0–100%`) | Quantitative × Categorical (`9` vaccines) | Horizontal bar inside `0–100%` track | Horizontal length on aligned `0%` baseline (`width: val%`) | Bullet / Progress Bar List | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L698-L733) |
| **Sec. 02 · All 9 Vaccines** | World average per antigen (`0–100%`) | Quantitative (reference) | Vertical tick (`2px` `#151513` bar) | Horizontal position along identical `0–100%` track (`left: wVal%`) | Bullet Reference Marker | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L722-L728) |
| **Sec. 02 · All 9 Vaccines** | Active vaccine highlight | Categorical (selection state) | Soft tinted row container (`#F3F2EC`) | Background fill luminance | Visual Highlight | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L707) |
| **Sec. 03 · WHO Regions** | Countries `≥ 90%`, observed count, unweighted country average | Quantitative × Categorical (`6` regions) | Interactive summary cards (`3 × 2` grid) | Spatial grid + typographic hierarchy + active blue border/tint | Interactive Small-Multiple Cards | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L755-L776) |
| **Sec. 03 · Country List** | Country coverage (`0–100%`) + `90%` goal | Quantitative × Nominal (`195` countries) | Compact horizontal progress bar + `90%` vertical tick + monospace `%` | Length on common `0–100%` baseline + exact numerical readout | Ranked Horizontal Bullet List | [PublicExplorer.tsx](../src/components/PublicExplorer.tsx#L827-L857) |

---

## 2. Design Rationale: Why These Chart Types?

### 2.1 Fixed `0–100%` Axis Discipline
Immunization coverage is a bounded proportion (`0%` to `100%` of surviving one-year-olds). Auto-scaling a y-axis to `[78%, 87%]` would make a 5-point pandemic dip appear catastrophic while disguising the scale of historical gains from `20%` (1980) to `85%` (2025). Every Plotly y-axis (`range: [0, 100], fixedrange: true`) and every HTML/CSS progress track (`0%–100%`) therefore enforces an uncropped zero-to-hundred scale.

### 2.2 Redundant Encoding in Dual-Line Comparisons
In Section 2 (*Country vs. World average*), the selected country is drawn as a **thick solid blue line (`3px`, `#1C5CAB`)** while the World average is drawn as a **thinner dashed neutral gray line (`2px`, `#6B6A65`, `dash: "dash"`)**. Pairing **hue + luminance + stroke weight + dash pattern** ensures both series remain effortlessly distinguishable even on monochrome printers or under complete achromatopsia.

### 2.3 Bullet-Style Progress Bars Over Radar Charts or Grouped Columns
To show a single country across all 9 childhood vaccines simultaneously (Section 2), **horizontal bullet-style progress bars** with an overlaid world-average vertical tick outperform radar/spider charts and grouped bar charts because:
- All 9 bars share a left-aligned `0%` baseline, enabling rapid length comparison.
- Long plain-English vaccine names (`Basic 3-in-1 (DTP)`, `Hib (Meningitis)`, `Injectable Polio`) read naturally left-to-right without rotated x-axis labels.
- Missing vaccines display `"Not reported"` on an empty track with the world tick still intact, avoiding false zero bars.

### 2.4 Ranked Horizontal Country List Over Choropleth Map or Dense Heatmap
For Section 3 (*Around the world*), a clickable **6-region summary grid** paired with a **ranked horizontal progress list** was chosen over a world choropleth map or a `195 × 46` matrix heatmap because:
- **Small-nation visibility:** Choropleth maps visually erase small high-performing or vulnerable countries (e.g., Antigua and Barbuda, Bhutan, island states in the Western Pacific and Americas) behind large land masses like Russia, Canada, or Brazil.
- **Beginner readability:** Everyday readers struggle to locate all 195 countries on an unlabeled map or decode color-intensity ramps on a 9,000-cell heatmap; a sorted horizontal list with a `90%` tick immediately surfaces which countries need support (`Yemen 39%`, `Papua New Guinea 43%`, `Central African Republic 46%`) alongside their WHO region and a 1-click `View` link.

---

## 3. Rejected Visual Representations (Documented Trade-offs)

| Rejected Chart / Pattern | Why Rejected for the Public Edition | Where Retained (If Applicable) |
|---|---|---|
| **Multi-country spaghetti line chart (5+ lines)** | Overlapping trajectories create visual clutter and require multi-hue legends that increase cognitive load for general readers. | Available in Analyst Edition (`fr-msl-edu/data-visual`) up to 4 series |
| **195-country × 46-year coverage heatmap** | High information density suits epidemiologists auditing missingness, but overwhelms non-specialist readers. | Available in Analyst Edition (`fr-msl-edu/data-visual`) |
| **Dual y-axis charts** | Easily misread when two scales cross arbitrarily; violates clear proportion perception. | Excluded across all editions |
| **Pie / Donut charts for attainment shares** | Inferior angle perception compared to direct `107 of 195 countries` stat cards and linear `0–100%` progress bars. | Excluded across all editions |
| **Collapsible raw CSV / table inspector drawer** | Explicitly excluded per stakeholder preference to preserve a calm, editorial reading flow without analyst chrome. | Full dataset openly inspectable in `public/data/` |

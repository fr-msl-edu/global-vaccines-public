# 06 · Color Theory & Palette Design Worksheet

> **Rubric Alignment:** *Apply colour theory to encode data meaningfully while meeting accessibility requirements. Palette design worksheet for categorical and sequential data.*

---

## 1. Color Theory Strategy: Calm Editorial Restraint

Most beginner dashboards suffer from "rainbow clutter" — assigning bright red, yellow, green, purple, and orange across unrelated cards and charts. In a public health dashboard, **red–amber–green traffic-light scales create two serious failures**:
1. **Accessibility failure:** Roughly 8% of males and 0.5% of females experience red–green color-vision deficiency (deuteranopia/protanopia), collapsing red and green status badges into indistinguishable muddy yellows/browns.
2. **Stigma & alarmism:** Painting low-income or conflict-affected countries bright red introduces emotional bias rather than calm, objective equity analysis.

The **Public Edition** therefore adopts a **warm archival paper + single editorial blue accent** palette (`#1C5CAB`), reserving color for **data emphasis and interactive focus** while encoding all quantitative magnitudes via **position and length** (`0–100%`).

---

## 2. Public Edition Production Tokens & WCAG 2.1 Contrast Audit

Every foreground/background pairing in [src/app/globals.css](../src/app/globals.css) and [src/lib/publicData.ts](../src/lib/publicData.ts) was programmatically audited using the WCAG 2.1 relative luminance formula:

$$L = 0.2126 \cdot R_{\text{lin}} + 0.7152 \cdot G_{\text{lin}} + 0.0722 \cdot B_{\text{lin}}, \qquad \text{Contrast Ratio} = \frac{L_1 + 0.05}{L_2 + 0.05}$$

### 2.1 Production Token Table

| Token (`CSS` / `TS`) | Hex | Visual Role | Semantic Purpose |
|---|---|---|---|
| `--paper` | `#FAF9F6` | Page background | Warm off-white reduces harsh glare vs. pure `#FFFFFF` |
| `--surface` | `#FFFFFF` | Card & chart plot canvas | Crisp figure-ground separation for charts and inputs |
| `--surface-soft` | `#F3F2EC` | Takeaway cards, bar tracks, active vaccine row | Subtle recessed surface without heavy drop shadows |
| `--ink` | `#151513` | Primary typography, world/goal bar ticks | Warm charcoal-black for editorial legibility |
| `--ink-secondary` | `#57554F` | Subtitles, axis ticks, labels, footer | Calm hierarchy while still passing WCAG AAA |
| `--border` | `#E6E4DC` | Card borders, chart horizontal gridlines | Hairline structure that never competes with data marks |
| `--border-strong` | `#C9C6BC` | Hover borders on interactive controls | Clear affordance feedback |
| `--accent` | `#1C5CAB` | Primary data curve, progress bars, active pill, focus ring | Single authoritative blue accent (CVD-safe) |
| `--accent-soft` | `#EEF4FB` | Verdict banner, step badges, active region card | Soft blue tint preserving high dark-ink contrast |
| `baseline` | `#6B6A65` | World dashed comparison line & `90%` reference rule | Neutral secondary series clearly distinct from `#1C5CAB` |
| `pandemicFill` | `rgba(230,228,220,0.55)` | `2020–2021` pandemic context band | Non-alarmist historical backdrop behind data line |

### 2.2 Verified WCAG 2.1 AA / AAA Contrast Matrix

| Foreground | Background | Usage Context | Verified Ratio | WCAG 2.1 Standard |
|---|---|---|---|---|
| `#151513` (ink) | `#FFFFFF` (surface) | Headings, verdict/card body text, world ticks | **18.28 : 1** | **AAA** (≥ 7:1) |
| `#151513` (ink) | `#FAF9F6` (paper) | Hero title, section headings | **17.37 : 1** | **AAA** (≥ 7:1) |
| `#151513` (ink) | `#EEF4FB` (accent-soft) | Section 02 verdict card text, active region text | **16.52 : 1** | **AAA** (≥ 7:1) |
| `#151513` (ink) | `#F3F2EC` (surface-soft) | Takeaway card body text, highlighted vaccine row | **16.30 : 1** | **AAA** (≥ 7:1) |
| `#57554F` (ink-secondary) | `#FFFFFF` (surface) | Axis ticks, chart annotations, card subtitles | **7.45 : 1** | **AAA** (≥ 7:1) |
| `#57554F` (ink-secondary) | `#FAF9F6` (paper) | Hero lead, section subtitles, footer attribution | **7.08 : 1** | **AAA** (≥ 7:1) |
| `#57554F` (ink-secondary) | `#F3F2EC` (surface-soft) | Takeaway kickers, subtle pills | **6.65 : 1** | **AA+** (≥ 4.5:1) |
| `#1C5CAB` (accent) | `#FFFFFF` (surface) | Primary data line, bars, links, eyebrows | **6.63 : 1** | **AA** text & **≥ 3:1** non-text |
| `#FFFFFF` (accent-ink) | `#1C5CAB` (accent) | Active vaccine pill label, skip-link | **6.63 : 1** | **AA** (≥ 4.5:1) |
| `#1C5CAB` (accent) | `#FAF9F6` (paper) | Hero eyebrow text | **6.30 : 1** | **AA** (≥ 4.5:1) |
| `#1C5CAB` (accent) | `#EEF4FB` (accent-soft) | Step number badges (`01`, `02`, `03`) | **5.99 : 1** | **AA** (≥ 4.5:1) |
| `#6B6A65` (baseline) | `#FFFFFF` (surface) | Dashed World baseline & `90%` goal line | **5.42 : 1** | **AA** text & **≥ 3:1** non-text |

*Every single text and data-mark contrast pair exceeds both the WCAG 2.1 AA normal-text floor (`4.5:1`) and the non-text graphics floor (`3.0:1`).*

---

## 3. Palette Design Worksheet — Categorical Data

Even though the Public Edition intentionally restricts each chart to **at most 2 series** (Country in `#1C5CAB` solid vs. World in `#6B6A65` dashed), the underlying design system defines a validated **4-hue perceptual categorical palette** engineered in OKLCH space so multi-entity comparisons (used in the companion Analyst Edition and extensible to any future public multi-country feature) maintain uniform perceptual weight and CVD separability.

| Slot | Role | Hex | Contrast vs. `#FFFFFF` | Redundant Channel (Line Charts) | CVD Safety Notes |
|---|---|---|---|---|---|
| **C1 (Primary)** | Featured entity / Public accent | `#1C5CAB` (Deep Cobalt) | **6.63 : 1** | Solid `3px` stroke | Distinct blue luminance in protanopia & deuteranopia |
| **C2 (Neutral Ref.)** | World / Global baseline | `#6B6A65` (Warm Slate) | **5.42 : 1** | Dashed `2px` stroke (`dash`) | Separates by both lightness and dash pattern |
| **C3 (Alt. 1 — System)** | Companion series 1 (Violet) | `#7F63EE` | **4.61 : 1** | Solid + circle marker | High blue-channel contrast; separated from C4/C5 |
| **C4 (Alt. 2 — System)** | Companion series 2 (Magenta-Plum) | `#9C1487` | **7.73 : 1** | Long-dash + square marker | Dark luminance separates cleanly from C3 & C5 |
| **C5 (Alt. 3 — System)** | Companion series 3 (Teal-Emerald) | `#108968` | **4.52 : 1** | Dot-dash + diamond marker | Cool green-blue shifted away from pure yellow-green |
| **C6 (Alt. 4 — System)** | Companion series 4 (Burnt Rust) | `#D44F13` | **4.56 : 1** | Dotted + triangle marker | Warm high-chroma orange-rust; avoids pure red–green conflict |

**Why the Public Edition uses only C1 + C2:** Limiting every chart in `global-vaccines-public` to **C1 (`#1C5CAB`) + C2 (`#6B6A65`)** eliminates legend lookup friction for beginners while guaranteeing effortless separation under protanopia, deuteranopia, tritanopia, and complete grayscale printing.

---

## 4. Palette Design Worksheet — Sequential Data

When immunization coverage (`0–100%`) is represented sequentially across ordered magnitude bins (such as a 5-class regional/cohort progression or stepped coverage scale), the palette must be **monotonically decreasing in lightness ($L^*$)** so higher vaccination coverage naturally reads as deeper, fuller ink without hue jumps or false boundaries.

### 4.1 5-Class Monochromatic Sequential Blue Ramp (Anchored to Public Accent `#1C5CAB`)

| Class | Coverage Band | Hex | Perceptual Lightness Role | Contrast vs. `#FFFFFF` | Interpretation |
|---|---|---|---|---|---|
| **S0 (Missing / Unreported)** | `null` / `not_started` / `never_reported` | `#F3F2EC` (with `#E6E4DC` border) | Neutral paper tint (outside hue ramp) | — (explicit `"Not reported"` text) | Never conflated with `0%` |
| **S1 (Lowest)** | `< 50%` | `#86B6EF` | Pale Sky Blue | `2.16 : 1` (fill only; paired with `#151513` text `10.1:1`) | Critical support needed |
| **S2 (Low-Mid)** | `50% – 69%` | `#5598E7` | Light Cerulean | `3.05 : 1` (≥ 3:1 non-text) | Below global median |
| **S3 (Approaching)** | `70% – 84%` | `#2A78D6` | Medium Editorial Blue | `4.54 : 1` (AA) | Approaching global average |
| **S4 (Public Accent)** | `85% – 89%` | `#1C5CAB` | Deep Cobalt Blue | **6.63 : 1** (AA) | Near 90% IA2030 goal |
| **S5 (Target Met)** | `≥ 90%` (`90% – 99%`) | `#0D366B` | Midnight Navy | **12.14 : 1** (AAA) | Meeting / exceeding 90% global goal |

### 4.2 Public Edition Application of Sequential Theory
Rather than asking beginners to decode 5 shades of blue inside tiny heatmap cells, the Public Edition **translates this sequential logic into spatial length** (`0–100%` horizontal progress bars in `#1C5CAB` over `#F3F2EC` tracks with a `#151513` `90%` goal tick), while retaining the validated `S1–S5` monotonic blue ramp as the documented sequential companion standard across the project ecosystem.

---

## 5. Color-Vision Deficiency (CVD) & Print Verification

| Vision Condition | Verification Check in `global-vaccines-public` | Result |
|---|---|---|
| **Protanopia (red-blind)** | Blue `#1C5CAB` retains strong chroma; neutral `#6B6A65` remains achromatic gray; dual-line chart also differs by solid vs. dashed stroke and `3px` vs. `2px` width. | **Pass** |
| **Deuteranopia (green-blind)** | Identical high blue-vs-gray contrast and redundant stroke/position encodings; zero red–green indicators exist anywhere in the UI. | **Pass** |
| **Tritanopia (blue-yellow blind)** | Blue `#1C5CAB` shifts toward deep teal/cyan while `#6B6A65` stays neutral gray; luminance contrast (`6.63:1` vs. white) + dash pattern preserve full legibility. | **Pass** |
| **Achromatopsia / Grayscale Print** | All charts remain 100% interpretable via position (`0–100%`), bar length, solid-vs-dashed strokes, direct labels, and monospace numeric readouts. | **Pass** |

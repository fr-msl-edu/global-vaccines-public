# 07 · Visualization Project Plan

> **Rubric Alignment:** *Develop a visualization project plan that defines tasks, milestones, roles, and evaluation criteria for a final artifact.*

---

## 1. Project Scope & Delivery Strategy

This project plan governs the end-to-end execution of the **Global Childhood Vaccination Coverage (1980–2025) — Public Edition** (`fr-msl-edu/global-vaccines-public`), from raw WHO/UNICEF data acquisition through an accessible, Vercel-ready Next.js web artifact and complete academic portfolio documentation.

---

## 2. Work Breakdown Structure (Tasks & Deliverables)

| Phase | Task ID | Task Description | Output / Deliverable | Status |
|---|---|---|---|---|
| **Phase 1 · Discovery & Brief** | `T1.1` | Define audience personas, analytical questions, constraints, and measurable success criteria; evaluate complexity trade-offs between specialist and general-public designs | [01-visualization-brief.md](./01-visualization-brief.md) | Completed |
| **Phase 2 · Data Preparation** | `T2.1` | Acquire live OWID WUENIC 2025 dataset (`9,473 × 12`) and WHO GHO 195-country regional taxonomy with SHA-256 verification | Verified raw inputs & checksums | Completed |
| | `T2.2` | Audit entity types (`219` entities), bounds (`[0, 99]`), missingness taxonomy (`obs_status` across `85,257` cells), and `Pol3` `2024` historical cutoff | [02-data-preparation.md](./02-data-preparation.md) | Completed |
| | `T2.3` | Transform standardized tables into `229` CDN-ready static JSON shards (`1.62 MB`) via deterministic Python export script | [scripts/export_data.py](../scripts/export_data.py), `public/data/` | Completed |
| **Phase 3 · Visual & Interaction Design** | `T3.1` | Specify variable-to-mark/channel encodings across all 3 narrative sections (`0–100%` fixed axes, bullet progress bars, ranked country rows) | [03-visual-encoding.md](./03-visual-encoding.md) | Completed |
| | `T3.2` | Design calm progressive-disclosure interaction model and draft What/Why/How specification sheet | [04-interaction-spec.md](./04-interaction-spec.md) | Completed |
| | `T3.3` | Design context, emphasis, and source transparency annotation layers; verify primary WHO policy citations | [05-annotations-and-transparency.md](./05-annotations-and-transparency.md) | Completed |
| | `T3.4` | Author WCAG 2.1 AA + CVD-safe color system and categorical/sequential palette worksheets with programmatic contrast verification | [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) | Completed |
| **Phase 4 · Implementation** | `T4.1` | Scaffold Next.js 16 (App Router) + TypeScript + Plotly.js application with `Newsreader`, `Inter`, and `IBM Plex Mono` editorial typography | [src/app/layout.tsx](../src/app/layout.tsx), [src/app/globals.css](../src/app/globals.css) | Completed |
| | `T4.2` | Implement `PublicExplorer.tsx`, `SimpleChart.tsx` (width-guarded `ResizeObserver`, SVG export), and `publicData.ts` (`buildHonestLineData`, plain-English copy) | [src/components/](../src/components/), [src/lib/](../src/lib/) | Completed |
| **Phase 5 · Verification & Documentation** | `T5.1` | Run `npm run lint`, `npm run build` (`○ Static`), and live Playwright visual & interaction checks across Sections 01–03 | Zero lint/build/console errors | Completed |
| | `T5.2` | Publish repository to GitHub (`fr-msl-edu/global-vaccines-public`) ready for zero-config Vercel deployment | Public GitHub repository | Completed |
| | `T5.3` | Author complete `docs/` portfolio suite and submission-ready academic manuscript | [docs/manuscript.md](./manuscript.md), `docs/01–07` | Completed |

---

## 3. Milestones & Gate Criteria

```mermaid
flowchart LR
    M1["M1 · Data & Brief Ready\n(9,473x12 verified, brief signed off)"] --> M2["M2 · Visual & Interaction Spec\n(WCAG AA palette, encoding & I-01..I-10)"]
    M2 --> M3["M3 · Public Artifact Built\n(Next.js + Plotly + 229 JSON shards)"]
    M3 --> M4["M4 · Verified & Documented Release\n(Playwright check, Vercel-ready, Manuscript)"]
```

| Milestone | Target Gate | Exit Verification |
|---|---|---|
| **M1 · Data & Brief Ready** | Verified dataset (`≥ 8,000` rows × `≥ 5` columns), SHA-256 hashes logged, audience & scope finalized | `9,473 × 12` (`85,257` long) verified; `195/195` WHO region mapping confirmed; brief completed |
| **M2 · Visual & Interaction Spec** | Complete encoding table, interaction spec, annotation catalog, and WCAG contrast audit | Every foreground/background pair `≥ 4.5:1`; all 9 vaccines translated to plain English |
| **M3 · Public Artifact Built** | Interactive 3-section Next.js app running locally against static `public/data/` shards | `npm run lint` and `npm run build` succeed (`○ Static`); zero runtime backend dependencies |
| **M4 · Verified & Documented Release** | Live browser audit across desktop & mobile viewports, GitHub push, full `docs/` + academic manuscript | Zero console errors in Playwright check; all rubric items traced in [docs/README.md](./README.md) |

---

## 4. Project Roles & Responsibilities

In an individual academic portfolio project, each role represents a distinct functional hat worn sequentially during development and review (easily mapped to team members in a multi-person studio):

| Role | Core Responsibilities | Key Artifacts Owned |
|---|---|---|
| **Data Engineer / Analyst** | Source acquisition, SHA-256 provenance tracking, missingness auditing (`obs_status`), WHO GHO region reconciliation, and JSON shard generation | [scripts/export_data.py](../scripts/export_data.py), [02-data-preparation.md](./02-data-preparation.md) |
| **Information Designer & Accessibility Lead** | Audience framing, plain-English copywriting, perceptual visual encoding selection, WCAG 2.1 AA contrast validation, CVD safety, and annotation design | [01-visualization-brief.md](./01-visualization-brief.md), [03-visual-encoding.md](./03-visual-encoding.md), [05-annotations-and-transparency.md](./05-annotations-and-transparency.md), [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) |
| **Frontend Visualization Engineer** | Next.js 16 App Router architecture, `PublicExplorer.tsx` state & on-demand shard caching, Plotly `SimpleChart.tsx` stability, and responsive CSS layout | [src/](../src/), [04-interaction-spec.md](./04-interaction-spec.md) |
| **QA Reviewer & Technical Author** | Automated lint/build checks, Playwright end-to-end visual verification, source citation validation, GitHub/Vercel release hygiene, and academic manuscript writing | [docs/manuscript.md](./manuscript.md), [docs/README.md](./README.md) |

---

## 5. Evaluation Criteria (Final Artifact Rubric)

| Dimension | Weight | Evaluation Indicators | Verified Project Evidence |
|---|---|---|---|
| **1. Data Integrity & Preparation** | `20%` | Meets `≥ 8,000 × 5` scale; reproducible pipeline; transparent missingness handling; zero silent interpolation | `9,473 × 12` (`85,257` long); 5-state `obs_status`; `connectgaps: false`; explicit `Pol3` `(2024)` labeling |
| **2. Visual Encoding Effectiveness** | `20%` | Perceptually sound marks/channels; honest `0–100%` scales; clear figure-ground hierarchy; appropriate chart choices for target audience | Position/length encodings on fixed `0–100%` axes; max 2 traces per chart; bullet progress bars over cluttered alternatives |
| **3. Interaction & Usability** | `15%` | Purposeful, responsive controls; clear feedback states; cross-section exploration; low cognitive friction for beginners | 10 specified interactions (`I-01`–`I-10`); progressive disclosure; instant shard caching; 1-click `View` country jump |
| **4. Annotation & Transparency** | `15%` | Context, emphasis, and primary-source citations integrated seamlessly; non-causal, accurate phrasing | Pandemic band, 90% goal lines, endpoint callout, dynamic verdict card, verified WHO citations, footer method disclosure |
| **5. Color Theory & Accessibility** | `15%` | WCAG 2.1 AA/AAA contrast compliance; CVD-safe palette; keyboard navigability; semantic HTML/ARIA | Verified `5.42:1–18.28:1` contrast ratios; single blue accent + neutral ink; `:focus-visible`, skip-link, `aria-pressed` |
| **6. Engineering Quality & Documentation** | `15%` | Clean static production build; reproducible deployment; thorough documentation suite and cohesive manuscript | `npm run lint` & `npm run build` (`○ Static`) pass; Playwright zero-error audit; complete `docs/` & `manuscript.md` |

# Documentation & Academic Manuscript Index

**Project:** Global Childhood Vaccination Coverage (1980–2025) — Public Edition  
**Repository:** [fr-msl-edu/global-vaccines-public](https://github.com/fr-msl-edu/global-vaccines-public)  
**Companion Repositories:**
- Analyst Next.js Edition: [fr-msl-edu/data-visual](https://github.com/fr-msl-edu/data-visual)
- Python / Streamlit Data Pipeline & Analyst Reference: `znuluf/v-isualization`

---

## Course Rubric Traceability Matrix

Every requirement from the course portfolio and final project specification maps directly to a dedicated document in `docs/` and to concrete implementation modules in `src/` and `scripts/`.

| # | Course Requirement | Primary Document | Supporting Code / Artifact |
|---|---|---|---|
| 1 | **Draft a visualization brief** specifying audience, purpose, constraints, deliverables, and success criteria | [01-visualization-brief.md](./01-visualization-brief.md) | [README.md](../README.md), [src/app/layout.tsx](../src/app/layout.tsx) |
| 2 | **Prepare a dataset for visualization** (acquisition, examination, transformation, exploration) — meeting ≥ 8,000 rows × ≥ 5 columns | [02-data-preparation.md](./02-data-preparation.md) | [scripts/export_data.py](../scripts/export_data.py), `public/data/` (229 static JSON shards) |
| 3 | **Select a data representation** encoding variables with appropriate marks, attributes, and chart types | [03-visual-encoding.md](./03-visual-encoding.md) | [src/components/PublicExplorer.tsx](../src/components/PublicExplorer.tsx), [src/components/SimpleChart.tsx](../src/components/SimpleChart.tsx) |
| 4 | **Apply interaction techniques** + **Interaction Specification Sheet (What, Why, How)** | [04-interaction-spec.md](./04-interaction-spec.md) | [src/components/PublicExplorer.tsx](../src/components/PublicExplorer.tsx), [src/components/SimpleChart.tsx](../src/components/SimpleChart.tsx) |
| 5 | **Apply annotation techniques** for context, emphasis, and source transparency | [05-annotations-and-transparency.md](./05-annotations-and-transparency.md) | [src/lib/publicData.ts](../src/lib/publicData.ts), [src/components/PublicExplorer.tsx](../src/components/PublicExplorer.tsx) |
| 6 | **Apply color theory** with WCAG 2.1 AA / CVD accessibility + **Palette Design Worksheet (categorical & sequential)** | [06-color-and-palette-worksheet.md](./06-color-and-palette-worksheet.md) | [src/app/globals.css](../src/app/globals.css), [src/lib/publicData.ts](../src/lib/publicData.ts) |
| 7 | **Develop a visualization project plan** defining tasks, milestones, roles, and evaluation criteria | [07-project-plan.md](./07-project-plan.md) | Repository history, build & visual verification suite |
| 8 | **Implement a complete visualization artifact** + **cohesive academic manuscript** for final portfolio submission | [manuscript.md](./manuscript.md) | Next.js 16 + Plotly.js static application deployed on Vercel |

---

## Dataset Compliance Summary

- **Wide source dataset:** `9,473` country/aggregate-year rows × `12` columns (`Entity`, `Code`, `Year`, plus `9` childhood vaccines) — exceeds the course minimum of `8,000` rows and `5` columns.
- **Standardized long dataset:** `85,257` observations (`9,473 × 9`), spanning `46` years (`1980–2025`), `219` entities (`195` countries mapped to all `6` WHO regions plus `24` regional/global/income aggregates), and `9` routine childhood vaccines.
- **Primary source:** WHO & UNICEF Estimates of National Immunization Coverage (WUENIC), 2025 Revision (released 15 July 2026); UN World Population Prospects (2024), processed by Our World in Data (updated 2026-10-05, snapshot acquired 2026-12-07).

---

## Reading Order

1. Start with **[manuscript.md](./manuscript.md)** for the complete, submission-ready academic paper synthesizing the entire project from brief to evaluation.
2. Consult documents **[01](./01-visualization-brief.md)** through **[07](./07-project-plan.md)** for detailed worksheets, verification tables, contrast calculations, and engineering specifications.
3. Follow **[08-student-diy-guide.md](./08-student-diy-guide.md)** for a full step-by-step tutorial and free student-friendly tech stack guide to build and deploy a similar visualization project from scratch.
4. Reference **[09-glossary.md](./09-glossary.md)** for plain-English definitions of public health, data preparation, visualization, accessibility, and web-engineering terms used throughout the portfolio.

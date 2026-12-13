# Global Childhood Vaccination Coverage (1980–2025) — Public Edition

A calm, beginner-friendly visual guide to global childhood immunization built with **Next.js + Plotly.js** for zero-config deployment on **Vercel**.

Designed for everyday readers and students with plain-English vaccine names, generous whitespace, and three focused sections — while remaining backed by the full WHO/UNICEF WUENIC 2025 dataset (**9,473 country-year rows × 12 columns / 85,257 observations across 195 countries and 9 vaccines**).

## Sections

1. **The Big Picture (1980–2025):** One clean trend chart at a time with plain-English vaccine descriptions, the 90% global goal, and 3 clear takeaway cards.
2. **Look Up Any Country:** Simple country search and quick picks showing a **Country vs. World average** trend line and 0–100% progress bars across all 9 childhood vaccines.
3. **Around the World:** Clickable WHO region summary cards and a clean, searchable country list sorted by *Needs most support*, *Highest coverage*, or *A–Z*.

## Design Principles

- **Accessible by default:** WCAG 2.1 AA contrast, colorblind-safe single blue accent + neutral inks (no red–green traffic lights), and keyboard-navigable controls.
- **Data honesty:** Missing values are never interpolated or guessed (`connectgaps: false`) and every chart uses a fixed 0–100% scale.

## Data Files

- **[`data/raw/`](./data/raw/):** Unmodified source datasets (`global-vaccination-coverage.csv` — `9,473 × 12` wide, `global-vaccination-coverage.metadata.json`, WHO GHO `country_who_region.csv`, and SHA-256 `MANIFEST.json`).
- **[`public/data/`](./public/data/):** The exact same underlying values restructured via [`scripts/export_data.py`](./scripts/export_data.py) into `229` fast-loading static JSON shards (`meta.json`, `219` per-entity `series/*.json`, and `9` per-vaccine `matrix/*.json`, `1.62 MB` total) so the Next.js app runs on Vercel with zero backend or database.
- **Interactive Python Notebook (Google Colab):** [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/fr-msl-edu/global-vaccines-public/blob/main/notebooks/data_preparation_and_export.ipynb) — Run the full 4-stage data preparation, audit, exploration, and JSON sharding pipeline directly in your browser ([`notebooks/data_preparation_and_export.ipynb`](./notebooks/data_preparation_and_export.ipynb)).

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Import `fr-msl-edu/global-vaccines-public` on https://vercel.com/new.
2. Keep the default Next.js build settings (`npm run build`). No environment variables or backend server needed.

## Documentation & Academic Manuscript

Full portfolio documentation and the submission-ready manuscript live in [`docs/`](./docs/README.md):

- **[Academic Manuscript](./docs/manuscript.md)** — Complete synthesis paper covering brief, data preparation, visual encoding, interaction, annotations, color accessibility, architecture, and evaluation.
- **[Documentation Index & Rubric Matrix](./docs/README.md)** — Traceability matrix mapping every course requirement to its document and source module.
- **[01 · Visualization Brief](./docs/01-visualization-brief.md)** — Audience, purpose, constraints, deliverables, and success criteria.
- **[02 · Data Preparation Pipeline](./docs/02-data-preparation.md)** — Acquisition, examination, transformation, and exploration (`9,473 × 12` wide / `85,257` long).
- **[03 · Data Representation & Visual Encoding](./docs/03-visual-encoding.md)** — Variable-to-mark/channel/chart specifications and trade-offs.
- **[04 · Interaction Specification Sheet](./docs/04-interaction-spec.md)** — *What, Why, How* matrix for all 10 prototype interactions.
- **[05 · Annotations & Source Transparency](./docs/05-annotations-and-transparency.md)** — Context, emphasis, non-causal framing, and verified WHO citations.
- **[06 · Color Theory & Palette Design Worksheet](./docs/06-color-and-palette-worksheet.md)** — Verified WCAG 2.1 AA/AAA contrast audit plus categorical & sequential worksheets.
- **[07 · Visualization Project Plan](./docs/07-project-plan.md)** — Tasks, milestones, roles, and evaluation criteria.
- **[08 · Student DIY Build & Tech Stack Guide](./docs/08-student-diy-guide.md)** — Full step-by-step tutorial and free student-friendly tech stacks/services to build and deploy a project like this on your own.
- **[09 · Definition of Terms & Glossary](./docs/09-glossary.md)** — Plain-English definitions of immunization, data preparation, visualization, accessibility, and web-engineering terms.


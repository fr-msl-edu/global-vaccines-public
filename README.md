# Global Childhood Vaccination Coverage (1980–2025) — Public Edition

A calm, beginner-friendly visual guide to global childhood immunization built with **Next.js + Plotly.js** for zero-config deployment on **Vercel**.

Designed for everyday readers and students with plain-English vaccine names, generous whitespace, and three focused sections — while remaining backed by the full WHO/UNICEF WUENIC 2025 dataset (**9,473 country-year rows × 12 columns / 85,257 observations across 195 countries and 9 vaccines**).

## Sections

1. **The Big Picture (1980–2025):** One clean trend chart at a time with plain-English vaccine descriptions, the 90% global goal, and 3 clear takeaway cards.
2. **Look Up Any Country:** Simple country search and quick picks showing a plain-English summary, a **Country vs. World average** trend line, and 0–100% progress bars across all 9 childhood vaccines.
3. **Around the World:** Clickable WHO region summary cards and a clean, searchable country list sorted by *Needs most support*, *Highest coverage*, or *A–Z*.

## Design Principles

- **Accessible by default:** WCAG 2.1 AA contrast, colorblind-safe single blue accent + neutral inks (no red–green traffic lights), and keyboard-navigable controls.
- **Data honesty:** Missing values are never interpolated or guessed (`connectgaps: false`) and every chart uses a fixed 0–100% scale.

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Import `fr-msl-edu/global-vaccines-public` on https://vercel.com/new.
2. Keep the default Next.js build settings (`npm run build`). No environment variables or backend server needed.

# 08 · Student DIY Guide: How to Build & Deploy a Data Visualization Dashboard From Scratch

This step-by-step playbook walks you through recreating a complete, course-ready data visualization project — **from finding a real dataset to deploying a free public website and writing your academic portfolio** — along with a comparison of **free, student-friendly tech stacks and hosting services**.

---

## Part 1 · Choose Your Student-Friendly Tech Stack

Pick the track that matches your current coding comfort and course deadline. Every option below is **free for students** (no credit card required for the core tiers; applying for the [GitHub Student Developer Pack](https://education.github.com/pack) unlocks extra free credits and domains).

### Quick Stack Comparison

| Track | Best For | Data Prep Tool | Visualization Tool | Free Hosting | Coding Needed |
|---|---|---|---|---|---|
| **Track A · Static Web App (Used in This Repo)** | Best polish, fastest load times, zero-sleep web portfolio | Python (`pandas`) | **Next.js (React) + Plotly.js** *(or Observable Plot / ECharts / Recharts)* | **Vercel Hobby** (free, auto-deploys from GitHub) | Intermediate (HTML/CSS/TS + basic Python) |
| **Track B · Python-Only Dashboard** | Data-science students who already know Python and want to skip JS/CSS | Python (`pandas` / `polars`) | **Streamlit** *(or Dash / Panel)* + **Plotly** / **Altair** | **Streamlit Community Cloud** or **Hugging Face Spaces** | Beginner–Intermediate (Python only) |
| **Track C · Lightweight Vanilla / Quarto** | Fastest academic paper + interactive charts in one file | Python or R | **Quarto** (`quarto render`) + Plotly / Observable JS | **GitHub Pages** or **Quarto Pub** (100% free) | Beginner (Markdown + Python/R) |
| **Track D · No-Code / Low-Code BI** | Tight deadlines or non-coding courses | Google Sheets / Excel / OpenRefine | **Tableau Public**, **Looker Studio**, or **Datawrapper** | Built-in free public share links | None |

### Recommended Free Student Services & Tools

- **Code & Version Control:** [GitHub](https://github.com) + [GitHub Student Developer Pack](https://education.github.com/pack) (free Pro, Copilot, free `.me`/`.tech` domain)
- **Editor:** [VS Code](https://code.visualstudio.com/) (free) with Python, Prettier, and ESLint extensions
- **Free Datasets (`≥ 8,000` rows × `≥ 5` columns):**
  - [Our World in Data (OWID) GitHub / Grapher CSVs](https://ourworldindata.org/) — clean country-year tables (health, climate, energy, education)
  - [WHO Global Health Observatory (GHO)](https://www.who.int/data/gho) & [World Bank Open Data](https://data.worldbank.org/)
  - [Kaggle Datasets](https://www.kaggle.com/datasets) & [Data.gov](https://data.gov/)
  - [TidyTuesday](https://github.com/rfordatascience/tidytuesday) — curated real-world datasets with documentation
- **Free Data Cleaning & Exploration:** Python + Jupyter Notebook (local or [Google Colab](https://colab.research.google.com/)), or [OpenRefine](https://openrefine.org/) (visual point-and-click cleaning)
- **Free Color & Accessibility Checkers:**
  - [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) (verify WCAG 2.1 AA `≥ 4.5:1`)
  - [ColorBrewer 2.0](https://colorbrewer2.org/) (colorblind-safe sequential/diverging/qualitative ramps)
  - [Coblis Color Blindness Simulator](https://www.color-blindness.com/coblis-color-blindness-simulator/) or Chrome DevTools → *Rendering → Emulate vision deficiencies*
- **Free Static Hosting:**
  - [Vercel](https://vercel.com) (Next.js / Vite / Astro — instant previews on every GitHub push)
  - [Netlify](https://www.netlify.com) or [Cloudflare Pages](https://pages.cloudflare.com) (unlimited bandwidth on static sites)
  - [GitHub Pages](https://pages.github.com/) (zero setup for HTML, Vite, or Quarto sites)
  - [Streamlit Community Cloud](https://streamlit.io/cloud) (free hosting for Python `app.py` dashboards)

---

## Part 2 · Full Step-by-Step Build Guide (Track A: Python Data Prep + Next.js + Vercel)

Follow these **9 steps** to build a project just like `global-vaccines-public` from scratch.

---

### Step 1 · Draft Your Visualization Brief First (Before Writing Code)

Spend 30 minutes writing a 1-page brief (`docs/01-visualization-brief.md`) answering five questions:
1. **Who is the audience?** (General public/beginners vs. domain experts — *don't mix both in one cluttered screen.*)
2. **What 3 questions should the viewer be able to answer in 60 seconds?**
   - Example: *(1) Global trend over time? (2) How does my country compare? (3) Which countries need the most support?*
3. **What are your course constraints?** (e.g., `≥ 8,000` rows, `≥ 5` columns, WCAG 2.1 AA contrast, free deployment)
4. **What will you intentionally leave OUT?** (e.g., no sidebar, no 3D charts, no red–green traffic lights, max 2 lines per chart)
5. **How will you verify success?** (List 4–6 concrete pass/fail checks.)

---

### Step 2 · Acquire & Lock Your Raw Dataset (`data/raw/`)

1. Create your project folder and keep **unmodified raw files** in `data/raw/` so your work is 100% reproducible:
   ```bash
   mkdir -p my-viz-project/data/raw
   cd my-viz-project
   ```
2. Download your raw CSV (plus any metadata or region-lookup CSV) into `data/raw/`.
3. Record exact provenance (URL, download date, row/column count, and SHA-256 hash):
   ```bash
   sha256sum data/raw/*
   ```
4. **Quick sanity check in Python** to verify you meet course row/column thresholds before investing hours:
   ```bash
   python3 -c "
   import pandas as pd
   df = pd.read_csv('data/raw/global-vaccination-coverage.csv')
   print('Shape (rows, cols):', df.shape)
   print('Columns:', list(df.columns))
   print(df.head(3))
   "
   ```

---

### Step 3 · Examine & Audit Data Quality (Find Traps Early)

Run a short audit script before plotting anything. Always check these **five things**:

```python
import pandas as pd

df = pd.read_csv("data/raw/global-vaccination-coverage.csv")

# 1. Duplicate keys
print("Duplicate (Entity, Year):", df.duplicated(subset=["Entity", "Year"]).sum())

# 2. Numeric bounds (are percentages really 0..100?)
num_cols = df.columns[3:]
print(df[num_cols].agg(["min", "max", "count"]).T)

# 3. Missingness per column
print("Missing %:\n", (df[num_cols].isna().mean() * 100).round(1))

# 4. Mixed entity types (countries vs. World / Continents / Income groups!)
print("Entities without ISO Code (aggregates):", df[df["Code"].isna()]["Entity"].unique()[:15])

# 5. Latest year per column (catches columns that stopped updating early, like Pol3 in 2024!)
for c in num_cols:
    last_yr = df.loc[df[c].notna(), "Year"].max()
    print(f"  {c}: latest year = {last_yr}")
```

**Why this step wins top grades:** Every real dataset has quirks (mixed aggregates, reporting ceilings like `99%`, columns ending a year early, interior gaps). Documenting each quirk and how your UI handles it honestly is what separates an A+ project from a generic chart dump.

---

### Step 4 · Transform & Export Clean Static JSON Shards (`scripts/export_data.py`)

Why restructure a raw CSV into JSON shards for a web app?
- **Never change the numbers** — keep exact values from `data/raw/`.
- Instead of making a user's browser download and parse one giant multi-megabyte CSV, split it into small files under `public/data/`:
  - `public/data/meta.json` — list of entities, indicators, citations, and precomputed summary stats (~50 KB)
  - `public/data/series/<ID>.json` — one small JSON per country (`~5 KB`), fetched only when the user picks that country
  - `public/data/matrix/<METRIC>.json` — one JSON per metric (`~55 KB`) for fast rankings and regional cards

Minimal pattern for a custom Python export script:

```python
import json, pathlib
import pandas as pd

df = pd.read_csv("data/raw/your_dataset.csv")
out = pathlib.Path("public/data")
(out / "series").mkdir(parents=True, exist_ok=True)

# Example: export one tiny JSON file per country
for code, grp in df.dropna(subset=["Code"]).groupby("Code"):
    grp = grp.sort_values("Year")
    payload = {
        "id": code,
        "name": grp["Entity"].iloc[0],
        "years": grp["Year"].astype(int).tolist(),
        # Keep missing values as None (null in JSON) — NEVER fillna(0)!
        "values": [None if pd.isna(v) else float(v) for v in grp["DTP3"]],
    }
    (out / "series" / f"{code}.json").write_text(
        json.dumps(payload, separators=(",", ":")), encoding="utf-8"
    )
```

> **Golden rule of data honesty:** Convert missing values to JSON `null` (never `0` and never linear interpolation), and pass `connectgaps: false` to Plotly so real gaps stay visible.

---

### Step 5 · Design Your Visual Encodings & Accessible Color Palette

Before writing UI components, lock in your design tokens in a single CSS `:root` block:

1. **Pick a calm editorial surface + ONE primary accent color:**
   - Warm paper background (`#FAF9F6`), white card surface (`#FFFFFF`), dark charcoal text (`#151513`), muted secondary text (`#57554F`), and one CVD-safe blue accent (`#1C5CAB`).
   - Avoid red–amber–green traffic-light scales (they fail for ~8% of male viewers and stigmatize low-scoring regions).
2. **Verify WCAG 2.1 AA contrast (`≥ 4.5:1` for text, `≥ 3.0:1` for chart lines/bars):**
   ```python
   def luminance(hex_color: str) -> float:
       h = hex_color.lstrip("#")
       rgb = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
       lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
       return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]

   def contrast(fg: str, bg: str) -> float:
       l1, l2 = sorted([luminance(fg), luminance(bg)], reverse=True)
       return (l1 + 0.05) / (l2 + 0.05)

   print("Blue on white:", round(contrast("#1C5CAB", "#FFFFFF"), 2))  # 6.63 -> PASS AA!
   ```
3. **Choose perceptually accurate chart types:**
   - Trends over time → **Line chart** with fixed `0–100%` y-axis (max 2 series; differentiate the second series with a **dashed line** as well as color).
   - Comparing categories / indicators for one entity → **Horizontal bullet/progress bars** with a vertical benchmark tick.
   - Comparing many countries → **Filterable regional cards + ranked horizontal progress list** (often clearer than a world map where small nations disappear).

---

### Step 6 · Scaffold & Build the Next.js + Plotly Frontend

1. **Scaffold a clean Next.js TypeScript app:**
   ```bash
   npx create-next-app@latest my-viz-app --typescript --app --src-dir --eslint --no-tailwind
   cd my-viz-app
   npm install plotly.js-dist-min
   npm install -D @types/plotly.js-dist-min
   ```
   *(You can also enable Tailwind CSS if you prefer utility classes; plain CSS with custom properties in `src/app/globals.css` keeps bundle size tiny and design tokens crystal clear.)*

2. **Organize your folders cleanly:**
   ```text
   my-viz-app/
   ├── data/raw/                 # Original unmodified CSVs + MANIFEST.json
   ├── scripts/export_data.py    # Reproducible CSV -> static JSON script
   ├── public/data/              # Generated static JSON shards (served by Vercel CDN)
   ├── src/
   │   ├── app/
   │   │   ├── layout.tsx        # Fonts (Newsreader, Inter, IBM Plex Mono) + metadata
   │   │   ├── page.tsx          # Server component: preloads initial JSON at build time
   │   │   └── globals.css       # Calm editorial design tokens & responsive layout
   │   ├── components/
   │   │   ├── SimpleChart.tsx   # Client Plotly wrapper (width-only ResizeObserver, SVG export)
   │   │   └── PublicExplorer.tsx# Your 3-section narrative UI & interactive state
   │   └── lib/
   │       ├── types.ts          # TypeScript interfaces for JSON shards
   │       └── publicData.ts     # Color tokens, plain-English labels, gap-safe helpers
   └── docs/                     # Brief, data prep, specs, palette worksheet, manuscript
   ```

3. **Keep Plotly fast and bug-free in React:**
   - Dynamically `import("plotly.js-dist-min")` inside `useEffect` (Plotly accesses `window`, so never import it on the server).
   - Set an explicit pixel height on the chart wrapper (`style={{ height: "360px" }}`) and only trigger `Plotly.Plots.resize()` when `clientWidth` changes (prevents vertical squish loops while scrolling).
   - Strip noisy analyst buttons from the modebar (`lasso2d`, `select2d`, `pan2d`) and keep a clean `SVG` download button.

4. **Build in 3 calm narrative sections** (no sidebar needed):
   - **Section 01 (Overview):** Metric pills + 1 plain-English explainer sentence + 1 clean global trend chart + 3 dynamic takeaway cards.
   - **Section 02 (Personal Lookup):** Search box + dropdown + 6 quick-pick chips + plain-English verdict banner + 2-line *Country vs. World* chart + horizontal progress bars.
   - **Section 03 (Compare & Explore):** Clickable region cards + searchable/sortable country list (show 12 rows by default + `"Show all"` button) with a 1-click `View` button that jumps to Section 02.

---

### Step 7 · Test Locally (Lint, Production Build & Browser Check)

Before pushing to GitHub, run these three checks:

```bash
# 1. Code & TypeScript check
npm run lint

# 2. Verify static production build succeeds (look for "○ /" Static in output)
npm run build

# 3. Preview the production build locally
npm run start
```

Then open `http://localhost:3000` in Chrome/Edge and inspect:
- **Console tab:** Zero red errors or failed `404` JSON requests.
- **Responsive mobile view (390px width):** Cards stack cleanly into 1 column with no horizontal overflow.
- **Keyboard navigation:** Press `Tab` from the top — verify the Skip-to-Content link appears and every button/input shows a clear blue focus ring.
- **Colorblind simulation:** DevTools → `Cmd/Ctrl + Shift + P` → *"Show Rendering"* → Emulate *Deuteranopia*, *Protanopia*, *Tritanopia*, and *Achromatopsia*.

---

### Step 8 · Push to GitHub & Deploy Free on Vercel (Zero Config)

1. **Create a GitHub repository** (e.g., `my-viz-project`) and push your code:
   ```bash
   git init
   git add .
   git commit -m "feat: initial visualization dashboard with raw data and docs"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Deploy live on Vercel (free Hobby tier):**
   - Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
   - Click **Import** next to your repository.
   - Leave all settings at their defaults (`Framework Preset: Next.js`, `Build Command: npm run build`). No environment variables or database needed!
   - Click **Deploy**. Within ~60 seconds you get a live HTTPS URL (`https://<your-project>.vercel.app`) that auto-updates every time you `git push`.

---

### Step 9 · Write Your Portfolio Documentation & Manuscript (`docs/`)

Treat your `docs/` folder as half the grade. Use the exact modular structure in this repo so instructors can verify every rubric line item in seconds:

1. `docs/README.md` — Rubric traceability table linking each course requirement to its doc and source file.
2. `docs/01-visualization-brief.md` — Audience, purpose, constraints, deliverables, success criteria.
3. `docs/02-data-preparation.md` — Acquisition (with SHA-256), examination, transformation, exploration.
4. `docs/03-visual-encoding.md` — Variable → mark → channel → chart type table + rejected chart trade-offs.
5. `docs/04-interaction-spec.md` — *What / Why / How* table for every interactive control.
6. `docs/05-annotations-and-transparency.md` — Context, emphasis, non-causal phrasing, verified citations.
7. `docs/06-color-and-palette-worksheet.md` — Programmatic WCAG contrast ratios + categorical & sequential worksheets.
8. `docs/07-project-plan.md` — Tasks, milestones, roles, evaluation criteria.
9. `docs/manuscript.md` — One cohesive academic paper synthesizing all sections above with references.

---

## Part 3 · Alternative Fast Track: Python-Only (Streamlit)

If you want to build a similar project using **only Python (zero React/TypeScript)**:

```bash
pip install streamlit pandas plotly
```

1. Keep the exact same `data/raw/` and Python cleaning script (`Steps 1–4`).
2. Put your UI in `app.py` using `st.pills`, `st.selectbox`, `st.plotly_chart(..., use_container_width=True)`, and `st.columns`.
3. Add a `requirements.txt` (`streamlit`, `pandas`, `plotly`).
4. Push to GitHub and deploy free in 2 clicks at [share.streamlit.io](https://share.streamlit.io/).

**Trade-off vs. Next.js + Vercel:** Streamlit is faster to prototype in pure Python, while Next.js + static JSON on Vercel gives you full control over editorial typography, instant cold-start loading (no sleeping server), and a cleaner general-public reading experience.

---

## Quick Pre-Submission Checklist

- [ ] Raw dataset stored unmodified in `data/raw/` with source citation & row/column count (`≥ 8,000 × 5`)
- [ ] Missing data never silently replaced with `0` or interpolated (`connectgaps: false`)
- [ ] Percentage axes fixed at `0–100%` (no misleading cropped axes)
- [ ] Every text/background color pair verified `≥ 4.5:1` (WCAG 2.1 AA) and tested in colorblind emulation
- [ ] Plain-English titles, descriptions, and non-causal wording (*"during"*, *"associated with"*)
- [ ] Live public URL works cleanly on both desktop and phone with zero console errors
- [ ] `README.md`, `docs/`, and `docs/manuscript.md` committed and linked cleanly

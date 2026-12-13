import type { AntigenSeriesData, EntitySeriesPayload, VaccineCopy } from "./types";

/** Calm, WCAG 2.1 AA & CVD-safe editorial color tokens (single blue accent + warm neutrals). */
export const PUBLIC_COLORS = {
  paper: "#FAF9F6",
  surface: "#FFFFFF",
  surfaceSoft: "#F3F2EC",
  ink: "#151513",
  inkSecondary: "#57554F",
  gridline: "#E6E4DC",
  accent: "#1C5CAB", // 6.63:1 contrast on white, colorblind-safe
  accentSoft: "rgba(28, 92, 171, 0.12)",
  baseline: "#6B6A65", // 5.42:1 contrast on white
  pandemicFill: "rgba(230, 228, 220, 0.55)",
};

/** Plain-English names and descriptions so beginners never have to decode medical acronyms. */
export const VACCINE_COPY: VaccineCopy[] = [
  {
    code: "DTP3",
    shortName: "Basic 3-in-1 (DTP)",
    plainName: "Diphtheria, Tetanus & Whooping Cough (DTP3)",
    description:
      "The standard 3-dose infant vaccine used worldwide to measure how well routine child health services reach every baby.",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: true,
  },
  {
    code: "MCV1",
    shortName: "Measles",
    plainName: "Measles (1st dose)",
    description:
      "First routine shot against measles, one of the most contagious childhood viruses. Health experts recommend 95% with two doses to prevent outbreaks.",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: true,
  },
  {
    code: "HepB3",
    shortName: "Hepatitis B",
    plainName: "Hepatitis B (3 doses)",
    description:
      "Protects newborns and infants from chronic hepatitis B, a virus that can cause lifelong liver disease.",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: true,
  },
  {
    code: "Pol3",
    shortName: "Polio",
    plainName: "Polio (3 doses, 1980–2024)",
    description:
      "Three doses of polio vaccine. Global reporting for this historical series runs through 2024.",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: true,
  },
  {
    code: "Hib3",
    shortName: "Hib (Meningitis)",
    plainName: "Haemophilus influenzae type b (Hib3)",
    description:
      "Protects babies against bacterial meningitis and severe pneumonia caused by Hib.",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: false,
  },
  {
    code: "RCV1",
    shortName: "Rubella",
    plainName: "Rubella (1st dose)",
    description:
      "Prevents rubella infection and protects future pregnancies from congenital rubella syndrome.",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: false,
  },
  {
    code: "PCV3",
    shortName: "Pneumonia (PCV)",
    plainName: "Pneumococcal Vaccine (3 doses)",
    description:
      "Protects infants against severe bacterial pneumonia, bloodstream infections, and meningitis (tracked since 2008).",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: false,
  },
  {
    code: "RotaC",
    shortName: "Rotavirus",
    plainName: "Rotavirus (full course)",
    description:
      "Oral vaccine protecting babies against severe diarrheal dehydration (tracked since 2006).",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: false,
  },
  {
    code: "IPV1",
    shortName: "Injectable Polio",
    plainName: "Inactivated Polio Vaccine (1st dose)",
    description:
      "Injectable polio dose added to routine schedules worldwide starting in 2015.",
    goalLabel: "Global goal: 90%",
    goalPct: 90,
    isMain: false,
  },
];

export const VACCINE_BY_CODE: Record<string, VaccineCopy> = Object.fromEntries(
  VACCINE_COPY.map((v) => [v.code, v]),
);

export const FEATURED_COUNTRIES: { id: string; label: string }[] = [
  { id: "USA", label: "United States" },
  { id: "IND", label: "India" },
  { id: "NGA", label: "Nigeria" },
  { id: "BRA", label: "Brazil" },
  { id: "PHL", label: "Philippines" },
  { id: "KEN", label: "Kenya" },
];

/** Plain-English inline hover definitions for key public-health and data terms. */
export const PUBLIC_GLOSSARY: Record<
  string,
  { term: string; definition: string; source: string }
> = {
  wuenic: {
    term: "WHO & UNICEF Estimates (WUENIC)",
    definition:
      "Annual modelled national vaccination estimates published by WHO and UNICEF combining country health records, household surveys, and expert review. National values are capped at 99%.",
    source: "WHO GHO IMR 3451; WHO & UNICEF (2026)",
  },
  globalGoal: {
    term: "90% Global Goal (WHO IA2030)",
    definition:
      "Under the World Health Organization's Immunization Agenda 2030, countries aim to reach at least 90% of infants with essential childhood vaccines.",
    source: "WHO Immunization Agenda 2030 (2020)",
  },
  oneYearOlds: {
    term: "Share of Vaccinated One-Year-Olds",
    definition:
      "The estimated percentage of surviving infants (around age 1) who completed the recommended dose(s) of a vaccine in a given year, always shown on a fixed 0–100% scale.",
    source: "WHO & UNICEF WUENIC (2026)",
  },
  notInterpolated: {
    term: "Unreported Gaps (No Interpolation)",
    definition:
      "When a country has no estimate for a year, we leave an honest break or show 'Not reported' instead of drawing a straight line or guessing missing numbers.",
    source: "Munzner (2014); WUENIC data integrity policy",
  },
  worldAverage: {
    term: "World Average (Population-Weighted)",
    definition:
      "Global coverage across all babies worldwide, weighted by each country's surviving infant population from UN World Population Prospects (2024).",
    source: "WHO & UNICEF (2026); UN DESA WPP (2024)",
  },
  pol3Historical: {
    term: "Historical Polio Series (1980–2024)",
    definition:
      "Our World in Data's 3-dose polio (Pol3) historical series runs through 2024, so 2024 is shown here as the latest available year for Polio.",
    source: "WHO & UNICEF (2026); Our World in Data (2026)",
  },
  whoRegion: {
    term: "WHO Regions (6 Global Groups)",
    definition:
      "The six official geographic regions used by the World Health Organization — Africa, Americas, Eastern Mediterranean, Europe, South-East Asia, and Western Pacific — covering all 195 countries.",
    source: "WHO Global Health Observatory (2026)",
  },
  countryAvg: {
    term: "Unweighted Country Average",
    definition:
      "The simple average across reporting countries in a region where every nation counts equally, keeping smaller countries visible alongside larger ones.",
    source: "Computed from WUENIC (2026) country estimates",
  },
};

export function getLatestPoint(
  series: AntigenSeriesData | undefined,
): { year: number; value: number } | null {
  if (!series) return null;
  for (let i = series.years.length - 1; i >= 0; i--) {
    const val = series.values[i];
    if (val !== null && val !== undefined) {
      return { year: series.years[i], value: val };
    }
  }
  return null;
}

export function getEarliestPoint(
  series: AntigenSeriesData | undefined,
): { year: number; value: number } | null {
  if (!series) return null;
  for (let i = 0; i < series.years.length; i++) {
    const val = series.values[i];
    if (val !== null && val !== undefined) {
      return { year: series.years[i], value: val };
    }
  }
  return null;
}

export function getValueAtYear(
  entity: EntitySeriesPayload | null,
  code: string,
  year: number,
): number | null {
  if (!entity) return null;
  const s = entity.series[code];
  if (!s) return null;
  const idx = s.years.indexOf(year);
  return idx >= 0 ? s.values[idx] : null;
}

/** Build continuous calendar-year arrays without interpolating interior gaps (data honesty). */
export function buildHonestLineData(
  series: AntigenSeriesData | undefined,
): { years: number[]; values: (number | null)[] } {
  if (!series) return { years: [], values: [] };
  const map = new Map<number, number | null>();
  const obsYears: number[] = [];
  for (let i = 0; i < series.years.length; i++) {
    const yr = series.years[i];
    const v = series.values[i];
    map.set(yr, v);
    if (v !== null) obsYears.push(yr);
  }
  if (obsYears.length === 0) return { years: [], values: [] };
  const start = obsYears[0];
  const end = obsYears[obsYears.length - 1];
  const years: number[] = [];
  const values: (number | null)[] = [];
  for (let yr = start; yr <= end; yr++) {
    years.push(yr);
    values.push(map.has(yr) ? (map.get(yr) ?? null) : null);
  }
  return { years, values };
}

export function cleanRegionName(whoRegion: string): string {
  return whoRegion.replace(" (WHO)", "");
}

export function buildCsvDownload(
  headers: string[],
  rows: (string | number | null)[][],
  citation: string,
): string {
  const esc = (v: string | number | null) => {
    if (v === null || v === undefined) return "";
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    `# ${citation}`,
    headers.map(esc).join(","),
    ...rows.map((r) => r.map(esc).join(",")),
  ].join("\n") + "\n";
}

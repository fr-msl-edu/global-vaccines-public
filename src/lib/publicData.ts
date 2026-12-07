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

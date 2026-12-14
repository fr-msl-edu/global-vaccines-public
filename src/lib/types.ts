export interface EntityMeta {
  id: string;
  name: string;
  type: "world" | "country" | "who_region" | "unicef_region" | "income_group" | "owid_continent";
  typeLabel: string;
  whoRegion: string | null;
}

export interface AntigenMeta {
  code: string;
  label: string;
  dose: string;
  isCore: boolean;
  seriesStart: number;
  seriesEnd: number;
}

export interface MetaPayload {
  snapshotDate: string;
  owidLastUpdated: string;
  lastSyncedAt?: string;
  lastSyncedSource?: string;
  citation: string;
  methodNote: string;
  yearMin: number;
  yearMax: number;
  baselineYear: number;
  worldEntityId: string;
  totalCountries: number;
  primaryTarget: number;
  thresholds: number[];
  coreAntigens: string[];
  antigenOrder: string[];
  whoRegions: string[];
  entities: EntityMeta[];
  antigens: AntigenMeta[];
  attainment: Record<string, Record<string, Record<string, [number, number, number]>>>;
}

export interface AntigenSeriesData {
  firstObs: number | null;
  lastObs: number | null;
  neverReported: boolean;
  years: number[];
  values: (number | null)[];
  statuses: string;
}

export interface EntitySeriesPayload {
  id: string;
  name: string;
  type: EntityMeta["type"];
  whoRegion: string | null;
  series: Record<string, AntigenSeriesData>;
}

export interface MatrixCountryRow {
  id: string;
  name: string;
  whoRegion: string;
  neverReported: boolean;
  values: (number | null)[];
  statuses: string;
}

export interface MatrixPayload {
  antigen: string;
  years: number[];
  countries: MatrixCountryRow[];
}

export interface VaccineCopy {
  code: string;
  shortName: string;
  plainName: string;
  description: string;
  citation: string;
  citationId: string;
  color: string;
  colorSoft: string;
  goalLabel: string;
  goalPct: number;
  isMain: boolean;
}

export interface ReferenceEntry {
  id: string;
  key: string;
  apa: string;
  url: string;
}

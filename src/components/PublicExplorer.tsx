"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Data, Layout } from "plotly.js-dist-min";

import {
  buildHonestLineData,
  cleanRegionName,
  getEarliestPoint,
  getLatestPoint,
  getValueAtYear,
  PUBLIC_COLORS,
  PUBLIC_GLOSSARY,
  PUBLIC_REFERENCES,
  VACCINE_BY_CODE,
  VACCINE_COPY,
} from "@/lib/publicData";
import type { EntitySeriesPayload, MatrixPayload, MetaPayload } from "@/lib/types";

import { SimpleChart } from "./SimpleChart";
import { TermTip } from "./TermTip";
import { YearSlider } from "./YearSlider";

interface PublicExplorerProps {
  meta: MetaPayload;
  world: EntitySeriesPayload;
  initialMatrixDtp3: MatrixPayload;
  initialCountry: EntitySeriesPayload;
}

type CountrySort = "needs_support" | "highest" | "alpha";
type ChartColorMode = "single" | "by_vaccine";
type ViewMode = "dashboard" | "story";

const FONT_STACK = "var(--font-sans), Inter, system-ui, -apple-system, sans-serif";

const SHORT_REGION_LABEL: Record<string, string> = {
  Africa: "Africa",
  Americas: "Americas",
  "Eastern Mediterranean": "E. Mediterranean",
  Europe: "Europe",
  "South-East Asia": "SE Asia",
  "Western Pacific": "W. Pacific",
};

export function PublicExplorer({
  meta,
  world,
  initialMatrixDtp3,
  initialCountry,
}: PublicExplorerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("dashboard");
  const [selectedVaccine, setSelectedVaccine] = useState<string>("DTP3");
  const [showMoreVaccines, setShowMoreVaccines] = useState(false);
  const [chartColorMode, setChartColorMode] = useState<ChartColorMode>("single");

  const [selectedCountryId, setSelectedCountryId] = useState<string>(initialCountry.id);
  const [countrySearch, setCountrySearch] = useState("");
  const [regionFilter, setRegionFilter] = useState<string>("ALL");
  const [listSearch, setListSearch] = useState("");
  const [listSort, setListSort] = useState<CountrySort>("needs_support");
  const [showAllStoryCountries, setShowAllStoryCountries] = useState(false);

  const [globalLineYear, setGlobalLineYear] = useState<number>(meta.yearMax);
  const [isPlayingGlobalLine, setIsPlayingGlobalLine] = useState(false);
  const [countryLineYear, setCountryLineYear] = useState<number>(meta.yearMax);
  const [isPlayingCountryLine, setIsPlayingCountryLine] = useState(false);
  const [countryBarYear, setCountryBarYear] = useState<number>(meta.yearMax);
  const [isPlayingCountryBars, setIsPlayingCountryBars] = useState(false);
  const [worldSnapshotYear, setWorldSnapshotYear] = useState<number>(meta.yearMax);
  const [isPlayingWorld, setIsPlayingWorld] = useState(false);

  const [showRefsModal, setShowRefsModal] = useState(false);
  const [highlightedRefId, setHighlightedRefId] = useState<string | null>(null);

  const [seriesCache, setSeriesCache] = useState<Record<string, EntitySeriesPayload>>(() => ({
    [world.id]: world,
    [initialCountry.id]: initialCountry,
  }));
  const [matrixCache, setMatrixCache] = useState<Record<string, MatrixPayload>>(() => ({
    [initialMatrixDtp3.antigen]: initialMatrixDtp3,
  }));

  const inFlightSeries = useRef<Set<string>>(new Set());
  const inFlightMatrix = useRef<Set<string>>(new Set());
  const countryPanelRef = useRef<HTMLElement | null>(null);

  const isDash = viewMode === "dashboard";

  const openRef = (refId?: string) => {
    setShowRefsModal(true);
    setHighlightedRefId(refId ?? null);
    if (refId) {
      window.requestAnimationFrame(() => {
        document.getElementById(refId)?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  };

  useEffect(() => {
    if (!showRefsModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowRefsModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showRefsModal]);

  const countriesOnly = useMemo(
    () =>
      meta.entities
        .filter((e) => e.type === "country")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [meta.entities],
  );

  // Fetch selected country on demand
  const hasCountryLoaded = Object.prototype.hasOwnProperty.call(seriesCache, selectedCountryId);
  const countryData = seriesCache[selectedCountryId] ?? initialCountry;

  useEffect(() => {
    const id = selectedCountryId;
    if (hasCountryLoaded || inFlightSeries.current.has(id)) return;
    inFlightSeries.current.add(id);
    fetch(`/data/series/${encodeURIComponent(id)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<EntitySeriesPayload>) : Promise.reject()))
      .then((payload) => setSeriesCache((prev) => ({ ...prev, [payload.id]: payload })))
      .catch(() => {})
      .finally(() => inFlightSeries.current.delete(id));
  }, [selectedCountryId, hasCountryLoaded]);

  // Fetch selected vaccine's country matrix on demand
  const hasMatrixLoaded = Object.prototype.hasOwnProperty.call(matrixCache, selectedVaccine);
  const activeMatrix = matrixCache[selectedVaccine] ?? initialMatrixDtp3;

  useEffect(() => {
    const code = selectedVaccine;
    if (hasMatrixLoaded || inFlightMatrix.current.has(code)) return;
    inFlightMatrix.current.add(code);
    fetch(`/data/matrix/${encodeURIComponent(code)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<MatrixPayload>) : Promise.reject()))
      .then((payload) => setMatrixCache((prev) => ({ ...prev, [payload.antigen]: payload })))
      .catch(() => {})
      .finally(() => inFlightMatrix.current.delete(code));
  }, [selectedVaccine, hasMatrixLoaded]);

  const vaccineInfo = VACCINE_BY_CODE[selectedVaccine] ?? VACCINE_COPY[0];
  const activeChartColor =
    chartColorMode === "by_vaccine" ? vaccineInfo.color : PUBLIC_COLORS.accent;
  const activeChartSoft =
    chartColorMode === "by_vaccine" ? vaccineInfo.colorSoft : PUBLIC_COLORS.accentSoft;
  const worldSeries = world.series[selectedVaccine];
  const worldLatest = getLatestPoint(worldSeries);
  const worldEarliest = getEarliestPoint(worldSeries);
  const world2019 = getValueAtYear(world, selectedVaccine, 2019);
  const world2021 = getValueAtYear(world, selectedVaccine, 2021);
  const displayYear = worldLatest?.year ?? meta.yearMax;
  const pandemicDelta =
    world2019 !== null && world2021 !== null ? Math.round(world2021 - world2019) : null;

  const attainment =
    meta.attainment[selectedVaccine]?.[String(displayYear)]?.["90"] ?? null;

  // ---------------- Global Trend Line Chart ----------------
  const globalFullLine = useMemo(() => buildHonestLineData(worldSeries), [worldSeries]);
  const globalStartYr = globalFullLine.years[0] ?? meta.yearMin;
  const globalEndYr = globalFullLine.years[globalFullLine.years.length - 1] ?? meta.yearMax;
  const effectiveGlobalYear = Math.min(globalEndYr, Math.max(globalStartYr, globalLineYear));

  useEffect(() => {
    if (!isPlayingGlobalLine) return;
    const timer = window.setInterval(() => {
      setGlobalLineYear((prev) => {
        const clamped = Math.min(globalEndYr, Math.max(globalStartYr, prev));
        if (clamped >= globalEndYr) {
          setIsPlayingGlobalLine(false);
          return globalEndYr;
        }
        return clamped + 1;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlayingGlobalLine, globalStartYr, globalEndYr]);

  const togglePlayGlobalLine = () => {
    if (isPlayingGlobalLine) {
      setIsPlayingGlobalLine(false);
    } else {
      if (effectiveGlobalYear >= globalEndYr) setGlobalLineYear(globalStartYr);
      setIsPlayingGlobalLine(true);
    }
  };

  const globalChart = useMemo(() => {
    const years: number[] = [];
    const values: (number | null)[] = [];
    let visibleLatest: { year: number; value: number } | null = null;
    for (let i = 0; i < globalFullLine.years.length; i++) {
      const yr = globalFullLine.years[i];
      if (yr > effectiveGlobalYear) break;
      const v = globalFullLine.values[i];
      years.push(yr);
      values.push(v);
      if (v !== null) visibleLatest = { year: yr, value: v };
    }

    const nonNullCount = values.filter((v) => v !== null).length;
    const data: Data[] = [
      {
        type: "scatter",
        x: years,
        y: values,
        mode: nonNullCount >= 2 ? "lines" : "markers",
        name: "World average",
        connectgaps: false,
        line: { color: activeChartColor, width: 2.8 },
        marker: { color: activeChartColor, size: 7 },
        fill: "tozeroy",
        fillcolor: activeChartSoft,
        hovertemplate: "<b>%{x}</b><br>World average: <b>%{y:.0f}%</b> of babies<extra></extra>",
      },
    ];

    if (visibleLatest) {
      data.push({
        type: "scatter",
        x: [visibleLatest.year],
        y: [visibleLatest.value],
        mode: "markers+text",
        showlegend: false,
        marker: { color: activeChartColor, size: 9 },
        text: [`  ${Math.round(visibleLatest.value)}%`],
        textposition: "middle right",
        textfont: { size: 12, color: PUBLIC_COLORS.ink },
        hoverinfo: "skip",
      });
    }

    const startYr = globalStartYr;
    const endYr = globalEndYr;
    const span = Math.max(1, endYr - startYr);
    const step = span >= 25 ? 10 : span >= 12 ? 5 : 2;
    const tickvals: number[] = [];
    for (let yr = Math.ceil(startYr / step) * step; yr <= endYr; yr += step) {
      tickvals.push(yr);
    }
    if (tickvals[tickvals.length - 1] !== endYr) tickvals.push(endYr);

    const layout: Partial<Layout> = {
      paper_bgcolor: PUBLIC_COLORS.surface,
      plot_bgcolor: PUBLIC_COLORS.surface,
      font: { family: FONT_STACK, size: 11.5, color: PUBLIC_COLORS.ink },
      showlegend: false,
      hovermode: "x unified",
      hoverlabel: {
        bgcolor: PUBLIC_COLORS.surface,
        bordercolor: PUBLIC_COLORS.gridline,
        font: { family: FONT_STACK, size: 12, color: PUBLIC_COLORS.ink },
      },
      xaxis: {
        range: [startYr - 0.5, endYr + Math.max(4, span * 0.14)],
        fixedrange: true,
        tickmode: "array",
        tickvals,
        showgrid: false,
        zeroline: false,
        linecolor: PUBLIC_COLORS.gridline,
        tickfont: { size: 11, color: PUBLIC_COLORS.inkSecondary },
      },
      yaxis: {
        range: [0, 100],
        fixedrange: true,
        dtick: 25,
        ticksuffix: "%",
        showgrid: true,
        gridcolor: PUBLIC_COLORS.gridline,
        zeroline: false,
        tickfont: { size: 11, color: PUBLIC_COLORS.inkSecondary },
      },
      shapes: [
        {
          type: "line",
          xref: "paper",
          yref: "y",
          x0: 0,
          x1: 1,
          y0: 90,
          y1: 90,
          line: { color: PUBLIC_COLORS.baseline, width: 1.2, dash: "dash" },
        },
        ...(startYr <= 2020 && endYr >= 2021
          ? [
              {
                type: "rect" as const,
                xref: "x" as const,
                yref: "paper" as const,
                x0: 2019.5,
                x1: 2021.5,
                y0: 0,
                y1: 1,
                fillcolor: PUBLIC_COLORS.pandemicFill,
                line: { width: 0 },
                layer: "below" as const,
              },
            ]
          : []),
      ],
      annotations: [
        {
          xref: "paper",
          yref: "y",
          x: 0.01,
          y: 91.5,
          xanchor: "left",
          yanchor: "bottom",
          text: "90% global goal",
          showarrow: false,
          font: { size: 10.5, color: PUBLIC_COLORS.inkSecondary },
        },
        ...(startYr <= 2020 && endYr >= 2021
          ? [
              {
                xref: "x" as const,
                yref: "paper" as const,
                x: 2020.5,
                y: 0.04,
                yanchor: "bottom" as const,
                text: "COVID-19",
                showarrow: false,
                font: { size: 10, color: PUBLIC_COLORS.inkSecondary },
              },
            ]
          : []),
      ],
      margin: { l: 42, r: 12, t: 14, b: 28 },
    };

    return { data, layout };
  }, [
    globalFullLine,
    globalStartYr,
    globalEndYr,
    effectiveGlobalYear,
    activeChartColor,
    activeChartSoft,
  ]);

  // ---------------- Country vs. World Comparison Chart ----------------
  const countryFullLines = useMemo(() => {
    const cLine = buildHonestLineData(countryData.series[selectedVaccine]);
    const wLine = buildHonestLineData(world.series[selectedVaccine]);
    const allYears = [...cLine.years, ...wLine.years];
    const startYr = allYears.length > 0 ? Math.min(...allYears) : meta.yearMin;
    const endYr = allYears.length > 0 ? Math.max(...allYears) : meta.yearMax;
    return { cLine, wLine, startYr, endYr };
  }, [countryData, world, selectedVaccine, meta.yearMin, meta.yearMax]);

  const effectiveCountryLineYear = Math.min(
    countryFullLines.endYr,
    Math.max(countryFullLines.startYr, countryLineYear),
  );

  useEffect(() => {
    if (!isPlayingCountryLine) return;
    const timer = window.setInterval(() => {
      setCountryLineYear((prev) => {
        const clamped = Math.min(
          countryFullLines.endYr,
          Math.max(countryFullLines.startYr, prev),
        );
        if (clamped >= countryFullLines.endYr) {
          setIsPlayingCountryLine(false);
          return countryFullLines.endYr;
        }
        return clamped + 1;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlayingCountryLine, countryFullLines.startYr, countryFullLines.endYr]);

  const togglePlayCountryLine = () => {
    if (isPlayingCountryLine) {
      setIsPlayingCountryLine(false);
    } else {
      if (effectiveCountryLineYear >= countryFullLines.endYr) {
        setCountryLineYear(countryFullLines.startYr);
      }
      setIsPlayingCountryLine(true);
    }
  };

  const countryComparisonChart = useMemo(() => {
    const { cLine, wLine, startYr, endYr } = countryFullLines;
    const sliceUpTo = (line: { years: number[]; values: (number | null)[] }, maxYr: number) => {
      const years: number[] = [];
      const values: (number | null)[] = [];
      for (let i = 0; i < line.years.length; i++) {
        if (line.years[i] > maxYr) break;
        years.push(line.years[i]);
        values.push(line.values[i]);
      }
      return { years, values };
    };

    const wVis = sliceUpTo(wLine, effectiveCountryLineYear);
    const cVis = sliceUpTo(cLine, effectiveCountryLineYear);
    const wNonNull = wVis.values.filter((v) => v !== null).length;
    const cNonNull = cVis.values.filter((v) => v !== null).length;

    const span = Math.max(1, endYr - startYr);
    const step = span >= 25 ? 10 : span >= 12 ? 5 : 2;
    const tickvals: number[] = [];
    for (let yr = Math.ceil(startYr / step) * step; yr <= endYr; yr += step) {
      tickvals.push(yr);
    }
    if (tickvals[tickvals.length - 1] !== endYr) tickvals.push(endYr);

    const data: Data[] = [
      {
        type: "scatter",
        x: wVis.years,
        y: wVis.values,
        mode: wNonNull >= 2 ? "lines" : "markers",
        name: "World average",
        connectgaps: false,
        line: { color: PUBLIC_COLORS.baseline, width: 2, dash: "dash" },
        marker: { color: PUBLIC_COLORS.baseline, size: 6 },
        hovertemplate: "World average: <b>%{y:.0f}%</b><extra></extra>",
      },
      {
        type: "scatter",
        x: cVis.years,
        y: cVis.values,
        mode: cNonNull >= 2 ? "lines" : "markers",
        name: countryData.name,
        connectgaps: false,
        line: { color: activeChartColor, width: 2.8 },
        marker: { color: activeChartColor, size: 7 },
        hovertemplate: `${countryData.name}: <b>%{y:.0f}%</b><extra></extra>`,
      },
    ];

    const layout: Partial<Layout> = {
      paper_bgcolor: PUBLIC_COLORS.surface,
      plot_bgcolor: PUBLIC_COLORS.surface,
      font: { family: FONT_STACK, size: 11.5, color: PUBLIC_COLORS.ink },
      hovermode: "x unified",
      showlegend: true,
      legend: {
        orientation: "h",
        x: 0,
        y: 1.04,
        yanchor: "bottom",
        itemclick: false,
        itemdoubleclick: false,
        font: { size: 11.5, color: PUBLIC_COLORS.ink },
      },
      xaxis: {
        range: [startYr - 0.5, endYr + 1],
        fixedrange: true,
        tickmode: "array",
        tickvals,
        showgrid: false,
        zeroline: false,
        linecolor: PUBLIC_COLORS.gridline,
        tickfont: { size: 11, color: PUBLIC_COLORS.inkSecondary },
      },
      yaxis: {
        range: [0, 100],
        fixedrange: true,
        dtick: 25,
        ticksuffix: "%",
        showgrid: true,
        gridcolor: PUBLIC_COLORS.gridline,
        zeroline: false,
        tickfont: { size: 11, color: PUBLIC_COLORS.inkSecondary },
      },
      shapes: [
        {
          type: "line",
          xref: "paper",
          yref: "y",
          x0: 0,
          x1: 1,
          y0: 90,
          y1: 90,
          line: { color: PUBLIC_COLORS.baseline, width: 1, dash: "dot" },
        },
      ],
      annotations: [
        {
          xref: "paper",
          yref: "y",
          x: 0.99,
          y: 91.5,
          xanchor: "right",
          yanchor: "bottom",
          text: "90% goal",
          showarrow: false,
          font: { size: 10.5, color: PUBLIC_COLORS.inkSecondary },
        },
      ],
      margin: { l: 42, r: 12, t: 30, b: 28 },
    };

    return { data, layout };
  }, [countryFullLines, effectiveCountryLineYear, countryData.name, activeChartColor]);

  // Filtered country dropdown list
  const dropdownCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    const list = q
      ? countriesOnly.filter((c) => c.name.toLowerCase().includes(q))
      : countriesOnly;
    if (!list.some((c) => c.id === selectedCountryId)) {
      const active = countriesOnly.find((c) => c.id === selectedCountryId);
      if (active) return [active, ...list];
    }
    return list;
  }, [countriesOnly, countrySearch, selectedCountryId]);

  // ---------------- Region Summaries & Country Snapshot ----------------
  const activeAntigenMeta = meta.antigens.find((a) => a.code === selectedVaccine);
  const worldSliderMin = activeAntigenMeta?.seriesStart ?? meta.yearMin;
  const worldSliderMax = activeAntigenMeta?.seriesEnd ?? displayYear;
  const effectiveWorldYear = Math.min(worldSliderMax, Math.max(worldSliderMin, worldSnapshotYear));
  const yearIdx = activeMatrix.years.indexOf(effectiveWorldYear);

  useEffect(() => {
    if (!isPlayingCountryBars) return;
    const timer = window.setInterval(() => {
      setCountryBarYear((prev) => {
        if (prev >= meta.yearMax) {
          setIsPlayingCountryBars(false);
          return meta.yearMax;
        }
        return prev + 1;
      });
    }, 350);
    return () => window.clearInterval(timer);
  }, [isPlayingCountryBars, meta.yearMax]);

  useEffect(() => {
    if (!isPlayingWorld) return;
    const timer = window.setInterval(() => {
      setWorldSnapshotYear((prev) => {
        const clamped = Math.min(worldSliderMax, Math.max(worldSliderMin, prev));
        if (clamped >= worldSliderMax) {
          setIsPlayingWorld(false);
          return worldSliderMax;
        }
        return clamped + 1;
      });
    }, 350);
    return () => window.clearInterval(timer);
  }, [isPlayingWorld, worldSliderMin, worldSliderMax]);

  const togglePlayCountryBars = () => {
    if (isPlayingCountryBars) {
      setIsPlayingCountryBars(false);
    } else {
      if (countryBarYear >= meta.yearMax) setCountryBarYear(meta.yearMin);
      setIsPlayingCountryBars(true);
    }
  };

  const togglePlayWorld = () => {
    if (isPlayingWorld) {
      setIsPlayingWorld(false);
    } else {
      if (effectiveWorldYear >= worldSliderMax) setWorldSnapshotYear(worldSliderMin);
      setIsPlayingWorld(true);
    }
  };

  const regionStats = useMemo(() => {
    return meta.whoRegions.map((reg) => {
      const inReg = activeMatrix.countries.filter((c) => c.whoRegion === reg);
      const observed = inReg
        .map((c) => (yearIdx >= 0 ? c.values[yearIdx] : null))
        .filter((v): v is number => v !== null);
      const met90 = observed.filter((v) => v >= 90).length;
      const avg =
        observed.length > 0
          ? Math.round(observed.reduce((a, b) => a + b, 0) / observed.length)
          : null;
      const fullLabel = cleanRegionName(reg);
      return {
        region: reg,
        label: fullLabel,
        shortLabel: SHORT_REGION_LABEL[fullLabel] ?? fullLabel,
        total: inReg.length,
        observed: observed.length,
        met90,
        avg,
      };
    });
  }, [meta.whoRegions, activeMatrix, yearIdx]);

  const rankedCountries = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    const filtered = activeMatrix.countries.filter((c) => {
      if (regionFilter !== "ALL" && c.whoRegion !== regionFilter) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });

    const mapped = filtered.map((c) => ({
      id: c.id,
      name: c.name,
      region: cleanRegionName(c.whoRegion),
      value: yearIdx >= 0 ? c.values[yearIdx] : null,
      neverReported: c.neverReported,
    }));

    return mapped.sort((a, b) => {
      if (a.neverReported !== b.neverReported) return a.neverReported ? 1 : -1;
      if (listSort === "alpha") return a.name.localeCompare(b.name);
      if (a.value === null && b.value === null) return a.name.localeCompare(b.name);
      if (a.value === null) return 1;
      if (b.value === null) return -1;
      if (a.value !== b.value) {
        return listSort === "needs_support" ? a.value - b.value : b.value - a.value;
      }
      return a.name.localeCompare(b.name);
    });
  }, [activeMatrix, regionFilter, listSearch, listSort, yearIdx]);

  const visibleCountries =
    isDash || showAllStoryCountries ? rankedCountries : rankedCountries.slice(0, 12);

  const selectCountry = (countryId: string) => {
    setSelectedCountryId(countryId);
    setCountrySearch("");
    if (!isDash || (typeof window !== "undefined" && window.innerWidth < 1180)) {
      countryPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const mainVaccines = VACCINE_COPY.filter((v) => v.isMain);
  const extraVaccines = VACCINE_COPY.filter((v) => !v.isMain);

  // Reusable toolbar controls (Layout switch + Color switch)
  const topSwitches = (
    <div className="top-switches">
      <div
        className="color-segmented view-switch"
        role="group"
        aria-label="Layout view"
      >
        <button
          type="button"
          className={isDash ? "seg-btn active" : "seg-btn"}
          aria-pressed={isDash}
          title="3-column single-screen desktop dashboard"
          onClick={() => setViewMode("dashboard")}
        >
          <svg viewBox="0 0 14 14" width="13" height="13" aria-hidden="true">
            <rect x="1" y="2" width="3.3" height="10" rx="1" fill="currentColor" />
            <rect x="5.35" y="2" width="3.3" height="10" rx="1" fill="currentColor" />
            <rect x="9.7" y="2" width="3.3" height="10" rx="1" fill="currentColor" />
          </svg>
          <span>Dashboard</span>
        </button>
        <button
          type="button"
          className={!isDash ? "seg-btn active" : "seg-btn"}
          aria-pressed={!isDash}
          title="Spacious vertical editorial reading layout"
          onClick={() => setViewMode("story")}
        >
          <svg viewBox="0 0 14 14" width="13" height="13" aria-hidden="true">
            <rect x="1.5" y="1.8" width="11" height="2.8" rx="1" fill="currentColor" />
            <rect x="1.5" y="5.6" width="11" height="2.8" rx="1" fill="currentColor" />
            <rect x="1.5" y="9.4" width="11" height="2.8" rx="1" fill="currentColor" />
          </svg>
          <span>Story</span>
        </button>
      </div>

      <div className="color-segmented" role="group" aria-label="Chart color style">
        <button
          type="button"
          className={chartColorMode === "single" ? "seg-btn active" : "seg-btn"}
          aria-pressed={chartColorMode === "single"}
          title="Use single Deep Cobalt blue across all charts"
          onClick={() => setChartColorMode("single")}
        >
          <svg viewBox="0 0 14 14" width="13" height="13" aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" fill="#1C5CAB" />
          </svg>
          <span>Single blue</span>
        </button>
        <button
          type="button"
          className={chartColorMode === "by_vaccine" ? "seg-btn active" : "seg-btn"}
          aria-pressed={chartColorMode === "by_vaccine"}
          title="Use a distinct color for each of the 9 vaccines"
          onClick={() => setChartColorMode("by_vaccine")}
        >
          <svg viewBox="0 0 14 14" width="13" height="13" aria-hidden="true">
            <circle cx="4" cy="4" r="2.7" fill="#C2410C" />
            <circle cx="10" cy="4" r="2.7" fill="#C81E3A" />
            <circle cx="4" cy="10" r="2.7" fill="#15803D" />
            <circle cx="10" cy="10" r="2.7" fill="#7C3AED" />
          </svg>
          <span>By vaccine</span>
        </button>
      </div>
    </div>
  );

  // Reusable vaccine pill selector
  const vaccinePicker = (
    <div className="dash-filter-bar" role="group" aria-label="Choose a vaccine">
      <div className="pill-row">
        {mainVaccines.map((v) => (
          <button
            key={v.code}
            type="button"
            id={`vax-${v.code}`}
            aria-pressed={selectedVaccine === v.code}
            className={selectedVaccine === v.code ? "pill active" : "pill"}
            onClick={() => setSelectedVaccine(v.code)}
          >
            {chartColorMode === "by_vaccine" && (
              <span
                className="vax-dot"
                style={{ backgroundColor: v.color }}
                aria-hidden="true"
              />
            )}
            {v.shortName}
          </button>
        ))}
        <button
          type="button"
          className="pill subtle"
          aria-expanded={showMoreVaccines}
          onClick={() => setShowMoreVaccines((s) => !s)}
        >
          {showMoreVaccines ? "Fewer −" : "+ 5 more"}
        </button>
      </div>

      {showMoreVaccines && (
        <div className="pill-row secondary-pills">
          {extraVaccines.map((v) => (
            <button
              key={v.code}
              type="button"
              id={`vax-${v.code}`}
              aria-pressed={selectedVaccine === v.code}
              className={selectedVaccine === v.code ? "pill active" : "pill"}
              onClick={() => setSelectedVaccine(v.code)}
            >
              {chartColorMode === "by_vaccine" && (
                <span
                  className="vax-dot"
                  style={{ backgroundColor: v.color }}
                  aria-hidden="true"
                />
              )}
              {v.shortName}
            </button>
          ))}
        </div>
      )}

      <p className="vaccine-explainer">
        <strong>{vaccineInfo.plainName}:</strong> {vaccineInfo.description}{" "}
        <button
          type="button"
          className="cite-link"
          onClick={() => openRef(vaccineInfo.citationId)}
        >
          ({vaccineInfo.citation})
        </button>
      </p>
    </div>
  );

  return (
    <div className={isDash ? "app-shell mode-dashboard" : "app-shell mode-story"}>
      <a className="skip-link" href="#dashboard-main">
        Skip to content
      </a>

      {/* =================================================================
          HEADER (Compact Dashboard Bar OR Spacious Editorial Story Hero)
          ================================================================= */}
      {isDash ? (
        <header className="dash-header">
          <div className="dash-title-group">
            <div className="dash-title-row">
              <h1 className="dash-title">Global Childhood Vaccination Coverage</h1>
              <span className="dash-badge">1980–2025</span>
            </div>
            <p className="dash-subtitle">
              <TermTip {...PUBLIC_GLOSSARY.wuenic}>WHO &amp; UNICEF</TermTip> immunization estimates
              across 195 countries &amp; 9 routine vaccines
            </p>
          </div>

          <div className="dash-header-right">
            <div className="kpi-strip" aria-label="Headline global indicators">
              <div className="kpi-pill">
                <span className="kpi-val">
                  {worldLatest ? `${Math.round(worldLatest.value)}%` : "—"}
                </span>
                <span className="kpi-lbl">World ({displayYear})</span>
              </div>
              <div className="kpi-pill">
                <span className="kpi-val">
                  {attainment ? `${attainment[0]}/${attainment[1]}` : "—"}
                </span>
                <span className="kpi-lbl">
                  <TermTip {...PUBLIC_GLOSSARY.globalGoal}>≥ 90% goal</TermTip>
                </span>
              </div>
              <div className="kpi-pill">
                <span className="kpi-val">
                  {pandemicDelta !== null
                    ? `${pandemicDelta > 0 ? "+" : ""}${pandemicDelta} pts`
                    : worldEarliest
                      ? `${Math.round(worldEarliest.value)}%`
                      : "—"}
                </span>
                <span className="kpi-lbl">
                  {pandemicDelta !== null ? "2019–2021" : `Start (${worldEarliest?.year})`}
                </span>
              </div>
            </div>

            {topSwitches}
          </div>
        </header>
      ) : (
        <header className="story-hero">
          <div className="hero-top-row">
            <p className="eyebrow">
              <TermTip {...PUBLIC_GLOSSARY.wuenic}>WHO &amp; UNICEF</TermTip> Global Health Data ·
              1980–2025
            </p>
            {topSwitches}
          </div>
          <h1 className="hero-title">How Many Babies Around the World Are Vaccinated?</h1>
          <p className="hero-lead">
            A clear look at 45 years of childhood immunization across 195 countries — where coverage
            has grown, how rates shifted during the pandemic, and how each country compares.
          </p>
          <div className="hero-stats" aria-label="Key global facts">
            <div className="stat-box">
              <span className="stat-num">
                {worldLatest ? `${Math.round(worldLatest.value)} in 100` : "—"}
              </span>
              <span className="stat-desc">
                babies worldwide received {vaccineInfo.shortName} in {displayYear}
              </span>
            </div>
            <div className="stat-box">
              <span className="stat-num">
                {attainment ? `${attainment[0]} of ${attainment[1]}` : "—"}
              </span>
              <span className="stat-desc">
                countries reached the{" "}
                <TermTip {...PUBLIC_GLOSSARY.globalGoal}>90% global goal</TermTip> in {displayYear}
              </span>
            </div>
            <div className="stat-box">
              <span className="stat-num">195 countries</span>
              <span className="stat-desc">tracked across 9 routine vaccines since 1980</span>
            </div>
          </div>
        </header>
      )}

      {/* Global Vaccine Filter Bar (shown in both modes) */}
      {vaccinePicker}

      {/* =================================================================
          MAIN CONTENT:
          - Dashboard mode (>= 1180px): 3-Column Horizontal (01 | 02 | 03)
          - Story mode (or < 1180px): Spacious Vertical Editorial Stack
          ================================================================= */}
      <main id="dashboard-main" className={isDash ? "dash-3col" : "story-flow"}>
        {/* ============================================================
            COLUMN / SECTION 01: THE BIG PICTURE
            ============================================================ */}
        <section className="panel-col col-1" aria-labelledby="sec-01-title">
          <div className="panel-head">
            <div className="panel-title-wrap">
              <span className="step-num">01</span>
              <h2 id="sec-01-title" className="panel-title">
                {isDash ? "Global trend" : "The big picture over time"}
              </h2>
            </div>
            <span className="panel-meta">
              <TermTip {...PUBLIC_GLOSSARY.oneYearOlds}>One-year-olds</TermTip> ·{" "}
              <TermTip {...PUBLIC_GLOSSARY.notInterpolated}>Uninterpolated</TermTip>
            </span>
          </div>

          <div className="panel-chart-wrap">
            <SimpleChart
              data={globalChart.data}
              layout={globalChart.layout}
              ariaLabel={`Global vaccination coverage trend for ${vaccineInfo.shortName}`}
              height={isDash ? 250 : 350}
              fillParent={isDash}
            />
          </div>

          <YearSlider
            id="global-line-year"
            min={globalStartYr}
            max={globalEndYr}
            value={effectiveGlobalYear}
            isPlaying={isPlayingGlobalLine}
            onTogglePlay={togglePlayGlobalLine}
            onChange={(yr) => {
              setIsPlayingGlobalLine(false);
              setGlobalLineYear(yr);
            }}
            onReset={() => {
              setIsPlayingGlobalLine(false);
              setGlobalLineYear(globalEndYr);
            }}
            playLabel="Play global trend animation over time"
            pauseLabel="Pause global trend animation"
            sliderLabel="Scrub global vaccination trend up to selected year"
          />

          <div className={isDash ? "takeaway-stack" : "takeaway-grid"}>
            <div className="takeaway-card">
              <span className="takeaway-kicker">Where it started</span>
              <p className="takeaway-text">
                {worldEarliest
                  ? `In ${worldEarliest.year}, ${Math.round(worldEarliest.value)}% of babies received ${vaccineInfo.shortName} worldwide.`
                  : "Global tracking began in 1980."}
              </p>
            </div>
            <div className="takeaway-card">
              <span className="takeaway-kicker">Pandemic period (2019–2021)</span>
              <p className="takeaway-text">
                {world2019 !== null && world2021 !== null
                  ? world2021 < world2019
                    ? `During COVID-19 disruptions, global coverage dipped from ${Math.round(world2019)}% to ${Math.round(world2021)}%.`
                    : `Global coverage moved from ${Math.round(world2019)}% in 2019 to ${Math.round(world2021)}% in 2021.`
                  : "Series started later or did not cover both years."}
              </p>
            </div>
            <div className="takeaway-card">
              <span className="takeaway-kicker">Latest ({displayYear})</span>
              <p className="takeaway-text">
                {worldLatest
                  ? `${Math.round(worldLatest.value)}% of babies reached globally — ${
                      Math.round(worldLatest.value) >= 90
                        ? "meeting the 90% goal."
                        : `${90 - Math.round(worldLatest.value)} points short of the 90% goal.`
                    }`
                  : "No recent global estimate available."}
              </p>
            </div>
          </div>
        </section>

        {/* ============================================================
            COLUMN / SECTION 02: COUNTRY LOOKUP (TREND + ALL 9 VACCINES)
            ============================================================ */}
        <section
          ref={countryPanelRef}
          className="panel-col col-2"
          aria-labelledby="sec-02-title"
        >
          <div className="panel-head">
            <div className="panel-title-wrap">
              <span className="step-num">02</span>
              <h2 id="sec-02-title" className="panel-title">
                {isDash ? `${countryData.name} vs. World` : "Look up any country"}
              </h2>
            </div>
            <span className="panel-meta">
              vs. <TermTip {...PUBLIC_GLOSSARY.worldAverage}>world average</TermTip>
            </span>
          </div>

          {/* Clean Country Search & Dropdown (No cluttered quick-pick chips) */}
          <div className="country-inputs">
            <input
              id="country-search-input"
              type="search"
              className="clean-input"
              placeholder="Search 195 countries…"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              aria-label="Search countries"
            />
            <select
              id="country-select"
              className="clean-select"
              value={selectedCountryId}
              onChange={(e) => setSelectedCountryId(e.target.value)}
              aria-label="Select a country"
            >
              {dropdownCountries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="panel-chart-wrap country-chart-wrap">
            <SimpleChart
              data={countryComparisonChart.data}
              layout={countryComparisonChart.layout}
              ariaLabel={`${countryData.name} compared to World average for ${vaccineInfo.shortName}`}
              height={isDash ? 210 : 330}
              fillParent={isDash}
            />
          </div>

          <YearSlider
            id="country-line-year"
            min={countryFullLines.startYr}
            max={countryFullLines.endYr}
            value={effectiveCountryLineYear}
            isPlaying={isPlayingCountryLine}
            onTogglePlay={togglePlayCountryLine}
            onChange={(yr) => {
              setIsPlayingCountryLine(false);
              setCountryLineYear(yr);
            }}
            onReset={() => {
              setIsPlayingCountryLine(false);
              setCountryLineYear(countryFullLines.endYr);
            }}
            playLabel={`Play ${countryData.name} vs. World animation over time`}
            pauseLabel={`Pause ${countryData.name} vs. World animation`}
            sliderLabel={`Scrub ${countryData.name} vs. World trend up to selected year`}
          />

          <div className="subpanel-divider">
            <h3 className="subpanel-title">
              All 9 vaccines in {countryData.name} ({countryBarYear})
            </h3>
            <span className="panel-meta">Tick = world avg</span>
          </div>

          <div className="progress-list compact-bars">
            {VACCINE_COPY.map((v) => {
              const pol3Fallback = v.code === "Pol3" && countryBarYear > 2024;
              const yr = pol3Fallback ? 2024 : countryBarYear;
              const val = getValueAtYear(countryData, v.code, yr);
              const wVal = getValueAtYear(world, v.code, yr);
              const isSelected = v.code === selectedVaccine;
              return (
                <div
                  key={v.code}
                  className={isSelected ? "progress-row highlight" : "progress-row"}
                >
                  <span className="progress-name">
                    {v.shortName}
                    {pol3Fallback && (
                      <span className="muted-tag">
                        {" "}
                        <TermTip {...PUBLIC_GLOSSARY.pol3Historical}>(2024)</TermTip>
                      </span>
                    )}
                  </span>
                  <div className="bar-track" aria-hidden="true">
                    {val !== null && (
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.min(100, val)}%`,
                          backgroundColor:
                            chartColorMode === "by_vaccine" ? v.color : PUBLIC_COLORS.accent,
                        }}
                      />
                    )}
                    {wVal !== null && (
                      <div
                        className="world-tick"
                        style={{ left: `${Math.min(100, wVal)}%` }}
                        title={`World average (${yr}): ${Math.round(wVal)}%`}
                      />
                    )}
                  </div>
                  <span className="progress-val">
                    {val !== null ? `${Math.round(val)}%` : "N/A"}
                  </span>
                </div>
              );
            })}
          </div>

          <YearSlider
            id="country-bar-year"
            min={meta.yearMin}
            max={meta.yearMax}
            value={countryBarYear}
            isPlaying={isPlayingCountryBars}
            onTogglePlay={togglePlayCountryBars}
            onChange={(yr) => {
              setIsPlayingCountryBars(false);
              setCountryBarYear(yr);
            }}
            onReset={() => {
              setIsPlayingCountryBars(false);
              setCountryBarYear(meta.yearMax);
            }}
            playLabel="Play year animation for 9 vaccines"
            pauseLabel="Pause year animation for 9 vaccines"
            sliderLabel="Select year for all 9 childhood vaccines"
          />
        </section>

        {/* ============================================================
            COLUMN / SECTION 03: AROUND THE WORLD
            ============================================================ */}
        <section className="panel-col col-3" aria-labelledby="sec-03-title">
          <div className="panel-head">
            <div className="panel-title-wrap">
              <span className="step-num">03</span>
              <h2 id="sec-03-title" className="panel-title">
                Around the world ({effectiveWorldYear})
              </h2>
            </div>
            <span className="panel-meta">
              <TermTip {...PUBLIC_GLOSSARY.whoRegion}>WHO regions</TermTip>
              {regionFilter !== "ALL" && (
                <>
                  {" · "}
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => setRegionFilter("ALL")}
                  >
                    All
                  </button>
                </>
              )}
            </span>
          </div>

          <div className={isDash ? "region-grid dash-regions" : "region-grid story-regions"}>
            {regionStats.map((rs) => {
              const active = regionFilter === rs.region;
              return (
                <button
                  key={rs.region}
                  type="button"
                  aria-pressed={active}
                  title={`${rs.label}: ${rs.met90} of ${rs.observed} countries ≥ 90% (country avg ${rs.avg ?? "—"}%)`}
                  className={active ? "region-card active" : "region-card"}
                  onClick={() => setRegionFilter(active ? "ALL" : rs.region)}
                >
                  <span className="region-name">{isDash ? rs.shortLabel : rs.label}</span>
                  <span className="region-stat">
                    {rs.met90}/{rs.observed} ≥ 90% ·{" "}
                    <span className="region-avg">{rs.avg !== null ? `${rs.avg}%` : "—"}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="list-toolbar">
            <input
              id="snapshot-search"
              type="search"
              className="clean-input"
              placeholder={`Filter ${rankedCountries.length} countries…`}
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              aria-label="Filter country list"
            />
            <div className="sort-pills" role="group" aria-label="Sort countries">
              {(
                [
                  ["needs_support", "Lowest"],
                  ["highest", "Highest"],
                  ["alpha", "A–Z"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={listSort === key}
                  className={listSort === key ? "chip active" : "chip"}
                  onClick={() => setListSort(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className={isDash ? "country-rows-scroll" : "country-rows-story"}>
            {visibleCountries.map((c) => {
              const isSelectedCountry = c.id === selectedCountryId;
              return (
                <div
                  key={c.id}
                  className={isSelectedCountry ? "country-row selected" : "country-row"}
                >
                  <div className="country-row-info">
                    <span className="country-row-name">{c.name}</span>
                    <span className="country-row-region">{c.region}</span>
                  </div>
                  <div className="country-row-bar">
                    <div className="bar-track compact" aria-hidden="true">
                      {c.value !== null && (
                        <div
                          className="bar-fill"
                          style={{
                            width: `${Math.min(100, c.value)}%`,
                            backgroundColor: activeChartColor,
                          }}
                        />
                      )}
                      <div className="goal-tick" style={{ left: "90%" }} title="90% global goal" />
                    </div>
                    <span className="country-row-pct">
                      {c.value !== null ? `${Math.round(c.value)}%` : "N/A"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={isSelectedCountry ? "inspect-btn active" : "inspect-btn"}
                    onClick={() => selectCountry(c.id)}
                  >
                    View
                  </button>
                </div>
              );
            })}
          </div>

          {!isDash && rankedCountries.length > 12 && (
            <div className="show-more-wrap">
              <button
                type="button"
                className="pill subtle"
                onClick={() => setShowAllStoryCountries((v) => !v)}
              >
                {showAllStoryCountries
                  ? "Show fewer countries"
                  : `Show all ${rankedCountries.length} countries`}
              </button>
            </div>
          )}

          <YearSlider
            id="world-snapshot-year"
            min={worldSliderMin}
            max={worldSliderMax}
            value={effectiveWorldYear}
            isPlaying={isPlayingWorld}
            onTogglePlay={togglePlayWorld}
            onChange={(yr) => {
              setIsPlayingWorld(false);
              setWorldSnapshotYear(yr);
            }}
            onReset={() => {
              setIsPlayingWorld(false);
              setWorldSnapshotYear(worldSliderMax);
            }}
            playLabel="Play regional and country year animation"
            pauseLabel="Pause regional and country year animation"
            sliderLabel="Select year for regional and country snapshot"
          />
        </section>
      </main>

      {/* =================================================================
          CLEAN ATTRIBUTION FOOTER
          ================================================================= */}
      <footer className="dash-footer">
        <p className="dash-footer-copy">
          Source: WHO &amp; UNICEF (2026); UN WPP (2024), processed by Our World in Data · Data
          released July 15, 2026 (OWID updated Oct 5, 2026) ·{" "}
          <TermTip {...PUBLIC_GLOSSARY.wuenic}>WUENIC 2025</TermTip> (9,473 × 12 / 85,257 obs.)
        </p>
        <button
          type="button"
          className="text-btn refs-toggle"
          onClick={() => openRef()}
        >
          Sources &amp; references ({PUBLIC_REFERENCES.length})
        </button>
      </footer>

      {/* =================================================================
          SOURCES & REFERENCES MODAL
          ================================================================= */}
      {showRefsModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setShowRefsModal(false)}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="refs-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h2 id="refs-modal-title" className="modal-title">
                Primary Sources &amp; References ({PUBLIC_REFERENCES.length})
              </h2>
              <button
                type="button"
                className="modal-close"
                aria-label="Close sources and references"
                onClick={() => setShowRefsModal(false)}
              >
                ✕
              </button>
            </div>
            <p className="modal-note">
              Estimates are modelled by WHO &amp; UNICEF (WUENIC 2025 revision, released July 15,
              2026; 9,473 country-year records across 12 variables / 85,257 observations). Missing
              values are shown honestly as unreported and never interpolated.
            </p>
            <ol className="refs-list">
              {PUBLIC_REFERENCES.map((r) => (
                <li
                  key={r.id}
                  id={r.id}
                  className={highlightedRefId === r.id ? "ref-item highlighted" : "ref-item"}
                >
                  <span className="ref-key">[{r.key}]</span> {r.apa}{" "}
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ref-url"
                  >
                    Official source ↗
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

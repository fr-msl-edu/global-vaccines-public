"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Data, Layout } from "plotly.js-dist-min";

import {
  buildHonestLineData,
  cleanRegionName,
  FEATURED_COUNTRIES,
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

interface PublicExplorerProps {
  meta: MetaPayload;
  world: EntitySeriesPayload;
  initialMatrixDtp3: MatrixPayload;
  initialCountry: EntitySeriesPayload;
}

type CountrySort = "needs_support" | "highest" | "alpha";

const FONT_STACK = "var(--font-sans), Inter, system-ui, -apple-system, sans-serif";

export function PublicExplorer({
  meta,
  world,
  initialMatrixDtp3,
  initialCountry,
}: PublicExplorerProps) {
  const [selectedVaccine, setSelectedVaccine] = useState<string>("DTP3");
  const [showMoreVaccines, setShowMoreVaccines] = useState(false);

  const [selectedCountryId, setSelectedCountryId] = useState<string>(initialCountry.id);
  const [countrySearch, setCountrySearch] = useState("");
  const [regionFilter, setRegionFilter] = useState<string>("ALL");
  const [listSearch, setListSearch] = useState("");
  const [listSort, setListSort] = useState<CountrySort>("needs_support");
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [globalLineYear, setGlobalLineYear] = useState<number>(meta.yearMax);
  const [isPlayingGlobalLine, setIsPlayingGlobalLine] = useState(false);
  const [countryLineYear, setCountryLineYear] = useState<number>(meta.yearMax);
  const [isPlayingCountryLine, setIsPlayingCountryLine] = useState(false);
  const [countryBarYear, setCountryBarYear] = useState<number>(meta.yearMax);
  const [isPlayingCountryBars, setIsPlayingCountryBars] = useState(false);
  const [worldSnapshotYear, setWorldSnapshotYear] = useState<number>(meta.yearMax);
  const [isPlayingWorld, setIsPlayingWorld] = useState(false);
  const [showRefs, setShowRefs] = useState(false);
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
  const countrySectionRef = useRef<HTMLElement | null>(null);

  const jumpToRef = (refId: string) => {
    setShowRefs(true);
    setHighlightedRefId(refId);
    window.requestAnimationFrame(() => {
      document.getElementById(refId)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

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

  // Fetch selected vaccine's country matrix on demand for Section 3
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
  const worldSeries = world.series[selectedVaccine];
  const worldLatest = getLatestPoint(worldSeries);
  const worldEarliest = getEarliestPoint(worldSeries);
  const world2019 = getValueAtYear(world, selectedVaccine, 2019);
  const world2021 = getValueAtYear(world, selectedVaccine, 2021);
  const displayYear = worldLatest?.year ?? meta.yearMax;

  // Global attainment in displayYear
  const attainment =
    meta.attainment[selectedVaccine]?.[String(displayYear)]?.["90"] ?? null;

  // ---------------- Section 1: Calm Global Trend Chart ----------------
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
        line: { color: PUBLIC_COLORS.accent, width: 3 },
        marker: { color: PUBLIC_COLORS.accent, size: 8 },
        fill: "tozeroy",
        fillcolor: PUBLIC_COLORS.accentSoft,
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
        marker: { color: PUBLIC_COLORS.accent, size: 10 },
        text: [`  ${Math.round(visibleLatest.value)}% (${visibleLatest.year})`],
        textposition: "middle right",
        textfont: { size: 13, color: PUBLIC_COLORS.ink },
        hoverinfo: "skip",
      });
    }

    const startYr = globalStartYr;
    const endYr = globalEndYr;
    const span = Math.max(1, endYr - startYr);
    const step = span >= 20 ? 5 : span >= 10 ? 2 : 1;
    const tickvals: number[] = [];
    for (let yr = Math.ceil(startYr / step) * step; yr <= endYr; yr += step) {
      tickvals.push(yr);
    }
    if (tickvals[tickvals.length - 1] !== endYr) tickvals.push(endYr);

    const layout: Partial<Layout> = {
      paper_bgcolor: PUBLIC_COLORS.surface,
      plot_bgcolor: PUBLIC_COLORS.surface,
      font: { family: FONT_STACK, size: 12, color: PUBLIC_COLORS.ink },
      showlegend: false,
      hovermode: "x unified",
      hoverlabel: {
        bgcolor: PUBLIC_COLORS.surface,
        bordercolor: PUBLIC_COLORS.gridline,
        font: { family: FONT_STACK, size: 13, color: PUBLIC_COLORS.ink },
      },
      xaxis: {
        range: [startYr - 0.5, endYr + Math.max(3, span * 0.14)],
        fixedrange: true,
        tickmode: "array",
        tickvals,
        showgrid: false,
        zeroline: false,
        linecolor: PUBLIC_COLORS.gridline,
        tickfont: { size: 11.5, color: PUBLIC_COLORS.inkSecondary },
      },
      yaxis: {
        range: [0, 100],
        fixedrange: true,
        dtick: 25,
        ticksuffix: "%",
        showgrid: true,
        gridcolor: PUBLIC_COLORS.gridline,
        zeroline: false,
        tickfont: { size: 11.5, color: PUBLIC_COLORS.inkSecondary },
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
          text: "Global goal: 90% of babies",
          showarrow: false,
          font: { size: 11.5, color: PUBLIC_COLORS.inkSecondary },
        },
        ...(startYr <= 2020 && endYr >= 2021
          ? [
              {
                xref: "x" as const,
                yref: "paper" as const,
                x: 2020.5,
                y: 0.04,
                yanchor: "bottom" as const,
                text: "Pandemic years",
                showarrow: false,
                font: { size: 11, color: PUBLIC_COLORS.inkSecondary },
              },
            ]
          : []),
      ],
      margin: { l: 48, r: 20, t: 24, b: 40 },
    };

    return { data, layout };
  }, [globalFullLine, globalStartYr, globalEndYr, effectiveGlobalYear]);

  // ---------------- Section 2: Country vs. World Comparison Chart ----------------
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
    const step = span >= 20 ? 5 : span >= 10 ? 2 : 1;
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
        line: { color: PUBLIC_COLORS.accent, width: 3 },
        marker: { color: PUBLIC_COLORS.accent, size: 7 },
        hovertemplate: `${countryData.name}: <b>%{y:.0f}%</b><extra></extra>`,
      },
    ];

    const layout: Partial<Layout> = {
      paper_bgcolor: PUBLIC_COLORS.surface,
      plot_bgcolor: PUBLIC_COLORS.surface,
      font: { family: FONT_STACK, size: 12, color: PUBLIC_COLORS.ink },
      hovermode: "x unified",
      showlegend: true,
      legend: {
        orientation: "h",
        x: 0,
        y: 1.12,
        itemclick: false,
        itemdoubleclick: false,
        font: { size: 12, color: PUBLIC_COLORS.ink },
      },
      xaxis: {
        range: [startYr - 0.5, endYr + 1],
        fixedrange: true,
        tickmode: "array",
        tickvals,
        showgrid: false,
        zeroline: false,
        linecolor: PUBLIC_COLORS.gridline,
        tickfont: { size: 11.5, color: PUBLIC_COLORS.inkSecondary },
      },
      yaxis: {
        range: [0, 100],
        fixedrange: true,
        dtick: 25,
        ticksuffix: "%",
        showgrid: true,
        gridcolor: PUBLIC_COLORS.gridline,
        zeroline: false,
        tickfont: { size: 11.5, color: PUBLIC_COLORS.inkSecondary },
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
          x: 0.01,
          y: 91.5,
          xanchor: "left",
          yanchor: "bottom",
          text: "90% global goal",
          showarrow: false,
          font: { size: 11, color: PUBLIC_COLORS.inkSecondary },
        },
      ],
      margin: { l: 48, r: 18, t: 36, b: 38 },
    };

    return { data, layout };
  }, [countryFullLines, effectiveCountryLineYear, countryData.name]);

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

  // ---------------- Section 3: Region Summaries & Country Snapshot ----------------
  const activeAntigenMeta = meta.antigens.find((a) => a.code === selectedVaccine);
  const worldSliderMin = activeAntigenMeta?.seriesStart ?? meta.yearMin;
  const worldSliderMax = activeAntigenMeta?.seriesEnd ?? displayYear;
  const effectiveWorldYear = Math.min(worldSliderMax, Math.max(worldSliderMin, worldSnapshotYear));
  const yearIdx = activeMatrix.years.indexOf(effectiveWorldYear);

  // Playback timer for Section 2 (All 9 vaccines bar chart)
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

  // Playback timer for Section 3 (Regions & country snapshot)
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
      return {
        region: reg,
        label: cleanRegionName(reg),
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

  const visibleCountryRows = showAllCountries ? rankedCountries : rankedCountries.slice(0, 12);

  const jumpToCountry = (countryId: string) => {
    setSelectedCountryId(countryId);
    setCountrySearch("");
    countrySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const mainVaccines = VACCINE_COPY.filter((v) => v.isMain);
  const extraVaccines = VACCINE_COPY.filter((v) => !v.isMain);

  return (
    <div className="page-wrap">
      <a className="skip-link" href="#story">
        Skip to content
      </a>

      {/* Quiet Editorial Hero */}
      <header className="hero">
        <p className="eyebrow">
          <TermTip {...PUBLIC_GLOSSARY.wuenic}>WHO &amp; UNICEF</TermTip> Global Health Data ·
          1980–2025
        </p>
        <h1 className="hero-title">How Many Babies Around the World Are Vaccinated?</h1>
        <p className="hero-lead">
          A simple look at 45 years of childhood immunization across 195 countries — where coverage
          has grown, where the pandemic caused setbacks, and how your country compares.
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
              <TermTip {...PUBLIC_GLOSSARY.globalGoal}>90% global goal</TermTip>{" "}
              <button
                type="button"
                className="cite-link"
                onClick={() => jumpToRef("ref-who-ia2030")}
              >
                (WHO, 2020)
              </button>{" "}
              in {displayYear}
            </span>
          </div>
          <div className="stat-box">
            <span className="stat-num">195 countries</span>
            <span className="stat-desc">
              tracked across 9 routine vaccines since 1980{" "}
              <button
                type="button"
                className="cite-link"
                onClick={() => jumpToRef("ref-wuenic")}
              >
                (WHO &amp; UNICEF, 2026a)
              </button>
            </span>
          </div>
        </div>
      </header>

      <main id="story" className="content-flow">
        {/* ============================================================
            SECTION 1: THE BIG PICTURE
            ============================================================ */}
        <section className="story-section" aria-labelledby="sec-global">
          <div className="section-head">
            <span className="step-num">01</span>
            <div>
              <h2 id="sec-global" className="section-title">
                The big picture over time
              </h2>
              <p className="section-sub">
                Choose a vaccine to see how the share of{" "}
                <TermTip {...PUBLIC_GLOSSARY.oneYearOlds}>vaccinated one-year-olds</TermTip> has
                changed worldwide. Gaps are{" "}
                <TermTip {...PUBLIC_GLOSSARY.notInterpolated}>never filled in or guessed</TermTip>{" "}
                <button
                  type="button"
                  className="cite-link"
                  onClick={() => jumpToRef("ref-who-imr")}
                >
                  (WHO, 2026a)
                </button>
                .
              </p>
            </div>
          </div>

          {/* Calm single-vaccine pill selector */}
          <div className="vaccine-picker" role="group" aria-label="Choose a vaccine">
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
                  {v.shortName}
                </button>
              ))}
              <button
                type="button"
                className="pill subtle"
                aria-expanded={showMoreVaccines}
                onClick={() => setShowMoreVaccines((s) => !s)}
              >
                {showMoreVaccines ? "Fewer vaccines −" : "5 more vaccines +"}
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
                onClick={() => jumpToRef(vaccineInfo.citationId)}
              >
                ({vaccineInfo.citation})
              </button>
            </p>
          </div>

          <div className="editorial-card">
            <SimpleChart
              data={globalChart.data}
              layout={globalChart.layout}
              filename={`global_${selectedVaccine.toLowerCase()}_trend`}
              ariaLabel={`Global vaccination coverage trend for ${vaccineInfo.shortName}`}
              height={360}
            />
            <div className="year-slider-bar">
              <button
                type="button"
                className={isPlayingGlobalLine ? "play-btn playing" : "play-btn"}
                aria-label={
                  isPlayingGlobalLine
                    ? "Pause global trend animation"
                    : "Play global trend animation over time"
                }
                aria-pressed={isPlayingGlobalLine}
                onClick={togglePlayGlobalLine}
              >
                {isPlayingGlobalLine ? (
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                    <rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <polygon points="2.5,1.5 10.5,6 2.5,10.5" fill="currentColor" />
                  </svg>
                )}
              </button>
              <span className="year-bound">{globalStartYr}</span>
              <input
                id="global-line-year"
                type="range"
                className="year-slider"
                min={globalStartYr}
                max={globalEndYr}
                step={1}
                value={effectiveGlobalYear}
                onChange={(e) => {
                  setIsPlayingGlobalLine(false);
                  setGlobalLineYear(Number(e.target.value));
                }}
                aria-label="Scrub global vaccination trend up to selected year"
              />
              <span className="year-bound">{globalEndYr}</span>
              <span className="year-readout">{effectiveGlobalYear}</span>
              {effectiveGlobalYear !== globalEndYr && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setIsPlayingGlobalLine(false);
                    setGlobalLineYear(globalEndYr);
                  }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* 3 short plain-English story takeaways */}
          <div className="takeaway-grid">
            <div className="takeaway-card">
              <span className="takeaway-kicker">Where it started</span>
              <p className="takeaway-text">
                {worldEarliest
                  ? `When global tracking began in ${worldEarliest.year}, only ${Math.round(worldEarliest.value)}% of babies received ${vaccineInfo.shortName}.`
                  : "Global tracking began in 1980."}
              </p>
            </div>
            <div className="takeaway-card">
              <span className="takeaway-kicker">Pandemic dip (2019–2021)</span>
              <p className="takeaway-text">
                {world2019 !== null && world2021 !== null
                  ? world2021 < world2019
                    ? `During COVID-19 disruptions, global coverage dipped from ${Math.round(world2019)}% in 2019 to ${Math.round(world2021)}% in 2021.`
                    : `Global coverage moved from ${Math.round(world2019)}% in 2019 to ${Math.round(world2021)}% in 2021.`
                  : "Global tracking for this vaccine started later or did not cover both years."}
              </p>
            </div>
            <div className="takeaway-card">
              <span className="takeaway-kicker">Where we are in {displayYear}</span>
              <p className="takeaway-text">
                {worldLatest
                  ? `Today, ${Math.round(worldLatest.value)}% of babies are reached globally — ${
                      Math.round(worldLatest.value) >= 90
                        ? "meeting the 90% global target."
                        : `${90 - Math.round(worldLatest.value)} points short of the 90% global goal.`
                    }`
                  : "No recent global estimate available."}
              </p>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 2: LOOK UP ANY COUNTRY
            ============================================================ */}
        <section
          ref={countrySectionRef}
          className="story-section"
          aria-labelledby="sec-country"
        >
          <div className="section-head">
            <span className="step-num">02</span>
            <div>
              <h2 id="sec-country" className="section-title">
                Look up any country
              </h2>
              <p className="section-sub">
                Pick a country to see how its vaccination rates compare with the{" "}
                <TermTip {...PUBLIC_GLOSSARY.worldAverage}>world average</TermTip>.
              </p>
            </div>
          </div>

          <div className="country-picker-bar">
            <div className="country-inputs">
              <input
                id="country-search-input"
                type="search"
                className="clean-input"
                placeholder="Search 195 countries (e.g., Japan, Brazil, Kenya)…"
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

            <div className="quick-picks" aria-label="Quick country picks">
              <span className="quick-label">Try:</span>
              {FEATURED_COUNTRIES.map((fc) => (
                <button
                  key={fc.id}
                  type="button"
                  className={selectedCountryId === fc.id ? "chip active" : "chip"}
                  onClick={() => {
                    setSelectedCountryId(fc.id);
                    setCountrySearch("");
                  }}
                >
                  {fc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clean 2-line chart: Country vs World */}
          <div className="editorial-card">
            <h3 className="card-heading">
              {countryData.name} vs. World average — {vaccineInfo.shortName}
            </h3>
            <SimpleChart
              data={countryComparisonChart.data}
              layout={countryComparisonChart.layout}
              filename={`country_${countryData.id.toLowerCase()}_${selectedVaccine.toLowerCase()}`}
              ariaLabel={`${countryData.name} compared to World average for ${vaccineInfo.shortName}`}
              height={340}
            />
            <div className="year-slider-bar">
              <button
                type="button"
                className={isPlayingCountryLine ? "play-btn playing" : "play-btn"}
                aria-label={
                  isPlayingCountryLine
                    ? `Pause ${countryData.name} vs. World animation`
                    : `Play ${countryData.name} vs. World animation over time`
                }
                aria-pressed={isPlayingCountryLine}
                onClick={togglePlayCountryLine}
              >
                {isPlayingCountryLine ? (
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                    <rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <polygon points="2.5,1.5 10.5,6 2.5,10.5" fill="currentColor" />
                  </svg>
                )}
              </button>
              <span className="year-bound">{countryFullLines.startYr}</span>
              <input
                id="country-line-year"
                type="range"
                className="year-slider"
                min={countryFullLines.startYr}
                max={countryFullLines.endYr}
                step={1}
                value={effectiveCountryLineYear}
                onChange={(e) => {
                  setIsPlayingCountryLine(false);
                  setCountryLineYear(Number(e.target.value));
                }}
                aria-label={`Scrub ${countryData.name} vs. World trend up to selected year`}
              />
              <span className="year-bound">{countryFullLines.endYr}</span>
              <span className="year-readout">{effectiveCountryLineYear}</span>
              {effectiveCountryLineYear !== countryFullLines.endYr && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setIsPlayingCountryLine(false);
                    setCountryLineYear(countryFullLines.endYr);
                  }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Simple 0–100% progress bars for all 9 vaccines with Year slider */}
          <div className="editorial-card">
            <div className="card-head-row">
              <h3 className="card-heading">
                All 9 childhood vaccines in {countryData.name} ({countryBarYear})
              </h3>
              {countryBarYear !== meta.yearMax && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setIsPlayingCountryBars(false);
                    setCountryBarYear(meta.yearMax);
                  }}
                >
                  Reset to {meta.yearMax}
                </button>
              )}
            </div>
            <p className="card-note">
              Each bar shows the share of one-year-olds vaccinated out of 100%. The vertical marker
              shows the world average. Press play or drag the slider to watch coverage change over
              time.
            </p>
            <div className="year-slider-bar">
              <button
                type="button"
                className={isPlayingCountryBars ? "play-btn playing" : "play-btn"}
                aria-label={
                  isPlayingCountryBars
                    ? "Pause year animation for 9 vaccines"
                    : "Play year animation for 9 vaccines"
                }
                aria-pressed={isPlayingCountryBars}
                onClick={togglePlayCountryBars}
              >
                {isPlayingCountryBars ? (
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                    <rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <polygon points="2.5,1.5 10.5,6 2.5,10.5" fill="currentColor" />
                  </svg>
                )}
              </button>
              <span className="year-bound">{meta.yearMin}</span>
              <input
                id="country-bar-year"
                type="range"
                className="year-slider"
                min={meta.yearMin}
                max={meta.yearMax}
                step={1}
                value={countryBarYear}
                onChange={(e) => {
                  setIsPlayingCountryBars(false);
                  setCountryBarYear(Number(e.target.value));
                }}
                aria-label="Select year for all 9 childhood vaccines"
              />
              <span className="year-bound">{meta.yearMax}</span>
              <span className="year-readout">{countryBarYear}</span>
            </div>
            <div className="progress-list">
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
                    <div className="progress-meta">
                      <span className="progress-name">
                        {v.shortName}
                        {pol3Fallback && (
                          <span className="muted-tag">
                            {" "}
                            <TermTip {...PUBLIC_GLOSSARY.pol3Historical}>(2024)</TermTip>
                          </span>
                        )}
                      </span>
                      <span className="progress-val">
                        {val !== null ? `${Math.round(val)}%` : "Not reported"}
                      </span>
                    </div>
                    <div className="bar-track" aria-hidden="true">
                      {val !== null && (
                        <div className="bar-fill" style={{ width: `${Math.min(100, val)}%` }} />
                      )}
                      {wVal !== null && (
                        <div
                          className="world-tick"
                          style={{ left: `${Math.min(100, wVal)}%` }}
                          title={`World average (${yr}): ${Math.round(wVal)}%`}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 3: AROUND THE WORLD (REGIONS & COUNTRY SNAPSHOT)
            ============================================================ */}
        <section className="story-section" aria-labelledby="sec-world">
          <div className="section-head">
            <span className="step-num">03</span>
            <div>
              <h2 id="sec-world" className="section-title">
                Around the world in {effectiveWorldYear}
              </h2>
              <p className="section-sub">
                See how each <TermTip {...PUBLIC_GLOSSARY.whoRegion}>WHO region</TermTip>{" "}
                <button
                  type="button"
                  className="cite-link"
                  onClick={() => jumpToRef("ref-who-gho")}
                >
                  (WHO GHO, 2026)
                </button>{" "}
                is doing for <strong>{vaccineInfo.shortName}</strong>, or browse all{" "}
                {activeMatrix.countries.length} countries. Click any region to filter.
              </p>
            </div>
          </div>

          <div className="year-slider-bar surface-slider">
            <button
              type="button"
              className={isPlayingWorld ? "play-btn playing" : "play-btn"}
              aria-label={
                isPlayingWorld
                  ? "Pause regional and country year animation"
                  : "Play regional and country year animation"
              }
              aria-pressed={isPlayingWorld}
              onClick={togglePlayWorld}
            >
              {isPlayingWorld ? (
                <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                  <rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                  <rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                  <polygon points="2.5,1.5 10.5,6 2.5,10.5" fill="currentColor" />
                </svg>
              )}
            </button>
            <span className="year-bound">{worldSliderMin}</span>
            <input
              id="world-snapshot-year"
              type="range"
              className="year-slider"
              min={worldSliderMin}
              max={worldSliderMax}
              step={1}
              value={effectiveWorldYear}
              onChange={(e) => {
                setIsPlayingWorld(false);
                setWorldSnapshotYear(Number(e.target.value));
              }}
              aria-label="Select year for regional and country snapshot"
            />
            <span className="year-bound">{worldSliderMax}</span>
            <span className="year-readout">{effectiveWorldYear}</span>
            {effectiveWorldYear !== worldSliderMax && (
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  setIsPlayingWorld(false);
                  setWorldSnapshotYear(worldSliderMax);
                }}
              >
                Reset
              </button>
            )}
          </div>

          {/* 6 Region Summary Cards */}
          <div className="region-grid">
            {regionStats.map((rs) => {
              const active = regionFilter === rs.region;
              return (
                <button
                  key={rs.region}
                  type="button"
                  aria-pressed={active}
                  className={active ? "region-card active" : "region-card"}
                  onClick={() => setRegionFilter(active ? "ALL" : rs.region)}
                >
                  <span className="region-name">{rs.label}</span>
                  <span className="region-stat">
                    {rs.met90} of {rs.observed} countries ≥ 90%
                  </span>
                  <span className="region-avg">
                    {rs.avg !== null ? `Country avg: ${rs.avg}%` : "No reports"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Clean Searchable Country Snapshot */}
          <div className="editorial-card">
            <div className="list-toolbar">
              <input
                id="snapshot-search"
                type="search"
                className="clean-input"
                placeholder="Filter country list…"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                aria-label="Filter country list"
              />
              <div className="sort-pills" role="group" aria-label="Sort countries">
                {(
                  [
                    ["needs_support", "Needs most support"],
                    ["highest", "Highest coverage"],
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

            {regionFilter !== "ALL" && (
              <div className="active-filter-bar">
                <span>
                  Showing <strong>{rankedCountries.length}</strong> countries in{" "}
                  <strong>{cleanRegionName(regionFilter)}</strong>
                </span>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setRegionFilter("ALL")}
                >
                  Show all regions
                </button>
              </div>
            )}

            <div className="country-rows">
              {visibleCountryRows.map((c) => (
                <div key={c.id} className="country-row">
                  <div className="country-row-info">
                    <span className="country-row-name">{c.name}</span>
                    <span className="country-row-region">{c.region}</span>
                  </div>
                  <div className="country-row-bar">
                    <div className="bar-track compact" aria-hidden="true">
                      {c.value !== null && (
                        <div
                          className="bar-fill"
                          style={{ width: `${Math.min(100, c.value)}%` }}
                        />
                      )}
                      <div className="goal-tick" style={{ left: "90%" }} title="90% global goal" />
                    </div>
                    <span className="country-row-pct">
                      {c.value !== null ? `${Math.round(c.value)}%` : "No data"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="inspect-btn"
                    onClick={() => jumpToCountry(c.id)}
                  >
                    View
                  </button>
                </div>
              ))}
            </div>

            {rankedCountries.length > 12 && (
              <div className="show-more-wrap">
                <button
                  type="button"
                  className="pill subtle"
                  onClick={() => setShowAllCountries((v) => !v)}
                >
                  {showAllCountries
                    ? "Show fewer countries"
                    : `Show all ${rankedCountries.length} countries`}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Quiet Attribution & References Footer */}
      <footer id="references" className="site-footer">
        <p>{meta.citation}</p>
        <p className="footer-note">
          Estimates are modelled by WHO &amp; UNICEF (
          <TermTip {...PUBLIC_GLOSSARY.wuenic}>WUENIC 2025 revision</TermTip>, 9,473 country-year
          records across 12 variables / 85,257 observations). Missing values are shown honestly as
          unreported and never interpolated.
        </p>

        <div className="refs-block">
          <button
            type="button"
            className="text-btn refs-toggle"
            aria-expanded={showRefs}
            onClick={() => setShowRefs((v) => !v)}
          >
            {showRefs
              ? "Hide sources & references −"
              : `Sources & references (${PUBLIC_REFERENCES.length} primary sources) +`}
          </button>

          {showRefs && (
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
          )}
        </div>
      </footer>
    </div>
  );
}

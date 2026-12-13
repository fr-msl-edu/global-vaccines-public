"use client";

import { useEffect, useRef, useState } from "react";
import type { Config, Data, Layout } from "plotly.js-dist-min";

interface SimpleChartProps {
  data: Data[];
  layout: Partial<Layout>;
  filename: string;
  ariaLabel: string;
  height?: number;
}

type PlotlyModule = typeof import("plotly.js-dist-min");
let plotlyPromise: Promise<PlotlyModule> | null = null;

function loadPlotly(): Promise<PlotlyModule> {
  if (!plotlyPromise) {
    plotlyPromise = import("plotly.js-dist-min").then((m) => (m.default ?? m) as PlotlyModule);
  }
  return plotlyPromise;
}

function getResponsiveHeight(width: number, baseHeight: number): number {
  if (width <= 0) return baseHeight;
  if (width < 460) return Math.max(240, Math.round(baseHeight * 0.74));
  if (width < 720) return Math.max(280, Math.round(baseHeight * 0.88));
  if (width > 1000) return Math.round(baseHeight * 1.08);
  return baseHeight;
}

export function SimpleChart({
  data,
  layout,
  filename,
  ariaLabel,
  height = 360,
}: SimpleChartProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [chartHeight, setChartHeight] = useState<number>(height);

  useEffect(() => {
    let cancelled = false;
    const el = hostRef.current;
    if (!el) return;

    const config: Partial<Config> = {
      displaylogo: false,
      responsive: true,
      modeBarButtonsToRemove: [
        "pan2d",
        "select2d",
        "lasso2d",
        "zoomIn2d",
        "zoomOut2d",
        "autoScale2d",
        "hoverClosestCartesian",
        "hoverCompareCartesian",
        "toggleSpikelines",
      ],
      toImageButtonOptions: { format: "svg", filename, scale: 2 },
    };

    loadPlotly().then((Plotly) => {
      if (cancelled || !hostRef.current) return;
      Plotly.react(hostRef.current, data, { ...layout, height: chartHeight }, config);
    });

    return () => {
      cancelled = true;
    };
  }, [data, layout, filename, chartHeight]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    let lastWidth = el.clientWidth;
    const syncSize = (w: number) => {
      const nextH = getResponsiveHeight(w, height);
      setChartHeight((prev) => (prev === nextH ? prev : nextH));
      loadPlotly().then((Plotly) => {
        if (hostRef.current) Plotly.Plots.resize(hostRef.current);
      });
    };
    if (lastWidth > 0) {
      syncSize(lastWidth);
    }
    const ro = new ResizeObserver(() => {
      if (!hostRef.current) return;
      const w = hostRef.current.clientWidth;
      if (w === lastWidth || w === 0) return;
      lastWidth = w;
      syncSize(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  return (
    <div
      ref={hostRef}
      className="chart-host"
      style={{ height: `${chartHeight}px` }}
      role="img"
      aria-label={ariaLabel}
    />
  );
}

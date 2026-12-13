"use client";

import { useEffect, useRef } from "react";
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

export function SimpleChart({
  data,
  layout,
  filename,
  ariaLabel,
  height = 360,
}: SimpleChartProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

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
      Plotly.react(hostRef.current, data, { ...layout, height }, config);
    });

    return () => {
      cancelled = true;
    };
  }, [data, layout, filename, height]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    let lastWidth = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (!hostRef.current) return;
      const w = hostRef.current.clientWidth;
      if (w === lastWidth || w === 0) return;
      lastWidth = w;
      loadPlotly().then((Plotly) => {
        if (hostRef.current) Plotly.Plots.resize(hostRef.current);
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      className="chart-host"
      style={{ height: `${height}px` }}
      role="img"
      aria-label={ariaLabel}
    />
  );
}

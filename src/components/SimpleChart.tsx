"use client";

import { useEffect, useRef, useState } from "react";
import type { Config, Data, Layout } from "plotly.js-dist-min";

interface SimpleChartProps {
  data: Data[];
  layout: Partial<Layout>;
  filename: string;
  ariaLabel: string;
  height?: number;
  fillParent?: boolean;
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
  if (width < 460) return Math.max(230, Math.round(baseHeight * 0.72));
  if (width < 720) return Math.max(270, Math.round(baseHeight * 0.86));
  return baseHeight;
}

export function SimpleChart({
  data,
  layout,
  filename,
  ariaLabel,
  height = 320,
  fillParent = false,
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
    let lastW = 0;
    let lastH = 0;

    const measure = () => {
      if (!hostRef.current) return;
      const w = hostRef.current.clientWidth;
      const boxH = hostRef.current.clientHeight;
      if (w === 0) return;

      const isDesktopDashboard = fillParent && window.innerWidth >= 1120 && boxH >= 110;
      const nextH = isDesktopDashboard
        ? Math.max(125, Math.floor(boxH))
        : getResponsiveHeight(w, height);

      if (Math.abs(w - lastW) <= 1 && Math.abs(nextH - lastH) <= 2) return;
      lastW = w;
      lastH = nextH;

      setChartHeight((prev) => (Math.abs(prev - nextH) <= 2 ? prev : nextH));
      loadPlotly().then((Plotly) => {
        if (hostRef.current) Plotly.Plots.resize(hostRef.current);
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [height, fillParent]);

  return (
    <div
      ref={hostRef}
      className={fillParent ? "chart-host fill-parent" : "chart-host"}
      style={fillParent ? undefined : { height: `${chartHeight}px` }}
      role="img"
      aria-label={ariaLabel}
    />
  );
}

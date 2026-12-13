"use client";

import { useState } from "react";

interface YearSliderProps {
  id: string;
  min: number;
  max: number;
  value: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onChange: (year: number) => void;
  onReset?: () => void;
  playLabel: string;
  pauseLabel: string;
  sliderLabel: string;
  surface?: boolean;
}

/**
 * Calm editorial year slider with Play/Pause button and a floating current-year
 * callout bubble that appears above the moving thumb while playing or scrubbing.
 */
export function YearSlider({
  id,
  min,
  max,
  value,
  isPlaying,
  onTogglePlay,
  onChange,
  onReset,
  playLabel,
  pauseLabel,
  sliderLabel,
  surface = false,
}: YearSliderProps) {
  const [isScrubbing, setIsScrubbing] = useState(false);
  const showBubble = isPlaying || isScrubbing;

  const span = Math.max(1, max - min);
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  // Exact horizontal center of a 16px range thumb across 0..100%
  const thumbLeft = `calc(${pct}% + ${(8 - (pct / 100) * 16).toFixed(2)}px)`;

  return (
    <div className={surface ? "year-slider-bar surface-slider" : "year-slider-bar"}>
      <button
        type="button"
        className={isPlaying ? "play-btn playing" : "play-btn"}
        aria-label={isPlaying ? pauseLabel : playLabel}
        aria-pressed={isPlaying}
        onClick={onTogglePlay}
      >
        {isPlaying ? (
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

      <span className="year-bound">{min}</span>

      <div className="year-track-wrap">
        <span
          className={showBubble ? "year-thumb-bubble visible" : "year-thumb-bubble"}
          style={{ left: thumbLeft }}
          aria-hidden="true"
        >
          {value}
        </span>
        <input
          id={id}
          type="range"
          className="year-slider"
          min={min}
          max={max}
          step={1}
          value={value}
          style={{
            background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}%, var(--border-strong) ${pct}%, var(--border-strong) 100%)`,
          }}
          onPointerDown={() => setIsScrubbing(true)}
          onPointerUp={() => setIsScrubbing(false)}
          onPointerCancel={() => setIsScrubbing(false)}
          onFocus={() => setIsScrubbing(true)}
          onBlur={() => setIsScrubbing(false)}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={sliderLabel}
        />
      </div>

      <span className="year-bound">{max}</span>

      {onReset && value !== max && (
        <button type="button" className="text-btn" onClick={onReset}>
          Reset
        </button>
      )}
    </div>
  );
}

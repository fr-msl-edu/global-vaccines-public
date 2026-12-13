"use client";

import { useEffect, useId, useRef, useState } from "react";

interface TermTipProps {
  /** Visible inline text underlined with a subtle dotted border. */
  children: React.ReactNode;
  /** Short title shown at the top of the hover popover. */
  term: string;
  /** Plain-English 1–2 sentence definition. */
  definition: string;
  /** Optional short source citation displayed at the bottom of the popover. */
  source?: string;
}

/**
 * Calm, WCAG 2.1 AA (1.4.13 Content on Hover or Focus) inline glossary tooltip.
 * Opens on mouse hover, keyboard focus, or tap; dismissible with Escape or pointer leave.
 */
export function TermTip({ children, term, definition, source }: TermTipProps) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<"center" | "left" | "right">("center");
  const [placement, setPlacement] = useState<"top" | "bottom">("top");
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const tipId = useId();

  const clearTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openTip = () => {
    clearTimer();
    if (wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      if (rect.left < 160) {
        setAlign("left");
      } else if (vw - rect.right < 160) {
        setAlign("right");
      } else {
        setAlign("center");
      }
      setPlacement(rect.top < 140 ? "bottom" : "top");
    }
    setOpen(true);
  };

  const scheduleClose = () => {
    clearTimer();
    closeTimer.current = window.setTimeout(() => setOpen(false), 120);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onDocClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, [open]);

  useEffect(() => () => clearTimer(), []);

  return (
    <span
      ref={wrapRef}
      className="term-tip-wrap"
      onMouseEnter={openTip}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        className="term-tip-trigger"
        aria-describedby={open ? tipId : undefined}
        aria-expanded={open}
        onFocus={openTip}
        onBlur={scheduleClose}
        onClick={() => (open ? setOpen(false) : openTip())}
      >
        {children}
      </button>

      {open && (
        <span
          id={tipId}
          role="tooltip"
          className={`term-tip-popover align-${align} place-${placement}`}
          onMouseEnter={clearTimer}
          onMouseLeave={scheduleClose}
        >
          <span className="term-tip-title">{term}</span>
          <span className="term-tip-body">{definition}</span>
          {source && <span className="term-tip-source">Source: {source}</span>}
        </span>
      )}
    </span>
  );
}

"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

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

interface TipCoords {
  top: number;
  left: number;
  placement: "top" | "bottom";
}

/**
 * Calm, WCAG 2.1 AA (1.4.13 Content on Hover or Focus) inline glossary tooltip.
 * Portals to document.body with viewport-clamped fixed positioning so popovers
 * never inherit nowrap or get clipped by scrollable/overflow-hidden containers.
 */
export function TermTip({ children, term, definition, source }: TermTipProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<TipCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLSpanElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const tipId = useId();

  const clearTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const computeCoords = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const margin = 12;
    const tipWidth = Math.min(290, vw - margin * 2);
    const placement: "top" | "bottom" = rect.top < 165 ? "bottom" : "top";
    const center = rect.left + rect.width / 2;
    const left = Math.min(
      Math.max(margin, center - tipWidth / 2),
      Math.max(margin, vw - tipWidth - margin),
    );
    const top = placement === "bottom" ? rect.bottom + 8 : rect.top - 8;
    setCoords({ top, left, placement });
  }, []);

  const openTip = () => {
    clearTimer();
    computeCoords();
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
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const onViewportChange = () => computeCoords();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    document.addEventListener("mousedown", onDocClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, [open, computeCoords]);

  useEffect(() => () => clearTimer(), []);

  return (
    <span
      className="term-tip-wrap"
      onMouseEnter={openTip}
      onMouseLeave={scheduleClose}
    >
      <button
        ref={triggerRef}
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

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            ref={popoverRef}
            id={tipId}
            role="tooltip"
            className={`term-tip-popover portal-tip place-${coords.placement}`}
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
            }}
            onMouseEnter={clearTimer}
            onMouseLeave={scheduleClose}
          >
            <span className="term-tip-title">{term}</span>
            <span className="term-tip-body">{definition}</span>
            {source && <span className="term-tip-source">Source: {source}</span>}
          </span>,
          document.body,
        )}
    </span>
  );
}

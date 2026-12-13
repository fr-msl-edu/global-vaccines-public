"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { EntityMeta } from "@/lib/types";

interface CountryComboboxProps {
  countries: EntityMeta[];
  selectedId: string;
  onSelect: (countryId: string) => void;
}

interface MenuCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placeAbove: boolean;
}

export function CountryCombobox({
  countries,
  selectedId,
  onSelect,
}: CountryComboboxProps) {
  const listboxId = useId();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const selectedCountry = useMemo(
    () => countries.find((c) => c.id === selectedId) ?? countries[0],
    [countries, selectedId],
  );

  // Smart ranking: prefix matches first, then name substring, then WHO region
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;

    const starts: EntityMeta[] = [];
    const contains: EntityMeta[] = [];
    const byRegion: EntityMeta[] = [];

    for (const c of countries) {
      const nameLower = c.name.toLowerCase();
      const regionLower = (c.whoRegion ?? "").toLowerCase();
      if (nameLower.startsWith(q)) {
        starts.push(c);
      } else if (nameLower.includes(q)) {
        contains.push(c);
      } else if (regionLower.includes(q)) {
        byRegion.push(c);
      }
    }
    return [...starts, ...contains, ...byRegion];
  }, [countries, query]);

  const safeHighlight = filtered.length === 0 ? -1 : Math.min(highlightIdx, filtered.length - 1);

  const updateCoords = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 14;
    const spaceAbove = rect.top - 14;
    const placeAbove = spaceBelow < 200 && spaceAbove > spaceBelow;
    const avail = Math.max(150, Math.min(310, placeAbove ? spaceAbove : spaceBelow));

    setCoords({
      top: placeAbove ? rect.top - 4 : rect.bottom + 4,
      left: rect.left,
      width: rect.width,
      maxHeight: avail,
      placeAbove,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateCoords();
    const onScrollOrResize = () => updateCoords();
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wrapRef.current?.contains(target)) return;
      if (listRef.current?.contains(target)) return;
      setOpen(false);
      setQuery("");
    };
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, updateCoords]);

  // Keep highlighted option scrolled into view when navigating with arrow keys
  useEffect(() => {
    if (!open || safeHighlight < 0 || !listRef.current) return;
    const activeEl = listRef.current.children[safeHighlight] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [open, safeHighlight]);

  const commitSelection = (countryId: string) => {
    onSelect(countryId);
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
  };

  const openMenu = () => {
    setOpen(true);
    setQuery("");
    const currentIdx = countries.findIndex((c) => c.id === selectedId);
    setHighlightIdx(currentIdx >= 0 ? currentIdx : 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else if (filtered.length > 0) {
        setHighlightIdx((i) => (i + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else if (filtered.length > 0) {
        setHighlightIdx((i) => (i - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && safeHighlight >= 0 && filtered[safeHighlight]) {
        commitSelection(filtered[safeHighlight].id);
      } else if (!open) {
        openMenu();
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setQuery("");
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={wrapRef} className={open ? "combobox open" : "combobox"}>
      <svg
        className="combobox-icon"
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10.7 10.7L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      <input
        ref={inputRef}
        id="country-combobox-input"
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && safeHighlight >= 0 && filtered[safeHighlight]
            ? `${listboxId}-opt-${filtered[safeHighlight].id}`
            : undefined
        }
        aria-label="Search or select a country"
        autoComplete="off"
        spellCheck={false}
        className="combobox-input"
        value={open ? query : selectedCountry?.name ?? ""}
        placeholder={
          open
            ? `${selectedCountry?.name ?? "Country"} — type to search 195 countries…`
            : "Search or select a country…"
        }
        onFocus={openMenu}
        onClick={() => {
          if (!open) openMenu();
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setHighlightIdx(0);
          if (!open) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />

      {open && query.length > 0 && (
        <button
          type="button"
          className="combobox-clear"
          aria-label="Clear country search"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setQuery("");
            setHighlightIdx(0);
            inputRef.current?.focus();
          }}
        >
          ✕
        </button>
      )}

      <button
        type="button"
        className="combobox-toggle"
        tabIndex={-1}
        aria-label={open ? "Close country list" : "Open country list"}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (open) {
            setOpen(false);
            setQuery("");
            inputRef.current?.blur();
          } else {
            inputRef.current?.focus();
          }
        }}
      >
        <svg viewBox="0 0 12 12" width="11" height="11" fill="none" aria-hidden="true">
          <path
            d={open ? "M2.5 7.5L6 4L9.5 7.5" : "M2.5 4.5L6 8L9.5 4.5"}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label="Countries"
            className={
              coords.placeAbove
                ? "combobox-menu portal-menu place-above"
                : "combobox-menu portal-menu"
            }
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              maxHeight: `${coords.maxHeight}px`,
            }}
          >
            {filtered.length === 0 ? (
              <li className="combobox-empty" role="option" aria-selected={false}>
                No country matching &ldquo;{query}&rdquo;
              </li>
            ) : (
              filtered.map((c, idx) => {
                const isSelected = c.id === selectedId;
                const isHighlighted = idx === safeHighlight;
                return (
                  <li
                    key={c.id}
                    id={`${listboxId}-opt-${c.id}`}
                    role="option"
                    aria-selected={isSelected}
                    className={`combobox-option${isSelected ? " selected" : ""}${
                      isHighlighted ? " highlighted" : ""
                    }`}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commitSelection(c.id)}
                  >
                    <span className="combobox-opt-name">{c.name}</span>
                    {c.whoRegion && (
                      <span className="combobox-opt-region">{c.whoRegion}</span>
                    )}
                  </li>
                );
              })
            )}
          </ul>,
          document.body,
        )}
    </div>
  );
}

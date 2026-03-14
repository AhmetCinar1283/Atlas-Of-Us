"use client";
import { useState } from "react";
import type { YearFilter } from "@/hooks/useMemories";

interface Props {
  filter: YearFilter;
  onChange: (f: YearFilter) => void;
  availableYears: number[];
}

type Mode = "all" | "year" | "range5" | "range10";

// ─── Aralık hesaplama yardımcıları ───────────────────────────────────────────

function get5YearRanges(years: number[]): Array<{ from: number; to: number }> {
  if (!years.length) return [];
  const ranges = new Map<number, true>();
  for (const y of years) {
    const start = Math.floor(y / 5) * 5;
    ranges.set(start, true);
  }
  return [...ranges.keys()]
    .sort((a, b) => b - a)
    .map((start) => ({ from: start, to: start + 4 }));
}

function get10YearRanges(years: number[]): Array<{ from: number; to: number }> {
  if (!years.length) return [];
  const ranges = new Map<number, true>();
  for (const y of years) {
    const start = Math.floor(y / 10) * 10;
    ranges.set(start, true);
  }
  return [...ranges.keys()]
    .sort((a, b) => b - a)
    .map((start) => ({ from: start, to: start + 9 }));
}

// ─── Aktif kontrolü ──────────────────────────────────────────────────────────

function isYearActive(filter: YearFilter, year: number): boolean {
  return filter.mode === "year" && filter.year === year;
}
function isRangeActive(filter: YearFilter, from: number, to: number): boolean {
  return (
    (filter.mode === "range5" || filter.mode === "range10") &&
    filter.from === from &&
    filter.to === to
  );
}

// ─── Bileşen ─────────────────────────────────────────────────────────────────

const PILL_ACTIVE = {
  background: "var(--accent)",
  color: "#fff",
  boxShadow: "0 2px 10px rgba(233,30,140,0.4)",
  border: "1px solid transparent",
};

const PILL_IDLE = {
  background: "rgba(255,245,247,0.88)",
  backdropFilter: "blur(10px)",
  color: "var(--text-main)",
  border: "1px solid rgba(233,30,140,0.18)",
  boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
};

export default function YearFilterBar({ filter, onChange, availableYears }: Props) {
  // Aktif mod sekme (sadece UI için — filtre.mode ile senkron)
  const activeMode: Mode = filter.mode === "all" ? "all" : filter.mode;

  const ranges5 = get5YearRanges(availableYears);
  const ranges10 = get10YearRanges(availableYears);

  // Mod değiştiğinde varsayılan değeri seç
  function switchMode(mode: Mode) {
    switch (mode) {
      case "all":
        onChange({ mode: "all" });
        break;
      case "year":
        if (availableYears.length)
          onChange({ mode: "year", year: availableYears[availableYears.length - 1] });
        else onChange({ mode: "all" });
        break;
      case "range5":
        if (ranges5.length) onChange({ mode: "range5", ...ranges5[0] });
        else onChange({ mode: "all" });
        break;
      case "range10":
        if (ranges10.length) onChange({ mode: "range10", ...ranges10[0] });
        else onChange({ mode: "all" });
        break;
    }
  }

  const modes: { id: Mode; label: string }[] = [
    { id: "all", label: "Tümü" },
    { id: "year", label: "Yıl" },
    { id: "range5", label: "5 Yıl" },
    { id: "range10", label: "10 Yıl" },
  ];

  return (
    // z-[800]: Leaflet popup'larının (z-700) üstünde, modalların (z-1400) altında
    <div className="absolute bottom-[4.5rem] left-0 right-0 z-[800] pointer-events-none">
      <div className="pointer-events-auto flex flex-col gap-1.5 px-3">
        {/* ── Satır 1: Mod seçici ── */}
        <div
          className="flex gap-1.5 self-center"
          style={{
            background: "rgba(255,245,247,0.75)",
            backdropFilter: "blur(12px)",
            borderRadius: "999px",
            padding: "4px",
            border: "1px solid rgba(233,30,140,0.12)",
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          }}
        >
          {modes.map((m) => {
            const active = activeMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => switchMode(m.id)}
                className="px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 active:scale-95"
                style={active ? PILL_ACTIVE : { color: "var(--text-main)", opacity: 0.7 }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* ── Satır 2: Değer scroll (Tümü seçiliyse gizli) ── */}
        {activeMode !== "all" && (
          <div
            className="flex gap-2 overflow-x-auto pb-0.5"
            style={{ scrollbarWidth: "none" }}
          >
            {/* Yıl modu */}
            {activeMode === "year" &&
              [...availableYears].sort((a, b) => b - a).map((y) => (
                <button
                  key={y}
                  onClick={() => onChange({ mode: "year", year: y })}
                  className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95"
                  style={isYearActive(filter, y) ? PILL_ACTIVE : PILL_IDLE}
                >
                  {y}
                </button>
              ))}

            {/* 5 Yıl modu */}
            {activeMode === "range5" &&
              ranges5.map((r) => (
                <button
                  key={`${r.from}-${r.to}`}
                  onClick={() => onChange({ mode: "range5", from: r.from, to: r.to })}
                  className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95"
                  style={isRangeActive(filter, r.from, r.to) ? PILL_ACTIVE : PILL_IDLE}
                >
                  {r.from}–{r.from + 5}
                </button>
              ))}

            {/* 10 Yıl modu */}
            {activeMode === "range10" &&
              ranges10.map((r) => (
                <button
                  key={`${r.from}-${r.to}`}
                  onClick={() => onChange({ mode: "range10", from: r.from, to: r.to })}
                  className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95"
                  style={isRangeActive(filter, r.from, r.to) ? PILL_ACTIVE : PILL_IDLE}
                >
                  {r.from}–{r.from + 10}
                </button>
              ))}

            {/* Hiç seçenek yoksa bilgi */}
            {((activeMode === "year" && availableYears.length === 0) ||
              (activeMode === "range5" && ranges5.length === 0) ||
              (activeMode === "range10" && ranges10.length === 0)) && (
              <span
                className="flex-shrink-0 px-3 py-1.5 text-xs opacity-50"
                style={{ color: "var(--text-main)" }}
              >
                Henüz anı yok
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

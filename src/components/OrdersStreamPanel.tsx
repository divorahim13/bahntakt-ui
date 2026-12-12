"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale, TourRecord, TourStatus } from "@/domain/types";
import { CheckCircle2, Download, MoreHorizontal, SlidersHorizontal } from "lucide-react";

interface OrdersStreamPanelProps {
  tours: ReadonlyArray<TourRecord>;
  selectedTourId: string;
  onSelectTour: (id: string) => void;
  onUpdateStatus: (tourId: string, nextStatus: TourStatus) => void;
  isUpdating: boolean;
  locale: Locale;
  activeFilter: TourStatus | "ALL";
  onSelectStatusFilter?: (status: TourStatus | "ALL") => void;
  onResetFilter: () => void;
}

type SortMode = "default" | "delay" | "eta";

export function OrdersStreamPanel({
  tours,
  selectedTourId,
  onSelectTour,
  onUpdateStatus,
  isUpdating,
  locale,
  activeFilter,
  onSelectStatusFilter,
  onResetFilter,
}: OrdersStreamPanelProps) {
  const [period, setPeriod] = useState<"Month" | "Quarter">("Month");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  const sortedTours = useMemo(() => {
    if (sortMode === "default") return tours;
    const copy = [...tours];
    if (sortMode === "delay") {
      return copy.sort((a, b) => b.delayMin - a.delayMin);
    }
    return copy.sort((a, b) => a.etaTime.localeCompare(b.etaTime));
  }, [tours, sortMode]);

  const totalCount = period === "Month" ? 6484 + tours.length : 19412 + tours.length * 3;
  const periodLabel =
    locale === "de"
      ? period === "Month"
        ? "Monat"
        : "Quartal"
      : period;

  const filterChips: ReadonlyArray<{ key: TourStatus | "ALL"; de: string; en: string }> = [
    { key: "ALL", de: "Alle", en: "All" },
    { key: "FREIGEGEBEN", de: "Freigegeben", en: "Cleared" },
    { key: "PLANMAESSIG", de: "In Transit", en: "In Transit" },
    { key: "RAMPEN_CHECK", de: "Rampen-Check", en: "Loading" },
    { key: "VERZOEGERUNG", de: "Verzögert", en: "Delayed" },
  ];

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(sortedTours, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bahntakt-tours.json";
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  };

  const badgeStyle = (status: TourStatus) => {
    switch (status) {
      case "FREIGEGEBEN":
        return "text-[#4ade80] bg-[#4ade80]/15 border-[#4ade80]/30";
      case "PLANMAESSIG":
        return "text-[#facc15] bg-[#facc15]/15 border-[#facc15]/30";
      case "RAMPEN_CHECK":
        return "text-[#38bdf8] bg-[#38bdf8]/15 border-[#38bdf8]/30";
      case "VERZOEGERUNG":
        return "text-[#2dd4bf] bg-[#2dd4bf]/15 border-[#2dd4bf]/30";
    }
  };

  return (
    <section
      data-testid="tours-table"
      className="bt-panel p-4 sm:p-5 flex flex-col justify-between gap-3 h-full"
    >
      {/* Header matching Dribbble Orders Card */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 pb-1">
          <div>
            <h3 className="text-[13.5px] font-medium text-slate-100">
              {locale === "de" ? "Aufträge & Touren" : "Orders"}
            </h3>
            <div className="font-mono-tech text-[11px] text-slate-400">
              Total: {totalCount.toLocaleString(locale === "de" ? "de-DE" : "en-US")}
            </div>
          </div>

          <div className="flex items-center gap-1.5 relative" ref={menuRef}>
            {activeFilter !== "ALL" && (
              <button
                type="button"
                onClick={onResetFilter}
                className="rounded-lg border border-white/10 bg-[#252a30] px-2.5 py-1 font-mono-tech text-[10.5px] text-slate-200 hover:bg-[#2f353d] cursor-pointer"
              >
                Reset ✕
              </button>
            )}
            <button
              type="button"
              data-testid="orders-period-btn"
              onClick={() => setPeriod((p) => (p === "Month" ? "Quarter" : "Month"))}
              className="rounded-lg border border-white/10 bg-[#23282e] hover:bg-[#2c323a] px-2.5 py-1 font-mono-tech text-[11px] text-slate-200 cursor-pointer transition-colors"
            >
              {periodLabel} ▾
            </button>
            <button
              type="button"
              data-testid="orders-filter-toggle-btn"
              onClick={() => setShowFilters((v) => !v)}
              aria-label="Filter orders"
              aria-pressed={showFilters}
              className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                showFilters || activeFilter !== "ALL"
                  ? "border-[#4ade80]/45 bg-[#4ade80]/15 text-[#4ade80]"
                  : "border-white/10 bg-[#23282e] text-slate-300 hover:text-white"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="orders-more-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="More order actions"
              aria-expanded={menuOpen}
              className="w-7 h-7 rounded-lg border border-white/10 bg-[#23282e] hover:bg-[#2c323a] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer transition-colors"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>

            {menuOpen && (
              <div
                data-testid="orders-more-menu"
                className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-white/12 bg-[#1c2026]/98 backdrop-blur-xl p-1.5 shadow-2xl space-y-0.5 text-[11px] font-mono-tech"
              >
                <div className="px-2 py-1 text-[9.5px] uppercase tracking-wider text-slate-400">
                  {locale === "de" ? "Sortierung" : "Sort Orders"}
                </div>
                {(
                  [
                    { id: "default", de: "Standard-Reihenfolge", en: "Default Order" },
                    { id: "delay", de: "Verzögerung zuerst", en: "Delay Priority" },
                    { id: "eta", de: "ETA aufsteigend", en: "Earliest ETA" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortMode(opt.id);
                      setMenuOpen(false);
                    }}
                    className={`w-full rounded-lg px-2 py-1.5 text-left flex items-center justify-between cursor-pointer ${
                      sortMode === opt.id
                        ? "bg-[#4ade80]/15 text-[#4ade80] font-semibold"
                        : "text-slate-200 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span>{locale === "de" ? opt.de : opt.en}</span>
                    {sortMode === opt.id && <span>✓</span>}
                  </button>
                ))}
                <div className="my-1 border-t border-white/10" />
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-slate-200 hover:bg-white/[0.06] flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3 h-3 text-[#38bdf8]" />
                  <span>{locale === "de" ? "Touren als JSON" : "Export Tours JSON"}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {filterChips.map((chip) => {
              const selected = activeFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => {
                    if (chip.key === "ALL") {
                      onResetFilter();
                    } else {
                      onSelectStatusFilter?.(chip.key);
                    }
                  }}
                  className={`rounded-md border px-2 py-0.5 font-mono-tech text-[10px] cursor-pointer transition-colors ${
                    selected
                      ? "border-[#4ade80]/50 bg-[#4ade80]/15 text-[#4ade80] font-semibold"
                      : "border-white/10 bg-[#1f2328] text-slate-300 hover:text-white"
                  }`}
                >
                  {locale === "de" ? chip.de : chip.en}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Scrollable Order Feed with dark-themed hairline scrollbar matching panel height */}
      <div className="space-y-2.5 max-h-[328px] overflow-y-auto pr-1.5">
        {sortedTours.length === 0 ? (
          <div className="bt-subcard p-5 text-center space-y-2">
            <p className="font-mono-tech text-xs text-slate-300">
              {locale === "de"
                ? "Keine Touren für aktuellen Filter oder Suchbegriff."
                : "No tours match the active filter or search."}
            </p>
            <button
              type="button"
              onClick={onResetFilter}
              className="rounded-lg border border-white/15 bg-[#252a30] hover:bg-white hover:text-[#0f172a] px-3 py-1 font-mono-tech text-[11px] font-semibold text-white cursor-pointer transition-colors"
            >
              {locale === "de" ? "Filter zurücksetzen" : "Reset Filter"}
            </button>
          </div>
        ) : (
          sortedTours.map((tour) => {
          const isSelected = tour.id === selectedTourId;
          const weightKg = 14200 + tour.utilizationPct * 95;
          return (
            <div
              key={tour.id}
              onClick={() => onSelectTour(tour.id)}
              className={`bt-subcard p-3.5 space-y-2.5 cursor-pointer transition-colors ${
                isSelected
                  ? "border-white/25 bg-[#242930]"
                  : "hover:border-white/15 hover:bg-[#22262c]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tech text-[12px] font-semibold text-white">
                    #{tour.id}
                  </span>
                  <span
                    className={`bt-wf-badge rounded px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold border ${badgeStyle(tour.status)}`}
                  >
                    {tour.status}
                  </span>
                </div>

                {isSelected && (
                  <button
                    type="button"
                    data-testid="approve-tour-btn"
                    disabled={isUpdating}
                    onClick={(e) => {
                      e.stopPropagation();
                      void onUpdateStatus(tour.id, "FREIGEGEBEN");
                    }}
                    className="bt-btn rounded-md bg-[#22c55e]/20 border border-[#22c55e]/40 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#4ade80] hover:bg-[#22c55e] hover:text-[#0f172a] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{locale === "de" ? "Freigeben" : "Clear Dock"}</span>
                  </button>
                )}
              </div>

              {/* Pinpoint Route Address Row */}
              <div className="grid grid-cols-12 gap-2 items-start text-[11px]">
                <div className="col-span-8 flex gap-2.5">
                  <div className="flex flex-col items-center pt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    <span className="w-px h-5 border-l border-dashed border-slate-500 my-0.5" />
                    <span className="w-1.5 h-1.5 rounded-full border border-slate-300" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-[10.5px] text-slate-400">
                      {locale === "de" ? "Touren-Route" : "Shipment Route"} · {tour.carrier}
                    </div>
                    <div className="text-slate-200 truncate">
                      {tour.origin} ({tour.hub})
                    </div>
                    <div className="text-slate-300 truncate">
                      {tour.destination} · {tour.rampSlot}
                    </div>
                  </div>
                </div>

                <div className="col-span-4 text-right font-mono-tech space-y-1">
                  <div>
                    <div className="text-[10px] text-slate-400">
                      {locale === "de" ? "Ankunft ETA" : "Est. delivery"}
                    </div>
                    <div className="text-slate-100 font-medium">
                      {tour.etaTime}
                      {tour.delayMin > 0 ? ` (+${tour.delayMin}m)` : ""}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">
                      {locale === "de" ? "Nutzlast" : "Total weight"}
                    </div>
                    <div className="text-slate-200">{weightKg.toLocaleString("de-DE")} kg</div>
                  </div>
                </div>
              </div>
            </div>
          );
          })
        )}
      </div>
    </section>
  );
}

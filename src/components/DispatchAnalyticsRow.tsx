"use client";

import Image from "next/image";
import { useState, type MouseEvent } from "react";
import type { DesignMode, Locale, TourRecord } from "@/domain/types";

interface DispatchAnalyticsRowProps {
  tours: ReadonlyArray<TourRecord>;
  designMode: DesignMode;
  locale: Locale;
  activeFilter: string;
  onSelectStatusFilter: (status: string) => void;
}

const CHART_MONTHS = ["Feb", "Apr", "Jun", "Jul", "Sep", "Nov"];
const VOLUME_SERIES = [2150, 2680, 2920, 2540, 3520, 3890, 3410, 4120, 4634, 4280, 5120, 4890, 4620];
const AVG_SERIES = [1180, 1490, 1760, 1410, 1980, 1690, 1520, 1890, 2140, 1960, 2410, 2240, 2080];
const DATES_LABEL = [
  "12.02.2026",
  "03.03.2026",
  "21.03.2026",
  "14.04.2026",
  "05.05.2026",
  "28.05.2026",
  "18.06.2026",
  "05.07.2026",
  "24.07.2026",
  "19.08.2026",
  "12.09.2026",
  "18.10.2026",
  "11.12.2026",
];

export function DispatchAnalyticsRow({
  tours,
  designMode,
  locale,
  activeFilter,
  onSelectStatusFilter,
}: DispatchAnalyticsRowProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(8);
  const [period, setPeriod] = useState<"Month" | "Quarter">("Month");
  const isWireframe = designMode === "wireframe";

  const w = 640;
  const h = 152;
  const padT = 14;
  const padB = 8;
  const plotH = h - padT - padB;
  const mult = period === "Month" ? 1 : 1.12;

  const greenPts = VOLUME_SERIES.map((val, idx) => {
    const ratioX = idx / (VOLUME_SERIES.length - 1);
    const x = ratioX * w;
    const y = padT + (1 - Math.min(0.92, (val * mult) / 6000)) * plotH;
    return { x, y, val: Math.round(val * mult), pctX: ratioX * 100 };
  });

  const whitePts = AVG_SERIES.map((val, idx) => {
    const ratioX = idx / (AVG_SERIES.length - 1);
    const x = ratioX * w;
    const y = padT + (1 - Math.min(0.86, (val * mult) / 6000)) * plotH;
    return { x, y, hours: `${6 + (idx % 3)}h ${19 + ((idx * 11) % 40)}m` };
  });

  const toSmoothPath = (pts: ReadonlyArray<{ x: number; y: number }>) => {
    if (pts.length === 0) return "";
    return pts.reduce((acc, p, i, arr) => {
      if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      const prev = arr[i - 1]!;
      const cx = ((prev.x + p.x) / 2).toFixed(1);
      return `${acc} C ${cx} ${prev.y.toFixed(1)}, ${cx} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }, "");
  };

  const greenLine = toSmoothPath(greenPts);
  const greenArea = `${greenLine} L ${w} ${h} L 0 ${h} Z`;
  const whiteLine = toSmoothPath(whitePts);
  const whiteArea = `${whiteLine} L ${w} ${h} L 0 ${h} Z`;

  const activePt = greenPts[hoveredIdx] ?? greenPts[8]!;
  const activeAvg = whitePts[hoveredIdx] ?? whitePts[8]!;
  const activeDate = DATES_LABEL[hoveredIdx] ?? "11.12.2026";
  const flipTooltipLeft = activePt.pctX > 56;

  // Accurate continuous pointer scrubbing aligned 1:1 with SVG vertex coordinates
  const handleChartScrub = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(normX * (VOLUME_SERIES.length - 1));
    if (idx !== hoveredIdx) {
      setHoveredIdx(idx);
    }
  };

  const statusItems = [
    { key: "FREIGEGEBEN", labelDe: "Zugestellt", labelEn: "Delivered", pct: 46, color: "#4ade80" },
    { key: "PLANMAESSIG", labelDe: "In Transit", labelEn: "In Transit", pct: 26, color: "#eab308" },
    { key: "RAMPEN_CHECK", labelDe: "Verladung", labelEn: "Loading", pct: 12, color: "#38bdf8" },
    { key: "VERZOEGERUNG", labelDe: "Verzögert", labelEn: "Delayed", pct: 10, color: "#2dd4bf" },
    { key: "ALL", labelDe: "Storno", labelEn: "Cancelled", pct: 6, color: "#ef4444" },
  ];

  const vehiclesActive = 73 + tours.length;

  return (
    <div className="space-y-4">
      {/* Top Card: Full-Width Dual-Spline Volume & Transit Time Chart */}
      <section className="bt-panel p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13.5px] font-medium text-slate-100">
            {locale === "de" ? "Sendungsvolumen & Laufzeit" : "Shipments Volume & Transit Time"}
          </h3>
          <button
            type="button"
            onClick={() => setPeriod((p) => (p === "Month" ? "Quarter" : "Month"))}
            className="rounded-lg border border-white/10 bg-[#23282e] px-2.5 py-1 font-mono-tech text-[11px] text-slate-200 hover:bg-[#2c323a] cursor-pointer"
          >
            {locale === "de" ? (period === "Month" ? "Monat" : "Quartal") : period} ▾
          </button>
        </div>

        {/* Continuous Scrub Surface */}
        <div
          data-testid="volume-chart-scrub"
          onMouseMove={handleChartScrub}
          className="relative w-full select-none cursor-crosshair"
        >
          <div className="relative w-full h-[148px]">
            <svg
              viewBox={`0 0 ${w} ${h}`}
              preserveAspectRatio="none"
              className="w-full h-full block overflow-visible"
            >
              <defs>
                <linearGradient id="bt-emerald-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4ade80" stopOpacity="0.38" />
                  <stop offset="65%" stopColor="#4ade80" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#4ade80" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="bt-white-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0.25, 0.55, 0.85].map((ratio) => (
                <line
                  key={ratio}
                  x1="0"
                  y1={ratio * h}
                  x2={w}
                  y2={ratio * h}
                  stroke="rgba(255,255,255,0.045)"
                />
              ))}

              {!isWireframe && <path d={greenArea} fill="url(#bt-emerald-grad)" />}
              <path
                d={greenLine}
                fill="none"
                stroke={isWireframe ? "#94a3b8" : "#4ade80"}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeDasharray={isWireframe ? "5 4" : undefined}
              />

              {!isWireframe && <path d={whiteArea} fill="url(#bt-white-grad)" />}
              <path
                d={whiteLine}
                fill="none"
                stroke="rgba(226, 232, 240, 0.45)"
                strokeWidth="1.4"
                vectorEffect="non-scaling-stroke"
                strokeDasharray={isWireframe ? "3 3" : undefined}
              />

              <line
                x1={activePt.x}
                y1="4"
                x2={activePt.x}
                y2={h}
                stroke="rgba(255,255,255,0.28)"
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Exact 1:1 Aligned Dots Overlay */}
            <div className="pointer-events-none absolute inset-0">
              <span
                style={{
                  left: `${activePt.pctX}%`,
                  top: `${(activePt.y / h) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#4ade80]/25 animate-pulse transition-all duration-150"
              />
              <span
                style={{
                  left: `${activePt.pctX}%`,
                  top: `${(activePt.y / h) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#4ade80] ring-2 ring-[#191c20] transition-all duration-150"
              />
              <span
                style={{
                  left: `${activePt.pctX}%`,
                  top: `${(activeAvg.y / h) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-200 ring-2 ring-[#191c20] transition-all duration-150"
              />
            </div>

            {/* Smooth Clamped Tooltip Tracking Crosshair */}
            <div
              data-testid="volume-chart-tooltip"
              style={{
                left: `${activePt.pctX}%`,
                transform: flipTooltipLeft
                  ? "translate(calc(-100% - 12px), -50%)"
                  : "translate(12px, -50%)",
              }}
              className="pointer-events-none absolute top-1/2 z-20 rounded-xl border border-white/15 bg-[#15181c]/95 backdrop-blur-md px-3 py-2 text-[10.5px] font-mono-tech shadow-xl transition-all duration-150"
            >
              <div className="text-slate-400 text-[10px] mb-0.5">{activeDate}</div>
              <div className="text-slate-100 flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-1.5 h-3 rounded-full bg-[#4ade80]" />
                <span>{locale === "de" ? "Sendungen" : "Shipments"}</span>
                <span className="font-semibold text-white">{activePt.val}</span>
              </div>
              <div className="text-slate-300 flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-1.5 h-3 rounded-full bg-slate-300" />
                <span>{locale === "de" ? "Ø Laufzeit" : "Avg. Time"}</span>
                <span className="font-semibold text-white">{activeAvg.hours}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 px-0.5 font-mono-tech text-[10.5px] text-slate-400 border-t border-white/[0.06]">
            {CHART_MONTHS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Split Cards: Status Overview Bar + Vehicles in Transit 3D Truck */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <section className="sm:col-span-7 bt-panel p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-medium text-slate-100">
              {locale === "de" ? "Status-Übersicht" : "Status Overview"}
            </h3>
            <button
              type="button"
              onClick={() => setPeriod((p) => (p === "Month" ? "Quarter" : "Month"))}
              className="rounded-md border border-white/10 bg-[#23282e] hover:bg-[#2c323a] px-2 py-0.5 font-mono-tech text-[10.5px] text-slate-300 cursor-pointer"
            >
              {locale === "de" ? (period === "Month" ? "Monat" : "Quartal") : period}
            </button>
          </div>

          <div className="flex h-6 w-full gap-1 overflow-hidden">
            {statusItems.map((seg) => (
              <button
                key={seg.key}
                type="button"
                onClick={() => onSelectStatusFilter(seg.key)}
                style={{
                  width: `${seg.pct}%`,
                  backgroundColor: isWireframe ? "rgba(148,163,184,0.3)" : seg.color,
                }}
                title={`${locale === "de" ? seg.labelDe : seg.labelEn}: ${seg.pct}%`}
                className="h-full rounded-[6px] transition-opacity hover:opacity-85 cursor-pointer"
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-x-2 gap-y-1.5 text-[11px] text-slate-300">
            {statusItems.map((seg) => {
              const selected = activeFilter === seg.key && seg.key !== "ALL";
              return (
                <button
                  key={seg.key}
                  type="button"
                  onClick={() => onSelectStatusFilter(seg.key)}
                  className={`flex items-center gap-1.5 text-left truncate cursor-pointer hover:text-white ${
                    selected ? "text-white font-semibold underline" : ""
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate">
                    {locale === "de" ? seg.labelDe : seg.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="sm:col-span-5 bt-panel p-4 relative overflow-hidden flex flex-col justify-between min-h-[144px]">
          <div className="relative z-10">
            <h3 className="text-[13px] font-medium text-slate-100">
              {locale === "de" ? "Fahrzeuge aktiv" : "Vehicles in Transit"}
            </h3>
            <div className="mt-3">
              <span className="font-mono-tech text-[11.5px] font-semibold text-[#4ade80]">
                +5
              </span>
              <div className="font-display text-[30px] font-semibold tracking-tight text-white leading-none mt-0.5 tabular-nums">
                {vehiclesActive}
              </div>
            </div>
          </div>

          <div className="absolute -bottom-1 -right-2 w-[124px] h-[94px] pointer-events-none select-none">
            <Image
              src="/assets/truck-3d-dark.jpg"
              alt="3D Semi-Truck in Transit"
              width={140}
              height={106}
              className="bt-wf-media w-full h-full object-cover rounded-tl-xl opacity-95 mix-blend-lighten"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

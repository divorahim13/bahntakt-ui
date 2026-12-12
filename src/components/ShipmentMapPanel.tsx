"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { DesignMode, Locale, TourRecord, TourStatus } from "@/domain/types";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";

interface HubNode {
  readonly code: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

const HUBS: readonly HubNode[] = [
  { code: "RTM", label: "Rotterdam", x: 165, y: 185 },
  { code: "HAM", label: "Hamburg", x: 560, y: 82 },
  { code: "DTM", label: "Dortmund", x: 345, y: 195 },
  { code: "DUS", label: "Düsseldorf", x: 300, y: 235 },
  { code: "CGN", label: "Köln", x: 325, y: 268 },
  { code: "FRA", label: "Frankfurt R3", x: 495, y: 318 },
  { code: "STR", label: "Stuttgart", x: 515, y: 398 },
  { code: "NUE", label: "Nürnberg", x: 655, y: 372 },
  { code: "BSL", label: "Basel", x: 405, y: 465 },
  { code: "MUC", label: "München GVZ", x: 745, y: 448 },
];

interface CorridorPathMeta {
  readonly tourId: string;
  readonly d: string;
  readonly pinCode: string;
  readonly labelDe: string;
  readonly labelEn: string;
  readonly pinX: number;
  readonly pinY: number;
  readonly tone: "delivered" | "transit" | "loading" | "delayed" | "cancelled";
  readonly layer: "STANDARD" | "KUEHLKETTE" | "GEFAHRGUT";
}

const CORRIDOR_ROUTES: readonly CorridorPathMeta[] = [
  {
    tourId: "TR-4019",
    d: "M 300 235 Q 395 270 495 318",
    pinCode: "#4870",
    labelDe: "In Transit",
    labelEn: "In Transit",
    pinX: 34,
    pinY: 54,
    tone: "transit",
    layer: "STANDARD",
  },
  {
    tourId: "TR-4024",
    d: "M 560 82 Q 615 260 745 448",
    pinCode: "#4860",
    labelDe: "Verzögert",
    labelEn: "Delayed",
    pinX: 54,
    pinY: 44,
    tone: "delayed",
    layer: "KUEHLKETTE",
  },
  {
    tourId: "TR-4031",
    d: "M 345 195 Q 245 182 165 185",
    pinCode: "#4869",
    labelDe: "ADR Check",
    labelEn: "Loading",
    pinX: 21,
    pinY: 36,
    tone: "loading",
    layer: "GEFAHRGUT",
  },
  {
    tourId: "TR-4038",
    d: "M 325 268 Q 370 365 405 465",
    pinCode: "#5419",
    labelDe: "Zugestellt",
    labelEn: "Delivered",
    pinX: 33,
    pinY: 79,
    tone: "delivered",
    layer: "STANDARD",
  },
  {
    tourId: "TR-4042",
    d: "M 515 398 Q 585 385 655 372",
    pinCode: "#4821",
    labelDe: "Kühlkette",
    labelEn: "In Transit",
    pinX: 56,
    pinY: 74,
    tone: "delivered",
    layer: "KUEHLKETTE",
  },
];

interface ShipmentMapPanelProps {
  tours: ReadonlyArray<TourRecord>;
  selectedTourId: string;
  onSelectTour: (id: string) => void;
  onUpdateStatus: (tourId: string, nextStatus: TourStatus) => void;
  designMode: DesignMode;
  onToggleDesignMode: () => void;
  locale: Locale;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  statusFilter: string;
}

export function ShipmentMapPanel({
  tours,
  selectedTourId,
  onSelectTour,
  onUpdateStatus,
  designMode,
  onToggleDesignMode,
  locale,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
}: ShipmentMapPanelProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showPins, setShowPins] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [layerFilter, setLayerFilter] = useState<"ALL" | "KUEHLKETTE" | "GEFAHRGUT">("ALL");

  const draggingRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const isWireframe = designMode === "wireframe";
  const activeTour = tours.find((t) => t.id === selectedTourId) ?? tours[0]!;

  useEffect(() => {
    if (!isFullscreen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [isFullscreen]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, input")) return;
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    setPan({
      x: Math.max(-180, Math.min(180, draggingRef.current.origX + dx)),
      y: Math.max(-110, Math.min(110, draggingRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setLayerFilter("ALL");
  };

  const onTimePct = useMemo(() => {
    const delayed = tours.filter((t) => t.status === "VERZOEGERUNG").length;
    return Math.max(72, 92 - delayed * 5);
  }, [tours]);

  const deliveredCount = useMemo(
    () => 540 + tours.filter((t) => t.status === "FREIGEGEBEN").length * 3,
    [tours],
  );
  const inTransitCount = useMemo(
    () => 298 + tours.filter((t) => t.status === "PLANMAESSIG").length * 3,
    [tours],
  );

  const toneColor: Record<CorridorPathMeta["tone"], string> = {
    delivered: "#4ade80",
    transit: "#eab308",
    loading: "#38bdf8",
    delayed: "#2dd4bf",
    cancelled: "#f87171",
  };

  const toneBadgeClasses: Record<CorridorPathMeta["tone"], string> = {
    delivered: "text-[#4ade80] bg-[#4ade80]/15 border-[#4ade80]/30",
    transit: "text-[#facc15] bg-[#facc15]/15 border-[#facc15]/30",
    loading: "text-[#38bdf8] bg-[#38bdf8]/15 border-[#38bdf8]/30",
    delayed: "text-[#2dd4bf] bg-[#2dd4bf]/15 border-[#2dd4bf]/30",
    cancelled: "text-[#f87171] bg-[#f87171]/15 border-[#f87171]/30",
  };

  const visibleRoutes = CORRIDOR_ROUTES.filter((r) => {
    const q = searchQuery.trim().toLowerCase();
    const matchQuery = !q || r.pinCode.toLowerCase().includes(q) || r.tourId.toLowerCase().includes(q);
    const matchLayer = layerFilter === "ALL" || r.layer === layerFilter;
    if (statusFilter === "ALL") return matchQuery && matchLayer;
    if (statusFilter === "FREIGEGEBEN") return matchQuery && matchLayer && r.tone === "delivered";
    if (statusFilter === "VERZOEGERUNG") return matchQuery && matchLayer && r.tone === "delayed";
    if (statusFilter === "RAMPEN_CHECK") return matchQuery && matchLayer && r.tone === "loading";
    if (statusFilter === "PLANMAESSIG") return matchQuery && matchLayer && r.tone === "transit";
    return matchQuery && matchLayer;
  });

  const wrapperClass = isFullscreen
    ? "fixed inset-2 sm:inset-5 z-50 bt-panel overflow-hidden flex flex-col lg:flex-row shadow-[0_28px_90px_rgba(0,0,0,0.85)]"
    : "bt-panel relative overflow-hidden h-[340px] sm:h-[385px]";

  return (
    <>
      {isFullscreen && (
        <div
          onClick={() => setIsFullscreen(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
        />
      )}

      <section data-testid="shipment-map-panel" className={wrapperClass}>
        {/* Main Map Interactive Canvas */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative flex-1 min-w-0 h-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
        >
          {/* Pan + Zoom Layer */}
          <div
            className="absolute inset-0 transition-transform duration-150 ease-out origin-center"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            <svg
              viewBox="0 0 1100 520"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full"
              aria-label="Interactive DACH-NL Cartographic Freight Corridor Map"
            >
              {/* Ocean / Base Terrain */}
              <rect width="1100" height="520" fill={isWireframe ? "#0d1218" : "#15181c"} />

              {/* Stylized DACH + Benelux Regional Landmass Contour Polygon */}
              <path
                d="M 90 120 L 310 95 L 490 55 L 700 45 L 865 110 L 920 270 L 820 435 L 555 495 L 330 485 L 180 390 L 85 265 Z"
                fill={isWireframe ? "rgba(148,163,184,0.04)" : "#1c2026"}
                stroke={isWireframe ? "rgba(148,163,184,0.38)" : "rgba(255,255,255,0.09)"}
                strokeWidth="1.4"
                strokeDasharray={isWireframe ? "6 4" : undefined}
              />

              {/* Topographic / Radar Telemetry Contour Rings around Frankfurt Central Hub */}
              {[95, 195, 310].map((r) => (
                <circle
                  key={r}
                  cx="495"
                  cy="318"
                  r={r}
                  fill="none"
                  stroke={isWireframe ? "rgba(148,163,184,0.14)" : "rgba(255,255,255,0.035)"}
                  strokeDasharray={isWireframe ? "3 5" : "2 6"}
                />
              ))}

              {/* Industrial Freight Park & Logistics Zone Polygons (Muted Olive-Emerald) */}
              <g
                fill={isWireframe ? "rgba(148,163,184,0.08)" : "rgba(74, 222, 128, 0.16)"}
                stroke={isWireframe ? "rgba(148,163,184,0.35)" : "rgba(74, 222, 128, 0.32)"}
                strokeWidth="1"
                strokeDasharray={isWireframe ? "3 3" : undefined}
              >
                <polygon points="145,165 190,162 195,205 148,208" />
                <polygon points="535,62 595,58 602,98 540,104" />
                <polygon points="282,212 365,180 375,275 292,288" />
                <polygon points="468,298 525,292 532,338 475,342" />
                <polygon points="712,425 780,418 788,468 720,475" />
              </g>

              {/* Wireframe Blueprint CAD Lat/Lon Grid Labels */}
              {isWireframe && (
                <g className="font-mono-tech" fontSize="9.5" fill="#64748b">
                  <line x1="0" y1="130" x2="1100" y2="130" stroke="rgba(148,163,184,0.12)" />
                  <line x1="0" y1="260" x2="1100" y2="260" stroke="rgba(148,163,184,0.12)" />
                  <line x1="0" y1="390" x2="1100" y2="390" stroke="rgba(148,163,184,0.12)" />
                  <line x1="300" y1="0" x2="300" y2="520" stroke="rgba(148,163,184,0.12)" />
                  <line x1="600" y1="0" x2="600" y2="520" stroke="rgba(148,163,184,0.12)" />
                  <line x1="900" y1="0" x2="900" y2="520" stroke="rgba(148,163,184,0.12)" />
                  <text x="18" y="124">53°00&apos; N</text>
                  <text x="18" y="254">51°00&apos; N</text>
                  <text x="18" y="384">49°00&apos; N</text>
                  <text x="306" y="22">07°00&apos; E</text>
                  <text x="606" y="22">10°00&apos; E</text>
                  <text x="906" y="22">13°00&apos; E</text>
                </g>
              )}

              {/* Primary DACH Rhine & Elbe Artery River */}
              <path
                d="M 165 185 C 260 215, 315 245, 345 305 C 370 360, 385 415, 405 465"
                fill="none"
                stroke={isWireframe ? "#475569" : "#1d4ed8"}
                strokeWidth={isWireframe ? "5" : "9"}
                strokeLinecap="round"
                opacity={isWireframe ? "0.6" : "0.65"}
              />
              <path
                d="M 540 50 C 565 110, 620 155, 695 215"
                fill="none"
                stroke={isWireframe ? "#475569" : "#1d4ed8"}
                strokeWidth={isWireframe ? "4" : "6"}
                strokeLinecap="round"
                opacity="0.45"
              />

              {/* Curved Active Freight Corridor Paths + Animated Moving Trucks */}
              {visibleRoutes.map((route, i) => {
                const isSelected = route.tourId === selectedTourId;
                const strokeColor = isWireframe ? "#cbd5e1" : toneColor[route.tone];
                const pathId = `bt-route-path-${route.tourId}`;
                return (
                  <g
                    key={route.tourId}
                    onClick={() => onSelectTour(route.tourId)}
                    className="cursor-pointer"
                  >
                    {/* Base Corridor Shadow */}
                    <path
                      id={pathId}
                      d={route.d}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isSelected ? "3.2" : "1.8"}
                      strokeDasharray={isWireframe ? "5 4" : isSelected ? undefined : "4 4"}
                      opacity={isSelected ? "0.95" : "0.52"}
                    />

                    {/* Continuous Animated Moving Vehicle Packet along Curve */}
                    <circle
                      r={isSelected ? "4.8" : "3.2"}
                      fill={isWireframe ? "#ffffff" : strokeColor}
                    >
                      <animateMotion
                        dur={`${4.2 + i * 0.9}s`}
                        repeatCount="indefinite"
                        begin={`${i * 0.5}s`}
                      >
                        <mpath href={`#${pathId}`} />
                      </animateMotion>
                    </circle>
                  </g>
                );
              })}

              {/* City Hub Nodes & CAD Markers */}
              {HUBS.map((hub) => {
                const isInSelected =
                  activeTour.origin.includes(hub.label) ||
                  activeTour.destination.includes(hub.label);
                return (
                  <g key={hub.code}>
                    {isWireframe && (
                      <rect
                        x={hub.x - 10}
                        y={hub.y - 10}
                        width="20"
                        height="20"
                        fill="none"
                        stroke="rgba(148,163,184,0.45)"
                        strokeDasharray="2 2"
                      />
                    )}
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isInSelected ? "5.5" : "3.8"}
                      fill={isInSelected ? "#4ade80" : "#15181c"}
                      stroke={isInSelected ? "#ffffff" : "#94a3b8"}
                      strokeWidth="1.6"
                    />
                    <text
                      x={hub.x + 9}
                      y={hub.y + 3}
                      fontSize="10"
                      fontWeight={isInSelected ? "700" : "500"}
                      fill={isInSelected ? "#ffffff" : "#94a3b8"}
                      className="font-mono-tech"
                    >
                      {isWireframe ? `${hub.code} [${hub.x},${hub.y}]` : hub.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Interactive Shipment Pill Markers */}
            {showPins &&
              visibleRoutes.map((route, idx) => {
                const isSelected = route.tourId === selectedTourId;
                const mobileKeep = idx === 0 || idx === 1 || idx === 4;
                return (
                  <button
                    key={route.tourId}
                    type="button"
                    onClick={() => onSelectTour(route.tourId)}
                    style={{ left: `${route.pinX}%`, top: `${route.pinY}%` }}
                    className={`bt-btn -translate-x-1/2 -translate-y-1/2 absolute z-10 rounded-lg border px-2 py-1 ${
                      mobileKeep ? "flex" : "hidden sm:flex"
                    } items-center gap-1.5 backdrop-blur-md shadow-lg cursor-pointer ${
                      isSelected
                        ? "bg-[#252a30] border-white/45 ring-2 ring-[#4ade80]/35 scale-105"
                        : "bg-[#1a1d21]/92 border-white/10 hover:border-white/30"
                    }`}
                  >
                    <Package className="w-3 h-3 text-slate-300 shrink-0" />
                    <span className="font-mono-tech text-[10.5px] font-semibold text-white">
                      {route.pinCode}
                    </span>
                    <span
                      className={`bt-wf-badge rounded px-1.5 py-0.5 font-mono-tech text-[9.5px] font-semibold border ${toneBadgeClasses[route.tone]}`}
                    >
                      {locale === "de" ? route.labelDe : route.labelEn}
                    </span>
                  </button>
                );
              })}
          </div>

          {/* Top Floating Bar: Search + Layer Switcher + Fullscreen Controls */}
          <div className="relative z-20 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#181b20]/92 backdrop-blur-md px-3 py-2 w-[190px] sm:w-[240px] shadow-md">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  data-testid="map-search-input"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder={locale === "de" ? "Route / Hub..." : "Search route / hub..."}
                  className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowPins((v) => !v)}
                title={showPins ? "Hide map badges" : "Show map badges"}
                className="bt-btn w-9 h-9 rounded-xl border border-white/10 bg-[#181b20]/92 backdrop-blur-md flex items-center justify-center text-slate-200 hover:text-white shadow-md cursor-pointer"
              >
                {showPins ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>

              {/* Live Map Layer Switcher */}
              <div className="hidden md:flex items-center rounded-xl border border-white/10 bg-[#181b20]/92 backdrop-blur-md p-1 gap-1 shadow-md font-mono-tech text-[10.5px]">
                {(["ALL", "KUEHLKETTE", "GEFAHRGUT"] as const).map((layer) => (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => setLayerFilter(layer)}
                    className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                      layerFilter === layer
                        ? "bg-white text-[#0f172a] font-bold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {layer === "ALL"
                      ? locale === "de"
                        ? "Alle"
                        : "All"
                      : layer === "KUEHLKETTE"
                        ? "Cold +2°C"
                        : "ADR"}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Controls: Fullscreen Wireframe Switch + Expand/Close */}
            <div className="pointer-events-auto flex items-center gap-2">
              {isFullscreen && (
                <button
                  type="button"
                  onClick={onToggleDesignMode}
                  className="rounded-xl border border-white/15 bg-[#181b20]/95 px-3 py-2 font-mono-tech text-[11px] font-semibold text-white hover:bg-[#252a30] cursor-pointer shadow-md"
                >
                  {isWireframe ? "Switch → Hi-Fi (W)" : "Switch → Wireframe (W)"}
                </button>
              )}

              <button
                type="button"
                data-testid="map-fullscreen-btn"
                onClick={() => setIsFullscreen((v) => !v)}
                aria-label={isFullscreen ? "Exit fullscreen" : "Expand map fullscreen"}
                className="bt-btn w-9 h-9 rounded-xl border border-white/10 bg-[#181b20]/92 backdrop-blur-md flex items-center justify-center text-slate-200 hover:text-white shadow-md cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Bottom HUD + Zoom & Reset Pan */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex items-end justify-between pointer-events-none">
            <div className="rounded-xl border border-white/10 bg-[#14171a]/88 backdrop-blur-md px-3.5 py-2.5 text-[11.5px] space-y-0.5 pointer-events-auto shadow-lg">
              <div className="flex items-center gap-2 text-slate-300">
                <span>{locale === "de" ? "Heute zugestellt:" : "Delivered Today:"}</span>
                <span className="font-mono-tech font-semibold text-white">{deliveredCount}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span>{locale === "de" ? "Unterwegs (Transit):" : "In Transit Today:"}</span>
                <span className="font-mono-tech font-semibold text-white">{inTransitCount}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span>{locale === "de" ? "Pünktlichkeitsrate (%):" : "On-Time Rate Today (%):"}</span>
                <span className="font-mono-tech font-semibold text-[#4ade80]">{onTimePct}%</span>
              </div>
            </div>

            <div className="pointer-events-auto flex flex-col rounded-xl border border-white/10 bg-[#181b20]/92 backdrop-blur-md overflow-hidden shadow-lg">
              <button
                type="button"
                data-testid="map-zoom-in"
                onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.2).toFixed(2))))}
                aria-label="Zoom in"
                className="w-8 h-8 flex items-center justify-center text-slate-200 hover:bg-white/10 border-b border-white/10 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="map-zoom-out"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
                aria-label="Zoom out"
                className="w-8 h-8 flex items-center justify-center text-slate-200 hover:bg-white/10 border-b border-white/10 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetView}
                title="Reset zoom & pan"
                aria-label="Reset view"
                className="w-8 h-8 flex items-center justify-center text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Docked Fullscreen Corridor Inspector Drawer (renders exclusively in Fullscreen focus mode!) */}
        {isFullscreen && (
          <aside
            data-testid="map-fullscreen-inspector"
            className="w-full lg:w-[330px] shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#16191d] p-5 flex flex-col justify-between gap-4 overflow-y-auto"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <div className="font-mono-tech text-[10px] text-[#4ade80] font-semibold">
                    {isWireframe ? "CAD SPEC INSPECTOR" : "LIVE CORRIDOR TELEMETRY"}
                  </div>
                  <h3 className="text-sm font-semibold text-white mt-0.5">
                    #{activeTour.id} · {activeTour.corridorCode}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  aria-label="Close fullscreen"
                  className="w-7 h-7 rounded-lg border border-white/10 bg-[#23282e] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bt-subcard p-3.5 space-y-1.5 text-xs">
                <div className="font-semibold text-white">
                  {activeTour.origin} → {activeTour.destination}
                </div>
                <div className="font-mono-tech text-[11px] text-slate-400">
                  {activeTour.carrier} · {activeTour.rampSlot}
                </div>
                <p className="text-[11.5px] text-slate-300 pt-1">
                  {locale === "de" ? activeTour.auditNoteDe : activeTour.auditNoteEn}
                </p>
              </div>

              {/* Route Checkpoints */}
              <div className="space-y-2.5 pl-2 border-l-2 border-white/10">
                {activeTour.checkpoints.map((cp) => (
                  <div
                    key={cp.stage}
                    className="pl-3 relative flex items-center justify-between text-xs"
                  >
                    <span
                      className={`absolute -left-[7px] w-2.5 h-2.5 rounded-full border-2 ${
                        cp.done
                          ? "bg-[#4ade80] border-[#4ade80]"
                          : "bg-[#16191d] border-slate-400"
                      }`}
                    />
                    <div>
                      <div className="font-medium text-white">{cp.location}</div>
                      <div className="font-mono-tech text-[10px] text-slate-400">
                        {cp.stage}
                      </div>
                    </div>
                    <span className="font-mono-tech text-[11px] text-slate-200">{cp.eta}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => onUpdateStatus(activeTour.id, "FREIGEGEBEN")}
                className="bt-btn w-full rounded-xl bg-[#4ade80] hover:bg-[#22c55e] py-2.5 text-xs font-bold text-[#0f172a] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{locale === "de" ? "Rampe sofort freigeben" : "Clear Corridor Dock"}</span>
              </button>
              <div className="font-mono-tech text-[10px] text-center text-slate-400">
                Drag map to pan · ESC to exit fullscreen
              </div>
            </div>
          </aside>
        )}
      </section>
    </>
  );
}

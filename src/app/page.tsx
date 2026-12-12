"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AuditModule } from "@/components/AuditModule";
import { ConditionalFlowModule } from "@/components/ConditionalFlowModule";
import { DesignSystemModule } from "@/components/DesignSystemModule";
import { DispatchAnalyticsRow } from "@/components/DispatchAnalyticsRow";
import { OrdersStreamPanel } from "@/components/OrdersStreamPanel";
import { ShipmentMapPanel } from "@/components/ShipmentMapPanel";
import { INITIAL_TOURS } from "@/domain/transportEngine";
import type { DesignMode, Locale, TourRecord, TourStatus } from "@/domain/types";
import { BAHNTAKT_DICTIONARIES } from "@/i18n/dictionaries";
import {
  Bell,
  ClipboardCheck,
  GitBranch,
  Grid3X3,
  Layers,
  LayoutGrid,
  Package,
  PenTool,
  Sun,
} from "lucide-react";

type BahnTaktModule = "cockpit" | "flow" | "tokens" | "audit";

export default function BahnTaktPage() {
  const [locale, setLocale] = useState<Locale>("de");
  const [activeModule, setActiveModule] = useState<BahnTaktModule>("cockpit");
  const [designMode, setDesignMode] = useState<DesignMode>("hifi");
  const [showGridOverlay, setShowGridOverlay] = useState<boolean>(false);

  const [tours, setTours] = useState<TourRecord[]>([...INITIAL_TOURS]);
  const [selectedTourId, setSelectedTourId] = useState<string>(INITIAL_TOURS[1]!.id);
  const [statusFilter, setStatusFilter] = useState<TourStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isUpdatingTour, setIsUpdatingTour] = useState<boolean>(false);
  const [alertNotice, setAlertNotice] = useState<string | null>(null);

  const dict = BAHNTAKT_DICTIONARIES[locale];

  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tours.filter((t) => {
      const stOk = statusFilter === "ALL" || t.status === statusFilter;
      const qOk =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.corridorCode.toLowerCase().includes(q) ||
        t.origin.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q) ||
        t.carrier.toLowerCase().includes(q);
      return stOk && qOk;
    });
  }, [tours, statusFilter, searchQuery]);

  const activeTour = tours.find((t) => t.id === selectedTourId) ?? tours[0]!;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.key.toLowerCase() === "w") {
        setDesignMode((prev) => (prev === "hifi" ? "wireframe" : "hifi"));
      } else if (e.key.toLowerCase() === "g") {
        setShowGridOverlay((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleUpdateTourStatus = async (tourId: string, nextStatus: TourStatus) => {
    setIsUpdatingTour(true);
    let serverNotes: { de: string; en: string } | null = null;
    try {
      const res = await fetch("/api/tours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tourId, nextStatus }),
      });
      if (res.ok) {
        const payload = (await res.json()) as {
          ok: boolean;
          auditNoteDe: string;
          auditNoteEn: string;
        };
        if (payload.ok) {
          serverNotes = { de: payload.auditNoteDe, en: payload.auditNoteEn };
        }
      }
    } catch {
      // Deterministic fallback
    }

    setTours((prev) =>
      prev.map((t) =>
        t.id === tourId
          ? {
              ...t,
              status: nextStatus,
              delayMin: nextStatus === "PLANMAESSIG" || nextStatus === "FREIGEGEBEN" ? 0 : t.delayMin,
              auditNoteDe: serverNotes?.de ?? "Leitstand: Rampe & Korridor freigegeben",
              auditNoteEn: serverNotes?.en ?? "Dispatch cleared ramp & corridor",
            }
          : t,
      ),
    );
    setIsUpdatingTour(false);
  };

  const navItems: ReadonlyArray<{
    id: BahnTaktModule;
    label: string;
    icon: typeof LayoutGrid;
  }> = [
    { id: "cockpit", label: locale === "de" ? "Shipment Map" : "Shipment Map", icon: LayoutGrid },
    { id: "flow", label: dict.nav.flow, icon: GitBranch },
    { id: "tokens", label: dict.nav.tokens, icon: Layers },
    { id: "audit", label: dict.nav.audit, icon: ClipboardCheck },
  ];

  const breadcrumbLabel =
    activeModule === "cockpit"
      ? "Shipment map"
      : activeModule === "flow"
        ? "Conditional Flow"
        : activeModule === "tokens"
          ? "Tokens & Variants"
          : "UI/UX Quality Audit";

  return (
    <div
      data-design-mode={designMode}
      className="min-h-screen w-full flex flex-col lg:flex-row bg-[#111315] text-slate-100"
    >
      {/* Left Dribbble Control-Center Navigation Rail */}
      <aside className="w-full lg:w-[238px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.07] bg-[#14171a] px-4 py-4 flex flex-col justify-between gap-4 lg:sticky lg:top-0 lg:h-screen">
        <div className="space-y-4">
          {/* Brand Row */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-lg bg-white text-[#0f172a] flex items-center justify-center font-display text-xs font-bold shadow-xs">
                B
              </span>
              <span className="text-[14.5px] font-semibold tracking-tight text-white">
                BahnTakt
              </span>
            </div>
            <span className="font-mono-tech text-[10px] rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-slate-400">
              v2.2
            </span>
          </div>

          {/* Profile Pill Card matching Dribbble Dispatch Left Card */}
          <div className="rounded-xl border border-white/[0.08] bg-[#1c1f24] px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Image
                src="/assets/dispatcher-avatar.jpg"
                alt="Divo Tarjono UI Lead"
                width={34}
                height={34}
                className="bt-wf-media w-8.5 h-8.5 rounded-lg object-cover border border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-white truncate">
                  Divo Tarjono
                </div>
                <div className="text-[10.5px] text-slate-400 truncate">Product UI Lead</div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Toggle dispatch alerts"
              onClick={() =>
                setAlertNotice((n) =>
                  n
                    ? null
                    : locale === "de"
                      ? "TR-4024: +4,8°C Temperatur-Drift erkannt"
                      : "TR-4024: +4.8°C temperature drift alert",
                )
              }
              className="w-7 h-7 rounded-lg border border-white/10 bg-[#24282f] flex items-center justify-center text-slate-300 hover:text-white shrink-0 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          </div>

          {alertNotice && (
            <div className="rounded-lg border border-[#eab308]/40 bg-[#eab308]/10 px-3 py-2 font-mono-tech text-[10.5px] text-[#facc15]">
              {alertNotice}
            </div>
          )}

          {/* Main Navigation */}
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`nav-${item.id}`}
                  onClick={() => setActiveModule(item.id)}
                  className={`bt-btn shrink-0 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[12.5px] font-medium cursor-pointer ${
                    active
                      ? "bg-[#24282f] text-white border border-white/10 shadow-xs"
                      : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? "text-[#4ade80]" : "text-slate-500"}`}
                  />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setActiveModule("cockpit");
                document
                  .getElementById("orders-feed-anchor")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="hidden lg:flex bt-btn items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[12.5px] font-medium text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] cursor-pointer"
            >
              <Package className="w-4 h-4 shrink-0 text-slate-500" />
              <span>{locale === "de" ? "Auftragsliste" : "Orders"}</span>
            </button>
          </nav>
        </div>

        {/* Bottom Stacked 3D Cargo Parcels Promo Card matching Dribbble "Dispatch App" Card */}
        <div className="hidden lg:block rounded-2xl border border-white/[0.08] bg-[#1a1d22] p-3.5 space-y-3 overflow-hidden relative">
          <div>
            <div className="text-[13px] font-semibold text-white">BahnTakt System</div>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
              {locale === "de"
                ? "Figma Variables, Grid & API JSON Spec"
                : "Design tokens, grid & live telemetry spec"}
            </p>
          </div>

          <div className="relative h-24 rounded-xl overflow-hidden border border-white/5 bg-[#14171a]">
            <Image
              src="/assets/boxes-3d-dark.jpg"
              alt="3D Freight Cargo Cubes"
              width={200}
              height={120}
              className="bt-wf-media w-full h-full object-cover opacity-90 mix-blend-lighten"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <a
              href="/api/tokens"
              target="_blank"
              rel="noopener noreferrer"
              className="bt-btn rounded-lg bg-white hover:bg-slate-200 px-2.5 py-2 text-center font-mono-tech text-[10.5px] font-bold text-[#0f172a]"
            >
              Tokens JSON
            </a>
            <a
              href="https://www.devdivo.my.id"
              target="_blank"
              rel="noopener noreferrer"
              className="bt-btn rounded-lg border border-white/15 bg-[#24282f] hover:bg-white/10 px-2.5 py-2 text-center font-mono-tech text-[10.5px] font-semibold text-white"
            >
              Portfolio ↗
            </a>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative">
        {/* Top Breadcrumb + Global UI Designer Tools Chrome */}
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#14171a]/92 backdrop-blur-xl px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[12.5px]">
            <span className="text-slate-400">Dashboard</span>
            <span className="text-slate-600">/</span>
            <span className="text-white font-medium">{breadcrumbLabel}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Wireframe / Hi-Fi Switcher (W) */}
            <div className="flex items-center rounded-lg border border-white/10 bg-[#1e2227] p-0.5 text-[11px] font-mono-tech">
              <button
                type="button"
                data-testid="mode-hifi-btn"
                onClick={() => setDesignMode("hifi")}
                className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                  designMode === "hifi"
                    ? "bg-[#4ade80] text-[#0f172a] font-bold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {dict.tools.hifiLabel}
              </button>
              <button
                type="button"
                data-testid="mode-wireframe-btn"
                onClick={() => setDesignMode("wireframe")}
                className={`rounded-md px-2.5 py-1 flex items-center gap-1 transition cursor-pointer ${
                  designMode === "wireframe"
                    ? "bg-white text-[#0f172a] font-bold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <PenTool className="w-3 h-3" />
                <span>{dict.tools.wireframeLabel}</span>
              </button>
            </div>

            {/* 8px Grid Overlay Toggle (G) */}
            <button
              type="button"
              data-testid="toggle-grid-btn"
              onClick={() => setShowGridOverlay((v) => !v)}
              className={`bt-btn rounded-lg border px-2.5 py-1 font-mono-tech text-[11px] flex items-center gap-1.5 cursor-pointer ${
                showGridOverlay
                  ? "border-rose-400 bg-rose-500/20 text-rose-200"
                  : "border-white/10 bg-[#1e2227] text-slate-300 hover:text-white"
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>{dict.tools.gridLabel}</span>
            </button>

            {/* DE / EN Locale Switcher */}
            <div className="flex items-center rounded-lg border border-white/10 bg-[#1e2227] p-0.5 font-mono-tech text-[10.5px]">
              {(["de", "en"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`rounded px-2 py-0.5 uppercase cursor-pointer transition ${
                    locale === lang
                      ? "bg-white text-[#0f172a] font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-1.5 font-mono-tech text-[11px] text-slate-400 pl-2">
              <span>{locale === "de" ? "11. Dez" : "11 Dec"}</span>
              <Sun className="w-3.5 h-3.5 text-amber-300" />
              <span className="text-slate-200">8°</span>
            </div>
          </div>
        </header>

        {/* 12-Col Translucent Grid Overlay */}
        {showGridOverlay && (
          <div
            data-testid="grid-overlay-active"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 lg:left-[238px] top-[53px] z-30 px-4 sm:px-6 grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-4"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="h-full bg-rose-500/[0.06] border-x border-rose-400/20"
              />
            ))}
          </div>
        )}

        {/* Active Module Content */}
        <main className="flex-1 p-4 sm:p-5 lg:p-6 space-y-4">
          {activeModule === "cockpit" && (
            <div className="bt-animate-in space-y-4">
              {/* Top Hero Cartographic Map */}
              <ShipmentMapPanel
                tours={tours}
                selectedTourId={activeTour.id}
                onSelectTour={setSelectedTourId}
                onUpdateStatus={(tourId, nextStatus) =>
                  void handleUpdateTourStatus(tourId, nextStatus)
                }
                designMode={designMode}
                onToggleDesignMode={() =>
                  setDesignMode((m) => (m === "hifi" ? "wireframe" : "hifi"))
                }
                locale={locale}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                statusFilter={statusFilter}
              />

              {/* Bottom 2-Column Dribbble Bento Split */}
              <div id="orders-feed-anchor" className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                <div className="xl:col-span-6">
                  <DispatchAnalyticsRow
                    tours={tours}
                    designMode={designMode}
                    locale={locale}
                    activeFilter={statusFilter}
                    onSelectStatusFilter={(status) =>
                      setStatusFilter(status as TourStatus | "ALL")
                    }
                  />
                </div>
                <div className="xl:col-span-6">
                  <OrdersStreamPanel
                    tours={filteredTours}
                    selectedTourId={activeTour.id}
                    onSelectTour={setSelectedTourId}
                    onUpdateStatus={handleUpdateTourStatus}
                    isUpdating={isUpdatingTour}
                    locale={locale}
                    activeFilter={statusFilter}
                    onSelectStatusFilter={(status) => setStatusFilter(status)}
                    onResetFilter={() => {
                      setStatusFilter("ALL");
                      setSearchQuery("");
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {activeModule === "flow" && <ConditionalFlowModule locale={locale} />}
          {activeModule === "tokens" && <DesignSystemModule locale={locale} />}
          {activeModule === "audit" && <AuditModule locale={locale} />}
        </main>
      </div>
    </div>
  );
}

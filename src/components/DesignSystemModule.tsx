"use client";

import { useState } from "react";
import { DESIGN_TOKENS } from "@/domain/transportEngine";
import type { ComponentState, Locale } from "@/domain/types";
import { Check, Copy, Loader2, ShieldAlert } from "lucide-react";

interface DesignSystemModuleProps {
  locale: Locale;
}

export function DesignSystemModule({ locale }: DesignSystemModuleProps) {
  const [selectedState, setSelectedState] = useState<ComponentState>("default");
  const [paddingPx, setPaddingPx] = useState<number>(16);
  const [gapPx, setGapPx] = useState<number>(12);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const states: readonly ComponentState[] = [
    "default",
    "hover",
    "focus",
    "disabled",
    "error",
    "loading",
  ];

  const handleCopyToken = (tokenName: string) => {
    void navigator.clipboard?.writeText(tokenName).catch(() => undefined);
    setCopiedToken(tokenName);
    window.setTimeout(() => setCopiedToken(null), 1500);
  };

  return (
    <div className="bt-animate-in space-y-5">
      {/* Live Component Variants & State Matrix */}
      <section className="bt-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-white">
              {locale === "de"
                ? "Figma Component Variants & Interaktive States"
                : "Figma Component Variants & Live State Matrix"}
            </h2>
            <p className="text-[12px] text-slate-400">
              {locale === "de"
                ? "Testen Sie sämtliche Zustände und Auto-Layout Abstände in Echtzeit"
                : "Inspect component states & Auto-Layout variables in real time"}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {states.map((st) => (
              <button
                key={st}
                type="button"
                data-testid={`variant-state-${st}`}
                onClick={() => setSelectedState(st)}
                className={`bt-btn rounded-md px-2.5 py-1 font-mono-tech text-[11px] uppercase cursor-pointer ${
                  selectedState === st
                    ? "bg-[#4ade80] text-[#0f172a] font-bold"
                    : "bg-[#23282e] border border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 bt-subcard p-4 space-y-4">
            <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Auto-Layout Variables
            </div>

            <label className="block space-y-1.5 text-xs text-slate-200">
              <div className="flex justify-between font-mono-tech">
                <span>Container Padding</span>
                <span className="font-semibold text-[#4ade80]">{paddingPx}px</span>
              </div>
              <input
                type="range"
                min={8}
                max={28}
                step={4}
                value={paddingPx}
                onChange={(e) => setPaddingPx(Number(e.target.value))}
                className="w-full accent-[#4ade80]"
              />
            </label>

            <label className="block space-y-1.5 text-xs text-slate-200">
              <div className="flex justify-between font-mono-tech">
                <span>Stack Item Gap</span>
                <span className="font-semibold text-[#4ade80]">{gapPx}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={24}
                step={4}
                value={gapPx}
                onChange={(e) => setGapPx(Number(e.target.value))}
                className="w-full accent-[#4ade80]"
              />
            </label>

            <div className="rounded-lg border border-white/10 bg-[#14171a] p-3 font-mono-tech text-[11px] text-slate-300">
              <div>active_variant: &quot;{selectedState}&quot;</div>
              <div>base_grid: 4px / 8px</div>
              <div>theme_surface: dark_obsidian_control</div>
            </div>
          </div>

          {/* Live Dynamic Component Canvas */}
          <div
            data-testid="variant-preview-stage"
            className="lg:col-span-8 rounded-xl border border-white/10 bg-[#14171a] flex flex-wrap items-center transition-all duration-200"
            style={{ padding: `${paddingPx}px`, gap: `${gapPx}px` }}
          >
            <button
              type="button"
              disabled={selectedState === "disabled"}
              className={`rounded-lg px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 transition ${
                selectedState === "hover"
                  ? "bg-[#22c55e] text-[#0f172a] shadow-md -translate-y-0.5"
                  : selectedState === "focus"
                    ? "bg-[#4ade80] text-[#0f172a] ring-2 ring-[#4ade80] ring-offset-2 ring-offset-[#14171a]"
                    : selectedState === "disabled"
                      ? "bg-[#252a30] text-slate-500 cursor-not-allowed"
                      : selectedState === "error"
                        ? "bg-[#ef4444] text-white"
                        : "bg-[#4ade80] text-[#0f172a]"
              }`}
            >
              {selectedState === "loading" && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {selectedState === "error" && <ShieldAlert className="w-3.5 h-3.5" />}
              <span>
                {selectedState === "loading"
                  ? "Synchronisiere Slot..."
                  : selectedState === "error"
                    ? "Freigabe blockiert"
                    : "Tour freigeben"}
              </span>
            </button>

            <div className="min-w-[220px] flex-1 space-y-1">
              <input
                type="text"
                readOnly
                disabled={selectedState === "disabled"}
                value="UN 1203 · Terminal Duisburg"
                className={`w-full rounded-lg border px-3 py-2 font-mono-tech text-xs bg-[#1f2328] transition ${
                  selectedState === "hover"
                    ? "border-slate-400 text-white"
                    : selectedState === "focus"
                      ? "border-[#4ade80] ring-2 ring-[#4ade80]/25 text-white"
                      : selectedState === "disabled"
                        ? "bg-[#181b1f] text-slate-600 border-white/5"
                        : selectedState === "error"
                          ? "border-[#ef4444] bg-[#ef4444]/10 text-[#fca5a5]"
                          : "border-white/15 text-slate-100"
                }`}
              />
              {selectedState === "error" && (
                <div className="font-mono-tech text-[10px] text-[#f87171]">
                  Validation error: Safety gate missing
                </div>
              )}
            </div>

            <span
              className={`rounded-full border px-3 py-1 font-mono-tech text-[11px] font-semibold ${
                selectedState === "error"
                  ? "border-[#ef4444]/35 bg-[#ef4444]/15 text-[#f87171]"
                  : selectedState === "disabled"
                    ? "border-white/10 bg-[#23282e] text-slate-500"
                    : "border-[#4ade80]/35 bg-[#4ade80]/15 text-[#4ade80]"
              }`}
            >
              {selectedState === "error" ? "DISPO_STOPP" : "SLOT_READY"}
            </span>
          </div>
        </div>
      </section>

      {/* Figma Design Tokens Directory */}
      <section className="bt-panel p-5 sm:p-6 space-y-4">
        <div className="border-b border-white/10 pb-3">
          <h3 className="text-[14px] font-semibold text-white">
            Design Tokens &amp; Variables Specification
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {DESIGN_TOKENS.map((tok) => (
            <button
              key={tok.name}
              type="button"
              onClick={() => handleCopyToken(tok.name)}
              className="bt-btn bt-subcard p-3.5 text-left space-y-2 hover:border-[#4ade80]/40 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                {tok.category === "color" ? (
                  <span
                    className="w-5 h-5 rounded-md border border-white/20 shrink-0"
                    style={{ backgroundColor: tok.value }}
                  />
                ) : (
                  <span className="font-mono-tech text-[10px] rounded bg-[#14171a] px-1.5 py-0.5 text-slate-200 border border-white/10">
                    {tok.value}
                  </span>
                )}
                {copiedToken === tok.name ? (
                  <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                )}
              </div>

              <div>
                <div className="font-mono-tech text-xs font-semibold text-white">
                  {tok.name}
                </div>
                <div className="text-[10.5px] text-[#38bdf8] font-medium truncate">
                  {tok.figmaVar}
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-snug">
                {locale === "de" ? tok.roleDe : tok.roleEn}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

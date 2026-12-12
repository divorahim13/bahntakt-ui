"use client";

import { useState } from "react";
import { AUDIT_CASES, computeWcagContrast } from "@/domain/transportEngine";
import type { Locale } from "@/domain/types";
import { CheckCircle2, Eye, Sparkles } from "lucide-react";

interface AuditModuleProps {
  locale: Locale;
}

export function AuditModule({ locale }: AuditModuleProps) {
  const [fixedIds, setFixedIds] = useState<string[]>(["AUDIT-01", "AUDIT-02"]);
  const [fgColor, setFgColor] = useState("#F1F5F9");
  const [bgColor, setBgColor] = useState("#191C20");

  const contrast = computeWcagContrast(fgColor, bgColor);
  const aaPass = contrast >= 4.5;
  const aaaPass = contrast >= 7;

  const toggleFixed = (id: string) => {
    setFixedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const scorePct = Math.round((fixedIds.length / AUDIT_CASES.length) * 100);

  return (
    <div className="bt-animate-in space-y-5">
      {/* Visual Consistency Detector */}
      <section className="bt-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-white">
              {locale === "de"
                ? "UI-Konsistenz & Raster-Audit (Before → After)"
                : "Visual Consistency & Grid Defect Audit"}
            </h2>
            <p className="text-[12px] text-slate-400">
              {locale === "de"
                ? "Beheben Sie erkannte Abstands-, Kontrast- & Fokusfehler per Klick"
                : "Inspect and resolve enterprise grid, contrast & focus inconsistencies"}
            </p>
          </div>
          <span className="font-mono-tech text-xs font-bold rounded-full border border-[#4ade80]/35 bg-[#4ade80]/15 px-3 py-1 text-[#4ade80]">
            AUDIT SCORE: {scorePct}%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AUDIT_CASES.map((item) => {
            const isFixed = fixedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 space-y-3 transition ${
                  isFixed
                    ? "border-[#4ade80]/30 bg-[#4ade80]/5"
                    : "border-[#eab308]/35 bg-[#eab308]/5"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-tech text-[10px] font-semibold text-slate-400">
                      {item.id} · {item.brokenRule}
                    </span>
                    <h3 className="text-[13px] font-semibold text-white">
                      {locale === "de" ? item.titleDe : item.titleEn}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFixed(item.id)}
                    className={`bt-btn shrink-0 rounded-lg px-2.5 py-1 font-mono-tech text-[10.5px] font-semibold cursor-pointer ${
                      isFixed
                        ? "bg-[#4ade80] text-[#0f172a]"
                        : "bg-[#23282e] border border-[#eab308]/50 text-[#facc15]"
                    }`}
                  >
                    {isFixed ? "FIXED ✓" : "APPLY FIX"}
                  </button>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#14171a] p-3 text-xs font-mono-tech">
                  {isFixed ? (
                    <div className="flex items-center gap-2 text-[#4ade80]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{item.goodDetail}</span>
                    </div>
                  ) : (
                    <div className="text-[#facc15]">× {item.badDetail}</div>
                  )}
                </div>

                <p className="text-[11px] text-slate-400">
                  {locale === "de" ? item.impactDe : item.impactEn}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive WCAG Contrast Evaluator */}
      <section className="bt-panel p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <Eye className="w-4 h-4 text-[#38bdf8]" />
          <h3 className="text-[14px] font-semibold text-white">
            WCAG 2.1 AA/AAA Contrast Checker
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="space-y-2 text-xs">
            <label className="block font-medium text-slate-300">Text Hex (FG)</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value.toUpperCase())}
                className="h-9 w-12 rounded border border-white/15 bg-[#14171a] cursor-pointer"
              />
              <input
                type="text"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="flex-1 rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 font-mono-tech text-xs text-white"
              />
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <label className="block font-medium text-slate-300">Surface Hex (BG)</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value.toUpperCase())}
                className="h-9 w-12 rounded border border-white/15 bg-[#14171a] cursor-pointer"
              />
              <input
                type="text"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="flex-1 rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 font-mono-tech text-xs text-white"
              />
            </div>
          </div>

          <div
            className="rounded-xl border border-white/15 p-4 flex items-center justify-between"
            style={{ backgroundColor: bgColor, color: fgColor }}
          >
            <div>
              <div className="text-xs font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sample Dispatch Text</span>
              </div>
              <div className="font-mono-tech text-[11px] opacity-85 mt-0.5">
                Ratio {contrast}:1
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 font-mono-tech text-[10px] font-bold">
              <span className="rounded bg-black/75 text-white px-2 py-0.5 border border-white/20">
                AA {aaPass ? "PASS" : "FAIL"}
              </span>
              <span className="rounded bg-black/75 text-white px-2 py-0.5 border border-white/20">
                AAA {aaaPass ? "PASS" : "FAIL"}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

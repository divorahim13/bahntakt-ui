"use client";

import { useMemo, useState } from "react";
import { evaluateConditionalDispatch } from "@/domain/transportEngine";
import type {
  CargoClass,
  ConditionalDispatchOutcome,
  Locale,
} from "@/domain/types";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  Package,
  ShieldCheck,
  Snowflake,
} from "lucide-react";

interface ConditionalFlowModuleProps {
  locale: Locale;
}

export function ConditionalFlowModule({ locale }: ConditionalFlowModuleProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [cargoClass, setCargoClass] = useState<CargoClass>("KUEHLKETTE");
  const [origin, setOrigin] = useState("Hamburg Eurogate");
  const [destination, setDestination] = useState("München Süd GVZ");
  const [weightKg, setWeightKg] = useState<number>(14500);

  const [targetTempC, setTargetTempC] = useState<number>(2);
  const [preCooled, setPreCooled] = useState<boolean>(true);
  const [unCode, setUnCode] = useState<string>("UN 1203");
  const [tunnelRestriction, setTunnelRestriction] = useState<"NONE" | "B" | "D" | "E">("D");
  const [safetyOfficerApproved, setSafetyOfficerApproved] = useState<boolean>(false);

  const [serverVerdict, setServerVerdict] = useState<ConditionalDispatchOutcome | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const liveOutcome = useMemo(
    () =>
      evaluateConditionalDispatch({
        cargoClass,
        origin,
        destination,
        weightKg,
        targetTempC,
        preCooled,
        unCode,
        tunnelRestriction,
        safetyOfficerApproved,
      }),
    [
      cargoClass,
      origin,
      destination,
      weightKg,
      targetTempC,
      preCooled,
      unCode,
      tunnelRestriction,
      safetyOfficerApproved,
    ],
  );

  const handleSubmitDispatch = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cargoClass,
          origin,
          destination,
          weightKg,
          targetTempC,
          preCooled,
          unCode,
          tunnelRestriction,
          safetyOfficerApproved,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok: boolean;
          outcome: ConditionalDispatchOutcome;
        };
        if (data.ok) {
          setServerVerdict(data.outcome);
          setStep(4);
          setIsSubmitting(false);
          return;
        }
      }
    } catch {
      // Deterministic local evaluation fallback
    }
    setServerVerdict(liveOutcome);
    setStep(4);
    setIsSubmitting(false);
  };

  const shownOutcome = serverVerdict ?? liveOutcome;

  return (
    <div className="bt-animate-in grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left Interactive 4-Step Conditional Prototype Wizard */}
      <section className="xl:col-span-7 bt-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-white">
              {locale === "de"
                ? "Mehrstufiger Dispositions-Flow mit bedingter Logik"
                : "Multi-Step Dispatch Flow with Conditional Logic"}
            </h2>
            <p className="text-[12px] text-slate-400">
              {locale === "de"
                ? "Fracht-Typ verzweigt automatisch in Kühlketten- oder ADR-Gefahrgut-Regeln"
                : "Cargo selection dynamically branches into Cold-Chain or ADR compliance paths"}
            </p>
          </div>
          <span className="bt-wf-badge rounded-md border border-[#4ade80]/35 bg-[#4ade80]/15 px-2.5 py-1 font-mono-tech text-[10.5px] font-semibold text-[#4ade80]">
            STEP {step} / 4
          </span>
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-4 gap-2">
          {([1, 2, 3, 4] as const).map((s) => {
            const labelsDe = ["1. Frachtklasse", "2. Korridor", "3. Sonderregeln", "4. Freigabe"];
            const labelsEn = ["1. Cargo Class", "2. Corridor", "3. Branch Rules", "4. Verdict"];
            const active = step === s;
            return (
              <button
                key={s}
                type="button"
                data-testid={`flow-step-${s}`}
                onClick={() => setStep(s)}
                className={`bt-btn rounded-lg border px-2.5 py-2 text-left font-mono-tech text-[11px] cursor-pointer ${
                  active
                    ? "border-[#4ade80] bg-[#4ade80] text-[#0f172a] font-bold"
                    : "border-white/10 bg-[#23282e] text-slate-300 hover:bg-[#2c323a]"
                }`}
              >
                {locale === "de" ? labelsDe[s - 1] : labelsEn[s - 1]}
              </button>
            );
          })}
        </div>

        {/* Step 1: Cargo Class Branch Selection */}
        {step === 1 && (
          <div className="space-y-3 bt-animate-in">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {locale === "de"
                ? "Wählen Sie die Verzweigungsklasse (Conditional Trigger)"
                : "Select Conditional Branch Trigger"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: "STANDARD" as const,
                  icon: Package,
                  title: "Standard-Fracht",
                  subDe: "Standard-Plane · Basis-Check",
                  subEn: "Standard Trailer · Base Check",
                },
                {
                  id: "KUEHLKETTE" as const,
                  icon: Snowflake,
                  title: "Kühlkette (+2°C)",
                  subDe: "Pharma GDP · Sensor & Vorkühlung",
                  subEn: "Pharma GDP · Temp & Pre-Cool",
                },
                {
                  id: "GEFAHRGUT" as const,
                  icon: Flame,
                  title: "Gefahrgut (ADR)",
                  subDe: "UN-Code · Tunnelcode · Beauftragter",
                  subEn: "UN Number · Tunnel & Officer",
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const selected = cargoClass === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`cargo-${opt.id}`}
                    onClick={() => {
                      setCargoClass(opt.id);
                      setServerVerdict(null);
                    }}
                    className={`bt-btn rounded-xl border p-4 text-left space-y-2 cursor-pointer ${
                      selected
                        ? "border-[#4ade80] bg-[#4ade80]/10 ring-1 ring-[#4ade80]/30"
                        : "border-white/10 bg-[#202429] hover:border-white/25"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${selected ? "text-[#4ade80]" : "text-slate-400"}`} />
                    <div className="text-[13px] font-semibold text-white">{opt.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {locale === "de" ? opt.subDe : opt.subEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Route & Payload Parameters */}
        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bt-animate-in">
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-slate-300">Origin Hub</span>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 text-xs text-white focus:border-[#4ade80] focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-slate-300">Destination Terminal</span>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 text-xs text-white focus:border-[#4ade80] focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-slate-300">Nutzlast (kg)</span>
              <input
                type="number"
                value={weightKg}
                min={100}
                max={40000}
                onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 font-mono-tech text-xs text-white focus:border-[#4ade80] focus:outline-none"
              />
            </label>
          </div>
        )}

        {/* Step 3: Conditional Branch Fields */}
        {step === 3 && (
          <div className="bt-subcard p-4 space-y-4 bt-animate-in">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-xs font-semibold text-[#4ade80]">
                BRANCH ACTIVE: {cargoClass}
              </span>
              <span className="text-[11px] text-slate-400">
                {locale === "de" ? "Dynamisch eingeblendete Pflichtfelder" : "Dynamic conditional fields"}
              </span>
            </div>

            {cargoClass === "STANDARD" && (
              <p className="text-xs text-slate-300 leading-relaxed">
                {locale === "de"
                  ? "Für Standard-Fracht sind keine Temperatur- oder ADR-Zertifikate erforderlich. Taktfenster wird direkt auf Standard-Rampen gebucht."
                  : "Standard freight requires no special temperature or ADR permits. Corridor routes directly to standard docks."}
              </p>
            )}

            {cargoClass === "KUEHLKETTE" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-200">
                    Soll-Temperatur (°C, Band -25 bis +8)
                  </span>
                  <input
                    type="number"
                    data-testid="cold-temp-input"
                    value={targetTempC}
                    onChange={(e) => setTargetTempC(Number(e.target.value))}
                    className="w-full rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 font-mono-tech text-xs text-white focus:border-[#4ade80] focus:outline-none"
                  />
                </label>
                <label className="flex items-center gap-2.5 rounded-lg border border-white/15 bg-[#14171a] px-3.5 py-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preCooled}
                    onChange={(e) => setPreCooled(e.target.checked)}
                    className="h-4 w-4 accent-[#4ade80]"
                  />
                  <span className="font-medium text-slate-200">
                    {locale === "de" ? "Trailer-Vorkühlung bestätigt" : "Trailer pre-cooling verified"}
                  </span>
                </label>
              </div>
            )}

            {cargoClass === "GEFAHRGUT" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-200">UN-Nummer</span>
                  <input
                    type="text"
                    value={unCode}
                    onChange={(e) => setUnCode(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 font-mono-tech text-xs text-white focus:border-[#4ade80] focus:outline-none"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="font-medium text-slate-200">Tunnelcode</span>
                  <select
                    value={tunnelRestriction}
                    onChange={(e) =>
                      setTunnelRestriction(e.target.value as "NONE" | "B" | "D" | "E")
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 font-mono-tech text-xs text-white focus:border-[#4ade80] focus:outline-none"
                  >
                    <option value="NONE">NONE</option>
                    <option value="B">Code B</option>
                    <option value="D">Code D</option>
                    <option value="E">Code E</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#14171a] px-3 py-2 text-xs cursor-pointer mt-auto">
                  <input
                    type="checkbox"
                    checked={safetyOfficerApproved}
                    onChange={(e) => setSafetyOfficerApproved(e.target.checked)}
                    className="h-4 w-4 accent-[#4ade80]"
                  />
                  <span className="font-medium text-slate-200">ADR Freigabe</span>
                </label>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Server-Verified State Verdict */}
        {step === 4 && (
          <div
            data-testid="dispatch-verdict-box"
            className={`rounded-xl border p-4 space-y-3 bt-animate-in ${
              shownOutcome.valid
                ? "border-[#4ade80]/35 bg-[#4ade80]/10"
                : "border-[#ef4444]/35 bg-[#ef4444]/10"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {shownOutcome.valid ? (
                  <CheckCircle2 className="w-5 h-5 text-[#4ade80]" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-[#f87171]" />
                )}
                <span className="font-mono-tech text-sm font-bold text-white">
                  STATE: {shownOutcome.nextState}
                </span>
              </div>
              <span className="font-mono-tech text-xs text-slate-300">
                {shownOutcome.estimatedSlot}
              </span>
            </div>

            <ul className="space-y-1 text-xs text-slate-200 font-mono-tech">
              {shownOutcome.requiredChecks.map((chk) => (
                <li key={chk}>• {chk}</li>
              ))}
            </ul>

            {shownOutcome.warnings.length > 0 && (
              <div className="rounded-lg border border-[#ef4444]/30 bg-[#14171a] px-3 py-2 text-xs text-[#fca5a5] space-y-1">
                {shownOutcome.warnings.map((w) => (
                  <div key={w}>! {w}</div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
            className="bt-btn rounded-lg border border-white/15 bg-[#23282e] px-3.5 py-2 text-xs font-medium text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            {locale === "de" ? "Zurück" : "Back"}
          </button>

          <div className="flex items-center gap-2">
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
                className="bt-btn rounded-lg bg-[#252a30] border border-white/15 hover:bg-white hover:text-[#0f172a] px-4 py-2 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{locale === "de" ? "Nächster Schritt" : "Next Step"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {step >= 3 && (
              <button
                type="button"
                data-testid="submit-dispatch-btn"
                disabled={isSubmitting}
                onClick={() => void handleSubmitDispatch()}
                className="bt-btn rounded-lg bg-[#4ade80] hover:bg-[#22c55e] px-4 py-2 text-xs font-bold text-[#0f172a] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {isSubmitting
                    ? "Validating..."
                    : locale === "de"
                      ? "Regellogik per API prüfen"
                      : "Validate Rules via API"}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Right Panel: Live Interactive Logic Tree Spec */}
      <section className="xl:col-span-5 bt-panel p-5 sm:p-6 space-y-4">
        <div className="border-b border-white/10 pb-3">
          <h3 className="text-[14px] font-semibold text-white">
            {locale === "de"
              ? "Bedingter Zustandsbaum (Prototype Flow Spec)"
              : "Conditional State Logic Graph"}
          </h3>
          <p className="text-[11.5px] text-slate-400">
            {locale === "de"
              ? "Live-Zustandswechsel gemäß ausgewählter Logik"
              : "Live state transitions driven by active branch parameters"}
          </p>
        </div>

        <div className="space-y-3 font-mono-tech text-xs">
          <div className="bt-subcard p-3 flex items-center justify-between text-slate-200">
            <span>01 // INPUT TRIGGER</span>
            <span className="rounded bg-[#4ade80] text-[#0f172a] font-bold px-2 py-0.5 text-[10.5px]">
              {cargoClass}
            </span>
          </div>

          <div className="pl-4 border-l-2 border-dashed border-white/15 space-y-2.5">
            <div
              className={`rounded-lg border p-3 ${
                cargoClass === "STANDARD"
                  ? "border-[#4ade80]/50 bg-[#4ade80]/10 text-white font-semibold"
                  : "border-white/10 bg-[#14171a] text-slate-500"
              }`}
            >
              IF STANDARD → Direct Ramp Assignment
            </div>
            <div
              className={`rounded-lg border p-3 ${
                cargoClass === "KUEHLKETTE"
                  ? "border-[#4ade80]/50 bg-[#4ade80]/10 text-white font-semibold"
                  : "border-white/10 bg-[#14171a] text-slate-500"
              }`}
            >
              IF KÜHLKETTE → Check (-25°C ≤ T ≤ +8°C) ∧ Pre-Cooling
            </div>
            <div
              className={`rounded-lg border p-3 ${
                cargoClass === "GEFAHRGUT"
                  ? "border-[#4ade80]/50 bg-[#4ade80]/10 text-white font-semibold"
                  : "border-white/10 bg-[#14171a] text-slate-500"
              }`}
            >
              IF GEFAHRGUT → Require UN-Code ∧ Safety Officer Gate
            </div>
          </div>

          <div
            className={`rounded-lg border p-3.5 flex items-center justify-between ${
              liveOutcome.valid
                ? "border-[#4ade80]/35 bg-[#4ade80]/10 text-[#4ade80]"
                : "border-[#ef4444]/35 bg-[#ef4444]/10 text-[#f87171]"
            }`}
          >
            <span className="font-semibold">OUTCOME STATE</span>
            <span className="font-bold">{liveOutcome.nextState}</span>
          </div>
        </div>
      </section>
    </div>
  );
}

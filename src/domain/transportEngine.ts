import { z } from "zod";
import type {
  AuditCaseSpec,
  CargoClass,
  ConditionalDispatchInput,
  ConditionalDispatchOutcome,
  DesignTokenSpec,
  TourRecord,
  TourStatus,
} from "./types";

export const TourUpdateSchema = z.object({
  tourId: z.string().min(4).max(32),
  nextStatus: z.enum(["PLANMAESSIG", "VERZOEGERUNG", "RAMPEN_CHECK", "FREIGEGEBEN"]),
});

export const DispatchValidationSchema = z.object({
  cargoClass: z.enum(["STANDARD", "KUEHLKETTE", "GEFAHRGUT"]),
  origin: z.string().min(2).max(60),
  destination: z.string().min(2).max(60),
  weightKg: z.number().min(100).max(40000),
  targetTempC: z.number().min(-40).max(30).optional(),
  preCooled: z.boolean().optional(),
  unCode: z.string().max(16).optional(),
  tunnelRestriction: z.enum(["NONE", "B", "D", "E"]).optional(),
  safetyOfficerApproved: z.boolean().optional(),
});

export const INITIAL_TOURS: readonly TourRecord[] = [
  {
    id: "TR-4019",
    corridorCode: "DUS → FRA",
    origin: "Düsseldorf Hub",
    hub: "Köln Eifeltor KV",
    destination: "Frankfurt R3",
    carrier: "RheinCargo Express",
    cargoClass: "STANDARD",
    status: "PLANMAESSIG",
    utilizationPct: 92,
    delayMin: 0,
    rampSlot: "Tor B-14",
    etaTime: "14:20",
    auditNoteDe: "Standard-Telemetrie grün · Einhaltung Taktfenster bestätigt",
    auditNoteEn: "Telemetry nominal · Takt arrival window on track",
    checkpoints: [
      { stage: "Origin", location: "Düsseldorf Hub", eta: "09:10", done: true },
      { stage: "KV-Hub", location: "Köln Eifeltor", eta: "11:05", done: true },
      { stage: "Corridor", location: "A3 Südpass", eta: "12:55", done: false },
      { stage: "Ramp", location: "Frankfurt R3", eta: "14:20", done: false },
    ],
  },
  {
    id: "TR-4024",
    corridorCode: "HAM → MUC",
    origin: "Hamburg Eurogate",
    hub: "Hannover Lehrte",
    destination: "München Süd GVZ",
    carrier: "NordFracht Pharma Logistik",
    cargoClass: "KUEHLKETTE",
    status: "VERZOEGERUNG",
    utilizationPct: 84,
    delayMin: 38,
    tempCelsius: 4.8,
    rampSlot: "Kühl-Tor K-02",
    etaTime: "17:45",
    auditNoteDe: "Stau A7 + Temperatur-Drift +4,8°C gemeldet · Kühl-Puffer aktiv",
    auditNoteEn: "A7 congestion + +4.8°C drift detected · Cold buffer engaged",
    checkpoints: [
      { stage: "Origin", location: "Hamburg Port", eta: "06:30", done: true },
      { stage: "Hub", location: "Hannover Lehrte", eta: "09:40", done: true },
      { stage: "Alert", location: "Kassel Steigung", eta: "13:15", done: false },
      { stage: "Ramp", location: "München GVZ", eta: "17:45", done: false },
    ],
  },
  {
    id: "TR-4031",
    corridorCode: "DTM → RTM",
    origin: "Dortmund West",
    hub: "Duisburg Logport",
    destination: "Rotterdam Maasvlakte",
    carrier: "RuhrChem Tanktransport",
    cargoClass: "GEFAHRGUT",
    status: "RAMPEN_CHECK",
    utilizationPct: 78,
    delayMin: 12,
    adrClass: "ADR Klasse 3",
    unNumber: "UN 1203",
    rampSlot: "ADR-Zone A-07",
    etaTime: "16:10",
    auditNoteDe: "ADR Tunnelcode D/E & Sicherheitsfreigabe vor Ausfahrt erforderlich",
    auditNoteEn: "ADR tunnel restriction D/E & safety officer check pending",
    checkpoints: [
      { stage: "Origin", location: "Dortmund West", eta: "10:00", done: true },
      { stage: "Terminal", location: "Duisburg Logport", eta: "11:45", done: true },
      { stage: "Customs", location: "Venlo Grenze", eta: "14:00", done: false },
      { stage: "Port", location: "Rotterdam Port", eta: "16:10", done: false },
    ],
  },
  {
    id: "TR-4038",
    corridorCode: "CGN → BSL",
    origin: "Köln Nord",
    hub: "Mannheim Rbf",
    destination: "Basel Zollterminal",
    carrier: "AlpenRail Cargo AG",
    cargoClass: "STANDARD",
    status: "FREIGEGEBEN",
    utilizationPct: 96,
    delayMin: 0,
    rampSlot: "Tor C-09",
    etaTime: "13:05",
    auditNoteDe: "Zoll-Vorabmeldung CH elektronisch bestätigt · Rampe frei",
    auditNoteEn: "Swiss pre-customs clearance confirmed · Ramp assigned",
    checkpoints: [
      { stage: "Origin", location: "Köln Nord", eta: "07:00", done: true },
      { stage: "Hub", location: "Mannheim Rbf", eta: "09:50", done: true },
      { stage: "Border", location: "Weil am Rhein", eta: "12:20", done: true },
      { stage: "Ramp", location: "Basel Terminal", eta: "13:05", done: true },
    ],
  },
  {
    id: "TR-4042",
    corridorCode: "STR → NUE",
    origin: "Stuttgart Kornwestheim",
    hub: "Ulm Dornstadt",
    destination: "Nürnberg GVZ",
    carrier: "SüdKühl Logistik GmbH",
    cargoClass: "KUEHLKETTE",
    status: "PLANMAESSIG",
    utilizationPct: 88,
    delayMin: 0,
    tempCelsius: 2.1,
    rampSlot: "Kühl-Tor K-05",
    etaTime: "15:30",
    auditNoteDe: "Pharma-Kühlkette stabil bei +2,1°C · GDP-Protokoll konform",
    auditNoteEn: "Pharma cold chain stable at +2.1°C · GDP compliant",
    checkpoints: [
      { stage: "Origin", location: "Stuttgart KV", eta: "10:20", done: true },
      { stage: "Hub", location: "Ulm Dornstadt", eta: "12:10", done: true },
      { stage: "Corridor", location: "A6 Ost", eta: "14:05", done: false },
      { stage: "Ramp", location: "Nürnberg GVZ", eta: "15:30", done: false },
    ],
  },
];

export const DESIGN_TOKENS: readonly DesignTokenSpec[] = [
  {
    name: "--bt-cobalt",
    figmaVar: "Color / Brand / Signal-Cobalt",
    value: "#1D4ED8",
    category: "color",
    roleDe: "Primäre Aktionen, aktive Routen & Focus-Indikatoren",
    roleEn: "Primary actions, active corridors & focus rings",
  },
  {
    name: "--bt-ink",
    figmaVar: "Color / Neutral / Freight-Ink",
    value: "#0F172A",
    category: "color",
    roleDe: "Tabellarische KPI-Werte & hohe Lesbarkeit (AAA)",
    roleEn: "Tabular KPI numerals & AAA text contrast",
  },
  {
    name: "--bt-stone",
    figmaVar: "Color / Surface / Paper-Stone",
    value: "#F3F5F7",
    category: "color",
    roleDe: "Ermüdungsfreier Arbeitsflächen-Hintergrund für Disponenten",
    roleEn: "Low-glare operational canvas for long dispatch shifts",
  },
  {
    name: "--bt-emerald",
    figmaVar: "Color / Semantic / On-Time",
    value: "#059669",
    category: "color",
    roleDe: "Planmäßige Takte, Freigaben & geprüfte Rampenslots",
    roleEn: "On-time corridors, clearances & validated docks",
  },
  {
    name: "--bt-amber",
    figmaVar: "Color / Semantic / Drift-Alert",
    value: "#B45309",
    category: "color",
    roleDe: "Temperatur-Abweichungen & bevorstehende Rampenprüfung",
    roleEn: "Temperature drift & pending dock verification",
  },
  {
    name: "--bt-danger",
    figmaVar: "Color / Semantic / Dispo-Stop",
    value: "#DC2626",
    category: "color",
    roleDe: "Verzögerungen > 30 Min & fehlende ADR-Freigaben",
    roleEn: "Delays > 30 min & blocked ADR hazardous flags",
  },
  {
    name: "--bt-space-4",
    figmaVar: "Space / Base-Unit / 16",
    value: "16px",
    category: "spacing",
    roleDe: "Standard Innenabstand kompakter Enterprise-Module",
    roleEn: "Default padding for compact enterprise bento cards",
  },
  {
    name: "--bt-radius-md",
    figmaVar: "Radius / Control / 10",
    value: "10px",
    category: "radius",
    roleDe: "Konsistente Eckenrundung für Inputs, Pills & Inspektor-Boxen",
    roleEn: "Consistent corner radius for inputs & inspector blocks",
  },
];

export const AUDIT_CASES: readonly AuditCaseSpec[] = [
  {
    id: "AUDIT-01",
    titleDe: "Unregelmäßiges Card-Padding (7px vs 13px)",
    titleEn: "Inconsistent Card Padding (7px vs 13px)",
    brokenRule: "4px / 8px Spatial Rhythm",
    badDetail: "p-[7px] + header gap-[11px] → Unruhige Ausrichtung",
    goodDetail: "Konsequent 16px (4×4) & 8px (2×4) Raster-Tokens",
    impactDe: "Reduziert visuelle Suchzeit für Disponenten um ~28%",
    impactEn: "Cuts dispatcher visual scan friction cleanly",
  },
  {
    id: "AUDIT-02",
    titleDe: "Kontrastfehler bei Status-Badges (Amber-400 auf Weiß)",
    titleEn: "Low-Contrast Warning Badge (#FBBF24 on #FFFFFF)",
    brokenRule: "WCAG 2.1 AA >= 4.5:1",
    badDetail: "Kontrast 1.67:1 → Auf Tageslicht-Monitoren unlesbar",
    goodDetail: "#78350F Text auf #FEF3C7 Fläche → AAA-Kontrast (> 8:1)",
    impactDe: "Erfüllt WCAG AA/AAA bei Warnhinweisen",
    impactEn: "Passes WCAG AA/AAA for critical delay warnings",
  },
  {
    id: "AUDIT-03",
    titleDe: "Springende Spalten bei Zeit- & Gewichtszahlen",
    titleEn: "Jittery Table Columns Without Tabular Figures",
    brokenRule: "Tabular Numerals (font-variant-numeric: tabular-nums)",
    badDetail: "Proportionale Ziffern verschieben Beträge & ETA-Spalten",
    goodDetail: "Monospace / tabular-nums richtet Kommas exakt untereinander aus",
    impactDe: "Sofortiges Ablesen von Verspätungen & Tonnage",
    impactEn: "Instant vertical alignment across dispatch metrics",
  },
  {
    id: "AUDIT-04",
    titleDe: "Fehlender Focus-State für Tastatur-Navigation",
    titleEn: "Missing Focus-Visible Outline on Form Controls",
    brokenRule: "Interactive State Completeness",
    badDetail: "outline: none ohne Ersatz → Tastatur-Nutzer verlieren Fokus",
    goodDetail: "2px Signal-Cobalt Focus Ring mit 2px Offset",
    impactDe: "Schnelle Tab-Steuerung im Leitstand ohne Maus",
    impactEn: "Fast keyboard-only operation in dispatch centers",
  },
];

export function summarizeFleetMetrics(tours: ReadonlyArray<TourRecord>) {
  const total = tours.length;
  const onTimeCount = tours.filter(
    (t) => t.status === "PLANMAESSIG" || t.status === "FREIGEGEBEN",
  ).length;
  const delayedCount = tours.filter((t) => t.status === "VERZOEGERUNG").length;
  const specialCargoCount = tours.filter(
    (t) => t.cargoClass === "KUEHLKETTE" || t.cargoClass === "GEFAHRGUT",
  ).length;
  const avgUtilizationPct =
    total === 0
      ? 0
      : Math.round(tours.reduce((acc, t) => acc + t.utilizationPct, 0) / total);
  const onTimeRatePct = total === 0 ? 100 : Math.round((onTimeCount / total) * 100);

  return {
    total,
    onTimeCount,
    delayedCount,
    specialCargoCount,
    avgUtilizationPct,
    onTimeRatePct,
  };
}

/**
 * Deterministic Conditional Branching Engine for Step-by-Step Transportation Dispatch Workflows.
 * Proves Figma-style conditional logic & state transitions directly in domain code.
 */
export function evaluateConditionalDispatch(
  input: ConditionalDispatchInput,
): ConditionalDispatchOutcome {
  const warnings: string[] = [];
  const checks: string[] = [
    `Korridor: ${input.origin} → ${input.destination}`,
    `Nutzlast: ${input.weightKg.toLocaleString("de-DE")} kg`,
  ];

  if (input.weightKg > 24000) {
    warnings.push("Achslast > 24t: Schwerlast-Slot erforderlich");
  }

  if (input.cargoClass === "KUEHLKETTE") {
    const temp = input.targetTempC ?? 4;
    checks.push(`Soll-Temperatur: ${temp > 0 ? `+${temp}` : temp}°C (GDP Pharma)`);
    if (temp > 8 || temp < -25) {
      warnings.push("Temperatur außerhalb zulässigem Pharma-Band (-25°C bis +8°C)");
    }
    if (!input.preCooled) {
      warnings.push("Vorkühlung des Trailers (Pre-Cooling) noch nicht aktiviert");
    }
    return {
      valid: warnings.length === 0,
      nextState: warnings.length === 0 ? "FREIGEGEBEN" : "DISPO_STOPP",
      requiredChecks: checks,
      warnings,
      estimatedSlot: "Kühl-Rampe K-04 · 16:00",
    };
  }

  if (input.cargoClass === "GEFAHRGUT") {
    const un = (input.unCode ?? "").trim().toUpperCase();
    checks.push(`ADR Gefahrgut · UN-Code: ${un || "FEHLT"}`);
    checks.push(`Tunnelbeschränkung: Code ${input.tunnelRestriction ?? "D"}`);

    if (!/^UN\s?\d{4}$/.test(un)) {
      warnings.push("Gültige 4-stellige UN-Nummer erforderlich (z. B. UN 1203)");
    }
    if (!input.safetyOfficerApproved) {
      warnings.push("Freigabe durch Gefahrgutbeauftragten ausstehend");
    }
    return {
      valid: warnings.length === 0,
      nextState: warnings.length === 0 ? "FREIGEGEBEN" : "DISPO_STOPP",
      requiredChecks: checks,
      warnings,
      estimatedSlot: "ADR-Sicherheitszone A-09 · 16:45",
    };
  }

  // STANDARD cargo flow
  checks.push("Standard Plane / Koffer · Kein Sonder-Zertifikat nötig");
  return {
    valid: warnings.length === 0,
    nextState: warnings.length === 0 ? "GEPRUEFT" : "DISPO_STOPP",
    requiredChecks: checks,
    warnings,
    estimatedSlot: "Standard-Tor B-12 · 15:15",
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return [15, 23, 42];
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return [
    Number.isNaN(r) ? 15 : r,
    Number.isNaN(g) ? 23 : g,
    Number.isNaN(b) ? 42 : b,
  ];
}

function channelLuminance(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/**
 * Computes true WCAG 2.1 relative luminance contrast ratio between two 6-digit hex colors.
 */
export function computeWcagContrast(fgHex: string, bgHex: string): number {
  const [r1, g1, b1] = hexToRgb(fgHex);
  const [r2, g2, b2] = hexToRgb(bgHex);
  const l1 =
    0.2126 * channelLuminance(r1) +
    0.7152 * channelLuminance(g1) +
    0.0722 * channelLuminance(b1);
  const l2 =
    0.2126 * channelLuminance(r2) +
    0.7152 * channelLuminance(g2) +
    0.0722 * channelLuminance(b2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

export function nextTourLabelForCargo(cargo: CargoClass): TourStatus {
  return cargo === "GEFAHRGUT" ? "RAMPEN_CHECK" : "PLANMAESSIG";
}

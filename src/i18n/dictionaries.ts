import type { Locale } from "@/domain/types";

export interface BahnTaktDictionary {
  readonly brand: string;
  readonly sub: string;
  readonly nav: {
    readonly cockpit: string;
    readonly flow: string;
    readonly tokens: string;
    readonly audit: string;
  };
  readonly tools: {
    readonly wireframeLabel: string;
    readonly hifiLabel: string;
    readonly gridLabel: string;
    readonly densityCompact: string;
    readonly densityComfy: string;
  };
  readonly cockpit: {
    readonly title: string;
    readonly subtitle: string;
    readonly totalTours: string;
    readonly onTimeRate: string;
    readonly delayed: string;
    readonly specialCargo: string;
  };
}

export const BAHNTAKT_DICTIONARIES: Record<Locale, BahnTaktDictionary> = {
  de: {
    brand: "BahnTakt UI",
    sub: "Transportation Design System & Dispo Cockpit",
    nav: {
      cockpit: "01 Dispo-Cockpit",
      flow: "02 Bedingter Flow",
      tokens: "03 Tokens & Variants",
      audit: "04 UI/UX Audit",
    },
    tools: {
      wireframeLabel: "Wireframe",
      hifiLabel: "High-Fidelity",
      gridLabel: "8px Grid",
      densityCompact: "Kompakt",
      densityComfy: "Komfort",
    },
    cockpit: {
      title: "Intermodale Tourensteuerung & Korridor-Telemetrie",
      subtitle: "Datenintensive B2B-Oberfläche nach Figma-Systemtokens (DE/EN)",
      totalTours: "Aktive Touren",
      onTimeRate: "Pünktlichkeitsrate",
      delayed: "Verzögerungen",
      specialCargo: "Kühlkette & ADR",
    },
  },
  en: {
    brand: "BahnTakt UI",
    sub: "Transportation Design System & Dispatch Cockpit",
    nav: {
      cockpit: "01 Fleet Cockpit",
      flow: "02 Conditional Flow",
      tokens: "03 Tokens & Variants",
      audit: "04 UI/UX Audit",
    },
    tools: {
      wireframeLabel: "Wireframe",
      hifiLabel: "High-Fidelity",
      gridLabel: "8px Grid",
      densityCompact: "Compact",
      densityComfy: "Comfortable",
    },
    cockpit: {
      title: "Intermodal Route Dispatch & Corridor Telemetry",
      subtitle: "Data-intensive B2B enterprise interface driven by Figma tokens (DE/EN)",
      totalTours: "Active Tours",
      onTimeRate: "On-Time Rate",
      delayed: "Delays Flagged",
      specialCargo: "Cold-Chain & ADR",
    },
  },
};

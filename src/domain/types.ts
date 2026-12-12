export type Locale = "de" | "en";

export type DesignMode = "hifi" | "wireframe";

export type DensityMode = "compact" | "comfortable";

export type CargoClass = "STANDARD" | "KUEHLKETTE" | "GEFAHRGUT";

export type TourStatus =
  | "PLANMAESSIG"
  | "VERZOEGERUNG"
  | "RAMPEN_CHECK"
  | "FREIGEGEBEN";

export type ComponentState =
  | "default"
  | "hover"
  | "focus"
  | "disabled"
  | "error"
  | "loading";

export interface RouteCheckpoint {
  readonly stage: string;
  readonly location: string;
  readonly eta: string;
  readonly done: boolean;
}

export interface TourRecord {
  readonly id: string;
  readonly corridorCode: string;
  readonly origin: string;
  readonly hub: string;
  readonly destination: string;
  readonly carrier: string;
  readonly cargoClass: CargoClass;
  readonly status: TourStatus;
  readonly utilizationPct: number;
  readonly delayMin: number;
  readonly tempCelsius?: number;
  readonly adrClass?: string;
  readonly unNumber?: string;
  readonly rampSlot: string;
  readonly etaTime: string;
  readonly auditNoteDe: string;
  readonly auditNoteEn: string;
  readonly checkpoints: ReadonlyArray<RouteCheckpoint>;
}

export interface ConditionalDispatchInput {
  readonly cargoClass: CargoClass;
  readonly origin: string;
  readonly destination: string;
  readonly weightKg: number;
  readonly targetTempC?: number;
  readonly preCooled?: boolean;
  readonly unCode?: string;
  readonly tunnelRestriction?: "NONE" | "B" | "D" | "E";
  readonly safetyOfficerApproved?: boolean;
}

export interface ConditionalDispatchOutcome {
  readonly valid: boolean;
  readonly nextState: "ENTWURF" | "GEPRUEFT" | "FREIGEGEBEN" | "DISPO_STOPP";
  readonly requiredChecks: ReadonlyArray<string>;
  readonly warnings: ReadonlyArray<string>;
  readonly estimatedSlot: string;
}

export interface DesignTokenSpec {
  readonly name: string;
  readonly figmaVar: string;
  readonly value: string;
  readonly category: "color" | "spacing" | "radius";
  readonly roleDe: string;
  readonly roleEn: string;
}

export interface AuditCaseSpec {
  readonly id: string;
  readonly titleDe: string;
  readonly titleEn: string;
  readonly brokenRule: string;
  readonly badDetail: string;
  readonly goodDetail: string;
  readonly impactDe: string;
  readonly impactEn: string;
}

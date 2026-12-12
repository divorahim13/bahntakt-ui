import { describe, expect, it } from "vitest";
import {
  INITIAL_TOURS,
  computeWcagContrast,
  evaluateConditionalDispatch,
  summarizeFleetMetrics,
} from "../transportEngine";

describe("BahnTakt UI Transportation & Design System Engine", () => {
  it("computes accurate fleet KPIs across initial B2B routes", () => {
    const summary = summarizeFleetMetrics(INITIAL_TOURS);
    expect(summary.total).toBe(5);
    expect(summary.delayedCount).toBe(1);
    expect(summary.specialCargoCount).toBe(3);
    expect(summary.onTimeRatePct).toBe(60);
  });

  it("branches conditional logic strictly for Cold-Chain (KÜHLKETTE) cargo", () => {
    const blocked = evaluateConditionalDispatch({
      cargoClass: "KUEHLKETTE",
      origin: "Hamburg",
      destination: "München",
      weightKg: 14000,
      targetTempC: 11,
      preCooled: false,
    });
    expect(blocked.valid).toBe(false);
    expect(blocked.nextState).toBe("DISPO_STOPP");
    expect(blocked.warnings.length).toBeGreaterThanOrEqual(2);

    const passed = evaluateConditionalDispatch({
      cargoClass: "KUEHLKETTE",
      origin: "Hamburg",
      destination: "München",
      weightKg: 14000,
      targetTempC: 3,
      preCooled: true,
    });
    expect(passed.valid).toBe(true);
    expect(passed.nextState).toBe("FREIGEGEBEN");
  });

  it("enforces UN number & safety officer sign-off for ADR Gefahrgut", () => {
    const missingAdr = evaluateConditionalDispatch({
      cargoClass: "GEFAHRGUT",
      origin: "Dortmund",
      destination: "Rotterdam",
      weightKg: 18500,
      unCode: "INVALID",
      safetyOfficerApproved: false,
    });
    expect(missingAdr.valid).toBe(false);
    expect(missingAdr.nextState).toBe("DISPO_STOPP");

    const approvedAdr = evaluateConditionalDispatch({
      cargoClass: "GEFAHRGUT",
      origin: "Dortmund",
      destination: "Rotterdam",
      weightKg: 18500,
      unCode: "UN 1203",
      tunnelRestriction: "D",
      safetyOfficerApproved: true,
    });
    expect(approvedAdr.valid).toBe(true);
    expect(approvedAdr.nextState).toBe("FREIGEGEBEN");
  });

  it("calculates WCAG 2.1 contrast ratios accurately", () => {
    expect(computeWcagContrast("#0F172A", "#FFFFFF")).toBeGreaterThan(15);
    expect(computeWcagContrast("#FBBF24", "#FFFFFF")).toBeLessThan(2);
    expect(computeWcagContrast("#92400E", "#FEF3C7")).toBeGreaterThan(6);
    expect(computeWcagContrast("#78350F", "#FEF3C7")).toBeGreaterThan(8);
  });
});

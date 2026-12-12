import { NextResponse } from "next/server";
import { DESIGN_TOKENS } from "@/domain/transportEngine";

export async function GET() {
  return NextResponse.json(
    {
      designSystem: "BahnTakt UI System v2.1",
      gridBasePx: 4,
      spacingUnitPx: 8,
      columnsDesktop: 12,
      tokens: DESIGN_TOKENS,
    },
    { status: 200 },
  );
}

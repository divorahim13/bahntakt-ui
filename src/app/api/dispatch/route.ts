import { NextResponse } from "next/server";
import {
  DispatchValidationSchema,
  evaluateConditionalDispatch,
} from "@/domain/transportEngine";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = DispatchValidationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "INVALID_DISPATCH_PAYLOAD" },
      { status: 400 },
    );
  }

  const outcome = evaluateConditionalDispatch({
    cargoClass: parsed.data.cargoClass,
    origin: parsed.data.origin,
    destination: parsed.data.destination,
    weightKg: parsed.data.weightKg,
    ...(parsed.data.targetTempC !== undefined
      ? { targetTempC: parsed.data.targetTempC }
      : {}),
    ...(parsed.data.preCooled !== undefined
      ? { preCooled: parsed.data.preCooled }
      : {}),
    ...(parsed.data.unCode !== undefined ? { unCode: parsed.data.unCode } : {}),
    ...(parsed.data.tunnelRestriction !== undefined
      ? { tunnelRestriction: parsed.data.tunnelRestriction }
      : {}),
    ...(parsed.data.safetyOfficerApproved !== undefined
      ? { safetyOfficerApproved: parsed.data.safetyOfficerApproved }
      : {}),
  });

  return NextResponse.json({ ok: true, outcome }, { status: 200 });
}

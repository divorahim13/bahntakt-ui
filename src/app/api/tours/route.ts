import { NextResponse } from "next/server";
import { TourUpdateSchema } from "@/domain/transportEngine";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = TourUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "INVALID_TOUR_PAYLOAD" },
      { status: 400 },
    );
  }

  const { tourId, nextStatus } = parsed.data;
  const noteMap = {
    PLANMAESSIG: {
      de: "Leitstand-Freigabe: Taktfenster bestätigt",
      en: "Control Desk: Scheduled corridor confirmed",
    },
    VERZOEGERUNG: {
      de: "Störung eskaliert · Umleitung & Kunden-ETA aktualisiert",
      en: "Exception escalated · Reroute & customer ETA updated",
    },
    RAMPEN_CHECK: {
      de: "Sicherheits- und Rampenprüfung im Terminal angefordert",
      en: "Terminal dock & safety inspection requested",
    },
    FREIGEGEBEN: {
      de: "Zoll- & Terminal-Rampe endgültig freigegeben",
      en: "Customs & terminal dock final clearance granted",
    },
  } as const;

  return NextResponse.json(
    {
      ok: true,
      tourId,
      status: nextStatus,
      auditNoteDe: noteMap[nextStatus].de,
      auditNoteEn: noteMap[nextStatus].en,
      updatedAt: new Date().toISOString(),
    },
    { status: 200 },
  );
}

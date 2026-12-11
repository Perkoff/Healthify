import { NextRequest, NextResponse } from "next/server";
import { requireTenantAccess } from "@/lib/auth-guard";
import { loadDb, saveDb } from "@/lib/perkoff-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantSlug, label, placementType, branchId } = body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    if (!label) {
      return NextResponse.json({ error: "QR label is required." }, { status: 400 });
    }

    const db = loadDb();
    const tenant = gate.tenant;
    const branch =
      db.branches.find((b) => b.id === branchId && b.tenantId === tenant.id) ||
      db.branches.find((b) => b.tenantId === tenant.id);

    const prefix = tenant.slug
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 5);
    const code = `${prefix}-${String(placementType || "TBL")
      .toUpperCase()
      .slice(0, 3)}-${Math.floor(100 + Math.random() * 900)}`;

    const qr = {
      id: `qr_${Date.now()}`,
      tenantId: tenant.id,
      branchId: branch?.id,
      branchName: branch?.name || "Main Branch",
      label: String(label).trim(),
      placementType: placementType || "table",
      code,
      scansCount: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    db.qrCodes.unshift(qr);
    saveDb(db);
    return NextResponse.json({ qr }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid QR payload." }, { status: 400 });
  }
}

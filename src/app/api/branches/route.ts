import { NextRequest, NextResponse } from "next/server";
import { requireTenantAccess } from "@/lib/auth-guard";
import { loadDb, saveDb } from "@/lib/perkoff-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantSlug, name, code, address, city } = body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    if (!name) {
      return NextResponse.json({ error: "Branch name is required." }, { status: 400 });
    }

    const db = loadDb();
    const tenant = gate.tenant;
    const branch = {
      id: `br_${Date.now()}`,
      tenantId: tenant.id,
      name: String(name).trim(),
      code:
        String(code || name)
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "")
          .slice(0, 8) || "BR-01",
      address: String(address || "").trim(),
      city: String(city || tenant.city).trim(),
      isActive: true,
    };
    db.branches.push(branch);
    saveDb(db);
    return NextResponse.json({ branch }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid branch payload." }, { status: 400 });
  }
}

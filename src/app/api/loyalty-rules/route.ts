import { NextRequest, NextResponse } from "next/server";
import { canAccessTenant, getAuthenticatedActor, requireTenantAccess } from "@/lib/auth-guard";
import { loadDb, saveDb } from "@/lib/perkoff-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      tenantSlug,
      name,
      triggerType,
      thresholdValue,
      couponId,
      rewardSummary,
    } = body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    if (!name || !triggerType || !rewardSummary) {
      return NextResponse.json(
        { error: "Rule name, trigger type, and reward summary are required." },
        { status: 400 }
      );
    }

    const db = loadDb();
    const rule = {
      id: `loy_${Date.now()}`,
      tenantId: gate.tenant.id,
      name: String(name).trim(),
      triggerType,
      thresholdValue: Number(thresholdValue) || 1,
      couponId: String(
        couponId || db.coupons.find((c) => c.tenantId === gate.tenant.id)?.id || ""
      ),
      rewardSummary: String(rewardSummary).trim(),
      isActive: true,
    };

    db.loyaltyRules.push(rule);
    saveDb(db);
    return NextResponse.json({ rule }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid loyalty rule payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { ruleId, isActive } = await req.json();
    const db = loadDb();
    const rule = db.loyaltyRules.find((r) => r.id === ruleId);
    if (!rule) {
      return NextResponse.json({ error: "Loyalty rule not found." }, { status: 404 });
    }

    const tenant = db.tenants.find((t) => t.id === rule.tenantId);
    if (!tenant || !canAccessTenant(actor, tenant)) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    rule.isActive = Boolean(isActive);
    saveDb(db);
    return NextResponse.json({ rule }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { canAccessTenant, getAuthenticatedActor, requireTenantAccess } from "@/lib/auth-guard";
import { loadDb, saveDb } from "@/lib/perkoff-store";
import type { CouponDefinition } from "@/lib/perkoff-types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      tenantSlug,
      name,
      codePrefix,
      category,
      discountType,
      discountValue,
      freeItemName,
      minOrderValue,
      maxDiscountAmount,
      validityHours,
      maxRedemptionsPerCustomer,
      applicableBranches,
      combinable,
    } = body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    if (!name || !codePrefix || !discountType) {
      return NextResponse.json(
        { error: "Coupon name, prefix, and discount type are required." },
        { status: 400 }
      );
    }

    const db = loadDb();
    const coupon: CouponDefinition = {
      id: `cpn_${Date.now()}`,
      tenantId: gate.tenant.id,
      name: String(name).trim(),
      codePrefix: String(codePrefix).trim().toUpperCase(),
      category: category || "percentage",
      discountType,
      discountValue: Number(discountValue) || 0,
      freeItemName: freeItemName ? String(freeItemName).trim() : undefined,
      minOrderValue: Number(minOrderValue) || 0,
      maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : undefined,
      validityHours: Number(validityHours) || 72,
      maxRedemptionsPerCustomer: Number(maxRedemptionsPerCustomer) || 1,
      applicableBranches: Array.isArray(applicableBranches)
        ? applicableBranches
        : [],
      combinable: Boolean(combinable),
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    db.coupons.unshift(coupon);
    saveDb(db);
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid coupon payload." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { couponId, isActive } = body ?? {};
    const db = loadDb();
    const target = db.coupons.find((c) => c.id === couponId);
    if (!target) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }

    const tenant = db.tenants.find((t) => t.id === target.tenantId);
    if (!tenant || !canAccessTenant(actor, tenant)) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    target.isActive = Boolean(isActive);
    saveDb(db);
    return NextResponse.json({ coupon: target }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}

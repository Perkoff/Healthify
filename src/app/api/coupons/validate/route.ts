import { NextRequest, NextResponse } from "next/server";
import { requireTenantAccess } from "@/lib/auth-guard";
import { validateCouponForTenant } from "@/lib/perkoff-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantSlug, couponCode, orderAmount, branchId } = body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json(
        { valid: false, error: gate.error },
        { status: gate.status }
      );
    }

    if (!couponCode) {
      return NextResponse.json(
        { valid: false, error: "Coupon code is required." },
        { status: 400 }
      );
    }

    const result = validateCouponForTenant({
      tenantSlug: gate.tenant.slug,
      couponCode: String(couponCode),
      orderAmount: Number(orderAmount) || 0,
      branchId: branchId ? String(branchId) : undefined,
    });

    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Invalid validation request." },
      { status: 400 }
    );
  }
}

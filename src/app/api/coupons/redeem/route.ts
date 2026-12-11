import { NextRequest, NextResponse } from "next/server";
import { requireTenantAccess } from "@/lib/auth-guard";
import { redeemCouponAtomic } from "@/lib/perkoff-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      tenantSlug,
      couponCode,
      customerPhone,
      orderAmount,
      branchId,
      cashierName,
      orderReference,
    } = body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    if (!orderAmount || Number(orderAmount) <= 0) {
      return NextResponse.json(
        { error: "Valid order amount is required." },
        { status: 400 }
      );
    }

    const result = redeemCouponAtomic({
      tenantSlug: gate.tenant.slug,
      couponCode: couponCode ? String(couponCode) : undefined,
      customerPhone: customerPhone ? String(customerPhone) : undefined,
      orderAmount: Number(orderAmount),
      branchId: branchId ? String(branchId) : undefined,
      cashierName: String(cashierName || gate.actor.displayName || "Staff"),
      orderReference: orderReference ? String(orderReference) : undefined,
    });

    return NextResponse.json(result, { status: result.status });
  } catch {
    return NextResponse.json(
      { error: "Invalid redemption payload." },
      { status: 400 }
    );
  }
}

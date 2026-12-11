import { NextRequest, NextResponse } from "next/server";
import {
  deleteTenantAccount,
  loadDb,
  updateTenantAccount,
} from "@/lib/perkoff-store";
import { requireSuperAdmin, requireTenantAccess } from "@/lib/auth-guard";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === slug);
  if (!tenant) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }
  const welcomeCoupon = db.coupons.find(
    (c) => c.tenantId === tenant.id && c.category === "welcome" && c.isActive
  );
  // Only expose safe public fields for QR registration
  return NextResponse.json(
    {
      tenant: {
        name: tenant.name,
        slug: tenant.slug,
        city: tenant.city,
        status: tenant.status,
      },
      welcomeCoupon: welcomeCoupon
        ? {
            name: welcomeCoupon.name,
            discountType: welcomeCoupon.discountType,
            discountValue: welcomeCoupon.discountValue,
            freeItemName: welcomeCoupon.freeItemName,
            minOrderValue: welcomeCoupon.minOrderValue,
          }
        : null,
    },
    { status: 200 }
  );
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const gate = await requireTenantAccess(slug);
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  try {
    const body = await req.json();
    const isAdminOnlyField =
      body.status !== undefined ||
      body.subscriptionPlan !== undefined ||
      body.monthlyCustomerLimit !== undefined;

    if (isAdminOnlyField && !gate.actor.isSuperAdmin) {
      return NextResponse.json(
        { error: "Forbidden: only Super Admin can modify plan or account status." },
        { status: 403 }
      );
    }

    const updated = updateTenantAccount(
      slug,
      {
        status: body.status,
        subscriptionPlan: body.subscriptionPlan,
        monthlyCustomerLimit: body.monthlyCustomerLimit,
        whatsappConnected: body.whatsappConnected,
        whatsappDisplayNumber: body.whatsappDisplayNumber,
        whatsappPhoneNumberId: body.whatsappPhoneNumberId,
      },
      gate.actor.email
    );
    if (!updated) {
      return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
    }
    return NextResponse.json({ tenant: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const gate = await requireSuperAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const { slug } = await params;
  const ok = deleteTenantAccount(slug, gate.actor.email);
  if (!ok) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true }, { status: 200 });
}

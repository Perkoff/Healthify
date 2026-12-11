import { NextRequest, NextResponse } from "next/server";
import { canAccessTenant, getAuthenticatedActor } from "@/lib/auth-guard";
import { loadDb, saveDb } from "@/lib/perkoff-store";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const db = loadDb();
    const customer = db.customers.find((c) => c.id === id);
    if (!customer) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    const tenant = db.tenants.find((t) => t.id === customer.tenantId);
    if (!tenant || !canAccessTenant(actor, tenant)) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (typeof body.whatsappOptIn === "boolean") {
      customer.whatsappOptIn = body.whatsappOptIn;
      customer.withdrawnAt = body.whatsappOptIn
        ? undefined
        : new Date().toISOString();

      if (!body.whatsappOptIn) {
        db.scheduledJobs.forEach((j) => {
          if (j.tenantCustomerId === customer.id && j.status === "queued") {
            j.status = "cancelled";
          }
        });
      }
    }

    saveDb(db);
    return NextResponse.json({ customer }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  const db = loadDb();
  const target = db.customers.find((c) => c.id === id);
  if (!target) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  const tenant = db.tenants.find((t) => t.id === target.tenantId);
  if (!tenant || !canAccessTenant(actor, tenant)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  db.customers = db.customers.filter((c) => c.id !== target.id);
  db.customerCoupons = db.customerCoupons.filter(
    (cc) => cc.tenantCustomerId !== target.id
  );
  db.scheduledJobs = db.scheduledJobs.filter(
    (j) => j.tenantCustomerId !== target.id
  );
  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    tenantId: target.tenantId,
    actorEmail: actor.email,
    action: "CUSTOMER_DATA_DELETED",
    entityType: "tenant_customer",
    entityId: target.id,
    detail: `Removed customer record for ${target.fullName} under DPDP erasure request`,
    createdAt: new Date().toISOString(),
  });
  saveDb(db);
  return NextResponse.json({ ok: true }, { status: 200 });
}

import { NextRequest, NextResponse } from "next/server";
import { canAccessTenant, getAuthenticatedActor, requireTenantAccess } from "@/lib/auth-guard";
import {
  loadDb,
  processScheduledJobsForTenant,
  saveDb,
} from "@/lib/perkoff-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, tenantSlug, name, triggerEvent, delayHours, messageTemplate } =
      body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    if (action === "process_jobs") {
      const result = processScheduledJobsForTenant(
        gate.tenant.id,
        Boolean(body.forceRunAllQueued)
      );
      return NextResponse.json(result, { status: 200 });
    }

    if (!name || !triggerEvent || !messageTemplate) {
      return NextResponse.json(
        { error: "Workflow name, trigger, and message template are required." },
        { status: 400 }
      );
    }

    const db = loadDb();
    const workflow = {
      id: `wf_${Date.now()}`,
      tenantId: gate.tenant.id,
      name: String(name).trim(),
      triggerEvent,
      delayHours: Number(delayHours) || 5,
      templateName: "custom_automation_v1",
      messageTemplate: String(messageTemplate).trim(),
      isActive: true,
    };

    db.workflows.push(workflow);
    saveDb(db);
    return NextResponse.json({ workflow }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid automation payload." },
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
    const { workflowId, isActive } = await req.json();
    const db = loadDb();
    const wf = db.workflows.find((w) => w.id === workflowId);
    if (!wf) {
      return NextResponse.json({ error: "Workflow not found." }, { status: 404 });
    }

    const tenant = db.tenants.find((t) => t.id === wf.tenantId);
    if (!tenant || !canAccessTenant(actor, tenant)) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    wf.isActive = Boolean(isActive);
    saveDb(db);
    return NextResponse.json({ workflow: wf }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getTenantDashboardPayload } from "@/lib/perkoff-store";
import { requireTenantAccess } from "@/lib/auth-guard";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const gate = await requireTenantAccess(slug);
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const payload = getTenantDashboardPayload(slug);
  if (!payload) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }
  return NextResponse.json(payload, { status: 200 });
}

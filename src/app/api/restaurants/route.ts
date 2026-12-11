import { NextRequest, NextResponse } from "next/server";
import {
  createTenantAccount,
  getSuperAdminSummary,
} from "@/lib/perkoff-store";
import { getAuthenticatedActor, requireSuperAdmin } from "@/lib/auth-guard";
import type { SubscriptionPlan } from "@/lib/perkoff-types";

export async function GET() {
  const gate = await requireSuperAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }
  const summary = getSuperAdminSummary();
  return NextResponse.json(summary, { status: 200 });
}

export async function POST(req: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to create a restaurant." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { name, ownerName, ownerEmail, phone, city, subscriptionPlan } =
      body ?? {};

    if (!name || !ownerName) {
      return NextResponse.json(
        { error: "Restaurant name and owner name are required." },
        { status: 400 }
      );
    }

    const resolvedOwnerEmail = actor.isSuperAdmin
      ? String(ownerEmail || "").trim().toLowerCase()
      : actor.email;

    if (!resolvedOwnerEmail) {
      return NextResponse.json(
        { error: "Owner email is required." },
        { status: 400 }
      );
    }

    const result = createTenantAccount({
      name: String(name),
      ownerName: String(ownerName),
      ownerEmail: resolvedOwnerEmail,
      phone: phone ? String(phone) : "",
      city: city ? String(city) : "",
      subscriptionPlan: (subscriptionPlan as SubscriptionPlan) || "growth",
      actorEmail: actor.email,
    });

    return NextResponse.json(result, {
      status: result.alreadyExists ? 200 : 201,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid restaurant payload." },
      { status: 400 }
    );
  }
}

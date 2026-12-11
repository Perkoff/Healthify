import { NextRequest, NextResponse } from "next/server";
import { registerCustomerForTenant } from "@/lib/perkoff-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      tenantSlug,
      fullName,
      phone,
      dateOfBirth,
      email,
      qrCode,
      privacyAccepted,
      whatsappOptIn,
    } = body ?? {};

    if (!tenantSlug || !fullName || !phone) {
      return NextResponse.json(
        { error: "Restaurant slug, full name, and mobile number are required." },
        { status: 400 }
      );
    }

    const result = registerCustomerForTenant({
      tenantSlug: String(tenantSlug),
      fullName: String(fullName),
      phone: String(phone),
      dateOfBirth: dateOfBirth ? String(dateOfBirth) : undefined,
      email: email ? String(email) : undefined,
      qrCode: qrCode ? String(qrCode) : undefined,
      privacyAccepted: Boolean(privacyAccepted),
      whatsappOptIn: Boolean(whatsappOptIn),
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result, { status: result.status });
  } catch {
    return NextResponse.json(
      { error: "Invalid registration payload." },
      { status: 400 }
    );
  }
}

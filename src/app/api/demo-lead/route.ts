import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, cafeName, phone, city, source } = body ?? {};

    if (!name || !cafeName || !phone || !city) {
      return NextResponse.json(
        { error: "All fields (name, cafeName, phone, city) are required." },
        { status: 400 }
      );
    }

    const leadPayload = {
      name: String(name).trim(),
      cafeName: String(cafeName).trim(),
      phone: String(phone).trim(),
      city: String(city).trim(),
      source: String(source || "website"),
      submittedAt: new Date().toISOString(),
    };

    // Optional CRM / Google Sheets / Email Webhook forwarding
    const webhookUrl =
      process.env.CRM_WEBHOOK_URL || process.env.GOOGLE_SHEET_WEBHOOK_URL;

    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadPayload),
      });
    }

    return NextResponse.json({ ok: true, lead: leadPayload }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

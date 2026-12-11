import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { loadDb, saveDb } from "@/lib/perkoff-store";

/**
 * Meta WhatsApp Cloud API Webhook Verification
 */
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || "perkoff_verify_token";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/**
 * Meta WhatsApp Cloud API Webhook Receiver (delivery/read/failure reconciliation)
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    const signature = req.headers.get("x-hub-signature-256");

    if (appSecret) {
      if (!signature) {
        return NextResponse.json({ error: "Missing signature" }, { status: 401 });
      }
      const expectedSig =
        "sha256=" +
        crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
      const a = Buffer.from(signature);
      const b = Buffer.from(expectedSig);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    const statuses =
      payload?.entry?.[0]?.changes?.[0]?.value?.statuses ??
      (Array.isArray(payload?.statuses) ? payload.statuses : []);

    if (Array.isArray(statuses) && statuses.length > 0) {
      const db = loadDb();
      for (const st of statuses) {
        const log = db.messageLogs.find((m) => m.providerMessageId === st.id);
        if (log && ["sent", "delivered", "read", "failed"].includes(st.status)) {
          log.status = st.status;
          if (st.errors?.[0]?.title) {
            log.errorReason = st.errors[0].title;
          }
        }
      }
      saveDb(db);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}

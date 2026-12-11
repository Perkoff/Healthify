import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { canAccessTenant, getAuthenticatedActor, requireTenantAccess } from "@/lib/auth-guard";
import { generateCouponCode, loadDb, saveDb } from "@/lib/perkoff-store";
import type { CampaignRecord } from "@/lib/perkoff-types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      tenantSlug,
      name,
      targetSegment,
      templateName,
      messageBody,
      couponId,
    } = body ?? {};

    const gate = await requireTenantAccess(String(tenantSlug || ""));
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    if (!name || !messageBody) {
      return NextResponse.json(
        { error: "Campaign name and message body are required." },
        { status: 400 }
      );
    }

    const db = loadDb();
    const tenant = gate.tenant;
    const eligibleCustomers = db.customers.filter((c) => {
      if (c.tenantId !== tenant.id) return false;
      if (!c.whatsappOptIn || c.withdrawnAt) return false;
      if (targetSegment === "all") return true;
      if (targetSegment === "birthday") return Boolean(c.dateOfBirth);
      return c.segment === targetSegment;
    });

    const now = new Date().toISOString();
    const campaign: CampaignRecord = {
      id: `cmp_${Date.now()}`,
      tenantId: tenant.id,
      name: String(name).trim(),
      targetSegment: targetSegment || "all",
      templateName: String(templateName || "promo_broadcast_v1"),
      messageBody: String(messageBody).trim(),
      couponId: couponId || undefined,
      status: "active",
      sentCount: eligibleCustomers.length,
      conversionsCount: 0,
      attributedRevenue: 0,
      createdAt: now,
    };

    const couponDef = couponId
      ? db.coupons.find((c) => c.id === couponId && c.tenantId === tenant.id)
      : undefined;

    for (const cust of eligibleCustomers) {
      const code = couponDef ? generateCouponCode(couponDef.codePrefix) : "";
      if (couponDef && code) {
        db.customerCoupons.unshift({
          id: `cc_${crypto.randomBytes(4).toString("hex")}`,
          tenantId: tenant.id,
          couponId: couponDef.id,
          couponName: couponDef.name,
          tenantCustomerId: cust.id,
          customerName: cust.fullName,
          customerPhone: cust.phone,
          code,
          discountSummary: `${couponDef.discountValue}${
            couponDef.discountType === "percentage" ? "% OFF" : " Reward"
          }`,
          discountType: couponDef.discountType,
          discountValue: couponDef.discountValue,
          minOrderValue: couponDef.minOrderValue,
          maxDiscountAmount: couponDef.maxDiscountAmount,
          freeItemName: couponDef.freeItemName,
          status: "active",
          issuedAt: now,
          expiresAt: new Date(
            Date.now() + couponDef.validityHours * 3600_000
          ).toISOString(),
        });
        cust.couponsReceived += 1;
      }

      db.messageLogs.unshift({
        id: `msg_${crypto.randomBytes(4).toString("hex")}`,
        tenantId: tenant.id,
        tenantCustomerId: cust.id,
        customerName: cust.fullName,
        providerMessageId: `wamid.${crypto.randomBytes(6).toString("hex")}`,
        templateName: campaign.templateName,
        recipientPhone: cust.phone,
        messagePreview: `${campaign.messageBody}${code ? ` Code: ${code}` : ""}`,
        status: tenant.whatsappConnected ? "sent" : "failed",
        errorReason: tenant.whatsappConnected
          ? undefined
          : "WhatsApp Business number not connected",
        createdAt: now,
      });
    }

    db.campaigns.unshift(campaign);
    saveDb(db);
    return NextResponse.json(
      { campaign, recipientsCount: eligibleCustomers.length },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid campaign payload." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { campaignId, status } = await req.json();
    const db = loadDb();
    const campaign = db.campaigns.find((c) => c.id === campaignId);
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    }

    const tenant = db.tenants.find((t) => t.id === campaign.tenantId);
    if (!tenant || !canAccessTenant(actor, tenant)) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    campaign.status = status;
    saveDb(db);
    return NextResponse.json({ campaign }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}

import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  Branch,
  CouponDefinition,
  CustomerCoupon,
  CustomerSegment,
  OrderRecord,
  PerkoffDatabase,
  QrCodeRecord,
  SubscriptionPlan,
  Tenant,
  TenantCustomer,
  TenantStatus,
} from "./perkoff-types";
import { SUPER_ADMIN_EMAIL } from "./super-admin-auth";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "perkoff-db.json");

// Atomic in-memory lock to prevent concurrent double redemptions
const redemptionLocks = new Set<string>();
let memoryDb: PerkoffDatabase | null = null;

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
  if (raw.trim().startsWith("+")) return `+${digits}`;
  return digits ? `+${digits}` : "";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function generateCouponCode(prefix: string): string {
  const cleanPrefix =
    prefix
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10) || "PERK";
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.randomBytes(5);
  let suffix = "";
  for (let i = 0; i < 5; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `${cleanPrefix}-${suffix}`;
}

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(5).toString("hex")}`;
}

function hoursFromNow(h: number): string {
  return new Date(Date.now() + h * 3600_000).toISOString();
}

function formatDiscountSummary(c: CouponDefinition): string {
  if (c.discountType === "percentage") {
    return `${c.discountValue}% OFF${
      c.maxDiscountAmount ? ` (up to ₹${c.maxDiscountAmount})` : ""
    }`;
  }
  if (c.discountType === "flat") {
    return `Flat ₹${c.discountValue} OFF`;
  }
  if (c.discountType === "bogo") {
    return `Buy 1 Get 1 (${c.freeItemName || "Selected Item"})`;
  }
  return `FREE ${c.freeItemName || "Beverage"}`;
}

/**
 * Clean, empty initial database — zero fake restaurants, customers, orders, or logs.
 */
function createEmptyDatabase(): PerkoffDatabase {
  return {
    tenants: [],
    branches: [],
    qrCodes: [],
    customers: [],
    coupons: [],
    customerCoupons: [],
    orders: [],
    loyaltyRules: [],
    workflows: [],
    scheduledJobs: [],
    messageLogs: [],
    campaigns: [],
    globalTemplates: [],
    auditLogs: [],
  };
}

export function loadDb(): PerkoffDatabase {
  if (memoryDb) return memoryDb;
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      memoryDb = JSON.parse(raw) as PerkoffDatabase;
      return memoryDb;
    }
  } catch {
    // Fall back to clean empty database
  }
  memoryDb = createEmptyDatabase();
  saveDb(memoryDb);
  return memoryDb;
}

export function saveDb(db: PerkoffDatabase): void {
  memoryDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Graceful no-op on read-only serverless file systems
  }
}

export function resetDbToEmpty(): void {
  memoryDb = createEmptyDatabase();
  saveDb(memoryDb);
}

export function computeSegment(
  visits: number,
  spent: number,
  lastVisitIso?: string
): CustomerSegment {
  if (visits <= 0) return "new";
  if (lastVisitIso) {
    const daysSince = (Date.now() - new Date(lastVisitIso).getTime()) / 86400_000;
    if (daysSince >= 15) return "inactive";
  }
  if (visits >= 5 || spent >= 3000) return "vip";
  if (visits >= 3) return "loyal";
  if (visits >= 2) return "returning";
  return "first_time";
}

export function getPlanDefaults(plan: SubscriptionPlan) {
  switch (plan) {
    case "starter":
      return { limit: 500, fee: 999 };
    case "growth":
      return { limit: 2000, fee: 2499 };
    case "business":
      return { limit: 5000, fee: 4999 };
    case "enterprise":
      return { limit: 25000, fee: 9999 };
  }
}

export function createTenantAccount(input: {
  name: string;
  ownerName: string;
  ownerEmail: string;
  phone?: string;
  city?: string;
  subscriptionPlan?: SubscriptionPlan;
  actorEmail?: string;
}): { tenant: Tenant; alreadyExists: boolean } {
  const db = loadDb();
  const cleanEmail = input.ownerEmail.trim().toLowerCase();
  const existingByEmail = db.tenants.find(
    (t) => t.ownerEmail.toLowerCase() === cleanEmail
  );
  if (existingByEmail) {
    return { tenant: existingByEmail, alreadyExists: true };
  }

  const baseSlug = slugify(input.name) || `restaurant-${Date.now()}`;
  let slug = baseSlug;
  let counter = 2;
  while (db.tenants.some((t) => t.slug === slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const plan: SubscriptionPlan = input.subscriptionPlan || "growth";
  const { limit, fee } = getPlanDefaults(plan);
  const normalizedPhone = input.phone ? normalizePhone(input.phone) : "";

  const tenant: Tenant = {
    id: makeId("ten"),
    name: input.name.trim(),
    slug,
    ownerName: input.ownerName.trim(),
    ownerEmail: cleanEmail,
    phone: normalizedPhone,
    city: input.city?.trim() || "",
    status: "active",
    subscriptionPlan: plan,
    monthlyCustomerLimit: limit,
    whatsappConnected: Boolean(normalizedPhone),
    whatsappDisplayNumber: normalizedPhone || undefined,
    monthlyFeeInr: fee,
    createdAt: new Date().toISOString(),
  };

  const mainBranch: Branch = {
    id: makeId("br"),
    tenantId: tenant.id,
    name: "Main Branch",
    code: "MAIN-01",
    address: tenant.city,
    city: tenant.city,
    isActive: true,
  };

  const mainQr: QrCodeRecord = {
    id: makeId("qr"),
    tenantId: tenant.id,
    branchId: mainBranch.id,
    branchName: mainBranch.name,
    label: "Billing Counter QR",
    placementType: "counter",
    code: `${slug.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6)}-CTR-01`,
    scansCount: 0,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  const welcomeCoupon: CouponDefinition = {
    id: makeId("cpn"),
    tenantId: tenant.id,
    name: "Welcome 10% Off",
    codePrefix: "WELCOME",
    category: "welcome",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 199,
    maxDiscountAmount: 150,
    validityHours: 24,
    maxRedemptionsPerCustomer: 1,
    applicableBranches: [],
    combinable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  const returnCoupon: CouponDefinition = {
    id: makeId("cpn"),
    tenantId: tenant.id,
    name: "2nd Visit Reward",
    codePrefix: "RETURN",
    category: "loyalty",
    discountType: "free_item",
    discountValue: 150,
    freeItemName: "House Beverage",
    minOrderValue: 299,
    validityHours: 96,
    maxRedemptionsPerCustomer: 1,
    applicableBranches: [],
    combinable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  db.tenants.unshift(tenant);
  db.branches.push(mainBranch);
  db.qrCodes.push(mainQr);
  db.coupons.push(welcomeCoupon, returnCoupon);
  db.loyaltyRules.push(
    {
      id: makeId("loy"),
      tenantId: tenant.id,
      name: "Welcome Reward",
      triggerType: "registration",
      thresholdValue: 1,
      couponId: welcomeCoupon.id,
      rewardSummary: "10% off on first order",
      isActive: true,
    },
    {
      id: makeId("loy"),
      tenantId: tenant.id,
      name: "Second Visit Reward",
      triggerType: "visit_milestone",
      thresholdValue: 1,
      couponId: returnCoupon.id,
      rewardSummary: "Free House Beverage on 2nd visit",
      isActive: true,
    }
  );
  db.workflows.push({
    id: makeId("wf"),
    tenantId: tenant.id,
    name: "5-Hour Post-Visit Offer",
    triggerEvent: "post_visit_delay",
    delayHours: 5,
    templateName: "post_visit_return_offer",
    messageTemplate:
      "Thank you for visiting {{restaurant}}, {{name}}! Here is a special offer for your next visit: {{code}}.",
    couponId: returnCoupon.id,
    isActive: true,
  });
  db.auditLogs.unshift({
    id: makeId("aud"),
    tenantId: tenant.id,
    actorEmail: input.actorEmail || cleanEmail,
    action: "TENANT_CREATED",
    entityType: "tenant",
    entityId: tenant.id,
    detail: `Created ${tenant.name} (${tenant.slug}) on ${plan} plan`,
    createdAt: new Date().toISOString(),
  });

  saveDb(db);
  return { tenant, alreadyExists: false };
}

export function registerCustomerForTenant(input: {
  tenantSlug: string;
  fullName: string;
  phone: string;
  dateOfBirth?: string;
  email?: string;
  qrCode?: string;
  privacyAccepted: boolean;
  whatsappOptIn: boolean;
}) {
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === input.tenantSlug);
  if (!tenant) {
    return { error: "Restaurant not found.", status: 404 as const };
  }
  if (tenant.status !== "active") {
    return {
      error: "This restaurant's loyalty portal is currently paused.",
      status: 403 as const,
    };
  }
  if (!input.privacyAccepted) {
    return {
      error: "Please accept the privacy notice and registration terms.",
      status: 400 as const,
    };
  }

  const normalizedPhone = normalizePhone(input.phone);
  if (normalizedPhone.length < 10) {
    return { error: "Please enter a valid mobile number.", status: 400 as const };
  }

  const matchedQr = input.qrCode
    ? db.qrCodes.find((q) => q.tenantId === tenant.id && q.code === input.qrCode)
    : db.qrCodes.find((q) => q.tenantId === tenant.id);
  if (matchedQr) {
    matchedQr.scansCount += 1;
  }

  // Duplicate check within tenant_id ONLY
  const existingCustomer = db.customers.find(
    (c) => c.tenantId === tenant.id && c.phone === normalizedPhone
  );

  if (existingCustomer) {
    const activeCoupon = db.customerCoupons.find(
      (cc) =>
        cc.tenantId === tenant.id &&
        cc.tenantCustomerId === existingCustomer.id &&
        cc.status === "active" &&
        new Date(cc.expiresAt).getTime() > Date.now()
    );
    saveDb(db);
    return {
      status: 200 as const,
      alreadyRegistered: true,
      tenantName: tenant.name,
      tenantSlug: tenant.slug,
      customer: existingCustomer,
      coupon: activeCoupon || null,
    };
  }

  const tenantCustomerCount = db.customers.filter(
    (c) => c.tenantId === tenant.id
  ).length;
  if (tenantCustomerCount >= tenant.monthlyCustomerLimit) {
    return {
      error:
        "This restaurant has reached its monthly registration allowance. Please contact staff.",
      status: 429 as const,
    };
  }

  const now = new Date().toISOString();
  const newCustomer: TenantCustomer = {
    id: makeId("cust"),
    tenantId: tenant.id,
    fullName: input.fullName.trim(),
    phone: normalizedPhone,
    email: input.email?.trim() || undefined,
    dateOfBirth: input.dateOfBirth || undefined,
    segment: "new",
    totalVisits: 0,
    totalSpent: 0,
    couponsReceived: 1,
    couponsRedeemed: 0,
    registeredAt: now,
    qrCodeId: matchedQr?.id,
    privacyAccepted: true,
    whatsappOptIn: Boolean(input.whatsappOptIn),
    consentTimestamp: now,
    consentTextVersion: "v1.0-dpdp-2025",
  };

  const welcomeRule =
    db.coupons.find(
      (c) => c.tenantId === tenant.id && c.category === "welcome" && c.isActive
    ) || db.coupons.find((c) => c.tenantId === tenant.id && c.isActive);

  let issuedCoupon: CustomerCoupon | null = null;

  if (welcomeRule) {
    const code = generateCouponCode(welcomeRule.codePrefix);
    issuedCoupon = {
      id: makeId("cc"),
      tenantId: tenant.id,
      couponId: welcomeRule.id,
      couponName: welcomeRule.name,
      tenantCustomerId: newCustomer.id,
      customerName: newCustomer.fullName,
      customerPhone: newCustomer.phone,
      code,
      discountSummary: formatDiscountSummary(welcomeRule),
      discountType: welcomeRule.discountType,
      discountValue: welcomeRule.discountValue,
      minOrderValue: welcomeRule.minOrderValue,
      maxDiscountAmount: welcomeRule.maxDiscountAmount,
      freeItemName: welcomeRule.freeItemName,
      status: "active",
      issuedAt: now,
      expiresAt: hoursFromNow(welcomeRule.validityHours),
    };
    db.customerCoupons.unshift(issuedCoupon);
  }

  db.customers.unshift(newCustomer);

  if (newCustomer.whatsappOptIn && tenant.whatsappConnected) {
    if (issuedCoupon) {
      db.messageLogs.unshift({
        id: makeId("msg"),
        tenantId: tenant.id,
        tenantCustomerId: newCustomer.id,
        customerName: newCustomer.fullName,
        providerMessageId: `wamid.${crypto.randomBytes(6).toString("hex")}`,
        templateName: "welcome_coupon_v1",
        recipientPhone: newCustomer.phone,
        messagePreview: `Hi ${newCustomer.fullName}! Welcome to ${tenant.name}. Your code ${issuedCoupon.code} (${issuedCoupon.discountSummary}) is active.`,
        status: "delivered",
        createdAt: now,
      });
    }

    const followUpWorkflow = db.workflows.find(
      (w) =>
        w.tenantId === tenant.id &&
        w.triggerEvent === "post_visit_delay" &&
        w.isActive
    );
    if (followUpWorkflow) {
      const nextCode = generateCouponCode("RETURN");
      db.scheduledJobs.unshift({
        id: makeId("job"),
        tenantId: tenant.id,
        tenantCustomerId: newCustomer.id,
        customerName: newCustomer.fullName,
        recipientPhone: newCustomer.phone,
        workflowId: followUpWorkflow.id,
        jobType: `${followUpWorkflow.delayHours}-hour follow-up`,
        messagePreview: followUpWorkflow.messageTemplate
          .replace(/\{\{name\}\}/g, newCustomer.fullName.split(" ")[0])
          .replace(/\{\{restaurant\}\}/g, tenant.name)
          .replace(/\{\{code\}\}/g, nextCode),
        couponCode: nextCode,
        status: "queued",
        runAt: hoursFromNow(followUpWorkflow.delayHours),
        createdAt: now,
      });
    }
  }

  saveDb(db);
  return {
    status: 201 as const,
    alreadyRegistered: false,
    tenantName: tenant.name,
    tenantSlug: tenant.slug,
    customer: newCustomer,
    coupon: issuedCoupon,
  };
}

export function validateCouponForTenant(input: {
  tenantSlug: string;
  couponCode: string;
  orderAmount: number;
  branchId?: string;
}) {
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === input.tenantSlug);
  if (!tenant) {
    return { valid: false as const, error: "Restaurant not found." };
  }

  const cleanCode = input.couponCode.trim().toUpperCase();
  const instance = db.customerCoupons.find(
    (cc) => cc.tenantId === tenant.id && cc.code.toUpperCase() === cleanCode
  );
  if (!instance) {
    return {
      valid: false as const,
      error: "Coupon code not found for this restaurant.",
    };
  }
  if (instance.status === "redeemed") {
    return { valid: false as const, error: "This coupon has already been redeemed." };
  }
  if (instance.status === "cancelled") {
    return { valid: false as const, error: "This coupon was cancelled." };
  }
  if (
    instance.status === "expired" ||
    new Date(instance.expiresAt).getTime() <= Date.now()
  ) {
    return { valid: false as const, error: "This coupon has expired." };
  }

  const def = db.coupons.find((c) => c.id === instance.couponId);
  if (def && !def.isActive) {
    return { valid: false as const, error: "This offer campaign is paused." };
  }
  if (
    def &&
    def.applicableBranches.length > 0 &&
    input.branchId &&
    !def.applicableBranches.includes(input.branchId)
  ) {
    return {
      valid: false as const,
      error: "This coupon is not valid at the selected branch.",
    };
  }

  if (input.orderAmount < instance.minOrderValue) {
    return {
      valid: false as const,
      error: `Minimum order value is ₹${instance.minOrderValue}.`,
    };
  }

  let discountAmount = 0;
  if (instance.discountType === "percentage") {
    discountAmount = Math.round((input.orderAmount * instance.discountValue) / 100);
    if (instance.maxDiscountAmount) {
      discountAmount = Math.min(discountAmount, instance.maxDiscountAmount);
    }
  } else {
    discountAmount = Math.min(instance.discountValue, input.orderAmount);
  }

  const customer = db.customers.find((c) => c.id === instance.tenantCustomerId);

  return {
    valid: true as const,
    tenant,
    coupon: instance,
    customer: customer || null,
    discountAmount,
    finalAmount: Math.max(0, input.orderAmount - discountAmount),
  };
}

export function redeemCouponAtomic(input: {
  tenantSlug: string;
  couponCode?: string;
  customerPhone?: string;
  orderAmount: number;
  branchId?: string;
  cashierName: string;
  orderReference?: string;
}) {
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === input.tenantSlug);
  if (!tenant) {
    return { ok: false as const, status: 404, error: "Restaurant not found." };
  }
  if (tenant.status !== "active") {
    return {
      ok: false as const,
      status: 403,
      error: "Restaurant account is suspended or inactive.",
    };
  }

  const now = new Date().toISOString();
  const branch =
    db.branches.find((b) => b.id === input.branchId && b.tenantId === tenant.id) ||
    db.branches.find((b) => b.tenantId === tenant.id);

  if (input.couponCode && input.couponCode.trim()) {
    const lockKey = `${tenant.id}:${input.couponCode.trim().toUpperCase()}`;
    if (redemptionLocks.has(lockKey)) {
      return {
        ok: false as const,
        status: 409,
        error: "Concurrent redemption in progress. Please wait a second.",
      };
    }

    redemptionLocks.add(lockKey);
    try {
      const check = validateCouponForTenant({
        tenantSlug: input.tenantSlug,
        couponCode: input.couponCode,
        orderAmount: input.orderAmount,
        branchId: branch?.id,
      });

      if (!check.valid) {
        return { ok: false as const, status: 400, error: check.error };
      }

      const { coupon, customer, discountAmount, finalAmount } = check;
      coupon.status = "redeemed";
      coupon.redeemedAt = now;

      const order: OrderRecord = {
        id: makeId("ord"),
        tenantId: tenant.id,
        branchId: branch?.id,
        branchName: branch?.name || "Main Branch",
        tenantCustomerId: coupon.tenantCustomerId,
        customerName: coupon.customerName,
        orderReference: input.orderReference?.trim() || undefined,
        orderAmount: input.orderAmount,
        discountAmount,
        finalAmount,
        couponCode: coupon.code,
        cashierName: input.cashierName.trim() || "Staff",
        createdAt: now,
      };
      db.orders.unshift(order);

      let unlockedReward: CustomerCoupon | null = null;
      if (customer) {
        customer.totalVisits += 1;
        customer.totalSpent += finalAmount;
        customer.couponsRedeemed += 1;
        customer.lastVisitAt = now;
        customer.segment = computeSegment(
          customer.totalVisits,
          customer.totalSpent,
          now
        );

        db.scheduledJobs.forEach((job) => {
          if (
            job.tenantId === tenant.id &&
            job.tenantCustomerId === customer.id &&
            job.status === "queued" &&
            job.jobType.includes("follow-up")
          ) {
            job.status = "cancelled";
          }
        });

        const matchingRule = db.loyaltyRules.find(
          (r) =>
            r.tenantId === tenant.id &&
            r.isActive &&
            r.triggerType === "visit_milestone" &&
            r.thresholdValue === customer.totalVisits
        );
        if (matchingRule) {
          const def = db.coupons.find((c) => c.id === matchingRule.couponId);
          if (def) {
            const rewardCode = generateCouponCode(def.codePrefix);
            unlockedReward = {
              id: makeId("cc"),
              tenantId: tenant.id,
              couponId: def.id,
              couponName: def.name,
              tenantCustomerId: customer.id,
              customerName: customer.fullName,
              customerPhone: customer.phone,
              code: rewardCode,
              discountSummary: formatDiscountSummary(def),
              discountType: def.discountType,
              discountValue: def.discountValue,
              minOrderValue: def.minOrderValue,
              maxDiscountAmount: def.maxDiscountAmount,
              freeItemName: def.freeItemName,
              status: "active",
              issuedAt: now,
              expiresAt: hoursFromNow(def.validityHours),
            };
            db.customerCoupons.unshift(unlockedReward);
            customer.couponsReceived += 1;

            if (customer.whatsappOptIn && tenant.whatsappConnected) {
              db.scheduledJobs.unshift({
                id: makeId("job"),
                tenantId: tenant.id,
                tenantCustomerId: customer.id,
                customerName: customer.fullName,
                recipientPhone: customer.phone,
                jobType: `Visit #${customer.totalVisits} loyalty reward`,
                messagePreview: `Hey ${customer.fullName.split(" ")[0]}! Thanks for visit #${customer.totalVisits} at ${tenant.name}. Unlocked ${unlockedReward.discountSummary}: ${rewardCode}`,
                couponCode: rewardCode,
                status: "queued",
                runAt: hoursFromNow(5),
                createdAt: now,
              });
            }
          }
        }
      }

      db.auditLogs.unshift({
        id: makeId("aud"),
        tenantId: tenant.id,
        actorEmail: input.cashierName || "Staff",
        action: "COUPON_REDEEMED",
        entityType: "customer_coupon",
        entityId: coupon.id,
        detail: `Redeemed ${coupon.code} on ₹${input.orderAmount} order (₹${discountAmount} off)`,
        createdAt: now,
      });

      saveDb(db);
      return {
        ok: true as const,
        status: 200,
        order,
        customer: customer || null,
        unlockedReward,
      };
    } finally {
      redemptionLocks.delete(lockKey);
    }
  }

  if (input.customerPhone) {
    const phone = normalizePhone(input.customerPhone);
    const customer = db.customers.find(
      (c) => c.tenantId === tenant.id && c.phone === phone
    );
    if (!customer) {
      return {
        ok: false as const,
        status: 404,
        error: "Customer not found. Ask them to scan the QR first.",
      };
    }
    const order: OrderRecord = {
      id: makeId("ord"),
      tenantId: tenant.id,
      branchId: branch?.id,
      branchName: branch?.name || "Main Branch",
      tenantCustomerId: customer.id,
      customerName: customer.fullName,
      orderReference: input.orderReference?.trim() || undefined,
      orderAmount: input.orderAmount,
      discountAmount: 0,
      finalAmount: input.orderAmount,
      cashierName: input.cashierName.trim() || "Staff",
      createdAt: now,
    };
    db.orders.unshift(order);
    customer.totalVisits += 1;
    customer.totalSpent += input.orderAmount;
    customer.lastVisitAt = now;
    customer.segment = computeSegment(
      customer.totalVisits,
      customer.totalSpent,
      now
    );
    saveDb(db);
    return { ok: true as const, status: 200, order, customer, unlockedReward: null };
  }

  return {
    ok: false as const,
    status: 400,
    error: "Provide either a coupon code or a registered mobile number.",
  };
}

export function processScheduledJobsForTenant(
  tenantId: string,
  forceRunAllQueued = false
) {
  const db = loadDb();
  const nowMs = Date.now();
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) return { processed: 0 };

  let processed = 0;
  for (const job of db.scheduledJobs) {
    if (job.tenantId !== tenantId || job.status !== "queued") continue;
    if (!forceRunAllQueued && new Date(job.runAt).getTime() > nowMs) continue;

    const customer = db.customers.find((c) => c.id === job.tenantCustomerId);
    if (!customer || !customer.whatsappOptIn || customer.withdrawnAt) {
      job.status = "cancelled";
      continue;
    }

    if (
      job.couponCode &&
      !db.customerCoupons.some(
        (cc) => cc.tenantId === tenantId && cc.code === job.couponCode
      )
    ) {
      const returnDef =
        db.coupons.find(
          (c) => c.tenantId === tenantId && c.category === "loyalty" && c.isActive
        ) || db.coupons.find((c) => c.tenantId === tenantId && c.isActive);
      if (returnDef) {
        db.customerCoupons.unshift({
          id: makeId("cc"),
          tenantId,
          couponId: returnDef.id,
          couponName: returnDef.name,
          tenantCustomerId: customer.id,
          customerName: customer.fullName,
          customerPhone: customer.phone,
          code: job.couponCode,
          discountSummary: formatDiscountSummary(returnDef),
          discountType: returnDef.discountType,
          discountValue: returnDef.discountValue,
          minOrderValue: returnDef.minOrderValue,
          maxDiscountAmount: returnDef.maxDiscountAmount,
          freeItemName: returnDef.freeItemName,
          status: "active",
          issuedAt: new Date().toISOString(),
          expiresAt: hoursFromNow(returnDef.validityHours),
        });
        customer.couponsReceived += 1;
      }
    }

    job.status = "completed";
    processed += 1;

    db.messageLogs.unshift({
      id: makeId("msg"),
      tenantId,
      tenantCustomerId: customer.id,
      customerName: customer.fullName,
      providerMessageId: `wamid.${crypto.randomBytes(6).toString("hex")}`,
      templateName: "automated_whatsapp_journey",
      recipientPhone: job.recipientPhone,
      messagePreview: job.messagePreview,
      status: "delivered",
      createdAt: new Date().toISOString(),
    });
  }

  saveDb(db);
  return { processed };
}

export function getTenantDashboardPayload(slug: string) {
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === slug);
  if (!tenant) return null;

  const customers = db.customers.filter((c) => c.tenantId === tenant.id);
  const branches = db.branches.filter((b) => b.tenantId === tenant.id);
  const qrCodes = db.qrCodes.filter((q) => q.tenantId === tenant.id);
  const coupons = db.coupons.filter((c) => c.tenantId === tenant.id);
  const customerCoupons = db.customerCoupons.filter(
    (cc) => cc.tenantId === tenant.id
  );
  const orders = db.orders.filter((o) => o.tenantId === tenant.id);
  const loyaltyRules = db.loyaltyRules.filter((r) => r.tenantId === tenant.id);
  const workflows = db.workflows.filter((w) => w.tenantId === tenant.id);
  const scheduledJobs = db.scheduledJobs.filter((j) => j.tenantId === tenant.id);
  const messageLogs = db.messageLogs.filter((m) => m.tenantId === tenant.id);
  const campaigns = db.campaigns.filter((c) => c.tenantId === tenant.id);

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const newCustomersToday = customers.filter((c) =>
    c.registeredAt.startsWith(todayPrefix)
  ).length;
  const returningCustomers = customers.filter((c) => c.totalVisits >= 2).length;
  const totalCouponsGenerated = customerCoupons.length;
  const totalCouponsRedeemed = customerCoupons.filter(
    (c) => c.status === "redeemed"
  ).length;
  const couponRedemptionRate =
    totalCouponsGenerated > 0
      ? Math.round((totalCouponsRedeemed / totalCouponsGenerated) * 100)
      : 0;
  const messagesSent = messageLogs.filter((m) => m.status !== "failed").length;
  const totalVisits = customers.reduce((sum, c) => sum + c.totalVisits, 0);
  const attributedRevenue = orders.reduce((sum, o) => sum + o.finalAmount, 0);
  const campaignConversions = campaigns.reduce(
    (sum, c) => sum + c.conversionsCount,
    0
  );
  const campaignConversionRate =
    messagesSent > 0
      ? Math.min(
          100,
          Math.round(((totalCouponsRedeemed + campaignConversions) / messagesSent) * 100)
        )
      : 0;

  return {
    tenant,
    kpis: {
      totalCustomers: customers.length,
      newCustomersToday,
      returningCustomers,
      totalCouponsGenerated,
      totalCouponsRedeemed,
      couponRedemptionRate,
      messagesSent,
      campaignConversionRate,
      totalVisits,
      attributedRevenue,
    },
    customers,
    branches,
    qrCodes,
    coupons,
    customerCoupons,
    orders,
    loyaltyRules,
    workflows,
    scheduledJobs,
    messageLogs,
    campaigns,
  };
}

export function getSuperAdminSummary() {
  const db = loadDb();
  const activeRestaurants = db.tenants.filter((t) => t.status === "active").length;
  const inactiveRestaurants = db.tenants.length - activeRestaurants;
  const totalCustomers = db.customers.length;
  const totalCouponsGenerated = db.customerCoupons.length;
  const totalCouponsRedeemed = db.customerCoupons.filter(
    (c) => c.status === "redeemed"
  ).length;
  const messagesDelivered = db.messageLogs.filter(
    (m) => m.status === "delivered" || m.status === "read" || m.status === "sent"
  ).length;
  const messagesFailed = db.messageLogs.filter((m) => m.status === "failed").length;
  const mrrInr = db.tenants
    .filter((t) => t.status === "active")
    .reduce((sum, t) => sum + t.monthlyFeeInr, 0);

  const tenantsWithStats = db.tenants.map((t) => ({
    ...t,
    customerCount: db.customers.filter((c) => c.tenantId === t.id).length,
    messagesCount: db.messageLogs.filter((m) => m.tenantId === t.id).length,
    redeemedCount: db.customerCoupons.filter(
      (c) => c.tenantId === t.id && c.status === "redeemed"
    ).length,
    revenueInr: db.orders
      .filter((o) => o.tenantId === t.id)
      .reduce((sum, o) => sum + o.finalAmount, 0),
  }));

  return {
    kpis: {
      totalRestaurants: db.tenants.length,
      activeRestaurants,
      inactiveRestaurants,
      totalCustomers,
      totalCouponsGenerated,
      totalCouponsRedeemed,
      messagesDelivered,
      messagesFailed,
      mrrInr,
    },
    tenants: tenantsWithStats,
    globalTemplates: db.globalTemplates,
    recentMessages: db.messageLogs.slice(0, 20),
    auditLogs: db.auditLogs.slice(0, 25),
  };
}

export function updateTenantAccount(
  slug: string,
  updates: Partial<{
    status: TenantStatus;
    subscriptionPlan: SubscriptionPlan;
    monthlyCustomerLimit: number;
    whatsappConnected: boolean;
    whatsappDisplayNumber: string;
    whatsappPhoneNumberId: string;
  }>,
  actorEmail = SUPER_ADMIN_EMAIL
) {
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === slug);
  if (!tenant) return null;

  if (updates.status) tenant.status = updates.status;
  if (updates.subscriptionPlan) {
    tenant.subscriptionPlan = updates.subscriptionPlan;
    const defaults = getPlanDefaults(updates.subscriptionPlan);
    tenant.monthlyFeeInr = defaults.fee;
    if (!updates.monthlyCustomerLimit) {
      tenant.monthlyCustomerLimit = defaults.limit;
    }
  }
  if (typeof updates.monthlyCustomerLimit === "number") {
    tenant.monthlyCustomerLimit = updates.monthlyCustomerLimit;
  }
  if (typeof updates.whatsappConnected === "boolean") {
    tenant.whatsappConnected = updates.whatsappConnected;
  }
  if (updates.whatsappDisplayNumber !== undefined) {
    tenant.whatsappDisplayNumber = updates.whatsappDisplayNumber;
  }
  if (updates.whatsappPhoneNumberId !== undefined) {
    tenant.whatsappPhoneNumberId = updates.whatsappPhoneNumberId;
  }

  db.auditLogs.unshift({
    id: makeId("aud"),
    tenantId: tenant.id,
    actorEmail,
    action: "TENANT_UPDATED",
    entityType: "tenant",
    entityId: tenant.id,
    detail: `Updated ${tenant.name}: status=${tenant.status}, plan=${tenant.subscriptionPlan}`,
    createdAt: new Date().toISOString(),
  });

  saveDb(db);
  return tenant;
}

export function deleteTenantAccount(slug: string, actorEmail = SUPER_ADMIN_EMAIL) {
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === slug);
  if (!tenant) return false;

  db.tenants = db.tenants.filter((t) => t.id !== tenant.id);
  db.branches = db.branches.filter((b) => b.tenantId !== tenant.id);
  db.qrCodes = db.qrCodes.filter((q) => q.tenantId !== tenant.id);
  db.customers = db.customers.filter((c) => c.tenantId !== tenant.id);
  db.coupons = db.coupons.filter((c) => c.tenantId !== tenant.id);
  db.customerCoupons = db.customerCoupons.filter((cc) => cc.tenantId !== tenant.id);
  db.orders = db.orders.filter((o) => o.tenantId !== tenant.id);
  db.loyaltyRules = db.loyaltyRules.filter((r) => r.tenantId !== tenant.id);
  db.workflows = db.workflows.filter((w) => w.tenantId !== tenant.id);
  db.scheduledJobs = db.scheduledJobs.filter((j) => j.tenantId !== tenant.id);
  db.messageLogs = db.messageLogs.filter((m) => m.tenantId !== tenant.id);
  db.campaigns = db.campaigns.filter((c) => c.tenantId !== tenant.id);

  db.auditLogs.unshift({
    id: makeId("aud"),
    actorEmail,
    action: "TENANT_DELETED",
    entityType: "tenant",
    entityId: tenant.id,
    detail: `Deleted restaurant ${tenant.name} (${tenant.slug})`,
    createdAt: new Date().toISOString(),
  });

  saveDb(db);
  return true;
}

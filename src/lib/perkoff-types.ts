export type UserRole = "super_admin" | "restaurant_admin" | "staff";

export type SubscriptionPlan = "starter" | "growth" | "business" | "enterprise";
export type TenantStatus = "active" | "suspended" | "inactive";
export type CustomerSegment =
  | "new"
  | "first_time"
  | "returning"
  | "loyal"
  | "vip"
  | "inactive";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  phone: string;
  city: string;
  status: TenantStatus;
  subscriptionPlan: SubscriptionPlan;
  monthlyCustomerLimit: number;
  whatsappPhoneNumberId?: string;
  whatsappDisplayNumber?: string;
  whatsappConnected: boolean;
  monthlyFeeInr: number;
  createdAt: string;
}

export interface Branch {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  address: string;
  city: string;
  isActive: boolean;
}

export interface QrCodeRecord {
  id: string;
  tenantId: string;
  branchId?: string;
  branchName: string;
  label: string;
  placementType: "restaurant" | "branch" | "table" | "counter";
  code: string;
  scansCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface TenantCustomer {
  id: string;
  tenantId: string;
  fullName: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  segment: CustomerSegment;
  totalVisits: number;
  totalSpent: number;
  couponsReceived: number;
  couponsRedeemed: number;
  lastVisitAt?: string;
  registeredAt: string;
  qrCodeId?: string;
  privacyAccepted: boolean;
  whatsappOptIn: boolean;
  consentTimestamp: string;
  consentTextVersion: string;
  withdrawnAt?: string;
}

export type CouponCategory =
  | "welcome"
  | "percentage"
  | "flat"
  | "free_item"
  | "bogo"
  | "min_order"
  | "birthday"
  | "loyalty"
  | "friends";

export type DiscountType = "percentage" | "flat" | "free_item" | "bogo";

export interface CouponDefinition {
  id: string;
  tenantId: string;
  name: string;
  codePrefix: string;
  category: CouponCategory;
  discountType: DiscountType;
  discountValue: number;
  freeItemName?: string;
  minOrderValue: number;
  maxDiscountAmount?: number;
  validityHours: number;
  maxTotalRedemptions?: number;
  maxRedemptionsPerCustomer: number;
  applicableBranches: string[]; // empty = all branches
  combinable: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CustomerCoupon {
  id: string;
  tenantId: string;
  couponId: string;
  couponName: string;
  tenantCustomerId: string;
  customerName: string;
  customerPhone: string;
  code: string;
  discountSummary: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscountAmount?: number;
  freeItemName?: string;
  status: "active" | "redeemed" | "expired" | "cancelled";
  issuedAt: string;
  expiresAt: string;
  redeemedAt?: string;
}

export interface OrderRecord {
  id: string;
  tenantId: string;
  branchId?: string;
  branchName: string;
  tenantCustomerId: string;
  customerName: string;
  orderReference?: string;
  orderAmount: number;
  discountAmount: number;
  finalAmount: number;
  couponCode?: string;
  cashierName: string;
  createdAt: string;
}

export interface LoyaltyRule {
  id: string;
  tenantId: string;
  name: string;
  triggerType: "registration" | "visit_milestone" | "spend_milestone" | "birthday";
  thresholdValue: number;
  couponId: string;
  rewardSummary: string;
  isActive: boolean;
}

export interface AutomationWorkflow {
  id: string;
  tenantId: string;
  name: string;
  triggerEvent:
    | "registration"
    | "post_visit_delay"
    | "coupon_expiring"
    | "first_redemption"
    | "visit_milestone"
    | "inactive_days"
    | "birthday";
  delayHours: number;
  templateName: string;
  messageTemplate: string;
  couponId?: string;
  isActive: boolean;
}

export interface ScheduledJob {
  id: string;
  tenantId: string;
  tenantCustomerId: string;
  customerName: string;
  recipientPhone: string;
  workflowId?: string;
  jobType: string;
  messagePreview: string;
  couponCode?: string;
  status: "queued" | "completed" | "cancelled" | "failed";
  runAt: string;
  createdAt: string;
}

export interface MessageLog {
  id: string;
  tenantId: string;
  tenantCustomerId?: string;
  customerName?: string;
  providerMessageId: string;
  templateName: string;
  recipientPhone: string;
  messagePreview: string;
  status: "queued" | "sent" | "delivered" | "read" | "failed";
  errorReason?: string;
  createdAt: string;
}

export interface CampaignRecord {
  id: string;
  tenantId: string;
  name: string;
  targetSegment: CustomerSegment | "all" | "birthday";
  templateName: string;
  messageBody: string;
  couponId?: string;
  status: "active" | "paused" | "completed" | "scheduled";
  sentCount: number;
  conversionsCount: number;
  attributedRevenue: number;
  createdAt: string;
}

export interface GlobalTemplate {
  id: string;
  name: string;
  category: "UTILITY" | "MARKETING";
  body: string;
  status: "approved" | "pending";
}

export interface AuditLog {
  id: string;
  tenantId?: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  detail: string;
  createdAt: string;
}

export interface PerkoffDatabase {
  tenants: Tenant[];
  branches: Branch[];
  qrCodes: QrCodeRecord[];
  customers: TenantCustomer[];
  coupons: CouponDefinition[];
  customerCoupons: CustomerCoupon[];
  orders: OrderRecord[];
  loyaltyRules: LoyaltyRule[];
  workflows: AutomationWorkflow[];
  scheduledJobs: ScheduledJob[];
  messageLogs: MessageLog[];
  campaigns: CampaignRecord[];
  globalTemplates: GlobalTemplate[];
  auditLogs: AuditLog[];
}

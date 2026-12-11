"use client";

import React from "react";
import Link from "next/link";
import {
  BarChart3,
  Users,
  Ticket,
  MessageCircle,
  QrCode,
  Receipt,
  Coffee,
  Plus,
  Play,
  Shield,
  LogOut,
  ExternalLink,
  Trash2,
  UserX,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useSupabaseUser } from "./useSupabaseUser";
import { QrCodeRenderer } from "./QrCodeRenderer";
import { CashierRedemptionWidget } from "./CashierRedemptionWidget";
import type {
  AutomationWorkflow,
  Branch,
  CampaignRecord,
  CouponCategory,
  CouponDefinition,
  CustomerCoupon,
  CustomerSegment,
  DiscountType,
  LoyaltyRule,
  MessageLog,
  OrderRecord,
  QrCodeRecord,
  ScheduledJob,
  Tenant,
  TenantCustomer,
} from "@/lib/perkoff-types";

interface DashboardData {
  tenant: Tenant;
  kpis: {
    totalCustomers: number;
    newCustomersToday: number;
    returningCustomers: number;
    totalCouponsGenerated: number;
    totalCouponsRedeemed: number;
    couponRedemptionRate: number;
    messagesSent: number;
    campaignConversionRate: number;
    totalVisits: number;
    attributedRevenue: number;
  };
  customers: TenantCustomer[];
  branches: Branch[];
  qrCodes: QrCodeRecord[];
  coupons: CouponDefinition[];
  customerCoupons: CustomerCoupon[];
  orders: OrderRecord[];
  loyaltyRules: LoyaltyRule[];
  workflows: AutomationWorkflow[];
  scheduledJobs: ScheduledJob[];
  messageLogs: MessageLog[];
  campaigns: CampaignRecord[];
}

type TabKey =
  | "overview"
  | "customers"
  | "coupons"
  | "whatsapp"
  | "qr"
  | "cashier";

export function RestaurantDashboardClient({ slug }: { slug: string }) {
  const { user, signOut } = useSupabaseUser();
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState<TabKey>("overview");
  const [toast, setToast] = React.useState<string | null>(null);

  // CRM filters
  const [segmentFilter, setSegmentFilter] = React.useState<CustomerSegment | "all">("all");
  const [customerSearch, setCustomerSearch] = React.useState("");

  // New Coupon Form
  const [cpnName, setCpnName] = React.useState("");
  const [cpnPrefix, setCpnPrefix] = React.useState("FEST");
  const [cpnCategory, setCpnCategory] = React.useState<CouponCategory>("percentage");
  const [cpnType, setCpnType] = React.useState<DiscountType>("percentage");
  const [cpnValue, setCpnValue] = React.useState("15");
  const [cpnMinOrder, setCpnMinOrder] = React.useState("299");
  const [cpnMaxCap, setCpnMaxCap] = React.useState("150");
  const [cpnValidity, setCpnValidity] = React.useState("96");

  // New Loyalty Rule
  const [ruleName, setRuleName] = React.useState("");
  const [ruleVisits, setRuleVisits] = React.useState("5");
  const [ruleSummary, setRuleSummary] = React.useState("");
  const [ruleCouponId, setRuleCouponId] = React.useState("");

  // New QR & Branch
  const [qrLabel, setQrLabel] = React.useState("");
  const [qrPlacement, setQrPlacement] = React.useState<
    "table" | "counter" | "branch" | "restaurant"
  >("table");
  const [qrBranchId, setQrBranchId] = React.useState("");
  const [branchName, setBranchName] = React.useState("");
  const [branchCity, setBranchCity] = React.useState("");

  // Campaign Broadcast
  const [cmpName, setCmpName] = React.useState("");
  const [cmpSegment, setCmpSegment] = React.useState<CustomerSegment | "all" | "birthday">("inactive");
  const [cmpMessage, setCmpMessage] = React.useState(
    "We miss you! Visit us this weekend and enjoy a special treat."
  );
  const [cmpCouponId, setCmpCouponId] = React.useState("");

  // WhatsApp Number Config
  const [waNumber, setWaNumber] = React.useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const fetchDashboard = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/restaurants/${encodeURIComponent(slug)}/dashboard`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setData(null);
        return;
      }
      const json: DashboardData = await res.json();
      setData(json);
      if (json.branches[0] && !qrBranchId) setQrBranchId(json.branches[0].id);
      if (json.coupons[0] && !ruleCouponId) setRuleCouponId(json.coupons[0].id);
      if (json.coupons[0] && !cmpCouponId) setCmpCouponId(json.coupons[0].id);
      setWaNumber(json.tenant.whatsappDisplayNumber || "");
    } finally {
      setLoading(false);
    }
  }, [slug, qrBranchId, ruleCouponId, cmpCouponId]);

  React.useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center p-8">
        <p className="font-heading font-semibold text-lg text-[#12244A]">
          Loading {slug} dashboard...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-8 text-center">
          <h1 className="font-heading font-bold text-2xl text-[#12244A]">
            Restaurant Not Found
          </h1>
          <p className="mt-2 text-sm text-[#42506E]">
            No restaurant tenant exists with slug <code>{slug}</code>.
          </p>
          <Link
            href="/restaurant"
            className="mt-6 inline-flex items-center justify-center rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold px-6 min-h-[44px]"
          >
            Choose a Restaurant
          </Link>
        </div>
      </div>
    );
  }

  const {
    tenant,
    kpis,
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
  } = data;

  const filteredCustomers = customers.filter((c) => {
    const matchesSegment = segmentFilter === "all" || c.segment === segmentFilter;
    const q = customerSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q);
    return matchesSegment && matchesQuery;
  });

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpnName.trim()) return;
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantSlug: slug,
        name: cpnName,
        codePrefix: cpnPrefix,
        category: cpnCategory,
        discountType: cpnType,
        discountValue: Number(cpnValue),
        minOrderValue: Number(cpnMinOrder),
        maxDiscountAmount: cpnMaxCap ? Number(cpnMaxCap) : undefined,
        validityHours: Number(cpnValidity),
      }),
    });
    if (res.ok) {
      setCpnName("");
      showToast("Coupon rule created!");
      fetchDashboard();
    }
  };

  const handleToggleCoupon = async (couponId: string, isActive: boolean) => {
    await fetch("/api/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ couponId, isActive: !isActive }),
    });
    fetchDashboard();
  };

  const handleCreateLoyaltyRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim() || !ruleSummary.trim()) return;
    const res = await fetch("/api/loyalty-rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantSlug: slug,
        name: ruleName,
        triggerType: "visit_milestone",
        thresholdValue: Number(ruleVisits),
        couponId: ruleCouponId,
        rewardSummary: ruleSummary,
      }),
    });
    if (res.ok) {
      setRuleName("");
      setRuleSummary("");
      showToast("Loyalty milestone added!");
      fetchDashboard();
    }
  };

  const handleCreateQr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrLabel.trim()) return;
    const res = await fetch("/api/qr-codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantSlug: slug,
        label: qrLabel,
        placementType: qrPlacement,
        branchId: qrBranchId,
      }),
    });
    if (res.ok) {
      setQrLabel("");
      showToast("QR code generated!");
      fetchDashboard();
    }
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim()) return;
    const res = await fetch("/api/branches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantSlug: slug,
        name: branchName,
        city: branchCity || tenant.city,
      }),
    });
    if (res.ok) {
      setBranchName("");
      setBranchCity("");
      showToast("Branch added!");
      fetchDashboard();
    }
  };

  const handleBroadcastCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmpName.trim() || !cmpMessage.trim()) return;
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantSlug: slug,
        name: cmpName,
        targetSegment: cmpSegment,
        messageBody: cmpMessage,
        couponId: cmpCouponId || undefined,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setCmpName("");
      showToast(`Campaign sent to ${json.recipientsCount} opted-in guest(s)!`);
      fetchDashboard();
    }
  };

  const handleProcessJobs = async () => {
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "process_jobs",
        tenantSlug: slug,
        forceRunAllQueued: true,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      showToast(`Processed ${json.processed} scheduled WhatsApp job(s)!`);
      fetchDashboard();
    }
  };

  const handleToggleWorkflow = async (workflowId: string, isActive: boolean) => {
    await fetch("/api/automations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workflowId, isActive: !isActive }),
    });
    fetchDashboard();
  };

  const handleSaveWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/restaurants/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        whatsappDisplayNumber: waNumber,
        whatsappConnected: Boolean(waNumber.trim()),
      }),
    });
    if (res.ok) {
      showToast("WhatsApp Business number updated!");
      fetchDashboard();
    }
  };

  const handleWithdrawConsent = async (cust: TenantCustomer) => {
    await fetch(`/api/customers/${cust.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId: tenant.id, whatsappOptIn: !cust.whatsappOptIn }),
    });
    showToast(
      cust.whatsappOptIn
        ? `Opted out ${cust.fullName} from WhatsApp promotions.`
        : `Re-enabled WhatsApp opt-in for ${cust.fullName}.`
    );
    fetchDashboard();
  };

  const handleDeleteCustomer = async (cust: TenantCustomer) => {
    await fetch(`/api/customers/${cust.id}?tenantId=${encodeURIComponent(tenant.id)}`, {
      method: "DELETE",
    });
    showToast(`Deleted ${cust.fullName} under DPDP erasure request.`);
    fetchDashboard();
  };

  const tabs: Array<{ id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "customers", label: `Customers (${customers.length})`, icon: Users },
    { id: "coupons", label: "Coupons & Loyalty", icon: Ticket },
    { id: "whatsapp", label: "WhatsApp & Campaigns", icon: MessageCircle },
    { id: "qr", label: "QR & Branches", icon: QrCode },
    { id: "cashier", label: "Cashier POS", icon: Receipt },
  ];

  return (
    <div className="min-h-screen bg-[#F1EFDF] text-[#12244A]">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 bg-[#F8F7EE]/95 backdrop-blur-md border-b border-[#D4D3C6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center"
              aria-label="Perkoff home"
            >
              <Coffee className="w-5 h-5" aria-hidden="true" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading font-bold text-lg sm:text-xl text-[#12244A]">
                  {tenant.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#2EAD6B]/15 text-[#196E42] text-xs font-bold uppercase">
                  {tenant.subscriptionPlan}
                </span>
              </div>
              <p className="text-xs text-[#42506E]">
                {tenant.city} • Isolated Tenant Portal •{" "}
                <Link
                  href={`/join/${tenant.slug}`}
                  target="_blank"
                  className="text-[#1A47AE] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  /join/{tenant.slug}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] px-4 min-h-[40px] text-xs font-heading font-semibold text-[#12244A]"
            >
              <Shield className="w-3.5 h-3.5 text-[#1A47AE]" aria-hidden="true" />
              Super Admin
            </Link>
            <Link
              href={`/staff?restaurant=${encodeURIComponent(tenant.slug)}`}
              className="inline-flex items-center gap-1.5 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] px-4 min-h-[40px] text-xs font-heading font-semibold text-[#12244A]"
            >
              <Receipt className="w-3.5 h-3.5 text-[#1A47AE]" aria-hidden="true" />
              Staff View
            </Link>
            {user && (
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-pill border border-[#D4D3C6] px-3.5 min-h-[40px] text-xs font-semibold text-[#12244A] hover:border-[#1A47AE]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Log out
              </button>
            )}
          </div>
        </div>

        {/* Tab Bar */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto pb-2.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 min-h-[40px] rounded-pill text-xs sm:text-sm font-heading font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[#1A47AE] text-[#F1EFDF]"
                    : "bg-[#E7E4D0]/70 text-[#42506E] hover:bg-[#E7E4D0] hover:text-[#12244A]"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#12244A] text-[#F1EFDF] px-5 py-3 shadow-phone text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
          {toast}
        </div>
      )}

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: "Total Customers", value: kpis.totalCustomers },
                { label: "New Today", value: kpis.newCustomersToday },
                { label: "Returning Guests", value: kpis.returningCustomers },
                { label: "Coupons Generated", value: kpis.totalCouponsGenerated },
                { label: "Coupons Redeemed", value: kpis.totalCouponsRedeemed },
                { label: "Redemption Rate", value: `${kpis.couponRedemptionRate}%` },
                { label: "WhatsApp Sent", value: kpis.messagesSent },
                { label: "Campaign Conversion", value: `${kpis.campaignConversionRate}%` },
                { label: "Verified Visits", value: kpis.totalVisits },
                { label: "Attributed Revenue", value: `₹${kpis.attributedRevenue}` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[20px] bg-[#F8F7EE] border border-[#D4D3C6] p-4 shadow-sm"
                >
                  <p className="text-xs font-semibold text-[#42506E]">{stat.label}</p>
                  <p className="mt-1.5 font-heading font-bold text-2xl text-[#12244A]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Visual Analytics Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6">
                <h2 className="font-heading font-bold text-lg text-[#12244A]">
                  Customer Retention Funnel
                </h2>
                <p className="text-xs text-[#42506E] mb-5">
                  Live segmentation across registered guests
                </p>
                <div className="space-y-3">
                  {(["new", "first_time", "returning", "loyal", "vip", "inactive"] as CustomerSegment[]).map(
                    (seg) => {
                      const count = customers.filter((c) => c.segment === seg).length;
                      const pct = customers.length
                        ? Math.round((count / customers.length) * 100)
                        : 0;
                      return (
                        <div key={seg} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="uppercase text-[#12244A]">{seg.replace("_", " ")}</span>
                            <span className="text-[#42506E]">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#E7E4D0] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1A47AE]"
                              style={{ width: `${Math.max(4, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6">
                <h2 className="font-heading font-bold text-lg text-[#12244A]">
                  Recent Verified Orders
                </h2>
                <p className="text-xs text-[#42506E] mb-4">
                  Purchases confirmed by cashiers with coupon attribution
                </p>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#6F7A9A]">No verified orders yet.</p>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto">
                    {orders.slice(0, 8).map((o) => (
                      <div
                        key={o.id}
                        className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#12244A]">{o.customerName}</p>
                          <p className="text-[#42506E]">
                            {o.branchName} • {o.couponCode ? `Code ${o.couponCode}` : "Walk-in"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-heading font-bold text-sm text-[#12244A]">
                            ₹{o.finalAmount}
                          </p>
                          {o.discountAmount > 0 && (
                            <p className="text-[#2EAD6B] font-semibold">
                              -₹{o.discountAmount} saved
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CUSTOMERS CRM */}
        {activeTab === "customers" && (
          <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-heading font-bold text-xl text-[#12244A]">
                  Customer CRM ({filteredCustomers.length})
                </h2>
                <p className="text-xs text-[#42506E]">
                  Tenant-isolated profiles with visit counts, spending, and DPDP consent controls
                </p>
              </div>
              <input
                type="search"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search name or mobile..."
                className="min-h-[42px] px-4 rounded-pill bg-[#F1EFDF] border border-[#D4D3C6] text-sm text-[#12244A] focus:border-[#1A47AE] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "new", "first_time", "returning", "loyal", "vip", "inactive"] as const).map(
                (seg) => (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => setSegmentFilter(seg)}
                    className={`px-3.5 py-1.5 rounded-pill text-xs font-semibold uppercase transition-colors ${
                      segmentFilter === seg
                        ? "bg-[#1A47AE] text-[#F1EFDF]"
                        : "bg-[#E7E4D0] text-[#12244A]"
                    }`}
                  >
                    {seg.replace("_", " ")}
                  </button>
                )
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#D4D3C6] text-[#42506E]">
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Segment</th>
                    <th className="py-3 pr-4">Visits</th>
                    <th className="py-3 pr-4">Total Spent</th>
                    <th className="py-3 pr-4">Coupons</th>
                    <th className="py-3 pr-4">WhatsApp Consent</th>
                    <th className="py-3 text-right">Privacy / DPDP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4D3C6]/60">
                  {filteredCustomers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-[#12244A]">{c.fullName}</p>
                        <p className="text-xs text-[#42506E]">
                          {c.phone} {c.dateOfBirth ? `• DOB ${c.dateOfBirth}` : ""}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#1A47AE]/10 text-[#1A47AE] text-xs font-bold uppercase">
                          {c.segment.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold">{c.totalVisits}</td>
                      <td className="py-3.5 pr-4 font-semibold">₹{c.totalSpent}</td>
                      <td className="py-3.5 pr-4">
                        {c.couponsRedeemed}/{c.couponsReceived} used
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            c.whatsappOptIn
                              ? "bg-[#25D366]/20 text-[#0F6E61]"
                              : "bg-[#E7E4D0] text-[#42506E]"
                          }`}
                        >
                          {c.whatsappOptIn ? "Opted In" : "Opted Out"}
                        </span>
                      </td>
                      <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleWithdrawConsent(c)}
                          title="Toggle WhatsApp Opt-Out"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-xs font-semibold text-[#12244A]"
                        >
                          <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                          {c.whatsappOptIn ? "Opt Out" : "Re-Opt In"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomer(c)}
                          title="Delete Customer Record (DPDP Erasure)"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill bg-[#C94A38]/15 hover:bg-[#C94A38]/25 text-xs font-semibold text-[#C94A38]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Erase
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: COUPONS & LOYALTY ENGINE */}
        {activeTab === "coupons" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create Coupon Form + List */}
            <div className="lg:col-span-7 space-y-6">
              <form
                onSubmit={handleCreateCoupon}
                className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-4"
              >
                <h2 className="font-heading font-bold text-lg text-[#12244A] flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#1A47AE]" aria-hidden="true" />
                  Create Coupon Rule
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input
                    type="text"
                    required
                    value={cpnName}
                    onChange={(e) => setCpnName(e.target.value)}
                    placeholder="Coupon name (e.g. Weekend 15% Off)"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                  <input
                    type="text"
                    required
                    value={cpnPrefix}
                    onChange={(e) => setCpnPrefix(e.target.value.toUpperCase())}
                    placeholder="Prefix (e.g. WKND)"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] font-mono"
                  />
                  <select
                    value={cpnCategory}
                    onChange={(e) => setCpnCategory(e.target.value as CouponCategory)}
                    className="min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  >
                    <option value="welcome">Welcome Coupon</option>
                    <option value="percentage">Percentage Discount</option>
                    <option value="flat">Flat Discount</option>
                    <option value="free_item">Free Item</option>
                    <option value="bogo">Buy One Get One</option>
                    <option value="birthday">Birthday Reward</option>
                    <option value="loyalty">Loyalty Reward</option>
                  </select>
                  <select
                    value={cpnType}
                    onChange={(e) => setCpnType(e.target.value as DiscountType)}
                    className="min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat ₹ Off</option>
                    <option value="free_item">Free Item</option>
                    <option value="bogo">BOGO</option>
                  </select>
                  <input
                    type="number"
                    value={cpnValue}
                    onChange={(e) => setCpnValue(e.target.value)}
                    placeholder="Discount value"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                  <input
                    type="number"
                    value={cpnMinOrder}
                    onChange={(e) => setCpnMinOrder(e.target.value)}
                    placeholder="Min order ₹"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                  <input
                    type="number"
                    value={cpnMaxCap}
                    onChange={(e) => setCpnMaxCap(e.target.value)}
                    placeholder="Max cap ₹"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                  <input
                    type="number"
                    value={cpnValidity}
                    onChange={(e) => setCpnValidity(e.target.value)}
                    placeholder="Validity (hours)"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-semibold text-sm px-6 min-h-[44px]"
                >
                  Save Coupon Rule
                </button>
              </form>

              <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3">
                <h3 className="font-heading font-bold text-lg text-[#12244A]">
                  Configured Coupon Rules ({coupons.length})
                </h3>
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-heading font-bold text-sm text-[#12244A]">
                        {c.name}{" "}
                        <span className="font-mono text-xs text-[#1A47AE]">
                          ({c.codePrefix}-XXXXX)
                        </span>
                      </p>
                      <p className="text-xs text-[#42506E] mt-0.5">
                        {c.discountType === "percentage"
                          ? `${c.discountValue}% off`
                          : c.discountType === "flat"
                          ? `₹${c.discountValue} off`
                          : c.freeItemName || "Free item"}{" "}
                        • Min ₹{c.minOrderValue} • Valid {c.validityHours}h
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleCoupon(c.id, c.isActive)}
                      className={`px-3 py-1.5 rounded-pill text-xs font-bold ${
                        c.isActive
                          ? "bg-[#2EAD6B]/20 text-[#196E42]"
                          : "bg-[#E7E4D0] text-[#42506E]"
                      }`}
                    >
                      {c.isActive ? "Active" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Loyalty Rules Engine + Issued Coupons */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-4">
                <h2 className="font-heading font-bold text-lg text-[#12244A] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#1A47AE]" aria-hidden="true" />
                  Loyalty Rules Engine
                </h2>
                <div className="space-y-2.5">
                  {loyaltyRules.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#12244A]">{r.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#1A47AE]/15 text-[#1A47AE] font-bold">
                          {r.triggerType.replace("_", " ")} ({r.thresholdValue})
                        </span>
                      </div>
                      <p className="mt-1 text-[#42506E]">{r.rewardSummary}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleCreateLoyaltyRule} className="pt-3 border-t border-[#D4D3C6] space-y-2.5">
                  <p className="text-xs font-bold uppercase text-[#42506E]">
                    Add Milestone Rule
                  </p>
                  <input
                    type="text"
                    required
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    placeholder="Rule name (e.g. 5th Visit Free Dessert)"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#F1EFDF] border border-[#D4D3C6] text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={1}
                      value={ruleVisits}
                      onChange={(e) => setRuleVisits(e.target.value)}
                      placeholder="Visit #"
                      className="min-h-[40px] px-3 rounded-xl bg-[#F1EFDF] border border-[#D4D3C6] text-xs"
                    />
                    <select
                      value={ruleCouponId}
                      onChange={(e) => setRuleCouponId(e.target.value)}
                      className="min-h-[40px] px-2 rounded-xl bg-[#F1EFDF] border border-[#D4D3C6] text-xs"
                    >
                      {coupons.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={ruleSummary}
                    onChange={(e) => setRuleSummary(e.target.value)}
                    placeholder="Reward summary"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#F1EFDF] border border-[#D4D3C6] text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold text-xs min-h-[40px]"
                  >
                    Add Loyalty Rule
                  </button>
                </form>
              </div>

              <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3">
                <h3 className="font-heading font-bold text-base text-[#12244A]">
                  Recent Issued Coupon Instances
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {customerCoupons.slice(0, 10).map((cc) => (
                    <div
                      key={cc.id}
                      className="rounded-xl bg-[#F1EFDF] border border-[#D4D3C6] p-3 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold text-[#1A47AE]">{cc.code}</p>
                        <p className="text-[#42506E]">
                          {cc.customerName} • {cc.discountSummary}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          cc.status === "active"
                            ? "bg-[#2EAD6B]/20 text-[#196E42]"
                            : cc.status === "redeemed"
                            ? "bg-[#1A47AE]/15 text-[#1A47AE]"
                            : "bg-[#E7E4D0] text-[#42506E]"
                        }`}
                      >
                        {cc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: WHATSAPP AUTOMATION & CAMPAIGNS */}
        {activeTab === "whatsapp" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-6">
              {/* WhatsApp Number Connection */}
              <form
                onSubmit={handleSaveWhatsApp}
                className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-heading font-bold text-lg text-[#12244A]">
                    Restaurant WhatsApp Business Number
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-[#25D366]/20 text-[#0F6E61] text-xs font-bold">
                    {tenant.whatsappConnected ? "Connected" : "Not Connected"}
                  </span>
                </div>
                <p className="text-xs text-[#42506E]">
                  Connect your restaurant&apos;s own WhatsApp Business Cloud API number so
                  guests receive messages directly from {tenant.name}.
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={waNumber}
                    onChange={(e) => setWaNumber(e.target.value)}
                    placeholder="+91 80 4123 9900"
                    className="flex-1 min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-pill bg-[#25D366] text-[#12244A] font-heading font-bold text-xs px-5 min-h-[44px]"
                  >
                    Save Number
                  </button>
                </div>
              </form>

              {/* Automation Workflows & Scheduled Jobs */}
              <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading font-bold text-lg text-[#12244A]">
                    Automated WhatsApp Workflows
                  </h2>
                  <button
                    type="button"
                    onClick={handleProcessJobs}
                    className="inline-flex items-center gap-1.5 rounded-pill bg-[#1A47AE] text-[#F1EFDF] text-xs font-heading font-semibold px-4 min-h-[38px]"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Run Queued Jobs ({scheduledJobs.filter((j) => j.status === "queued").length})
                  </button>
                </div>

                <div className="space-y-2.5">
                  {workflows.map((wf) => (
                    <div
                      key={wf.id}
                      className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#12244A]">{wf.name}</span>
                        <button
                          type="button"
                          onClick={() => handleToggleWorkflow(wf.id, wf.isActive)}
                          className={`px-2.5 py-0.5 rounded-full font-bold ${
                            wf.isActive
                              ? "bg-[#2EAD6B]/20 text-[#196E42]"
                              : "bg-[#E7E4D0] text-[#42506E]"
                          }`}
                        >
                          {wf.isActive ? "Active" : "Paused"}
                        </button>
                      </div>
                      <p className="text-[#42506E]">{wf.messageTemplate}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#D4D3C6]">
                  <h3 className="text-xs font-bold uppercase text-[#42506E] mb-2">
                    Scheduled Job Queue (BullMQ / Redis Model)
                  </h3>
                  {scheduledJobs.length === 0 ? (
                    <p className="text-xs text-[#6F7A9A]">No jobs queued.</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {scheduledJobs.map((j) => (
                        <div
                          key={j.id}
                          className="rounded-xl bg-[#F1EFDF] border border-[#D4D3C6] p-2.5 text-xs flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-bold text-[#12244A]">
                              {j.customerName} • {j.jobType}
                            </p>
                            <p className="text-[11px] text-[#42506E] line-clamp-1">
                              {j.messagePreview}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-[#E7E4D0] font-bold uppercase text-[10px]">
                            {j.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Broadcast Campaign + Delivery Logs */}
            <div className="lg:col-span-6 space-y-6">
              <form
                onSubmit={handleBroadcastCampaign}
                className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3"
              >
                <h2 className="font-heading font-bold text-lg text-[#12244A]">
                  Broadcast WhatsApp Campaign
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input
                    type="text"
                    required
                    value={cmpName}
                    onChange={(e) => setCmpName(e.target.value)}
                    placeholder="Campaign name (e.g. Friday Espresso)"
                    className="min-h-[42px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                  <select
                    value={cmpSegment}
                    onChange={(e) =>
                      setCmpSegment(e.target.value as CustomerSegment | "all" | "birthday")
                    }
                    className="min-h-[42px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  >
                    <option value="all">All Opted-In Customers</option>
                    <option value="inactive">Inactive Customers (15+ days)</option>
                    <option value="vip">VIP Customers</option>
                    <option value="returning">Returning Customers</option>
                    <option value="birthday">Birthday Month Guests</option>
                  </select>
                </div>
                <select
                  value={cmpCouponId}
                  onChange={(e) => setCmpCouponId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
                >
                  <option value="">Attach optional coupon...</option>
                  {coupons.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  value={cmpMessage}
                  onChange={(e) => setCmpMessage(e.target.value)}
                  className="w-full p-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
                />
                <button
                  type="submit"
                  className="rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-semibold text-sm px-6 min-h-[44px]"
                >
                  Send to Opted-In Segment
                </button>

                {campaigns.length > 0 && (
                  <div className="pt-3 border-t border-[#D4D3C6] space-y-2">
                    <p className="text-xs font-bold uppercase text-[#42506E]">
                      Past Campaigns
                    </p>
                    {campaigns.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl bg-[#F1EFDF] p-2.5 text-xs flex justify-between"
                      >
                        <span className="font-bold">{c.name}</span>
                        <span className="text-[#42506E]">
                          Sent {c.sentCount} • Conversions {c.conversionsCount} • ₹
                          {c.attributedRevenue}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </form>

              <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3">
                <h3 className="font-heading font-bold text-base text-[#12244A]">
                  WhatsApp Delivery Logs ({messageLogs.length})
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {messageLogs.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl bg-[#ECE5DD] border border-[#D4D3C6] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#12244A]">
                          {m.customerName || m.recipientPhone} ({m.templateName})
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#25D366]/25 text-[#0F6E61] font-bold uppercase text-[10px]">
                          {m.status}
                        </span>
                      </div>
                      <p className="text-[#42506E]">{m.messagePreview}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: QR CODES & BRANCHES */}
        {activeTab === "qr" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Generate QR Form */}
              <form
                onSubmit={handleCreateQr}
                className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-4"
              >
                <h2 className="font-heading font-bold text-lg text-[#12244A]">
                  Generate Table, Counter, or Branch QR
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input
                    type="text"
                    required
                    value={qrLabel}
                    onChange={(e) => setQrLabel(e.target.value)}
                    placeholder="Label (e.g. Table 12 Standee)"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                  <select
                    value={qrPlacement}
                    onChange={(e) =>
                      setQrPlacement(
                        e.target.value as "table" | "counter" | "branch" | "restaurant"
                      )
                    }
                    className="min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  >
                    <option value="table">Table-specific</option>
                    <option value="counter">Counter-specific</option>
                    <option value="branch">Branch Entrance</option>
                    <option value="restaurant">Restaurant General</option>
                  </select>
                </div>
                <select
                  value={qrBranchId}
                  onChange={(e) => setQrBranchId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.city})
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold text-sm px-6 min-h-[44px]"
                >
                  Generate Scannable QR
                </button>
              </form>

              {/* Branch Management */}
              <form
                onSubmit={handleCreateBranch}
                className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-4"
              >
                <h2 className="font-heading font-bold text-lg text-[#12244A]">
                  Branches ({branches.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input
                    type="text"
                    required
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    placeholder="New branch name"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                  <input
                    type="text"
                    value={branchCity}
                    onChange={(e) => setBranchCity(e.target.value)}
                    placeholder="City"
                    className="min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] font-heading font-semibold text-sm px-5 min-h-[42px]"
                >
                  Add Branch
                </button>
                <div className="flex flex-wrap gap-2 pt-2">
                  {branches.map((b) => (
                    <span
                      key={b.id}
                      className="px-3 py-1 rounded-full bg-[#F1EFDF] border border-[#D4D3C6] text-xs font-semibold"
                    >
                      {b.name} ({b.code})
                    </span>
                  ))}
                </div>
              </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {qrCodes.map((qr) => (
                <QrCodeRenderer
                  key={qr.id}
                  restaurantName={tenant.name}
                  slug={tenant.slug}
                  qrCode={qr.code}
                  label={qr.label}
                  branchName={qr.branchName}
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: CASHIER POS */}
        {activeTab === "cashier" && (
          <CashierRedemptionWidget
            tenantSlug={tenant.slug}
            tenantName={tenant.name}
            branches={branches}
            customers={customers}
            customerCoupons={customerCoupons}
            onRedeemed={fetchDashboard}
          />
        )}
      </main>
    </div>
  );
}

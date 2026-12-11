"use client";

import React from "react";
import {
  CheckCircle2,
  Ticket,
  Search,
  Loader2,
  AlertCircle,
  Sparkles,
  Receipt,
} from "lucide-react";
import type { Branch, CustomerCoupon, TenantCustomer } from "@/lib/perkoff-types";

interface CashierRedemptionWidgetProps {
  tenantSlug: string;
  tenantName: string;
  branches: Branch[];
  customers: TenantCustomer[];
  customerCoupons: CustomerCoupon[];
  initialCode?: string;
  defaultCashierName?: string;
  onRedeemed?: () => void;
}

export function CashierRedemptionWidget({
  tenantSlug,
  tenantName,
  branches,
  customers,
  customerCoupons,
  initialCode = "",
  defaultCashierName = "",
  onRedeemed,
}: CashierRedemptionWidgetProps) {
  const [searchPhone, setSearchPhone] = React.useState("");
  const [couponCode, setCouponCode] = React.useState(initialCode);
  const [orderAmount, setOrderAmount] = React.useState("");
  const [branchId, setBranchId] = React.useState(branches[0]?.id || "");
  const [cashierName, setCashierName] = React.useState(defaultCashierName);
  const [orderReference, setOrderReference] = React.useState("");

  const [validating, setValidating] = React.useState(false);
  const [redeeming, setRedeeming] = React.useState(false);
  const [validationResult, setValidationResult] = React.useState<{
    valid: boolean;
    error?: string;
    discountAmount?: number;
    finalAmount?: number;
    coupon?: CustomerCoupon;
    customer?: TenantCustomer | null;
  } | null>(null);
  const [redemptionSuccess, setRedemptionSuccess] = React.useState<{
    orderAmount: number;
    discountAmount: number;
    finalAmount: number;
    customerName: string;
    unlockedRewardCode?: string;
    unlockedRewardSummary?: string;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (branches.length > 0 && !branchId) {
      setBranchId(branches[0].id);
    }
  }, [branches, branchId]);

  const matchedCustomer = React.useMemo(() => {
    const clean = searchPhone.replace(/\D/g, "");
    if (clean.length < 4) return null;
    return customers.find((c) => c.phone.replace(/\D/g, "").includes(clean)) || null;
  }, [searchPhone, customers]);

  const matchedActiveCoupons = React.useMemo(() => {
    if (!matchedCustomer) return [];
    return customerCoupons.filter(
      (cc) => cc.tenantCustomerId === matchedCustomer.id && cc.status === "active"
    );
  }, [matchedCustomer, customerCoupons]);

  const handleValidate = async () => {
    setError(null);
    setRedemptionSuccess(null);
    if (!couponCode.trim()) {
      setError("Enter a coupon code to validate.");
      return;
    }
    setValidating(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantSlug,
          couponCode: couponCode.trim(),
          orderAmount: Number(orderAmount) || 0,
          branchId,
        }),
      });
      const data = await res.json();
      setValidationResult(data);
    } catch {
      setError("Failed to validate coupon.");
    } finally {
      setValidating(false);
    }
  };

  const handleConfirmRedemption = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRedemptionSuccess(null);

    if (!Number(orderAmount) || Number(orderAmount) <= 0) {
      setError("Enter a valid order amount.");
      return;
    }

    setRedeeming(true);
    try {
      const res = await fetch("/api/coupons/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantSlug,
          couponCode: couponCode.trim() || undefined,
          customerPhone: !couponCode.trim() ? matchedCustomer?.phone || searchPhone : undefined,
          orderAmount: Number(orderAmount),
          branchId,
          cashierName: cashierName.trim() || "Cashier",
          orderReference: orderReference.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Redemption failed.");
        return;
      }

      setRedemptionSuccess({
        orderAmount: data.order.orderAmount,
        discountAmount: data.order.discountAmount,
        finalAmount: data.order.finalAmount,
        customerName: data.order.customerName,
        unlockedRewardCode: data.unlockedReward?.code,
        unlockedRewardSummary: data.unlockedReward?.discountSummary,
      });
      setValidationResult(null);
      setCouponCode("");
      setOrderReference("");
      onRedeemed?.();
    } catch {
      setError("Network error during redemption.");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 shadow-warm">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D4D3C6]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center">
            <Receipt className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-xl text-[#12244A]">
              Cashier Redemption &amp; Order Entry
            </h2>
            <p className="text-xs text-[#42506E]">
              {tenantName} • Atomic verification prevents double redemption
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Customer Lookup */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label
              htmlFor="cashier-phone"
              className="block text-sm font-semibold text-[#12244A] mb-1.5"
            >
              Search Customer by Mobile Number
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#6F7A9A] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="cashier-phone"
                type="tel"
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                placeholder="Type last 4+ digits (e.g. 3344)"
                className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-[#F1EFDF] text-[#12244A] border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none text-sm"
              />
            </div>
          </div>

          {matchedCustomer && (
            <div className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-heading font-bold text-base text-[#12244A]">
                    {matchedCustomer.fullName}
                  </p>
                  <p className="text-xs text-[#42506E]">{matchedCustomer.phone}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#1A47AE]/15 text-[#1A47AE] text-xs font-bold uppercase">
                  {matchedCustomer.segment}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-[#F8F7EE] p-2">
                  <span className="text-[#6F7A9A]">Visits:</span>{" "}
                  <strong className="text-[#12244A]">{matchedCustomer.totalVisits}</strong>
                </div>
                <div className="rounded-xl bg-[#F8F7EE] p-2">
                  <span className="text-[#6F7A9A]">Spent:</span>{" "}
                  <strong className="text-[#12244A]">₹{matchedCustomer.totalSpent}</strong>
                </div>
              </div>

              {matchedActiveCoupons.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#12244A]">
                    Active Coupons (tap to apply):
                  </p>
                  {matchedActiveCoupons.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCouponCode(c.code)}
                      className="w-full text-left px-3 py-2 rounded-xl bg-[#F8F7EE] hover:bg-[#E7E4D0] border border-[#D4D3C6] flex items-center justify-between text-xs"
                    >
                      <span className="font-mono font-bold text-[#1A47AE]">{c.code}</span>
                      <span className="text-[#42506E]">{c.discountSummary}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6F7A9A]">
                  No active coupons. You can still record their order below.
                </p>
              )}
            </div>
          )}

          <div className="rounded-2xl bg-[#E7E4D0]/60 p-3.5 text-xs text-[#42506E]">
            Search by the guest&apos;s mobile number to see their active coupons, or
            enter the coupon code they received on screen / WhatsApp.
          </div>
        </div>

        {/* Right: Redemption Form */}
        <form onSubmit={handleConfirmRedemption} className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cashier-code"
                className="block text-sm font-semibold text-[#12244A] mb-1.5"
              >
                Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  id="cashier-code"
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 min-h-[46px] px-3.5 rounded-2xl bg-[#F1EFDF] text-[#12244A] font-mono font-bold border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none text-sm"
                />
                <button
                  type="button"
                  onClick={handleValidate}
                  disabled={validating}
                  className="px-4 min-h-[46px] rounded-2xl bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] font-heading font-semibold text-xs sm:text-sm"
                >
                  {validating ? "..." : "Validate"}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="cashier-amount"
                className="block text-sm font-semibold text-[#12244A] mb-1.5"
              >
                Order Amount (₹)
              </label>
              <input
                id="cashier-amount"
                type="number"
                min={1}
                required
                value={orderAmount}
                onChange={(e) => setOrderAmount(e.target.value)}
                className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F1EFDF] text-[#12244A] border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="cashier-branch"
                className="block text-xs font-semibold text-[#12244A] mb-1"
              >
                Branch
              </label>
              <select
                id="cashier-branch"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] text-[#12244A] border-2 border-[#D4D3C6] text-xs"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="cashier-name"
                className="block text-xs font-semibold text-[#12244A] mb-1"
              >
                Cashier Name
              </label>
              <input
                id="cashier-name"
                type="text"
                value={cashierName}
                onChange={(e) => setCashierName(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] text-[#12244A] border-2 border-[#D4D3C6] text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="cashier-ref"
                className="block text-xs font-semibold text-[#12244A] mb-1"
              >
                POS Bill # (Optional)
              </label>
              <input
                id="cashier-ref"
                type="text"
                value={orderReference}
                onChange={(e) => setOrderReference(e.target.value)}
                placeholder="POS-9012"
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] text-[#12244A] border-2 border-[#D4D3C6] text-xs"
              />
            </div>
          </div>

          {validationResult && (
            <div
              className={`rounded-2xl p-4 border text-sm ${
                validationResult.valid
                  ? "bg-[#2EAD6B]/10 border-[#2EAD6B] text-[#12244A]"
                  : "bg-[#C94A38]/10 border-[#C94A38] text-[#C94A38]"
              }`}
            >
              {validationResult.valid ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-[#2EAD6B]" aria-hidden="true" />
                    <div>
                      <p className="font-bold">
                        Valid: {validationResult.coupon?.couponName} (
                        {validationResult.coupon?.discountSummary})
                      </p>
                      <p className="text-xs text-[#42506E]">
                        Guest: {validationResult.coupon?.customerName} • Discount: ₹
                        {validationResult.discountAmount}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[#42506E]">Final Bill</span>
                    <p className="font-heading font-bold text-lg text-[#12244A]">
                      ₹{validationResult.finalAmount}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 font-medium">
                  <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{validationResult.error}</span>
                </div>
              )}
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="text-sm font-medium text-[#C94A38] bg-[#C94A38]/10 px-4 py-2.5 rounded-xl"
            >
              {error}
            </p>
          )}

          {redemptionSuccess && (
            <div className="rounded-2xl bg-[#2EAD6B]/15 border border-[#2EAD6B] p-4 text-sm text-[#12244A] space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#196E42]">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                Order Recorded &amp; Redemption Confirmed!
              </div>
              <p className="text-xs">
                Guest: <strong>{redemptionSuccess.customerName}</strong> • Bill: ₹
                {redemptionSuccess.orderAmount} − Discount: ₹
                {redemptionSuccess.discountAmount} ={" "}
                <strong>Final Paid: ₹{redemptionSuccess.finalAmount}</strong>
              </p>
              {redemptionSuccess.unlockedRewardCode && (
                <p className="text-xs font-semibold text-[#1A47AE] flex items-center gap-1 pt-1">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  Loyalty milestone triggered! Issued next reward{" "}
                  <span className="font-mono">{redemptionSuccess.unlockedRewardCode}</span>{" "}
                  ({redemptionSuccess.unlockedRewardSummary}) &amp; queued WhatsApp.
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={redeeming}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-bold text-base shadow-orange-glow transition-colors disabled:opacity-60"
          >
            {redeeming ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            )}
            Confirm Redemption &amp; Record Purchase
          </button>
        </form>
      </div>
    </div>
  );
}

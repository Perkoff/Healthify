"use client";

import React from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Coffee,
  Gift,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
  Loader2,
  Sparkles,
  Copy,
  Check,
  QrCode,
  ArrowRight,
} from "lucide-react";
import type { CouponDefinition, CustomerCoupon, Tenant } from "@/lib/perkoff-types";

interface CustomerJoinClientProps {
  tenant: Tenant;
  welcomeCoupon?: CouponDefinition | null;
  qrCode?: string;
}

export function CustomerJoinClient({
  tenant,
  welcomeCoupon,
  qrCode,
}: CustomerJoinClientProps) {
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [dateOfBirth, setDateOfBirth] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [privacyAccepted, setPrivacyAccepted] = React.useState(true);
  const [whatsappOptIn, setWhatsappOptIn] = React.useState(true);
  const [showPrivacyInfo, setShowPrivacyInfo] = React.useState(false);

  const [otpRequired, setOtpRequired] = React.useState(false);
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [result, setResult] = React.useState<{
    alreadyRegistered: boolean;
    coupon: CustomerCoupon | null;
    customerName: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim()) {
      setError("Please enter your full name and mobile number.");
      return;
    }
    if (!privacyAccepted) {
      setError("Please accept the privacy notice and registration terms.");
      return;
    }
    if (otpRequired && !otpSent) {
      setOtpSent(true);
      return;
    }
    if (otpRequired && otpCode.trim() !== "1234") {
      setError("Enter demo verification code 1234 to verify your mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/customers/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantSlug: tenant.slug,
          fullName: fullName.trim(),
          phone: phone.trim(),
          dateOfBirth: dateOfBirth || undefined,
          email: email.trim() || undefined,
          qrCode,
          privacyAccepted,
          whatsappOptIn,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete registration.");
        return;
      }

      setResult({
        alreadyRegistered: Boolean(data.alreadyRegistered),
        coupon: data.coupon || null,
        customerName: data.customer?.fullName || fullName,
      });

      try {
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#1A47AE", "#25D366", "#8EA6E8", "#F1EFDF"],
        });
      } catch {
        // ignore
      }
    } catch {
      setError("Network error while registering. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const offerBadgeText = welcomeCoupon
    ? welcomeCoupon.discountType === "percentage"
      ? `${welcomeCoupon.discountValue}% OFF first order`
      : welcomeCoupon.discountType === "flat"
      ? `Flat ₹${welcomeCoupon.discountValue} OFF`
      : `FREE ${welcomeCoupon.freeItemName || "Drink"}`
    : "Welcome Reward";

  return (
    <div className="min-h-screen bg-[#F1EFDF] py-8 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        {/* Restaurant Brand Header */}
        <div className="text-center mb-6">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shadow-warm mb-3">
            <Coffee className="w-7 h-7" strokeWidth={2.2} aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7E4D0] text-[#12244A] text-xs font-bold">
            <QrCode className="w-3.5 h-3.5 text-[#1A47AE]" aria-hidden="true" />
            {qrCode ? `QR: ${qrCode}` : `${tenant.city} • Rewards Club`}
          </span>
          <h1 className="mt-3 font-heading font-bold text-2xl sm:text-3xl text-[#12244A]">
            Welcome to {tenant.name}!
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#42506E]">
            Join our rewards club and unlock your welcome offer.
          </p>
        </div>

        <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] shadow-warm p-6 sm:p-7">
          {result ? (
            <div className="text-center space-y-4">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#2EAD6B]/15 text-[#2EAD6B] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" strokeWidth={2.2} aria-hidden="true" />
              </div>

              <div>
                <h2 className="font-heading font-bold text-2xl text-[#12244A]">
                  {result.alreadyRegistered
                    ? `Welcome back, ${result.customerName}!`
                    : `You're in, ${result.customerName}!`}
                </h2>
                <p className="mt-1 text-sm text-[#42506E]">
                  {result.alreadyRegistered
                    ? "Your mobile number is already registered with this restaurant."
                    : "Your welcome coupon is ready — show it to our cashier when ordering."}
                </p>
              </div>

              {result.coupon ? (
                <div className="rounded-[20px] bg-[#12244A] text-[#F1EFDF] p-5 border-2 border-dashed border-[#8EA6E8] text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8EA6E8]">
                      {result.coupon.couponName}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#25D366]/20 text-[#25D366] text-[11px] font-bold">
                      Active
                    </span>
                  </div>
                  <p className="mt-2 font-heading font-bold text-2xl text-[#F1EFDF]">
                    {result.coupon.discountSummary}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#F1EFDF] text-[#12244A] px-3.5 py-2.5">
                    <span className="font-mono font-bold text-base tracking-wider">
                      {result.coupon.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(result.coupon!.code)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1A47AE]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-[#D4D3C6]">
                    Min order: ₹{result.coupon.minOrderValue} • Valid until{" "}
                    {new Date(result.coupon.expiresAt).toLocaleString()}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#E7E4D0] p-4 text-sm text-[#12244A]">
                  Your profile is active! Watch WhatsApp for your next loyalty reward.
                </div>
              )}

              {whatsappOptIn && (
                <div className="rounded-2xl bg-[#ECE5DD] border border-[#D4D3C6] p-3.5 text-left text-xs text-[#12244A] flex items-start gap-2.5">
                  <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold">WhatsApp follow-up scheduled</p>
                    <p className="text-[#42506E] mt-0.5">
                      5 hours after your visit, {tenant.name} will send your next-visit
                      reward on WhatsApp.
                    </p>
                  </div>
                </div>
              )}

              {result.coupon && (
                <Link
                  href={`/staff?restaurant=${encodeURIComponent(
                    tenant.slug
                  )}&code=${encodeURIComponent(result.coupon.code)}`}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] font-heading font-semibold text-sm transition-colors"
                >
                  Test Cashier Redemption for {result.coupon.code}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Offer Highlight Banner */}
              <div className="rounded-2xl bg-[#1A47AE]/10 border border-[#1A47AE]/25 p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1A47AE]">
                    Instant Welcome Reward
                  </p>
                  <p className="font-heading font-bold text-base text-[#12244A]">
                    {offerBadgeText}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="guest-name"
                  className="block text-sm font-semibold text-[#12244A] mb-1"
                >
                  Full name
                </label>
                <input
                  id="guest-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full min-h-[46px] rounded-2xl bg-[#F1EFDF] text-[#12244A] px-4 border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-phone"
                  className="block text-sm font-semibold text-[#12244A] mb-1"
                >
                  Mobile number (WhatsApp)
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full min-h-[46px] rounded-2xl bg-[#F1EFDF] text-[#12244A] px-4 border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="guest-dob"
                    className="block text-sm font-semibold text-[#12244A] mb-1"
                  >
                    Date of birth
                  </label>
                  <input
                    id="guest-dob"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full min-h-[46px] rounded-2xl bg-[#F1EFDF] text-[#12244A] px-3 border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="guest-email"
                    className="block text-sm font-semibold text-[#12244A] mb-1"
                  >
                    Email (optional)
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul@email.com"
                    className="w-full min-h-[46px] rounded-2xl bg-[#F1EFDF] text-[#12244A] px-3 border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none"
                  />
                </div>
              </div>

              {/* Optional OTP Verification Mode */}
              <div className="flex items-center justify-between text-xs text-[#42506E] pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={otpRequired}
                    onChange={(e) => {
                      setOtpRequired(e.target.checked);
                      setOtpSent(false);
                    }}
                    className="rounded border-[#D4D3C6] accent-[#1A47AE]"
                  />
                  <span>Verify mobile with demo OTP (1234)</span>
                </label>
              </div>

              {otpRequired && otpSent && (
                <div>
                  <label
                    htmlFor="guest-otp"
                    className="block text-xs font-bold text-[#1A47AE] mb-1"
                  >
                    Enter 4-digit OTP sent to {phone} (demo code: 1234)
                  </label>
                  <input
                    id="guest-otp"
                    type="text"
                    maxLength={4}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="1234"
                    className="w-full min-h-[44px] rounded-2xl bg-[#F1EFDF] text-[#12244A] px-4 border-2 border-[#1A47AE] focus:outline-none font-mono tracking-widest"
                  />
                </div>
              )}

              {/* DPDP Act 2023 & WhatsApp Marketing Consents */}
              <div className="space-y-2.5 pt-2 border-t border-[#D4D3C6] text-xs text-[#42506E]">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 rounded accent-[#1A47AE]"
                  />
                  <span>
                    I agree to {tenant.name}&apos;s{" "}
                    <button
                      type="button"
                      onClick={() => setShowPrivacyInfo((v) => !v)}
                      className="font-semibold text-[#1A47AE] underline"
                    >
                      privacy notice
                    </button>{" "}
                    and customer registration terms.
                  </span>
                </label>

                {showPrivacyInfo && (
                  <div className="rounded-xl bg-[#E7E4D0]/70 p-3 text-[11px] text-[#12244A] leading-relaxed">
                    <strong>DPDP Act 2023 Notice:</strong> {tenant.name} collects
                    your name, phone number, and birthday solely to issue loyalty
                    coupons and verify visits. Your data is isolated to {tenant.name}{" "}
                    and never shared with other restaurants.
                  </div>
                )}

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappOptIn}
                    onChange={(e) => setWhatsappOptIn(e.target.checked)}
                    className="mt-0.5 rounded accent-[#25D366]"
                  />
                  <span>
                    I agree to receive promotional offers and loyalty rewards from{" "}
                    <strong>{tenant.name}</strong> on WhatsApp. I can opt out
                    anytime.
                  </span>
                </label>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-sm font-medium text-[#C94A38] bg-[#C94A38]/10 px-4 py-2.5 rounded-xl"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-bold text-base shadow-orange-glow transition-colors disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                )}
                {otpRequired && !otpSent
                  ? "Send Verification OTP"
                  : "Register & Get My Coupon"}
              </button>
            </form>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-[#6F7A9A] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#2EAD6B]" aria-hidden="true" />
          Powered by Perkoff • Tenant-isolated customer privacy
        </p>
      </div>
    </div>
  );
}

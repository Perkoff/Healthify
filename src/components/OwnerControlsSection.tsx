"use client";

import React from "react";
import { SlidersHorizontal, Cake, Users, Sparkles, ShieldCheck } from "lucide-react";
import { SectionHeading, FadeUp } from "./MotionPrimitives";
import { WhatsAppChatCard } from "./WhatsAppMockup";

type OfferType = "percentage" | "free-item" | "free-days";

export function OwnerControlsSection() {
  const [tokenDiscount, setTokenDiscount] = React.useState(15);
  const [maxLimit, setMaxLimit] = React.useState(200);
  const [offerType, setOfferType] = React.useState<OfferType>("percentage");
  const [validityDays, setValidityDays] = React.useState(10);
  const [birthdayEnabled, setBirthdayEnabled] = React.useState(true);
  const [birthdayTiming, setBirthdayTiming] = React.useState<7 | 15>(7);
  const [friendsEnabled, setFriendsEnabled] = React.useState(true);
  const [friendsVisit, setFriendsVisit] = React.useState(3);

  const liveOfferHeadline =
    offerType === "percentage"
      ? `${tokenDiscount}% OFF (up to ${maxLimit} [PLACEHOLDER])`
      : offerType === "free-item"
      ? "Free Bakery Cookie or Pastry"
      : `${validityDays}-Day Coffee Pass Perk`;

  const liveBody =
    offerType === "percentage"
      ? `Hi Riya, thank you for visiting Brew & Bite today! Enjoy ${tokenDiscount}% OFF (capped at ${maxLimit} [PLACEHOLDER]) on your next visit within ${validityDays} days.`
      : offerType === "free-item"
      ? `Hi Riya, thank you for visiting Brew & Bite today! Show this message in the next ${validityDays} days for a free treat on us.`
      : `Hi Riya, thank you for visiting Brew & Bite today! Enjoy a special multi-day bonus valid for the next ${validityDays} days.`;

  const messages = [
    {
      id: "live-main",
      isOfferCard: true,
      offerTitle: liveOfferHeadline,
      offerCode: `TOKEN #7`,
      offerValidity: `Valid for ${validityDays} days • Owner-capped`,
      text: liveBody,
      time: "6:30 PM",
    },
    ...(birthdayEnabled
      ? [
          {
            id: "live-bday",
            badge: `Sent ${birthdayTiming} days before birthday`,
            text: "Happy early birthday! Enjoy a free dessert on us.",
            time: "10:00 AM",
          },
        ]
      : []),
    ...(friendsEnabled
      ? [
          {
            id: "live-friends",
            badge: `Unlocked after visit #${friendsVisit}`,
            text: "Bring 2 friends and enjoy a free item for the table.",
            time: "4:00 PM",
          },
        ]
      : []),
  ];

  return (
    <section id="for-owners" className="py-16 md:py-24 bg-[#F1EFDF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Owner Controls"
          title="You decide. The system delivers."
          subtitle="Play with the sliders and toggles below to see how you stay 100% in control of every discount, limit, and message."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left: Playable Dashboard Card */}
          <FadeUp className="md:col-span-7">
            <div className="rounded-[24px] bg-[#F8F7EE] border-2 border-[#D4D3C6] p-6 sm:p-8 shadow-warm space-y-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E7E4D0]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center">
                    <SlidersHorizontal className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-lg text-[#12244A]">
                      Cafe Offer Rules
                    </h3>
                    <p className="text-xs text-[#5969A4]">
                      Changes update your WhatsApp messages live
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2EAD6B]/15 text-[#196E42] text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Budget Protected
                </span>
              </div>

              {/* Offer Type Segmented Selector */}
              <div>
                <span className="block text-sm font-heading font-semibold text-[#12244A] mb-2.5">
                  Offer Type
                </span>
                <div
                  role="radiogroup"
                  aria-label="Offer type"
                  className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#E7E4D0]"
                >
                  {[
                    { id: "percentage", label: "Percentage" },
                    { id: "free-item", label: "Free Item" },
                    { id: "free-days", label: "Free Days" },
                  ].map((opt) => {
                    const active = offerType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setOfferType(opt.id as OfferType)}
                        className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-heading font-semibold transition-all ${
                          active
                            ? "bg-[#1A47AE] text-[#F1EFDF] shadow-sm"
                            : "text-[#42506E] hover:bg-[#F1EFDF]/60"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sliders Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-4">
                  <div className="flex items-center justify-between text-sm font-semibold text-[#12244A]">
                    <label htmlFor="slider-token-discount">Discount per token</label>
                    <span className="text-[#163A86] font-heading font-bold">
                      {tokenDiscount}%
                    </span>
                  </div>
                  <input
                    id="slider-token-discount"
                    type="range"
                    min={5}
                    max={25}
                    step={5}
                    value={tokenDiscount}
                    onChange={(e) => setTokenDiscount(Number(e.target.value))}
                    className="mt-3 w-full accent-[#1A47AE] cursor-pointer"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-[#5969A4]">
                    <span>5%</span>
                    <span>25%</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-4">
                  <div className="flex items-center justify-between text-sm font-semibold text-[#12244A]">
                    <label htmlFor="slider-max-limit">Maximum bill cap</label>
                    <span className="text-[#163A86] font-heading font-bold">
                      {maxLimit} [PLACEHOLDER]
                    </span>
                  </div>
                  <input
                    id="slider-max-limit"
                    type="range"
                    min={50}
                    max={500}
                    step={50}
                    value={maxLimit}
                    onChange={(e) => setMaxLimit(Number(e.target.value))}
                    className="mt-3 w-full accent-[#1A47AE] cursor-pointer"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-[#5969A4]">
                    <span>50</span>
                    <span>500</span>
                  </div>
                </div>
              </div>

              {/* Offer Validity Slider */}
              <div className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-4">
                <div className="flex items-center justify-between text-sm font-semibold text-[#12244A]">
                  <label htmlFor="slider-validity">Offer validity window</label>
                  <span className="text-[#163A86] font-heading font-bold">
                    {validityDays} days
                  </span>
                </div>
                <input
                  id="slider-validity"
                  type="range"
                  min={5}
                  max={30}
                  step={1}
                  value={validityDays}
                  onChange={(e) => setValidityDays(Number(e.target.value))}
                  className="mt-3 w-full accent-[#1A47AE] cursor-pointer"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#5969A4]">
                  <span>5 days</span>
                  <span>10 days (recommended)</span>
                  <span>30 days</span>
                </div>
              </div>

              {/* Toggles: Birthday + Bring Your Friends */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Birthday Card */}
                <div className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Cake className="w-5 h-5 text-[#163A86]" strokeWidth={2} aria-hidden="true" />
                      <span className="font-heading font-semibold text-sm text-[#12244A]">
                        Birthday Gift
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={birthdayEnabled}
                      aria-label="Toggle birthday gift automation"
                      onClick={() => setBirthdayEnabled((v) => !v)}
                      className={`w-12 h-7 rounded-full p-1 transition-colors ${
                        birthdayEnabled ? "bg-[#1A47AE]" : "bg-[#D4D3C6]"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-[#F8F7EE] shadow transition-transform ${
                          birthdayEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#5969A4]">Send:</span>
                    {[7, 15].map((days) => (
                      <button
                        key={days}
                        type="button"
                        disabled={!birthdayEnabled}
                        onClick={() => setBirthdayTiming(days as 7 | 15)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors min-h-[34px] ${
                          birthdayTiming === days && birthdayEnabled
                            ? "bg-[#12244A] text-[#F1EFDF]"
                            : "bg-[#E7E4D0] text-[#42506E] disabled:opacity-50"
                        }`}
                      >
                        {days} days before
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bring Your Friends Card */}
                <div className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#163A86]" strokeWidth={2} aria-hidden="true" />
                      <span className="font-heading font-semibold text-sm text-[#12244A]">
                        Friends Coupon
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={friendsEnabled}
                      aria-label="Toggle Bring Your Friends coupon"
                      onClick={() => setFriendsEnabled((v) => !v)}
                      className={`w-12 h-7 rounded-full p-1 transition-colors ${
                        friendsEnabled ? "bg-[#1A47AE]" : "bg-[#D4D3C6]"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-[#F8F7EE] shadow transition-transform ${
                          friendsEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#5969A4]">Unlock after:</span>
                    {[2, 3, 4].map((v) => (
                      <button
                        key={v}
                        type="button"
                        disabled={!friendsEnabled}
                        onClick={() => setFriendsVisit(v)}
                        className={`px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors min-h-[34px] ${
                          friendsVisit === v && friendsEnabled
                            ? "bg-[#12244A] text-[#F1EFDF]"
                            : "bg-[#E7E4D0] text-[#42506E] disabled:opacity-50"
                        }`}
                      >
                        Visit #{v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>

          {/* Right: Live Updating WhatsApp Preview */}
          <FadeUp delay={0.15} className="md:col-span-5">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#25D366]/15 text-[#0F6E61] text-xs font-bold">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Live Preview of What Guests Receive
              </div>
              <WhatsAppChatCard
                cafeName="Brew & Bite Cafe [PLACEHOLDER]"
                statusText="Auto-updated from your rules"
                messages={messages}
              />
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

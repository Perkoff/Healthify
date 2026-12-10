"use client";

import React from "react";
import { Sparkles, Check } from "lucide-react";
import { DemoLeadForm } from "./DemoLeadForm";
import { FadeUp } from "./MotionPrimitives";
import { CoffeeCupDoodle, GiftDoodle } from "./Doodles";

export function FinalCtaSection() {
  return (
    <section
      id="demo"
      className="relative overflow-hidden py-16 md:py-24 bg-[#12244A] text-[#F1EFDF]"
    >
      <CoffeeCupDoodle className="hidden md:block absolute top-10 right-10 opacity-15" />
      <GiftDoodle className="hidden md:block absolute bottom-10 left-10 opacity-15" />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <FadeUp className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1A47AE]/20 text-[#BFCDF2] text-xs sm:text-sm font-semibold mb-4">
              <Sparkles className="w-4 h-4 text-[#8EA6E8]" aria-hidden="true" />
              Ready in 15 Minutes
            </span>
            <h2 className="font-heading font-bold text-[30px] sm:text-[38px] md:text-[44px] leading-tight text-[#F1EFDF]">
              Every guest scans once. WhatsApp brings them back.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#B3B6B5] leading-relaxed">
              See how your cafe&apos;s custom QR standee, lucky token, and automated
              WhatsApp journey work together. We set up everything for you.
            </p>

            <ul className="mt-6 space-y-3 text-sm sm:text-base text-[#F1EFDF]">
              {[
                "Custom QR standee design for your tables & billing counter",
                "Live demo with your cafe name and sample offers",
                "Works with any POS — zero hardware or app required",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#2EAD6B]/25 text-[#2EAD6B] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </FadeUp>

          {/* Right Form Card */}
          <FadeUp delay={0.1} className="lg:col-span-6">
            <div className="rounded-[24px] bg-[#0B1733]/85 border border-[#F1EFDF]/15 p-6 sm:p-8 shadow-phone">
              <h3 className="font-heading font-bold text-2xl text-[#F1EFDF] mb-1">
                Book a Free Demo
              </h3>
              <p className="text-sm text-[#B3B6B5] mb-6">
                Fill out your details or start a quick WhatsApp chat.
              </p>
              <DemoLeadForm source="final-cta" variant="dark" />
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

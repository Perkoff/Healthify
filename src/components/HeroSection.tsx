"use client";

import React from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ShieldCheck, Sparkles, Gift, Cookie, Cake } from "lucide-react";
import { WhatsAppChatCard } from "./WhatsAppMockup";
import { CoffeeCupDoodle, CookieDoodle, SteamLottieDoodle } from "./Doodles";
import { FRIENDLY_EASE } from "./MotionPrimitives";
import { trackEvent } from "@/lib/analytics";

interface HeroSectionProps {
  onOpenDemo: (source: string) => void;
}

export function HeroSection({ onOpenDemo }: HeroSectionProps) {
  const reduce = useReducedMotion();
  const containerRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const chipY1 = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const chipY2 = useTransform(scrollYProgress, [0, 1], [0, 35]);
  const chipY3 = useTransform(scrollYProgress, [0, 1], [0, -28]);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden bg-[#F1EFDF] pt-8 pb-16 sm:pt-12 sm:pb-24"
    >
      {/* Subtle Decorative Doodles */}
      <CoffeeCupDoodle className="hidden md:block absolute top-10 left-6" />
      <CookieDoodle className="hidden lg:block absolute bottom-12 left-1/3" />
      <SteamLottieDoodle className="hidden md:block w-24 h-24 absolute top-6 right-[42%]" />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="md:col-span-6 lg:col-span-7">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: FRIENDLY_EASE }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E7E4D0] text-[#12244A] text-xs sm:text-sm font-semibold mb-5 border border-[#D4D3C6]">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-[#1A47AE]"
                  aria-hidden="true"
                />
                Built for busy cafes &amp; restaurants
              </span>

              <h1 className="font-heading font-bold text-[36px] sm:text-[48px] md:text-[56px] lg:text-[62px] leading-[1.08] tracking-tight text-[#12244A]">
                Turn First-Time Visitors into{" "}
                <span className="relative inline-block text-[#163A86]">
                  Regular Customers
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 260 14"
                    fill="none"
                    className="absolute -bottom-1.5 left-0 w-full h-3"
                  >
                    <path
                      d="M3 10C65 3 185 3 257 10"
                      stroke="#1A47AE"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-[18px] leading-relaxed text-[#42506E] max-w-xl">
                An automatic WhatsApp marketing system for cafes and restaurants. It runs by
                itself, day and night, so you get more repeat visits and more sales.
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent("demo-click", { source: "hero-primary" });
                    onOpenDemo("hero-primary");
                  }}
                  className="cta-pulse-ring inline-flex items-center justify-center gap-2.5 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-bold text-base sm:text-lg px-8 min-h-[54px] shadow-orange-glow transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03]"
                >
                  <Sparkles className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                  Book a Free Demo
                </button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] font-heading font-semibold text-base px-7 min-h-[54px] border border-[#D4D3C6] transition-all duration-300 hover:-translate-y-0.5"
                >
                  See How It Works
                  <ArrowDownRight className="w-5 h-5 text-[#163A86]" strokeWidth={2.2} aria-hidden="true" />
                </a>
              </div>

              {/* Trust Strip */}
              <div className="mt-8 pt-6 border-t border-[#E7E4D0] flex flex-wrap items-center gap-x-6 gap-y-2 text-sm sm:text-[15px] font-medium text-[#42506E]">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#2EAD6B] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  No app for guests.
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#2EAD6B] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  No staff effort.
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#2EAD6B] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  You control every discount.
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Phone Mockup + Floating Chips */}
          <div className="md:col-span-6 lg:col-span-5 relative flex justify-center">
            {/* Warm radial glow */}
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full bg-[#1A47AE]/15 blur-3xl -z-10"
            />

            <motion.div
              initial={reduce ? false : { opacity: 0, x: 42 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: FRIENDLY_EASE }}
              className="relative w-full max-w-[340px]"
            >
              {/* Floating Reward Chips */}
              <motion.div
                style={reduce ? undefined : { y: chipY1 }}
                animate={
                  reduce
                    ? undefined
                    : { y: [0, -6, 0], rotate: [-4, -1, -4] }
                }
                transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -left-4 sm:-left-10 z-20 px-4 py-2 rounded-pill bg-[#F8F7EE] border-2 border-[#1A47AE] shadow-warm flex items-center gap-2"
              >
                <Gift className="w-4 h-4 text-[#163A86]" strokeWidth={2.2} aria-hidden="true" />
                <span className="font-heading font-bold text-xs sm:text-sm text-[#12244A]">
                  10% OFF
                </span>
              </motion.div>

              <motion.div
                style={reduce ? undefined : { y: chipY2 }}
                animate={
                  reduce
                    ? undefined
                    : { y: [0, 7, 0], rotate: [3, 6, 3] }
                }
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-24 -right-3 sm:-right-10 z-20 px-4 py-2 rounded-pill bg-[#8EA6E8] shadow-warm flex items-center gap-2"
              >
                <Cookie className="w-4 h-4 text-[#12244A]" strokeWidth={2.2} aria-hidden="true" />
                <span className="font-heading font-bold text-xs sm:text-sm text-[#12244A]">
                  Free Cookie
                </span>
              </motion.div>

              <motion.div
                style={reduce ? undefined : { y: chipY3 }}
                animate={
                  reduce
                    ? undefined
                    : { y: [0, -5, 0], rotate: [-2, 2, -2] }
                }
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-4 -left-3 sm:-left-8 z-20 px-4 py-2 rounded-pill bg-[#F8F7EE] border-2 border-[#8EA6E8] shadow-warm flex items-center gap-2"
              >
                <Cake className="w-4 h-4 text-[#163A86]" strokeWidth={2.2} aria-hidden="true" />
                <span className="font-heading font-bold text-xs sm:text-sm text-[#12244A]">
                  Happy Birthday!
                </span>
              </motion.div>

              {/* Gentle Continuous Phone Float */}
              <motion.div
                animate={reduce ? undefined : { y: [-8, 8, -8] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <WhatsAppChatCard
                  animateSequence
                  cafeName="Brew & Bite Cafe [PLACEHOLDER]"
                  statusText="Sent automatically • 3 hrs after visit"
                  messages={[
                    {
                      id: "hero-thanks",
                      isOfferCard: true,
                      offerTitle: "15% OFF Next Coffee & Pastry",
                      offerCode: "TOKEN #7",
                      offerValidity: "Valid for 10 days • Just show this message",
                      text: "Hi Riya, thank you for visiting Brew & Bite today! Here is a special offer for you, valid for the next 10 days.",
                      time: "6:30 PM",
                    },
                  ]}
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

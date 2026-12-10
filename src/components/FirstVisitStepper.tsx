"use client";

import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  QrCode,
  Ticket,
  Percent,
  ClipboardList,
  UtensilsCrossed,
  Receipt,
  MessageCircleHeart,
  Sparkles,
  CheckCheck,
} from "lucide-react";
import { SectionHeading, FadeUp, FRIENDLY_EASE } from "./MotionPrimitives";

interface StepItem {
  number: number;
  title: string;
  guestAction: string;
  systemAction: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  screenBadge: string;
  screenTitle: string;
  screenBody: string;
  screenAccent: string;
}

const steps: StepItem[] = [
  {
    number: 1,
    title: "Scan QR",
    guestAction: "Guest points their camera at the QR standee on the table or counter.",
    systemAction: "Opens your branded welcome page in 1 second — no app download needed.",
    icon: QrCode,
    screenBadge: "Step 1 • Welcome Page",
    screenTitle: "Welcome to Brew & Bite!",
    screenBody: "Tap below to draw your lucky welcome token and save on today's order.",
    screenAccent: "Claim My Welcome Token",
  },
  {
    number: 2,
    title: "Get a token",
    guestAction: "Guest taps once to pick a surprise numbered token (like a mini game).",
    systemAction: "Assigns a unique token number with the discount rule you set.",
    icon: Ticket,
    screenBadge: "Step 2 • Token Reveal",
    screenTitle: "You drew Token #7!",
    screenBody: "Revealing your surprise welcome reward...",
    screenAccent: "Flipping Token #7",
  },
  {
    number: 3,
    title: "Win a discount",
    guestAction: "Sees their reward right away — e.g. 10% OFF or a Free Cookie.",
    systemAction: "Locks the discount within your maximum budget limit.",
    icon: Percent,
    screenBadge: "Step 3 • Reward Unlocked",
    screenTitle: "15% OFF Today's Order",
    screenBody: "Awesome! Enter your quick details to activate your discount code.",
    screenAccent: "Token #7 = 15% OFF",
  },
  {
    number: 4,
    title: "Share details",
    guestAction: "Enters Name, Phone/WhatsApp, Birthday, and Email in 15 seconds.",
    systemAction: "Saves guest to your cafe's private customer list with WhatsApp opt-in.",
    icon: ClipboardList,
    screenBadge: "Step 4 • Quick Guest Form",
    screenTitle: "Where should we send future gifts?",
    screenBody: "Name: Riya • WhatsApp: +91 98XXX • Birthday: 18 Oct • Opted in ✓",
    screenAccent: "Activate My 15% OFF",
  },
  {
    number: 5,
    title: "Order food",
    guestAction: "Orders coffee, brunch, or pastries happily with their discount ready.",
    systemAction: "Shows a clear screen coupon code for your cashier or POS.",
    icon: UtensilsCrossed,
    screenBadge: "Step 5 • Ready to Order",
    screenTitle: "Show this at the counter",
    screenBody: "Active Code: BB-15-RIYA • Valid today on orders above [PLACEHOLDER].",
    screenAccent: "Approved for Cashier",
  },
  {
    number: 6,
    title: "Pay the bill",
    guestAction: "Enjoys the discount right on today's bill and leaves smiling.",
    systemAction: "Logs the visit count (Visit #1) and starts the 3-hour follow-up timer.",
    icon: Receipt,
    screenBadge: "Step 6 • Bill Summary",
    screenTitle: "Bill Discount Applied ✓",
    screenBody: "Subtotal: [PLACEHOLDER] • Welcome Token (15% OFF) Applied • Visit #1 recorded.",
    screenAccent: "Thank You for Visiting!",
  },
  {
    number: 7,
    title: "Thank-you message (3 hours later)",
    guestAction: "Gets a warm, personal WhatsApp message from your cafe later that day.",
    systemAction: "Automatically sends a thank-you + 10-day return offer on WhatsApp.",
    icon: MessageCircleHeart,
    screenBadge: "Step 7 • Automated WhatsApp",
    screenTitle: "Hi Riya, thank you for visiting!",
    screenBody:
      "Thank you for visiting Brew & Bite today! Here is a special offer for your next visit, valid for the next 10 days.",
    screenAccent: "Sent automatically via WhatsApp",
  },
];

export function FirstVisitStepper() {
  const [activeStep, setActiveStep] = React.useState(0);
  const stepRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const reduce = useReducedMotion();

  React.useEffect(() => {
    const observers: IntersectionObserver[] = [];
    stepRefs.current.forEach((el, index) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveStep(index);
            }
          });
        },
        { rootMargin: "-38% 0px -45% 0px", threshold: 0.1 }
      );
      observer.observe(el);
      observers.push(observer);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const current = steps[activeStep];
  const isWhatsAppStep = current.number === 7;

  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-[#F1EFDF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How It Works — The First Visit"
          title="7 effortless steps from first sip to loyal regular"
          subtitle="Scroll through a guest's first visit to see what they experience — and what BrewBack handles behind the scenes."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Desktop Sticky Phone Mockup */}
          <div className="hidden md:block md:col-span-5 md:sticky md:top-24">
            <div className="rounded-[36px] border-[6px] border-[#12244A] bg-[#F8F7EE] shadow-phone overflow-hidden max-w-[330px] mx-auto">
              {/* Phone Top Notch Bar */}
              <div className="bg-[#12244A] text-[#F1EFDF] px-5 py-2.5 flex items-center justify-between text-xs font-medium">
                <span>Guest Phone Preview</span>
                <span className="px-2 py-0.5 rounded-full bg-[#1A47AE] text-[#F1EFDF] font-bold">
                  {current.number}/7
                </span>
              </div>

              <div className="p-5 min-h-[390px] flex flex-col justify-between bg-[#F1EFDF]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.number}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: FRIENDLY_EASE }}
                    className="flex-1 flex flex-col justify-between"
                  >
                    {isWhatsAppStep ? (
                      <div className="rounded-2xl overflow-hidden border border-[#D4D3C6] bg-[#ECE5DD] flex-1 flex flex-col">
                        <div className="bg-[#0F6E61] text-[#F1EFDF] px-3.5 py-2.5 flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#1A47AE] text-[#F1EFDF] font-bold text-xs flex items-center justify-center">
                            B&amp;B
                          </div>
                          <div>
                            <p className="font-heading font-semibold text-xs">
                              Brew &amp; Bite Cafe [PLACEHOLDER]
                            </p>
                            <p className="text-[10px] text-[#E6F4F1]">
                              3 hours after visit
                            </p>
                          </div>
                        </div>
                        <div className="p-3.5 flex-1 flex flex-col justify-end">
                          <div className="rounded-2xl rounded-tr-sm bg-[#DCF8C6] p-3 text-xs text-[#12244A] shadow-sm">
                            <p className="font-bold mb-1">{current.screenTitle}</p>
                            <p className="leading-relaxed">{current.screenBody}</p>
                            <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-[#4A5672]">
                              <span>6:30 PM</span>
                              <CheckCheck className="w-3.5 h-3.5 text-[#25D366]" strokeWidth={2.2} aria-hidden="true" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-between rounded-2xl bg-[#F8F7EE] border border-[#E7E4D0] p-5 shadow-warm">
                        <div>
                          <span className="inline-block px-3 py-1 rounded-full bg-[#1A47AE]/15 text-[#163A86] text-xs font-bold">
                            {current.screenBadge}
                          </span>
                          <div className="mt-5 w-14 h-14 rounded-2xl bg-[#E7E4D0] text-[#163A86] flex items-center justify-center">
                            <current.icon className="w-7 h-7" strokeWidth={2} aria-hidden="true" />
                          </div>
                          <h3 className="mt-4 font-heading font-bold text-xl text-[#12244A]">
                            {current.screenTitle}
                          </h3>
                          <p className="mt-2.5 text-sm text-[#42506E] leading-relaxed">
                            {current.screenBody}
                          </p>
                        </div>

                        <div className="mt-6 rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-bold text-xs text-center py-3 px-4">
                          {current.screenAccent}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Step Progress Dots */}
                <div className="mt-4 flex items-center justify-center gap-1.5">
                  {steps.map((s, idx) => (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      aria-label={`Preview step ${s.number}: ${s.title}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeStep
                          ? "w-6 bg-[#1A47AE]"
                          : "w-2 bg-[#D4D3C6] hover:bg-[#6F7A9A]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 7 Step Cards */}
          <div className="md:col-span-7 space-y-4">
            {/* Column Headers (Desktop) */}
            <div className="hidden sm:grid grid-cols-2 gap-4 px-5 text-xs font-bold uppercase tracking-wider text-[#5969A4]">
              <span>What the guest does</span>
              <span className="text-[#163A86]">What the system does</span>
            </div>

            {steps.map((step, index) => {
              const isActive = index === activeStep;
              const Icon = step.icon;
              return (
                <button
                  key={step.number}
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className={`w-full text-left rounded-[20px] p-5 sm:p-6 transition-all duration-300 border-2 ${
                    isActive
                      ? "bg-[#F8F7EE] border-[#1A47AE] shadow-warm-hover md:scale-[1.02]"
                      : "bg-[#E7E4D0]/55 border-[#D4D3C6] hover:bg-[#F8F7EE]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 font-heading font-bold text-base transition-colors ${
                        isActive
                          ? "bg-[#1A47AE] text-[#F1EFDF]"
                          : "bg-[#F1EFDF] text-[#12244A] border border-[#D4D3C6]"
                      }`}
                    >
                      {step.number}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading font-bold text-lg sm:text-xl text-[#12244A] flex items-center gap-2">
                          <span>{step.title}</span>
                          {step.number === 7 && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#25D366]/20 text-[#0F6E61] text-xs font-bold">
                              WhatsApp
                            </span>
                          )}
                        </h3>
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            step.number === 7
                              ? "text-[#25D366]"
                              : isActive
                              ? "text-[#163A86]"
                              : "text-[#42506E]"
                          }`}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div className="rounded-xl bg-[#F1EFDF] p-3 border border-[#D4D3C6]/70">
                          <span className="block sm:hidden text-[11px] font-bold uppercase text-[#5969A4] mb-1">
                            Guest
                          </span>
                          <p className="text-[#42506E] leading-snug">{step.guestAction}</p>
                        </div>
                        <div className="rounded-xl bg-[#1A47AE]/10 p-3 border border-[#1A47AE]/25">
                          <span className="block sm:hidden text-[11px] font-bold uppercase text-[#163A86] mb-1">
                            System (Automatic)
                          </span>
                          <p className="text-[#12244A] font-medium leading-snug">
                            {step.systemAction}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Highlight Box */}
            <FadeUp delay={0.1}>
              <div className="mt-6 rounded-[20px] bg-[#12244A] text-[#F1EFDF] p-6 sm:p-7 shadow-warm flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-heading font-bold text-lg text-[#8EA6E8]">
                    Why the token works
                  </h4>
                  <p className="mt-1.5 text-sm sm:text-base text-[#F1EFDF] leading-relaxed">
                    Why the token works: it feels like a small game, so almost everyone shares
                    their details, and you control your costs.
                  </p>
                </div>
              </div>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
